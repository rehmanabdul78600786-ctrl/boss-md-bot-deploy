const { cmd } = require('../command');
const axios = require('axios');

cmd({
    pattern: "pindl",
    alias: ["pinterestdl", "pin", "pins", "pindownload"],
    desc: "Search & send Pinterest images",
    category: "download",
    react: "🔍",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("📌 *Usage:* .pin cats | 5");

        const parts = q.split('|');
        const query = parts[0].trim();
        const amount = Math.min(parseInt(parts[1]?.trim()) || 1, 10);

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const apiUrl = `https://apis.davidcyril.name.ng/search/pinterest?text=${encodeURIComponent(query)}&apikey=`;
        const response = await axios.get(apiUrl, { timeout: 20000 });
        const res = response.data;

        if (!res.success || !res.result || res.result.length === 0) {
            return reply('❌ No results found for: ' + query);
        }

        const total = Math.min(amount, res.result.length);

        for (let i = 0; i < total; i++) {
            const pin = res.result[i];
            await conn.sendMessage(from, {
                image: { url: pin.image },
                caption: `🖼️ *PINTEREST SEARCH*\n\n📝 ${pin.caption?.trim() || 'No caption'}\n\n> Image ${i + 1} of ${total}`
            }, { quoted: m });
        }

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (e) {
        console.error('Pinterest Error:', e);
        reply('❌ Failed to fetch images.');
    }
});
