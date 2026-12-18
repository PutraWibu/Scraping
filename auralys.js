// plugins/maker/auralys.js
/*
 * Nama Plugins: auralys
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import a from "axios";
export default {
    run: async (e, t, {
        text: r
    } = {}) => {
        const n = r || e.text || (e.args ? e.args.join(" ") : "") || "",
            {
                imageUrl: s,
                lagu1: u,
                lagu2: g,
                lagu3: i,
                lagu4: l
            } = function(a, e) {
                let t = "",
                    r = String(a || "").trim();
                const n = r.match(/https?:\/\/[^\s|]+/i);
                if (n && function(a) {
                        try {
                            return ["http:", "https:"].includes(new URL(a).protocol)
                        } catch {
                            return !1
                        }
                    }(n[0]) && (t = n[0], r = r.replace(n[0], "").trim()), t || "function" != typeof e?.download || /^image\//i.test(e?.mimetype || e?.msg?.mimetype || "") && (t = "__QUOTED_OR_DIRECT_IMAGE__"), !t && e?.quoted && "function" == typeof e.quoted.download) {
                    const a = e.quoted.mimetype || e.quoted.msg?.mimetype || "";
                    /^image\//i.test(a) && (t = "__QUOTED_OR_DIRECT_IMAGE__")
                }
                const s = r.replace(/^\|+/, "").split("|").map(a => a.trim()).filter(Boolean);
                return {
                    imageUrl: t,
                    lagu1: s[0] || "December",
                    lagu2: s[1] || "just give me a reason",
                    lagu3: s[2] || "gunslinger",
                    lagu4: s[3] || "payphone"
                }
            }(n, e);
        if (!s) return e.reply("URL gambar tidak ditemukan.\n\nFormat penggunaan *Auralys Canvas*:\n.auralys <url_gambar> | <lagu1> | <lagu2> | <lagu3> | <lagu4>\n\nContoh:\n.auralys https://u.pone.rs/rjgvlbon.jpg | December | just give me a reason | gunslinger | payphone");
        let o = s;
        if ("__QUOTED_OR_DIRECT_IMAGE__" === s) try {
            const a = "function" == typeof e?.download && /^image\//i.test(e?.mimetype || e?.msg?.mimetype || "") ? e : e.quoted,
                t = await a.download();
            if (!t || !Buffer.isBuffer(t)) return e.reply("Gagal mengunduh gambar.");
            o = `data:image/jpeg;base64,${t.toString("base64")}`
        } catch (a) {
            return e.reply(`Gagal memproses gambar: ${a.message}`)
        }
        let m = !1;
        try {
            await t.sendMessage(e.chat, {
                react: {
                    text: "🎵",
                    key: e.key
                }
            }), m = !0
        } catch {}
        try {
            const {
                data: r
            } = await a.get("https://apiii-xrina.my.id/canvas/auralys", {
                params: {
                    image: o,
                    lagu1: u,
                    lagu2: g,
                    lagu3: i,
                    lagu4: l
                },
                responseType: "arraybuffer",
                timeout: 6e4,
                validateStatus: () => !0
            }), n = Buffer.from(r);
            if (n.length > 0 && ("{" === n.toString("utf8", 0, 1) || "[" === n.toString("utf8", 0, 1))) {
                let a = {};
                try {
                    a = JSON.parse(n.toString("utf8"))
                } catch {}
                return e.reply(`Gagal membuat canvas Auralys:\n${a?.message||a?.error||"Respons API bukan gambar."}`)
            }
            if (!n.length) return e.reply("API mengembalikan respons kosong.");
            await t.sendMessage(e.chat, {
                image: n,
                caption: `*AURALYS CANVAS*\n\n• Lagu 1: ${u}\n• Lagu 2: ${g}\n• Lagu 3: ${i}\n• Lagu 4: ${l}`
            }, {
                quoted: e
            })
        } catch (a) {
            await e.reply(`Terjadi kesalahan saat memproses Auralys:\n${a?.message||String(a)}`)
        } finally {
            if (m) try {
                await t.sendMessage(e.chat, {
                    react: {
                        text: "",
                        key: e.key
                    }
                })
            } catch {}
        }
    },
    cmd: "auralys",
    alias: ["auralyscard", "playlistcard"],
    use: "<url_gambar> | <lagu1> | <lagu2> | <lagu3> | <lagu4>",
    type: "maker",
    location: "plugins/maker/auralys.js"
};
