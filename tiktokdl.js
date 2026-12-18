/*
* Created By PutraTzyy 😹
* Tiktok downloader
*/


import axios from "axios";
import * as cheerio from "cheerio";
import FormData from "form-data";

export default {
    run: async (t, a, { func: i }) => {
        let r, o, n, m;

        if (t.args.length >= 1) {
            r = t.args.join(" ");
        } else if (t.quoted && t.quoted.text) {
            r = t.quoted.text;
        }

        if (!r) {
            return t.reply(
                i.example(
                    t.cmd,
                    "https://vt.tiktok.com/ZSF4cWcA2/"
                )
            );
        }

        if (!r.includes("tiktok.com")) {
            return t.reply(
                "✗ Link tidak valid. Harus link TikTok."
            );
        }

        const links = [...new Set(
            (
                r.match(
                    /(https?:\/\/(?:www\.|(?!www))[^\s.]+\.[^\s]{2,}|www\.[^\s]+\.[^\s]{2,})/gi
                ) || []
            ).filter(url => {
                return url.match(
                    /^(?:https?:\/\/)?(?:www\.|vt\.|vm\.|t\.)?(?:tiktok\.com\/)(?:\S+)?$/
                );
            })
        )];

        if (links.length < 1) {
            return t.reply(
                "✗ Link TikTok tidak valid atau tidak ditemukan."
            );
        }

        a.sendReact(t.chat, "🕒", t.key);

        try {
            o = await (async function (url) {
                try {
                    const params = new URLSearchParams();

                    params.set("url", url);
                    params.set("hd", "1");

                    const response = await axios({
                        method: "POST",
                        url: "https://tikwm.com/api/",
                        headers: {
                            "Content-Type":
                                "application/x-www-form-urlencoded; charset=UTF-8",
                            Cookie: "current_language=en",
                            "User-Agent":
                                "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.0.0 Mobile Safari/537.36"
                        },
                        data: params
                    });

                    const data = response.data.data;

                    if (data) {
                        return {
                            title: data.title,
                            cover: data.cover,
                            origin_cover: data.origin_cover,
                            no_watermark: data.play,
                            watermark: data.wmplay,
                            music: data.music
                        };
                    }

                    throw new Error(
                        "✗ Gagal mengambil data video dari tikwm.com."
                    );
                } catch (error) {
                    console.error(
                        "✗ Error pada tiktok2 downloader:",
                        error.message
                    );

                    throw new Error(
                        "✗ Terjadi kesalahan: " + error.message
                    );
                }
            })(links[0]);

            if (!o) {
                return t.reply(
                    "✗ Gagal mengunduh video TikTok."
                );
            }

            if (!o.no_watermark) {
                return t.reply(
                    "✗ Link video tanpa watermark tidak ditemukan. Mungkin ini TikTok slide atau masalah lain."
                );
            }

            m = o.music && o.music.startsWith("https://");

            n =
                "✦ *TIKTOK DOWNLOADER*\n\n" +
                "- Judul: " + (o.title || "N/A") +
                (m ? "\n\nMengirim audio..." : "");

            const sent = await a.sendMessage(
                t.chat,
                {
                    video: {
                        url: o.no_watermark
                    },
                    caption: n,
                    fileName: `${o.title || "tiktok_video"}.mp4`,
                    mimetype: "video/mp4"
                },
                {
                    quoted: t,
                    ephemeralExpiration: t.expiration
                }
            );

            if (m) {
                await a.sendMessage(
                    t.chat,
                    {
                        audio: {
                            url: o.music
                        },
                        mimetype: "audio/mpeg",
                        ptt: false
                    },
                    {
                        quoted: sent,
                        ephemeralExpiration: t.expiration
                    }
                );
            }

        } catch (error) {
            let message = error.message;

            if (
                message.includes(
                    "ENOSPC: no space left on device"
                )
            ) {
                await t.reply(
                    "✗ Bot storage space is full, trying to send as document..."
                );

                if (o) {
                    try {
                        const sent = await a.sendMessage(
                            t.chat,
                            {
                                document: {
                                    url: o.no_watermark
                                },
                                caption: n,
                                fileName: `tiktok_${Date.now()}.mp4`,
                                mimetype: "video/mp4"
                            },
                            {
                                quoted: t,
                                ephemeralExpiration: t.expiration
                            }
                        );

                        if (m) {
                            await a.sendMessage(
                                t.chat,
                                {
                                    document: {
                                        url: o.music
                                    },
                                    fileName: `tiktok_${Date.now()}.mp3`,
                                    mimetype: "audio/mpeg"
                                },
                                {
                                    quoted: sent,
                                    ephemeralExpiration: t.expiration
                                }
                            );
                        }

                        return;
                    } catch (error) {
                        console.error(
                            "✗ Gagal mengirim sebagai dokumen juga:",
                            error.message
                        );

                        message =
                            "✗ Ruang penyimpanan bot penuh dan gagal mengirim sebagai dokumen: " +
                            error.message;
                    }
                } else {
                    message =
                        "✗ Ruang penyimpanan bot penuh, namun tidak ada link unduhan yang tersedia untuk dikirim sebagai dokumen.";
                }
            }

            await t.reply(message);
        }
    },

    cmd: "tiktok2",
    alias: "tt2",
    use: "link tiktok",
    type: "downloader",
    limit: 5,
    location: "plugins/downloader/tiktok.js"
};


