// plugins/downloader/tiktoksticker.js
/*
 * Nama Plugins: tiktoksticker
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 * Channel 2 :
https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 */

import "dotenv/config";
import t from "axios";
import e from "ffmpeg-static";
import i from "node:fs/promises";
import a from "node:os";
import r from "node:path";
import {
    randomBytes as n
} from "node:crypto";
import {
    execFile as o
} from "node:child_process";
import {
    promisify as s
} from "node:util";
const c = s(o),
    k = 20971520,
    l = process.env.TIKTOK_STICKER_API || "https://apiii-xrina.my.id/search/sticker-tiktok",
    u = new Set,
    m = ["Mozilla/5.0 (Linux; Android 13; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"],
    d = t => new Promise(e => setTimeout(e, t));

function h(t) {
    if (!t || t.length < 16) return null;
    const e = t.subarray(0, 12).toString("latin1");
    if (e.startsWith("RIFF") && "WEBP" === e.slice(8, 12)) return "webp";
    if (137 === t[0] && 80 === t[1] && 78 === t[2] && 71 === t[3]) return "png";
    if (255 === t[0] && 216 === t[1]) return "jpeg";
    if (71 === t[0] && 73 === t[1] && 70 === t[2]) return "gif";
    const i = t.subarray(0, 64).toString("utf8").trim().toLowerCase();
    return i.startsWith("{") || i.startsWith("[") || i.startsWith("<") ? "text" : null
}

function p(t) {
    return "RIFF" === t.subarray(0, 4).toString() && "WEBP" === t.subarray(8, 12).toString()
}

