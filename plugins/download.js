const { fetchJson } = require("../lib/functions");
let downloadTiktok = null, facebook = null;
try { ({ downloadTiktok } = require("@mrnima/tiktok-downloader")); } catch (e) { console.warn("download.js: @mrnima/tiktok-downloader unavailable, tiktok dl disabled"); }
try { ({ facebook } = require("@mrnima/facebook-downloader")); } catch (e) { console.warn("download.js: @mrnima/facebook-downloader unavailable, facebook dl disabled"); }
const cheerio = require("cheerio");
const { igdl } = require("ruhend-scraper");
const axios = require("axios");
const { qapi, firstOf, pickUrl, mediaFrom } = require('../lib/qapi');
const { cmd, commands } = require('../command');

cmd({
  pattern: "ig7",
  alias: ["insta8", "instagram9"],
  desc: "To download Instagram videos.",
  react: "🎥",
  category: "download",
  filename: __filename
}, async (conn, m, store, { from, q, reply }) => {
  try {
    if (!q || !q.startsWith("http")) {
      return reply("❌ Please provide a valid Instagram link.");
    }

    await conn.sendMessage(from, {
      react: { text: "⏳", key: m.key }
    });

    const videoUrl = await firstOf(
      mediaFrom('/downloader/igdlv2', { url: q }, 'video'),
      mediaFrom('/downloader/instagram', { url: q }, 'video'),
      async () => (await axios.get('https://insta-down.apis-bj-devs.workers.dev/', { params: { url: q }, timeout: 30000 })).data?.downloadUrl
    );

    await conn.sendMessage(from, {
      video: { url: videoUrl },
      mimetype: "video/mp4",
      caption: "📥 *Instagram Video Downloaded Successfully!*"
    }, { quoted: m });

  } catch (error) {
    console.error("Error:", error);
    reply("❌ An error occurred while processing your request. Please try again.");
  }
});


// twitter-dl

cmd({
  pattern: "twitter",
  alias: ["tweet", "twdl"],
  desc: "Download Twitter videos",
  category: "download",
  filename: __filename
}, async (conn, m, store, {
  from,
  quoted,
  q,
  reply
}) => {
  try {
    if (!q || !q.startsWith("https://")) {
      return conn.sendMessage(from, { text: "❌ Please provide a valid Twitter URL." }, { quoted: m });
    }

    await conn.sendMessage(from, {
      react: { text: '⏳', key: m.key }
    });

    const videoUrl = await firstOf(
      mediaFrom('/downloader/twitter', { url: q }, 'video'),
      mediaFrom('/download/twitter/video', { url: q }, 'video'),
      async () => {
        const { data } = await axios.get('https://www.dark-yasiya-api.site/download/twitter', { params: { url: q }, timeout: 30000 });
        return data?.result?.video_hd || data?.result?.video_sd;
      }
    );

    await conn.sendMessage(from, {
      video: { url: videoUrl },
      mimetype: "video/mp4",
      caption: "🐦 *TWITTER / X VIDEO*"
    }, { quoted: m });

  } catch (error) {
    console.error("Error:", error);
    reply("❌ An error occurred while processing your request. Please try again.");
  }
});

// MediaFire-dl

cmd({
  pattern: "mediafire",
  alias: ["mfire"],
  desc: "To download MediaFire files.",
  react: "🎥",
  category: "download",
  filename: __filename
}, async (conn, m, store, {
  from,
  quoted,
  q,
  reply
}) => {
  try {
    if (!q) {
      return reply("❌ Please provide a valid MediaFire link.");
    }

    await conn.sendMessage(from, {
      react: { text: "⏳", key: m.key }
    });

    const info = await firstOf(
      async () => {
        const r = await qapi('/downloader/mediafire', { url: q });
        const dl_link = pickUrl(r, 'file');
        return dl_link && { dl_link, fileName: r.fileName || r.filename || r.name || r.title, fileType: r.fileType || r.mimetype, size: r.size || r.fileSize, date: r.date || r.uploaded };
      },
      async () => {
        const { data } = await axios.get('https://arslan-apis.vercel.app/download/mfire', { params: { url: q }, timeout: 30000 });
        return data?.result?.dl_link && data.result;
      }
    );
    const { dl_link, fileName, fileType, size, date } = info;

    const file_name = fileName || "mediafire_download";
    const mime_type = String(fileType).includes("/") ? fileType : "application/octet-stream";

    await conn.sendMessage(from, {
      react: { text: "⬆️", key: m.key }
    });

    const caption = `╭━━━〔 *MEDIAFIRE DOWNLOADER* 〕━━━⊷\n`
      + `┃▸ *File Name:* ${file_name}\n`
      + `┃▸ *File Type:* ${mime_type}\n`
      + `┃▸ *Size:* ${size || "Unknown"}\n`
      + `┃▸ *Uploaded:* ${date || "Unknown"}\n`
      + `╰━━━⪼\n\n`
      + `📥 *Downloading your file...*`;

    await conn.sendMessage(from, {
      document: { url: dl_link },
      mimetype: mime_type,
      fileName: file_name,
      caption: caption
    }, { quoted: m });

  } catch (error) {
    console.error("Error:", error);
    reply("❌ An error occurred while processing your request. Please try again.");
  }
});

