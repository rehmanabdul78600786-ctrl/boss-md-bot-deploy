const { cmd } = require("../command");
const axios = require("axios");
const { firstOf, qapi } = require("../lib/qapi");

cmd({
    pattern: "img",
    alias: ["image", "googleimage", "searchimg"],
    react: "🦋",
    desc: "Search and download Google images",
    category: "fun",
    use: ".img <keywords>",
    filename: __filename
}, async (conn, mek, m, { reply, args, from }) => {
    try {
        const query = args.join(" ");
        if (!query) {
            return reply("🖼️ Please provide a search query\nExample: .img cute cats");
        }

        await reply(`🔍 Searching images for "${query}"...`);

        const results = await firstOf(
            async () => (await qapi('/search/gimage', { q: query, limit: 10 })).images.map(i => i.url).filter(Boolean),
            async () => (await axios.get('https://apis.davidcyriltech.my.id/googleimage', { params: { query }, timeout: 20000 })).data?.results
        );
        // Get 5 random images
        const selectedImages = results
            .sort(() => 0.5 - Math.random())
            .slice(0, 5);

        for (const imageUrl of selectedImages) {
            // One dead image host must not stop the rest
            await conn.sendMessage(
                from,
                { 
                    image: { url: imageUrl },
                    caption: `📷 Result for: ${query}\n> © 𝙿𝙾𝚆𝙴𝚁𝙴𝙳 𝙱𝚈 MR BOSS  `
                },
                { quoted: mek }
            ).catch(e => console.error('img send:', e.message));
            // Add delay between sends to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

    } catch (error) {
        console.error('Image Search Error:', error);
        reply(`❌ Error: ${error.message || "Failed to fetch images"}`);
    }
});
