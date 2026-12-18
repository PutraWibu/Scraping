// plugins/owner/swhd.js
/*
 * Nama Plugins: swhd
 * Desk Plugins: meningkatkan resolusi video untuk status
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
Note: klo eror fix sendiri
 */


import { join } from "node:path";
import { promises as fs } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

global.swhdProcessing ??= {};

async function convertMedia(buffer, isVideo) {
    const id = randomUUID();
    const input = join(tmpdir(), `swhd_${id}_input`);
    const output = join(
        tmpdir(),
        `swhd_${id}_output.${isVideo ? "mp4" : "jpg"}`
    );

    try {
        await fs.writeFile(input, buffer);

        const args = [
            "-y",
            "-i", input,
            "-vf",
            "scale='min(1920,iw*2)':'min(1920,ih*2)':force_original_aspect_ratio=decrease:force_divisible_by=2"
        ];

        if (isVideo) {
            args.push(
                "-c:v", "libx264",
                "-preset", "veryfast",
                "-crf", "18",
                "-b:v", "4M",
                "-maxrate", "6M",
                "-bufsize", "8M",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-b:a", "128k",
                "-movflags", "+faststart",
                "-threads", "2"
            );
        } else {
            args.push(
                "-frames:v", "1",
                "-q:v", "2"
            );
        }

        args.push(output);

        await new Promise((resolve, reject) => {
            const ffmpeg = spawn("ffmpeg", args);

            let errorLog = "";

            ffmpeg.stderr.on("data", data => {
                errorLog += data.toString();
            });

            ffmpeg.on("error", reject);

            ffmpeg.on("close", code => {
                if (code === 0) return resolve();

                reject(
                    new Error(
                        `FFmpeg gagal (${code}): ${errorLog.slice(-500)}`
                    )
                );
            });
        });

        return await fs.readFile(output);

    } finally {
        await Promise.all(
            [input, output].map(file =>
                fs.unlink(file).catch(() => {})
            )
        );
    }
}

export default {
    run: async (m, client, { quoted }) => {
        const sender = m.sender;

        if (global.swhdProcessing[sender]) {
            return m.reply(
                "✦ Masih ada proses SWH D yang sedang berjalan."
            );
        }

        if (!quoted || !/^(image|video)\//i.test(quoted.mime || "")) {
            return m.reply(
                `✗ Reply foto atau video dengan caption *${m.cmd}*`
            );
        }

        const isVideo = /^video\//i.test(quoted.mime);

        global.swhdProcessing[sender] = true;

        try {
            await m.reply(
                "✦ Memproses media menjadi kualitas HD...\n" +
                "Mohon tunggu hingga proses selesai."
            );

            const buffer = await quoted.download();

            if (!buffer?.length) {
                throw new Error("Media gagal diunduh.");
            }

            const converted = await convertMedia(buffer, isVideo);

            const caption =
                m.args?.join(" ") ||
                quoted.caption ||
                "";

            const content = isVideo
                ? {
                    video: converted,
                    caption,
                    mimetype: "video/mp4"
                }
                : {
                    image: converted,
                    caption,
                    mimetype: "image/jpeg"
                };

            await client.sendMessage(
                "status@broadcast",
                content,
                {
                    broadcast: true
                }
            );

            await m.reply(
                "✓ Berhasil!\n\n" +
                `✦ Jenis media: ${isVideo ? "Video" : "Foto"}\n` +
                "✦ Kualitas: HD\n" +
                "✦ Tujuan: WhatsApp Status\n" +
                "✦ Status berhasil dipublikasikan."
            );

        } catch (error) {
            console.error("[SWH D ERROR]", error);

            await m.reply(
                "✗ Gagal memproses atau mengirim status.\n\n" +
                `Error: ${error.message}`
            );

        } finally {
            delete global.swhdProcessing[sender];
        }
    },

    cmd: "swhd",
    alias: ["statushd", "hdstatus"],
    use: "reply foto/video",
    type: "owner",
    premium: true,
    location: "plugins/owner/swhd.js"
};
