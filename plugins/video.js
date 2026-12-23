const { cmd } = require('../command')
const axios = require('axios')
const yts = require('yt-search')
const { spawn } = require('child_process')
const { ytVideo } = require('../lib/qapi')
const fs = require('fs')
const path = require('path')
const ffmpeg = require('fluent-ffmpeg')
const ffmpegPath = require('@ffmpeg-installer/ffmpeg').path

ffmpeg.setFfmpegPath(ffmpegPath)

// WhatsApp needs H.264/yuv420p. If the file already is, skip the slow re-encode.
const isWhatsAppReady = file => new Promise(resolve => {
    let log = ''
    const p = spawn(ffmpegPath, ['-hide_banner', '-i', file])
    p.stderr.on('data', d => { log += d })
    p.on('error', () => resolve(false))
    p.on('close', () => resolve(/Video: h264[^\n]*yuv420p[(,]/.test(log) && (!/Audio:/.test(log) || /Audio: aac/.test(log))))
})

cmd({
    pattern: "video",
    alias: ["playvideo", "vid"],
    desc: "Download YouTube video",
    category: "download",
    react: "🎬",
    filename: __filename
}, async (conn, mek, m, { from, reply, text }) => {
    try {
        if (!text) {
            return reply("❌ *Video name likho*\nExample:\n.video phir chala")
        }

        // 🔍 Search video
        const search = await yts(text)
        if (!search.videos || !search.videos.length) {
            return reply("❌ *No video found*")
        }

        const vid = search.videos[0]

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

        const videoUrl = await ytVideo(vid.url)

        // 📂 temp
        const tempDir = path.join(__dirname, '../temp')
        if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir)

        const rawPath = path.join(tempDir, `raw_${Date.now()}.mp4`)
        const finalPath = path.join(tempDir, `final_${Date.now()}.mp4`)

        // ⬇ Download video
        const stream = await axios({
            url: videoUrl,
            method: "GET",
            responseType: "stream",
            timeout: 120000
        })

        await new Promise((resolve, reject) => {
            const w = fs.createWriteStream(rawPath)
            stream.data.pipe(w)
            w.on('finish', resolve)
            w.on('error', reject)
        })

        // 🛠️ FFMPEG FIX (BLACK SCREEN SOLUTION)
        const ready = await isWhatsAppReady(rawPath)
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

        // 🧹 cleanup
        fs.unlinkSync(rawPath)
        fs.unlinkSync(finalPath)

    } catch (err) {
        console.error(err)
        reply("❌ *Video processing error*")
    }
})