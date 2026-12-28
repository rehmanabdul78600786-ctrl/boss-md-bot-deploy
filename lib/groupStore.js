// Notes, todo, sikkay, AFK aur reminders. File: data/boss-store.json.
// Muft server ki disk naye deploy par saaf ho jati hai; tab yeh cheezein bhi nayi shuru hoti hain.
const fs = require('fs'), path = require('path');
const FILE = process.env.BOSS_STORE || path.join(__dirname, '..', 'data', 'boss-store.json');
let data = {}, timer = null;
try { data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (_) {}
const conns = new Map();
const of = n => (data[n] ||= {});
const get = (n, id) => of(n)[id] || {};
const list = (n, id) => (of(n)[id] ||= []);
function save() { clearTimeout(timer); timer = null; try { fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(data)); fs.renameSync(`${FILE}.tmp`, FILE); } catch (e) { console.error('[Store]', e.message); } }
function later() { timer ||= setTimeout(save, 3000); timer.unref?.(); }
function set(n, id, patch) {
    const all = of(n); all[id] = { ...(all[id] || {}), ...patch };
    for (const [k, v] of Object.entries(all[id])) if (v === null || v === undefined) delete all[id][k];
    later(); return all[id];
}
process.once('exit', () => timer && save());
module.exports = { get, set, list, later, save, conns };
