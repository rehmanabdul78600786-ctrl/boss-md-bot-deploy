const { cmd } = require('../command');
const axios = require('axios');
const config = require('../config');

// 🎯 MENU STYLE - WOHI JO TUJHE PASAND HAI
const DESIGN = {
    header: "╔═══❖・【 𝘽𝙊𝙎𝙎 𝙋𝘼𝙄𝙍𝙄𝙉𝙂 】・❖═══╗",
    footer: "╚══❖・© ᴾᴼᵂᴱᴿᴱᴰ ᴮʸ 𝘽𝙊𝙎𝙎-𝙈𝘿・❖",
    line: "══════════════════════════",
    successIcon: "✅",
    errorIcon: "❌",
    phoneIcon: "📱",
    codeIcon: "🔐",
    timeIcon: "⏰",
    infoIcon: "📌",
    warnIcon: "⚠️",
    star: "⭐",
    arrow: "➜",
    point: "•"
};

cmd({
    pattern: "pair",
    alias: ["getpair", "clonebot"],
    react: "✅",
    desc: "Get pairing code for BOSS-MD bot",
    category: "download",
    use: ".pair 923452401XXX",
    filename: __filename
}, async (conn, mek, m, { from, quoted, body, isCmd, command, args, q, isGroup, senderNumber, reply }) => {
    try {
        const phoneNumber = q ? q.trim().replace(/[^0-9]/g, '') : senderNumber.replace(/[^0-9]/g, '');

        if (!phoneNumber || phoneNumber.length < 10 || phoneNumber.length > 15) {
            return await reply(`${DESIGN.header}\n` +
                `║\n` +
                `║  ${DESIGN.errorIcon} *ERROR*\n` +
                `║  ${DESIGN.line}\n` +
                `║  ${DESIGN.point} Invalid number\n` +
                `║  ${DESIGN.point} Format: 923452401XXX\n` +
                `║  ${DESIGN.point} Example: .pair 923001234567\n` +
                `║\n` +
                `${DESIGN.footer}`);
        }

        await conn.sendMessage(from, {
            react: { text: "⏳", key: mek.key }
        });

        // PEHLA MESSAGE - WELCOME MSG (JO USER KO JAYE)
        const welcomeMsg = `${DESIGN.header}\n` +
            `║\n` +
            `║  ${DESIGN.star} *WELCOME TO BOSS PAIRING* ${DESIGN.star}\n` +
            `║  ${DESIGN.line}\n` +
            `║  ${DESIGN.point} Processing your request...\n` +
            `║  ${DESIGN.point} Please wait few seconds\n` +
            `║  ${DESIGN.point} Number: \`${phoneNumber}\`\n` +
            `║\n` +
            `${DESIGN.footer}`;
        
        await reply(welcomeMsg);

        const response = await axios.get(`https://pairing-site-boss-874t.onrender.com/code?number=${encodeURIComponent(phoneNumber)}`);

        if (!response.data || !response.data.code) {
            return await reply(`${DESIGN.header}\n` +
                `║\n` +
                `║  ${DESIGN.errorIcon} *FAILED*\n` +
                `║  ${DESIGN.line}\n` +
                `║  ${DESIGN.point} No code received\n` +
                `║  ${DESIGN.point} Try again later\n` +
                `║\n` +
                `${DESIGN.footer}`);
        }

        const pairingCode = response.data.code;
        
        // MAIN MESSAGE - SUCCESS
        const finalMsg = `${DESIGN.header}\n` +
            `║\n` +
            `║  ${DESIGN.successIcon} *SUCCESS* ${DESIGN.successIcon}\n` +
            `║  ${DESIGN.line}\n` +
            `║  ${DESIGN.phoneIcon} *Number:* \`${phoneNumber}\`\n` +
            `║  ${DESIGN.codeIcon} *Code:* \`${pairingCode}\`\n` +
            `║  ${DESIGN.timeIcon} *Time:* ${new Date().toLocaleTimeString()}\n` +
            `║  ${DESIGN.line}\n` +
            `║  ${DESIGN.arrow} *HOW TO USE*\n` +
            `║  ${DESIGN.point} Open WhatsApp\n` +
            `║  ${DESIGN.point} Linked Devices\n` +
            `║  ${DESIGN.point} Link a Device\n` +
            `║  ${DESIGN.point} Enter code\n` +
            `║  ${DESIGN.line}\n` +
            `║  ${DESIGN.warnIcon} *Note*\n` +
            `║  ${DESIGN.point} Valid for 15 minutes\n` +
            `║  ${DESIGN.point} One-time use only\n` +
            `║\n` +
            `${DESIGN.footer}`;

        await reply(finalMsg);

        await conn.sendMessage(from, {
            react: { text: "✅", key: mek.key }
        });

    } catch (error) {
        console.error("Pair command error:", error);
        
        const errorMsg = `${DESIGN.header}\n` +
            `║\n` +
            `║  ${DESIGN.errorIcon} *SYSTEM ERROR*\n` +
            `║  ${DESIGN.line}\n` +
            `║  ${DESIGN.point} ${error.message || "Unknown error"}\n` +
            `║  ${DESIGN.point} Try again later\n` +
            `║\n` +
            `${DESIGN.footer}`;
        
        await reply(errorMsg);
        
        await conn.sendMessage(from, {
            react: { text: "❌", key: mek.key }
        });
    }
});

cmd({
    pattern: "pairinfo",
    alias: ["pairhelp"],
    react: "ℹ️",
    desc: "Show pairing system information",
    category: "info",
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    const infoMsg = `${DESIGN.header}\n` +
        `║\n` +
        `║  ${DESIGN.infoIcon} *PAIR GUIDE*\n` +
        `║  ${DESIGN.line}\n` +
        `║  ${DESIGN.point} *Command:* .pair <number>\n` +
        `║  ${DESIGN.point} *Example:* .pair 923452401XXX\n` +
        `║  ${DESIGN.point} *Format:* Without + sign\n` +
        `║  ${DESIGN.point} *Validity:* 15 minutes\n` +
        `║  ${DESIGN.line}\n` +
        `║  ${DESIGN.warnIcon} *IMPORTANT*\n` +
        `║  ${DESIGN.point} One-time use code\n` +
        `║  ${DESIGN.point} Keep it private\n` +
        `║  ${DESIGN.point} Use immediately\n` +
        `║\n` +
        `${DESIGN.footer}`;
    
    await reply(infoMsg);
});