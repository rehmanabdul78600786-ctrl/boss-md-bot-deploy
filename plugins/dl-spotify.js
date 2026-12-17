const { cmd } = require('../command');
const axios = require('axios');

cmd({
    pattern: "spotify",
    alias: ["splay", "spot"],
    desc: "Search & download Spotify song",
    category: "download",
    react: "🎧",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("❌ Example:\n.spotify pasoori");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const searchRes = await axios.get(`https://jerrycoder.oggyapi.workers.dev/spotify?search=${encodeURIComponent(q)}`);
        if (!searchRes.data?.tracks?.length) return reply("❌ Song not found");

        const song = searchRes.data.tracks[0];

        const dlRes = await axios.get(`https://jerrycoder.oggyapi.workers.dev/dspotify?url=${encodeURIComponent(song.spotifyUrl)}`);
        if (!dlRes.data?.status || !dlRes.data.download_link) return reply("❌ Download failed");

        const dl = dlRes.data;

        await conn.sendMessage(from, {
            audio: { url: dl.download_link },
            mimetype: 'audio/mpeg',
            fileName: `${(dl.title || song.trackName || 'spotify')}.mp3`
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error(err);
        reply("❌ System error");
    }
});
