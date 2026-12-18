// plugins/convert/audiosticker2.js
/*
# Audiosticker untuk gambar, dan support audio sampai 1 menit ( khusus gambar )
 *
 * Created by PutraMods Officiall 😹 
 * Contribute : JooTzyh
 * Support by Vyn Group
 * Channel : https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
*/

import { prepareWAMessageMedia, downloadContentFromMessage } from "@whiskeysockets/baileys";
import { spawn } from "node:child_process";
import { writeFile, readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import sharp from "sharp";

const pendingAudio = new Map();

function runFFmpeg(args) {
  return new Promise((resolve, reject) => {
    const ff = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    ff.stderr.on("data", (c) => {
      stderr += c.toString();
      if (stderr.length > 12000) stderr = stderr.slice(-12000);
    });
    ff.on("error", reject);
    ff.on("close", (code) => {
      if (code !== 0) reject(new Error(`FFmpeg gagal (${code}): ${stderr.slice(-1500)}`));
      else resolve();
    });
  });
}

async function convertToVN(buffer) {
  const id = randomBytes(8).toString("hex");
  const input = join(tmpdir(), `${id}.input`);
  const output = join(tmpdir(), `${id}.ogg`);

  try {
    await writeFile(input, buffer);

    await runFFmpeg([
      "-y",
      "-i", input,
      "-map", "0:a:0",
      "-vn",
      "-c:a", "libopus",
      "-application", "voip",
      "-frame_duration", "20",
      "-ac", "1",
      "-ar", "48000",
      "-b:a", "32k",
      "-vbr", "on",
      "-compression_level", "10",
      "-f", "ogg",
      output,
    ]);

    const result = await readFile(output);
    if (!result.length) throw new Error("Hasil konversi audio kosong.");
    if (result.subarray(0, 4).toString() !== "OggS")
      throw new Error("Format output bukan OGG yang valid.");
    return result;
  } finally {
    await unlink(input).catch(() => {});
    await unlink(output).catch(() => {});
  }
}

async function toStickerWebp(buf, isAlreadyWebp) {
  if (isAlreadyWebp) return buf;
  return sharp(buf)
    .resize(512, 512, { fit: "cover" })
    .webp({ quality: 80 })
    .toBuffer();
}

function detectMedia(q) {
  const mime =
    q?.mime ||
    q?.mimetype ||
    q?.message?.audioMessage?.mimetype ||
    q?.message?.videoMessage?.mimetype ||
    q?.message?.imageMessage?.mimetype ||
    q?.message?.stickerMessage?.mimetype ||
    q?.message?.documentMessage?.mimetype ||
    "";

  return {
    mime,
    isAudio: /audio/i.test(mime) || !!q?.message?.audioMessage,
    isVideo: /video/i.test(mime) || !!q?.message?.videoMessage,
    isImage: /image/i.test(mime) || !!q?.message?.imageMessage,
    isSticker: /sticker|webp/i.test(mime) || !!q?.message?.stickerMessage,
  };
}

async function downloadQuoted(q) {
  if (typeof q?.download === "function") {
    const buf = await q.download();
    if (buf?.length) return buf;
  }
  const msg =
    q?.message?.audioMessage ||
    q?.message?.videoMessage ||
    q?.message?.imageMessage ||
    q?.message?.stickerMessage ||
    q?.message?.documentMessage;
  if (!msg) throw new Error("Media tidak dapat diunduh.");
  const type =
    q?.message?.audioMessage ? "audio" :
    q?.message?.videoMessage ? "video" :
    q?.message?.imageMessage ? "image" :
    q?.message?.stickerMessage ? "sticker" :
    "document";
  const stream = await downloadContentFromMessage(msg, type);
  let buf = Buffer.from([]);
  for await (const chunk of stream) buf = Buffer.concat([buf, chunk]);
  return buf;
}

async function sendAudioSticker(sock, chat, audioBuf, audioMime, stickerBuf) {
  const uploadOpts = { upload: sock.waUploadToServer, logger: sock.logger };
  const isOgg = audioMime.includes("ogg") || audioMime.includes("opus");

  const [audioMedia, stickerMedia] = await Promise.all([
    prepareWAMessageMedia({ audio: audioBuf, mimetype: audioMime, ptt: isOgg }, uploadOpts),
    prepareWAMessageMedia({ sticker: stickerBuf }, uploadOpts),
  ]);

  const stickerMsg = stickerMedia;
  const StickerCtor = stickerMsg.constructor;
  const origStickerEncode = StickerCtor.StickerMessage.encode;
  const origFutureEncode = StickerCtor.FutureProofMessage.encode;

  const patches = [
    [StickerCtor, "audioStickerMessage", 1074, StickerCtor.FutureProofMessage],
    [StickerCtor.StickerMessage, "audioMessage", 210, StickerCtor.AudioMessage],
  ];

  try {
    for (const [ctor, field, tag, type] of patches) {
      const orig = ctor.encode;
      ctor.encode = function (obj, writer) {
        return obj[field]
          ? type.encode(obj[field], orig(obj, writer).uint32(tag).fork()).ldelim()
          : orig(obj, writer);
      };
    }

    if (!stickerMsg.stickerMessage)
      throw new Error("Gagal menyiapkan media stiker dari library.");

    stickerMsg.stickerMessage.audioMessage = audioMedia.audioMessage;

    await sock.relayMessage(
      chat,
      {
        __proto__: stickerMsg,
        audioStickerMessage: { message: stickerMsg },
        messageContextInfo: { messageSecret: randomBytes(32) },
      },
      {}
    );
  } finally {
    StickerCtor.StickerMessage.encode = origStickerEncode;
    StickerCtor.FutureProofMessage.encode = origFutureEncode;
  }
}

async function run(m, sock, { quoted } = {}) {
  try {
    const q = quoted || m.quoted;
    if (!q) {
      return m.reply(
        "✗ Format salah!\n\n" +
        "*Step 1:* Reply Voice Note / Audio / *Video* dengan `.asticker`\n" +
        "*Step 2:* Reply Stiker / Gambar dengan `.asticker`"
      );
    }

    const { isAudio, isVideo, isImage, isSticker } = detectMedia(q);

    if (isAudio) {
      await sock.sendMessage(m.chat, { react: { text: "🎵", key: m.key } }).catch(() => {});

      const buf = await downloadQuoted(q);
      if (!buf?.length) throw new Error("Gagal mengunduh audio");

      const ogg = await convertToVN(buf);
      if (ogg.length > 16 * 1024 * 1024)
        return m.reply("❌ Audio terlalu besar (max 16MB).");

      pendingAudio.set(m.sender, { buffer: ogg, mimetype: "audio/ogg; codecs=opus" });

      return m.reply(
        "✅ *Audio berhasil disimpan!*\n\n" +
        "Sekarang (Step 2), reply **Stiker** atau **Gambar** yang mau dijadikan background dengan perintah `.asticker` lagi."
      );
    }

    if (isVideo) {
      await sock.sendMessage(m.chat, { react: { text: "🎬", key: m.key } }).catch(() => {});

      const buf = await downloadQuoted(q);
      if (!buf?.length) throw new Error("Gagal mengunduh video");

      const ogg = await convertToVN(buf);
      if (ogg.length > 16 * 1024 * 1024)
        return m.reply("❌ Audio dari video terlalu besar (max 16MB). Coba video lebih pendek.");

      pendingAudio.set(m.sender, { buffer: ogg, mimetype: "audio/ogg; codecs=opus" });

      return m.reply(
        "✅ *Audio dari video berhasil diekstrak & disimpan!*\n\n" +
        "Sekarang (Step 2), reply **Stiker** atau **Gambar** yang mau dijadikan background dengan perintah `.asticker` lagi."
      );
    }

    if (isImage || isSticker) {
      if (!pendingAudio.has(m.sender)) {
        return m.reply(
          "❌ Kamu belum menyimpan audio!\n\n" +
          "*Step 1:* Reply Voice Note / Audio / Video dengan `.asticker` dulu."
        );
      }

      await sock.sendMessage(m.chat, { react: { text: "⏳", key: m.key } }).catch(() => {});

      const stored = pendingAudio.get(m.sender);
      const imgBuf = await downloadQuoted(q);
      if (!imgBuf?.length) throw new Error("Gagal mengunduh gambar/stiker");

      const stickerBuf = await toStickerWebp(imgBuf, isSticker);

      await sendAudioSticker(
        sock, m.chat,
        stored.buffer, stored.mimetype,
        stickerBuf
      );

      pendingAudio.delete(m.sender);
      await sock.sendMessage(m.chat, { react: { text: "✅", key: m.key } }).catch(() => {});
      return;
    }

    return m.reply(
      "✗ Media tidak dikenali.\n" +
      "Reply Voice Note/Audio/**Video** (Step 1) atau Gambar/Stiker (Step 2)."
    );
  } catch (e) {
    console.error("[AUDIOSTICKER ERROR]", e);
    await sock.sendMessage(m.chat, { react: { text: "❌", key: m.key } }).catch(() => {});
    return m.reply(`✗ Gagal: ${e.message}`);
  }
}

export default {
  run,
  cmd: "audiosticker2",
  alias: ["asticker2"],
  use: "Reply audio/vn/video, lalu reply gambar/stiker",
  type: "convert",
  premium: true,
  location: "plugins/convert/audiosticker2.js",
};
