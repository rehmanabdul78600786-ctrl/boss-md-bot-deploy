

const axios = require("axios");
const { firstOf } = require('../lib/qapi');
const { cmd } = require('../command');

cmd({
  pattern: "sss",
  alias: ["ssweb"],
  react: "💫",
  desc: "Download screenshot of a given link.",
  category: "other",
  use: ".ss <link>",
  filename: __filename,
}, 
async (conn, mek, m, {
  from, l, quoted, body, isCmd, command, args, q, isGroup, sender, 
  senderNumber, botNumber2, botNumber, pushname, isMe, isOwner, 
  groupMetadata, groupName, participants, isItzcp, groupAdmins, 
  isBotAdmins, isAdmins, reply 
}) => {
  if (!q) {
    return reply("Please provide a URL to capture a screenshot.");
  }

  try {
    const target = /^https?:\/\//i.test(q) ? q : `https://${q}`;
    const isImage = async url => {
      const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000 });
      return /^image\//.test(r.headers['content-type'] || '') ? Buffer.from(r.data) : null;
    };
    const shot = await firstOf(
      () => isImage(`https://image.thum.io/get/width/1200/noanimate/${target}`),
      async () => {
        const { data } = await axios.get('https://api.davidcyriltech.my.id/ssweb', { params: { url: target }, timeout: 30000 });
        return data?.screenshotUrl && isImage(data.screenshotUrl);
      }
    );

    // give credit and use
    const imageMessage = {
      image: shot,
      caption: "*WEB SS DOWNLOADER*\n\n> *𝐵𝒪𝒮𝒮-𝑀𝒟*",
      contextInfo: {
        mentionedJid: [m.sender],
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: '120363405061777123@newsletter',
          newsletterName: "𝘽𝙊𝙎𝙎-𝙈𝘿",
          serverMessageId: 143,
        },
      },
    };

    await conn.sendMessage(from, imageMessage, { quoted: m });
  } catch (error) {
    console.error(error);
    reply("Failed to capture the screenshot. Please try again.");
  }
});


