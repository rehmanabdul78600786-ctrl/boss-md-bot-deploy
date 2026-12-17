const { cmd } = require('../command');
const config = require('../config');

cmd({
    pattern: "creator",  // ONLY CREATOR - NO .boss or .owner
    alias: ["coder", "dev", "master"],  // .boss, .owner hata diye
    desc: "🎭 Unique animated creator information",
    category: "info",
    react: "🎭",
    filename: __filename
},
async (conn, mek, m, { from, sender, pushname, reply }) => {
    try {
        // ============ VERIFIED CONTEXT FOR RELIABLE SENDING ============
        const verifiedContext = {
            key: {
                participant: `@s.whatsapp.net`,
                fromMe: false,
                remoteJid: "status@broadcast"
            },
            message: {
                extendedTextMessage: {
                    text: "BOSS-MD PREMIUM",
                    contextInfo: {
                        mentionedJid: [],
                        verifiedBizName: "BOSS OFFICIAL"
                    }
                }
            }
        };

        // Creator Info - TERI DETAILS
        const creatorInfo = {
            name: "BOSS MD",
            displayName: "𝘽𝙊𝙎𝙎-𝙈𝘿",
            title: "👑 THE CREATOR",
            number: "+923076411099",
            numberLink: "923076411099",
            photo: "https://files.catbox.moe/tlo129.jpg",
            backupPhoto: "https://files.catbox.moe/xla7at.jpg",
            location: "🇵🇰 PAKISTAN",
            status: "🌟 LEGENDARY",
            power: "∞ INFINITE",
            vibe: "🚀 HYPER",
            channelId: "120363422481806597@newsletter",
            channelName: "BOSS-MD PREMIUM",
            channelLink: "https://whatsapp.com/channel/120363422481806597"
        };

        // UNIQUE ANIMATED STYLE
        const creatorMessage = `
░▒▓█ █▓▒░ ᑕᖇEᗩTOᖇ ░▒▓█ █▓▒░

【﻿ＨＥＹ】 ${pushname || 'USER'} 【﻿！】

┏━━━━━━━━•❅•°•❈•°•❅•━━━━━━┓
                                                      
              ▄▄▄▄▄▄▄▄▄▄▄▄▄▄
              █  👑  ＢＯＳＳ  █
              ▀▀▀▀▀▀▀▀▀▀▀▀▀▀
                                                      
┗━━━━━━━━•❅•°•❈•°•❅•━━━━━━┛

┊┊┊┊➤ ✦ *ＩＤＥＮＴＩＴＹ*
┊┊┊➤ ✦ *ＮＡＭＥ* : ${creatorInfo.displayName}
┊┊➤ ✦ *ＴＩＴＬＥ* : ${creatorInfo.title}
┊➤ ✦ *ＯＲＩＧＩＮ* : ${creatorInfo.location}

┊┊┊┊➤ ✦ *ＣＯＮＴＡＣＴ*
┊┊┊➤ ✦ *ＰＨＯＮＥ* : ${creatorInfo.number}
┊┊➤ ✦ *ＷＡ* : wa.me/${creatorInfo.numberLink}
┊➤ ✦ *ＶＩＢＥ* : ${creatorInfo.vibe}

┊┊┊┊➤ ✦ *ＳＴＡＴＵＳ*
┊┊┊➤ ✦ *ＰＯＷＥＲ* : ${creatorInfo.power}
┊┊➤ ✦ *ＭＯＯＤ* : ${creatorInfo.status}

┊┊┊┊➤ ✦ *ＢＯＴ ＩＮＦＯ*
┊┊┊➤ ✦ *ＮＡＭＥ* : ${config.BOT_NAME || 'BOSS-MD'}
┊┊➤ ✦ *ＶＥＲ* : 𝟱.𝟬 𝗨𝗟𝗧𝗜𝗠𝗔𝗧𝗘
┊➤ ✦ *ＵＳＥＲ* : ${pushname || 'USER'}

▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰

     ╲      ╱        ╲      ╱
      ╲    ╱          ╲    ╱
       ╲  ╱            ╲  ╱
        ╲╱              ╲╱

   「 ＭＡＤＥ ＷＩＴＨ 」
   「 ❤️ ＢＹ ＢＯＳＳ 」

▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰▰

╔══════════════════════════╗
║  💎 *GET PREMIUM* 💎    ║
║  ⬇️ *JOIN CHANNEL* ⬇️   ║
║  📢 @BOSS-MD PREMIUM     ║
╚══════════════════════════╝

⚡ *${config.BOT_NAME || 'BOSS-MD'}* ⚡`;

        // ============ FIXED SENDING METHOD ============
        
        // PEHLE REACTION BHEJO
        await conn.sendMessage(from, { 
            react: { 
                text: "🎭", 
                key: mek.key 
            } 
        });

        // CHECK IF IMAGE URL IS VALID
        const imageUrl = creatorInfo.photo;
        console.log("Attempting to send image from:", imageUrl);

        // SEND IMAGE WITH CAPTION - USING VERIFIED CONTEXT
        await conn.sendMessage(from, {
            image: { url: imageUrl },
            caption: creatorMessage,
            contextInfo: {
                mentionedJid: [sender],
                forwardingScore: 999,
                isForwarded: true,
                forwardedNewsletterMessageInfo: {
                    newsletterJid: creatorInfo.channelId,
                    newsletterName: creatorInfo.channelName,
                    serverMessageId: 143
                },
                externalAdReply: {
                    title: "👑 BOSS MD CREATOR",
                    body: "💎 GET PREMIUM • JOIN CHANNEL",
                    mediaType: 1,
                    thumbnailUrl: imageUrl,
                    sourceUrl: creatorInfo.channelLink,
                    showAdAttribution: true
                }
            }
        }, { quoted: verifiedContext });  // QUOTED WITH VERIFIED CONTEXT

        // SUCCESS REACTIONS
        setTimeout(async () => {
            try {
                await conn.sendMessage(from, { 
                    react: { 
                        text: "✅", 
                        key: mek.key 
                    } 
                });
            } catch (e) {}
        }, 1000);

    } catch (e) {
        console.error("Creator Command Error:", e);
        
        // FALLBACK MESSAGE - SIMPLE TEXT
        await conn.sendMessage(from, { 
            text: `👑 *BOSS MD*\n\n` +
                  `├ *Contact:* wa.me/923076411099\n` +
                  `├ *Channel:* BOSS-MD PREMIUM\n` +
                  `├ *Link:* https://whatsapp.com/channel/120363422481806597\n` +
                  `└ *Premium:* Join channel for updates\n\n` +
                  `⚡ *Error: ${e.message}*`,
            contextInfo: {
                mentionedJid: [sender],
                externalAdReply: {
                    title: "BOSS MD CREATOR",
                    body: "Click to join channel",
                    mediaType: 1,
                    thumbnailUrl: "https://files.catbox.moe/tlo129.jpg",
                    sourceUrl: "https://whatsapp.com/channel/120363422481806597"
                }
            }
        }, { quoted: mek });
    }
});
