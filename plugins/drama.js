const { cmd } = require('../command');
const { ytVideo } = require('../lib/qapi');
const yts = require('yt-search');

async function fetchVideo(video) {
    return {
        url: await ytVideo(video.url),
        title: video.title || 'Video',
        thumb: video.thumbnail || video.image || '',
        quality: '360p'
    };
}

cmd({
    pattern: "drama",
    react: "🎬",
    desc: "Drama / YouTube download (video or document)",
    category: "download",
    filename: __filename
}, async (conn, mek, m, { from, args, reply }) => {
    try {
        if (args.length < 2)
            return reply("❌ Use: .drama video <name>  OR  .drama doc <name>");

        const mode = args[0].toLowerCase();
        const query = args.slice(1).join(" ");

        await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

        let video;
        if (query.startsWith("http")) {
            video = { url: query };
        } else {
            const search = await yts(query);
            if (!search.videos.length) return reply("❌ No result found");
            video = search.videos[0];
        }

        const data = await fetchVideo(video);

        // 🔹 Caption / Details + Thumbnail in one
        const caption =
`┌─⭓ *🎬 Drama Details* ⭓
│
│ 🎬 Title: ${data.title}
│ 🎞 Quality: ${data.quality}
│ 📥 Mode: ${mode === "doc" ? "Document" : "Video"}
│
└─────────────
© Presented by 𝐁𝐎𝐒𝐒-𝐌𝐃`;

        const messageData = mode === "doc"
            ? {
                document: { url: data.url },
                mimetype: "video/mp4",
                fileName: `${data.title}.mp4`,
                caption,
                contextInfo: {
                    externalAdReply: {
                        title: data.title,
                        body: "Drama / YouTube",
                        thumbnailUrl: data.thumb,
                        sourceUrl: video.url,
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            }
            : {
                video: { url: data.url },
                mimetype: "video/mp4",
                caption,
                contextInfo: {
                    externalAdReply: {
                        title: data.title,
                        body: "Drama / YouTube",
                        thumbnailUrl: data.thumb,
                        sourceUrl: video.url,
                        mediaType: 1,
                        renderLargerThumbnail: true
                    }
                }
            };

        // 🔹 Send **one clean message**
        await conn.sendMessage(from, messageData, { quoted: mek });

        await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

    } catch (e) {
        console.log(e);
        reply("❌ Bhai download nahi ho saka bc");
        await conn.sendMessage(from, { react: { text: "❌", key: m.key } });
    }
});
