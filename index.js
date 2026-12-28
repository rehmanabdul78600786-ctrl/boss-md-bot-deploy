// ==================== ULTRA PRO MAX SPEED BOOSTER ====================
// 🔥 ADDED BY BOSS-MD OPTIMIZER (NO DELETIONS)
const speedCache = {
    groups: new Map(),
    users: new Map(),
    commands: null,
    lastClean: Date.now()
};

let perfStats = {
    msgCount: 0,
    avgResponse: 0,
    startTime: Date.now()
};

// Performance Monitor - OPTIMIZED
setInterval(() => {
    const now = Date.now();
    const uptime = Math.floor((now - perfStats.startTime) / 1000);
    
    // Only log every 10 minutes to reduce console spam
    if (uptime % 600 < 10) {
        console.log(`
    ⚡ ULTRA PRO MAX STATS ⚡
    ⏱️  Uptime: ${uptime}s
    📨 Processed: ${perfStats.msgCount}
    ⚡ Speed: ${perfStats.avgResponse}ms
    💾 Cache: ${speedCache.groups.size} groups
    🧠 Memory: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)}MB
    `);
    }
    
    // Auto-clean old cache - more aggressive cleaning
    if (now - speedCache.lastClean > 120000) { // Clean every 2 minutes
        for (const [key, val] of speedCache.groups.entries()) {
            if (now - val.timestamp > 240000) speedCache.groups.delete(key); // 4 minutes cache
        }
        speedCache.lastClean = now;
    }
}, 60000);

const {
  default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    jidNormalizedUser,
    isJidBroadcast,
    getContentType,
    proto,
    generateWAMessageContent,
    generateWAMessage,
    AnyMessageContent,
    prepareWAMessageMedia,
    areJidsSameUser,
    downloadContentFromMessage,
    MessageRetryMap,
    generateForwardMessageContent,
    generateWAMessageFromContent,
    generateMessageID, makeInMemoryStore,
    jidDecode,
    fetchLatestBaileysVersion,
    Browsers
} = require('@whiskeysockets/baileys');

const l = console.log;
const { getBuffer, getGroupAdmins, getRandom, h2k, isUrl, Json, runtime, sleep, fetchJson } = require('./lib/functions');
const { AntiDelDB, initializeAntiDeleteSettings, setAnti, getAnti, getAllAntiDeleteSettings, saveContact, loadMessage, getName, getChatSummary, saveGroupMetadata, getGroupMetadata, saveMessageCount, getInactiveGroupMembers, getGroupMembersMessageCount, saveMessage } = require('./data');
const fs = require('fs');
const ff = require('fluent-ffmpeg');
const P = require('pino');
const { freshMessages } = require('./lib/fresh');
const { heard } = require('./mishu');
const config = require('./config');
const GroupEvents = require('./lib/groupevents');
const qrcode = require('qrcode-terminal');
const StickersTypes = require('wa-sticker-formatter');
const util = require('util');
const { sms, downloadMediaMessage, AntiDelete, checkAntiLink } = require('./lib');
const FileType = require('file-type');
const axios = require('axios');
const { File } = require('megajs');
const { fromBuffer } = require('file-type');
const bodyparser = require('body-parser');
const os = require('os');
const Crypto = require('crypto');
const path = require('path');
const prefix = config.PREFIX;

const ownerNumber = ['923076411099'];

