// One command per remaining API. Each row is [command, path, ...]; add a row to add a command.
const { qapi, pickUrl, uploadBuffer, isUrl } = require('../lib/qapi');
const { textOf } = require('../lib/ai');
const { card, render, listOf, FOOTER } = require('../lib/style');
const { fetchGif, gifToVideo } = require('../lib/fetchGif');
const { add, needUrl, info, infoWithImage, download } = require('../lib/apikit');

const audio = (path, params) => async ({ q, send }) => {
  const url = pickUrl(await qapi(path, params(q)), 'audio');
  if (!url) throw new Error('No audio');
  await send({ audio: { url }, mimetype: 'audio/mpeg' });
};
const video = (title, path, params) => async ({ q, send }) => {
  const res = await qapi(path, params(q)), url = pickUrl(res, 'video');
  if (!url) throw new Error('No video');
  await send({ video: { url }, mimetype: 'video/mp4', caption: card(title, `┃ ▸ *Name:* ${res.title || q}`) });
};
const picture = (title, path, params, options) => async ({ q, send }) => {
  const url = pickUrl(await qapi(path, params(q), options), 'image');
  if (!url) throw new Error('No image');
  await send({ image: { url }, caption: card(title, q ? `┃ ▸ *Text:* ${q}` : '┃ 💖') });
};
const link = params => q => { needUrl(q); return { url: q, ...params }; };
const search = params => q => ({ q, ...params });
const none = () => ({});
const word = r => typeof r === 'string' ? r : r?.quote || r?.text || r?.flirt || r?.message || r?.content || r?.question || r?.challenge || r?.task;

// ---------- Video downloaders ----------
for (const [name, path, title] of [
  ['capcut2', '/downloader/capcutv2', 'CAPCUT 2'], ['aio2', '/downloader/downdexx', 'ALL IN ONE 2'], ['aio3', '/downloader/mediadown', 'ALL IN ONE 3'],
  ['aio4', '/downloader/snapany', 'ALL IN ONE 4'], ['aio5', '/downloader/vidssave', 'ALL IN ONE 5'], ['aio6', '/downloader/vidssavev2', 'ALL IN ONE 6'],
  ['aio7', '/api/qadeerai/downloader/download', 'ALL IN ONE 7'],
  ['fbv2', '/downloader/facebookv2', 'FACEBOOK 2'], ['fb3', '/downloader/facebookv3', 'FACEBOOK 3'], ['fb4', '/media/facebook', 'FACEBOOK 4'],
  ['fb5', '/download/facebook/video', 'FACEBOOK 5'], ['fb6', '/api/qadeerai/downloader/facebook', 'FACEBOOK 6'],
  ['igdl2', '/downloader/igdlv2', 'INSTAGRAM 2'], ['igdl3', '/downloader/igdlv3', 'INSTAGRAM 3'], ['igdl4', '/download/instagram/video', 'INSTAGRAM 4'],
  ['igdl5', '/api/qadeerai/downloader/instagram', 'INSTAGRAM 5'],
  ['tiktokv2', '/downloader/tiktokv2', 'TIKTOK 2'], ['tiktok3', '/media/tiktokdl', 'TIKTOK 3'], ['tiktok4', '/download/tiktok/video', 'TIKTOK 4'],
  ['tiktok5', '/api/qadeerai/downloader/tiktok', 'TIKTOK 5'],
  ['twitter2', '/download/twitter/video', 'TWITTER 2'], ['twitter3', '/api/qadeerai/downloader/twitter', 'TWITTER 3'],
  ['pinvideo2', '/downloader/pinterestv2', 'PINTEREST 2'],
  ['ytv1', '/downloader/ytmp4v1', 'YOUTUBE 1'], ['ytv2', '/downloader/ytv', 'YOUTUBE 2'], ['ytv3', '/downloader/ytmp4v6', 'YOUTUBE 3'], ['ytv4', '/downloader/ytv4', 'YOUTUBE 4'],
  ['ytv5', '/media/ytmp4', 'YOUTUBE 5'], ['ytv6', '/media/ytdl', 'YOUTUBE 6'], ['ytv7', '/downloader/snapyt', 'YOUTUBE 7'],
  ['ytv8', '/downloader/savefrom', 'YOUTUBE 8'], ['ytv9', '/downloader/saveyt', 'YOUTUBE 9'], ['ytv10', '/api/qadeerai/downloader/youtube', 'YOUTUBE 10'],
  ['ytv11', '/downloader/savetube', 'YOUTUBE 11'], ['ytv12', '/downloader/y2mate', 'YOUTUBE 12'], ['ytv13', '/downloader/youtubeengine', 'YOUTUBE 13'],
  ['loadvideo', '/tools/loader', 'LOADER'],
]) add('download', name, [], '📥', '<link>', `${title} downloader`, download(`📥 ${title}`, 'video', path));

