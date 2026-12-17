const { cmd } = require('../command');
const axios = require('axios');
const config = require('../config');

// FIXED IMAGE FOR APK MENU
const APK_IMAGE = 'https://files.catbox.moe/5c4zf0.jpg';

// Common app search database
const appDatabase = {
    'whatsapp': {
        name: 'WhatsApp Messenger',
        package: 'com.whatsapp',
        url: 'https://apkfab.com/whatsapp-messenger/com.whatsapp'
    },
    'fouad': {
        name: 'Fouad WhatsApp',
        package: 'com.fouadwhatsapp',
        url: 'https://apkfab.com/fouad-whatsapp/com.fouadwhatsapp'
    },
    'gb': {
        name: 'GB WhatsApp',
        package: 'com.gbwhatsapp',
        url: 'https://apkfab.com/gb-whatsapp/com.gbwhatsapp'
    },
    'fm': {
        name: 'FM WhatsApp',
        package: 'com.fmwhatsapp',
        url: 'https://apkfab.com/fm-whatsapp/com.fmwhatsapp'
    },
    'yo': {
        name: 'YO WhatsApp',
        package: 'com.yowhatsapp',
        url: 'https://apkfab.com/yo-whatsapp/com.yowhatsapp'
    },
    'plus': {
        name: 'WhatsApp Plus',
        package: 'com.whatsappplus',
        url: 'https://apkfab.com/whatsapp-plus/com.whatsappplus'
    },
    'ag': {
        name: 'AG WhatsApp',
        package: 'com.agwhatsapp',
        url: 'https://apkfab.com/ag-whatsapp/com.agwhatsapp'
    },
    'facebook': {
        name: 'Facebook',
        package: 'com.facebook.katana',
        url: 'https://apkfab.com/facebook/com.facebook.katana'
    },
    'instagram': {
        name: 'Instagram',
        package: 'com.instagram.android',
        url: 'https://apkfab.com/instagram/com.instagram.android'
    },
    'snapchat': {
        name: 'Snapchat',
        package: 'com.snapchat.android',
        url: 'https://apkfab.com/snapchat/com.snapchat.android'
    },
    'tiktok': {
        name: 'TikTok',
        package: 'com.zhiliaoapp.musically',
        url: 'https://apkfab.com/tiktok/com.zhiliaoapp.musically'
    }
};

cmd({
    pattern: "apkfab",
    alias: ["apk", "downloadapp", "modapp", "appdl"],
    react: "📦",
    desc: "Download apps from APKFab",
    category: "download",
    use: ".apkfab <app name>",
    filename: __filename
}, async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) {
            return await reply(`╔══════════════════════════════╗
║      📦 *APK DOWNLOADER* 📦   ║
╠══════════════════════════════╣
║  Please provide app name!   ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  Examples:                  ║
║  • .apkfab whatsapp         ║
║  • .apkfab fouad            ║
║  • .apkfab gb               ║
║  • .apkfab facebook         ║
║  • .apkfab instagram        ║
╠══════════════════════════════╣
║  📋 *Type .appslist for all* ║
╚══════════════════════════════╝`);
        }

        // Find the app based on query
        const query = q.toLowerCase().trim();
        let selectedApp = null;
        
        // Direct match
        if (appDatabase[query]) {
            selectedApp = appDatabase[query];
        } else {
            // Search in names
            for (const [key, app] of Object.entries(appDatabase)) {
                if (app.name.toLowerCase().includes(query) || key.includes(query)) {
                    selectedApp = app;
                    break;
                }
            }
        }

        if (!selectedApp) {
            return await reply(`╔══════════════════════════════╗
║      ❌ *NOT FOUND* ❌       ║
╠══════════════════════════════╣
║  App "${q}" not found!      ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  Try: .appslist to see all  ║
║  available apps.            ║
╚══════════════════════════════╝`);
        }

        // Send processing message
        await reply(`╔══════════════════════════════╗
║      🔄 *PROCESSING* 🔄      ║
╠══════════════════════════════╣
║  Fetching ${selectedApp.name}...║
║  Please wait a moment.       ║
╚══════════════════════════════╝`);

        // Call the API
        const apiUrl = `https://arslan-apis.vercel.app/download/apkfab?url=${encodeURIComponent(selectedApp.url)}`;
        
        try {
            const response = await axios.get(apiUrl, { timeout: 10000 });
            
            if (response.data && response.data.status === true) {
                // Success response
                const successMsg = `╔══════════════════════════════╗
║      ✅ *APP FOUND* ✅       ║
╠══════════════════════════════╣
║  ✦ *App* : ${selectedApp.name}
║  ✦ *Package* : ${selectedApp.package}
║  ✦ *Status* : Available
║  ✦ *Creator* : ${response.data.creator || '@Arslan-MD'}
╠══════════════════════════════╣
║  📥 *DOWNLOAD LINK* 📥       ║
║  ━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  ${selectedApp.url}
╠══════════════════════════════╣
║  ⚠️ *Note*:                  ║
║  • Click link to download   ║
║  • Enable unknown sources   ║
║  • Install normally         ║
╚══════════════════════════════╝
╔══════════════════════════════╗
║  📦 *${config.BOT_NAME}* 📦  ║
║  🔥 APK Downloader 🔥        ║
╚══════════════════════════════╝`;

                await conn.sendMessage(
                    from,
                    {
                        image: { url: APK_IMAGE },
                        caption: successMsg,
                        contextInfo: {
                            mentionedJid: [m.sender],
                            forwardingScore: 999,
                            isForwarded: true
                        }
                    },
                    { quoted: mek }
                );

                // Send direct link as button
                await conn.sendMessage(from, {
                    text: `📦 *Download ${selectedApp.name}*\n\n🔗 Link: ${selectedApp.url}\n\n💡 Click the link above to download.`,
                    contextInfo: {
                        externalAdReply: {
                            title: `📦 ${selectedApp.name}`,
                            body: "Click to Download APK",
                            thumbnailUrl: APK_IMAGE,
                            mediaType: 1,
                            sourceUrl: selectedApp.url
                        }
                    }
                }, { quoted: mek });

            } else {
                // API returned false status
                throw new Error("API returned invalid response");
            }

        } catch (apiError) {
            console.error("API Error:", apiError);
            
            // Fallback - send direct link if API fails
            const fallbackMsg = `╔══════════════════════════════╗
║      ⚠️ *DIRECT LINK* ⚠️      ║
╠══════════════════════════════╣
║  API temporarily unavailable ║
║  But here's direct link:    ║
╠══════════════════════════════╣
║  📦 *${selectedApp.name}* 📦
║  ━━━━━━━━━━━━━━━━━━━━━━━━  ║
║  ${selectedApp.url}
╠══════════════════════════════╣
║  ✅ Just click and download! ║
║  📱 Package: ${selectedApp.package}
╚══════════════════════════════╝
╔══════════════════════════════╗
║  📦 *${config.BOT_NAME}* 📦  ║
╚══════════════════════════════╝`;

            await conn.sendMessage(
                from,
                {
                    image: { url: APK_IMAGE },
                    caption: fallbackMsg,
                    contextInfo: {
                        mentionedJid: [m.sender],
                        forwardingScore: 999,
                        isForwarded: true
                    }
                },
                { quoted: mek }
            );
        }

        // React with package
        await conn.sendMessage(from, {
            react: { text: "📦", key: mek.key }
        });

    } catch (error) {
        console.error("APKFAB command error:", error);
        await reply(`╔════════════════════════╗
║     ❌ ERROR ❌      ║
╠════════════════════════╣
║  Something went wrong! ║
║  Please try again.     ║
║  Error: ${error.message}
╚════════════════════════╝`);
    }
});

