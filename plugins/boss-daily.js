// Remind, AFK, tic tac toe aur password. Kisi API par nahi chaltin.
const crypto = require('crypto');
const { mishu } = require('../mishu');
const config = require('../config');
const S = require('../lib/groupStore');
const { bossBox } = require('../lib/design');
const { theme } = require('../lib/themes');
const { user } = require('../lib/bossKit');

const P = config.PREFIX || '.';
const num = n => String(n).replace(/\D/g, '');
const tag = j => `@${user(j)}`;
const add = (pattern, alias, category, desc, react, run) => mishu({ pattern, alias, category, desc, react, filename: __filename }, async (conn, mek, m, ctx) => {
    try { await run({ ...ctx, conn, mek, m, number: num(ctx.botNumber) }); } catch (e) { console.error(`[${pattern}]`, e.message); await ctx.reply(`❌ ${e.friendly || e.message}`); }
});

add('password', ['genpass'], 'tools', 'Make a strong password', '🔑', ({ args, reply }) => { const n = Math.min(40, Math.max(8, Number(args[0]) || 14)), a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#%&*+-='; return reply(`🔑 ${Array.from({ length: n }, () => a[crypto.randomInt(a.length)]).join('')}\n\nUse this in a private chat only.`); });

// ---------- Reminder: file mein mehfooz, server so jaye to jaagte hi bhejta hai ----------
const UNIT = { s: 1e3, m: 6e4, h: 36e5, d: 864e5 };
add('remind', ['reminder', 'remindme'], 'tools', 'Remind you later', '⏰', async ({ q, from, sender, number, reply }) => {
    const [, n, u, text] = q.match(/^(\d{1,4})\s*([smhd])[a-z]*\s+([\s\S]+)/i) || [], ms = n * UNIT[(u || '').toLowerCase()];
    if (!text || !ms || ms > 30 * UNIT.d) return reply(`⏰ Example: ${P}remind 10m call Ali\n\nUse s, m, h or d. Up to 30 days.`);
    const all = S.list(number, '_reminders'); if (all.filter(r => r.who === sender).length >= 10) return reply('⏰ You already have 10 reminders.');
    all.push({ at: Date.now() + ms, chat: from, who: sender, text: text.slice(0, 500) }); S.later(number);
    await reply(`⏰ Okay. I will remind you in ${n}${u.toLowerCase()}.`);
});
setInterval(async () => {
    for (const [number, conn] of S.conns) {
        if (!conn.user) continue;
        const all = S.list(number, '_reminders');
        for (const r of all.filter(x => x.at <= Date.now())) try {
            await conn.sendMessage(r.chat, { text: theme(bossBox('⏰ REMINDER', [tag(r.who), r.text]), { pattern: 'remind' }), mentions: [r.who] });
            all.splice(all.indexOf(r), 1); S.later(number);
        } catch (e) { r.at = Date.now() + 60000; if ((r.tries = (r.tries || 0) + 1) > 5) all.splice(all.indexOf(r), 1); }
    }
}, Number(process.env.REMIND_TICK_MS) || 15000).unref();

// ---------- AFK ----------
const ago = ms => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.floor(m / 1440)}d`; };
add('afk', ['away'], 'tools', 'Tell people you are away', '😴', async ({ q, sender, number, reply }) => { S.set(number, '_afk', { [user(sender)]: { at: Date.now(), why: q.slice(0, 200) || 'Busy' } }); await reply(`😴 You are away: ${q.slice(0, 200) || 'Busy'}\nSend any message to come back.`); });

// ---------- Tic tac toe ----------
const games = new Map(), WIN = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const FACE = { X: '❌', O: '⭕' }, KEY = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
const board = (g, line) => theme(bossBox('🎮 TIC TAC TOE', [`❌ ${tag(g.p[0])}`, `⭕ ${tag(g.p[1])}`, '', ...[0, 3, 6].map(i => g.b.slice(i, i + 3).map((c, k) => FACE[c] || KEY[i + k]).join(' ')), '', line]), { pattern: 'ttt' });
mishu({ pattern: 'ttt', alias: ['tictactoe', 'xo'], desc: 'Tic tac toe with a friend', category: 'fun', own: true, react: '🎮', filename: __filename }, async (conn, mek, m, { from, sender }) => {
    const id = `${conn.user?.id}|${from}`, foe = m.mentionedJid?.[0] || m.quoted?.participant;
    if (!foe || user(foe) === user(sender)) return conn.sendMessage(from, { text: bossBox('🎮 TIC TAC TOE', ['Tag a friend to play.', `Example: ${P}ttt @friend`]) }, { quoted: mek });
    const g = { p: [sender, foe], b: Array(9).fill(''), turn: 0, at: Date.now() }; games.set(id, g);
    g.key = (await conn.sendMessage(from, { text: board(g, `${tag(sender)}, your turn. Type 1 to 9.`), mentions: g.p }, { quoted: mek })).key;
});
mishu({ on: 'body', dontAddCommandList: true, filename: __filename }, async (conn, mek, m, { from, sender, body, botNumber }) => {
    // Khel ki chaal
    const id = `${conn.user?.id}|${from}`, g = games.get(id), n = Number(body.trim()) - 1;
    if (g && Date.now() - g.at > 600000) games.delete(id);
    else if (g && /^[1-9]$/.test(body.trim()) && user(sender) === user(g.p[g.turn]) && !g.b[n]) {
        g.b[n] = 'XO'[g.turn]; g.at = Date.now();
        const won = WIN.some(w => w.every(i => g.b[i] === g.b[n])), full = g.b.every(Boolean), who = g.p[g.turn];
        if (won || full) games.delete(id); else g.turn = 1 - g.turn;
        await conn.sendMessage(from, { text: board(g, won ? `🏆 ${tag(who)} wins!` : full ? '🤝 Draw. Both are bosses.' : `${tag(g.p[g.turn])}, your turn.`), mentions: g.p, edit: g.key });
    }
    // AFK: wapas aya, ya kisi ne door gaye hue ko tag kiya
    const number = num(botNumber || conn.user?.id?.split(':')[0]), away = S.get(number, '_afk'), me = user(sender);
    if (away[me] && !/^\S?(afk|away)\b/i.test(body)) { const t = away[me].at; S.set(number, '_afk', { [me]: null }); await conn.sendMessage(from, { text: theme(bossBox('👋 WELCOME BACK', `${tag(sender)}, you were away for ${ago(Date.now() - t)}.`), { pattern: 'afk' }), mentions: [sender] }, { quoted: mek }); }
    const called = [...(m.mentionedJid || []), m.quoted?.participant].filter(Boolean).find(j => away[user(j)] && user(j) !== me);
    if (called) await conn.sendMessage(from, { text: theme(bossBox('😴 AWAY', [tag(called), `📝 ${away[user(called)].why}`, `⏱️ ${ago(Date.now() - away[user(called)].at)} ago`]), { pattern: 'afk' }), mentions: [called] }, { quoted: mek });
});

