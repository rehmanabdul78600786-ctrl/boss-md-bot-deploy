const { cmd } = require('../command');
const { askAI } = require('../lib/ai');

function aiCommand(pattern, alias, label) {
  cmd({
    pattern, alias,
    desc: `Chat with ${label}`,
    category: "ai",
    react: "🤖",
    filename: __filename
  }, async (conn, mek, m, { q, reply, react }) => {
    try {
      if (!q) return reply(`Please provide a message.\nExample: \`.${pattern} Hello\``);
      const answer = await askAI(q);
      if (!answer) {
        await react("❌");
        return reply("AI abhi jawab nahi de raha, thodi dair baad try karo.");
      }
      await reply(`🤖 *${label}:*\n\n${answer}`);
      await react("✅");
    } catch (e) {
      console.error(`Error in ${pattern} command:`, e.message);
      await react("❌");
      reply("AI se baat karne mein error aa gaya.");
    }
  });
}

aiCommand("ai", ["bot", "dj", "gpt", "gpt4", "bing", "gptmini", "gpt2", "meta"], "AI");
aiCommand("openai", ["chatgpt", "gpt3", "open-gpt"], "AI");
aiCommand("deepseek", ["deep", "seekai"], "AI");
aiCommand("gemini", ["gem"], "AI");