// ---------- Audio by link ----------
for (const [name, path, extra] of [
  ['yta1', '/downloader/ytmp3v1'], ['yta2', '/downloader/ytmp3v6'], ['yta3', '/downloader/ytmp3cc', { format: 'mp3' }], ['yta4', '/downloader/ytdlmp3'],
  ['yta5', '/media/ytmp3'], ['yta6', '/download/youtube/audio'], ['yta7', '/downloader/loaderto', { format: 'mp3' }],
  ['spotify3', '/downloader/spotifyv3'], ['spotify5', '/downloader/spotifyv5'], ['spotifylink', '/downloader/spotify'],
]) add('download', name, [], '🎵', '<link>', 'Audio from link', audio(path, link(extra)));

// ---------- Songs and videos by name ----------
for (const [name, path, extra] of [
  ['song2', '/downloader/yta'], ['song3', '/downloader/ytastream'], ['song4', '/downloader/ytplay'], ['song5', '/downloader/ytplayv2'], ['song6', '/downloader/ytplayv3'],
  ['song7', '/downloader/ytplayv6'], ['song8', '/downloader/ytv4play', { type: 'audio' }], ['spotify2', '/downloader/spotifyv2'], ['spotify4', '/downloader/spotifyv4', { mode: 'play' }],
]) add('download', name, [], '🎶', '<song name>', 'Song by name', audio(path, search(extra)));
add('download', 'song9', [], '🎶', '<song name>', 'Song by name', audio('/media/play', q => ({ query: q })));
add('download', 'spotify6', [], '🎶', '<song name>', 'Song by name', audio('/media/spotify', q => ({ query: q })));
for (const [name, path] of [['vsearch1', '/downloader/video'], ['vsearch2', '/downloader/videov2'], ['vsearch3', '/downloader/ytvid'], ['vsearch4', '/downloader/ytvideo'], ['vsearch5', '/downloader/ytvideov6'], ['vsearch6', '/downloader/ytdl']]) {
  add('download', name, [], '🎬', '<video name>', 'Video by name', video('🎬 VIDEO', path, search()));
}
add('download', 'vsearch7', [], '🎬', '<video name>', 'Video by name', video('🎬 VIDEO', '/media/video', q => ({ query: q })));
add('download', 'ytstream', [], '📺', '<youtube link>', 'Stream link of a YouTube video', async ({ q, reply }) => {
  const id = q.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1] || (/^[\w-]{11}$/.test(q) && q);
  if (!id) return reply('📺 YouTube link do.');
  const url = pickUrl(await qapi('/media/stream', { videoId: id }), 'video');
  if (!url) throw new Error('No stream');
  await reply(card('📺 STREAM LINK', `┃ 🔗 ${url}`));
});
add('download', 'spotifylist', [], '📃', '<spotify playlist link>', 'Songs in a Spotify playlist', info('📃 PLAYLIST', '/downloader/spotifyplaylist', link()));
add('music', 'ytmusic', [], '🎼', '<song name>', 'Search YouTube Music', infoWithImage('🎼 YT MUSIC', '/downloader/ytmusic', search({ mode: 'search' })));
add('tools', 'ytservers', [], '🩺', '', 'Which YouTube servers work', info('🩺 YOUTUBE SERVERS', '/downloader/ytengineshealth', none));

