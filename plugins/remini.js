const { cmd } = require('../command');
const axios = require('axios');
const { firstOf, mediaFrom, uploadBuffer } = require('../lib/qapi');

cmd({
    pattern: "remini",
    alias: ["enhance", "hd", "upscale"],
    desc: "Enhance/upscale a replied image",
    category: "tools",
    react: "✨",
    filename: __filename
},
async (conn, mek, m, { from, reply }) => {
    try {
        const quotedMsg = m.quoted ? m.quoted : m;
        const mimeType = (quotedMsg.msg || quotedMsg).mimetype || '';

        if (!mimeType.startsWith('image/')) {
            return reply("📸 Reply to an image to enhance it.");
        }

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const buffer = await quotedMsg.download();

        const imageUrl = await uploadBuffer(buffer, 'image.jpg');
        const resultUrl = await firstOf(
            mediaFrom('/tools/iloveimg', { image: imageUrl, scale: 2 }, 'image'),
            async () => {
                const { data } = await axios.get('https://omegatech-api.dixonomega.tech/api/tools/remini', { params: { url: imageUrl }, timeout: 60000 });
                return data?.result?.url || data?.url || data?.image;
            }
        );

        await conn.sendMessage(from, {
            image: { url: resultUrl },
            caption: `✨ *IMAGE ENHANCED*`
        }, { quoted: m });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (e) {
        console.error(e);
        reply(`❌ Error: ${e.message}`);
    }
});
