// plugins/tools/amrender.js
// Setup **
// npm install https://am.zervida.my.id/downloads/am-render.tgz --allow-remote=root
// ----- Cek pack 
// npx am-render setup
// npx am-render doctor

// Khusus Untuk pengguna terminal, termux, vps, dll

// Creator: PutraMods Officiall 
// Channel https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/
// ini lebih ringan soalnya ga pake puppter

import fs from 'fs'
import os from 'os'
import path from 'path'
import { createAM } from 'am-render'

const SESSION_TIMEOUT = 600000

global.amRenderSessions = global.amRenderSessions || new Map()

function getSenderKey(m) {
  const chat = m.chat || ''
  const sender = m.sender || m.key?.participant || m.key?.remoteJid || ''
  return `${chat}_${sender}`
}

function cleanTitle(str) {
  if (!str) return 'Preset 5Mb'
  return String(str)
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&[a-zA-Z]+;/g, '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim() || 'Preset 5Mb'
}

function clearAmSession(key, sender) {
  const sessionByKey = global.amRenderSessions.get(key)
  if (sessionByKey?.timeout) clearTimeout(sessionByKey.timeout)
  global.amRenderSessions.delete(key)

  if (sender && sender !== key) {
    const sessionBySender = global.amRenderSessions.get(sender)
    if (sessionBySender?.timeout) clearTimeout(sessionBySender.timeout)
    global.amRenderSessions.delete(sender)
  }
}

function resetSessionTimeout(key, sender) {
  const session = global.amRenderSessions.get(key) || (sender ? global.amRenderSessions.get(sender) : null)
  if (!session) return
  if (session.timeout) clearTimeout(session.timeout)
  session.timeout = setTimeout(() => {
    clearAmSession(key, sender)
  }, SESSION_TIMEOUT)
}

function parseResolution(rawText) {
  const match = String(rawText || '').match(/\b(270|320|360|480|540|720)p?\b/i)
  const num = match ? parseInt(match[1], 10) : 320

  if (num === 270) return { display: '270p', targetHeight: 270 }
  if (num === 320) return { display: '320p', targetHeight: 320 }
  if (num === 360) return { display: '360p', targetHeight: 360 }
  if (num === 480 || num === 540) return { display: `${num}p`, targetHeight: 480 }
  if (num === 720) return { display: '720p', targetHeight: 720 }
  return { display: '320p', targetHeight: 320 }
}

function getSafeHeight(targetHeight, stateWidth = 1080, stateHeight = 1920) {
  let h = Math.max(2, Math.round(targetHeight / 2) * 2)
  const ratio = (stateWidth || 1080) / (stateHeight || 1920)
  if (Math.round(h * ratio) % 2 === 0) return h
  for (let d = 2; d <= 64; d += 2) {
    if (Math.round((h + d) * ratio) % 2 === 0) return h + d
    if (Math.round((h - d) * ratio) % 2 === 0) return h - d
  }
  return h
}

function groupMediaSlots(slots) {
  const groups = []
  for (const slot of slots) {
    const rawName = (slot.name || slot.id || '').trim()
    let group = groups.find((g) => g.name.toLowerCase() === rawName.toLowerCase())
    if (!group) {
      group = {
        index: groups.length + 1,
        name: rawName,
        slots: []
      }
      groups.push(group)
    }
    group.slots.push(slot)
  }
  return groups
}

function isImageBuffer(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 512) return false
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
  const isWebp = buffer.toString('utf8', 8, 12) === 'WEBP'
  const isGif = buffer.toString('utf8', 0, 3) === 'GIF'
  return isJpeg || isPng || isWebp || isGif
}

function getBufferMime(buffer) {
  if (buffer && buffer.length >= 12) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'image/png'
    if (buffer.toString('utf8', 8, 12) === 'WEBP') return 'image/webp'
    if (buffer.toString('utf8', 0, 3) === 'GIF') return 'image/gif'
  }
  return 'image/jpeg'
}