// ---------- Search ----------
for (const [name, path, title, extra] of [
  ['ytsearch1', '/search/youtube', '📺 YOUTUBE', { limit: 5 }], ['ytsearch2', '/search/youtubev2', '📺 YOUTUBE', { limit: 5 }], ['ytsearch3', '/search/youtubev3', '📺 YOUTUBE'],
  ['ytsearch4', '/search/yts', '📺 YOUTUBE', { limit: 5 }], ['ytsearch5', '/api/search/youtube', '📺 YOUTUBE'],
  ['scsearch', '/api/search/soundcloud', '☁️ SOUNDCLOUD'], ['spotifysearch2', '/search/spotifyv2', '🟢 SPOTIFY', { type: 'track' }],
  ['pinsearch', '/search/pinterest', '📌 PINTEREST'], ['wikisearch', '/search/wikipedia', '📖 WIKIPEDIA', { limit: 5 }],
]) add('search', name, [], '🔎', '<naam>', `Search ${title}`, infoWithImage(title, path, search(extra)));
add('search', 'audiomacksearch', [], '🔎', '<song name>', 'Search Audiomack', infoWithImage('🎧 AUDIOMACK', '/search/audiomack', q => ({ query: q })));
add('search', 'wikidetail', [], '📖', '<title>', 'Wikipedia article', infoWithImage('📖 WIKIPEDIA', '/search/wikipediadetail', q => ({ title: q })));
add('search', 'getdl', [], '🔎', '<platform | naam>', 'Search a platform, e.g. youtube | Faded', async ({ q, reply }) => {
  const [platform, name] = q.split('|').map(s => s.trim());
  if (!name) return reply('🔎 Aise likho: *.getdl youtube | Faded*');
  await reply(render('🔎 SEARCH', await qapi('/search/getdl', { platform, q: name })));
});
add('music', 'spotifyinfo', [], '🟢', '<spotify link>', 'Spotify track info', infoWithImage('🟢 SPOTIFY INFO', '/search/spotifyinfo', link()));
add('music', 'spotifytranscript', [], '📝', '<spotify podcast link>', 'Podcast transcript', async ({ q, reply }) => {
  needUrl(q);
  const r = await qapi('/search/spotifytranscript', { url: q }), text = typeof r === 'string' ? r : r.transcript || r.text;
  await reply(typeof text === 'string' ? card('📝 TRANSCRIPT', `┃ ${text.slice(0, 5000)}`) : render('📝 TRANSCRIPT', r, 40));
});

// ---------- Lyrics ----------
const lyrics = (path, params) => async ({ q, reply }) => {
  const res = await qapi(path, params(q)), r = (listOf(res) || [res])[0] || {};
  const text = r.lyrics || r.plainLyrics || r.plain_lyrics;
  await reply(typeof text === 'string' ? `🎤 *${r.title || r.trackName || q}*\n👤 ${r.artist?.name || r.artist || r.artistName || ''}\n\n${text}\n\n${FOOTER}` : render('🎤 LYRICS', res));
};
for (const [name, path] of [['lyrics2', '/search/lyrics2'], ['lyrics3', '/search/lrclib'], ['genius', '/search/genius']]) add('music', name, [], '🎤', '<song name>', 'Song lyrics', lyrics(path, search()));
add('music', 'lyricsearch', [], '🎤', '<song name>', 'Find a track for lyrics', infoWithImage('🎤 TRACKS', '/lyrics/search', search({ limit: 5 })));
add('music', 'lyricstrack', [], '🎤', '<singer | song>', 'Lyrics by singer and song', async ctx => {
  const [artist, title] = ctx.q.split('|').map(s => s.trim());
  if (!title) return ctx.reply('🎤 Aise likho: *.lyricstrack Alan Walker | Faded*');
  return lyrics('/lyrics/track', () => ({ artist, title }))(ctx);
});