// List all available apps
cmd({
    pattern: "appslist",
    alias: ["applist", "availableapps", "apklist"],
    react: "📋",
    desc: "List all available apps",
    category: "download",
    filename: __filename
}, async (conn, mek, m, { from, reply }) => {
    
    // Create app list
    let appList = "╔══════════════════════════════╗\n";
    appList += "║     📋 *AVAILABLE APPS* 📋   ║\n";
    appList += "╠══════════════════════════════╣\n";
    
    let count = 1;
    for (const [key, app] of Object.entries(appDatabase)) {
        appList += `║  ${count}. ${app.name}\n`;
        appList += `║     🔹 .apkfab ${key}\n`;
        count++;
    }
    
    appList += "╠══════════════════════════════╣\n";
    appList += "║  💡 *Usage*:                 ║\n";
    appList += "║  • .apkfab <app name>       ║\n";
    appList += "║  • .apkfab whatsapp         ║\n";
    appList += "║  • .apkfab fouad            ║\n";
    appList += "╚══════════════════════════════╝\n";
    appList += `╔══════════════════════════════╗\n`;
    appList += `║  📦 *${config.BOT_NAME}* 📦  ║\n`;
    appList += `╚══════════════════════════════╝`;

    await conn.sendMessage(
        from,
        {
            image: { url: APK_IMAGE },
            caption: appList,
            contextInfo: {
                mentionedJid: [m.sender],
                forwardingScore: 999,
                isForwarded: true
            }
        },
        { quoted: mek }
    );

    await conn.sendMessage(from, {
        react: { text: "📋", key: mek.key }
    });
});

// Search for any app
cmd({
    pattern: "searchapp",
    alias: ["findapp", "appsearch"],
    react: "🔍",
    desc: "Search for any app",
    category: "download",
    use: ".searchapp <app name>",
    filename: __filename
}, async (conn, mek, m, { from, q, reply }) => {
    try {
        if (!q) {
            return await reply("Please provide app name to search!");
        }

        const searchQuery = q.toLowerCase().trim();
        const results = [];
        
        for (const [key, app] of Object.entries(appDatabase)) {
            if (app.name.toLowerCase().includes(searchQuery) || key.includes(searchQuery)) {
                results.push(app);
            }
        }

        if (results.length === 0) {
            return await reply(`❌ No apps found matching "${q}"`);
        }

        let resultMsg = `╔══════════════════════════════╗\n`;
        resultMsg += `║     🔍 *SEARCH RESULTS* 🔍    ║\n`;
        resultMsg += `╠══════════════════════════════╣\n`;
        resultMsg += `║  Found ${results.length} app(s):\n`;
        resultMsg += `╠══════════════════════════════╣\n`;
        
        results.forEach((app, index) => {
            resultMsg += `║  ${index + 1}. ${app.name}\n`;
            resultMsg += `║     📦 .apkfab ${Object.keys(appDatabase).find(key => appDatabase[key] === app)}\n`;
        });
        
        resultMsg += `╚══════════════════════════════╝`;

        await reply(resultMsg);

    } catch (error) {
        console.error("SEARCHAPP error:", error);
        await reply("❌ Error searching for app!");
    }
});