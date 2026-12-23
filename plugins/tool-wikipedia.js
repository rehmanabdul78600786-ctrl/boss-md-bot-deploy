const { cmd, commands } = require("../command");
const axios = require('axios');
const { qapi } = require('../lib/qapi');

cmd({
  pattern: "wikipedia",
  alias: ["wiki"],
  react: "📖",
  desc: "Fetch Wikipedia information.",
  category: "information",
  filename: __filename
}, async (conn, mek, m, { from, quoted, body, isCmd, command, args, q, isGroup, sender, reply }) => {
  try {
    if (!q) {
      return reply("Please provide a search query for Wikipedia.");
    }

    await reply("Searching Wikipedia...");

    const { results } = await qapi('/search/wikipedia', { q, limit: 1 });
    if (!results?.length) return reply("No results found for your query.");
    const page = results[0];
    // Full intro text comes from Wikipedia itself
    const summary = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(page.title)}`, {
      timeout: 15000, headers: { 'User-Agent': 'BOSS-MD/5.0' }
    }).then(r => r.data.extract).catch(() => null);
    const thumb = page.thumbnail;

    const message = `📖 *${page.title}*\n_${page.description || ''}_\n\n${summary || page.excerpt}\n\n🔗 ${page.url}`;

    if (thumb) {
      await conn.sendMessage(from, {
        image: { url: thumb },
        caption: message
      });
    } else {
      await reply(message);
    }

  } catch (error) {
    console.error(error);
    reply("An error occurred: " + error.message);
  }
});