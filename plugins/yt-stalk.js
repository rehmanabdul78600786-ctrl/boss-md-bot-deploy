const { cmd } = require('../command');
const yts = require('yt-search');
const { card } = require('../lib/style');

cmd({
  pattern: "ytstalk",
  alias: ["ytinfo"],
  desc: "Get details about a YouTube channel.",
  react: "🔍",
  category: "search",
  filename: __filename
}, async (conn, mek, m, { from, q, reply }) => {
  try {
    if (!q) return reply("🔍 *Istemal:* .ytstalk <channel name>");
    const res = await yts(q);
    const ch = (res.channels || res.accounts || [])[0];
    if (!ch) return reply("❌ Channel nahi mila. Poora naam likho.");
    const caption = card('📺 YOUTUBE CHANNEL', [
      `┃ 👤 *Name:* ${ch.name || ch.title}`,
      ch.subCountLabel ? `┃ 📊 *Subscribers:* ${ch.subCountLabel}` : null,
      ch.videoCount ? `┃ 🎥 *Videos:* ${ch.videoCountLabel || ch.videoCount}` : null,
      `┃ 🔗 ${ch.url}`
    ].filter(Boolean).join('\n'));
    let image = ch.image || ch.thumbnail;
    if (image && image.startsWith('//')) image = 'https:' + image;
    await conn.sendMessage(from, image ? { image: { url: image }, caption } : { text: caption }, { quoted: mek });
  } catch (e) {
    console.error('ytstalk:', e.message);
    reply("❌ Channel ki maloomat nahi mil saki.");
  }
});
