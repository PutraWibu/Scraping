// plugins/convert/audiosticker.js
/*
 * Nama Plugins: audiosticker
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 *
 * Update: Support ALBUM media.
 * Reply album (banyak video/gambar sekaligus) dengan .asticker -> bot otomatis
 * membuat audio sticker sebanyak isi album dan mengirimnya satu per satu.
 * Tambahkan opsi `-one` kalau cuma mau memproses 1 media yang di-reply saja.
 */

import * as baileys from "@whiskeysockets/baileys";
import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import webpmux from "node-webpmux";

const { prepareWAMessageMedia } = baileys;
const { Image: WebpImage } = webpmux;

/* ───────────────────────── State ───────────────────────── */

// audio step 1 (per sender) untuk mode gambar + audio
const savedAudio = new Map();

// cache album: parentId -> { chat, items: [rawMsg...], ts }
const albums = new Map();
const childToParent = new Map();
const hookedConns = new WeakSet();
const ALBUM_TTL = 6 * 60 * 60 * 1000; // 6 jam
const ALBUM_MAX = 200;
const SEND_DELAY = 1000; // jeda antar sticker (ms)

/* ───────────────────────── Helpers ───────────────────────── */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tmp = (prefix, ext) =>
  path.join(
    os.tmpdir(),
    `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`
  );

function sh(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, stdout, stderr) => {
      err ? reject(new Error(stderr || err.message)) : resolve(stdout);
    });
  });
}

function rm(...files) {
  for (const f of files) {
    try {
      if (f && fs.existsSync(f)) fs.unlinkSync(f);
    } catch {}
  }
}

async function setExif(webp, packname, author) {
  try {
    if (!packname && !author) return webp;
    const img = new WebpImage();
    await img.load(webp);
    const meta = {
      "sticker-pack-id": "com.lulli.audiosticker." + Date.now(),
      "sticker-pack-name": packname || "",
      "sticker-pack-publisher": author || "",
      emojis: ["🎵"],
    };
    const head = Buffer.from([
      73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
    ]);
    const json = Buffer.from(JSON.stringify(meta), "utf-8");
    const exif = Buffer.concat([head, json]);
    exif.writeUIntLE(json.length, 14, 4);
    img.exif = exif;
    return await img.save(null);
  } catch {
    return webp;
  }
}

/* ───────────────────────── Konversi media ───────────────────────── */

// Ambil audio (opus) dari video, maks 30 detik
async function extractAudio(videoBuffer) {
  const input = tmp("ast_audio_in", "mp4");
  const output = tmp("ast_audio_out", "ogg");
  try {
    fs.writeFileSync(input, videoBuffer);
    await sh(
      `ffmpeg -y -i "${input}" -t 30 -vn -c:a libopus -b:a 48k "${output}"`
    );
    return fs.readFileSync(output);
  } finally {
    rm(input, output);
  }
}

// Video -> WebP animasi (turun kualitas bertahap sampai <= 500KB)
async function videoToWebp(buffer, mode = "square") {
  const input = tmp("ast_in", "mp4");
  fs.writeFileSync(input, buffer);
  const tiers = [
    { size: 512, fps: 10, quality: 50 },
    { size: 512, fps: 8, quality: 40 },
    { size: 448, fps: 8, quality: 35 },
    { size: 384, fps: 7, quality: 30 },
    { size: 320, fps: 6, quality: 25 },
  ];
  try {
    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const out = tmp(`ast_out_${i}`, "webp");
      const vf =
        mode === "full"
          ? `scale=${t.size}:${t.size}:force_original_aspect_ratio=decrease,pad=${t.size}:${t.size}:(ow-iw)/2:(oh-ih)/2:color=black@0,fps=${t.fps}`
          : `scale=${t.size}:${t.size}:force_original_aspect_ratio=increase,crop=${t.size}:${t.size},fps=${t.fps}`;
      try {
        await sh(
          `ffmpeg -y -i "${input}" -t 30 -vf "${vf}" -an -c:v libwebp -lossless 0 -q:v ${t.quality} -compression_level 6 -pix_fmt yuva420p -loop 0 -vsync 0 "${out}"`
        );
        if (!fs.existsSync(out)) throw new Error("Output WebP tidak ditemukan.");
        const data = fs.readFileSync(out);
        rm(out);
        if (data.length <= 512e3 || i === tiers.length - 1) return data;
      } catch (err) {
        rm(out);
        if (i === tiers.length - 1) throw err;
      }
    }
  } finally {
    rm(input);
  }
  throw new Error("Gagal menghasilkan WebP animasi.");
}

