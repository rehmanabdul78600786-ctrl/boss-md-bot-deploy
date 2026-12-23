const { cmd } = require("../command");
const { qapi } = require("../lib/qapi");
const { card } = require("../lib/style");

cmd({
  pattern: "rw",
  alias: ["randomwall", "wallpaper"],
  react: "🌌",
  desc: "Download random wallpapers based on keywords.",
  category: "wallpapers",
  use: ".rw <keyword>",
  filename: __filename
}, async (conn, mek, m, { from, q, reply }) => {
  const query = q || "nature";
  try {
    const { images } = await qapi('/search/wallpaper', { q: query });
    // Some image hosts block bots, so try a few different ones.
    const picks = images.map(i => i.url).filter(Boolean).sort(() => Math.random() - 0.5).slice(0, 4);
    for (const url of picks) {
      try {
        return await conn.sendMessage(from, { image: { url }, caption: card('🌌 WALLPAPER', `┃ ▸ *Search:* ${query}`) }, { quoted: mek });
      } catch (_) {}
    }
    reply(`❌ *${query}* ka wallpaper nahi mila.`);
  } catch (e) {
    console.error("Wallpaper:", e.message);
    reply("❌ Wallpaper nahi mila, thori dair baad try karo.");
  }
});
