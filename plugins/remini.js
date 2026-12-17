const { cmd } = require('../command');
const axios = require('axios');
const FormData = require('form-data');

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

        const form = new FormData();
        form.append('fileToUpload', buffer, { filename: 'image.jpg' });
        form.append('reqtype', 'fileupload');

        const upload = await axios.post("https://catbox.moe/user/api.php", form, { headers: form.getHeaders() });
        const imageUrl = upload.data;
        if (!imageUrl || !imageUrl.startsWith('http')) throw new Error('Upload failed');

        const { data } = await axios.get(`https://omegatech-api.dixonomega.tech/api/tools/remini?url=${encodeURIComponent(imageUrl)}`);
        const resultUrl = data?.result?.url || data?.url || data?.image;
        if (!resultUrl) throw new Error('No enhanced image returned');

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
