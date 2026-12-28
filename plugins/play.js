const { cmd } = require('../command');
const { find, download, clock } = require('../lib/music');

cmd({
    pattern: "song",
    alias: ["ytmp3", "play", "mp3", "gana", "music", "audio"],
    desc: "Download song/audio from YouTube (search or link)",
    category: "download",
    react: "🎵",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    const react = text => conn.sendMessage(from, { react: { text, key: mek.key } }).catch(() => {});
    if (!q) return reply("🎵 *Usage:* .play <song name or link>\nExample: .play Pasoori Ali Sethi");
    let song;
    try {
        await react("⏳");
        song = await find(q);
        const file = await download(song);
        const title = song.title || 'Song';
        const caption = `👑 *BOSS MD MUSIC* 👑\n\n🎧 *${title}*\n⏱️ *Duration:* ${song.timestamp || clock(file.seconds)}\n👤 *Artist:* ${song.artist || 'Unknown'}\n🔗 ${song.url}`;
        // Pic na aaye to bhi gaana jaye
        await conn.sendMessage(from, { image: { url: song.thumbnail }, caption }, { quoted: mek })
            .catch(() => conn.sendMessage(from, { text: caption }, { quoted: mek }));
        await conn.sendMessage(from, {
            audio: file.data,
            mimetype: 'audio/mpeg',
            fileName: `${title.replace(/[<>:"\/\\|?*]+/g, '')}.mp3`,
            ptt: false
        }, { quoted: mek });
        await react("✅");
    } catch (error) {
        console.error('[play]', error.message);
        await react("❌");
        reply(error.friendly || `❌ *Song servers are down right now.* Please try again in a few minutes.${song ? `\n\n🎧 ${song.title || ''}\n${song.url}` : ''}`);
    }
});
