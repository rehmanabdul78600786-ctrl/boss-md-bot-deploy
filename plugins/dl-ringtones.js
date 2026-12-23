const yts = require("yt-search");
const { cmd } = require("../command");
const { ytAudio } = require("../lib/qapi");

cmd({
    pattern: "ringtone",
    alias: ["ringtones", "ring"],
    desc: "Search and download a ringtone.",
    react: "🎵",
    category: "download",
    filename: __filename,
},
async (conn, mek, m, { from, reply, q }) => {
    try {
        if (!q) return reply("🎵 *Istemal:* .ringtone <naam>");
        const { videos } = await yts(`${q} ringtone`);
        const pick = videos.find(v => v.seconds > 0 && v.seconds <= 90);
        if (!pick) return reply("❌ Is naam ki ringtone nahi mili.");
        await conn.sendMessage(from, {
            audio: { url: await ytAudio(pick.url) },
            mimetype: "audio/mpeg",
            fileName: `${pick.title}.mp3`
        }, { quoted: mek });
    } catch (e) {
        console.error("ringtone:", e.message);
        reply("❌ Ringtone nahi mil saki, thori dair baad try karo.");
    }
});
