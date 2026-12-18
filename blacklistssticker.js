// plugins/group/blacksticker.js
/*
 * Nama Plugins: blacksticker
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 * note: https://codeku.itsuki-nakano.my.id/repo/joootzyh/antisticker
ini buat tambahan nya semisal ada yang error 🗿
 */

import e from "fs";
import t from "crypto";
const a = "./database/blacklist_sticker.json",
    s = new Set(["whitesticker", "unblstik", "unblsticker", "unblackliststiker", "delblstik", "unblacksticker"]),
    r = new Set(["listblstik", "listblsticker"]);

function i(e) {
    if (!e) return null;
    try {
        let t;
        if (Buffer.isBuffer(e) || e instanceof Uint8Array) t = Buffer.from(e);
        else if (Array.isArray(e)) t = Buffer.from(e);
        else if ("object" == typeof e && "Buffer" === e.type && Array.isArray(e.data)) t = Buffer.from(e.data);
        else if ("object" == typeof e && Object.keys(e).length > 0 && Object.values(e).every(function(e) {
                return "number" == typeof e
            })) t = Buffer.from(Object.values(e));
        else {
            if ("string" != typeof e) return null;
            {
                const a = e.trim();
                if (!a) return null;
                if (/^[a-f\d]{64}$/i.test(a)) t = Buffer.from(a, "hex");
                else {
                    const e = a.replace(/-/g, "+").replace(/_/g, "/");
                    t = Buffer.from(e, "base64")
                }
            }
        }
        return 32 === t.length ? t.toString("base64") : null
    } catch (e) {
        return null
    }
}

function n(t) {
    e.mkdirSync("./database", {
        recursive: !0
    });
    const s = t.map(function(e, t) {
            return {
                id: t + 1,
                sha256: i(e.sha256) || e.sha256 || null,
                visual: e.visual || null,
                addedBy: e.addedBy || "Admin",
                date: e.date || ""
            }
        }),
        r = a + ".tmp";
    e.writeFileSync(r, JSON.stringify(s, null, 2)), e.renameSync(r, a)
}

