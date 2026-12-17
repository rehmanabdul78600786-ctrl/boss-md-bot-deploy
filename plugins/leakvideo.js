const { cmd } = require('../command');
const axios = require('axios');

// ================= CONFIGURATION =================
const CONFIG = {
    // API: Agar API nahi hai to yahan apni API lagao
    // Agar API nahi hai to direct download links use kar sakte ho
    API_BASE: "https://arslan-apis.vercel.app", // ⚠️ YAHAN APNI API LAGAO ⚠️
    TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    THUMB: "",
    USER_AGENT: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
};

// Adult content warning message
const AGE_WARNING = `╭━━━〔 *🔞 ADULT CONTENT* 〕━━━┈⊷
┃ ⚠️ *WARNING:* 18+ Content
┃ 🔞 *Age Restriction:* Adults Only
┃ 🚫 *Not for minors*
┃ 📌 *View at your own discretion*
╰━━━━━━━━━━━━━━━━━━┈⊷`;

// ================= UTILITY FUNCTIONS =================

// Retry helper with exponential backoff
async function tryRequest(fn, tries = CONFIG.RETRY_ATTEMPTS) {
    let lastError;
    for (let i = 1; i <= tries; i++) {
        try {
            return await fn();
        } catch (e) {
            lastError = e;
            if (i < tries) {
                const delay = Math.pow(2, i) * 1000; // Exponential backoff
                await new Promise(r => setTimeout(r, delay));
            }
        }
    }
    throw lastError;
}

// React helper with error handling
async function react(sock, mek, emoji) {
    try {
        await sock.sendMessage(mek.key.remoteJid, {
            react: { text: emoji, key: mek.key }
        });
    } catch (e) {
        // Silent fail for reactions
    }
}

// Format file size
function formatFileSize(bytes) {
    if (!bytes) return "Unknown";
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(2) + ' ' + sizes[i];
}

