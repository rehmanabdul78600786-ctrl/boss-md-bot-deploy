const config = require('../config')
const { cmd, commands } = require('../command');
const path = require('path');
const os = require("os")
const fs = require('fs');
const {runtime} = require('../lib/functions')
const axios = require('axios')

// FIXED IMAGE URL - Direct link (ye rahegi fixed)
const MENU_IMAGE = 'https://files.catbox.moe/bbfpco.jpg';

cmd({
    pattern: "menu2",
    alias: ["allmenu", "fullmenu", "promenu", "kingmenu", "hqmenu"],
    use: '.menu2',
    desc: "👑 ULTIMATE PRO MENU WITH STYLE",
    category: "menu",
    react: "👑",
    filename: __filename
},
async (conn, mek, m, { from, quoted, body, isCmd, command, args, q, isGroup, sender, senderNumber, botNumber2, botNumber, pushname, isMe, isOwner, groupMetadata, groupName, participants, groupAdmins, isBotAdmins, isAdmins, reply }) => {
    try {
        // Audio file check
        const audioPath = path.join(__dirname, '../assets/menu.m4a');
        const audioExists = fs.existsSync(audioPath);
        
        // 👑 ULTIMATE PRO MENU WITH NEW STYLE 👑
        let dec = `╔════════════════════════════════════╗
║    👑 *ULTIMATE BOSS MENU* 👑    ║
╠════════════════════════════════════╣
║  ✦ *Bot Name* : ${config.BOT_NAME}
║  ✦ *Owner* : ${config.OWNER_NAME}
║  ✦ *Prefix* : [${config.PREFIX}]
║  ✦ *Version* : 5.0 ULTIMATE
║  ✦ *Runtime* : ${runtime(process.uptime())}
║  ✦ *Platform* : ${os.platform()}
║  ✦ *Mode* : ${config.MODE}
╠════════════════════════════════════╣
║             📥 *DOWNLOAD* 📥        ║
╠════════════════════════════════════╣
║  ✦ 🟦 facebook   ✦ 📁 mediafire
║  ✦ 🎵 tiktok     ✦ 🐦 twitter
║  ✦ 📷 insta      ✦ 📦 apk
║  ✦ 🖼️ img        ✦ ▶️ tt2
║  ✦ 📌 pins       ✦ 🔄 apk2
║  ✦ 🔵 fb2        ✦ 📍 pinterest
║  ✦ 🎶 spotify    ✦ 🎧 play
║  ✦ 🎧 play2      ✦ 🔉 audio
║  ✦ 🎬 video      ✦ 📹 video2
║  ✦ 🎵 ytmp3      ✦ 📹 ytmp4
║  ✦ 🎶 song       ✦ 🎬 darama
║  ✦ ☁️ gdrive     ✦ 🌐 ssweb
║  ✦ 🎵 tiks
╠════════════════════════════════════╣
║             👥 *GROUP* 👥           ║
╠════════════════════════════════════╣
║  ✦ 🔗 grouplink  ✦ 🚪 kickall
║  ✦ 🚷 kickall2   ✦ 🚫 kickall3
║  ✦ ➕ add        ✦ ➖ remove
║  ✦ 👢 kick       ✦ ⬆️ promote
║  ✦ ⬇️ demote     ✦ 🚮 dismiss
║  ✦ 🔄 revoke     ✦ 👋 setgoodbye
║  ✦ 🎉 setwelcome ✦ 🗑️ delete
║  ✦ 🖼️ getpic     ✦ ℹ️ ginfo
║  ✦ ⏳ disappear  ✦ 📝 allreq
║  ✦ ✏️ updategname ✦ 📝 updategdesc
║  ✦ 📩 joinrequests ✦ 📨 senddm
║  ✦ 🏃 nikal      ✦ 🔇 mute
║  ✦ 🔊 unmute     ✦ 🔒 lockgc
║  ✦ 🔓 unlockgc   ✦ 📩 invite
║  ✦ #️⃣ tag       ✦ 🏷️ hidetag
║  ✦ @️⃣ tagall    ✦ 👔 tagadmins
╠════════════════════════════════════╣
║            🎭 *REACTIONS* 🎭         ║
╠════════════════════════════════════╣
║  ✦ 👊 bully      ✦ 🤗 cuddle
║  ✦ 😢 cry        ✦ 🤗 hug
║  ✦ 🐺 awoo       ✦ 💋 kiss
║  ✦ 👅 lick       ✦ 🖐️ pat
║  ✦ 😏 smug       ✦ 🔨 bonk
║  ✦ 🚀 yeet       ✦ 😊 blush
║  ✦ 😄 smile      ✦ 👋 wave
║  ✦ ✋ highfive   ✦ 🤝 handhold
║  ✦ 🍜 nom        ✦ 🦷 bite
║  ✦ 🤗 glomp      ✦ 👋 slap
║  ✦ 💀 kill       ✦ 😊 happy
║  ✦ 😉 wink       ✦ 👉 poke
║  ✦ 💃 dance      ✦ 😬 cringe
╠════════════════════════════════════╣
║            🎨 *LOGO MAKER* 🎨       ║
╠════════════════════════════════════╣
║  ✦ 💡 neonlight  ✦ 🎀 blackpink
║  ✦ 🐉 dragonball ✦ 🎭 3dcomic
║  ✦ 🇺🇸 america   ✦ 🍥 naruto
║  ✦ 😢 sadgirl    ✦ ☁️ clouds
║  ✦ 🚀 futuristic ✦ 📜 3dpaper
║  ✦ ✏️ eraser     ✦ 🌇 sunset
║  ✦ 🍃 leaf       ✦ 🌌 galaxy
║  ✦ 💀 sans       ✦ 💥 boom
║  ✦ 💻 hacker     ✦ 😈 devilwings
║  ✦ 🇳🇬 nigeria   ✦ 💡 bulb
║  ✦ 👼 angelwings ✦ ♈ zodiac
║  ✦ 💎 luxury     ✦ 🎨 paint
║  ✦ ❄️ frozen     ✦ 🏰 castle
║  ✦ 🖋️ tatoo     ✦ 🔫 valorant
║  ✦ 🐻 bear       ✦ 🔠 typography
║  ✦ 🎂 birthday
╠════════════════════════════════════╣
║             👑 *OWNER* 👑           ║
╠════════════════════════════════════╣
║  ✦ 👑 owner      ✦ 📜 menu
║  ✦ 📜 menu2      ✦ 📊 vv
║  ✦ 📋 listcmd    ✦ 📚 allmenu
║  ✦ 📦 repo       ✦ 🚫 block
║  ✦ ✅ unblock    ✦ 🖼️ fullpp
║  ✦ 🖼️ setpp      ✦ 🔄 restart
║  ✦ ⏹️ shutdown   ✦ 🔄 updatecmd
║  ✦ 💚 alive      ✦ 🏓 ping
║  ✦ 🆔 gjid       ✦ 🆔 jid
╠════════════════════════════════════╣
║              🎉 *FUN* 🎉            ║
╠════════════════════════════════════╣
║  ✦ 🤪 shapar     ✦ ⭐ rate
║  ✦ 🤬 insult     ✦ 💻 hack
║  ✦ 💘 ship       ✦ 🎭 character
║  ✦ 💌 pickup     ✦ 😆 joke
║  ✦ ❤️ hrt        ✦ 😊 hpy
║  ✦ 😔 syd        ✦ 😠 anger
║  ✦ 😳 shy        ✦ 💋 kiss
║  ✦ 🧐 mon        ✦ 😕 cunfuzed
║  ✦ ✋ hand       ✦ 🏃 nikal
║  ✦ 🤲 hold       ✦ 🤗 hug
║  ✦ 🎵 hifi       ✦ 👉 poke
╠════════════════════════════════════╣
║             🔄 *CONVERT* 🔄         ║
╠════════════════════════════════════╣
║  ✦ 🏷️ sticker    ✦ 🏷️ sticker2
║  ✦ 😀 emojimix   ✦ ✨ fancy
║  ✦ 🖼️ take       ✦ 🎵 tomp3
║  ✦ 🗣️ tts        ✦ 🌐 trt
║  ✦ 🔢 base64     ✦ 🔠 unbase64
║  ✦ 010 binary    ✦ 🔤 dbinary
║  ✦ 🔗 tinyurl    ✦ 🌐 urldecode
║  ✦ 🌐 urlencode  ✦ 🌐 url
║  ✦ 🔁 repeat     ✦ ❓ ask
║  ✦ 📖 readmore
╠════════════════════════════════════╣
║               🤖 *AI* 🤖            ║
╠════════════════════════════════════╣
║  ✦ 🧠 ai         ✦ 🤖 gpt3
║  ✦ 🤖 gpt2       ✦ 🤖 gptmini
║  ✦ 🤖 gpt        ✦ 🔵 meta
║  ✦ 📦 blackbox   ✦ 🌈 luma
║  ✦ 🎧 dj         ✦ 👑 DARKZONE
║  ✦ 🤵 IRFAN      ✦ 🧠 gpt4
║  ✦ 🔍 bing       ✦ 🎨 imagine
║  ✦ 🖼️ imagine2   ✦ 🤖 copilot
╠════════════════════════════════════╣
║              ⚡ *MAIN* ⚡            ║
╠════════════════════════════════════╣
║  ✦ 🏓 ping       ✦ 🏓 ping2
║  ✦ 🚀 speed      ✦ 📡 live
║  ✦ 💚 alive      ✦ ⏱️ runtime
║  ✦ ⏳ uptime     ✦ 📦 repo
║  ✦ 👑 owner      ✦ 📜 menu
║  ✦ 📜 menu2      ✦ 🔄 restart
╠════════════════════════════════════╣
║             🎎 *ANIME* 🎎           ║
╠════════════════════════════════════╣
║  ✦ 🤬 fack       ✦ ✅ truth
║  ✦ 😨 dare       ✦ 🐶 dog
║  ✦ 🐺 awoo       ✦ 👧 garl
║  ✦ 👰 waifu      ✦ 🐱 neko
║  ✦ 🧙 megnumin   ✦ 👗 maid
║  ✦ 👧 loli       ✦ 🎎 animegirl
║  ✦ 🎎 animegirl1 ✦ 🎎 animegirl2
║  ✦ 🎎 animegirl3 ✦ 🎎 animegirl4
║  ✦ 🎎 animegirl5 ✦ 🎬 anime1
║  ✦ 🎬 anime2     ✦ 🎬 anime3
║  ✦ 🎬 anime4     ✦ 🎬 anime5
║  ✦ 📰 animenews  ✦ 🦊 foxgirl
║  ✦ 🍥 naruto
╠════════════════════════════════════╣
║             ℹ️ *OTHER* ℹ️           ║
╠════════════════════════════════════╣
║  ✦ 🕒 timenow    ✦ 📅 date
║  ✦ 🔢 count      ✦ 🧮 calculate
║  ✦ 🔢 countx     ✦ 🎲 flip
║  ✦ 🪙 coinflip   ✦ 🎨 rcolor
║  ✦ 🎲 roll       ✦ ℹ️ fact
║  ✦ 💻 cpp        ✦ 🎲 rw
║  ✦ 💑 pair       ✦ 💑 pair2
║  ✦ 💑 pair3      ✦ ✨ fancy
║  ✦ 🎨 logo       ✦ 📖 define
║  ✦ 📰 news       ✦ 🎬 movie
║  ✦ ☀️ weather    ✦ 📦 srepo
║  ✦ 🤬 insult     ✦ 💾 save
║  ✦ 🌐 wikipedia  ✦ 🔑 gpass
║  ✦ 👤 githubstalk ✦ 🔍 yts
║  ✦ 📹 ytv
╚════════════════════════════════════╝
╔════════════════════════════════════╗
║  👑 *${config.BOT_NAME}* 👑       ║
║  ✦ ${config.DESCRIPTION} ✦        ║
╚════════════════════════════════════╝`;

        // Send image with menu - AB YAHAN FIXED URL USE HO RAHA HAI
        await conn.sendMessage(
            from,
            {
                image: { url: MENU_IMAGE }, // DIRECT URL, CONFIG SE NAHI LEGA
                caption: dec,
                contextInfo: {
                    mentionedJid: [m.sender],
                    forwardingScore: 999,
                    isForwarded: true,
                    forwardedNewsletterMessageInfo: {
                        newsletterJid: '120363422481806597@newsletter',
                        newsletterName: config.BOT_NAME,
                        serverMessageId: 143
                    },
                    externalAdReply: {
                        title: "👑 ULTIMATE PRO MENU 👑",
                        body: "✨ 300+ Commands ✨",
                        mediaType: 1,
                        thumbnailUrl: MENU_IMAGE, // YAHAN BHI FIXED URL
                        sourceUrl: "https://whatsapp.com/channel/0029VbC210i2P59dHYVlXW1K",
                        showAdAttribution: true
                    }
                }
            },
            { quoted: mek }
        );

        // Share audio if exists
        if (audioExists) {
            try {
                await conn.sendMessage(from, {
                    audio: fs.readFileSync(audioPath),
                    mimetype: 'audio/mp4',
                    ptt: true,
                }, { quoted: mek });
            } catch (audioErr) {
                console.log("Audio error:", audioErr);
                // Continue without audio
            }
        }
        
    } catch (e) {
        console.log(e);
        reply(`❌ Error: ${e.message}`);
    }
});