const tempDir = path.join(os.tmpdir(), 'cache-temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

const clearTempDir = () => {
    try {
        const files = fs.readdirSync(tempDir);
        const now = Date.now();
        for (const file of files) {
            const filePath = path.join(tempDir, file);
            try {
                const stats = fs.statSync(filePath);
                if (now - stats.mtimeMs > 5 * 60 * 1000) { // Clean every 5 minutes
                    fs.unlinkSync(filePath);
                }
            } catch (err) {}
        }
    } catch (err) {}
};

setInterval(clearTempDir, 3 * 60 * 1000); // Run every 3 minutes

//===================SESSION-AUTH============================
// Fresh deploys have no sessions folder; writing creds.json would crash.
fs.mkdirSync(__dirname + '/sessions', { recursive: true });
if (!fs.existsSync(__dirname + '/sessions/creds.json')) {
    if (config.SESSION_ID && config.SESSION_ID.trim() !== "") {
        const sessdata = config.SESSION_ID.replace("BOSS-MD~", '');
        try {
            const decodedData = Buffer.from(sessdata, 'base64').toString('utf-8');
            fs.writeFileSync(__dirname + '/sessions/creds.json', decodedData);
            console.log("✅ Session loaded from SESSION_ID");
        } catch (err) {
            console.error("❌ Error decoding session data:", err);
            throw err;
        }
    } else {
        console.log("⚡ No SESSION_ID found → Using Pairing System");
        (async () => {
            const { state, saveCreds } = await useMultiFileAuthState(__dirname + '/sessions');
            const sock = makeWASocket({
                auth: state,
                printQRInTerminal: false,
            });

            if (!state.creds?.me) {
                const readline = require('readline');
                const rl = readline.createInterface({
                    input: process.stdin,
                    output: process.stdout
                });
                
                rl.question("📱 Enter your WhatsApp number with country code: ", async (number) => {
                    try {
                        const code = await sock.requestPairingCode(number);
                        console.log("🔑 Your Pairing Code:", code);
                        console.log("➡️ Enter this code in WhatsApp to link your bot device.");
                        rl.close();
                    } catch (err) {
                        console.error("❌ Error generating pairing code:", err);
                        rl.close();
                    }
                });
            }

            sock.ev.on("creds.update", saveCreds);
            sock.ev.on("connection.update", ({ connection }) => {
                if (connection === "open") {
                    console.log("✅ Bot Connected Successfully via Pairing!");
                }
            });
        })();
    }
}

const express = require("express");
const app = express();
const port = process.env.PORT || 9090;

// NOTE: the old "Ultra Pro Max" handler that used to live here was a SECOND,
// incomplete message handler (missing args/q/quoted) that ran on every
// message IN ADDITION to the real handler below — so every command executed
// twice, and any command needing args/quoted media silently crashed on the
// broken copy. It has been removed; the real handler further down now reuses
// the same group-metadata cache (speedCache.groups) and a Map-based command
// lookup (speedCache.commandsMap) for genuine speed, without duplicating work.

// Load every plugin once, before connecting, so commands work immediately
// and reconnects don't repeat the work.
let pluginsLoaded = false;
function loadPlugins() {
    if (pluginsLoaded) return;
    pluginsLoaded = true;
    // Gandi aur tang karne wali commands band: bikne wale bot mein yeh Whop aur WhatsApp dono par pabandi lagwa sakti hain
    const OFF = new Set(['bomber.js', 'leakvideo.js', 'xx.js', 'muth.js', 'gandu.js', 'lol.js']);
    const files = fs.readdirSync(path.join(__dirname, 'plugins')).filter(f => f.endsWith('.js') && !OFF.has(f));
    let ok = 0;
    for (const file of files) {
        try { require('./plugins/' + file); ok++; }
        catch (e) { console.error(`❌ Error loading plugin ${file}:`, e.message); }
    }
    const list = require('./command').commands;
    const map = new Map();
    for (const c of list) if (c.pattern) map.set(String(c.pattern).toLowerCase(), c);
    for (const c of list) if (c.own && c.pattern) map.set(String(c.pattern).toLowerCase(), c); // BOSS ka apna plugin purane API wale par bhari
    // An alias must never hide another command's real name
    for (const c of list) for (const a of [].concat(c.alias || [])) {
        const key = String(a).toLowerCase();
        if (!map.has(key)) map.set(key, c);
    }
    speedCache.commandsMap = map;
    console.log(`✅ Plugins loaded: ${ok}/${files.length} | commands: ${map.size}`);
}

async function connectToWA() {
    loadPlugins();
    console.log("Connecting to WhatsApp ⏳️...");
    
    // ✅ FIXED: Handle session loading errors gracefully
    let state, saveCreds;
    try {
        const auth = await useMultiFileAuthState(__dirname + '/sessions/');
        state = auth.state;
        saveCreds = auth.saveCreds;
    } catch (authErr) {
        console.error("❌ Auth error:", authErr.message);
        console.log("🔄 Retrying in 5 seconds...");
        setTimeout(connectToWA, 5000);
        return;
    }
    
    var { version } = await fetchLatestBaileysVersion();
    
    const conn = makeWASocket({
        logger: P({ level: 'silent' }),
        printQRInTerminal: false,
        browser: Browsers.macOS("Firefox"),
        syncFullHistory: false,
        auth: state,
        version,
        // Reuse cached group info so group replies don't refetch it every time
        cachedGroupMetadata: async (jid) => {
            const hit = speedCache.groups.get(jid);
            return hit && Date.now() - hit.timestamp < 120000 ? hit.data : undefined;
        },
        // 🔥 OPTIMIZED SETTINGS ADDED
        markOnlineOnConnect: false,
        emitOwnEvents: false,
        fireInitQueries: false,
        retryRequestDelayMs: 50, // Faster retry
        // ✅ ADDED: Better connection handling
        connectTimeoutMs: 30000, // Reduced timeout
        keepAliveIntervalMs: 15000, // More frequent keep-alive
        defaultQueryTimeoutMs: 30000
    });
    
    conn.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            console.log("❌ Connection closed, reconnecting...");
            const code = lastDisconnect?.error?.output?.statusCode;
            conn.ev.removeAllListeners('messages.upsert'); // purana connection ab jawab na de, warna do do jawab jate hain
            if (code === DisconnectReason.loggedOut) console.log("🔒 WhatsApp se log out ho gaya. Naya SESSION_ID lagayein.");
            else if (code === DisconnectReason.connectionReplaced) {
                // Yehi session kisi aur server par bhi chal raha hai. Har 3 second larne se dono kharab hote hain.
                console.log("⚠️ Yeh session kahin aur bhi chal raha hai. Wahan band karein. 2 minute baad dobara koshish.");
                setTimeout(connectToWA, 120000);
            } else setTimeout(connectToWA, 3000);
        } else if (connection === 'open') {
            console.log('✅ Bot connected to whatsapp successfully!');
            
            // 🔥 OPTIONAL: WELCOME MESSAGE TO OWNER INBOX (Comment out if not needed)
            /*
            setTimeout(() => {
                const ownerJid = ownerNumber[0] + '@s.whatsapp.net';
                let up = `*Hello there 𝘽𝙊𝙎𝙎-𝙈𝘿 User!* 🚀\n\n> Simple, Straight Forward But Loaded With Features ✨\n\n*Thanks for using 𝘽𝙊𝙎𝙎-𝙈𝘿* 🎉\n\n> Join WhatsApp Channel: ⤵️\nhttps://whatsapp.com/channel/0029VbC210i2P59dHYVlXW1K\n\n- *YOUR PREFIX:* = ${prefix}\n\n> © ᴘᴏᴡᴇʀᴇᴅ ʙʏ 𝓑𝓞𝓢𝓢-𝓜𝓓 ❣️`;
                
                conn.sendMessage(ownerJid, { 
                    image: { url: config.ALIVE_IMG || 'https://files.catbox.moe/ejufwa.jpg' }, 
                    caption: up
                }).catch(() => {});
            }, 5000);
            */
        }
    });
    
    conn.ev.on('creds.update', saveCreds);



    // ANTI CALL
    conn.ev.on("call", async (json) => {
        try {
            if (config.ANTI_CALL !== 'true') return;
            const call = json.find(c => c.status === 'offer');
            if (!call) return;

            const id = call.id;
            const from = call.from;
            await conn.rejectCall(id, from);
            console.log(`📵 Call rejected from ${from}`);
        } catch (err) {
            console.error("Anti-call error:", err.message);
        }
    });

    // GROUP EVENTS
