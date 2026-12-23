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

// ---------- Second batch ----------
const wordOf = r => typeof r === 'string' ? r : r?.quote || r?.text || r?.shayari || r?.message || r?.content || r?.question || r?.challenge;
const NOTHING = () => ({});

// More downloaders
add('download', 'savevideo', ['snapany'], '📥', '<video link>', 'Backup downloader for any site', download('📥 SAVE VIDEO', 'video', '/downloader/vidssave', '/downloader/downdexx', '/api/qadeerai/downloader/download'));
add('download', 'githubdl', ['ghdl'], '🐙', '<github repo link>', 'Download a GitHub repo', download('🐙 GITHUB', 'file', '/downloader/github'));
add('download', 'audiomack', ['amack'], '🎧', '<audiomack link>', 'Download from Audiomack', async ({ q, send }) => {
  needUrl(q);
  const url = pickUrl(await qapi('/download/audiomack/audio', { url: q }), 'audio');
  if (!url) throw new Error('No audio');
  await send({ audio: { url }, mimetype: 'audio/mpeg' });
});

// More AI
for (const [pattern, label, path, key] of [
  ['mistral', 'Mistral', '/ai/pollinations', 'q'], ['o3', 'O3', '/ai/o3', 'prompt'], ['poe', 'Poe', '/ai/poe', 'prompt'],
  ['compound', 'Groq Compound', '/ai/compound', 'q'], ['scite', 'Scite (research)', '/ai/scite', 'q'],
  ['gpt5', 'GPT-5 Mini', '/api/ai/gpt-5-mini', 'text'], ['dola', 'Dola', '/api/ai/dola', 'text'],
  ['dolphin', 'Dolphin', '/api/ai/dolphin', 'text'], ['felo', 'Felo Search', '/api/ai/felo', 'text'], ['skole', 'Skole (study)', '/api/ai/skole', 'text'],
]) {
  add('ai', pattern, [], '🤖', '<sawal>', `Ask ${label}`, async ({ q, reply }) => {
    const answer = textOf(await qapi(path, { [key]: q }));
    if (!answer) throw new Error('Empty answer');
    await reply(`🤖 *${label}*\n\n${answer}\n\n${FOOTER}`);
  });
}
add('ai', 'aiimage', ['aiart'], '🎨', '<tasveer ka bayan>', 'Create an AI image', async ({ q, send }) => {
  const url = await firstOf(
    async () => pickUrl(await qapi('/ai/flux', { prompt: q }), 'image'),
    async () => pickUrl(await qapi('/ai/pollinationsimage', { q }), 'image'),
    async () => pickUrl(await qapi('/ai/aiimage', { prompt: q }), 'image'));
  await send({ image: { url }, caption: card('🎨 AI IMAGE', `┃ ▸ *Prompt:* ${q}`) });
});
add('ai', 'aivideo', [], '🎬', '<video ka bayan>', 'Create an AI video', async ({ q, send, reply }) => {
  const job = await qapi('/ai/aivideo', { prompt: q });
  let url = pickUrl(job, 'video');
  const id = job.task_id || job.taskId || job.id;
  if (!url && !id) throw new Error('No task');
  if (!url) await reply('🎬 Video ban rahi hai, 5 minute tak lag sakte hain.');
  for (let i = 0; !url && i < 20; i++) {
    await new Promise(r => setTimeout(r, 15000));
    url = await qapi('/ai/aivideostatus', { task_id: id }).then(r => pickUrl(r, 'video')).catch(() => null);
  }
  if (!url) throw new Error('Timed out');
  await send({ video: { url }, mimetype: 'video/mp4', caption: FOOTER });
});
add('ai', 'transcribe', ['voicetotext'], '📝', '(voice par reply)', 'Voice note to text', async ({ m, reply }) => {
  const target = m.quoted || m;
  if (!/audio|video/.test((target.msg || target).mimetype || '')) return reply('📝 Kisi voice note par reply karke *.transcribe* likho.');
  const text = textOf(await qapi('/ai/whisper', { url: await uploadBuffer(await target.download(), 'voice.mp3') }));
  if (!text) throw new Error('Empty');
  await reply(`📝 *Voice ka text*\n\n${text}\n\n${FOOTER}`);
});

// TextPro logos
for (const [pattern, id, name] of [['hologram', 1163, '3D Hologram'], ['liquidmetal', 1112, 'Liquid Metal'], ['gradientshadow', 1141, 'Gradient Shadow'], ['glitch2', 1027, 'Glitch'], ['lightglow', 1068, 'Light Glow']]) {
  add('logo', pattern, [], '🎨', '<naam>', `${name} text effect`, async ({ q, send }) => {
    const url = pickUrl(await qapi(`/api/textpro/${id}`, { text: q }), 'image');
    if (!url) throw new Error('No image');
    await send({ image: { url }, caption: card('🎨 ' + name.toUpperCase(), `┃ ▸ *Text:* ${q}`) });
  });
}

// Anime
add('anime', 'animesearch', ['animeinfo'], '🌸', '<anime name>', 'Anime info', infoWithImage('🌸 ANIME', '/anime2/search', q => ({ q, limit: 3 })));
add('anime', 'trendinganime', [], '🔥', '', 'Trending anime', infoWithImage('🔥 TRENDING ANIME', '/anime2/trending', () => ({ limit: 8 })));
add('anime', 'airinganime', [], '📡', '', 'Anime airing today', info('📡 AIRING ANIME', '/anime2/airing', NOTHING));

