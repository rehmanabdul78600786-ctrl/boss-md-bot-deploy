// Menu is built from the commands that are really loaded, so it is always correct.
const path = require('path');
const config = require('../config');
const { cmd, commands } = require('../command');
const { runtime } = require('../lib/functions');
const { FOOTER, card } = require('../lib/style');

const MENU_IMAGE = 'https://files.catbox.moe/bnc4vb.jpg';

// key, icon, title, command categories
const SECTIONS = [
  ['download', '📥', 'DOWNLOAD', ['download', 'downloader', 'media']],
  ['ai', '🤖', 'AI', ['ai']],
  ['group', '👥', 'GROUP', ['group', 'admin']],
  ['logo', '🎨', 'LOGO', ['logo']],
  ['image', '🖼️', 'IMAGE & STICKER', ['image', 'img_edit', 'wallpapers', 'sticker', 'anime']],
  ['fun', '😂', 'FUN & REACTIONS', ['fun']],
  ['music', '🎶', 'MUSIC & VOICE', ['music', 'audio']],
  ['sports', '⚽', 'SPORTS', ['sports']],
  ['islamic', '🕌', 'ISLAMIC', ['islamic']],
  ['search', '🔎', 'SEARCH & INFO', ['search', 'info', 'information', 'news', 'whatsapp']],
  ['tools', '🛠️', 'TOOLS', ['tools', 'utility', 'utilities', 'convert', 'other']],
  ['owner', '👑', 'OWNER & SETTINGS', ['owner', 'settings', 'privacy', 'auto', 'system']],
  ['main', '🏠', 'MAIN & EXTRA', []], // everything else
];
const HIDDEN_FILES = new Set(['bomber.js', 'leakvideo.js', 'xx.js', 'muth.js', 'lol.js', 'gandu.js', 'moviesdl.js']);
const HIDDEN = new Set(['garl', 'pornhub']);
const known = new Set(SECTIONS.flatMap(s => s[3]));

function grouped() {
  const map = Object.fromEntries(SECTIONS.map(s => [s[0], new Set()]));
  for (const c of commands) {
    const name = c.pattern && String(c.pattern);
    if (!name || HIDDEN.has(name) || HIDDEN_FILES.has(path.basename(c.filename || ''))) continue;
    const cat = String(c.category || '').toLowerCase();
    if (cat.startsWith('menu')) continue;
    const section = known.has(cat) ? SECTIONS.find(s => s[3].includes(cat))[0] : 'main';
    map[section].add(name);
  }
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, [...v].sort()]));
}

const box = (section, names) => {
  const p = config.PREFIX || '.';
  return card(`${section[1]} ${section[2]}`, names.map(n => `┃ ▸ ${p}${n}`).join('\n'), { footer: false });
};

function findSection(input) {
  const key = String(input || '').toLowerCase().trim();
  return SECTIONS[Number(key) - 1] || SECTIONS.find(s => s[0] === key || s[3].includes(key));
}

async function sendMenu(conn, mek, { from, pushname, reply }, input) {
  try {
    const groups = grouped();
    const p = config.PREFIX || '.';
    const say = text => conn.sendMessage(from, { text }, { quoted: mek });

    if (String(input).toLowerCase().trim() === 'all') {
      const all = SECTIONS.filter(s => groups[s[0]].length).map(s => box(s, groups[s[0]]));
      for (let i = 0; i < all.length; i += 4) await say(all.slice(i, i + 4).join('\n\n') + (i + 4 >= all.length ? `\n\n${FOOTER}` : ''));
      return;
    }
    const section = findSection(input);
    if (section) return await say(`${box(section, groups[section[0]])}\n\n${FOOTER}`);

    const total = Object.values(groups).reduce((n, l) => n + l.length, 0);
    const caption = [
      '╭──── ⋆⋅ ♛ ⋅⋆ ────╮',
      '     👑 𝑩𝑶𝑺𝑺 – 𝑴𝑫 👑',
      '╰──── ⋆⋅ ♛ ⋅⋆ ────╯',
      ` 👤 *User:* ${pushname || 'Dost'}`,
      ` 📜 *Commands:* ${total}`,
      ` ⚙️ *Mode:* ${config.MODE || 'public'}`,
      ` ⏳ *Uptime:* ${runtime(process.uptime())}`,
      '╰┈➤ ˚₊‧꒰ა ♛ ໒꒱ ‧₊˚',
      '',
      ...SECTIONS.map((s, i) => `*${i + 1}.* ${s[1]} ${s[2]} _(${groups[s[0]].length})_`),
      '',
      `👉 *${p}menu 1* ya *${p}menu download*`,
      `👉 Sab commands: *${p}menu all*`,
      '',
      FOOTER,
    ].join('\n');
    await conn.sendMessage(from, { image: { url: MENU_IMAGE }, caption }, { quoted: mek }).catch(() => say(caption));
  } catch (e) {
    console.error('Menu Error:', e);
    reply('❌ Menu nahi khul saka, dobara try karo.');
  }
}

const menu = (pattern, section, desc) => cmd({ pattern, desc, category: 'menu', react: '🧾', filename: __filename },
  (conn, mek, m, ctx) => sendMenu(conn, mek, ctx, section === undefined ? ctx.q : section));

menu('menu', undefined, 'Show the menu');
menu('menu3', 'all', 'Show every command');
for (const [pattern, section] of Object.entries({
  dlmenu: 'download', groupmenu: 'group', funmenu: 'fun', reactions: 'fun', othermenu: 'tools', convertmenu: 'tools',
  logomenu: 'logo', mainmenu: 'main', ownermenu: 'owner', animemenu: 'image', aimenu: 'ai', logo: 'logo', sportsmenu: 'sports', musicmenu: 'music',
})) menu(pattern, section, `${section} menu`);
