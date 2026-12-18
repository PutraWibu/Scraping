// plugins/ai/hd.js
/*
 * Nama Plugins: hd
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

function r(e) {
    return !(!e || !e.length) && (!!(e.length >= 8 && e.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) || e.length >= 3 && 255 === e[0] && 216 === e[1] && 255 === e[2] || e.length >= 12 && "RIFF" === e.toString("ascii", 0, 4) && "WEBP" === e.toString("ascii", 8, 12))
}
export default {
    run: async (n, s, {
        func: i,
        cfg: o
    }) => {
        const l = n.chat,
            c = (n.prefix || ".") + (n.cmd || "").toLowerCase().replace(/^[.!?#\/\\]+/, ""),
            u = n.quoted || n.msg || {},
            m = u.mimetype || u.message?.imageMessage?.mimetype || "";
        if (!u || !/^image\//i.test(m)) return s.sendMessage(l, {
            text: `Kirim atau reply sebuah foto dengan caption *${c}*`
        }, {
            quoted: n
        });
        await s.sendReact(l, "⏱️", n.key).catch(() => {});
        try {
            let i;
            if ("function" == typeof u.download) i = await u.download();
            else {
                const e = u.message?.imageMessage || u.imageMessage || u,
                    a = await t(e, "image"),
                    r = [];
                for await (const e of a) r.push(e);
                i = Buffer.concat(r)
            }
            if (!i?.length) throw new Error("Gagal mengunduh gambar.");
            const o = await async function(t, r) {
                const n = r.includes("png") ? "png" : r.includes("webp") ? "webp" : "jpg",
                    s = `hd-${Date.now()}.${n}`,
                    i = new a;
                i.append("files[]", t, {
                    filename: s,
                    contentType: r
                });
                const o = await e.post("https://pone.rs/upload.php", i, {
                        headers: {
                            ...i.getHeaders(),
                            "User-Agent": "Mozilla/5.0"
                        },
                        timeout: 6e4
                    }),
                    l = o.data?.files?.[0]?.url || o.data?.files?.[0]?.url_download || o.data?.url;
                if ("string" == typeof l && /^https?:\/\//i.test(l)) return l;
                throw new Error("URL gambar tidak ditemukan dari respons Uguu.")
            }(i, m), c = [{
                name: "SuperHD",
                url: `https://api-faa.my.id/faa/superhd?url=${encodeURIComponent(o)}`
            }, {
                name: "Xrina HD2",
                url: `https://apiii-xrina.my.id/ai-image/hd2?url=${encodeURIComponent(o)}`
            }, {
                name: "Xrina HD 4x",
                url: `https://apiii-xrina.my.id/ai-image/hd?url=${encodeURIComponent(o)}&scale=4`
            }];
            let p = null,
                g = "",
                d = null;
            for (const a of c) try {
                const t = await e.get(a.url, {
                        responseType: "arraybuffer",
                        headers: {
                            Accept: "image/*"
                        },
                        timeout: 6e4
                    }),
                    n = Buffer.from(t.data);
                if (!n.length) throw new Error("Respons gambar kosong.");
                if (!r(n)) throw new Error("Respons bukan gambar valid.");
                p = n, g = a.name, console.log(`[SuperHD] Berhasil: ${a.name}`);
                break
            } catch (e) {
                d = e, console.error(`[SuperHD] ${a.name} gagal:`, e.message)
            }
            if (!p) throw new Error(`Semua API HD gagal. ${d?.message||"Tidak diketahui"}`);
            const f = (p.length / 1024 / 1024).toFixed(2);
            await s.sendReact(l, "✅", n.key).catch(() => {}), await s.sendMessage(l, {
                image: p,
                caption: `✨ *SuperHD berhasil!*\n\n• API: ${g}\n• Ukuran: ${f} MB`
            }, {
                quoted: n,
                ephemeralExpiration: n.expiration
            })
        } catch (e) {
            console.error("[SuperHD] Error utama:", e.message);
            let a = !1;
            try {
                const {
                    ImgUpscaler: e
                } = await import("../../lib/scrape/upscaler.js").catch(() => ({
                    ImgUpscaler: null
                }));
                if (e) {
                    const t = await u.download();
                    if (t?.length) {
                        const r = await e.process(t, 2),
                            i = Buffer.isBuffer(r) ? r : r?.buffer || r?.data;
                        i?.length && (await s.sendMessage(l, {
                            image: i,
                            caption: "✨ *SuperHD berhasil (mesin cadangan)*\n\nAPI utama tidak tersedia. Gambar diproses melalui upscaler lokal."
                        }, {
                            quoted: n
                        }), a = !0)
                    }
                }
            } catch (e) {
                console.error("[SuperHD Fallback] Gagal:", e.message)
            }
            a ? await s.sendReact(l, "✅", n.key).catch(() => {}) : (await s.sendReact(l, "❌", n.key).catch(() => {}), await s.sendMessage(l, {
                text: `❌ *Gagal memproses gambar!*\n\n${e?.message||e}`
            }, {
                quoted: n
            }))
        }
    },
    cmd: "superhd",
    alias: ["upscale", "superhd"],
    use: "(reply/kirim gambar)",
    type: "ai",
    location: "plugins/ai/hd.js"
};
