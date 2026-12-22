// plugins/convert/stickerwmv2.js
/*
 * Nama Plugins: stickerwmv2
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import * as e from "@whiskeysockets/baileys";
import {
    randomBytes as t
} from "node:crypto";
import {
    writeExif as a
} from "../../lib/sticker.js";
const {
    prepareWAMessageMedia: i,
    downloadContentFromMessage: r
} = e, s = ["isAnimated", "isLottie", "isAvatar", "isAiSticker", "premium"];
let o = Promise.resolve();

function n(e) {
    return Boolean(e) && "object" == typeof e && !Buffer.isBuffer(e)
}

function c(e, t) {
    n(t) && !e.includes(t) && e.push(t)
}

function u(t, a = 0, i = new WeakSet) {
    if (!n(t) || a > 10 || i.has(t)) return null;
    if (i.add(t), "stickerMessage" === t.mtype || "stickerMessage" === t.type) return t;
    if (n(t.stickerMessage)) return t.stickerMessage;
    const r = function(t) {
        if (!n(t)) return null;
        try {
            if ("function" == typeof e.normalizeMessageContent) return e.normalizeMessageContent(t) || t
        } catch (e) {
            console.warn("[STICKERWMV2] Normalisasi pesan gagal:", e.message)
        }
        return t
    }(t.message);
    if (r && r !== t) {
        const e = u(r, a + 1, i);
        if (e) return e
    }
    const s = ["msg", "message", "audioStickerMessage", "ephemeralMessage", "viewOnceMessage", "viewOnceMessageV2", "documentWithCaptionMessage"];
    for (const e of s) {
        if (!n(t[e])) continue;
        const r = u(t[e], a + 1, i);
        if (r) return r
    }
    for (const [e, r] of Object.entries(t)) {
        if (s.includes(e) || "stickerMessage" === e) continue;
        if (!n(r)) continue;
        const t = u(r, a + 1, i);
        if (t) return t
    }
    return /webp/i.test(String(t.mimetype || t.mime || "")) && (t.mediaKey || t.directPath || t.fileSha256) ? t : null
}

function f(e, t = 0, a = new WeakSet) {
    if (!n(e) || t > 8 || a.has(e)) return null;
    if (a.add(e), n(e.audioMessage)) return e.audioMessage;
    const i = ["message", "audioStickerMessage", "stickerMessage", "msg"];
    for (const r of i) {
        if (!n(e[r])) continue;
        const i = f(e[r], t + 1, a);
        if (i) return i
    }
    return null
}
async function d(e) {
    const t = [];
    for await (const a of e) t.push(Buffer.from(a));
    return Buffer.concat(t)
}
async function l(e, n, {
    quoted: l,
    func: m
} = {}) {
    const g = String(e.text || "").trim();
    if (!g) {
        const t = m && "function" == typeof m.example ? m.example(e.cmd || "swmv2", "Created by | JoooTzy.") : `${e.cmd||".swmv2"} Created by | JoooTzy.`;
        return e.reply(`✗ ${t}`)
    }
    const k = l || e.quoted;
    if (!k) return e.reply(`✗ Untuk membuat stiker dengan watermark, reply sticker dan gunakan format *${e.cmd||"swmv2"} packname | author*`);
    try {
        const l = await async function(e) {
            let t = null;
            if (e && "function" == typeof e.getQuotedObj) try {
                t = await e.getQuotedObj()
            } catch (e) {
                console.warn("[STICKERWMV2] Gagal mengambil pesan asli dari store:", e.message)
            }
            const a = [];
            c(a, e), c(a, e && e.fakeObj), c(a, e && e.fakeObj && e.fakeObj.message), c(a, e && e.message), c(a, t), c(a, t && t.message), c(a, t && t.msg), c(a, t && t.fakeObj), c(a, t && t.fakeObj && t.fakeObj.message);
            let i = null;
            for (const e of a)
                if (i = u(e), i) break;
            if (!i && e && /webp/i.test(String(e.mime || e.mimetype || "")) && (i = e), !i) throw new Error("Pesan yang direply bukan sticker WebP. Reply langsung ke sticker, lalu ketik .swmv2.");
            let r = f(i);
            if (!r)
                for (const e of a)
                    if (r = f(e), r) break;
            return {
                stored: t,
                stickerMessage: i,
                audioMessage: r,
                isAudioSticker: Boolean(i.isSoundSticker || i.isAudioSticker || r)
            }
        }(k), m = l.stickerMessage, w = await async function(e, t, a) {
            if (e && "function" == typeof e.download) try {
                const t = await e.download();
                if (Buffer.isBuffer(t) && t.length) return t
            } catch (e) {
                console.warn("[STICKERWMV2] Download quote gagal, mencoba payload asli:", e.message)
            }
            if (t && "function" == typeof t.download) try {
                const e = await t.download();
                if (Buffer.isBuffer(e) && e.length) return e
            } catch (e) {
                console.warn("[STICKERWMV2] Download store gagal:", e.message)
            }
            const i = await r(a, "sticker"),
                s = await d(i);
            if (!s.length) throw new Error("File WebP sticker kosong atau tidak bisa diunduh.");
            return s
        }(k, l.stored, m), y = function(e) {
            const t = String(e || "").split("|").map(function(e) {
                return e.trim()
            });
            return {
                packname: t[0] || "𝖼𝗋ᧉα𝗍ᧉ 𝖻ⴗ 𝗅𝗎𝗅𝗅ꪱ 𝖻𝗈𝗍",
                author: t[1] || ""
            }
        }(g), h = await a({
            mimetype: "image/webp",
            data: w
        }, {
            packname: y.packname,
            author: y.author,
            categories: [""]
        }, "full");
        if (!Buffer.isBuffer(h) || !h.length) throw new Error("Gagal menambahkan watermark ke WebP sticker.");
        if (l.isAudioSticker) {
            if (!l.audioMessage) throw new Error("AudioSticker terdeteksi, tetapi payload audio asli tidak terbaca. Sticker tidak dikirim dalam keadaan bisu.");
            const a = await async function(e) {
                const t = await r(e, "audio"),
                    a = await d(t);
                if (!a.length) throw new Error("Audio asli tidak berhasil diunduh. Sticker tidak dikirim agar tidak berubah menjadi sticker bisu.");
                return a
            }(l.audioMessage);
            return void await async function(e, a, r, n, c, u) {
                const f = c.mimetype || "audio/ogg; codecs=opus",
                    d = /ogg|opus/i.test(f),
                    l = {
                        upload: e.waUploadToServer,
                        logger: e.logger
                    },
                    m = {
                        sticker: r
                    };
                u && !0 === u.isAnimated && (m.isAnimated = !0);
                const [g, k] = await Promise.all([i({
                    audio: n,
                    mimetype: f,
                    ptt: d
                }, l), i(m, l)]);
                if (!g || !g.audioMessage) throw new Error("Baileys gagal menyiapkan audio asli.");
                if (!k || !k.stickerMessage) throw new Error("Baileys gagal menyiapkan sticker WebP.");
                const p = k.stickerMessage;
                ! function(e, t) {
                    for (const a of s) Object.prototype.hasOwnProperty.call(e, a) && (t[a] = e[a])
                }(u || {}, p), p.audioMessage = g.audioMessage;
                const w = k.constructor;
                if (!w) throw new Error("Struktur pesan Baileys tidak valid untuk AudioSticker.");
                const y = w.StickerMessage,
                    h = w.FutureProofMessage,
                    M = w.AudioMessage;
                if (!y || !h || !M) throw new Error("Struktur protobuf Baileys tidak mendukung format AudioSticker yang dipakai bot ini.");
                const b = [
                        [w, "audioStickerMessage", 1074, h],
                        [y, "audioMessage", 210, M]
                    ],
                    S = [],
                    v = o.then(async () => {
                        try {
                            for (const e of b) {
                                const t = e[0],
                                    a = e[1],
                                    i = e[2],
                                    r = e[3],
                                    s = t.encode;
                                if ("function" != typeof s) throw new Error(`Encoder protobuf ${a} tidak tersedia.`);
                                S.push([t, s]), t.encode = function(e, t) {
                                    return e && e[a] ? r.encode(e[a], s(e, t).uint32(i).fork()).ldelim() : s(e, t)
                                }
                            }
                            if (!1 === await e.relayMessage(a, {
                                    __proto__: k,
                                    audioStickerMessage: {
                                        message: k
                                    },
                                    messageContextInfo: {
                                        messageSecret: t(32)
                                    }
                                }, {})) throw new Error("Pengiriman AudioSticker ditolak oleh socket bot.")
                        } finally {
                            for (let e = S.length - 1; e >= 0; e--) S[e][0].encode = S[e][1]
                        }
                    });
                return o = v.catch(() => {}), v
            }(n, e.chat, h, a, l.audioMessage, m)
        }
        const M = {
                quoted: e,
                ephemeralExpiration: (p = e.expiration, 7776e3 === p || 604800 === p || 86400 === p || 0 === p ? p : 86400)
            },
            b = {
                sticker: h
            };
        return !0 === m.isAnimated && (b.isAnimated = !0), void await n.sendMessage(e.chat, b, M)
    } catch (t) {
        return console.error("[STICKERWMV2]", t), e.reply(`✗ Gagal mengubah watermark: ${t.message||t}`)
    }
    var p
}
export default {
    run: l,
    cmd: "setwmv",
    alias: ["swm"],
    use: "packname | author (reply sticker; mendukung sticker biasa, animasi, dan sound sticker)",
    type: "convert",
    premium: !0,
    location: "plugins/convert/setwm.js"
};
export {
    l as run
};