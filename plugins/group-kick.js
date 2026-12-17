const { cmd } = require('../command');

cmd({
    pattern: "kick",
    alias: ["remove", "k"],
    desc: "Remove a member from the group",
    category: "group",
    react: "🗑️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isBotAdmins, reply }) => {
    try {
        if (!isGroup) return reply("❌ This command works only in groups!");
        if (!isAdmins) return reply("❌ Only group admins can use this command.");
        if (!isBotAdmins) return reply("❌ I need to be an admin to remove members.");

        const mentioned = mek.message?.extendedTextMessage?.contextInfo?.mentionedJid;
        const target = m.quoted?.sender || (mentioned && mentioned[0]);

        if (!target) return reply("❌ Reply to a user's message or mention them to kick!");

        await conn.groupParticipantsUpdate(from, [target], "remove");

        await conn.sendMessage(from, {
            text: `🚫 @${target.split('@')[0]} has been kicked!`,
            mentions: [target]
        }, { quoted: mek });

    } catch (error) {
        console.error("[KICK ERROR]", error);
        reply("❌ Failed to kick. Maybe the user is a super-admin?");
    }
});
