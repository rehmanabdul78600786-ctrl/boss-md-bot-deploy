const config = require('../config');

const linkPatterns = [
    /https?:\/\/(?:chat\.whatsapp\.com|wa\.me)\/\S+/gi,
    /^https?:\/\/(www\.)?whatsapp\.com\/channel\/([a-zA-Z0-9_-]+)$/,
    /wa\.me\/\S+/gi,
    /https?:\/\/(?:t\.me|telegram\.me)\/\S+/gi,
    /https?:\/\/(?:www\.)?youtube\.com\/\S+/gi,
    /https?:\/\/youtu\.be\/\S+/gi,
    /https?:\/\/(?:www\.)?facebook\.com\/\S+/gi,
    /https?:\/\/fb\.me\/\S+/gi,
    /https?:\/\/(?:www\.)?instagram\.com\/\S+/gi,
    /https?:\/\/(?:www\.)?twitter\.com\/\S+/gi,
    /https?:\/\/(?:www\.)?tiktok\.com\/\S+/gi,
    /https?:\/\/(?:www\.)?linkedin\.com\/\S+/gi,
    /https?:\/\/(?:www\.)?discord\.com\/\S+/gi,
];

// Called on every group message. Handles both "just delete the link" and
// "delete + kick the sender" modes via config, replacing the old plugin
// files (antilink-kick.js / delete-links.js) whose `cmd({ on: 'body' })`
// registration style isn't supported by this bot's command loader, so they
// were silently never running.
async function checkAntiLink(conn, m, { from, body, sender, isGroup, isAdmins, isBotAdmins }) {
    try {
        if (!isGroup || isAdmins || !isBotAdmins) return;
        if (!body) return;

        const kickEnabled = config.ANTI_LINK_KICK === 'true';
        const deleteEnabled = config.ANTI_LINK === 'true' || config.DELETE_LINKS === 'true' || kickEnabled;
        if (!deleteEnabled) return;

        const containsLink = linkPatterns.some(pattern => pattern.test(body));
        if (!containsLink) return;

        await conn.sendMessage(from, { delete: m.key });

        if (kickEnabled) {
            await conn.sendMessage(from, {
                text: `⚠️ Links are not allowed in this group.\n@${sender.split('@')[0]} has been removed. 🚫`,
                mentions: [sender]
            });
            await conn.groupParticipantsUpdate(from, [sender], "remove");
        } else {
            await conn.sendMessage(from, {
                text: `⚠️ @${sender.split('@')[0]}, links are not allowed in this group.`,
                mentions: [sender]
            });
        }
    } catch (error) {
        console.error("AntiLink error:", error.message);
    }
}

module.exports = { checkAntiLink };
