const { cmd } = require('../command');
const axios = require('axios');
const { qapi, isUrl } = require('../lib/qapi');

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

        for (const path of ['/downloader/instagram', '/downloader/igdlv2', '/downloader/igdlv3']) {
            if (mediaList.length) break;
            try {
                const res = await qapi(path, { url: q });
                const list = Array.isArray(res) ? res : [res.media, res.medias, res.data, res.urls, res.downloads, res.items, res.links].find(Array.isArray) || [res];
                mediaList = list.map(v => {
                    const url = isUrl(v) ? v : v?.downloadUrl || v?.download_url || v?.url || v?.video || v?.image;
                    const kind = String(v?.kind || v?.type || '');
                    const isImage = /image|photo/i.test(kind) || (!/video/i.test(kind) && /\.(jpe?g|png|webp)(\?|$)/i.test(url || ''));
                    return { type: isImage ? 'image' : 'video', url };
                }).filter(v => isUrl(v.url) && !/instagram\.com\/(p|reel|tv|stories)\//i.test(v.url));
            } catch (_) {}
        }

        if (!mediaList.length) try {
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