function f(t) {
    return p(t) && t.includes(Buffer.from("ANIM")) && t.includes(Buffer.from("ANMF"))
}
async function g(e, i = {}, a = 0) {
    try {
        const a = await t.get(e, {
            params: i,
            timeout: 6e4,
            validateStatus: t => t >= 200 && t < 500
        });
        if (200 !== a.status || !a.data) throw new Error(`API status ${a.status}.`);
        return a.data
    } catch (t) {
        if (a < 2) return await d(1e3 * (a + 1)), g(e, i, a + 1);
        throw t
    }
}
async function w(e, i = 0) {
    const a = m[i % m.length];
    try {
        const i = await t.get(e, {
            responseType: "arraybuffer",
            timeout: 3e4,
            maxContentLength: k,
            maxBodyLength: k,
            validateStatus: t => t >= 200 && t < 500,
            headers: {
                "User-Agent": a,
                Accept: "image/webp,image/apng,image/*,*/*;q=0.8",
                "Accept-Language": "en-US,en;q=0.9,id;q=0.8",
                Referer: "https://www.tiktok.com/",
                Origin: "https://www.tiktok.com"
            }
        });
        if (200 !== i.status) throw new Error(`HTTP ${i.status} dari CDN TikTok.`);
        const r = Buffer.from(i.data || []),
            n = h(r);
        if (!n || "text" === n) {
            const t = i.headers?.["content-type"] || "unknown";
            throw new Error(`CDN tidak mengembalikan gambar (content-type: ${t}, ${r.length} byte). Kemungkinan rate-limit.`)
        }
        if (r.length > k) throw new Error("File > 20 MB.");
        return {
            buffer: r,
            kind: n
        }
    } catch (t) {
        if (i < 5) {
            const t = Math.min(8e3, 700 * 2 ** i) + Math.floor(500 * Math.random());
            return await d(t), w(e, i + 1)
        }
        throw t
    }
}
let y = !1;
async function b(t) {
    await async function() {
        if (y) return;
        if (!e) throw new Error("ffmpeg-static tidak ditemukan.");
        const {
            stdout: t,
            stderr: i
        } = await c(e, ["-hide_banner", "-encoders"], {
            timeout: 15e3,
            maxBuffer: 15728640
        }), a = String(t || "") + String(i || "");
        if (!/\blibwebp_anim\b/i.test(a)) throw new Error("FFmpeg tidak punya libwebp_anim. Gunakan ffmpeg-static@5.3.0.");
        y = !0
    }();
    const o = h(t);
    if (!o || "text" === o) throw new Error(`Bukan gambar valid (${t.length} byte). CDN kemungkinan rate-limit / URL expired.`);
    const s = "webp" === o && f(t),
        k = "webp" === o ? "webp" : "jpeg" === o ? "jpg" : "png" === o ? "png" : "gif",
        l = r.join(a.tmpdir(), `tt-sticker-${n(8).toString("hex")}`);
    await i.mkdir(l, {
        recursive: !0
    });
    const u = r.join(l, `in.${k}`),
        m = r.join(l, "out.webp");
    try {
        await i.writeFile(u, t);
        const a = ["-y", "-nostdin", "-hide_banner", "-loglevel", "error", "-i", u, ...s ? ["-t", "3"] : [], "-vf", "scale=512:512:force_original_aspect_ratio=decrease:flags=lanczos,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=rgba", "-an", "-c:v", s ? "libwebp_anim" : "libwebp", ...s ? ["-loop", "0"] : [], "-lossless", "0", "-q:v", "68", "-compression_level", "5", "-preset", "picture", m];
        await c(e, a, {
            timeout: 9e4,
            maxBuffer: 31457280
        });
        const r = await i.readFile(m);
        if (!r.length) throw new Error("Output WebP kosong.");
        if (!p(r)) throw new Error("Output bukan WebP valid.");
        if (s && !f(r)) throw new Error("Output bukan WebP animasi.");
        return {
            buffer: r,
            animated: s
        }
    } finally {
        await i.rm(l, {
            recursive: !0,
            force: !0
        }).catch(() => {})
    }
}
async function T(t, e, i, a) {
    return !!i && t.sendMessage(e, {
        text: a,
        edit: i
    }).then(() => !0).catch(() => !1)
}
async function S(t) {
    const e = [];
    for (const i of [...new Set(t.urls)]) try {
        const {
            buffer: a
        } = await w(i);
        try {
            return await b(a)
        } catch (t) {
            e.push(t.message || String(t)), console.warn("TikTok sticker candidate gagal diproses:", t.message || t)
        }
    } catch (t) {
        e.push(t.message || String(t))
    }
    throw new Error(e.length ? `Semua URL kandidat gagal. ${e.join(" | ")}` : "Semua URL stiker gagal diunduh.")
}
export default {
    run: async (t, e, {
        func: i,
        packname: a,
        author: r
    }) => {
        const n = String(t.text || "").trim();
        if (!n) return t.reply(i.example(t.cmd, "https://vt.tiktok.com/ZSpwPuaHx/"));
        const o = function(t) {
            const e = String(t).match(/https?:\/\/(?:www\.|vt\.|vm\.|m\.)?tiktok\.com\/[^\s]+/i);
            return e ? e[0] : null
        }(n);
        if (!o) return t.reply("✗ Link TikTok tidak valid.\nContoh: https://vt.tiktok.com/ZSpwPuaHx/");
        const s = `${t.chat}:${t.sender}`;
        if (u.has(s)) return t.reply("✗ Proses TikTok sticker sebelumnya masih berjalan.");
        u.add(s), await e.sendReact(t.chat, "🕒", t.key).catch(() => {});
        let c = null;
        try {
            if ("function" != typeof e.sendStickerPack) throw new Error("Helper socket.sendStickerPack tidak tersedia di system/extra.js.");
            c = await t.reply("🔍 Mengambil stiker dari komentar TikTok...");
            const i = await g(l, {
                url: o,
                limit: 60,
                pages: 100
            });
            if (!i?.status || !i?.data?.stickers?.length) throw new Error(i?.message || "Tidak ada stiker di video TikTok ini.");
            const n = i.data,
                s = function(t) {
                    const e = new Set,
                        i = [];
                    for (const a of t) {
                        const t = a?.sticker;
                        if (!t) continue;
                        const r = t.sticker_id;
                        if (!r || e.has(r)) continue;
                        const n = [t.animated_url, t.sticker_url, t.static_url].filter(t => "string" == typeof t && /^https?:\/\//i.test(t));
                        n.length && (e.add(r), i.push({
                            id: r,
                            urls: n,
                            animated: !!t.is_animated
                        }))
                    }
                    return i
                }(n.stickers),
                k = n.statistics?.total_stickers_found ?? s.length;
            if (!s.length) throw new Error("Stiker ditemukan tetapi URL kosong.");
            const u = a || (n.video?.author ? `TikTok @${n.video.author}` : "TikTok Sticker"),
                m = r || "TikTok";
            await T(e, t.chat, c?.key, `✦ Ditemukan ${k} stiker komentar.\n\n• Unik: ${s.length}\n• Sumber: ${u}\n• Mode: satu sticker pack, tidak dikirim satu-satu\n• Status: menyiapkan isi pack...`);
            const h = [];
            let p = 0,
                f = 0,
                w = 0,
                y = 0;
            const b = [];
            let $ = null;
            for (let i = 0; i < s.length; i++) {
                const a = s[i];
                try {
                    const {
                        buffer: t,
                        animated: e
                    } = await S(a);
                    h.push(t), e ? w++ : y++, $ || ($ = t), p++
                } catch (t) {
                    f++, b.push(`#${i+1}: ${t.message}`), console.error(`✗ TikTok sticker #${i+1}:`, t.message)
                }
                const r = i + 1;
                r % 3 != 0 && r !== s.length || await T(e, t.chat, c?.key, `⏳ Menyiapkan sticker pack...\n\n• Progres: ${r}/${s.length}\n• Berhasil: ${p}\n• Gagal: ${f}\n• Animasi: ${w}\n• Statis: ${y}`), r < s.length && await d(500 + Math.floor(700 * Math.random()))
            }
            if (!h.length) throw new Error("Tidak ada stiker yang berhasil disiapkan.");
            await T(e, t.chat, c?.key, `📦 Semua stiker selesai diproses.\n\n• Isi pack: ${h.length}\n• Status: mengunggah sticker pack...`), await e.sendStickerPack(t.chat, h, t, {
                packname: u,
                author: m,
                cover: $ || h[0],
                name: n.video?.video_id || `tiktok_${Date.now()}`,
                publisher: m,
                description: n.video?.video_url || o,
                expiration: t.expiration
            });
            const v = `✓ Proses TikTok sticker selesai.\n\n• Paket: ${u}\n• Berhasil: ${p}\n• Gagal: ${f}\n• Animasi: ${w}\n• Statis: ${y}\n• Dikirim sebagai: 1 sticker pack` + (b.length ? `\n\nContoh kegagalan:\n${b.slice(0,5).map(t=>`• ${t}`).join("\n")}` : "");
            await T(e, t.chat, c?.key, v) || await t.reply(v), await e.sendReact(t.chat, p > 0 ? "✅" : "❌", t.key).catch(() => {})
        } catch (i) {
            console.error("✗ Error TikTok sticker:", i);
            const a = `✗ Gagal mengambil stiker TikTok:\n${i.message}`;
            await T(e, t.chat, c?.key, a) || await t.reply(a), await e.sendReact(t.chat, "❌", t.key).catch(() => {})
        } finally {
            u.delete(s)
        }
    },
    cmd: "tiktoksticker",
    alias: ["ttstiker", "ttsticker", "tiktokstiker"],
    use: "link video TikTok",
    type: "downloader",
    location: "plugins/downloader/tiktoksticker.js"
};
