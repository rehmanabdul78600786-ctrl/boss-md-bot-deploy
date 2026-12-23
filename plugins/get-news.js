const axios = require('axios');
const cheerio = require('cheerio');
const { cmd } = require('../command');
const { card } = require('../lib/style');

cmd({
    pattern: "news",
    desc: "Latest news headlines (Dawn).",
    category: "news",
    react: "📰",
    filename: __filename
},
async (conn, mek, m, { from, reply }) => {
    try {
        const { data } = await axios.get('https://www.dawn.com/feeds/home', {
            timeout: 20000, headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        const $ = cheerio.load(data, { xmlMode: true });
        const items = $('item').slice(0, 7).toArray().map(el => ({
            title: $(el).children('title').text().trim(),
            link: $(el).children('link').text().trim(),
            image: $(el).find('media\\:thumbnail').first().attr('url')
        })).filter(i => i.title);
        if (!items.length) return reply('❌ Abhi koi news nahi mili.');
        const caption = card('📰 TAAZA KHABREIN', items.map((n, i) => `┃ *${i + 1}.* ${n.title}\n┃ 🔗 ${n.link}`).join('\n┃\n') + '\n┃\n┃ _Source: Dawn_');
        const image = items.find(i => /^https?:/.test(i.image || ''))?.image;
        const sendText = () => conn.sendMessage(from, { text: caption }, { quoted: mek });
        if (image) await conn.sendMessage(from, { image: { url: image }, caption }, { quoted: mek }).catch(sendText);
        else await sendText();
    } catch (e) {
        console.error('news:', e.message);
        reply('❌ News abhi nahi aa rahi, thori dair baad try karo.');
    }
});
