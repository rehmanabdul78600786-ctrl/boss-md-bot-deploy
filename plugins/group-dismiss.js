const { cmd } = require('../command');

cmd({
    pattern: "demote",
    alias: ["d", "dismiss", "removeadmin"],
    desc: "Demotes a group admin to a normal member",
    category: "group",
    react: "⬇️",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, isAdmins, isBotAdmins, botNumber2, reply }) => {
    try {
        if (!isGroup) return reply("❌ Group only command!");
        if (!isAdmins) return reply("❌ Only admins can demote members!");
        if (!isBotAdmins) return reply("❌ I need to be an admin to demote members.");

        const mentioned = mek.message?.extendedTextMessage?.contextInfo?.mentionedJid;
        const target = m.quoted?.sender || (mentioned && mentioned[0]);

        if (!target) return reply("❌ Reply to a message or mention a user!");
        if (target === botNumber2) return reply("❌ I can't demote myself.");

        await conn.groupParticipantsUpdate(from, [target], "demote");

        await conn.sendMessage(from, {
            text: `✅ @${target.split('@')[0]} has been demoted to a normal member.`,
            mentions: [target]
        }, { quoted: mek });

    } catch (e) {
        console.error("DEMOTE ERROR =>", e);
        reply("❌ Demote failed (WhatsApp rejected it).");
    }
});
