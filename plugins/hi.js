const { cmd } = require('../command');
const axios = require('axios');

cmd({
    pattern: "hi",
    alias: ["hello", "hey", "hii", "hlw", "hlwo", "welcome"],
    desc: "Ultimate greeting with working animations",
    category: "fun",
    react: "👋",
    filename: __filename
},
async (Void, citel, text) => {
    try {
        const sender = citel.pushName || 'User';
        const senderJid = citel.sender;
        const isGroup = citel.isGroup;
        const chatId = citel.chat;
        
        // Get current time
        const now = new Date();
        const hours = now.getHours();
        let timeGreeting = "Good ";
        if (hours < 12) timeGreeting += "Morning";
        else if (hours < 17) timeGreeting += "Afternoon";
        else if (hours < 20) timeGreeting += "Evening";
        else timeGreeting += "Night";
        
        // Get group info if in group
        let groupMetadata = null;
        let groupName = "";
        let groupDesc = "";
        let groupMembers = 0;
        let ppUrl = null;
        
        if (isGroup) {
            try {
                groupMetadata = await Void.groupMetadata(chatId);
                groupName = groupMetadata.subject || "Group";
                groupDesc = groupMetadata.desc || "No description";
                groupMembers = groupMetadata.participants?.length || 0;
                
                // Get group profile picture
                try {
                    ppUrl = await Void.profilePictureUrl(chatId, 'image');
                } catch {
                    ppUrl = "https://i.ibb.co/4T7B5cK/default-pp.png";
                }
            } catch (e) {
                console.log("Group metadata error:", e);
            }
        }
        
        // Get user profile picture
        let userPp = null;
        try {
            userPp = await Void.profilePictureUrl(senderJid, 'image');
        } catch {
            userPp = "https://i.ibb.co/4T7B5cK/default-pp.png";
        }
        
        // ===== WORKING ANIMATIONS - FIXED =====
        
        // Method 1: Simple working animation
        await Void.sendMessage(chatId, {
            react: {
                text: "⏳",
                key: citel.key
            }
        });
        
        // Send typing indicator
        await Void.sendPresenceUpdate('composing', chatId);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Send recording indicator
        await Void.sendPresenceUpdate('recording', chatId);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Send initial message
        const initialMsg = await Void.sendMessage(chatId, { 
            text: `👋 *Hello ${sender}!*` 
        });
        
        // Animation steps - guaranteed working
        const steps = [
            { emoji: "👋", text: "Hi there!", delay: 500 },
            { emoji: "✨", text: "Welcome to BOSS-MD!", delay: 500 },
            { emoji: "🌟", text: `Hope you're having a great day!`, delay: 500 },
            { emoji: "⭐", text: `Type .menu to see commands`, delay: 500 }
        ];
        
        // Edit message with animation
        for (const step of steps) {
            await new Promise(resolve => setTimeout(resolve, step.delay));
            await Void.sendPresenceUpdate('composing', chatId);
            
            await Void.sendMessage(chatId, {
                text: `${step.emoji} ${step.text}`,
                edit: initialMsg.key
            });
        }
        
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // ===== WELCOME CARD =====
        
        let welcomeMessage = "";
        
        if (isGroup && text.toLowerCase().includes('welcome')) {
            // Welcome card for new members
            welcomeMessage = `
╔══════════════════╗
║   🎉 *WELCOME!* 🎉  
║━━━━━━━━━━━━━━━━━━║
║  👤 *Member:* ${sender}
║  📌 *Group:* ${groupName}
║  👥 *Members:* ${groupMembers}
║━━━━━━━━━━━━━━━━━━║
║  📝 *Description:*
║  ${groupDesc}
║━━━━━━━━━━━━━━━━━━║
║  ✨ *Enjoy your stay!*
║  💫 *Be active & respectful*
╚══════════════════╝

> Powered by BOSS-MD
            `;
        } else {
            // Regular hi message
            welcomeMessage = `
╔══════════════════╗
║   👋 *HEY THERE!*   
║━━━━━━━━━━━━━━━━━━║
║  👤 *User:* ${sender}
║  ⏰ *Time:* ${now.toLocaleTimeString()}
║  📅 *Date:* ${now.toLocaleDateString()}
║  🌤️ *Greeting:* ${timeGreeting}
║━━━━━━━━━━━━━━━━━━║
${isGroup ? `║  📌 *Group:* ${groupName}\n║  👥 *Members:* ${groupMembers}\n║━━━━━━━━━━━━━━━━━━║\n` : ''}
║  ✨ *Welcome to BOSS-MD*
║  ⚡ *Ultimate WhatsApp Bot*
║  💫 *Type .menu for commands*
╚══════════════════╝

> 🔥 *BOT NAME:* BOSS-MD
> 👑 *Owner:* 923076411099
            `;
        }
        
        // Send welcome message with image if available
        if (isGroup && ppUrl) {
            try {
                // Try to send with image
                await Void.sendMessage(chatId, {
                    image: { url: userPp },
                    caption: welcomeMessage,
                    contextInfo: {
                        mentionedJid: [senderJid],
                        forwardingScore: 999,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterJid: '120363317463281735@newsletter',
                            newsletterName: 'BOSS-MD',
                            serverMessageId: 143
                        }
                    }
                });
            } catch {
                // Fallback to text if image fails
                await Void.sendMessage(chatId, { 
                    text: welcomeMessage,
                    contextInfo: {
                        mentionedJid: [senderJid]
                    }
                });
            }
        } else {
            // Text only
            await Void.sendMessage(chatId, { 
                text: welcomeMessage,
                contextInfo: {
                    mentionedJid: [senderJid]
                }
            });
        }
        
        // ===== EXTRA EFFECTS =====
        
        // Send random sticker
        try {
            const stickers = [
                "CAACAgIAAxkBAAEMmpdn3gT1zZw9pS2X5hQfYNbQ6B2VqAAC9gsAApBpKUrg-Y2FF6oM9DYE",
                "CAACAgIAAxkBAAEMmphn3gUGNOG7P1mAT0jfLEMCSkL_kAACLQADWIE1C5LdHlHMWC4PNgQ"
            ];
            const randomSticker = stickers[Math.floor(Math.random() * stickers.length)];
            
            await Void.sendMessage(chatId, {
                sticker: { id: randomSticker }
            });
        } catch (e) {}
        
        // Final reaction
        await Void.sendMessage(chatId, {
            react: {
                text: "✅",
                key: citel.key
            }
        });
        
    } catch (error) {
        console.error("[HI ERROR]", error);
        
        // Ultra simple fallback
        const sender = citel.pushName || 'User';
        await citel.reply(`👋 Hello ${sender}! Welcome to BOSS-MD!`);
    }
});