async function extractMediaBuffer(m, sock) {
  if (m.quoted?.isMedia && typeof m.quoted.download === 'function') {
    const raw = await m.quoted.download()
    return raw ? Buffer.from(raw) : null
  }
  if (m.isMedia) {
    if (typeof m.download === 'function') {
      const raw = await m.download()
      return raw ? Buffer.from(raw) : null
    }
    const raw = await sock.message.downloadBytes(m.raw)
    return raw ? Buffer.from(raw) : null
  }
  return null
}

async function uploadToTmpFile(buffer, filename = 'amvideo.video') {
  try {
    const formData = new FormData()
    formData.append('file', new Blob([buffer]), filename)
    const res = await fetch('https://tmpfile.link/api/upload', {
      method: 'POST',
      body: formData,
      signal: AbortSignal.timeout(30000)
    })
    if (!res.ok) return null
    const data = await res.json()
    return data?.downloadLink || null
  } catch {
    return null
  }
}

async function inspectPreset(presetUrl, projectIndex) {
  const am = createAM()
  try {
    await am.loadPreset(presetUrl)
    await am.waitReady(60000)

    if (projectIndex && projectIndex > 1) {
      const availableProjects = am.getAvailableProjects() || []
      if (availableProjects.length >= projectIndex) {
        const targetProj = availableProjects[projectIndex - 1]
        if (targetProj && !targetProj.selected) {
          await am.selectProject(targetProj.name)
          await am.waitReady(60000)
        }
      }
    }

    const state = am.getState() || {}
    const projects = am.getAvailableProjects() || []
    const slots = am.getMediaSlots() || []

    return { ok: true, state, slots, projects }
  } finally {
    await am.close().catch(() => {})
  }
}

async function renderPresetVideo({ presetUrl, projectIndex, targetHeight, media }) {
  const am = createAM()
  const outputPath = path.join(os.tmpdir(), `amrender_${Date.now()}_${Math.random().toString(36).slice(2)}.mp4`)
  try {
    await am.loadPreset(presetUrl)
    await am.waitReady(60000)

    if (projectIndex && projectIndex > 1) {
      const availableProjects = am.getAvailableProjects() || []
      if (availableProjects.length >= projectIndex) {
        const targetProj = availableProjects[projectIndex - 1]
        if (targetProj && !targetProj.selected) {
          await am.selectProject(targetProj.name)
          await am.waitReady(60000)
        }
      }
    }

    if (Array.isArray(media) && media.lengthn > 0) {
      for (const item of media) {
        if (!item?.slotId || !item?.data) continue
        await am.applyMedia(item.slotId, item.data)
      }
    }

    const state = am.getState() || {}
    const safeHeight = getSafeHeight(targetHeight, state.width, state.height)

    const renderRes = await am.renderVideo({
      outputFile: outputPath,
      height: safeHeight,
      fps: 30,
      overwrite: true
    })

    const videoBuffer = await fs.promises.readFile(outputPath)
    return {
      success: true,
      videoBuffer,
      durationSec: renderRes.durationSec || (state.durationMs ? state.durationMs / 1000 : 0),
      width: renderRes.width,
      height: renderRes.height
    }
  } finally {
    await am.close().catch(() => {})
    await fs.promises.unlink(outputPath).catch(() => {})
  }
}

