const { cmd } = require('../command')
const axios = require('axios')
const yts = require('yt-search')
const { spawn } = require('child_process')
const { videoSources, isUrl } = require('../lib/qapi')
const fs = require('fs')
const path = require('path')
const { pipeline } = require('stream/promises')
const ffmpeg = require('fluent-ffmpeg')
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path

ffmpeg.setFfmpegPath(ffmpegPath)

// WhatsApp needs H.264/yuv420p. If the file already is, skip the slow re-encode.
const probe = file => new Promise(resolve => {
    let log = ''
    const p = spawn(ffmpegPath, ['-hide_banner', '-i', file])
    p.stderr.on('data', d => { log += d })
    p.on('error', () => resolve({}))
    p.on('close', () => resolve({ video: /Video: \w+/.test(log), ready: /Video: h264[^\n]*yuv420p[(,]/.test(log) && (!/Audio:/.test(log) || /Audio: aac/.test(log)) }))
})

cmd({
    pattern: "video",
    alias: ["playvideo", "vid"],
    desc: "Download YouTube video",
    category: "download",
    react: "🎬",
    filename: __filename
}, async (conn, mek, m, { from, reply, text }) => {
    const files = []
    try {
        if (!text) {
            return reply("❌ *Video name likho*\nExample:\n.video phir chala")
        }

        // 🔍 Search video
        const search = await yts(text)
        if (!search.videos || !search.videos.length) {
            return reply("❌ *No video found*")
        }

        // 20 minute se lambi file WhatsApp par nahi jati
        const vid = search.videos.find(v => v.seconds > 0 && v.seconds <= 1200) || search.videos[0]

        // 🎨 STYLE MESSAGE (same as screenshot)
        const caption = `
>*╔ஜ۩▒█ boss X ᴍᴅ █▒۩ஜ╗*
  ────────────────────
  🎬 *VIDEO FOUND*

  📌 *Title:* ${vid.title}
  ⏱️ *Duration:* ${vid.timestamp}

  ⏳ *Processing video...*
 ────────────────────
> *© ᴘᴏᴡᴇʀᴇᴅ ʙʏ 🄱🄾🅂🅂-🄼🄳*
`

        await conn.sendMessage(from, {
            image: { url: vid.thumbnail },
            caption
        }, { quoted: mek })

        // 📂 temp
        const tempDir = path.join(__dirname, '../temp')
        fs.mkdirSync(tempDir, { recursive: true })
        const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
        const rawPath = path.join(tempDir, `raw_${id}.mp4`), finalPath = path.join(tempDir, `final_${id}.mp4`)
        files.push(rawPath, finalPath)

        // ⬇ Servers bari bari: woh pehli file jo waqai video ho
        let ready = null
        const errors = []
        for (const source of videoSources(vid.url)) {
            try {
                const link = await source()
                if (!isUrl(link)) throw new Error('no link')
                const res = await axios({ url: link, responseType: 'stream', timeout: 120000, maxContentLength: 200 * 1024 * 1024 })
                await pipeline(res.data, fs.createWriteStream(rawPath))
                const info = await probe(rawPath)
                if (!info.video) throw new Error('not a video')
                ready = info.ready
                break
            } catch (e) { errors.push(e.response?.status || e.message) }
        }
        if (ready === null) {
            console.error('[video] all servers failed:', errors.join(' | '))
            return reply('❌ *All video servers are down right now.* Please try again in a few minutes.')
        }

        // 🛠️ FFMPEG FIX (BLACK SCREEN SOLUTION)
        await new Promise((resolve, reject) => {
            const job = ffmpeg(rawPath).outputOptions(['-map 0:v:0', '-map 0:a:0?', '-movflags +faststart'])
            if (ready) {
                job.outputOptions(['-c copy'])
            } else {
                job.outputOptions([
                    '-preset veryfast',
                    '-pix_fmt yuv420p',
                    '-vf scale=trunc(iw/2)*2:trunc(ih/2)*2',
                    '-profile:v baseline',
                    '-level 3.1'
                ]).videoCodec('libx264').audioCodec('aac').audioBitrate('128k').videoBitrate('900k')
            }
            job.format('mp4').on('end', resolve).on('error', reject).save(finalPath)
        })

        // 📤 Send video
        await conn.sendMessage(from, {
            video: fs.readFileSync(finalPath),
            mimetype: "video/mp4",
            caption: `🎬 *${vid.title}*\n\n> *© ᴘᴏᴡᴇʀᴇᴅ ʙʏ 🄱🄾🅂🅂-🄼🄳*`
        }, { quoted: mek })

    } catch (err) {
        console.error(err)
        reply("❌ *Video processing error*")
    } finally {
        for (const f of files) fs.unlink(f, () => {}) // 🧹 cleanup
    }
})