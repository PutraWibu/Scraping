// plugins/maker/tocooking.js
/*
 * Nama Plugins: tocooking
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    createCanvas as t,
    loadImage as e,
    GlobalFonts as a
} from "@napi-rs/canvas";
import {
    spawn as r
} from "node:child_process";
import {
    createRequire as o
} from "node:module";
import {
    existsSync as n
} from "node:fs";
import {
    mkdtemp as i,
    mkdir as s,
    readFile as f,
    writeFile as c,
    rename as l,
    access as m,
    rm as g
} from "node:fs/promises";
import {
    tmpdir as h
} from "node:os";
import d from "node:path";
import {
    uploadTemporary as u
} from "../../lib/uploader.js";
const w = o(import.meta.url),
    p = 1080,
    b = 41943040,
    k = t => m(t).then(() => !0, () => !1);

function y() {
    const t = [process.env.FFMPEG_PATH];
    for (const e of ["ffmpeg-static", "@ffmpeg-installer/ffmpeg"]) try {
        const a = w(e);
        t.push("string" == typeof a ? a : a?.path)
    } catch {}
    return t.find(t => "string" == typeof t && t && n(t)) || "ffmpeg"
}

function E(t) {
    return t.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "image/png" : 255 === t[0] && 216 === t[1] && 255 === t[2] ? "image/jpeg" : "RIFF" === t.toString("ascii", 0, 4) && "WEBP" === t.toString("ascii", 8, 12) ? "image/webp" : null
}

function M(t, e = 180) {
    return String(t || "").replace(/\s+/g, " ").trim().slice(0, e)
}
async function v(a) {
    const r = await e(a),
        o = t(r.width, r.height);
    return o.getContext("2d").drawImage(r, 0, 0), o.toBuffer("image/png")
}
async function x(a) {
    const r = await e(a),
        o = Math.min(1, 200 / Math.max(r.width, r.height)),
        n = Math.max(1, Math.round(r.width * o)),
        i = Math.max(1, Math.round(r.height * o)),
        s = t(n, i).getContext("2d");
    s.drawImage(r, 0, 0, n, i);
    const f = s.getImageData(0, 0, n, i).data;
    let c = 0;
    for (let t = 3; t < f.length; t += 4) f[t] < 245 && c++;
    return c / (n * i) >= .005
}
async function B(t) {
    if (!Buffer.isBuffer(t) || !t.length) throw new Error("Data foto kosong");
    if (t.length > 20971520) throw new Error("Ukuran foto terlalu besar (maksimal 20 MB)");
    if (!E(t)) throw new Error("Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP.");
    const e = [
        ["API Xrina", () => async function(t) {
            const e = await u(t);
            if ("string" != typeof e || !/^https?:\/\//i.test(e)) throw new Error("CDN sementara tidak mengembalikan URL foto yang valid");
            const a = new URL("https://apiii-xrina.my.id/tools/removebg");
            a.searchParams.set("url", e);
            const r = await fetch(a, {
                    method: "GET",
                    headers: {
                        Accept: "image/png,image/*;q=0.9,application/json;q=0.8"
                    },
                    signal: AbortSignal.timeout(12e4)
                }),
                o = (r.headers.get("content-type") || "").toLowerCase();
            if (!r.ok) {
                const t = M(await r.text());
                throw new Error(`Xrina HTTP ${r.status}${t?`: ${t}`:""}`)
            }
            if (o.startsWith("image/")) {
                const t = Buffer.from(await r.arrayBuffer());
                if (t.length < 1e3) throw new Error("Xrina mengembalikan gambar kosong");
                return t
            }
            const n = await r.text();
            let i;
            try {
                i = JSON.parse(n)
            } catch {
                throw new Error(`Respons Xrina bukan gambar/JSON: ${M(n)||"kosong"}`)
            }
            if (!1 === i?.status || !1 === i?.success || i?.error) throw new Error(M(i?.message || i?.error || "API menolak permintaan"));
            let s = i?.result || i?.data || i?.image || i?.url;
            if (s && "object" == typeof s && (s = s.url || s.image || s.result || s.base64), "string" != typeof s || !s.trim()) throw new Error("Xrina tidak mengembalikan gambar");
            if (/^https?:\/\//i.test(s)) {
                const t = await fetch(s, {
                    headers: {
                        Accept: "image/*"
                    },
                    signal: AbortSignal.timeout(6e4)
                });
                if (!t.ok) throw new Error(`Gagal mengambil hasil Xrina: HTTP ${t.status}`);
                if (!(t.headers.get("content-type") || "").toLowerCase().startsWith("image/")) throw new Error("URL hasil Xrina bukan file gambar");
                return Buffer.from(await t.arrayBuffer())
            }
            const f = s.trim().replace(/^data:image\/[^;]+;base64,/i, "").replace(/\s/g, ""),
                c = Buffer.from(f, "base64");
            if (c.length < 1e3) throw new Error("Data gambar base64 dari Xrina tidak valid");
            return c
        }(t)],
        ["model lokal IMG.LY", () => async function(t) {
            const {
                removeBackground: e
            } = await (import("@imgly/background-removal-node")), a = await e(new Blob([t], {
                type: E(t) || "image/jpeg"
            })), r = Buffer.from(await a.arrayBuffer());
            if (r.length < 1e3) throw new Error("Hasil model lokal kosong");
            return r
        }(t)]
    ];
    process.env.REMOVEBG_KEY?.trim() && e.push(["remove.bg", () => async function(t) {
        const e = new FormData;
        return e.append("image_file", new Blob([t], {
            type: E(t) || "image/jpeg"
        }), "foto"), e.append("size", "auto"), async function(t, e) {
            const a = (t.headers.get("content-type") || "").toLowerCase();
            if (!t.ok) {
                const a = M(await t.text());
                throw new Error(`${e} HTTP ${t.status}${a?`: ${a}`:""}`)
            }
            if (a.startsWith("image/")) return Buffer.from(await t.arrayBuffer());
            const r = await t.text();
            let o;
            try {
                o = JSON.parse(r)
            } catch {
                throw new Error(`${e} mengirim respons non-JSON: ${M(r)||"kosong"}`)
            }
            if (!1 === o?.success || o?.error) {
                const t = o.error?.message || o.error || o.message || "permintaan ditolak";
                throw new Error(`${e}: ${M(t)}`)
            }
            let n = o?.result || o?.image || o?.data;
            if (n && "object" == typeof n && (n = n.base64 || n.data), "string" != typeof n || !n.trim()) throw new Error(`${e} tidak mengembalikan gambar`);
            n = n.trim().replace(/^data:image\/[^;]+;base64,/i, "").replace(/\s/g, "");
            const i = Buffer.from(n, "base64");
            if (i.length < 1e3) throw new Error(`${e} mengembalikan gambar kosong/tidak valid`);
            return i
        }(await fetch("https://api.remove.bg/v1.0/removebg", {
            method: "POST",
            headers: {
                "X-Api-Key": process.env.REMOVEBG_KEY
            },
            body: e,
            signal: AbortSignal.timeout(6e4)
        }), "remove.bg")
    }(t)]);
    const a = [];
    for (const [t, r] of e) try {
        const t = await r(),
            e = await v(t);
        if (!await x(e)) throw new Error("hasil belum memiliki area transparan");
        return e
    } catch (e) {
        const r = M(e?.message || e);
        a.push(`${t}: ${r}`), console.warn(`[TOCOOKING] ${t} dilewati: ${r}`)
    }
    throw new Error(`Background foto gagal dihapus. ${a.join(" | ")}`)
}

function P(t, e, a, r, o, n, i = 0) {
    t.fillStyle = n, t.beginPath(), t.roundRect(e, a, r, o, i), t.fill()
}

function $(t, e, a, r, o, n = 0, i = !1) {
    t.save(), t.translate(a, r), t.rotate(n), i && t.scale(-1, 1), t.font = `${o}px CookEmoji, sans-serif`, t.textAlign = "center", t.textBaseline = "middle", t.fillText(e, 0, 0), t.restore()
}

function S(t, e, a, r, o, n = 0, i = 0) {
    const s = Math.min(o / e.height, 900 / e.width),
        f = e.width * s * (1 + n),
        c = e.height * s * (1 - n);
    t.save(), t.translate(a, r), t.rotate(i), t.drawImage(e, -f / 2, -c, f, c), t.restore()
}
const I = t => Math.max(0, Math.min(1, t));
export function drawScene(t, e, a) {
    if (e < 4.7) {
        P(t, 0, 0, p, p, "#fbfbfb"), t.globalAlpha = I(e / .45), S(t, a, 540, 930, 850, .012 * Math.sin(6 * e));
        const o = (r = I((e - 2.6) / 1.5)) < .5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
        return function(t, e, a, r, o = 1) {
                t.save(), t.translate(e, a), t.rotate(r), t.scale(o, o), P(t, -18, 80, 36, 210, "#22262b", 18);
                for (const [e, a] of [
                        [125, "#b3342c"],
                        [105, "#2b3036"],
                        [88, "#3b424a"]
                    ]) t.fillStyle = a, t.beginPath(), t.ellipse(0, 0, .82 * e, e, 0, 0, 2 * Math.PI), t.fill();
                t.restore()
            }(t, 220 + 640 * o, 540 - 260 * Math.sin(Math.PI * o) + 12 * Math.sin(7 * e), .9 * o - .45 + 2 * Math.PI * o), $(t, "✊", 330 + 420 * o, 750 + 10 * Math.sin(7 * e), 210, .5 * o - .25, o > .5),
            function(t, e) {
                t.save(), t.font = "bold 72px sans-serif", t.textAlign = "center", t.textBaseline = "middle", t.lineJoin = "round", t.lineWidth = 14, t.strokeStyle = "#111", t.strokeText(e, 540, 860), t.fillStyle = "#fff", t.fillText(e, 540, 860), t.restore()
            }(t, e < 2.5 ? "Are you hungry?" : "I can cook!"), void(t.globalAlpha = 1)
    }
    var r;
    t.save(), e >= 10 && (t.translate(p, 0), t.scale(-1, 1)),
        function(t) {
            P(t, 0, 0, p, p, "#f3d9a8"), P(t, 680, 60, 340, 440, "#8a5a32", 14), P(t, 700, 80, 300, 400, "#fff3c4", 6), P(t, 843, 80, 14, 400, "#8a5a32"), P(t, 700, 272, 300, 14, "#8a5a32");
            for (const e of [200, 390]) {
                P(t, 40, e, 430, 22, "#8a5a32", 6);
                for (let a = 0; a < 4; a++) P(t, 65 + 100 * a, e - 90, 66, 90, ["#d98b4a", "#e8e0d0", "#9bb47a", "#c96a55"][a], 16), P(t, 72 + 100 * a, e - 104, 52, 16, "#6e4a2c", 5)
            }
            $(t, "🪴", 590, 140, 150)
        }(t);
    const o = Math.sin(e * Math.PI * 2 * 1.6);
    S(t, a, 500, 900, 800, .025 * o, .035 * Math.sin(e * Math.PI * 1.6)),
        function(t) {
            P(t, 0, 820, p, 260, "#a86b3c"), P(t, 0, 820, p, 30, "#c98a52");
            for (let e = 90; e < p; e += 240) P(t, e, 850, 6, 230, "#8d552d")
        }(t), $(t, "🛍️", 100, 850, 220), $(t, "🥬", 90, 760, 130, -.2), $(t, "🍅", 200, 940, 120), $(t, "🥛", 280, 850, 150), $(t, "☕", 320, 970, 150),
        function(t, e) {
            P(t, 560, 870, 440, 130, "#e9e4da", 24), P(t, 610, 960, 50, 24, "#555", 8);
            for (let a = 0; a < 5; a++) {
                const r = Math.sin(13 * e + 1.9 * a);
                $(t, "🔥", 640 + 70 * a, 835 - 14 * r, 120 + 34 * Math.abs(r), .08 * r)
            }
            P(t, 595, 838, 370, 75, "#3a3f45", 36), P(t, 950, 858, 120, 30, "#22262b", 15);
            for (let a = 0; a < 3; a++) {
                const r = (.7 * e + a / 3) % 1;
                t.save(), t.globalAlpha = .6 * (1 - r), t.strokeStyle = "#fff", t.lineWidth = 20, t.lineCap = "round";
                const o = 690 + 90 * a,
                    n = 720 - 190 * r;
                t.beginPath(), t.moveTo(o, n), t.bezierCurveTo(o - 45, n - 40, o + 45, n - 80, o, n - 125), t.stroke(), t.restore()
            }
        }(t, e), $(t, "✊", 470 + 14 * o, 850 + 18 * Math.abs(o), 200, .15 * o), t.restore();
    const n = I(1 - (e - 4.7) / .5);
    n > 0 && (t.globalAlpha = n, P(t, 0, 0, p, p, "#fff"), t.globalAlpha = 1)
}
export async function renderCooking(o, n) {
    await async function() {
        if (a.has("CookEmoji")) return;
        const t = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",
            e = d.join(h(), "tocooking-font"),
            r = d.join(e, "emoji.ttf");
        try {
            let o = await k(t) ? t : r;
            if (!await k(o)) {
                await s(e, {
                    recursive: !0
                });
                const t = await fetch("https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@v2.047/fonts/NotoColorEmoji.ttf", {
                    signal: AbortSignal.timeout(9e4)
                });
                if (!t.ok) throw new Error(`HTTP ${t.status}`);
                const a = Buffer.from(await t.arrayBuffer());
                if (a.length < 1e5) throw new Error("File font tidak valid");
                const n = `${r}.part`;
                await c(n, a), await l(n, r), o = r
            }
            a.registerFromPath(o, "CookEmoji")
        } catch (t) {
            console.warn("[TOCOOKING] Font emoji tidak tersedia:", M(t.message))
        }
    }();
    const i = await B(o),
        f = await async function(a) {
            const r = await e(a),
                o = Math.min(1, 1600 / Math.max(r.width, r.height)),
                n = Math.max(1, Math.round(r.width * o)),
                i = Math.max(1, Math.round(r.height * o)),
                s = t(n, i),
                f = s.getContext("2d");
            f.drawImage(r, 0, 0, n, i);
            const c = f.getImageData(0, 0, n, i).data;
            let l = n,
                m = i,
                g = -1,
                h = -1;
            for (let t = 0; t < i; t++)
                for (let e = 0; e < n; e++) c[4 * (t * n + e) + 3] > 12 && (e < l && (l = e), e > g && (g = e), t < m && (m = t), t > h && (h = t));
            if (g < l || h < m) throw new Error("Subjek foto tidak terdeteksi setelah background dihapus");
            l = Math.max(0, l - 5), m = Math.max(0, m - 5), g = Math.min(n - 1, g + 5), h = Math.min(i - 1, h + 5);
            const d = t(g - l + 1, h - m + 1);
            return d.getContext("2d").drawImage(s, -l, -m), d
        }(i), m = d.dirname(n), g = await async function(t) {
            const e = await fetch("https://cdn.yonz.cloud/api/yz/my5h95awfd92.mp4", {
                signal: AbortSignal.timeout(6e4)
            });
            if (!e.ok) throw new Error(`Gagal mengambil audio (HTTP ${e.status})`);
            if (Number(e.headers.get("content-length") || 0) > b) throw new Error("Ukuran audio melebihi batas 40 MB");
            const a = Buffer.from(await e.arrayBuffer());
            if (!a.length) throw new Error("Server audio mengirim file kosong");
            if (a.length > b) throw new Error("Ukuran audio melebihi batas 40 MB");
            const r = d.join(t, "music.mp4");
            return await c(r, a), r
        }(m);
    await async function(e, a, o) {
        const n = ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1080x1080", "-r", "24", "-i", "pipe:0", "-i", a, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-af", "apad", "-t", String(14.5), "-movflags", "+faststart", o],
            i = r(y(), n, {
                stdio: ["pipe", "ignore", "pipe"]
            });
        let s = "",
            f = !1,
            c = !1;
        i.stderr.on("data", t => {
            s = (s + t.toString()).slice(-2500)
        }), i.stdin.on("error", () => {});
        const l = new Promise((t, e) => {
                i.once("error", e), i.once("close", (e, a) => {
                    f = !0, t({
                        code: e,
                        signal: a
                    })
                })
            }),
            m = setTimeout(() => {
                c = !0, f || i.kill("SIGKILL")
            }, 24e4);
        try {
            const a = t(p, p).getContext("2d"),
                r = Math.round(348);
            for (let t = 0; t < r && !f; t++) {
                drawScene(a, t / 24, e);
                const r = a.getImageData(0, 0, p, p).data,
                    o = Buffer.from(r.buffer, r.byteOffset, r.byteLength);
                i.stdin.write(o) || await Promise.race([new Promise(t => i.stdin.once("drain", t)), l])
            }
            i.stdin.destroyed || i.stdin.end();
            const o = await l;
            if (c) throw new Error("Proses render melewati batas waktu 4 menit");
            if (0 !== o.code) {
                const t = M(s, 500);
                throw new Error("FFmpeg gagal" + (t ? `: ${t}` : ` (kode ${o.code??o.signal})`))
            }
        } catch (t) {
            throw f || i.kill("SIGKILL"), i.stdin.destroyed || i.stdin.destroy(), await l.catch(() => {}), t
        } finally {
            clearTimeout(m)
        }
    }(f, g, n)
}
export default {
    run: async (t, e) => {
        const a = t.quoted && /^image\//i.test(t.quoted.mime || "") ? t.quoted : t,
            r = !1 === t.isPrefix ? "" : t.prefix || ".";
        if (!/^image\//i.test(a.mime || "")) return t.reply(`Kirim atau balas foto dengan *${r}tocooking*`);
        const o = await i(d.join(h(), "tocooking-"));
        try {
            try {
                await e.sendReact(t.chat, "🕒", t.key)
            } catch {}
            const r = await a.download();
            if (!r) throw new Error("Foto gagal diunduh");
            const n = d.join(o, "tocooking.mp4");
            await renderCooking(r, n);
            const i = await f(n);
            if (!i.length) throw new Error("Video hasil render kosong");
            const s = ["🍳 *TO COOKING HD*", "", "• Resolusi: *1080 × 1080*", "• Frame rate: *24 FPS*", "• Durasi: *14.5 detik*", `• Ukuran: *${(i.length/1048576).toFixed(2)} MB*`].join("\n");
            await e.sendMessage(t.chat, {
                video: i,
                mimetype: "video/mp4",
                caption: s
            }, {
                quoted: t
            });
            try {
                await e.sendReact(t.chat, "✅", t.key)
            } catch {}
        } catch (a) {
            console.error("[TOCOOKING]", a);
            try {
                await e.sendReact(t.chat, "❌", t.key)
            } catch {}
            await t.reply(`✗ ToCooking gagal: ${M(a?.message||a,700)}`)
        } finally {
            await g(o, {
                recursive: !0,
                force: !0
            }).catch(() => {})
        }
    },
    cmd: "tocooking",
    alias: ["cooking"],
    use: "balas foto",
    type: "maker",
    premium: !0,
    location: "plugins/maker/tocooking.js"
};
