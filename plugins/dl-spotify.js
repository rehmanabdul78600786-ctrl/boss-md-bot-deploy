const { cmd } = require('../command');
const axios = require('axios');
const yts = require('yt-search');
const { firstOf, qapi, pickUrl, ytAudio } = require('../lib/qapi');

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

        const link = /open\.spotify\.com/i.test(q);
        const fromApi = (path, params) => async () => {
            const res = await qapi(path, params);
            const url = pickUrl(res, 'audio');
            return url && !/open\.spotify\.com/.test(url) && { url, title: res.title || res.name };
        };
        const song = await firstOf(
            link ? fromApi('/downloader/spotify', { url: q }) : fromApi('/downloader/spotifyv2', { q }),
            fromApi('/media/spotify', link ? { url: q } : { query: q }),
            async () => {
                if (link) return null;
                const { data } = await axios.get('https://jerrycoder.oggyapi.workers.dev/spotify', { params: { search: q }, timeout: 20000 });
                const track = data?.tracks?.[0];
                if (!track) return null;
                const dl = await axios.get('https://jerrycoder.oggyapi.workers.dev/dspotify', { params: { url: track.spotifyUrl }, timeout: 30000 });
                return dl.data?.download_link && { url: dl.data.download_link, title: dl.data.title || track.trackName };
            },
            async () => {
                if (link) return null;
                const v = (await yts(q)).videos[0];
                return v && { url: await ytAudio(v.url), title: v.title };
            }
        );

        await conn.sendMessage(from, {
            audio: { url: song.url },
            mimetype: 'audio/mpeg',
            fileName: `${song.title || 'spotify'}.mp3`
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (err) {
        console.error(err);
        reply("❌ System error");
    }
});
