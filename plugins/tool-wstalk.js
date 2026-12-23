const { cmd } = require('../command');

cmd({
    pattern: "wstalk",
    alias: ["channelstalk", "chinfo"],
    desc: "Get WhatsApp channel information",
    category: "utility",
    react: "🔍",
    filename: __filename
},
async (conn, mek, m, { from, reply, q }) => {
    try {
        // Check if URL is provided
        if (!q) return reply("❌ Please provide a WhatsApp channel URL\nExample: .wstalk https://whatsapp.com/channel/0029VbAkAEhCRs1g8MmyEJ2K");

        // Extract channel ID from URL
        const channelId = q.match(/channel\/([0-9A-Za-z]+)/i)?.[1];
        if (!channelId) return reply("❌ Invalid WhatsApp channel URL");

        // Straight from WhatsApp, no third-party API
        const meta = await conn.newsletterMetadata("invite", channelId);
        if (!meta?.id) return reply("❌ Channel nahi mila");
        const thread = meta.thread_metadata || {};
        const data = {
            title: meta.name || thread.name?.text || 'N/A',
            followers: meta.subscribers || thread.subscribers_count || 'N/A',
            description: meta.description || thread.description?.text || 'N/A',
            img: meta.preview ? `https://pps.whatsapp.net${meta.preview}` : null
        };

        // Format the information
        const channelInfo = `╭━━〔 *CHANNEL INFO* 〕━━┈⊷
┃◈╭─────────────·๏
┃◈┃• *📢 Title*: ${data.title}
┃◈┃• *👥 Followers*: ${data.followers}
┃◈┃• *📝 Description*: ${data.description.replace(/\n/g, '\n┃◈┃• ')}
┃◈└───────────┈⊷
╰──────────────┈⊷
> 𝘽𝙊𝙎𝙎-𝙈𝘿`;

        // Send message with channel image
        await conn.sendMessage(from, {
            ...(data.img ? { image: { url: data.img }, caption: channelInfo } : { text: channelInfo }),
            contextInfo: {
                forwardingScore: 999,
                isForwarded: true
            }
        }, { quoted: mek });

    } catch (e) {
        console.error("Error in wstalk command:", e);
        reply(`❌ Error: ${e.response?.data?.message || e.message}`);
    }
});
