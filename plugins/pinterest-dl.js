const { cmd } = require('../command');
const axios = require('axios');
const { firstOf, qapi } = require('../lib/qapi');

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

        const pins = await firstOf(
            async () => {
                const res = await qapi('/search/pinterestsearch', { q: query, limit: amount + 5 });
                return (res.data || []).filter(p => p.image).map(p => ({
                    image: p.image,
                    caption: typeof p.title === 'string' ? p.title : ''
                }));
            },
            async () => (await axios.get('https://apis.davidcyril.name.ng/search/pinterest', { params: { text: query }, timeout: 20000 })).data?.result
        );

        const total = Math.min(amount, pins.length);

        for (let i = 0; i < total; i++) {
            const pin = pins[i];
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