// Search and tools
add('music', 'applemusic', [], '🍏', '<song name>', 'Search Apple Music', infoWithImage('🍏 APPLE MUSIC', '/api/search/applemusic', q => ({ q })));
add('music', 'spotifysearch', ['sps'], '🟢', '<song name>', 'Search Spotify', infoWithImage('🟢 SPOTIFY SEARCH', '/search/spotify', q => ({ q, limit: 5 })));
add('music', 'spotifyartist', [], '🎙️', '<artist name>', 'Search a Spotify artist', infoWithImage('🎙️ SPOTIFY ARTIST', '/search/spotifyartist', q => ({ q, limit: 3 })));
add('search', 'npmsearch', [], '📦', '<package name>', 'Search npm packages', info('📦 NPM', '/downloader/npm', q => ({ q })));
add('search', 'shop', ['lazada'], '🛒', '<cheez ka naam>', 'Search Lazada products', infoWithImage('🛒 LAZADA', '/api/search/lazada', q => ({ query: q, limit: 5 })));
add('search', 'dictionary', ['meaning'], '📖', '<english word>', 'Word meaning', info('📖 DICTIONARY', '/tools/dictionary', q => ({ word: q })));
add('tools', 'resize', [], '📐', '<width> (tasveer par reply)', 'Resize a picture', async ({ q, m, send, reply }) => {
  const width = parseInt(q, 10), target = m.quoted || m;
  if (!(width >= 16 && width <= 4000) || !/^image\//.test((target.msg || target).mimetype || '')) return reply('📐 Tasveer par reply karke likho: *.resize 800*');
  const url = pickUrl(await qapi('/tools/resize', { url: await uploadBuffer(await target.download()), width }), 'image');
  if (!url) throw new Error('No image');
  await send({ image: { url }, caption: FOOTER });
});

// Sports
add('sports', 'player', ['playerinfo'], '🏃', '<player name>', 'Player info', infoWithImage('🏃 PLAYER', '/sports/playersearch', q => ({ q, limit: 1 })));
add('sports', 'stadium', ['venue'], '🏟️', '<stadium name>', 'Stadium info', infoWithImage('🏟️ STADIUM', '/sports/venuesearch', q => ({ q, limit: 1 })));
add('sports', 'highlights', [], '🎥', '', 'Football highlights', info('🎥 HIGHLIGHTS', '/sports/highlights', NOTHING));

// Fun
const line = (title, ...paths) => async ({ reply }) => {
  const text = await firstOf(...paths.map(p => async () => wordOf(await qapi(p))));
  await reply(card(title, `┃ ${String(text).trim().replace(/\n/g, '\n┃ ')}`));
};
add('fun', 'shayari', ['shayri'], '🌹', '', 'Random shayari', line('🌹 SHAYARI', '/api/qadeerai/quote/shayari-hindi'));
add('fun', 'goodnighttext', ['sweetnight'], '🌙', '', 'Sweet night text', line('🌙 GOOD NIGHT', '/api/qadeerai/quote/sweet-night-texts'));
add('fun', 'motivate', [], '💪', '', 'Motivational quote', async ({ reply }) => {
  const r = await firstOf(() => qapi('/fun/quote'), () => qapi('/api/qadeerai/quote/motivational-quotes'));
  if (!wordOf(r)) throw new Error('Empty');
  await reply(card('💪 MOTIVATION', `┃ _${wordOf(r)}_${r.author ? `\n┃\n┃ — *${r.author}*` : ''}`));
});
add('fun', 'quoteaudio', [], '🔊', '', 'Audio quote', async ({ send }) => {
  const url = pickUrl(await qapi('/fun/quoteaudio'), 'audio');
  if (!url) throw new Error('No audio');
  await send({ audio: { url }, mimetype: 'audio/mpeg' });
});
const game = (title, path) => async ({ send, reply }) => {
  const r = await qapi(path);
  const item = Array.isArray(r) ? r[Math.floor(Math.random() * r.length)] : r.data && typeof r.data === 'object' ? r.data : r;
  const key = Object.keys(item).find(k => /answer|solution|jawab/i.test(k));
  const { [key]: answer, ...question } = item;
  const image = pickUrl(question, 'image'), text = render(title, question);
  await send(image ? { image: { url: image }, caption: text } : { text });
  if (answer) setTimeout(() => reply(`✅ *Jawab:* ${answer}`).catch(() => {}), 30000);
};
add('fun', 'emojigame', ['riddle'], '🧩', '', 'Emoji riddle (answer after 30s)', game('🧩 EMOJI RIDDLE', '/api/qadeerai/games/emoji-riddles'));
add('fun', 'guessapp', [], '📱', '', 'Guess the app (answer after 30s)', game('📱 GUESS THE APP', '/api/qadeerai/games/guess-app-name'));
add('fun', 'guessword', [], '🔤', '', 'Guess the word (answer after 30s)', game('🔤 GUESS THE WORD', '/api/qadeerai/games/guess-the-words'));

// ---------- Menu of the new commands ----------
cmd({ pattern: 'newmenu', alias: ['apimenu'], react: '✨', desc: 'All new API commands', category: 'menu', filename: __filename },
  async (conn, mek, m, { reply }) => {
    const groups = {};
    for (const c of added) (groups[c.group] ||= []).push(`┃ ${c.react} .${c.pattern} ${c.usage}`.trimEnd());
    reply(`✦━━〔 👑 𝑩𝑶𝑺𝑺-𝑴𝑫 NEW MENU 👑 〕━━✦\n\n` +
      Object.entries(groups).map(([g, l]) => `╭━〔 *${g.toUpperCase()}* 〕━⊷\n${l.join('\n')}\n╰━━━━━━━━━━⊷`).join('\n\n') + `\n\n${FOOTER}`);
  });
