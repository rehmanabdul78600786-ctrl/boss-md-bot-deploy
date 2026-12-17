const { cmd } = require('../command');
const axios = require('axios');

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

        const api = `https://arslan-apis.vercel.app/download/fbdown?url=${encodeURIComponent(q)}`;
        const { data } = await axios.get(api, { timeout: 60000 });

        if (!data?.status || !data?.result?.download || (!data.result.download.hd && !data.result.download.sd)) {
            return reply("❌ Facebook video fetch nahi ho saka");
        }

        const meta = data.result.metadata || {};
        const dl = data.result.download;
        const videoUrl = dl.hd || dl.sd;
        const quality = dl.hd ? "HD" : "SD";

        await conn.sendMessage(from, {
            video: { url: videoUrl },
            mimetype: "video/mp4",
            caption: `📘 *FACEBOOK VIDEO*\n🎬 Quality: ${quality}\n⏱️ ${meta.duration || "N/A"}`
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error("FB-DL ERROR:", err);
        reply("❌ Error aagaya, thori dair baad try karo");
    }
});
