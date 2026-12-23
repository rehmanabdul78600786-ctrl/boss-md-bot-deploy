// One look for every API-powered command.
const FOOTER = '> *© ᴘᴏᴡᴇʀᴇᴅ ʙʏ 𝘽𝙊𝙎𝙎-𝙈𝘿*';
const HIDE = /(^|_)(id|ids|status|statuscode|creator|success|source|ttl_ms|valid_types|match_score|content_type)$|url|thumb|image|cover|preview|poster|logo|badge|crest|avatar/i;

const nice = key => key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());
const strip = v => String(v).replace(/<[^>]+>/g, '').trim();
const short = (v, n = 350) => (v.length > n ? v.slice(0, n) + '…' : v);

function lines(obj) {
  if (typeof obj !== 'object' || obj === null) return [`┃ ${short(strip(obj))}`];
  const out = [];
  for (const [key, value] of Object.entries(obj)) {
    if (value === null || value === undefined || value === '' || HIDE.test(key) || /[a-z](Id|Slug|Timestamp)$|^halfTime$/.test(key)) continue;
    let text = value;
    if (Array.isArray(value)) {
      if (!value.length || typeof value[0] === 'object') continue;
      text = value.join(', ');
    } else if (typeof value === 'object') {
      // e.g. score: { home: 0, away: 0 }
      text = value.name || value.title || value.username
        || (typeof value.home === 'number' && typeof value.away === 'number' ? `${value.home} - ${value.away}` : null);
      if (!text) continue;
    }
    out.push(`┃ ▸ *${nice(key)}:* ${short(strip(text))}`);
  }
  return out;
}

// Bodies are written with "┃" lines; the look is applied here only.
const card = (title, body, { footer = true } = {}) => [
  '╭──── ⋆⋅ ♛ ⋅⋆ ────╮',
  `   ✦ *${String(title).replace(/\*/g, '')}* ✦`,
  '╰──── ⋆⋅ ♛ ⋅⋆ ────╯',
  body.replace(/^┃ ▸ /gm, ' ❖ ').replace(/^┃ ?/gm, ' '),
  '╰┈➤ ˚₊‧꒰ა ♛ ໒꒱ ‧₊˚',
].join('\n') + (footer ? `\n\n${FOOTER}` : '');

// First array of records found in a response.
function listOf(res, depth = 0) {
  if (Array.isArray(res)) return res;
  if (!res || typeof res !== 'object' || depth > 2) return null;
  // Prefer the list whose records carry the most plain fields (e.g. standings over groups).
  const flat = list => Object.values(list[0] || {}).filter(v => v !== null && typeof v !== 'object').length;
  const direct = Object.values(res)
    .filter(v => Array.isArray(v) && v.length && typeof v[0] === 'object')
    .sort((x, y) => flat(y) - flat(x))[0];
  if (direct) return direct;
  for (const v of Object.values(res)) {
    const hit = listOf(v, depth + 1);
    if (hit && hit.length) return hit;
  }
  return null;
}

function render(title, res, limit = 8) {
  const list = listOf(res);
  if (list && list.length) {
    return card(title, list.slice(0, limit).map((item, i) => {
      const link = item && typeof item === 'object' && (item.url || item.link || item.permalink_url);
      return [`┃ *${i + 1}.*`, ...lines(item), typeof link === 'string' ? `┃ 🔗 ${link}` : null].filter(Boolean).join('\n');
    }).join('\n┃\n'));
  }
  const body = lines(res).join('\n');
  if (!body) throw new Error('Kuch nahi mila');
  return card(title, body);
}

module.exports = { FOOTER, card, render, listOf };
