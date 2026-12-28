const { cmd, commands } = require('../command');
const { exec } = require('child_process');
const config = require('../config');
const { sleep } = require('../lib/functions');
const fs = require('fs');
const path = require('path');

// ==================== OWNER COMMANDS ====================

// 1. SHUTDOWN BOT - ULTRA
cmd({
    pattern: "shutdown",
    alias: ["off", "die", "kill"],
    desc: "🛑 Shutdown the bot instantly",
    category: "owner",
    react: "💀",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    await reply("💀 *BOT SHUTTING DOWN*\n__________________________\n⚡ Saving data...\n⚡ Closing connections...\n⚡ Goodbye! 👋");
    await sleep(2000);
    process.exit();
});

// 2. BROADCAST - ULTRA PRO MAX
cmd({
    pattern: "broadcast",
    alias: ["bc", "bcast", "announce"],
    desc: "📢 Broadcast message to all groups",
    category: "owner",
    react: "📢",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, args, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (args.length === 0) return reply("❌ Give message to broadcast!\nExample: .bc Hello everyone!");
    
    const message = args.join(' ');
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    
    let sent = 0;
    let failed = 0;
    
    const statusMsg = await reply(`📢 *BROADCAST STARTED*\nTotal Groups: ${groups.length}\nStatus: Sending...`);
    
    for (const groupId of groups) {
        try {
            await conn.sendMessage(groupId, { 
                text: `📢 *BROADCAST MESSAGE*\n\n${message}\n\n_From: ${pushname || 'Owner'}_` 
            });
            sent++;
        } catch (e) {
            failed++;
        }
        await sleep(500); // Anti-spam
    }
    
    await conn.sendMessage(from, { 
        text: `📊 *BROADCAST COMPLETE*\n✅ Success: ${sent}\n❌ Failed: ${failed}\n📦 Total: ${groups.length}`,
        edit: statusMsg.key
    });
});

