const googleTTS = require('google-tts-api');
const { cmd } = require('../command');
const { firstOf, mediaFrom } = require('../lib/qapi');

cmd({
    pattern: "aivoice",
    alias: ["vai", "voicex", "voiceai"],
    desc: "Text to AI voice",
    category: "ai",
    react: "🪃",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("🗣️ *Istemal:* .aivoice <text>");
        const url = await firstOf(
            mediaFrom('/ai/tts', { text: q }, 'audio'),
            async () => googleTTS.getAudioUrl(q.slice(0, 200), { lang: 'en' })
        );
        await conn.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg' }, { quoted: mek });
    } catch (e) {
        console.error('aivoice:', e.message);
        reply("❌ Voice nahi ban saki, thori dair baad try karo.");
    }
});
