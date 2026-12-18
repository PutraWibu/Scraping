// plugins/tools/fotolive.js
/*
 * Desk Plugins: mengubah video menjadi fotolive 
 * Creator: PutraMods Officiall
 * Base: Plugin ESM Bot WhatsApp
 * Support by Vyn Group
 * Klo share jgn hpus credit!
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/
 */

import {
  prepareWAMessageMedia,
  generateWAMessageFromContent
} from "@whiskeysockets/baileys";
import { promises as fs } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";

global.fotoliveProcessing = global.fotoliveProcessing || {};

export default {
  run: async (t, r, { quoted: l }) => {
    const sender = t.sender;

    if (global.fotoliveProcessing[sender]) return;

    if (!l || !/video/i.test(l.mime || l.mimetype || "")) {
      return t.reply(
        `✗ *FOTOLIVE*\n\nReply sebuah *video* dengan caption *${t.cmd}*\nBot akan otomatis membuat Live Photo.`
      );
    }

    global.fotoliveProcessing[sender] = true;

    try {
      const video = await l.download();
      const dir = join(process.cwd(), "sampah");

      await fs.mkdir(dir, { recursive: true });

      const timestamp = Date.now();
      const videoPath = join(dir, `fl_${timestamp}.mp4`);
      const imagePath = join(dir, `fl_${timestamp}.jpg`);

      await fs.writeFile(videoPath, video);

      await new Promise((resolve, reject) => {
        const args = [
          "-y",
          "-ss", "0.5",
          "-i", videoPath,
          "-frames:v", "1",
          "-q:v", "2",
          imagePath
        ];

        const ffmpeg = spawn("ffmpeg", args);
        let stderr = "";

        ffmpeg.stderr.on("data", chunk => {
          stderr += chunk.toString();
        });

        ffmpeg.on("error", reject);

        ffmpeg.on("close", code => {
          if (code === 0) {
            resolve();
          } else {
            reject(
              new Error(`ffmpeg exit ${code}: ${stderr.slice(-300)}`)
            );
          }
        });
      });

      const image = await fs.readFile(imagePath);

      const imageMedia = await prepareWAMessageMedia(
        { image },
        { upload: r.waUploadToServer }
      );

      const videoMedia = await prepareWAMessageMedia(
        { video },
        { upload: r.waUploadToServer }
      );

      const message = generateWAMessageFromContent(
        t.chat,
        {
          imageMessage: {
            ...imageMedia.imageMessage,
            contextInfo: {
              pairedMediaType: 5,
              statusSourceType: 0
            }
          }
        },
        { userJid: r.user.id }
      );

      await r.relayMessage(
        t.chat,
        message.message,
        { messageId: message.key.id }
      );

      await r.relayMessage(
        t.chat,
        {
          videoMessage: {
            ...videoMedia.videoMessage,
            contextInfo: {
              pairedMediaType: 6,
              statusSourceType: 0
            }
          },
          messageContextInfo: {
            messageAssociation: {
              associationType: 12,
              parentMessageKey: message.key
            }
          }
        },
        {}
      );

      await fs.unlink(videoPath).catch(() => {});
      await fs.unlink(imagePath).catch(() => {});

    } catch (error) {
      console.error("✗ FotoLive error:", error);

      await t.reply(`✗ Gagal: ${error.message}`);
    } finally {
      delete global.fotoliveProcessing[sender];
    }
  },

  cmd: "fotolive",
  alias: ["livephoto", "live"],
  use: "reply video",
  type: "tools",
  premium: false,
  location: "plugins/tools/fotolive.js"
};