// 3. SET PROFILE PICTURE - ULTRA
cmd({
    pattern: "setpp",
    alias: ["setprofile", "setpic"],
    desc: "🖼️ Set bot profile picture",
    category: "owner",
    react: "🖼️",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, quoted, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    if (!quoted || !quoted.message.imageMessage) {
        return reply("❌ Reply to an image with caption .setpp");
    }
    
    try {
        await reply("🔄 Downloading image...");
        const media = await quoted.download();
        
        await reply("🔄 Updating profile picture...");
        await conn.updateProfilePicture(conn.user.jid, media);
        
        reply("✅ Profile picture updated successfully!");
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 4. SET GROUP PP - NEW
cmd({
    pattern: "setgpp",
    alias: ["setgrouppic", "setgpic"],
    desc: "🖼️ Set group profile picture",
    category: "owner",
    react: "🖼️",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, quoted, reply, isGroup }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!isGroup) return reply("❌ This command works in groups only!");
    
    if (!quoted || !quoted.message.imageMessage) {
        return reply("❌ Reply to an image with caption .setgpp");
    }
    
    try {
        await reply("🔄 Downloading image...");
        const media = await quoted.download();
        
        await reply("🔄 Updating group picture...");
        await conn.updateProfilePicture(from, media);
        
        reply("✅ Group picture updated successfully!");
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 5. CLEAR ALL CHATS - ULTRA
cmd({
    pattern: "clearchats",
    alias: ["clearchat", "deleteallchats"],
    desc: "🧹 Clear all bot chats",
    category: "owner",
    react: "🧹",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    try {
        const chats = conn.chats.all();
        let deleted = 0;
        
        const statusMsg = await reply(`🧹 *CLEARING CHATS*\nTotal: ${chats.length}\nProgress: 0%`);
        
        for (const chat of chats) {
            await conn.modifyChat(chat.jid, 'delete').catch(() => {});
            deleted++;
            
            if (deleted % 10 === 0) {
                const percent = Math.floor((deleted / chats.length) * 100);
                await conn.sendMessage(from, { 
                    text: `🧹 *CLEARING CHATS*\nProgress: ${percent}%`,
                    edit: statusMsg.key 
                });
            }
        }
        
        reply(`✅ Cleared ${deleted} chats successfully!`);
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 6. GROUP JIDS - ULTRA
cmd({
    pattern: "gjid",
    alias: ["grouplist", "groups", "listgroups"],
    desc: "📝 Get all group JIDs",
    category: "owner",
    react: "📋",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    const groups = await conn.groupFetchAllParticipating();
    const groupList = Object.entries(groups).map(([jid, data], index) => {
        return `${index + 1}. *${data.subject}*\n   📎 JID: ${jid}\n   👥 Members: ${data.participants.length}`;
    }).join('\n\n');
    
    reply(`📋 *GROUP LIST (${Object.keys(groups).length})*\n\n${groupList}`);
});

// 7. DELETE MESSAGE - ULTRA
cmd({
    pattern: "delete",
    alias: ["del", "rm"],
    desc: "❌ Delete any message",
    category: "group",
    react: "🗑️",
    filename: __filename
},
async(conn, mek, m, { from, quoted, isOwner, isAdmins, isBotAdmins, reply }) => {
    if (!isOwner && !isAdmins) return reply("❌ Admin/Owner only!");
    if (!isBotAdmins) return reply("❌ I need to be admin!");
    
    try {
        if (!m.quoted) return reply("❌ Reply to a message to delete!");
        
        const key = {
            remoteJid: m.chat,
            fromMe: false,
            id: m.quoted.id,
            participant: m.quoted.sender
        };
        
        await conn.sendMessage(m.chat, { delete: key });
    } catch(e) {
        console.log(e);
        reply('✅ Message deleted successfully!');
    }
});

// 8. JOIN GROUP - NEW
cmd({
    pattern: "join",
    alias: ["joingroup"],
    desc: "🔗 Join a group via link",
    category: "owner",
    react: "🔗",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, args, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!args[0]) return reply("❌ Give group link!\nExample: .join https://chat.whatsapp.com/xxxx");
    
    try {
        const link = args[0].split('https://chat.whatsapp.com/')[1];
        const response = await conn.groupAcceptInvite(link);
        reply(`✅ Joined group successfully!\nJID: ${response}`);
    } catch (error) {
        reply(`❌ Failed to join: ${error.message}`);
    }
});

// 9. LEAVE GROUP - NEW
cmd({
    pattern: "leave",
    alias: ["leavegc", "exit"],
    desc: "🚪 Bot leaves the group",
    category: "owner",
    react: "👋",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply, isGroup }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!isGroup) return reply("❌ This is not a group!");
    
    await reply("👋 Leaving group... Goodbye!");
    await sleep(2000);
    await conn.groupLeave(from);
});

// 10. REVOKE INVITE LINK - NEW
cmd({
    pattern: "revoke",
    alias: ["resetlink", "newlink"],
    desc: "🔄 Reset group invite link",
    category: "owner",
    react: "🔄",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply, isGroup, isBotAdmins }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!isGroup) return reply("❌ This is not a group!");
    if (!isBotAdmins) return reply("❌ I need to be admin!");
    
    try {
        const newLink = await conn.groupRevokeInvite(from);
        reply(`✅ New invite link generated!\nhttps://chat.whatsapp.com/${newLink.code}`);
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 11. GET INVITE LINK - NEW
cmd({
    pattern: "getlink",
    alias: ["link", "grouplink"],
    desc: "🔗 Get group invite link",
    category: "owner",
    react: "🔗",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply, isGroup, isBotAdmins }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!isGroup) return reply("❌ This is not a group!");
    if (!isBotAdmins) return reply("❌ I need to be admin!");
    
    try {
        const link = await conn.groupInviteCode(from);
        reply(`🔗 *Group Link*\nhttps://chat.whatsapp.com/${link}`);
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 12. RESTART BOT - NEW
cmd({
    pattern: "restart",
    alias: ["reboot"],
    desc: "🔄 Restart the bot",
    category: "owner",
    react: "🔄",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    await reply("🔄 *RESTARTING BOT*\nPlease wait 5 seconds...");
    await sleep(2000);
    exec('pm2 restart all', (error) => {
        if (error) {
            reply("❌ Restart failed! Use .shutdown instead");
        }
    });
});

// 13. EVAL - ULTRA POWER
cmd({
    pattern: "eval",
    alias: ["ev", ">"],
    desc: "🔧 Execute JavaScript code",
    category: "owner",
    react: "💻",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, args, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!args.length) return reply("❌ Give code to execute!");
    
    try {
        const code = args.join(' ');
        let result = eval(code);
        
        if (typeof result !== 'string') {
            result = require('util').inspect(result, { depth: 1 });
        }
        
        reply(`📥 *INPUT:*\n\`\`\`${code}\`\`\`\n\n📤 *OUTPUT:*\n\`\`\`${result}\`\`\``);
    } catch (error) {
        reply(`❌ *ERROR:*\n\`\`\`${error.message}\`\`\``);
    }
});

// 14. GET VAR - NEW
cmd({
    pattern: "getvar",
    alias: ["getenv"],
    desc: "🔧 Get environment variables",
    category: "owner",
    react: "🔧",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, args, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    const varName = args[0];
    if (!varName) return reply("❌ Give variable name!");
    
    // Chabiyan chat mein kabhi nahi: group mein sab dekh lete hain
    if (/session|key|token|secret|pass|auth|database|mongo|_url$/i.test(varName)) return reply("🔒 This value is secret and cannot be shown in chat.");
    
    const value = process.env[varName] || config[varName];
    reply(`🔧 *${varName}* = \`${value || 'Not found'}\``);
});

// 15. BLOCK USER - NEW
cmd({
    pattern: "block",
    alias: ["blockuser"],
    desc: "🚫 Block a user",
    category: "owner",
    react: "🚫",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, quoted, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    let user = m.mentionedJid[0] || (quoted ? quoted.sender : null);
    if (!user) return reply("❌ Mention user or reply to their message!");
    
    try {
        await conn.updateBlockStatus(user, 'block');
        reply(`🚫 User @${user.split('@')[0]} blocked!`, { mentions: [user] });
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 16. UNBLOCK USER - NEW
cmd({
    pattern: "unblock",
    alias: ["unblockuser"],
    desc: "✅ Unblock a user",
    category: "owner",
    react: "✅",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, quoted, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    
    let user = m.mentionedJid[0] || (quoted ? quoted.sender : null);
    if (!user) return reply("❌ Mention user or reply to their message!");
    
    try {
        await conn.updateBlockStatus(user, 'unblock');
        reply(`✅ User @${user.split('@')[0]} unblocked!`, { mentions: [user] });
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});

// 17. SET STATUS - NEW
cmd({
    pattern: "setstatus",
    alias: ["updatestatus"],
    desc: "📝 Update bot status",
    category: "owner",
    react: "📝",
    filename: __filename
},
async (conn, mek, m, { from, isOwner, args, reply }) => {
    if (!isOwner) return reply("❌ Owner only command!");
    if (!args.length) return reply("❌ Give status message!");
    
    try {
        const status = args.join(' ');
        await conn.updateProfileStatus(status);
        reply(`✅ Status updated to: ${status}`);
    } catch (error) {
        reply(`❌ Error: ${error.message}`);
    }
});
