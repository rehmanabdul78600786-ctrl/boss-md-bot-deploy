// Commands that the menus advertised but were never implemented.
// Most delegate to an existing command so there is one source of truth;
// a few (ytmp4, numbered play/video, foxgirl, emojimix) are real new ones.
const { cmd } = require('../command');
const yts = require('yt-search');
const { ytAudio, ytVideo, qapi, pickUrl, firstOf } = require('../lib/qapi');
const { askAI } = require('../lib/ai');
const { FOOTER, card } = require('../lib/style');

// Run an already-registered command under a new name/alias, at call time
// (so load order never matters). Optionally rewrite the args first.
function alias(names, target, tweak) {
  const [pattern, ...rest] = [].concat(names);
  cmd({ pattern, alias: rest, desc: `Alias of .${target}`, category: 'misc', filename: __filename },
    async (conn, mek, m, ctx) => {
      const real = require('../command').commands.find(c => c.pattern === target);
      if (!real) return ctx.reply(`❌ .${target} is bot mein nahi hai.`);
      if (real.react) conn.sendMessage(ctx.from, { react: { text: real.react, key: mek.key } }).catch(() => {});
      return real.function(conn, mek, m, tweak ? tweak(ctx) : ctx);
    });
}

// ---- Duplicates the menu listed under other names -> point at the real one
alias('download', 'aio');
alias('darama', 'drama');
alias('pinterest', 'pindl');
alias(['tt2', 'tiktok2'], 'tiktok');
alias(['fb2', 'facebook2'], 'fb');
alias(['apk2', 'apkdl'], 'apk');
alias('sticker2', 'sticker');
alias('updatecmd', 'update');
alias(['kickall2', 'kickall3'], 'kickall');
alias('megnumin', 'megumin');
alias('fullpp', 'setpp');
// reaction words the old menu promised
alias('mon', 'moon');
alias('cunfuzed', 'confused');
alias(['broke', 'hurt'], 'sad');
alias('beautiful', 'shy');
// extra AI names
alias(['blackbox', 'luma', 'irfan'], 'ai');

// ---- Real new command: YouTube MP4 by name or link
cmd({ pattern: 'ytmp4', alias: ['mp4', 'ytvideo'], react: '🎬', desc: 'Download YouTube video (mp4)', category: 'download', use: '.ytmp4 <name/url>', filename: __filename },
  async (conn, mek, m, { from, q, reply }) => {
    if (!q) return reply('🎬 *Istemal:* .ytmp4 <naam ya YouTube link>');
    const mark = e => conn.sendMessage(from, { react: { text: e, key: mek.key } }).catch(() => {});
    try {
      await mark('⏳');
      const vid = /youtu/.test(q) ? { url: q } : (await yts(q)).videos[0];
      if (!vid) return reply('❌ Koi video nahi mila.');
      const url = await ytVideo(vid.url);
      await conn.sendMessage(from, {
        video: { url }, mimetype: 'video/mp4',
        caption: card('🎬 YOUTUBE VIDEO', `┃ ▸ *Title:* ${vid.title || 'Video'}`)
      }, { quoted: mek });
      await mark('✅');
    } catch (e) {
      console.error('[ytmp4]', e.message);
      await mark('❌');
      reply('❌ Video download nahi ho saka, dobara try karo.');
    }
  });

// ---- Real new command: emoji mix (menu promised .emojimix)
cmd({ pattern: 'emojimix', alias: ['emix'], react: '🧩', desc: 'Mix two emojis into one sticker', category: 'fun', use: '.emojimix 😀+🥹', filename: __filename },
  async (conn, mek, m, { from, q, reply }) => {
    const [a, b] = q.split(/[+,\s]+/).filter(Boolean);
    if (!a || !b) return reply('🧩 *Istemal:* .emojimix 😀+🥹');
    const mark = e => conn.sendMessage(from, { react: { text: e, key: mek.key } }).catch(() => {});
    try {
      await mark('⏳');
      const url = `https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v6&q=${encodeURIComponent(a + '_' + b)}`;
      const { results } = (await require('../lib/qapi').client.get(url, { timeout: 15000 })).data;
      const img = results?.[0]?.url;
      if (!img) return reply('❌ Ye dono emoji mix nahi hotay, doosre try karo.');
      await conn.sendMessage(from, { image: { url: img }, caption: FOOTER }, { quoted: mek });
      await mark('✅');
    } catch (e) {
      console.error('[emojimix]', e.message);
      await mark('❌');
      reply('❌ Emoji mix nahi ho saka.');
    }
  });

// ---- Real new command: fox-girl anime image (menu promised .foxgirl / .fack)
cmd({ pattern: 'foxgirl', alias: ['fack', 'foxg'], react: '🦊', desc: 'Random fox-girl anime image', category: 'anime', filename: __filename },
  async (conn, mek, m, { from, reply }) => {
    try {
      const url = await firstOf(
        async () => pickUrl(await qapi('/fun/nekos/fox_girl'), 'image'),
        async () => pickUrl(await qapi('/fun/waifu/smile'), 'image')
      );
      await conn.sendMessage(from, { image: { url }, caption: FOOTER }, { quoted: mek });
      await conn.sendMessage(from, { react: { text: '✅', key: mek.key } }).catch(() => {});
    } catch (e) {
      console.error('[foxgirl]', e.message);
      reply('❌ Image nahi mili, dobara try karo.');
    }
  });

// ---- Numbered variants the menu promised (.play2..10, .video2..10)
for (let n = 2; n <= 10; n++) {
  cmd({ pattern: 'play' + n, alias: n === 2 ? ['mp2', 'ytmp2'] : [], react: '🎵', desc: 'Download song from YouTube', category: 'download', use: `.play${n} <name>`, filename: __filename },
    async (conn, mek, m, { from, q, reply }) => {
      if (!q) return reply(`🎵 *Istemal:* .play${n} <song name>`);
      const mark = e => conn.sendMessage(from, { react: { text: e, key: mek.key } }).catch(() => {});
      try {
        await mark('⏳');
        const vid = /youtu/.test(q) ? { url: q, title: 'Audio' } : (await yts(q)).videos[0];
        if (!vid) return reply('❌ Koi gana nahi mila.');
        const url = await ytAudio(vid.url);
        await conn.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg', fileName: `${vid.title || 'audio'}.mp3` }, { quoted: mek });
        await mark('✅');
      } catch (e) {
        console.error(`[play${n}]`, e.message);
        await mark('❌');
        reply('❌ Audio download nahi ho saka.');
      }
    });

  cmd({ pattern: 'video' + n, react: '🎬', desc: 'Download video from YouTube', category: 'download', use: `.video${n} <name>`, filename: __filename },
    async (conn, mek, m, { from, q, text, reply }) => {
      const query = q || text;
      if (!query) return reply(`🎬 *Istemal:* .video${n} <name>`);
      const mark = e => conn.sendMessage(from, { react: { text: e, key: mek.key } }).catch(() => {});
      try {
        await mark('⏳');
        const vid = /youtu/.test(query) ? { url: query, title: 'Video' } : (await yts(query)).videos[0];
        if (!vid) return reply('❌ Koi video nahi mila.');
        const url = await ytVideo(vid.url);
        await conn.sendMessage(from, { video: { url }, mimetype: 'video/mp4', caption: card('🎬 VIDEO', `┃ ▸ *Title:* ${vid.title || 'Video'}`) }, { quoted: mek });
        await mark('✅');
      } catch (e) {
        console.error(`[video${n}]`, e.message);
        await mark('❌');
        reply('❌ Video download nahi ho saka.');
      }
    });
}
