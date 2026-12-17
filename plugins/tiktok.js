const { cmd } = require('../command');
const axios = require('axios');

cmd({
    pattern: "tiktok",
    alias: ["tt", "tiktokdl", "ttdl"],
    desc: "Download TikTok video (no watermark)",
    category: "download",
    react: "🎵",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    if (!q) return reply("📌 *Usage:* .tiktok <tiktok link>");
    if (!q.includes('tiktok.com')) return reply("❌ Link invalid! Valid TikTok link do.");

    try {
        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        let videoUrl = null;
        let title = '';

        try {
            const r1 = await axios.post('https://www.tikwm.com/api/', new URLSearchParams({ url: q, hd: 1 }), { timeout: 15000 });
            if (r1.data?.code === 0 && r1.data?.data?.play) {
                videoUrl = r1.data.data.play;
                title = r1.data.data.title || '';
            }
        } catch (_) {}

        if (!videoUrl) {
            try {
                const r2 = await axios.get(`https://api.bk9.dev/download/tiktok?url=${encodeURIComponent(q)}`);
                if (r2.data?.status && r2.data?.BK9?.BK9) videoUrl = r2.data.BK9.BK9;
            } catch (_) {}
        }

        if (!videoUrl) return reply("❌ Video download nahi ho saka, doosra link try karo.");

        await conn.sendMessage(from, {
            video: { url: videoUrl },
            caption: `✅ *TIKTOK DOWNLOAD*${title ? `\n📝 ${title}` : ''}`
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error('[TT ERROR]', err);
        reply("❌ Error aa gayi, dobara try karo.");
    }
});
