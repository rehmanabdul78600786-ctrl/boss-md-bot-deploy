const { qapi } = require('../lib/qapi');
const { cmd, commands } = require('../command');
cmd({
    pattern: "weather",
    desc: "🌤 Get weather information for a location",
    react: "🌤",
    category: "other",
    filename: __filename
},
async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) return reply("❗ Please provide a city name. Usage: .weather [city name]");
        const w = await qapi('/tools/weather', { city: q });
        const weather = `
> 🌍 *Weather: ${w.city}* 🌍
> 🌡️ *Temperature*: ${w.temp_c}°C
> 🤗 *Feels Like*: ${w.feels_like_c}°C
> ☁️ *Condition*: ${w.condition}
> 💧 *Humidity*: ${w.humidity}%
> 💨 *Wind*: ${w.wind_kmph} km/h

> *𝘽𝙊𝙎𝙎-𝙈𝘿*
`;
        return reply(weather);
    } catch (e) {
        console.log(e);
        if (e.response && e.response.status === 404) {
            return reply("🚫 City not found. Please check the spelling and try again.");
        }
        return reply("⚠️ An error occurred while fetching the weather information. Please try again later.");
    }
});
                 
