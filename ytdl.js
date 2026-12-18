/**
 * Created By PutraMods 😜
 * Channel : https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 */

import crypto from "crypto";

const SECRET_HEX =
    "C5D58EF67A7584E4A29F6C35BBC4EB12";

const RANDOM_CDN =
    "https://media.savetube.vip/api/random-cdn";

const FALLBACK_CDN = [
    "cdn401.savetube.vip",
    "cdn406.savetube.vip",
];

const HEADERS = {
    "Content-Type": "application/json",
    Accept: "application/json, text/plain, */*",
    "User-Agent":
        "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36",
};

const proses = new Set();

const sleep = ms =>
    new Promise(resolve =>
        setTimeout(resolve, ms)
    );

function extractId(url) {
    const m = String(url).match(
        /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{11})/
    );

    if (!m) {
        throw new Error(
            "Link YouTube tidak valid."
        );
    }

    return m[1];
}

function decrypt(b64) {
    const buf = Buffer.from(
        b64,
        "base64"
    );

    const iv = buf.subarray(0, 16);
    const enc = buf.subarray(16);

    const decipher =
        crypto.createDecipheriv(
            "aes-128-cbc",
            Buffer.from(
                SECRET_HEX,
                "hex"
            ),
            iv
        );

    const out = Buffer.concat([
        decipher.update(enc),
        decipher.final(),
    ]);

    return JSON.parse(
        out.toString("utf8")
    );
}

async function request(
    url,
    {
        method = "GET",
        body,
        timeout = 30000,
    } = {}
) {
    const ctrl =
        new AbortController();

    const timer = setTimeout(
        () => ctrl.abort(),
        timeout
    );

    try {
        const res = await fetch(url, {
            method,
            headers: HEADERS,
            body: body
                ? JSON.stringify(body)
                : undefined,
            signal: ctrl.signal,
        });

        const text = await res.text();

        let json;

        try {
            json = JSON.parse(text);
        } catch {
            json = null;
        }

        if (!res.ok) {
            throw new Error(
                `HTTP ${res.status}`
            );
        }

        if (!json) {
            throw new Error(
                "Response bukan JSON."
            );
        }

        return json;
    } finally {
        clearTimeout(timer);
    }
}

async function retry(
    fn,
    times = 3,
    delay = 1500
) {
    let error;

    for (
        let i = 0;
        i < times;
        i++
    ) {
        try {
            return await fn(i);
        } catch (e) {
            error = e;

            if (
                i <
                times - 1
            ) {
                await sleep(delay);
            }
        }
    }

    throw error;
}

async function getCdn() {
    try {
        const result =
            await request(
                RANDOM_CDN,
                {
                    timeout: 10000,
                }
            );

        if (result?.cdn) {
            return result.cdn;
        }
    } catch {}

    return FALLBACK_CDN[
        Math.floor(
            Math.random() *
                FALLBACK_CDN.length
        )
    ];
}

function formatDuration(sec) {
    sec = Number(sec);

    if (!sec) return "-";

    const h = Math.floor(
        sec / 3600
    );

    const m = Math.floor(
        (sec % 3600) / 60
    );

    const s = sec % 60;

    return (
        h
            ? h +
              ":" +
              String(m).padStart(
                  2,
                  "0"
              )
            : m
    ) +
        ":" +
        String(s).padStart(
            2,
            "0"
        );
}

function pickQuality(
    available,
    wanted
) {
    const list = (
        available || []
    )
        .map(f =>
            Number(
                typeof f === "object"
                    ? f.quality
                    : f
            )
        )
        .filter(Boolean);

    if (!list.length) {
        return Number(wanted);
    }

    if (
        list.includes(
            Number(wanted)
        )
    ) {
        return Number(wanted);
    }

    return list.sort(
        (a, b) =>
            Math.abs(
                a - wanted
            ) -
            Math.abs(
                b - wanted
            )
    )[0];
}

async function getInfo(url) {
    const id =
        extractId(url);

    const cleanUrl =
        `https://youtu.be/${id}`;

    return retry(async () => {
        const cdn =
            await getCdn();

        const result =
            await request(
                `https://${cdn}/v2/info`,
                {
                    method: "POST",
                    body: {
                        url: cleanUrl,
                    },
                }
            );

        if (
            !result?.status ||
            !result?.data
        ) {
            throw new Error(
                "Gagal mengambil informasi YouTube."
            );
        }

        const info =
            decrypt(result.data);

        if (!info?.key) {
            throw new Error(
                "Key download tidak ditemukan."
            );
        }

        return {
            cdn,
            id,
            info,
        };
    });
}

async function requestDownload(
    cdn,
    key,
    type,
    quality
) {
    return retry(
        async () => {
            const result =
                await request(
                    `https://${cdn}/download`,
                    {
                        method: "POST",
                        body: {
                            downloadType:
                                type,
                            quality:
                                String(
                                    quality
                                ),
                            key,
                        },
                    }
                );

            if (
                !result?.status ||
                !result?.data
                    ?.downloadUrl
            ) {
                throw new Error(
                    "Gagal mendapatkan URL download."
                );
            }

            return result.data
                .downloadUrl;
        },
        3,
        2500
    );
}

