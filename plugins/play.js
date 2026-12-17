const { cmd } = require('../command');
const axios = require('axios');
const yts = require('yt-search');

async function fetchVideoInfo(text) {
    const isYtUrl = text.match(/(youtube\.com|youtu\.be)/i);
    if (isYtUrl) {
        const videoId = text.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i)?.[1];
        if (!videoId) throw new Error('Invalid YouTube URL format');
        const videoInfo = await yts({ videoId });
        if (!videoInfo) throw new Error('Could not fetch video info');
        return { url: `https://youtu.be/${videoId}`, info: videoInfo };
    } else {
        const searchResults = await yts(text);
        if (!searchResults?.videos?.length) throw new Error('No results found');
        const validVideos = searchResults.videos.filter(v => !v.live && v.seconds < 7200 && v.views > 10000);
        if (!validVideos.length) throw new Error('Only found live streams/unpopular videos');
        return { url: validVideos[0].url, info: validVideos[0] };
    }
}

async function fetchAudioData(videoUrl) {
    const apiUrl = `https://yt-dl.officialhectormanuel.workers.dev/?url=${encodeURIComponent(videoUrl)}`;
    const response = await axios.get(apiUrl, {
        timeout: 15000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    if (!response.data?.status || !response.data?.audio) throw new Error('Invalid API response or no audio available');
    return response.data;
}

cmd({
    pattern: "song",
    alias: ["ytmp3", "play", "mp3", "gana", "music", "audio"],
    desc: "Download song/audio from YouTube (search or link)",
    category: "download",
    react: "🎵",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("🎵 *Usage:* .song <query/url>\nExample: .song Alan Walker faded");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const { url: videoUrl, info: videoInfo } = await fetchVideoInfo(q);
        const songData = await fetchAudioData(videoUrl);

        const caption = `🎧 *${songData.title || videoInfo?.title || 'Unknown Title'}*\n\n` +
            `⏱️ *Duration:* ${videoInfo?.timestamp || 'N/A'}\n` +
            `👤 *Artist:* ${videoInfo?.author?.name || 'Unknown'}\n` +
            `🔗 *URL:* ${videoUrl}`;

        await conn.sendMessage(from, {
            image: { url: songData.thumbnail || videoInfo?.thumbnail },
            caption
        }, { quoted: m });

        await conn.sendMessage(from, {
            audio: { url: songData.audio },
            mimetype: 'audio/mpeg',
            fileName: `${(songData.title || videoInfo?.title || 'audio').replace(/[<>:"\/\\|?*]+/g, '')}.mp3`,
            ptt: false
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (error) {
        console.error('Song Command Error:', error);
        reply(`❎ Error: ${error.message || 'Kuch ghalat ho gaya'}\n\nDoosra video ya URL try karo.`);
    }
});
