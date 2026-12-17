const { cmd } = require('../command');

cmd({
    pattern: "promote",
    alias: ["p", "makeadmin"],
    desc: "Promotes a member to group admin",
    category: "group",
    react: "⬆️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isBotAdmins, reply }) => {
    try {
        if (!isGroup) return reply("❌ This command only works in groups!");
        if (!isAdmins) return reply("❌ Only admins can promote members!");
        if (!isBotAdmins) return reply("❌ I need to be an admin to promote members.");

        const mentioned = mek.message?.extendedTextMessage?.contextInfo?.mentionedJid;
        const target = m.quoted?.sender || (mentioned && mentioned[0]);

        if (!target) return reply("❌ Please reply to a message or mention a user!");

        await conn.groupParticipantsUpdate(from, [target], "promote");

        await conn.sendMessage(from, {
            text: `✅ @${target.split('@')[0]} has been promoted to admin!`,
            mentions: [target]
        }, { quoted: mek });

    } catch (error) {
        console.error("Promote Error:", error);
        reply("❌ Failed to promote user. Please try again.");
    }
});
