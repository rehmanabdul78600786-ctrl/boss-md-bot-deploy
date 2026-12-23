const { cmd } = require('../command');
const axios = require('axios');
const { firstOf, mediaFrom } = require('../lib/qapi');

cmd({
    pattern: "fb",
    alias: ["facebook", "fbdl"],
    desc: "Download Facebook video",
    category: "download",
    react: "📘",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("❌ Facebook video link do\n\nExample:\n.fb https://facebook.com/xxxx");
        if (!q.includes("facebook.com") && !q.includes("fb.watch")) return reply("❌ Valid Facebook URL nahi hai");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const videoUrl = await firstOf(
            mediaFrom('/downloader/facebook', { url: q }, 'video'),
            mediaFrom('/downloader/facebookv2', { url: q }, 'video'),
            mediaFrom('/media/facebook', { url: q }, 'video'),
            async () => {
                const { data } = await axios.get('https://arslan-apis.vercel.app/download/fbdown', { params: { url: q }, timeout: 30000 });
                return data?.result?.download?.hd || data?.result?.download?.sd;
            }
        );

        await conn.sendMessage(from, {
            video: { url: videoUrl },
            mimetype: "video/mp4",
            caption: "📘 *FACEBOOK VIDEO*"
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error("FB-DL ERROR:", err);
        reply("❌ Error aagaya, thori dair baad try karo");
    }
});
