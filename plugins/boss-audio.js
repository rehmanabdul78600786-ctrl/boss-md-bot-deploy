// Awaz ke effects: kisi audio ya video par reply karein. Sab bot ke andar ffmpeg se, koi API nahi.
const { execFile } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ffmpeg = require('@ffmpeg-installer/ffmpeg').path;
const { add, oops } = require('../lib/bossKit');
const R = 'aresample=44100,';
for (const [name, alias, desc, icon, af] of [
    ['bass', ['bassboost', 'heavybass'], 'Heavy bass', '🔊', 'bass=g=14:f=90,alimiter=limit=0.95'], ['nightcore', ['nc'], 'Fast and high, nightcore style', '🌙', `${R}asetrate=44100*1.25,aresample=44100`], ['slowed', ['slow', 'slowreverb'], 'Slowed with reverb', '🐌', `${R}asetrate=44100*0.85,aresample=44100,aecho=0.8:0.85:60|120:0.35|0.2`],
    ['faster', ['fast', 'speedup'], 'Speed up', '⚡', 'atempo=1.35'], ['reverse', ['rev', 'backwards'], 'Play backwards', '⏪', 'areverse'], ['robot', ['robotic'], 'Robot voice', '🤖', "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=9:overlap=0.75"],
    ['demon', ['monster'], 'Deep monster voice', '👹', `${R}asetrate=44100*0.68,aresample=44100,atempo=1.25,bass=g=6`], ['baby', ['babyvoice'], 'Baby voice', '👶', `${R}asetrate=44100*1.45,aresample=44100,atempo=0.8`], ['8d', ['8daudio'], 'Sound moving around your head', '🎧', 'apulsator=hz=0.125:amount=0.9'],
    ['echo', ['hall'], 'Echo in a big hall', '🏟️', 'aecho=0.8:0.9:500|900:0.35|0.2'], ['radio', ['oldradio'], 'Old radio sound', '📻', 'highpass=f=400,lowpass=f=3000,volume=1.6'], ['underwater', ['pani'], 'Under water sound', '🌊', 'lowpass=f=500,volume=1.8']
]) add(name, alias, 'audio', `${desc} (reply to an audio)`, icon, '', async ({ quoted, mark, send }) => {
    if (!['audio', 'video'].includes(quoted?.type)) throw oops(`${icon} Reply to an audio or video with this command.`);
    if ((quoted.data?.seconds || 0) > 600) throw oops(`${icon} Too long. Keep it under 10 minutes.`);
    const buf = await quoted.download(); if (!buf?.length) throw oops(`${icon} I could not download that audio. Send it again and retry.`);
    await mark('⏳');
    const base = path.join(os.tmpdir(), `au-${Date.now()}-${Math.random().toString(36).slice(2)}`), out = `${base}.mp3`;
    await fs.promises.writeFile(base, buf);
    try {
        await new Promise((ok, no) => execFile(ffmpeg, ['-y', '-v', 'error', '-i', base, '-vn', '-af', af, '-b:a', '128k', out], { timeout: 120000 }, (e, _, err) => (e ? no(new Error(String(err || e.message).slice(0, 150))) : ok())));
        await send({ audio: await fs.promises.readFile(out), mimetype: 'audio/mpeg', fileName: `boss-${name}.mp3` });
        await mark('✅');
    } finally { fs.unlink(base, () => {}); fs.unlink(out, () => {}); }
});
