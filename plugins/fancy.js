const { cmd } = require('../command');
const config = require('../config');

// TERI NAYI FIXED IMAGE
const FANCY_IMAGE = 'https://files.catbox.moe/5c4zf0.jpg';

cmd({
    pattern: "fancy2",
    alias: ["style2", "font2", "fancytext2", "f3", "fonts3"],
    react: "🎨",
    desc: "Convert text to fancy fonts (30+ styles)",
    category: "fun",
    use: ".fancy3 <your text>",
    filename: __filename
}, async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) {
            return await reply(`╔══════════════════════════════╗
║      🎨 *FANCY FONTS* 🎨     ║
╠══════════════════════════════╣
║  Please provide text!       ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  Example:                   ║
║  • .fancy3 hello            ║
║  • .fancy3 boss             ║
║  • .fancy3 love you         ║
╚══════════════════════════════╝`);
        }

        // Generate all fancy fonts
        const fonts = generateFancyFonts(q);
        
        const fancyMessage = `╔══════════════════════════════╗
║     🎨 *FANCY FONTS* 🎨     ║
╠══════════════════════════════╣
║  ✦ *Original* : ${q}
║  ✦ *Styles*   : 30+ Unique
╠══════════════════════════════╣
║  🅰️ *STYLE 1 - BOLD*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.bold}
║  ${fonts.boldItalic}
║  ${fonts.boldFraktur}
╠══════════════════════════════╣
║  ✍️ *STYLE 2 - CURSIVE*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.script}
║  ${fonts.scriptBold}
║  ${fonts.fraktur}
╠══════════════════════════════╣
║  ⭕ *STYLE 3 - CIRCLED*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.circled}
║  ${fonts.squared}
║  ${fonts.parenthesized}
╠══════════════════════════════╣
║  🔤 *STYLE 4 - UNIQUE*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.monospace}
║  ${fonts.doubleStruck}
║  ${fonts.sansSerif}
╠══════════════════════════════╣
║  🔄 *STYLE 5 - SPECIAL*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.fullwidth}
║  ${fonts.regional}
║  ${fonts.smallCaps}
╠══════════════════════════════╣
║  🎯 *STYLE 6 - DECORATIVE*
║  ━━━━━━━━━━━━━━━━━━━━━━━━
║  ${fonts.rotated}
║  ${fonts.flipped}
║  ${fonts.strikethrough}
╚══════════════════════════════╝
╔══════════════════════════════╗
║  ✨ *${config.BOT_NAME}* ✨  ║
║  🎨 30+ Fancy Fonts 🎨      ║
╚══════════════════════════════╝`;

        // Sirf image send karega - SYNTAX FIXED
        await conn.sendMessage(
            from,
            {
                image: { url: FANCY_IMAGE },
                caption: fancyMessage,
                contextInfo: {
                    mentionedJid: [m.sender],
                    forwardingScore: 999,
                    isForwarded: true
                }
            },
            { quoted: mek }
        );

        // React with paintbrush
        await conn.sendMessage(from, {
            react: { text: "🎨", key: mek.key }
        });

    } catch (error) {
        console.error("FANCY command error:", error);
        await reply(`╔════════════════════════╗
║     ❌ ERROR ❌      ║
╠════════════════════════╣
║  Something went wrong! ║
║  Please try again.     ║
╚════════════════════════╝`);
    }
});