// Gambar -> WebP 512x512 (+ badge opsional)
async function imageToWebp(buffer, mode, ai, prem, packname, author) {
  let img = sharp(buffer);
  if (mode === "full") {
    img = img.resize(512, 512, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
  } else if (mode === "circle") {
    const mask = Buffer.from(
      '<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><circle cx="256" cy="256" r="256" fill="white"/></svg>'
    );
    img = img
      .resize(512, 512, { fit: "cover" })
      .composite([{ input: mask, blend: "dest-in" }]);
  } else {
    img = img.resize(512, 512, { fit: "cover" });
  }

  const overlays = [];
  if (ai) {
    overlays.push({
      input: Buffer.from(
        '<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><rect x="430" y="16" width="66" height="36" rx="8" fill="#ff3b30"/><text x="463" y="42" font-size="22" fill="white" font-family="sans-serif" text-anchor="middle" font-weight="bold">AI</text></svg>'
      ),
    });
  }
  if (prem) {
    overlays.push({
      input: Buffer.from(
        '<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="16" width="118" height="36" rx="8" fill="#ffd700"/><text x="75" y="42" font-size="18" fill="black" font-family="sans-serif" text-anchor="middle" font-weight="bold">PREMIUM</text></svg>'
      ),
    });
  }
  if (overlays.length) img = img.composite(overlays);

  const webp = await img.ensureAlpha().webp({ quality: 80 }).toBuffer();
  return await setExif(webp, packname, author);
}

/* ───────────────────────── Kirim Audio Sticker ───────────────────────── */

async function sendAudioSticker(m, conn, audio, mimetype, sticker, isAvatar) {
  const up = { upload: conn.waUploadToServer, logger: conn.logger };
  const ptt = mimetype.includes("ogg") || mimetype.includes("opus");

  const [aud, stk] = await Promise.all([
    prepareWAMessageMedia({ audio, mimetype, ptt }, up),
    prepareWAMessageMedia({ sticker }, up),
  ]);
  if (isAvatar && stk.stickerMessage) stk.stickerMessage.isAvatar = true;

  const msg = stk;
  const Msg = msg.constructor;

  // simpan encode asli SEMUA class yang dipatch supaya bisa dipulihkan
  const original = {
    msg: Msg.encode,
    sticker: Msg.StickerMessage.encode,
    future: Msg.FutureProofMessage.encode,
  };

  const patches = [
    [Msg, "audioStickerMessage", 1074, Msg.FutureProofMessage],
    [Msg.StickerMessage, "audioMessage", 210, Msg.AudioMessage],
  ];

  try {
    for (const [cls, field, tag, inner] of patches) {
      const origEncode = cls.encode;
      cls.encode = function (e, w) {
        return e[field]
          ? inner.encode(e[field], origEncode(e, w).uint32(tag).fork()).ldelim()
          : origEncode(e, w);
      };
    }
    if (!msg.stickerMessage) throw new Error("Gagal menyiapkan media stiker.");
    msg.stickerMessage.audioMessage = aud.audioMessage;

    await conn.relayMessage(
      m.chat,
      {
        __proto__: msg,
        audioStickerMessage: { message: msg },
        messageContextInfo: { messageSecret: randomBytes(32) },
      },
      {}
    );
  } finally {
    Msg.encode = original.msg;
    Msg.StickerMessage.encode = original.sticker;
    Msg.FutureProofMessage.encode = original.future;
  }
}

/* ───────────────────────── Album: cache & deteksi ───────────────────────── */

function unwrap(msg) {
  try {
    return baileys.normalizeMessageContent?.(msg?.message) || msg?.message || {};
  } catch {
    return msg?.message || {};
  }
}

// ambil parent album id kalau pesan ini bagian dari album
function albumParentId(msg) {
  const c = unwrap(msg);
  const info = msg?.message?.messageContextInfo || c.messageContextInfo;
  const assoc = info?.messageAssociation;
  if (!assoc?.parentMessageKey?.id) return null;
  const t = assoc.associationType;
  if (t === 1 || t === "MEDIA_ALBUM") return assoc.parentMessageKey.id;
  return null;
}

function ensureAlbum(id, chat) {
  let entry = albums.get(id);
  if (!entry) {
    entry = { chat, items: [], ts: Date.now() };
    albums.set(id, entry);
  }
  return entry;
}

function pruneAlbums() {
  const now = Date.now();
  for (const [id, a] of albums) {
    if (now - a.ts > ALBUM_TTL) {
      for (const it of a.items) childToParent.delete(it.key?.id);
      albums.delete(id);
    }
  }
  while (albums.size > ALBUM_MAX) {
    const oldest = albums.keys().next().value;
    const a = albums.get(oldest);
    for (const it of a?.items || []) childToParent.delete(it.key?.id);
    albums.delete(oldest);
  }
}

function recordMessage(msg) {
  const id = msg?.key?.id;
  if (!id || !msg.message) return;
  const c = unwrap(msg);

  if (c.albumMessage) {
    ensureAlbum(id, msg.key.remoteJid);
    return;
  }
  if (!c.imageMessage && !c.videoMessage) return;

  const parent = albumParentId(msg);
  if (!parent) return;
  const entry = ensureAlbum(parent, msg.key.remoteJid);
  if (entry.items.some((x) => x.key?.id === id)) return;
  entry.items.push(msg);
  childToParent.set(id, parent);
  pruneAlbums();
}

// pasang listener sekali per koneksi
function hookAlbum(conn) {
  if (!conn?.ev || hookedConns.has(conn)) return;
  hookedConns.add(conn);
  conn.ev.on("messages.upsert", ({ messages }) => {
    for (const msg of messages || []) {
      try {
        recordMessage(msg);
      } catch {}
    }
  });
}

// fallback: scan store bawaan (kalau bot pakai makeInMemoryStore)
function scanStore(conn, chat, targetId) {
  try {
    const arr = conn.store?.messages?.[chat]?.array;
    if (!Array.isArray(arr)) return null;
    const target = arr.find((x) => x.key?.id === targetId);
    if (!target) return null;
    const parent = unwrap(target).albumMessage ? targetId : albumParentId(target);
    if (!parent) return null;
    for (const msg of arr) {
      if (msg.key?.id === parent || albumParentId(msg) === parent) recordMessage(msg);
    }
    return albums.get(parent) || null;
  } catch {
    return null;
  }
}

function findAlbum(m, conn, quoted) {
  const ids = [
    quoted?.key?.id,
    quoted?.id,
    quoted?.stanzaId,
    m?.msg?.contextInfo?.stanzaId,
    m?.message?.extendedTextMessage?.contextInfo?.stanzaId,
  ].filter(Boolean);

  for (const id of ids) {
    const pid = albums.has(id) ? id : childToParent.get(id);
    if (pid && albums.get(pid)?.items.length) return albums.get(pid);
  }
  for (const id of ids) {
    const found = scanStore(conn, m.chat, id);
    if (found?.items.length) return found;
  }
  return null;
}

const tsOf = (msg) => Number(msg.messageTimestamp?.low ?? msg.messageTimestamp ?? 0);

/* ───────────────────────── Album: proses ───────────────────────── */

async function runAlbum(m, conn, album, opt) {
  const { mode, isAvatar, ai, prem, packname, author } = opt;
  const items = [...album.items].sort((a, b) => tsOf(a) - tsOf(b));
  const stored = savedAudio.get(m.sender);

  await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => {});
  await m.reply(
    `📦 *Album terdeteksi: ${items.length} media*\nSticker akan dikirim satu per satu, mohon tunggu...`
  );

  let ok = 0;
  let fail = 0;
  let skippedImg = 0;
  let usedImages = false;

  for (let i = 0; i < items.length; i++) {
    const msg = items[i];
    const c = unwrap(msg);
    const isVideo = !!c.videoMessage;

    try {
      if (!isVideo && !stored) {
        skippedImg++;
        continue;
      }

      const buf = await baileys.downloadMediaMessage(
        { ...msg, message: c },
        "buffer",
        {},
        { logger: conn.logger, reuploadRequest: conn.updateMediaMessage }
      );

      if (isVideo) {
        const audio = await extractAudio(buf);
        const webp = await setExif(await videoToWebp(buf, mode), packname, author);
        await sendAudioSticker(m, conn, audio, "audio/ogg; codecs=opus", webp, isAvatar);
      } else {
        const webp = await imageToWebp(buf, mode, ai, prem, packname, author);
        await sendAudioSticker(m, conn, stored.buffer, stored.mimetype, webp, isAvatar);
        usedImages = true;
      }
      ok++;
    } catch (err) {
      fail++;
      console.error(`[AUDIOSTICKER ALBUM] item ${i + 1}/${items.length}:`, err);
    }

    if (i < items.length - 1) await sleep(SEND_DELAY);
  }

  if (usedImages) savedAudio.delete(m.sender);

  await conn
    .sendMessage(m.chat, { react: { text: ok ? "✅" : "❌", key: m.key } })
    .catch(() => {});

  let summary = `✅ *Album selesai!*\n• Berhasil: ${ok}/${items.length}`;
  if (fail) summary += `\n• Gagal: ${fail}`;
  if (skippedImg)
    summary += `\n• ${skippedImg} gambar dilewati (belum ada audio. Reply Voice Note/Audio dengan \`.asticker\` dulu)`;
  return m.reply(summary);
}