// ---------- AI chat ----------
for (const [name, label, path, key] of [
  ['aichat', 'AI Chat', '/ai/chat', 'prompt'], ['deepseek2', 'DeepSeek', '/ai/deepseek', 'q'], ['deepseek3', 'DeepSeek 2', '/ai/deepseekv2', 'q'],
  ['gemini2', 'Gemini', '/ai/gemini', 'q'], ['gemini3', 'Gemini 2', '/api/ai/gemini', 'text'], ['gpt6', 'GPT', '/ai/gpt', 'prompt'],
  ['gpt7', 'ChatGPT', '/api/qadeerai/ai/chatgpt', 'prompt'], ['openai2', 'OpenAI', '/ai/openai', 'prompt'], ['pollichat', 'Pollinations', '/ai/pollinationschat', 'q'],
]) add('ai', name, [], '🤖', '<sawal>', `Ask ${label}`, async ({ q, reply }) => {
  const answer = textOf(await qapi(path, { [key]: q }));
  if (!answer) throw new Error('Empty answer');
  await reply(card(`🤖 ${label}`, `┃ ${answer}`));
});

// ---------- AI pictures and music ----------
for (const [name, path, key, options] of [
  ['aiimage2', '/ai/flux', 'prompt'], ['aiimage3', '/ai/poeimage', 'prompt'], ['aiimage4', '/ai/pollinationsimage', 'q'], ['aiimage5', '/ai/aiimage', 'prompt'],
  ['dalle', '/api/qadeerai/ai/dall-e-imagine', 'prompt'], ['ailabs', '/api/ai-image/ailabs', 'prompt', { method: 'POST' }], ['deepai', '/api/ai-image/deepai', 'prompt', { method: 'POST' }],
]) add('ai', name, [], '🎨', '<tasveer ka bayan>', 'Create an AI image', picture('🎨 AI IMAGE', path, q => ({ [key]: q }), options));
add('ai', 'aimusic', [], '🎼', '<gaane ka bayan>', 'Create AI music', audio('/api/ai/genmusic', q => ({ prompt: q })));
add('ai', 'aivoices', [], '🗣️', '', 'Available AI voices', async ({ reply }) => {
  const r = await qapi('/ai/ttsvoices'), list = Array.isArray(r) ? r : r.voices;
  await reply(Array.isArray(list) && typeof list[0] === 'string' ? card('🗣️ AI VOICES', list.map(v => `┃ ▸ ${v}`).join('\n')) : render('🗣️ AI VOICES', r, 40));
});
add('ai', 'aimodels', [], '🧠', '', 'Available AI models', async ({ reply }) => {
  const r = await qapi('/ai/pollinationsmodels'), list = Array.isArray(r) ? r : r.models || r.text;
  await reply(Array.isArray(list) && typeof list[0] === 'string' ? card('🧠 AI MODELS', list.map(v => `┃ ▸ ${v}`).join('\n')) : render('🧠 AI MODELS', r, 40));
});