// Function to generate fancy fonts - BILKUL TERA WAISA
function generateFancyFonts(text) {
    return {
        // Bold
        bold: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(119743 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(119745 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Bold Italic
        boldItalic: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(119795 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(119797 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Script
        script: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(119951 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(119953 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Script Bold
        scriptBold: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120003 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120005 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Fraktur
        fraktur: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120055 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120057 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Bold Fraktur
        boldFraktur: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120107 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120109 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Double Struck
        doubleStruck: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120159 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120161 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Monospace
        monospace: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120211 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120213 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Circled
        circled: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(9398 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(9424 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Squared
        squared: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(127280 + (char.charCodeAt(0) - 65));
            return char;
        }).join(''),
        
        // Parenthesized
        parenthesized: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(9372 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(9372 + (char.charCodeAt(0) - 97 + 26));
            return char;
        }).join(''),
        
        // Fullwidth
        fullwidth: text.split('').map(char => {
            if (char.match(/[A-Za-z0-9]/)) return String.fromCodePoint(65248 + char.charCodeAt(0));
            return char;
        }).join(''),
        
        // Sans Serif
        sansSerif: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(120263 + (char.charCodeAt(0) - 65));
            if (char.match(/[a-z]/)) return String.fromCodePoint(120265 + (char.charCodeAt(0) - 97));
            return char;
        }).join(''),
        
        // Regional Indicators
        regional: text.split('').map(char => {
            if (char.match(/[A-Z]/)) return String.fromCodePoint(127462 + (char.charCodeAt(0) - 65));
            return char;
        }).join(''),
        
        // Small Caps
        smallCaps: text.split('').map(char => {
            if (char.match(/[a-z]/)) return String.fromCodePoint(119834 + (char.charCodeAt(0) - 97 + 26));
            return char;
        }).join(''),
        
        // Rotated (mirror)
        rotated: text.split('').reverse().join(''),
        
        // Flipped (upside down)
        flipped: text.split('').map(char => {
            const flipMap = {
                'a': 'ɐ', 'b': 'q', 'c': 'ɔ', 'd': 'p', 'e': 'ǝ',
                'f': 'ɟ', 'g': 'ƃ', 'h': 'ɥ', 'i': 'ı', 'j': 'ɾ',
                'k': 'ʞ', 'l': 'l', 'm': 'ɯ', 'n': 'u', 'o': 'o',
                'p': 'd', 'q': 'b', 'r': 'ɹ', 's': 's', 't': 'ʇ',
                'u': 'n', 'v': 'ʌ', 'w': 'ʍ', 'x': 'x', 'y': 'ʎ',
                'z': 'z', 'A': '∀', 'B': 'B', 'C': 'Ɔ', 'D': 'D',
                'E': 'Ǝ', 'F': 'Ⅎ', 'G': 'G', 'H': 'H', 'I': 'I',
                'J': 'J', 'K': 'K', 'L': '˥', 'M': 'W', 'N': 'N',
                'O': 'O', 'P': 'Ԁ', 'Q': 'Q', 'R': 'R', 'S': 'S',
                'T': '┴', 'U': '∩', 'V': 'Λ', 'W': 'M', 'X': 'X',
                'Y': '⅄', 'Z': 'Z', '0': '0', '1': 'Ɩ', '2': 'ᄅ',
                '3': 'Ɛ', '4': 'ㄣ', '5': 'ϛ', '6': '9', '7': 'ㄥ',
                '8': '8', '9': '6'
            };
            return flipMap[char] || char;
        }).join(''),
        
        // Strikethrough
        strikethrough: text.split('').map(char => char + '̶').join('')
    };
}

// Love fancy specific command
cmd({
    pattern: "lovefancy",
    alias: ["flove", "fancylove"],
    react: "💘",
    desc: "Fancy love you fonts",
    category: "fun",
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    try {
        const loveText = "love you";
        const fonts = generateFancyFonts(loveText);
        
        const loveMessage = `╔══════════════════════════════╗
║      💘 *LOVE FONTS* 💘     ║
╠══════════════════════════════╣
║  ✦ *Original* : love you
╠══════════════════════════════╣
║  🅰️ ${fonts.bold}
║  ✍️ ${fonts.script}
║  ⭕ ${fonts.circled}
║  🔤 ${fonts.monospace}
║  🎯 ${fonts.doubleStruck}
║  🔄 ${fonts.sansSerif}
║  💫 ${fonts.fraktur}
║  ✨ ${fonts.boldItalic}
║  💝 ${fonts.scriptBold}
║  💕 ${fonts.fullwidth}
║  💗 ${fonts.squared}
║  💓 ${fonts.parenthesized}
║  💖 ${fonts.regional}
║  💘 ${fonts.smallCaps}
║  💟 ${fonts.flipped}
╚══════════════════════════════╝
╔══════════════════════════════╗
║  💘 *${config.BOT_NAME}* 💘  ║
╚══════════════════════════════╝`;

        await conn.sendMessage(
            from,
            {
                image: { url: FANCY_IMAGE },
                caption: loveMessage,
                contextInfo: {
                    mentionedJid: [m.sender],
                    forwardingScore: 999,
                    isForwarded: true
                }
            },
            { quoted: mek }
        );

        await conn.sendMessage(from, {
            react: { text: "💘", key: mek.key }
        });

    } catch (error) {
        console.error("LOVEFANCY error:", error);
        reply("❌ Error generating love fonts!");
    }
});