/**
 * Copyright (c) 2026 PutraMods Officiall
 * All Rights Reserved.
 *
 * Plugin      : HD Video Converter
 * Author      : PutraMods Officiall
 * Description: Mengonversi video menggunakan FFmpeg
 *               dengan codec H.264 (libx264), pengaturan
 *               CRF, bitrate, dan peningkatan resolusi.
 *
 * Command     : hdvideo
 * Alias       : hdvid
 * Usage       : hdvideo [crf] [bitrate]
 * Type        : AI
 * Premium     : Yes
 *
 * Channel : https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 *
 * License     : -
 */

import { join } from "node:path";
import { promises as fs } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

global.hdvidProcessing = global.hdvidProcessing || {};

export default {
    run: async (m, client, { quoted }) => {
        if (m.sender in global.hdvidProcessing) {
            return m.reply(
                "✦ Masih ada proses konversi video yang sedang berjalan, mohon tunggu hingga selesai."
            );
        }

        if (!quoted || !/video/i.test(quoted.mime)) {
            return m.reply(
                `✗ Mohon kirim/balas video dengan caption *${m.cmd}*`
            );
        }

        global.hdvidProcessing[m.sender] = true;

        m.reply("✦ Tunggu sebentar, proses ini memakan waktu cukup lama...");

        try {
            const buffer = await quoted.download();

            const height = quoted.height || 720;
            const width = quoted.width || 1280;

            const crf = m.args[0] || "23";
            const bitrate = m.args[1] || "4M";

            const converted = await convertVideo(buffer, [
                "-c:v", "libx264",
                "-crf", crf.toString(),
                "-b:v", bitrate,
                "-s", `${2 * width}x${2 * height}`,
                "-x264opts", "keyint=30:min-keyint=30",
                "-q:v", "60"
            ]);

            await client.sendMedia(m.chat, converted, m, {
                caption: "✓ Video berhasil dikonversi ke kualitas HD!",
                expiration: m.expiration,
                mimetype: "video/mp4",
                fileName: "hd_video.mp4"
            });

        } catch (error) {
            console.error("✗ Terjadi kesalahan pada HD Video:", error);

            await m.reply(
                "✗ Maaf terjadi kesalahan: " + error.message
            );

        } finally {
            delete global.hdvidProcessing[m.sender];
        }
    },

    cmd: "hdvideo",
    alias: "hdvid",
    use: "balas video [crf] [bitrate]",
    type: "ai",
    premium: true,
    location: "plugins/ai/hdvideo.js"
};

async function convertVideo(buffer, args = []) {
    let inputFile = null;
    let outputFile = null;

    try {
        inputFile = join(
            __dirname,
            "../../sampah",
            `${Date.now()}.mp4`
        );

        await fs.writeFile(inputFile, buffer);

        outputFile = inputFile.replace(
            ".mp4",
            "_converted.mp4"
        );

        return await new Promise((resolve, reject) => {
            const ffmpeg = spawn("ffmpeg", [
                "-y",
                "-i", inputFile,
                ...args,
                outputFile
            ]);

            ffmpeg.on("error", (error) => {
                console.error("✗ FFmpeg process error:", error);

                reject(
                    new Error("✗ FFmpeg error: " + error.message)
                );
            });

            ffmpeg.on("close", async (code) => {
                if (code !== 0) {
                    return reject(
                        new Error(
                            "✗ FFmpeg process exited with code " + code
                        )
                    );
                }

                try {
                    const result = await fs.readFile(outputFile);
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            });
        });

    } finally {
        for (const file of [inputFile, outputFile]) {
            if (!file) continue;

            try {
                await fs.unlink(file);
            } catch {}
        }
    }
}