function l(e, t, a) {
    if (void 0 === t && (t = 0), a || (a = new Set), !e || "object" != typeof e || t > 10 || a.has(e)) return null;
    if (Buffer.isBuffer(e) || e instanceof Uint8Array) return null;
    if (a.add(e), e.audioStickerMessage && e.audioStickerMessage.message && e.audioStickerMessage.message.stickerMessage) return e.audioStickerMessage.message.stickerMessage;
    if (e.stickerMessage && "object" == typeof e.stickerMessage) return e.stickerMessage;
    if (e.fileSha256 && (e.mimetype || e.fileLength || e.fileEncSha256)) return e;
    const s = Object.values(e);
    for (let e = 0; e < s.length; e++) {
        const r = l(s[e], t + 1, a);
        if (r) return r
    }
    return null
}
async function o(e, t, a, s) {
    if (e && "function" == typeof e.sendReact) try {
        await e.sendReact(t, a, s)
    } catch (e) {
        console.warn("[BLSTIK REACT]", e && e.message ? e.message : e)
    }
}
export default {
    run: async function(c, u, f) {
        f || (f = {});
        const d = f.command,
            m = f.routedAdminSocket,
            y = c && c.chat || c && c.key && c.key.remoteJid || "";
        if (!y.endsWith("@g.us")) return c.reply("❌ Fitur ini hanya dapat digunakan di dalam grup!");
        const g = m || u,
            k = String(c && (c.budy || c.body || c.text) || c && c.message && c.message.conversation || c && c.message && c.message.extendedTextMessage && c.message.extendedTextMessage.text || d || c && (c.command || c.cmd) || "").trim(),
            h = String(d || c && (c.command || c.cmd) || k.split(/\s+/, 1)[0] || "").toLowerCase().replace(/^[^a-z0-9]+/i, "");
        let p;
        try {
            p = function() {
                if (!e.existsSync(a)) return [];
                try {
                    return function(e) {
                        if (Array.isArray(e)) return e;
                        const t = e && Array.isArray(e.sha256) ? e.sha256 : e && Array.isArray(e.stickers) ? e.stickers : [],
                            a = e && Array.isArray(e.visual) ? e.visual : [],
                            s = Math.max(t.length, a.length);
                        return Array.from({
                            length: s
                        }, function(e, s) {
                            const r = t[s];
                            return r && "object" == typeof r ? Object.assign({}, r, {
                                sha256: i(r.sha256) || r.sha256 || null,
                                visual: r.visual || a[s] || null
                            }) : {
                                sha256: i(r) || r || null,
                                visual: a[s] || null,
                                addedBy: "Admin",
                                date: ""
                            }
                        })
                    }(JSON.parse(e.readFileSync(a, "utf8")))
                } catch (e) {
                    throw new Error("Database blacklist stiker tidak dapat dibaca: " + e.message)
                }
            }()
        } catch (e) {
            return console.error("[BLSTIK DB ERROR]", e), c.reply("❌ " + e.message)
        }
        if (r.has(h)) {
            if (!p.length) return c.reply("📂 Daftar blacklist stiker masih kosong.");
            const e = p.map(function(e, t) {
                return "*#" + (t + 1) + "* • Oleh: " + String(e.addedBy || "Admin").split("@")[0] + (e.date ? " (" + e.date + ")" : "")
            });
            return c.reply("*📋 DAFTAR BLACKLIST STIKER (" + p.length + ")*\n\n" + e.join("\n"))
        }
        const b = s.has(h),
            w = c && (c.quoted || c.msg && c.msg.quoted || c.message && c.message.quoted) || null,
            S = c && c.message && c.message.extendedTextMessage && c.message.extendedTextMessage.contextInfo ? c.message.extendedTextMessage.contextInfo.quotedMessage : null,
            B = l(w) || l(S) || l(c),
            A = w || c,
            x = B && B.fileSha256 || A && A.fileSha256 || A && A.msg && A.msg.fileSha256 || A && A.message && A.message.stickerMessage && A.message.stickerMessage.fileSha256 || S && S.stickerMessage && S.stickerMessage.fileSha256 || null,
            v = String(B && B.mimetype || A && A.mimetype || A && A.msg && A.msg.mimetype || S && S.stickerMessage && S.stickerMessage.mimetype || "");
        if (!(Boolean(B) || /webp/i.test(v) || A && "stickerMessage" === A.mtype)) {
            const e = b ? "whitesticker" : "blstik";
            return c.reply("⚠️ Balas (reply) stiker dengan perintah *" + e + "*!")
        }
        await o(g, y, "🕒", c.key);
        let M = i(x),
            j = null;
        const I = await async function(e, t, a) {
            const s = e && "function" == typeof e.download ? e.download.bind(e) : t && t.quoted && "function" == typeof t.quoted.download ? t.quoted.download.bind(t.quoted) : null;
            if (s) try {
                const e = await s();
                if (Buffer.isBuffer(e) && e.length) return e;
                if (e instanceof Uint8Array && e.length) return Buffer.from(e)
            } catch (e) {
                console.warn("[BLSTIK DOWNLOAD SERIALIZER]", e && e.message ? e.message : e)
            }
            if (a) try {
                const e = await (import("@whiskeysockets/baileys")),
                    t = await e.downloadContentFromMessage(a, "sticker"),
                    s = [];
                for await (const e of t) s.push(Buffer.from(e));
                const r = Buffer.concat(s);
                if (r.length) return r
            } catch (e) {
                console.warn("[BLSTIK DOWNLOAD BAILEYS]", e && e.message ? e.message : e)
            }
            return null
        }(A, c, B);
        if (Buffer.isBuffer(I) && I.length && (M || (M = t.createHash("sha256").update(I).digest("base64")), j = await async function(e) {
                try {
                    const a = await (import("sharp")),
                        s = a.default || a,
                        r = await s(e, {
                            animated: !1,
                            page: 0
                        }).resize(16, 16, {
                            fit: "fill"
                        }).grayscale().raw().toBuffer();
                    return t.createHash("sha256").update(r).digest("hex")
                } catch (e) {
                    return null
                }
            }(I)), !M && !j) {
            await o(g, y, "❌", c.key);
            const e = b ? "whitesticker" : "blstik";
            return c.reply("⚠️ Gagal membaca data stiker. Pastikan kamu membalas (reply) stiker yang valid dengan perintah *" + e + "*!")
        }
        const L = p.findIndex(function(e) {
            const t = Boolean(M && e && e.sha256 && i(e.sha256) === M),
                a = Boolean(j && e && e.visual && e.visual === j);
            return t || a
        });
        return b ? -1 === L ? (await o(g, y, "❌", c.key), c.reply("⚠️ Stiker ini tidak ada di dalam daftar hitam.")) : (p.splice(L, 1), n(p), await o(g, y, "✅", c.key), c.reply("✅ Stiker berhasil dihapus dari daftar hitam!")) : -1 !== L ? (await o(g, y, "⚠️", c.key), c.reply("⚠️ Stiker ini sudah terdaftar di dalam daftar hitam!")) : (p.push({
            sha256: M,
            visual: j,
            addedBy: c.sender || "Admin",
            date: (new Date).toLocaleString("id-ID", {
                timeZone: "Asia/Jakarta"
            })
        }), n(p), await o(g, y, "✅", c.key), c.reply("✅ *Stiker berhasil dimasukkan ke daftar hitam!*"))
    },
    cmd: "blstik",
    alias: ["whitesticker", "unblstik", "unblsticker", "unblackliststiker", "delblstik", "unblacksticker", "listblstik", "listblsticker", "blackliststiker", "blsticker"],
    use: "<reply_stiker>",
    type: "group",
    group: !0,
    admin: !0,
    botAdmin: !0,
    location: "plugins/group/blacksticker.js"
};
