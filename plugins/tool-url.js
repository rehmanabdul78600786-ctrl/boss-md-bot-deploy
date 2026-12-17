const { cmd } = require('../command');

cmd({
    pattern: "tourl",
    alias: ["imgtourl", "imgurl", "url", "geturl", "upload"],
    react: "🖇",
    desc: "Convert replied media to a public URL (Catbox)",
    category: "utility",
    use: ".tourl [reply to media]",
    filename: __filename
},
async (conn, mek, m, { from, reply }) => {
    try {
        const quotedMsg = m.quoted ? m.quoted : m;
        const mimeType = (quotedMsg.msg || quotedMsg).mimetype || '';
        if (!mimeType) return reply("❌ Please reply to an image, video, or audio file");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        const buffer = await quotedMsg.download();

        const axios = require('axios');
        const FormData = require('form-data');

        const form = new FormData();
        let extension = '.bin';
        if (mimeType.includes('image/jpeg')) extension = '.jpg';
        else if (mimeType.includes('image/png')) extension = '.png';
        else if (mimeType.includes('video')) extension = '.mp4';
        else if (mimeType.includes('audio')) extension = '.mp3';

        form.append('fileToUpload', buffer, { filename: `file${extension}`, contentType: mimeType });
        form.append('reqtype', 'fileupload');

        const response = await axios.post("https://catbox.moe/user/api.php", form, { headers: form.getHeaders() });
        if (!response.data) throw new Error("Error uploading to Catbox");

        let mediaType = 'File';
        if (mimeType.includes('image')) mediaType = 'Image';
        else if (mimeType.includes('video')) mediaType = 'Video';
        else if (mimeType.includes('audio')) mediaType = 'Audio';

        const sizeKB = (buffer.length / 1024).toFixed(1);

        await reply(
            `✅ *${mediaType} uploaded successfully*\n\n` +
            `📦 Size: ${sizeKB} KB\n` +
            `🌍 URL: ${response.data}`
        );

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (error) {
        console.error("tourl error:", error);
        reply(`❌ Failed to upload! Error: ${error.message || error}`);
    }
});
