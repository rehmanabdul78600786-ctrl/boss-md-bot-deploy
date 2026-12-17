const { cmd } = require('../command');

cmd({
    pattern: "groupinfo",
    alias: ["ginfo"],
    desc: "Show group information",
    category: "group",
    react: "📊",
    filename: __filename
},
async (conn, mek, m, { from, isGroup, groupMetadata, participants, groupAdmins, reply }) => {
    try {
        if (!isGroup) return reply("❌ Ye command sirf group mein kaam karta hai.");

        const owner = groupMetadata.owner || (groupAdmins && groupAdmins[0]) || 'Unknown';

        const text = `╔══════════════════════╗
║   📊 GROUP INFO   ║
╚══════════════════════╝

📛 Group Name : ${groupMetadata.subject}
🆔 Group ID : ${from}
👥 Participants : ${participants?.length || 0}
👑 Owner : @${owner.split('@')[0]}
📝 Description : ${groupMetadata.desc?.toString() || 'N/A'}

━━━━━━━━━━━━━━━━━━━━━
👮‍♂️ Admins (${groupAdmins?.length || 0}):
${(groupAdmins || []).map((a, i) => `${i + 1}. @${a.split('@')[0]}`).join('\n') || 'None'}
━━━━━━━━━━━━━━━━━━━━━

> BOSS-MD`;

        await conn.sendMessage(from, {
            text,
            mentions: [owner, ...(groupAdmins || [])]
        }, { quoted: m });

    } catch (e) {
        console.error("groupinfo error:", e);
        reply("❌ Error fetching group info.");
    }
});
