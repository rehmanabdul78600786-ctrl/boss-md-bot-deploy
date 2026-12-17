const { cmd } = require('../command');
const config = require('../config');

// FIXED OWNER NUMBER
const OWNER_NUMBER = "923076411099";
const OWNER_NAME = "𝘽𝙊𝙎𝙎-𝙈𝘿";

cmd({
    pattern: "owner",
    alias: ["owner", "number"],
    react: "🤭",
    desc: "🤧 Cinematic owner animation",
    category: "main",
    filename: __filename
}, 
async (conn, mek, m, { from, pushname, reply }) => {
    try {
        // ========== CINEMATIC OPENING ==========
        await conn.sendMessage(from, { 
            react: { text: "🎬", key: mek.key } 
        });
        await new Promise(resolve => setTimeout(resolve, 800));

        // FADE IN EFFECT
        await conn.sendMessage(from, {
            text: "✨"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "✨ ✨"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "✨ ✨ ✨"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 600));

        // ========== MAIN REVEAL ==========
        
        // 1. CROWN APPEARS
        await conn.sendMessage(from, {
            text: "👑"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 500));

        // 2. TITLE REVEAL (letter by letter)
        await conn.sendMessage(from, {
            text: "👑 *O*"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: "👑 *OW*"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: "👑 *OWN*"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: "👑 *OWNE*"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 500));

        // 3. BOX APPEARS SLOWLY
        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏━━"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏━━━━"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏━━━━━━"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏━━━━━━━━"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        await conn.sendMessage(from, {
            text: "👑 *OWNER*\n┏━━━━━━━━━━"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        // 4. NAME REVEAL (with typewriter effect)
        const nameText = "┃  ✦ *Name* : 𝘽𝙊𝙎𝙎-𝙈𝘿";
        let currentName = "👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃";
        
        for (let i = 0; i < nameText.length; i++) {
            currentName += nameText[i];
            if (i % 3 === 0) {
                await conn.sendMessage(from, {
                    text: currentName
                }, { quoted: mek });
                await new Promise(resolve => setTimeout(resolve, 50));
            }
        }
        await new Promise(resolve => setTimeout(resolve, 400));

        // 5. NUMBER REVEAL (with highlight)
        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER.slice(0, 5)}\``
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER.slice(0, 8)}\``
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\``
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 500));

        // 6. STATUS WITH GLOW EFFECT
        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 300));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥 O`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥 On`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥 Onl`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥 Onli`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: `👑 *OWNER*\n┏━━━━━━━━━━━━━━━━━━┓\n┃  ✦ *Name* : ${OWNER_NAME}\n┃  ✦ *Number* : \`${OWNER_NUMBER}\`\n┃  ✦ *Status* : 🔥 Online\n┗━━━━━━━━━━━━━━━━━━┛`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 600));

        // 7. USER GREETING WITH SPARKLE
        await conn.sendMessage(from, {
            text: `✨ *Hey ${pushname || 'User'}!* ✨`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 500));

        // 8. CONTACT CARD WITH STYLE
        const vcard = 'BEGIN:VCARD\n' +
                     'VERSION:3.0\n' +
                     `FN:${OWNER_NAME}\n` +
                     `TEL;type=CELL;type=VOICE;waid=${OWNER_NUMBER}:+${OWNER_NUMBER}\n` +
                     'END:VCARD';

        await conn.sendMessage(
            from,
            {
                contacts: {
                    displayName: OWNER_NAME,
                    contacts: [{ vcard }]
                },
                contextInfo: {
                    externalAdReply: {
                        title: "👑 SAVE CONTACT",
                        body: "BOSS MD Owner",
                        thumbnailUrl: "https://files.catbox.moe/tlo129.jpg",
                        mediaType: 1
                    }
                }
            },
            { quoted: mek }
        );

        // ========== 🔥 EPIC FINALE WITH NUMBER HIGHLIGHT 🔥 ==========
        await new Promise(resolve => setTimeout(resolve, 600));
        
        // Fireworks effect
        await conn.sendMessage(from, {
            text: "✨ 👑 ✨"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: "✨ 👑 ✨ 👑 ✨"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 200));

        await conn.sendMessage(from, {
            text: "🎉 👑 ✨ 👑 ✨ 👑 🎉"
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 400));

        // NUMBER HIGHLIGHT - SPECIAL BOX
        await conn.sendMessage(from, {
            text: `╔══════════════════════════╗
║     📞 *OWNER NUMBER* 📞   ║
╠══════════════════════════╣
║                          ║
║     ✦ *${OWNER_NUMBER}* ✦     ║
║                          ║
║  👆 *Click to save* 👆    ║
║  or tap the contact card ║
║                          ║
╚══════════════════════════╝`
        }, { quoted: mek });
        await new Promise(resolve => setTimeout(resolve, 500));

        // DIRECT CHAT LINK WITH NUMBER
        await conn.sendMessage(from, {
            text: `🔗 *Direct Chat Link*
wa.me/${OWNER_NUMBER}

📱 *Save this number*
${OWNER_NUMBER}`,
            contextInfo: {
                externalAdReply: {
                    title: `📞 ${OWNER_NUMBER}`,
                    body: "Click to Chat with Owner",
                    thumbnailUrl: "https://files.catbox.moe/tlo129.jpg",
                    sourceUrl: `https://wa.me/${OWNER_NUMBER}`,
                    mediaType: 1,
                    showAdAttribution: true
                }
            }
        }, { quoted: mek });

        // FINAL MESSAGE WITH NUMBER
        await conn.sendMessage(from, {
            text: `╔══════════════════════════╗
║  👑 *BOSS OWNER* 👑     ║
╠══════════════════════════╣
║  ✦ *Name* : ${OWNER_NAME}
║  ✦ *Number* : \`${OWNER_NUMBER}\`
║  ✦ *Link* : wa.me/${OWNER_NUMBER}
╠══════════════════════════╣
║  💬 *Message me anytime!* 💬
║  I'm always here to help.  ║
╚══════════════════════════╝`
        }, { quoted: mek });

        // Final reactions - MULTIPLE
        await conn.sendMessage(from, { 
            react: { text: "👑", key: mek.key } 
        });
        await new Promise(resolve => setTimeout(resolve, 200));
        
        await conn.sendMessage(from, { 
            react: { text: "📞", key: mek.key } 
        });
        await new Promise(resolve => setTimeout(resolve, 200));
        
        await conn.sendMessage(from, { 
            react: { text: "✅", key: mek.key } 
        });

    } catch (error) {
        console.error(error);
        reply(`👑 *Owner:* wa.me/${OWNER_NUMBER}`);
    }
});
