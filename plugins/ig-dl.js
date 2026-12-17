const { cmd } = require('../command');
const axios = require('axios');

cmd({
    pattern: "igdl",
    alias: ["instagram", "insta", "ig"],
    desc: "Download Instagram video/reel/photo",
    category: "download",
    react: "📸",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q || !q.includes("instagram.com")) return reply("❌ Instagram link do bhai\n\nExample:\n.igdl https://instagram.com/reel/xxxx");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        let mediaList = [];

        try {
            const res = await axios.get(`https://api-aswin-sparky.koyeb.app/api/downloader/igdl?url=${encodeURIComponent(q)}`);
            if (res.data?.status && res.data.data?.length) mediaList = res.data.data;
        } catch (_) {}

        if (!mediaList.length) {
            try {
                const res = await axios.get(`https://bk9.fun/download/instagram?url=${encodeURIComponent(q)}`);
                if (res.data?.status && res.data?.BK9?.length) {
                    mediaList = res.data.BK9.map(v => ({ type: 'video', url: v.url }));
                }
            } catch (_) {}
        }

        if (!mediaList.length) return reply("❌ Media fetch failed (private ya invalid link ho sakta hai)");

        for (const item of mediaList) {
            await conn.sendMessage(from, {
                [item.type === 'video' ? 'video' : 'image']: { url: item.url },
                caption: "📸 *Instagram Downloaded*"
            }, { quoted: m });
        }

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error("IG-DL ERROR:", err);
        reply("❌ System error, dobara try karo");
    }
});
