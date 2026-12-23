// Building blocks for API commands (used by plugins/qadeer-new.js and plugins/qadeer-all.js).
const { cmd } = require('../command');
const { qapi, firstOf, pickUrl, uploadBuffer, isUrl } = require('./qapi');
const { card, render, listOf, FOOTER } = require('./style');

const added = [];

function add(group, pattern, alias, react, usage, desc, run) {
  added.push({ group, pattern, usage, react });
  cmd({ pattern, alias, react, desc, category: group, use: `.${pattern} ${usage}`.trim(), filename: __filename },
    async (conn, mek, m, ctx) => {
      const q = (ctx.q || '').trim();
      const mark = emoji => conn.sendMessage(ctx.from, { react: { text: emoji, key: mek.key } }).catch(() => {});
      if (usage.startsWith('<') && !q) return ctx.reply(`${react} *Istemal:* .${pattern} ${usage}`);
      try {
        const send = content => conn.sendMessage(ctx.from, content, { quoted: mek });
        await run({ q, m, send, reply: text => send({ text }) });
        await mark('✅');
      } catch (e) {
        console.error(`[${pattern}]`, e.response?.status || e.message);
        await mark('❌');
        ctx.reply(`❌ *${pattern}* abhi nahi chal saka. Thori dair baad dobara try karo.`);
      }
    });
}

const needUrl = q => { if (!isUrl(q)) throw new Error('Link required'); };
const info = (title, path, params) => async ({ q, reply }) => reply(render(title, await qapi(path, params(q))));

// Text + picture of the first result when there is one.
const infoWithImage = (title, path, params) => async ({ q, send }) => {
  const raw = await qapi(path, params(q));
  const res = listOf(raw)?.some(i => i?.is_adult) ? listOf(raw).filter(i => !i.is_adult) : raw; // no adult titles
  const text = render(title, res, 5);
  const first = (listOf(res) || [res])[0] || {};
  const image = [first.image, first.cover, first.thumbnail, first.poster, first.artwork].find(isUrl);
  await send(image ? { image: { url: image }, caption: text } : { text });
};

const download = (title, kind, ...paths) => async ({ q, send }) => {
  needUrl(q);
  const got = await firstOf(...paths.map(path => async () => {
    const res = await qapi(path, { url: q });
    const url = pickUrl(res, kind);
    return url && { url, name: String(res.title || res.fileName || res.filename || res.name || 'boss-md') };
  }));
  const caption = card(title, `┃ ▸ *Name:* ${got.name}`);
  if (kind === 'video') return send({ video: { url: got.url }, mimetype: 'video/mp4', caption });
  return send({ document: { url: got.url }, mimetype: 'application/octet-stream', fileName: got.name, caption });
};

module.exports = { added, add, needUrl, info, infoWithImage, download };
