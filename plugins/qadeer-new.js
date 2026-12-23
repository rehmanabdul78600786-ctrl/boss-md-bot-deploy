// New commands powered by the QADEER XTECH API. Add a row to add a command.
const { cmd } = require('../command');
const { qapi, firstOf, pickUrl, uploadBuffer, isUrl } = require('../lib/qapi');
const { textOf } = require('../lib/ai');
const googleTTS = require('google-tts-api');
const { card, render, listOf, FOOTER } = require('../lib/style');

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
  const res = await qapi(path, params(q));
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

// ---------- Downloaders ----------
add('download', 'aio', ['alldl', 'dl'], '📥', '<video link>', 'Download from almost any site', download('📥 ALL IN ONE', 'video', '/downloader/aio', '/downloader/snapany', '/downloader/mediadown'));
add('download', 'capcut', ['ccdl'], '✂️', '<capcut link>', 'Download CapCut template', download('✂️ CAPCUT', 'video', '/downloader/capcut', '/downloader/capcutv2'));
add('download', 'terabox', ['tbox'], '📦', '<terabox link>', 'Download Terabox file', download('📦 TERABOX', 'file', '/downloader/terabox'));
add('download', 'pinvideo', ['pinvid'], '📌', '<pinterest link>', 'Download Pinterest video', download('📌 PINTEREST', 'video', '/downloader/pinterest', '/downloader/pinterestv2'));
add('download', 'soundcloud', ['scloud'], '☁️', '<song name ya link>', 'Download from SoundCloud', async ({ q, send }) => {
  const res = await qapi('/downloader/soundcloud', isUrl(q) ? { url: q } : { q, limit: 1 });
  let url = pickUrl(res, 'audio');
  if (url && /^https?:\/\/(www\.|m\.)?soundcloud\.com\//.test(url)) url = pickUrl(await qapi('/downloader/soundcloud', { url }), 'audio');
  if (!url || /^https?:\/\/(www\.|m\.)?soundcloud\.com\//.test(url)) throw new Error('No audio');
  await send({ audio: { url }, mimetype: 'audio/mpeg' });
});

// ---------- Music ----------
add('music', 'lyrics', ['lyric'], '🎤', '<song name>', 'Find song lyrics', async ({ q, send }) => {
  const r = await qapi('/lyrics/get', { q });
  if (!r.lyrics) throw new Error('Not found');
  const text = `🎤 *${r.title}*\n👤 ${r.artist}\n\n${r.lyrics}\n\n${FOOTER}`;
  const cover = r.matched?.cover;
  // WhatsApp captions are short, so long lyrics go as a separate message.
  if (isUrl(cover)) await send({ image: { url: cover }, caption: `🎤 *${r.title}* - ${r.artist}` }).catch(() => {});
  await send({ text });
});
add('music', 'musicsearch', ['findsong'], '🎶', '<song name>', 'Search songs', infoWithImage('🎶 MUSIC SEARCH', '/music/search', q => ({ q, limit: 5 })));
add('music', 'deezer', [], '🎧', '<song name>', 'Search Deezer', infoWithImage('🎧 DEEZER', '/music/deezer', q => ({ q, limit: 5 })));
add('music', 'itunes', ['applesong'], '🍎', '<song name>', 'Search iTunes', infoWithImage('🍎 ITUNES', '/music/itunes', q => ({ q, limit: 5 })));
add('music', 'shazam', ['whatsong', 'songname'], '🎵', '(audio par reply)', 'Recognise a song', async ({ m, reply }) => {
  const target = m.quoted || m;
  const mime = (target.msg || target).mimetype || '';
  if (!/audio|video/.test(mime)) return reply('🎵 Kisi audio ya video par reply karke *.shazam* likho.');
  const url = await uploadBuffer(await target.download(), /video/.test(mime) ? 'clip.mp4' : 'clip.mp3');
  await reply(render('🎵 SHAZAM', await qapi('/search/shazam', { url })));
});

// ---------- AI ----------
for (const [pattern, label, path, key] of [
  ['claude', 'Claude', '/ai/claude', 'prompt'], ['llama', 'Llama', '/ai/llama', 'prompt'],
  ['mixtral', 'Mixtral', '/ai/mixtral', 'prompt'], ['groq', 'Groq', '/ai/groq', 'q'],
  ['perplexity', 'Perplexity', '/ai/perplexity', 'q'], ['ainews', 'AI News', '/ai/perplexitynews', 'q'],
]) {
  add('ai', pattern, [], '🤖', '<sawal>', `Ask ${label}`, async ({ q, reply }) => {
    const answer = textOf(await qapi(path, { [key]: q }));
    if (!answer) throw new Error('Empty answer');
    await reply(`🤖 *${label}*\n\n${answer}\n\n${FOOTER}`);
  });
}
add('ai', 'speak', ['aitts'], '🗣️', '<text>', 'Text to AI voice', async ({ q, send }) => {
  const url = await firstOf(async () => pickUrl(await qapi('/ai/tts', { text: q }), 'audio'), async () => googleTTS.getAudioUrl(q.slice(0, 200), { lang: 'en' }));
  await send({ audio: { url }, mimetype: 'audio/mpeg' });
});

// ---------- Text effects ----------
const EFFECTS = '1917style advancedglow blackpinklogo blackpinkstyle cartoonstyle deletingtext effectclouds flag3dtext flagtext freecreate galaxystyle galaxywallpaper glitchtext glowingtext gradienttext lighteffects logomaker luxurygold makingneon multicoloredneon neonglitch papercutstyle pixelglitch royaltext sandsummer summerbeach typographytext underwatertext watercolortext writetext'.split(' ');
const effectImage = effect => async ({ q, send }) => {
  const url = pickUrl(await qapi(`/tools/ephoto/${effect}`, { text: q }), 'image');
  if (!url) throw new Error('No image');
  await send({ image: { url }, caption: card('🎨 ' + effect.toUpperCase(), `┃ ▸ *Text:* ${q}`) });
};
for (const effect of EFFECTS) add('logo', effect, [], '🎨', '<naam>', `${effect} text effect`, effectImage(effect));
add('logo', 'ttp', ['textpic'], '🖼️', '<text>', 'Text to picture', async ({ q, send }) => {
  const url = pickUrl(await qapi('/tools/ttp', { text: q }), 'image');
  if (!url) throw new Error('No image');
  await send({ image: { url }, caption: FOOTER });
});

// ---------- Sports ----------
const LEAGUES = { epl: 'epl', laliga: 'laliga', seriea: 'seriea', bundesliga: 'bundesliga', ligue1: 'ligue1', ucl: 'ucl', euros: 'euros', fifa: 'fifa' };
const league = (kind, params = {}) => async ({ q, reply }) => {
  const key = LEAGUES[q.toLowerCase().replace(/\s+/g, '')];
  if (!key) return reply(`⚽ League likho: ${Object.keys(LEAGUES).join(', ')}`);
  await reply(render(`⚽ ${key.toUpperCase()} ${kind.toUpperCase()}`, await qapi(`/sports/${key}${kind}`, params), 10));
};
add('sports', 'livescore', ['score'], '⚽', '', 'Live football scores', async ({ reply }) => {
  const res = await firstOf(() => qapi('/sports/livescore'), () => qapi('/sports/livescore2'));
  await reply(render('⚽ LIVE SCORE', res, 10));
});
add('sports', 'standings', ['table'], '🏆', '<league>', 'League table', league('standings'));
add('sports', 'fixtures', ['upcoming'], '📅', '<league>', 'Upcoming matches', league('upcoming', { days: 7 }));
add('sports', 'matches', [], '🏟️', '<league>', 'League matches', league('matches'));
add('sports', 'scorers', ['topscorers'], '🥇', '<league>', 'Top scorers', league('scorers', { limit: 10 }));
add('sports', 'sportsnews', [], '📰', '', 'Sports news', info('📰 SPORTS NEWS', '/sports/news', () => ({ limit: 6 })));
add('sports', 'team', ['teaminfo'], '🛡️', '<team name>', 'Team info', infoWithImage('🛡️ TEAM', '/sports/teamsearch', q => ({ q, limit: 1 })));

// ---------- TV, search, fun, Islam ----------
add('search', 'tvshow', ['series'], '📺', '<show name>', 'TV show info', infoWithImage('📺 TV SHOW', '/tv/search', q => ({ q, limit: 2 })));
add('search', 'tvschedule', [], '🗓️', '', 'TV schedule today', info('🗓️ TV SCHEDULE', '/tv/schedule', () => ({})));
add('search', 'stickersearch', ['findsticker'], '🔖', '<naam>', 'Search stickers', info('🔖 STICKERS', '/search/sticker', q => ({ q })));
add('search', 'websearch', ['bingsearch'], '🔎', '<sawal>', 'Search the web', info('🔎 WEB SEARCH', '/search/bing', q => ({ q })));
add('fun', 'wyr', ['wouldyourather'], '🤔', '', 'Would you rather', info('🤔 WOULD YOU RATHER', '/fun/wyr', () => ({})));
add('islamic', 'ayah', ['ayat'], '🕋', '<surah:ayah, misaal 1:1>', 'Quran ayah with translation', async ({ q, reply }) => {
  const [, surah, ayah] = q.match(/^(\d{1,3})\s*[: ]\s*(\d{1,3})$/) || [];
  if (!surah) return reply('🕋 *Istemal:* .ayah 1:1');
  const r = await qapi('/fun/quran', { surah, ayah });
  await reply(card(`🕋 ${r.surah_arabic || r.surah}`, `┃ *${r.surah}* ${surah}:${r.ayah}\n┃\n┃ ${r.text}\n┃\n┃ ▸ *Translation:* ${r.translation}`));
});

// ---------- Menu of the new commands ----------
cmd({ pattern: 'newmenu', alias: ['apimenu'], react: '✨', desc: 'All new API commands', category: 'menu', filename: __filename },
  async (conn, mek, m, { reply }) => {
    const groups = {};
    for (const c of added) (groups[c.group] ||= []).push(`┃ ${c.react} .${c.pattern} ${c.usage}`.trimEnd());
    reply(`✦━━〔 👑 𝑩𝑶𝑺𝑺-𝑴𝑫 NEW MENU 👑 〕━━✦\n\n` +
      Object.entries(groups).map(([g, l]) => `╭━〔 *${g.toUpperCase()}* 〕━⊷\n${l.join('\n')}\n╰━━━━━━━━━━⊷`).join('\n\n') + `\n\n${FOOTER}`);
  });
