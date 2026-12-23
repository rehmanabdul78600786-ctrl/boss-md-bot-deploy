const { cmd } = require('../command');
const { qapi } = require('../lib/qapi');

cmd({
  pattern: "couplepp",
  alias: ["couple", "cpp"],
  react: '💑',
  desc: "Get matching couple profile pictures.",
  category: "image",
  use: ".couplepp",
  filename: __filename
}, async (conn, mek, m, { from, reply }) => {
  try {
    const res = await qapi('/search/pinterestsearch', { q: 'cartoon couple matching dp', limit: 20 });
    const pins = (res.data || []).filter(p => p.image).sort(() => Math.random() - 0.5).slice(0, 2);
    if (!pins.length) return reply("❌ Couple DP nahi mili, dobara try karo.");
    for (const p of pins) await conn.sendMessage(from, { image: { url: p.image }, caption: "💑 *COUPLE DP*" }, { quoted: mek });
  } catch (e) {
    console.error('couplepp:', e.message);
    reply("❌ Couple DP nahi mili, thori dair baad try karo.");
  }
});
