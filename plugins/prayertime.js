const axios = require('axios');
const { cmd } = require('../command');
const { card } = require('../lib/style');

cmd({
    pattern: "praytime",
    alias: ["prayertimes", "prayertime", "ptime"],
    react: "🕌",
    desc: "Get prayer times for a city.",
    category: "islamic",
    use: ".praytime Karachi | .praytime London, UK",
    filename: __filename,
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        const [city, country = 'Pakistan'] = (q || 'Bhakkar').split(',').map(s => s.trim());
        // method 1 = University of Islamic Sciences, Karachi; school 1 = Hanafi Asr
        const { data } = await axios.get('https://api.aladhan.com/v1/timingsByCity', {
            params: { city, country, method: 1, school: 1 }, timeout: 20000
        });
        const { timings: t, date } = data.data;
        const time = v => {
            const [h, min] = v.split(' ')[0].split(':').map(Number);
            return `${h % 12 || 12}:${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
        };
        const caption = card(`🕌 ${city.toUpperCase()}`, [
            `┃ 📅 ${date.readable}`,
            `┃ 🌙 ${date.hijri.day} ${date.hijri.month.en} ${date.hijri.year}`,
            '┃',
            `┃ 🌅 *Fajr:* ${time(t.Fajr)}`,
            `┃ 🌄 *Sunrise:* ${time(t.Sunrise)}`,
            `┃ ☀️ *Dhuhr:* ${time(t.Dhuhr)}`,
            `┃ 🌇 *Asr (Hanafi):* ${time(t.Asr)}`,
            `┃ 🌆 *Maghrib:* ${time(t.Maghrib)}`,
            `┃ 🌃 *Isha:* ${time(t.Isha)}`
        ].join('\n'));
        await conn.sendMessage(from, { image: { url: 'https://files.catbox.moe/4tksgr.jpg' }, caption }, { quoted: mek })
            .catch(() => conn.sendMessage(from, { text: caption }, { quoted: mek }));
    } catch (e) {
        console.error('praytime:', e.message);
        reply('❌ Namaz ke auqat nahi mile. City ka naam check karo, misaal: *.praytime London, UK*');
    }
});