// Format duration
function formatDuration(seconds) {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// ================= STYLING FUNCTIONS =================

function createBox(title, content) {
    return `╭━━━〔 *${title}* 〕━━━┈⊷
${content}
╰━━━━━━━━━━━━━━━━━━┈⊷`;
}

function searchResultBox(data) {
    const content = data.map((item, index) => 
        `┃ ${index + 1}. 📌 *${item.title || 'Untitled'}*
┃    ⏱️ Duration: ${item.duration || 'N/A'}
┃    👁️ Views: ${item.views || 'N/A'}
┃    🔗 Link: ${item.url || 'N/A'}
┃━━━━━━━━━━━━━━━━━━━`
    ).join('\n');
    
    return createBox("🔞 SEARCH RESULTS", content);
}

function videoInfoBox(data) {
    const content = `┃ 📌 *Title:* ${data.title || 'Untitled'}
┃ ⏱️ *Duration:* ${data.duration || 'N/A'}
┃ 👁️ *Views:* ${data.views || 'N/A'}
┃ 📦 *Size:* ${data.size || 'N/A'}
┃ 📁 *Quality:* ${data.quality || 'N/A'}`;
    
    return createBox("📽️ VIDEO INFO", content);
}

// ================= API FUNCTIONS =================

// Search videos - Agar API nahi hai to ye function modify karo
async function searchVideos(query) {
    try {
        // Option 1: Use your own API
        const api = `${CONFIG.API_BASE}/search?q=${encodeURIComponent(query)}`;
        const response = await tryRequest(() => 
            axios.get(api, {
                timeout: CONFIG.TIMEOUT,
                headers: { 'User-Agent': CONFIG.USER_AGENT }
            })
        );
        
        if (response.data?.status && response.data?.results) {
            return response.data.results;
        }
        
        // Option 2: Demo data agar API nahi hai
        return [{
            title: `Sample Video: ${query}`,
            duration: "10:30",
            views: "1.2M",
            url: "https://example.com/video1",
            thumb: CONFIG.THUMB
        }];
        
    } catch (e) {
        console.error("Search error:", e);
        throw new Error("Search failed: " + e.message);
    }
}

// Download video - Agar API nahi hai to ye function modify karo
async function downloadVideo(url) {
    try {
        // Option 1: Use your own API
        const api = `${CONFIG.API_BASE}/download?url=${encodeURIComponent(url)}`;
        const response = await tryRequest(() => 
            axios.get(api, {
                timeout: CONFIG.TIMEOUT,
                headers: { 'User-Agent': CONFIG.USER_AGENT }
            })
        );
        
        if (response.data?.status && response.data?.download_url) {
            return {
                url: response.data.download_url,
                size: response.data.size,
                quality: response.data.quality
            };
        }
        
        // Option 2: Demo data agar API nahi hai
        return {
            url: "https://example.com/video.mp4", // Yahan actual video link do
            size: 15 * 1024 * 1024, // 15MB example
            quality: "720p"
        };
        
    } catch (e) {
        console.error("Download error:", e);
        throw new Error("Download failed: " + e.message);
    }
}

// ================= MAIN COMMAND =================

cmd({
    pattern: "xnxx",
    alias: ["xv", "badshax", "18plus"],
    desc: "Search and download videos (18+)",
    category: "adult",
    react: "🔞",
    filename: __filename
}, async (sock, mek, m, { reply, isGroup, sender }) => {
    try {
        // Extract query
        const text = m.message?.conversation || 
                    m.message?.extendedTextMessage?.text || 
                    m.message?.imageMessage?.caption || "";
        
        const args = text.split(" ").slice(1);
        const query = args.join(" ").trim();

        // Check if query exists
        if (!query) {
            return reply(`*🔞 ADULT VIDEO COMMANDS*\n\n` +
                `*Usage:*\n` +
                `▢ *.xvideo <search term>* - Search videos\n` +
                `▢ *.xvideo <url>* - Download video\n` +
                `▢ *.xvideo help* - Show help\n\n` +
                `*Examples:*\n` +
                `▢ .xvideo hot videos\n` +
                `▢ .xvideo https://example.com/video`);
        }

        // Show help
        if (query.toLowerCase() === 'help') {
            return reply(`*🔞 ADULT CONTENT HELP*\n\n` +
                `*Commands:*\n` +
                `• *.xvideo <term>* - Search videos\n` +
                `• *.xvideo <url>* - Download video\n\n` +
                `*⚠️ Warning:*\n` +
                `• This content is for adults only (18+)\n` +
                `• Use at your own discretion\n` +
                `• Not responsible for misuse\n\n` +
                `*Note:* Make sure API is configured in plugin`);
        }

        // Show age warning
        await reply(AGE_WARNING);
        await react(sock, mek, "🔞");

        // Check if URL or search term
        const isUrl = query.startsWith('http://') || query.startsWith('https://');

        if (isUrl) {
            // Download from URL
            await reply("📥 *Downloading video...*");
            
            const videoData = await downloadVideo(query);
            
            // Prepare video info
            const info = {
                title: "Downloaded Video",
                duration: "N/A",
                views: "N/A",
                size: formatFileSize(videoData.size),
                quality: videoData.quality || "Auto"
            };
            
            // Send thumbnail
            await sock.sendMessage(m.chat, {
                image: { url: CONFIG.THUMB },
                caption: videoInfoBox(info)
            }, { quoted: mek });
            
            // Send video
            await sock.sendMessage(m.chat, {
                video: { url: videoData.url },
                mimetype: "video/mp4",
                caption: `*🔞 Video Downloaded*\n*Powered by BOSS-MD*`
            }, { quoted: mek });
            
            await react(sock, mek, "✅");
            
        } else {
            // Search videos
            await reply("🔍 *Searching videos...*");
            
            const results = await searchVideos(query);
            
            if (!results || results.length === 0) {
                return reply("❌ No results found!");
            }
            
            // Send search results
            await sock.sendMessage(m.chat, {
                image: { url: CONFIG.THUMB },
                caption: searchResultBox(results.slice(0, 5)) // Show first 5 results
            }, { quoted: mek });
            
            // Ask user to select
            await reply(`*To download:*\nUse .xvideo <url>\n\nExample:\n.xvideo ${results[0].url}`);
            
            await react(sock, mek, "✅");
        }

    } catch (e) {
        console.error("Command error:", e);
        await react(sock, mek, "❌");
        
        let errorMsg = "❌ *Error!*\n\n";
        if (e.message.includes("API")) {
            errorMsg += "⚠️ *API not configured!*\n" +
                       "Please set your API in the plugin configuration.\n\n" +
                       "Contact: @boss for support";
        } else {
            errorMsg += "Failed to process request.\n" +
                       "Please try again later.";
        }
        
        reply(errorMsg);
    }
});

// ================= ADDITIONAL COMMANDS =================

// Command to check if API is working
cmd({
    pattern: "xstatus",
    alias: ["xcheck"],
    desc: "Check video API status",
    category: "adult",
    react: "📊",
    filename: __filename
}, async (sock, mek, m, { reply }) => {
    const status = `*🔞 API STATUS*\n\n` +
        `*API URL:* ${CONFIG.API_BASE}\n` +
        `*Status:* ${CONFIG.API_BASE === "https://api.example.com" ? "❌ Not Configured" : "✅ Configured"}\n` +
        `*Timeout:* ${CONFIG.TIMEOUT}ms\n` +
        `*Retries:* ${CONFIG.RETRY_ATTEMPTS}\n\n` +
        `*Note:* Set your API in the plugin configuration to use this feature.`;
    
    reply(status);
});