async function savetube(
    url,
    format = "mp3"
) {
    format = String(
        format
    ).toLowerCase();

    if (
        !["mp3", "mp4"].includes(
            format
        )
    ) {
        throw new Error(
            "Format tidak valid."
        );
    }

    const {
        cdn,
        id,
        info,
    } = await getInfo(url);

    const isAudio =
        format === "mp3";

    const wanted =
        isAudio ? 128 : 720;

    const quality = isAudio
        ? wanted
        : pickQuality(
              info.video_formats,
              wanted
          ) || wanted;

    const downloadUrl =
        await requestDownload(
            cdn,
            info.key,
            isAudio
                ? "audio"
                : "video",
            quality
        );

    return {
        status: true,
        id,

        title:
            info.title ||
            "YouTube",

        duration:
            info.durationLabel ||
            formatDuration(
                info.duration
            ),

        thumbnail:
            info.thumbnail ||
            `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,

        uploader:
            info.uploader ||
            info.author ||
            info.channel ||
            info.owner ||
            "-",

        channel:
            info.channel ||
            info.uploader ||
            info.author ||
            "-",

        views:
            info.views ||
            info.viewCount ||
            "-",

        type: isAudio
            ? "audio"
            : "video",

        format,

        quality,

        downloadUrl,
    };
}

async function prosesDownload(
    e,
    a,
    q,
    format
) {
    const text =
        e.text?.trim() || "";

    const match =
        text.match(
            /https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[\w-]{11}[^\s]*/i
        );

    if (!match) {
        return e.reply(
            `❌ Link YouTube tidak ditemukan.\n\n` +
                `Contoh:\n` +
                `.${format} https://youtu.be/xxxxxxxxxxx`
        );
    }

    const url =
        match[0].replace(
            /[)>]+$/,
            ""
        );

    const key =
        `${format}-${e.sender}`;

    if (proses.has(key)) {
        return e.reply(
            "✦ Masih ada proses download yang berjalan."
        );
    }

    proses.add(key);

    await a.sendReact(
        e.chat,
        "🕒",
        e.key
    );

    try {
        const result =
            await savetube(
                url,
                format
            );

        const caption =
            `╭─〔 *YOUTUBE DOWNLOADER* 〕─╮\n` +
            `│\n` +
            `│ 🎬 *Judul:* ${result.title}\n` +
            `│ 👤 *Pembuat:* ${result.uploader}\n` +
            `│ 📺 *Channel:* ${result.channel}\n` +
            `│ ⏱️ *Durasi:* ${result.duration}\n` +
            `│ 👁️ *Views:* ${result.views}\n` +
            `│ 🎧 *Format:* ${result.format.toUpperCase()}\n` +
            `│ 📦 *Kualitas:* ${result.quality}${format === "mp3" ? " kbps" : "p"}\n` +
            `│\n` +
            `╰────────────────────────╯\n\n` +
            `⏳ *Mengirim hasil...*`;

        await a.sendMessage(
            e.chat,
            {
                image: {
                    url: result.thumbnail,
                },
                caption,
            },
            {
                quoted: q || e,
            }
        );

        if (
            result.format ===
            "mp3"
        ) {
            await a.sendMessage(
                e.chat,
                {
                    audio: {
                        url: result.downloadUrl,
                    },
                    mimetype:
                        "audio/mpeg",
                    fileName:
                        `${result.title}.mp3`,
                },
                {
                    quoted: q || e,
                }
            );
        } else {
            await a.sendMessage(
                e.chat,
                {
                    video: {
                        url: result.downloadUrl,
                    },
                    mimetype:
                        "video/mp4",
                    fileName:
                        `${result.title}.mp4`,
                    caption:
                        `🎬 *${result.title}*\n` +
                        `📦 *720p*`,
                },
                {
                    quoted: q || e,
                }
            );
        }

        await a.sendReact(
            e.chat,
            "✅",
            e.key
        );
    } catch (error) {
        await a.sendReact(
            e.chat,
            "❌",
            e.key
        );

        return e.reply(
            `❌ *Gagal Download YouTube*\n\n` +
                `${error?.message || error}`
        );
    } finally {
        proses.delete(key);
    }
}

export default {
    run: async (
        e,
        a,
        {
            quoted: q,
        } = {}
    ) => {
        const text =
            e.text?.trim() || "";

        if (!text) {
            return e.reply(
                `╭─〔 *YOUTUBE DOWNLOADER* 〕─╮\n` +
                    `│\n` +
                    `│ 🎵 *MP3*\n` +
                    `│ .ythmp3 <link>\n` +
                    `│\n` +
                    `│ 🎬 *MP4*\n` +
                    `│ .ythmp4 <link>\n` +
                    `│\n` +
                    `│ MP4 otomatis 720p.\n` +
                    `│ MP3 otomatis 128kbps.\n` +
                    `│\n` +
                    `╰────────────────────────╯`
            );
        }

        const command =
            String(
                e.command ||
                    e.cmd ||
                    ""
            ).toLowerCase();

        let format = "mp3";

        if (
            command ===
                "ythmp4" ||
            /^ythmp4\b/i.test(
                text
            )
        ) {
            format = "mp4";
        }

        if (
            command ===
                "ythmp3" ||
            /^ythmp3\b/i.test(
                text
            )
        ) {
            format = "mp3";
        }

        return prosesDownload(
            e,
            a,
            q,
            format
        );
    },

    cmd: "ythmp3",

    alias: [
        "ythmp4",
    ],
    use:
        "<link>",
    type:
        "downloader",
    restrict: true,
    limit: 3,
    location:
        "plugins/downloader/youtubeh.js",
};