conn.ev.on('groups.update', (updates) => updates.forEach(u => speedCache.groups.delete(u.id)));
conn.ev.on("group-participants.update", (update) => {
    speedCache.groups.delete(update.id); // promote/demote must apply at once
    try {
        GroupEvents(conn, update);
    } catch (err) {
        console.error("Group event error:", err.message);
    }
}); 
        
    // ✅ ANTI-DELETE — now wired to the real AntiDelete() implementation in
    // lib/antidel.js, which correctly checks the live DB toggle (getAnti()),
    // so the .antidelete on/off/group/inbox command actually controls it.
    conn.ev.on('messages.update', async (updates) => {
        try {
            await AntiDelete(conn, updates);
        } catch (e) {
            console.error("AntiDelete error:", e.message);
        }
    });
    
    // MESSAGE HANDLER - SINGLE PASS (no more duplicate processing)
    conn.ev.on('messages.upsert', (mekData) => { for (const message of freshMessages(mekData)) handleMessage(message); });
    async function handleMessage(message) {
        perfStats.msgCount++;
        const _startTime = Date.now();
        try {
            
            message.message = (getContentType(message.message) === 'ephemeralMessage') 
                ? message.message.ephemeralMessage.message 
                : message.message;
            
            if (config.READ_MESSAGE === 'true') {
                await conn.readMessages([message.key]);
            }
            
            if (message.message.viewOnceMessageV2) {
                message.message = (getContentType(message.message) === 'ephemeralMessage') 
                    ? message.message.ephemeralMessage.message 
                    : message.message;
            }
            
            if (message.key && message.key.remoteJid === 'status@broadcast') {
                await handleStatusMessage(conn, message);
                return; // status par command nahi chalti
            }
            
            const m = sms(conn, message);
            saveMessage(m).catch(() => {});
            const type = getContentType(message.message);
            const from = message.key.remoteJid;
            
            // ✅ FIXED: Safe quoted message handling
            let quoted = [];
            try {
                if (type === 'extendedTextMessage' && 
                    message.message.extendedTextMessage && 
                    message.message.extendedTextMessage.contextInfo) {
                    quoted = message.message.extendedTextMessage.contextInfo.quotedMessage || [];
                }
            } catch (e) {
                quoted = [];
            }
            
            const body = (type === 'conversation') ? message.message.conversation : 
                         (type === 'extendedTextMessage') ? message.message.extendedTextMessage.text : 
                         (type == 'imageMessage') && message.message.imageMessage?.caption ? message.message.imageMessage.caption : 
                         (type == 'videoMessage') && message.message.videoMessage?.caption ? message.message.videoMessage.caption : '';
            
            const isCmd = body.startsWith(prefix);
            var budy = typeof message.text == 'string' ? message.text : false;
            const command = isCmd ? body.slice(prefix.length).trim().split(' ').shift().toLowerCase() : '';
            const args = body.trim().split(/ +/).slice(1);
            const q = args.join(' ');
            const text = args.join(' ');
            const isGroup = from.endsWith('@g.us');
            const sender = message.key.fromMe ? (conn.user.id.split(':')[0]+'@s.whatsapp.net' || conn.user.id) : (message.key.participant || message.key.remoteJid);
            const senderNumber = sender.split('@')[0];
            const botNumber = conn.user.id.split(':')[0];
            const pushname = message.pushName || 'Sin Nombre';
            const isMe = botNumber.includes(senderNumber);
            const isOwner = ownerNumber.includes(senderNumber) || isMe;
            const botNumber2 = await jidNormalizedUser(conn.user.id);
            let groupMetadata = '';
            if (isGroup) {
                const cached = speedCache.groups.get(from);
                if (cached && (Date.now() - cached.timestamp < 120000)) {
                    groupMetadata = cached.data;
                } else {
                    groupMetadata = await conn.groupMetadata(from).catch(e => {});
                    if (groupMetadata) speedCache.groups.set(from, { data: groupMetadata, timestamp: Date.now() });
                }
            }
            const groupName = isGroup ? groupMetadata?.subject : '';
            const participants = isGroup ? await groupMetadata?.participants : '';

            // Robust admin detection: WhatsApp now often assigns group
            // participants an @lid identifier instead of the classic
            // @s.whatsapp.net phone-number JID. The old code only ever
            // compared phone-number JIDs, so isAdmins/isBotAdmins came back
            // false even for real admins whenever a group used @lid — which
            // silently broke every admin-gated command (.lock, .mute,
            // .gname, .tagall, etc). This checks every identifier a
            // participant entry might carry (id, jid, lid, phoneNumber).
            const stripDevice = (jid) => (jid || '').replace(/:\d+/, '');
            const groupAdmins = isGroup
                ? (participants || [])
                    .filter(p => p.admin)
                    .flatMap(p => [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean).map(stripDevice))
                : [];
            // The bot's own IDs count only when the bot itself sent the message;
            // otherwise every member became "admin" wherever the bot was admin.
            const senderIdVariants = [sender, message.key.participant, message.key.participantAlt,
                ...(message.key.fromMe ? [botNumber2, conn.user?.lid, conn.user?.id] : [])]
                .filter(Boolean).map(stripDevice);
            const isBotAdmins = isGroup
                ? groupAdmins.includes(stripDevice(botNumber2)) || groupAdmins.some(a => [botNumber2, conn.user?.lid, conn.user?.id].filter(Boolean).map(stripDevice).includes(a))
                : false;
            const isAdmins = isGroup
                ? groupAdmins.some(a => senderIdVariants.includes(a))
                : false;
            const isReact = m.message.reactionMessage ? true : false;

            checkAntiLink(conn, m, { from, body, sender, isGroup, isAdmins, isBotAdmins }).catch(() => {});
            
            const reply = (teks) => {
                conn.sendMessage(from, { text: teks }, { quoted: message });
            };
            
            const udp = botNumber.split(`@`)[0];
            const Boss = ['923076411099','923076411099'];
            const dev = [];
            
            let isCreator = [udp, ...Boss, ...dev]
                .map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net')
                .includes(sender);
            
            if (isCreator && message.text) {
                if (message.text.startsWith('%')) {
                    let code = budy.slice(2);
                    if (!code) {
                        reply(`Provide me with a query to run Master!`);
                        return;
                    }
                    try {
                        let resultTest = eval(code);
                        reply(util.format(typeof resultTest === 'object' ? resultTest : resultTest));
                    } catch (err) {
                        reply(util.format(err));
                    }
                } else if (message.text.startsWith('$')) {
                    let code = budy.slice(2);
                    if (!code) {
                        reply(`Provide me with a query to run Master!`);
                        return;
                    }
                    try {
                        let resultTest = await eval('const a = async()=>{\n' + code + '\n}\na()');
                        let h = util.format(resultTest);
                        if (h !== undefined) reply(h);
                    } catch (err) {
                        reply(util.format(err));
                    }
                }
            }
            
            // Owner special reactions
            if (config.AUTO_REACT === 'true' && senderNumber.includes("923076411099") && !isReact) {
                const reactions = ["👑", "💀", "📊", "⚙️", "🧠", "🎯", "📈", "📝", "🏆", "🌍", "🇵🇰", "💗", "❤️", "💥", "🌼", "🏵️", "💐", "🔥", "❄️", "🌝", "🌚", "🐥", "🧊"];
                const randomReaction = reactions[Math.floor(Math.random() * reactions.length)];
                m.react(randomReaction);
            }
            
            // Normal auto react
            if (!isReact && config.AUTO_REACT === 'true') {
                const reactions = ['❤️', '🔥', '👍', '😊', '🎉', '🌟', '💯', '👏'];
                const randomReaction = reactions[Math.floor(Math.random() * reactions.length)];
                m.react(randomReaction);
            }
            
            // Mode handling - FIXED: Groups should work properly
            if (!isOwner && config.MODE === "private") return;
            
            // Aam message: khel ke jawab, AFK, group ki ginti
            if (!isCmd && body) heard(conn, message, m, { from, body, sender, senderNumber, botNumber, isGroup, isOwner, isAdmins, isBotAdmins, participants, groupName }).catch(() => {});

            // Command processing
            if (isCmd) {
                const cmdName = body.slice(1).trim().split(" ")[0].toLowerCase();

                const cmd = speedCache.commandsMap.get(cmdName);

                if (cmd) {
                    if (cmd.react) {
                        conn.sendMessage(from, { 
                            react: { text: cmd.react, key: message.key } 
                        }).catch(err => console.error("Command react error:", err.message));
                    }
                    
                    try {
                        await cmd.function(conn, message, m, {
                            from, quoted, body, isCmd, command, args, q, text, isGroup, 
                            sender, senderNumber, botNumber2, botNumber, pushname, 
                            isMe, isOwner, isCreator, groupMetadata, groupName, 
                            participants, groupAdmins, isBotAdmins, isAdmins, reply
                        });
                    } catch (e) {
                        console.error("[PLUGIN ERROR] " + e.message);
                    }
                }
            }

            perfStats.avgResponse = Math.round((perfStats.avgResponse * 0.8) + ((Date.now() - _startTime) * 0.2));
        } catch (err) {
            console.error("Message processing error:", err.message);
        }
    }

    async function handleStatusMessage(conn, mek) {
        try {
            if (config.AUTO_STATUS_SEEN === "true") {
                await conn.readMessages([mek.key]);
            }
            
            if (config.AUTO_STATUS_REACT === "true") {
                const emojis = ['❤️', '💸', '😇', '🍂', '💥', '💯', '🔥', '💫', '💎', '💗', '🤍', '🖤', '👀', '🙌', '🙆', '🚩', '🥰', '💐', '😎', '🤎', '✅', '🫀', '🧡', '😁', '😄', '🌸', '🕊️', '🌷', '⛅', '🌟', '🗿', '🇵🇰', '💜', '💙', '🌝', '🖤', '💚'];
                const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
                await conn.sendMessage(mek.key.remoteJid, {
                    react: {
                        text: randomEmoji,
                        key: mek.key,
                    }
                }, { statusJidList: [mek.key.participant] });
            }
            
            if (config.AUTO_STATUS_REPLY === "true" && config.AUTO_STATUS_MSG) {
                const user = mek.key.participant;
                const text = `${config.AUTO_STATUS_MSG}`;
                await conn.sendMessage(user, { 
                    text: text, 
                    react: { text: '💜', key: mek.key } 
                }, { quoted: mek });
            }
        } catch (err) {
            console.error("Status handling error:", err.message);
        }
    }

    conn.decodeJid = jid => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {};
            return (
                (decode.user &&
                    decode.server &&
                    decode.user + '@' + decode.server) ||
                jid
            );
        } else return jid;
    };

    conn.copyNForward = async(jid, message, forceForward = false, options = {}) => {
        let vtype;
        if (options.readViewOnce) {
            message.message = message.message && message.message.ephemeralMessage && message.message.ephemeralMessage.message ? message.message.ephemeralMessage.message : (message.message || undefined);
            vtype = Object.keys(message.message.viewOnceMessage.message)[0];
            delete(message.message && message.message.ignore ? message.message.ignore : (message.message || undefined));
            delete message.message.viewOnceMessage.message[vtype].viewOnce;
            message.message = {
                ...message.message.viewOnceMessage.message
            };
        }
        
        let mtype = Object.keys(message.message)[0];
        let content = await generateForwardMessageContent(message, forceForward);
        let ctype = Object.keys(content)[0];
        let context = {};
        if (mtype != "conversation") context = message.message[mtype]?.contextInfo || {};
        content[ctype] = content[ctype] || {}; content[ctype].contextInfo = {
            ...context,
            ...content[ctype].contextInfo
        };
        const waMessage = await generateWAMessageFromContent(jid, content, options ? {
            ...content[ctype],
            ...options,
            ...(options.contextInfo ? {
                contextInfo: {
                    ...content[ctype].contextInfo,
                    ...options.contextInfo
                }
            } : {})
        } : {});
        await conn.relayMessage(jid, waMessage.message, { messageId: waMessage.key.id });
        return waMessage;
    };

    conn.downloadAndSaveMediaMessage = async(message, filename, attachExtension = true) => {
        let quoted = message.msg ? message.msg : message;
        let mime = (message.msg || message).mimetype || '';
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
        const stream = await downloadContentFromMessage(quoted, messageType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        let type = await FileType.fromBuffer(buffer);
        trueFileName = attachExtension ? (filename + '.' + type.ext) : filename;
        await fs.writeFileSync(trueFileName, buffer);
        return trueFileName;
    };

    conn.downloadMediaMessage = async(message) => {
        let mime = (message.msg || message).mimetype || '';
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
        const stream = await downloadContentFromMessage(message, messageType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        return buffer;
    };

    conn.sendFileUrl = async (jid, url, caption, quoted, options = {}) => {
        let mime = '';
        let res = await axios.head(url);
        mime = res.headers['content-type'];
        if (mime.split("/")[1] === "gif") {
            return conn.sendMessage(jid, { video: await getBuffer(url), caption: caption, gifPlayback: true, ...options }, { quoted: quoted, ...options });
        }
        let type = mime.split("/")[0] + "Message";
        if (mime === "application/pdf") {
            return conn.sendMessage(jid, { document: await getBuffer(url), mimetype: 'application/pdf', caption: caption, ...options }, { quoted: quoted, ...options });
        }
        if (mime.split("/")[0] === "image") {
            return conn.sendMessage(jid, { image: await getBuffer(url), caption: caption, ...options }, { quoted: quoted, ...options });
        }
        if (mime.split("/")[0] === "video") {
            return conn.sendMessage(jid, { video: await getBuffer(url), caption: caption, mimetype: 'video/mp4', ...options }, { quoted: quoted, ...options });
        }
        if (mime.split("/")[0] === "audio") {
            return conn.sendMessage(jid, { audio: await getBuffer(url), caption: caption, mimetype: 'audio/mpeg', ...options }, { quoted: quoted, ...options });
        }
    };

    conn.cMod = (jid, copy, text = '', sender = conn.user.id, options = {}) => {
        let mtype = Object.keys(copy.message)[0];
        let isEphemeral = mtype === 'ephemeralMessage';
        if (isEphemeral) {
            mtype = Object.keys(copy.message.ephemeralMessage.message)[0];
        }
        let msg = isEphemeral ? copy.message.ephemeralMessage.message : copy.message;
        let content = msg[mtype];
        if (typeof content === 'string') msg[mtype] = text || content;
        else if (content.caption) content.caption = text || content.caption;
        else if (content.text) content.text = text || content.text;
        if (typeof content !== 'string') msg[mtype] = {
            ...content,
            ...options
        };
        if (copy.key.participant) sender = copy.key.participant = sender || copy.key.participant;
        else if (copy.key.participant) sender = copy.key.participant = sender || copy.key.participant;
        if (copy.key.remoteJid.includes('@s.whatsapp.net')) sender = sender || copy.key.remoteJid;
        else if (copy.key.remoteJid.includes('@broadcast')) sender = sender || copy.key.remoteJid;
        copy.key.remoteJid = jid;
        copy.key.fromMe = sender === conn.user.id;
        return proto.WebMessageInfo.fromObject(copy);
    };

    conn.getFile = async(PATH, save) => {
        let res;
        let data = Buffer.isBuffer(PATH) ? PATH : /^data:.*?\/.*?;base64,/i.test(PATH) ? Buffer.from(PATH.split `,` [1], 'base64') : /^https?:\/\//.test(PATH) ? await (res = await getBuffer(PATH)) : fs.existsSync(PATH) ? (filename = PATH, fs.readFileSync(PATH)) : typeof PATH === 'string' ? PATH : Buffer.alloc(0);
        let type = await FileType.fromBuffer(data) || {
            mime: 'application/octet-stream',
            ext: '.bin'
        };
        let filename = path.join(__filename, __dirname + new Date * 1 + '.' + type.ext);
        if (data && save) fs.promises.writeFile(filename, data);
        return {
            res,
            filename,
            size: await getSizeMedia(data),
            ...type,
            data
        };
    };

    conn.sendFile = async(jid, PATH, fileName, quoted = {}, options = {}) => {
        let types = await conn.getFile(PATH, true);
        let { filename, size, ext, mime, data } = types;
        let type = '', mimetype = mime, pathFile = filename;
        if (options.asDocument) type = 'document';
        if (options.asSticker || /webp/.test(mime)) {
            let { writeExif } = require('./exif.js');
            let media = { mimetype: mime, data };
            pathFile = await writeExif(media, { packname: Config.packname, author: Config.packname, categories: options.categories ? options.categories : [] });
            await fs.promises.unlink(filename);
            type = 'sticker';
            mimetype = 'image/webp';
        } else if (/image/.test(mime)) type = 'image';
        else if (/video/.test(mime)) type = 'video';
        else if (/audio/.test(mime)) type = 'audio';
        else type = 'document';
        await conn.sendMessage(jid, {
            [type]: { url: pathFile },
            mimetype,
            fileName,
            ...options
        }, { quoted, ...options });
        return fs.promises.unlink(pathFile);
    };

    conn.parseMention = async(text) => {
        return [...text.matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net');
    };

    conn.sendContact = async (jid, kon, quoted = '', opts = {}) => {
        let list = [];
        for (let i of kon) {
            list.push({
                displayName: await conn.getName(i + '@s.whatsapp.net'),
                vcard: `BEGIN:VCARD\nVERSION:3.0\nN:${await conn.getName(i + '@s.whatsapp.net')}\nFN:${global.OwnerName}\nitem1.TEL;waid=${i}:${i}\nitem1.X-ABLabel:Click here to chat\nitem2.EMAIL;type=INTERNET:${global.email}\nitem2.X-ABLabel:GitHub\nitem3.URL:https://github.com/${global.github}/khan-xmd\nitem3.X-ABLabel:GitHub\nitem4.ADR:;;${global.location};;;;\nitem4.X-ABLabel:Region\nEND:VCARD`,
            });
        }
        conn.sendMessage(jid, {
            contacts: {
                displayName: `${list.length} Contact`,
                contacts: list,
            },
            ...opts,
        }, { quoted });
    };

    conn.setStatus = status => {
        conn.query({
            tag: 'iq',
            attrs: {
                to: '@s.whatsapp.net',
                type: 'set',
                xmlns: 'status',
            },
            content: [{
                tag: 'status',
                attrs: {},
                content: Buffer.from(status, 'utf-8'),
            }],
        });
        return status;
    };
    
    conn.serializeM = mek => sms(conn, mek, store);
}

app.get("/", (req, res) => {
    res.send("BOSS-MD⁸⁷³ STARTED ✅");
});

app.listen(port, () => console.log(`Server listening on port http://localhost:${port}`));

// ✅ FIXED: Start bot with proper error handling
setTimeout(() => {
    connectToWA().catch(err => {
        console.error("❌ Failed to start bot:", err.message);
        console.log("🔄 Retrying in 5 seconds...");
        setTimeout(() => connectToWA(), 5000);
    });
}, 5000);

process.on('SIGINT', () => {
    console.log('Cleaning up before exit...');
    process.exit(0);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err.message);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
