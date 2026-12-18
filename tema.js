// plugins/owner/tema.js
/*
 * Nama Plugins: tema
 * Desk : Mengganti wallpaper seluruh member grup
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 */

import e from "fs";
import t from "os";
import a from "path";
import n from "crypto";
import * as r from "@whiskeysockets/baileys";
const i = {
        pink: "ff69b4",
        biru: "1e90ff",
        ungu: "9b59b6",
        hitam: "121212",
        hijau: "2ecc71",
        merah: "e74c3c",
        kuning: "f1c40f",
        oren: "e67e22",
        putih: "f5f6fa"
    },
    s = e => String(e || "").split("@")[0].split(":")[0];
class o {
    constructor() {
        this.b = []
    }
    varint(e) {
        let t = BigInt(e);
        for (t < 0n && (t += 1n << 64n); t > 0x7fn;) this.b.push(128 | Number(0x7fn & t)), t >>= 7n;
        return this.b.push(Number(t)), this
    }
    tag(e, t) {
        return this.varint(e << 3 | t)
    }
    int(e, t) {
        return this.tag(e, 0).varint(t)
    }
    bool(e, t) {
        return this.int(e, t ? 1 : 0)
    }
    fixed32(e, t) {
        this.tag(e, 5);
        const a = Buffer.alloc(4);
        return a.writeUInt32LE(t >>> 0), this.b.push(...a), this
    }
    float(e, t) {
        this.tag(e, 5);
        const a = Buffer.alloc(4);
        return a.writeFloatLE(t), this.b.push(...a), this
    }
    bytes(e, t) {
        return this.tag(e, 2).varint(t.length), this.b.push(...t), this
    }
    string(e, t) {
        return this.bytes(e, Buffer.from(String(t)))
    }
    done() {
        return Buffer.from(this.b)
    }
}
export const run = async (c, l, {
    cfg: u,
    func: f,
    quoted: d
}) => {
    const h = String(c.text || "").trim(),
        m = c.prefix || ".",
        p = c.cmd || "tema",
        g = c.chat || c.key?.remoteJid || c.jid,
        y = d || c.quoted;
    if (!String(g || "").endsWith("@g.us")) return c.reply("❌ Perintah ini hanya dapat digunakan di grup.");
    const w = await l.groupMetadata(g).catch(() => null);
    if (!w) return c.reply("❌ Gagal mengambil metadata grup.");
    const b = l.authState?.creds?.me || l.user || {},
        k = new Set([s(b.id), s(b.lid)].filter(Boolean)),
        S = s(c.sender),
        $ = e => "admin" === e.admin || "superadmin" === e.admin,
        B = w.participants?.some(e => (s(e.id) === S || s(e.lid) === S) && $(e)),
        R = w.participants?.some(e => (k.has(s(e.id)) || k.has(s(e.lid))) && $(e));
    if (!B && !c.isOwner) return c.reply("❌ Khusus admin grup / owner.");
    if (w.restrict && !R) return c.reply("❌ Jadikan bot admin dulu (grup sedang dibatasi).");
    const x = function(e, t) {
            const a = [t, e].filter(Boolean);
            for (const e of a) {
                if (e.isImage) return e;
                const t = e.msg?.mimetype || e.mimetype || e.mime || "";
                if (/^image\//i.test(t)) return e;
                if (/image/i.test(String(e.mtype || ""))) return e;
                if (e.message?.imageMessage || e.message?.stickerMessage) return e
            }
            return null
        }(c, y),
        M = h.match(/^(https?:\/\/\S+)$/i);
    if (!h && !x) return c.reply(`🎨 *TEMA & WALLPAPER GRUP*\n\n• \`${m}${p} #ff69b4\` → warna hex\n• \`${m}${p} pink\` → warna cepat\n  _(${Object.keys(i).join(", ")})_\n• Reply/kirim foto + \`${m}${p}\` → wallpaper\n• \`${m}${p} <link foto>\` → wallpaper dari URL\n• \`${m}${p} reset\` → kembali bawaan`);
    if ("function" != typeof l.signalRepository?.encryptGroupMessage || "function" != typeof l.sendNode) return c.reply("❌ Baileys bot ini belum mendukung ganti tema grup.");
    await l.sendReact(c.chat, "⏳", c.key).catch(() => {});
    try {
        const s = {
                settingTimestampMs: Date.now()
            },
            u = i[h.toLowerCase()] || (/^#?[0-9a-f]{6}$/i.test(h) ? h.replace("#", "") : null);
        let f;
        if (/^(reset|hapus|clear)$/i.test(h)) s.clearTheme = !0, f = "Reset ke bawaan";
        else if (u) {
            const e = (4278190080 | parseInt(u, 16)) >>> 0;
            s.solidColor = {
                light: e,
                dark: e,
                doodle: !0
            }, f = `Warna #${u.toUpperCase()}`
        } else {
            if (!x && !M) return c.reply(`Format tidak dikenali. Pakai hex (\`#ff69b4\`), nama warna, foto, atau \`${m}${p} reset\`.`);
            {
                const r = x ? Buffer.from(await x.download()) : await async function(e) {
                    const t = await fetch(e, {
                        signal: AbortSignal.timeout(3e4)
                    });
                    if (!t.ok) throw new Error(`HTTP ${t.status}`);
                    if (!/^image\//i.test(t.headers.get("content-type") || "")) throw new Error("URL bukan file gambar");
                    return Buffer.from(await t.arrayBuffer())
                }(M[1]);
                if (!r?.length) throw new Error("Gambar kosong / gagal diunduh.");
                if (r.length > 10485760) throw new Error("Ukuran gambar maksimal 10 MB.");
                const i = await async function(r, i) {
                    const {
                        encFile: s,
                        mediaKey: o,
                        fileSha256: c,
                        fileEncSha256: l
                    } = function(e) {
                        const t = n.randomBytes(32),
                            a = Buffer.from(n.hkdfSync("sha256", t, Buffer.alloc(32), Buffer.from("WhatsApp Chat Wallpaper Keys"), 112)),
                            r = a.subarray(0, 16),
                            i = n.createCipheriv("aes-256-cbc", a.subarray(16, 48), r),
                            s = Buffer.concat([i.update(e), i.final()]),
                            o = n.createHmac("sha256", a.subarray(48, 80)).update(Buffer.concat([r, s])).digest().subarray(0, 10),
                            c = Buffer.concat([s, o]);
                        return {
                            encFile: c,
                            mediaKey: t,
                            fileSha256: n.createHash("sha256").update(e).digest(),
                            fileEncSha256: n.createHash("sha256").update(c).digest()
                        }
                    }(i), u = await async function(e, t, a) {
                        const n = await (e.refreshMediaConn?.(!1).catch(() => null)) || await (e.refreshMediaConn?.(!0).catch(() => null)),
                            r = n?.auth;
                        if (!r) return null;
                        const i = n.hosts?.length ? n.hosts : [{
                                hostname: "mmg.whatsapp.net"
                            }],
                            s = a.toString("base64url");
                        for (const e of i) {
                            const a = `https://${e.hostname||e}/mms/chat-wallpaper-image/${encodeURIComponent(s)}?auth=${encodeURIComponent(r)}&token=${encodeURIComponent(s)}`;
                            try {
                                const e = await fetch(a, {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/octet-stream",
                                        Origin: "https://web.whatsapp.com"
                                    },
                                    body: t
                                });
                                if (!e.ok) continue;
                                const n = await e.json().catch(() => null),
                                    r = n?.direct_path || n?.directPath;
                                if (r) return r
                            } catch {}
                        }
                        return null
                    }(r, s, l);
                    if (u) return {
                        directPath: u,
                        mediaKey: o,
                        fileEncSha256: l,
                        fileSha256: c
                    };
                    const f = a.join(t.tmpdir(), `wp_${Date.now()}_${n.randomBytes(4).toString("hex")}.enc`);
                    try {
                        e.writeFileSync(f, s);
                        const t = await r.waUploadToServer(f, {
                            fileEncSha256B64: l.toString("base64"),
                            mediaType: "image"
                        });
                        if (!t?.directPath) throw new Error("Server CDN tidak mengembalikan directPath");
                        return {
                            directPath: t.directPath,
                            mediaKey: o,
                            fileEncSha256: l,
                            fileSha256: c
                        }
                    } finally {
                        try {
                            e.unlinkSync(f)
                        } catch {}
                    }
                }(l, r);
                s.customImage = {
                    ...i,
                    dimLevel: 0
                }, f = x ? "Wallpaper foto" : "Wallpaper dari URL"
            }
        }
        const d = function(e) {
                const t = (new o).int(1, e.settingTimestampMs || Date.now());
                if (e.clearTheme) t.bool(2, !0);
                else if (e.solidColor) {
                    const a = e.solidColor;
                    t.bytes(11, (new o).fixed32(1, a.light).fixed32(2, a.dark).bool(3, !1 !== a.doodle).done())
                } else if (e.customImage) {
                    const a = e.customImage;
                    t.bytes(13, (new o).string(1, a.directPath).bytes(2, a.mediaKey).bytes(3, a.fileEncSha256).bytes(4, a.fileSha256).float(5, a.dimLevel || 0).done())
                }
                return t.done()
            }(s),
            y = (new o).int(2, 34).bytes(30, d).done(),
            k = (new o).bytes(12, y).done(),
            S = w.addressingMode || "lid",
            $ = "lid" === S && b.lid ? b.lid : b.id,
            B = "function" == typeof r.writeRandomPadMax16 ? r.writeRandomPadMax16(k) : k,
            {
                ciphertext: R
            } = await l.signalRepository.encryptGroupMessage({
                group: g,
                data: B,
                meId: $
            });
        return await l.sendNode({
            tag: "message",
            attrs: {
                id: r.generateMessageIDV2(b.id),
                to: g,
                type: "media",
                addressing_mode: S
            },
            content: [{
                tag: "enc",
                attrs: {
                    v: "2",
                    type: "skmsg",
                    mediatype: "chat_theme"
                },
                content: R
            }]
        }), await l.sendReact(c.chat, "✅", c.key).catch(() => {}), c.reply(`✅ Tema grup diubah!\n🎨 ${f}`)
    } catch (e) {
        return console.error("[tema]", e), await l.sendReact(c.chat, "❌", c.key).catch(() => {}), c.reply(`❌ Gagal mengubah tema grup:\n> ${e.message}`)
    }
};
export default {
    run: run,
    cmd: "tema",
    alias: ["settema", "theme", "temagc"],
    use: "<#hex|warna|reset> atau reply foto",
    type: "owner",
    desc: "Mengubah tema dan wallpaper chat grup",
    location: "plugins/owner/tema.js"
};
