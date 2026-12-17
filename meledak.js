// plugins/ai/meledak.js
/*
 * Nama Plugins: meledak
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import e from "axios";
import a from "form-data";
import {
    downloadContentFromMessage as t
} from "@whiskeysockets/baileys";

export default {
    run: async (o, r, {
        func: s,
        cfg: n
    }) => {
        const i = o.chat,
            p = (o.prefix || ".") + (o.cmd || "").toLowerCase().replace(/^[.!?#\/\\]+/, "");
        let d = o.quoted || o.msg || {},
            l = d.message?.imageMessage || d.imageMessage || (d.mimetype ? d : o.message?.imageMessage),
            m = l?.mimetype || "";
        if (!l || !/image\/(jpe?g|png|webp)/i.test(m)) return r.sendMessage(i, {
            text: `💥 *EFEK MELEDAK*\n\nKirim atau reply gambar dengan caption *${p}*`
        }, {
            quoted: o
        });
        await r.sendReact(i, "⏱️", o.key).catch(() => {});
        try {
            let s;
            if (o.quoted && "function" == typeof o.quoted.download) s = await o.quoted.download();
            else if ("function" == typeof d.download) s = await d.download();
            else {
                const e = await t(l, "image"),
                    a = [];
                for await (const t of e) a.push(t);
                s = Buffer.concat(a)
            }
            if (!s?.length) throw new Error("Gagal mengunduh gambar.");
            const n = await async function(t, o = "image/jpeg") {
                const r = "image." + (o.includes("png") ? "png" : o.includes("webp") ? "webp" : "jpg"),
                    s = [
                        // 1. pone.rs (Pony file hosting)
                        async () => {
                            const s = new a;
                            s.append("files[]", t, {
                                filename: r,
                                contentType: o
                            });
                            const n = await e.post("https://pone.rs/upload?output=text", s, {
                                headers: {
                                    ...s.getHeaders(),
                                    "User-Agent": "Mozilla/5.0"
                                },
                                timeout: 15e3
                            });
                            if (n.data && n.data.startsWith("http")) return n.data.trim();
                            throw new Error("pone.rs gagal")
                        },
                        // 2. Litterbox
                        async () => {
                            const s = new a;
                            s.append("reqtype", "fileupload"), s.append("time", "1h"), s.append("fileToUpload", t, {
                                filename: r,
                                contentType: o
                            });
                            const n = await e.post("https://litterbox.catbox.moe/resources/internals/api.php", s, {
                                headers: {
                                    ...s.getHeaders(),
                                    "User-Agent": "Mozilla/5.0"
                                },
                                timeout: 15e3
                            });
                            if (n.data && n.data.startsWith("http")) return n.data.trim();
                            throw new Error("Litterbox gagal")
                        },
                        // 3. Uguu
                        async () => {
                            const s = new a;
                            s.append("files[]", t, {
                                filename: r,
                                contentType: o
                            });
                            const n = await e.post("https://uguu.se/upload?output=text", s, {
                                headers: {
                                    ...s.getHeaders(),
                                    "User-Agent": "Mozilla/5.0"
                                },
                                timeout: 15e3
                            });
                            if (n.data && n.data.startsWith("http")) return n.data.trim();
                            throw new Error("Uguu gagal")
                        }
                    ];
                let n;
                for (const e of s) try {
                    const a = await e();
                    if (a) return a
                } catch (e) {
                    console.warn("[meledak] Upload error:", e.message), n = e
                }
                throw new Error("Semua server upload gambar gagal.")
            }(s, m), p = `https://apiii-xrina.my.id/canvas/meledak?image=${encodeURIComponent(n)}`;
            console.log("[meledak] API:", p);
            const c = await e.get(p, {
                    responseType: "arraybuffer",
                    timeout: 3e4
                }),
                g = Buffer.from(c.data);
            await r.sendReact(i, "✅", o.key).catch(() => {}), await r.sendMessage(i, {
                image: g,
                caption: "💥 *Efek Meledak Berhasil!*"
            }, {
                quoted: o,
                ephemeralExpiration: o.expiration
            })
        } catch (e) {
            console.error("[meledak] Error:", e.message), await r.sendReact(i, "❌", o.key).catch(() => {}), await r.sendMessage(i, {
                text: `❌ *Gagal:* ${e.message}`
            }, {
                quoted: o
            })
        }
    },
    cmd: "meledak",
    alias: ["tomeledak"],
    use: "(reply / kirim gambar)",
    type: "ai",
    premium: !0,
    location: "plugins/ai/meledak.js"
};
