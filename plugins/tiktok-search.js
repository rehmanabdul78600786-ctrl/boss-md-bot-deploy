const fetch = require("node-fetch");
const { cmd } = require("../command");
const { firstOf, qapi, pickUrl } = require("../lib/qapi");

cmd({
  pattern: "tiktoksearch",
  alias: ["tiktoks", "tiks"],
  desc: "Search for TikTok videos using a query.",
  react: '✅',
  category: 'tools',
  filename: __filename
}, async (conn, m, store, {
  from,
  args,
  reply
}) => {
  if (!args[0]) {
    return reply("🌸 What do you want to search on TikTok?\n\n*Usage Example:*\n.tiktoksearch <query>");
  }

  const query = args.join(" ");
  await store.react('⌛');

  try {
    reply(`🔎 Searching TikTok for: *${query}*`);
    
    const list = await firstOf(
      async () => {
        const res = await qapi('/api/search/tiktok', { q: query, limit: 7 }, { method: 'POST' });
        const items = Array.isArray(res) ? res : [res.results, res.videos, res.data, res.items].find(Array.isArray) || [];
        return items.map(v => ({
          title: v.title || v.desc || query,
          author: typeof v.author === 'object' ? v.author?.nickname || v.author?.username : v.author,
          duration: v.duration,
          link: v.link || v.share_url || v.url || '',
          nowm: v.nowm || v.play || v.no_watermark || pickUrl(v.videos || v.media, 'video')
        })).filter(v => v.nowm);
      },
      async () => (await (await fetch(`https://apis-starlights-team.koyeb.app/starlight/tiktoksearch?text=${encodeURIComponent(query)}`)).json()).data
    );

    // Get up to 7 random results
    const results = list.slice(0, 7).sort(() => Math.random() - 0.5);

    for (const video of results) {
      const message = `🌸 *TikTok Video Result*:\n\n`
        + `*• Title*: ${video.title}\n`
        + `*• Author*: ${video.author || 'Unknown'}\n`
        + `*• Duration*: ${video.duration || "Unknown"}\n`
        + `*• URL*: ${video.link}\n\n`;

      if (video.nowm) {
        await conn.sendMessage(from, {
          video: { url: video.nowm },
          caption: message
        }, { quoted: m });
      } else {
        reply(`❌ Failed to retrieve video for *"${video.title}"*.`);
      }
    }

    await store.react('✅');
  } catch (error) {
    console.error("Error in TikTokSearch command:", error);
    await store.react('❌');
    reply("❌ An error occurred while searching TikTok. Please try again later.");
  }
});