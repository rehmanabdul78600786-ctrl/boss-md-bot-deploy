// Kaun sa message naya hai?
// Server so kar jaage ya dobara jure to WhatsApp purane message phir deta hai. Pehle bot unhein naya command samajh kar khud jawab bhejne lagta tha.
const MAX_AGE = 90; // second
const seen = new Map();

const seconds = t => Number(t && typeof t === 'object' ? (t.low ?? t.toNumber?.() ?? t) : t) || 0;

/** Sirf naye message, aur har message aik hi dafa. */
function freshMessages({ messages = [], type } = {}, now = Date.now()) {
    return messages.filter(m => {
        if (!m?.message || !m.key?.id) return false;
        const at = seconds(m.messageTimestamp);
        // 'append' = purani list ka hissa. Apne phone se abhi likha hua bhi kabhi aise aata hai, is liye umar dekhte hain.
        if (at ? now / 1000 - at > MAX_AGE : type !== 'notify') return false;
        const id = `${m.key.remoteJid}|${m.key.id}`;
        if (seen.has(id)) return false;
        seen.set(id, now);
        if (seen.size > 2000) seen.delete(seen.keys().next().value);
        return true;
    });
}
module.exports = { freshMessages };