// apk-dl

cmd({
  pattern: "apk",
  desc: "Download APK from Aptoide.",
  category: "download",
  filename: __filename
}, async (conn, m, store, {
  from,
  quoted,
  q,
  reply
}) => {
  try {
    if (!q) {
      return reply("❌ Please provide an app name to search.");
    }

    await conn.sendMessage(from, { react: { text: "⏳", key: m.key } });

    const apiUrl = `https://ws75.aptoide.com/api/7/apps/search/query=${encodeURIComponent(q)}/limit=1`;
    const response = await axios.get(apiUrl);
    const data = response.data;

    if (!data || !data.datalist || !data.datalist.list.length) {
      return reply("⚠️ No results found for the given app name.");
    }

    const app = data.datalist.list[0];
    const appSize = (app.size / 1048576).toFixed(2); // Convert bytes to MB

    const caption = `╭━━━〔 *APK Downloader* 〕━━━┈⊷
┃ 📦 *Name:* ${app.name}
┃ 🏋 *Size:* ${appSize} MB
┃ 📦 *Package:* ${app.package}
┃ 📅 *Updated On:* ${app.updated}
┃ 👨‍💻 *Developer:* ${(app.developer?.name || "N/A")}
╰━━━━━━━━━━━━━━━┈⊷
🔗 **© 𝙿𝙾𝚆𝙴𝚁𝙴𝙳 𝙱𝚈 boss𝙼𝙸мυℓтιρℓє ρσωєяƒυℓ ωнαтѕαρρ вσт ❣️*`;

    await conn.sendMessage(from, { react: { text: "⬆️", key: m.key } });

    await conn.sendMessage(from, {
      document: { url: app.file.path_alt },
      fileName: `${app.name}.apk`,
      mimetype: "application/vnd.android.package-archive",
      caption: caption
    }, { quoted: m });

    await conn.sendMessage(from, { react: { text: "✅", key: m.key } });

  } catch (error) {
    console.error("Error:", error);
    reply("❌ An error occurred while fetching the APK. Please try again.");
  }
});

// G-Drive-DL

cmd({
  pattern: "gdrive",
  desc: "Download Google Drive files.",
  react: "🌐",
  category: "download",
  filename: __filename
}, async (conn, m, store, {
  from,
  quoted,
  q,
  reply
}) => {
  try {
    if (!q) {
      return reply("❌ Please provide a valid Google Drive link.");
    }

    await conn.sendMessage(from, { react: { text: "⬇️", key: m.key } });

    const file = await qapi('/downloader/gdrive', { url: q });
    const downloadUrl = pickUrl(file, 'file');

    if (downloadUrl) {
      await conn.sendMessage(from, { react: { text: "⬆️", key: m.key } });

      await conn.sendMessage(from, {
        document: { url: downloadUrl },
        mimetype: file.mimetype || 'application/octet-stream',
        fileName: file.fileName || file.filename || file.name || 'gdrive_file',
        caption: "*© 𝙿𝙾𝚆𝙴𝚁𝙴𝙳 𝙱𝚈 ꧁༒♛ 𝔅𝔒𝔖𝔖♛༒꧂ ❣️*"
      }, { quoted: m });

      await conn.sendMessage(from, { react: { text: "✅", key: m.key } });
    } else {
      return reply("⚠️ No download URL found. Please check the link and try again.");
    }
  } catch (error) {
    console.error("Error:", error);
    reply("❌ An error occurred while fetching the Google Drive file. Please try again.");
  }
}); 