// ---------- Picture tools (reply to a picture) ----------
for (const [name, path, key, title] of [
  ['rmbg2', '/ai/removebgv2', 'image', '✂️ BACKGROUND REMOVED'], ['rmbg3', '/api/qadeerai/tools/remove-background', 'url', '✂️ BACKGROUND REMOVED'],
  ['hd2', '/api/tools/enhanceimage', 'url', '✨ HD PHOTO'], ['hd3', '/api/qadeerai/ai/ai-image-enhancer', 'url', '✨ HD PHOTO'],
  ['upscale2', '/api/qadeerai/ai/ai-image-upscaler', 'url', '🔍 UPSCALED'], ['sharpen', '/api/qadeerai/ai/ai-image-sharpener', 'url', '🔪 SHARPENED'],
]) add('image', name, [], '🖼️', '(tasveer par reply)', title, async ({ m, send, reply }) => {
  const target = m.quoted || m;
  if (!/^image\//.test((target.msg || target).mimetype || '')) return reply(`🖼️ Tasveer par reply karke *.${name}* likho.`);
  const url = pickUrl(await qapi(path, { [key]: await uploadBuffer(await target.download()) }), 'image');
  if (!url) throw new Error('No image');
  await send({ image: { url }, caption: card(title, '┃ 💖') });
});

// ---------- Tools ----------
for (const [name, path] of [['bitly', '/api/qadeerai/tools/bit-ly-short-url'], ['tiny2', '/api/qadeerai/tools/tiny-short-url'], ['shortlink', '/api/qadeerai/tools/s-links-shizo-url']]) {
  add('tools', name, [], '🔗', '<link>', 'Make a short link', async ({ q, reply }) => {
    needUrl(q);
    const r = await qapi(path, { url: q }), url = typeof r === 'string' ? r : r.shortUrl || r.short_url || r.short || r.link || r.url;
    if (!isUrl(url)) throw new Error('No link');
    await reply(card('🔗 SHORT LINK', `┃ ${url}`));
  });
}
add('tools', 'ss2', [], '📸', '<website link>', 'Website screenshot', picture('📸 SCREENSHOT', '/api/qadeerai/tools/screenshot-website', link()));
add('tools', 'saveurl', [], '☁️', '<file link>', 'Save a file link on Catbox', async ({ q, reply }) => {
  needUrl(q);
  const r = await qapi('/tools/catbox', { url: q }), url = typeof r === 'string' ? r : pickUrl(r, 'file');
  if (!url) throw new Error('No link');
  await reply(card('☁️ CATBOX', `┃ 🔗 ${url}`));
});
add('tools', 'aicheck', [], '🕵️', '<website link>', 'Is a website AI-made', info('🕵️ AI CHECK', '/tools/scanslop', link()));
add('tools', 'ampreset', [], '🎞️', '<naam>', 'Find Alight Motion presets', info('🎞️ AM PRESETS', '/tools/amfinder', search({ mode: 'search' })));
add('tools', 'currency', [], '💱', '<100 USD PKR>', 'Convert money', async ({ q, reply }) => {
  const [, amount, from, to] = q.toUpperCase().match(/^([\d.]+)\s*([A-Z]{3})\s+(?:TO\s+)?([A-Z]{3})$/) || [];
  if (!amount) return reply('💱 Aise likho: *.currency 100 USD PKR*');
  await reply(render('💱 CURRENCY', await qapi('/api/qadeerai/tools/currency-convert', { amount, from, to })));
});
add('tools', 'whois', [], '🌐', '<domain>', 'Domain info', info('🌐 DOMAIN', '/api/qadeerai/tools/domain-check', q => ({ domain: q, url: q })));
add('tools', 'ipinfo', [], '📡', '<ip>', 'IP network info', info('📡 IP INFO', '/api/qadeerai/tools/ip-infp', q => ({ ip: q })));
add('tools', 'bancheck', [], '🚫', '<number>', 'Is a WhatsApp number banned', info('🚫 BAN CHECK', '/api/tools/checker-ban-wa', q => ({ number: q.replace(/\D/g, '') })));
add('tools', 'weather2', [], '🌦️', '<city>', 'Weather', info('🌦️ WEATHER', '/api/qadeerai/tools/weather', q => ({ city: q })));
add('fun', 'memesearch', [], '😂', '<naam>', 'Search memes', infoWithImage('😂 MEME', '/api/qadeerai/tools/meme-search', q => ({ query: q })));
add('search', 'freefire', ['ffuid'], '🔫', '<UID>', 'Free Fire player', info('🔫 FREE FIRE', '/social/freefire', q => ({ uid: q })));
add('search', 'roblox', [], '🎮', '<username>', 'Roblox player', infoWithImage('🎮 ROBLOX', '/api/stalker/roblox', q => ({ username: q })));
add('logo', 'pokemonlogo', [], '⚡', '<naam>', 'Text effect', picture('⚡ LOGO', '/api/textpro/1134', q => ({ text: q })));

// ---------- Anime ----------
add('anime', 'kitsu', [], '🌸', '<anime name>', 'Search Kitsu', infoWithImage('🌸 KITSU', '/anime2/kitsusearch', search({ limit: 3 })));
add('anime', 'animedetail', [], '🌸', '<anime ID, misaal 20>', 'Anime details by ID', infoWithImage('🌸 ANIME DETAIL', '/anime2/detail', q => ({ id: q })));
for (const [name, path] of [['waifu2', '/api/qadeerai/sfw/waifu'], ['neko2', '/api/qadeerai/sfw/neko'], ['husbando', '/api/qadeerai/sfw/husby']]) add('anime', name, [], '🌸', '', 'Anime picture', picture('🌸 ANIME', path, none));
for (const type of ['avatar', 'feed', 'fox_girl', 'gecg', 'goose', 'lizard', 'meow', 'tickle', 'woof', '8ball']) {
  const name = { avatar: 'animeavatar', fox_girl: 'foxgirl2', '8ball': 'magicball' }[type] || type;
  add('anime', name, [], '🐾', '', `${name} picture`, async ({ send }) => {
    const url = pickUrl(await qapi(`/fun/nekos/${type}`), 'image');
    if (!url) throw new Error('No image');
    const caption = card(`🐾 ${name}`, '┃ 💖');
    // WhatsApp only animates gifs that are sent as video
    if (/\.gif(\?|$)/i.test(url)) return send({ video: await gifToVideo(await fetchGif(url)), gifPlayback: true, caption });
    await send({ image: { url }, caption });
  });
}

// ---------- Fun ----------
const line = (title, path) => async ({ reply }) => {
  const text = word(await qapi(path));
  if (!text) throw new Error('Empty');
  await reply(card(title, `┃ ${String(text).trim()}`));
};
add('fun', 'flirt2', [], '💘', '', 'Flirt line (English)', line('💘 FLIRT', '/api/qadeerai/quote/flirts-english'));
add('fun', 'flirthindi', [], '💘', '', 'Flirt line (Hindi)', line('💘 FLIRT', '/api/qadeerai/quote/flirts-hindi'));
add('fun', 'truth2', [], '❓', '', 'Truth question', line('❓ TRUTH', '/api/qadeerai/quote/truth-question'));
add('fun', 'dare2', [], '🎯', '', 'Dare', line('🎯 DARE', '/api/qadeerai/quote/dare-task'));
add('fun', 'guesssong', [], '🎵', '', 'Guess the song', info('🎵 GUESS THE SONG', '/api/qadeerai/games/guess-song-lyrics', none));
add('fun', 'cards', [], '🃏', '', 'Card game', infoWithImage('🃏 CARDS', '/api/qadeerai/games/cards-premium', none));
add('fun', 'bible', [], '✝️', '<book chapter:verse, misaal John 3:16>', 'Bible verse', async ({ q, reply }) => {
  const [, book, chapter, verse] = q.match(/^(.+?)\s+(\d+):(\d+)$/) || [];
  if (!book) return reply('✝️ Aise likho: *.bible John 3:16*');
  await reply(render('✝️ BIBLE', await qapi('/fun/bible', { book, chapter, verse })));
});

// ---------- Sports and TV ----------
add('sports', 'livescore2', [], '⚽', '', 'Live scores, second source', info('⚽ LIVE SCORE', '/sports/livescore2', none));
add('sports', 'matchevents', [], '⚽', '<match, misaal Arsenal vs Chelsea>', 'Match events', info('⚽ MATCH', '/sports/gameevents', search()));
add('sports', 'onefootball', [], '⚽', '<team>', 'OneFootball search', info('⚽ ONEFOOTBALL', '/sports/onefootball', search({ mode: 'search' })));
add('sports', 'odds', [], '📊', '<league>', 'Match odds (information only)', info('📊 ODDS', '/sports/bet', q => ({ league: q, days: 3 })));
add('search', 'tvdetail', [], '📺', '<show ID, misaal 431>', 'TV show details by ID', infoWithImage('📺 TV DETAIL', '/tv/detail', q => ({ id: q })));