// pasang listener sedini mungkin (saat plugin di-load) kalau conn global tersedia
try {
  const g = globalThis.conn || globalThis.sock || globalThis.client;
  if (g?.ev) hookAlbum(g);
} catch {}

/* ───────────────────────── Plugin ───────────────────────── */

export default {
  run: async (m, conn, { quoted, packname, author } = {}) => {
    try {
      hookAlbum(conn);

      const q = quoted || m.quoted;
      if (!q)
        return m.reply(
          "✗ Reply Voice Note / Audio / Video / Gambar dengan `.asticker`"
        );

      const mime = q.mime || q.mimetype || "";
      const isAudio =
        /audio/i.test(mime) ||
        q.message?.audioMessage ||
        q.message?.documentMessage?.mimetype?.includes("audio");
      const isVideo = /video/i.test(mime) || q.message?.videoMessage;
      const isImage =
        /image|sticker|webp/i.test(mime) ||
        q.message?.stickerMessage ||
        q.message?.imageMessage;

      const text = m.text || "";
      const isAvatar = text.includes("-avatar");
      const ai = text.includes("-ai");
      const prem = text.includes("-prem");
      const forceOne = text.includes("-one");
      let mode = "square";
      if (text.includes("-full")) mode = "full";
      else if (text.includes("-circle")) mode = "circle";

      /* ── ALBUM: reply ke album -> proses semua ── */
      const isAlbumParent =
        !!q.message?.albumMessage ||
        !!unwrap(q).albumMessage ||
        /album/i.test(q.mtype || q.type || "");

      if (!forceOne && !isAudio) {
        const album = findAlbum(m, conn, q);
        if (album && (album.items.length > 1 || isAlbumParent)) {
          return await runAlbum(m, conn, album, {
            mode,
            isAvatar,
            ai,
            prem,
            packname,
            author,
          });
        }
        if (isAlbumParent) {
          return m.reply(
            "✗ Album ini belum tercatat oleh bot (kemungkinan dikirim sebelum bot/plugin aktif atau bot baru restart).\n\nKirim ulang albumnya, lalu reply dengan `.astc` lagi."
          );
        }
      }

      /* ── VIDEO tunggal ── */
      if (isVideo) {
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => {});
        const buf = await q.download();
        let audio;
        let webp;
        try {
          audio = await extractAudio(buf);
          webp = await setExif(await videoToWebp(buf, mode), packname, author);
        } catch (err) {
          return m.reply(`✗ ${err.message}`);
        }
        await sendAudioSticker(m, conn, audio, "audio/ogg; codecs=opus", webp, isAvatar);
        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
        return m.reply("✅ *Audio Sticker Video Berhasil!*");
      }

      /* ── AUDIO: simpan dulu (step 1) ── */
      if (isAudio) {
        await conn.sendMessage(m.chat, { react: { text: "🎵", key: m.key } }).catch(() => {});
        const buffer = await q.download();
        const mimetype = q.message?.audioMessage?.mimetype || q.mimetype || "audio/mp4";
        savedAudio.set(m.sender, { buffer, mimetype });
        return m.reply(
          "✅ *Audio berhasil disimpan!*\n\nSekarang (Step 2), reply **Stiker** atau **Gambar** dengan perintah `.asticker` lagi."
        );
      }

      /* ── GAMBAR / STIKER tunggal (step 2) ── */
      if (isImage) {
        if (!savedAudio.has(m.sender))
          return m.reply(
            "❌ Kamu belum menyimpan audio!\n\n*Step 1:* Reply Voice Note / File Audio dengan `.asticker` dulu."
          );
        await conn.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => {});
        const stored = savedAudio.get(m.sender);
        const buf = await q.download();

        const webp =
          /webp/i.test(mime) && mode === "square" && !ai && !prem
            ? await setExif(buf, packname, author)
            : await imageToWebp(buf, mode, ai, prem, packname, author);

        await sendAudioSticker(m, conn, stored.buffer, stored.mimetype, webp, isAvatar);
        savedAudio.delete(m.sender);
        await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
        return;
      }

      return m.reply("✗ Media tidak dikenali.");
    } catch (err) {
      console.error("[AUDIOSTICKER ERROR]", err);
      await conn.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
      await m.reply(`✗ Gagal: ${err.message}`);
    }
  },

  cmd: "audiosticker",
  alias: ["asticker", "astc"],
  use: "Reply video/audio/album. Opsi: -full, -circle, -avatar, -ai, -prem, -one",
  type: "convert",
  premium: true,
  location: "plugins/convert/audiosticker.js",
};