export default {
  command: 'amrender',
  alias: ['renderam', 'amzervida', 'am5mb'],
  category: 'generator',
  description: 'merender preset alight motion 5mb secara native.',
  usage: '.amrender <link alight 5mb> [nomor project] [resolusi]',
  typing: true,

  async execute(m, { sock, args }) {
    const key = getSenderKey(m)
    const text = (m.text || m.caption || '').trim()
    const rawArgs = args.join(' ').trim()
    const activeSession =
      global.amRenderSessions.get(key) || (m.sender ? global.amRenderSessions.get(m.sender) : null)

    // BATALKAN SESI JIKA DIMINTA USER
    if (/^(batal|cancel)$/i.test(rawArgs) || /^(batal|cancel)$/i.test(text)) {
      if (!activeSession) {
        return m.reply(
          '```\n' +
          '`Sesi Render Alight Motion`\n' +
          '• Status : tidak ada sesi yang sedang berjalan\n' +
          '```'
        )
      }
      clearAmSession(key, m.sender)
      return m.reply(
        '```\n' +
        '`Sesi Render Alight Motion`\n' +
        '• Status : berhasil dibatalkan\n' +
        '```\n' +
        'seluruh antrean gambar render telah dibersihkan.'
      )
    }

    // CEK APAKAH ADA GAMBAR YANG MASUK UNTUK SESI AKTIF
    const hasMedia = m.isMedia || m.quoted?.isMedia
    if (activeSession && hasMedia) {
      resetSessionTimeout(key, m.sender)
      let buffer = null
      try {
        buffer = await extractMediaBuffer(m, sock)
      } catch (err) {
        return m.reply(
          '```\n' +
          '`Gagal Mengunduh Gambar`\n' +
          `• Kendala : ${String(err?.message || 'tidak dapat mengekstrak media gambar.').toLowerCase()}\n` +
          '```'
        )
      }

      if (!buffer || !isImageBuffer(buffer)) {
        return m.reply(
          '```\n' +
          '`Gambar Tidak Valid`\n' +
          '• Kendala : file gambar yang dikirim rusak atau kosong\n' +
          '```'
        )
      }

      const currentGroup = activeSession.groups[activeSession.currentStep]
      currentGroup.imageBuffer = buffer
      activeSession.currentStep++

      // JIKA MASIH ADA GAMBAR YANG DIBUTUHKAN
      if (activeSession.currentStep < activeSession.groups.length) {
        const nextGroup = activeSession.groups[activeSession.currentStep]
        const progressLines = [
          '```',
          '`Sesi Render Alight Motion`',
          `• Gambar Masuk : gambar ${currentGroup.index} tersimpan`,
          `• Selanjutnya  : gambar ${nextGroup.index} dari ${activeSession.groups.length}`,
          `• Target       : ${nextGroup.name}`,
          `• Total Slot   : ${nextGroup.slots.length} layer`,
          '```',
          '',
          `kirim gambar ${nextGroup.index} (kirim foto langsung atau balas pesan ini dengan foto).`,
          'ketik `batal` untuk membatalkan sesi.'
        ]
        return m.reply(progressLines.join('\n'))
      }

      // SEMUA GAMBAR LENGKAP: EKSEKUSI RENDERING SECARA NATIVE
      const displayRes = activeSession.displayRes || '320p'
      const targetHeight = activeSession.targetHeight || 320

      await m.reply(
        '```\n' +
        '`Render Alight Motion`\n' +
        `• Status   : merender video (${displayRes})\n` +
        '• Engine   : native gles (gpu)\n' +
        '```\n' +
        'seluruh gambar sudah lengkap. proses rendering video sedang diproses secara lokal, mohon tunggu sebentar...'
      )

      try {
        const mediaPayload = []
        for (const grp of activeSession.groups) {
          const mime = getBufferMime(grp.imageBuffer)
          const base64Data = `data:${mime};base64,${grp.imageBuffer.toString('base64')}`
          for (const slot of grp.slots) {
            mediaPayload.push({ slotId: slot.id, data: base64Data })
          }
        }

        const renderResult = await renderPresetVideo({
          presetUrl: activeSession.presetUrl,
          projectIndex: activeSession.projectIndex,
          targetHeight,
          media: mediaPayload
        })

        if (!renderResult?.videoBuffer) {
          throw new Error('hasil render kosong atau tidak ada data video.')
        }

        const convertedBuffer = renderResult.videoBuffer
        const durationSec = Math.round(renderResult.durationSec || 0)

        const downloadUrl = await uploadToTmpFile(convertedBuffer, 'amvideo.video')

        const captionLines = [
          '```',
          '`Video Alight Motion`',
          `• Preset   : ${activeSession.presetTitle || 'Preset 5Mb'}`,
          `• Durasi   : ${durationSec} detik`,
          `• Resolusi : ${displayRes}`,
          '```'
        ]
        if (downloadUrl) {
          captionLines.push('', `• Tautan   : ${downloadUrl}`)
        }
        const caption = captionLines.join('\n')

        try {
          await sock.message.send(
            m.chat,
            {
              type: 'video',
              media: convertedBuffer,
              mimetype: 'video/mp4',
              caption
            },
            { quote: m.raw }
          )
        } catch (sendErr) {
          if (downloadUrl) {
            await m.reply(
              `${caption}\n\n` +
              'video gagal dikirim langsung ke obrolan karena pembatasan ukuran media. silakan unduh video melalui tautan di atas atau gunakan perintah .get <tautan>.'
            )
          } else {
            throw sendErr
          }
        }

        clearAmSession(key, m.sender)
        return
      } catch (renderErr) {
        clearAmSession(key, m.sender)
        const errMsg = renderErr?.message || 'kesalahan saat proses rendering lokal.'
        return m.reply(
          '```\n' +
          '`Gagal Merender Video`\n' +
          `• Kendala : ${String(errMsg).toLowerCase()}\n` +
          '```'
        )
      }
    }

    // CEK APAKAH USER MENGETIK LINK ALIGHT MOTION
    const urlMatch = rawArgs.match(/https?:\/\/[^\s]+/i)
    if (!urlMatch) {
      if (activeSession) {
        const waitingGroup = activeSession.groups[activeSession.currentStep]
        return m.reply(
          '```\n' +
          '`Sesi Render Masih Aktif`\n' +
          `• Status     : menunggu gambar ${waitingGroup.index} dari ${activeSession.groups.length}\n` +
          `• Target     : ${waitingGroup.name}\n` +
          `• Total Slot : ${waitingGroup.slots.length} layer\n` +
          '```\n' +
          `kirim gambar ${waitingGroup.index} (kirim foto langsung atau balas pesan ini dengan foto).\n` +
          'ketik `batal` untuk membatalkan sesi.'
        )
      }

      return m.reply(
        '```\n' +
        '`Panduan Render Alight Motion`\n' +
        '• Perintah : .amrender <link alight 5mb> [nomor project] [resolusi]\n' +
        '• Batalkan : .amrender batal\n' +
        '• Contoh   : .amrender https://alight.link/xxxx 1 320p\n' +
        '```\n' +
        'keterangan:\n' +
        'fitur ini merender preset alight motion 5mb secara native di mesin lokal tanpa browser puppeteer.\n' +
        'pilihan resolusi: 270p, 320p, 360p, 480p, 720p (default 320p agar hemat memori).\n' +
        'bot akan memandu pengiriman gambar satu per satu sesuai slot di preset.'
      )
    }

    const presetUrl = urlMatch[0]
    const extraArgs = rawArgs.replace(presetUrl, '').trim()

    // DETEKSI RESOLUSI DARI ARGS
    const resConfig = parseResolution(extraArgs)
    const displayRes = resConfig.display
    const targetHeight = resConfig.targetHeight

    // DETEKSI NOMOR PROJECT DARI ARGS
    const cleanExtra = extraArgs.replace(/\b(270|320|360|480|540|720)p?\b/i, '').trim()
    const projMatch = cleanExtra.match(/\b\d+\b/)
    const requestedProjectIndex = projMatch ? parseInt(projMatch[0], 10) : null

    // BERSIHKAN SESI SEBELUMNYA JIKA ADA
    clearAmSession(key, m.sender)

    await m.reply(
      '```\n' +
      '`Memuat Preset Alight Motion`\n' +
      `• Status : menganalisis preset (${displayRes})\n` +
      '• Engine : native gles\n' +
      '```\n' +
      'sedang mengunduh dan menganalisis struktur preset secara native, mohon tunggu sebentar...'
    )

    try {
      const inspectRes = await inspectPreset(presetUrl, requestedProjectIndex)

      if (!inspectRes?.ok) {
        return m.reply(
          '```\n' +
          '`Gagal Memuat Preset`\n' +
          `• Kendala : ${String(inspectRes?.error || 'preset tidak dapat diurai atau format tidak didukung.').toLowerCase()}\n` +
          '```'
        )
      }

      const allSlots = inspectRes.slots || []
      const replaceableSlots = allSlots.filter((s) => s.isReplaceable !== false)
      const imageSlots = replaceableSlots.filter((s) => s.type === 'image' || /\.(jpe?g|png|webp)$/i.test(s.name))
      const targetSlots = imageSlots.length > 0 ? imageSlots : replaceableSlots

      const projects = inspectRes.projects || []
      const totalProjects = projects.length
      const activeProj = projects.find((p) => p.selected) || projects[0]
      const currentProjIndex = projects.findIndex((p) => p.selected) + 1 || 1
      const presetTitle = cleanTitle(activeProj?.title || inspectRes.state?.title)

      // JIKA TIDAK ADA SLOT GAMBAR YANG PERLU DIGANTI
      if (targetSlots.length === 0) {
        await m.reply(
          '```\n' +
          '`Render Alight Motion`\n' +
          `• Status : merender preset langsung (${displayRes})\n` +
          '• Engine : native gles (gpu)\n' +
          '```\n' +
          'preset ini tidak memerlukan input gambar. sedang memproses video secara lokal...'
        )

        const directRender = await renderPresetVideo({
          presetUrl,
          projectIndex: requestedProjectIndex,
          targetHeight,
          media: []
        })

        if (!directRender?.videoBuffer) {
          throw new Error('gagal mengekspor video dari preset.')
        }

        const convertedBuffer = directRender.videoBuffer
        const durationSec = Math.round(directRender.durationSec || 0)

        const downloadUrl = await uploadToTmpFile(convertedBuffer, 'amvideo.video')

        const captionLines = [
          '```',
          '`Video Alight Motion`',
          `• Preset   : ${presetTitle}`,
          `• Durasi   : ${durationSec} detik`,
          `• Resolusi : ${displayRes}`,
          '```'
        ]
        if (downloadUrl) {
          captionLines.push('', `• Tautan   : ${downloadUrl}`)
        }
        const caption = captionLines.join('\n')

        try {
          return await sock.message.send(
            m.chat,
            {
              type: 'video',
              media: convertedBuffer,
              mimetype: 'video/mp4',
              caption
            },
            { quote: m.raw }
          )
        } catch (sendErr) {
          if (downloadUrl) {
            return await m.reply(
              `${caption}\n\n` +
              'video gagal dikirim langsung ke obrolan karena pembatasan ukuran media. silakan unduh video melalui tautan di atas atau gunakan perintah .get <tautan>.'
            )
          }
          throw sendErr
        }
      }

      // KELOMPOKKAN SLOT MEDIA BERDASARKAN NAMA YANG SAMA
      const slotGroups = groupMediaSlots(targetSlots)

      // SIMPAN SESI AKTIF
      global.amRenderSessions.set(key, {
        sender: m.sender,
        chat: m.chat,
        presetUrl,
        projectIndex: requestedProjectIndex,
        presetTitle,
        displayRes,
        targetHeight,
        groups: slotGroups,
        currentStep: 0,
        timeout: setTimeout(() => clearAmSession(key, m.sender), SESSION_TIMEOUT)
      })

      const firstGroup = slotGroups[0]
      const promptLines = [
        '```',
        '`Sesi Render Alight Motion`',
        `• Preset      : ${presetTitle}`,
        ...(totalProjects > 1
          ? [`• Project     : ${presetTitle} (${currentProjIndex} dari ${totalProjects})`]
          : []),
        `• Resolusi    : ${displayRes}`,
        `• Total Butuh : ${slotGroups.length} gambar`,
        `• Target      : ${firstGroup.name}`,
        `• Total Slot  : ${firstGroup.slots.length} layer`,
        '• Status      : menunggu gambar 1',
        '```',
        '',
        'silakan kirim gambar 1 (kirim foto langsung atau balas pesan ini dengan foto).',
        ...(totalProjects > 1
          ? [
              `tersedia ${totalProjects} project dalam paket ini (gunakan \`.amrender <link> <nomor>\` untuk memilih project lain).`
            ]
          : []),
        'ketik `batal` untuk membatalkan sesi.'
      ]

      return m.reply(promptLines.join('\n'))
    } catch (err) {
      clearAmSession(key, m.sender)
      const errMsg = err?.message || 'kesalahan internal saat memuat preset secara native.'
      return m.reply(
        '```\n' +
        '`Gagal Memulai Sesi`\n' +
        `• Kendala : ${String(errMsg).toLowerCase()}\n` +
        '```'
      )
    }
  }
}
