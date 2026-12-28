// AI provider chain: Groq (free key) -> Gemini (free key) -> Pollinations (no key)
// Keys sirf environment variables se aati hain, code mein kabhi hardcode nahi karni.
// Render > Environment mein set karein: GROQ_API_KEY ya GEMINI_API_KEY (optional)
const axios = require('axios');
const { qapi } = require('./qapi');

const SYSTEM = 'You are BOSS-MD, a helpful WhatsApp assistant. Reply in the same language as the user (Roman Urdu if they write Roman Urdu). Keep answers clear and not too long.';

async function viaGroq(q) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;
  const { data } = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
    model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
    messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }],
    temperature: 0.7,
  }, { headers: { Authorization: `Bearer ${key}` }, timeout: 60000 });
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

async function viaGemini(q) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const { data } = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    { systemInstruction: { parts: [{ text: SYSTEM }] }, contents: [{ parts: [{ text: q }] }] },
    { headers: { 'x-goog-api-key': key }, timeout: 60000 });
  return data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('').trim() || null;
}

async function viaPollinations(q) {
  // No-key fallback. Free tier: per-IP rate limit (lagbhag 45s gap, 100/day)
  const { data } = await axios.get(
    `https://text.pollinations.ai/${encodeURIComponent(q)}?system=${encodeURIComponent(SYSTEM)}`,
    { timeout: 90000, responseType: 'text' });
  const text = typeof data === 'string' ? data.trim() : '';
  return text || null;
}

const textOf = r => typeof r === 'string' ? r.trim()
  : textOf2(r.response ?? r.answer ?? r.text ?? r.reply ?? r.message ?? r.content ?? r.output);
const textOf2 = v => typeof v === 'string' ? v.trim() : null;

async function viaQadeer(q) {
  try {
    const answer = textOf(await qapi('/ai/pollinationschat', { q }, { timeout: 40000 }));
    if (answer) return answer;
  } catch (_) {}
  try {
    const answer = textOf(await qapi('/ai/gpt', { prompt: q, system: SYSTEM }, { timeout: 25000 }));
    if (answer) return answer;
  } catch (_) {}
  return textOf(await qapi('/ai/gemini', { q }, { timeout: 25000 }));
}

async function viaDavid(q) {
  const { data } = await axios.post('https://apis.davidcyriltech.my.id/ai/deepseek-v3', { text: q, systemPrompt: SYSTEM }, { timeout: 40000 });
  return data?.success === false ? null : typeof data?.result === 'string' ? data.result.trim() : textOf(data?.result || {});
}

async function askAI(q) {
  const errors = [];
  for (const provider of [viaGroq, viaGemini, viaDavid, viaQadeer, viaPollinations]) {
    try {
      const answer = await provider(q);
      if (answer) return answer;
    } catch (e) {
      errors.push(`${provider.name}: ${e.response?.status || e.message}`);
    }
  }
  console.error('AI providers failed:', errors.join(' | '));
  return null;
}

module.exports = { askAI, textOf };
