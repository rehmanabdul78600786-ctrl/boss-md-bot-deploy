// Pul: mini bot ke plugins (mishu) main bot ke cmd() par isi se chalte hain.
const { cmd, commands } = require('./command');
const { downloadContentFromMessage, getContentType } = require('@whiskeysockets/baileys');
const { frame } = require('./lib/design');
const { theme } = require('./lib/themes');
const S = require('./lib/groupStore');
const KINDS = { imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio', stickerMessage: 'sticker', documentMessage: 'document' };
const hooks = [];

const info = msg => Object.values(msg || {}).find(v => v?.contextInfo)?.contextInfo;
/** Main bot ka message mini wali shakal mein: reply kiya hua, tag kiye hue log, aur design wala jawab. */
function fit(conn, mek, m, ctx, c) {
    const about = info(mek.message), q = about?.quotedMessage, kind = q && getContentType(q), type = q && (KINDS[kind] || 'text');
    const quoted = q ? { message: q, participant: about.participant, stanzaId: about.stanzaId, type, data: q[kind], mimetype: q[kind]?.mimetype || '', download: async () => { if (!KINDS[kind]) return null; const parts = []; for await (const x of await downloadContentFromMessage(q[kind], type)) parts.push(x); return Buffer.concat(parts); } } : null;
    const dress = x => (x && typeof x === 'object' && !x.react && !x.delete ? { ...x, ...(x.text ? { text: theme(x.text, c) } : {}), ...(x.caption ? { caption: theme(x.caption, c) } : {}) } : x);
    const wrap = new Proxy(conn, { get: (t, k) => (k === 'sendMessage' ? (j, x, o) => t.sendMessage(j, dress(x), o) : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) });
    S.conns.set(String(ctx.botNumber || '').replace(/\D/g, ''), conn);
    const m2 = Object.create(m, { quoted: { value: quoted }, mentionedJid: { value: about?.mentionedJid || [] } });
    return [wrap, mek, m2, { ...ctx, quoted, quotedMessage: q || null, pushname: mek.pushName || 'User', reply: text => wrap.sendMessage(ctx.from, { text: frame(text) }, { quoted: mek }) }];
}
function mishu(o, run) {
    if (o.on === 'body') { hooks.push(run); return o; }
    const c = cmd(o, (conn, mek, m, ctx) => run(...fit(conn, mek, m, ctx, c)));
    return c;
}
/** Har aam message: khel ke jawab, AFK aur group ki ginti isi se chalti hai. */
async function heard(conn, mek, m, ctx) {
    if (!ctx.body || mek.message?.reactionMessage || /^[\u2063]|[║╔]/u.test(ctx.body)) return; // bot ka apna design wala message
    for (const run of hooks) try { await run(...fit(conn, mek, m, ctx, { category: 'fun' })); } catch (e) { console.error('[Sun]', e.message); }
}
module.exports = { mishu, commands, heard };
