// plugins/maker/bratgif2.js
/*
 * Nama Plugins: bratgif2
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    createCanvas as e,
    loadImage as t,
    GlobalFonts as n
} from "@napi-rs/canvas";
import a from "node:fs";
import r from "node:path";
import {
    spawn as o,
    execSync as i
} from "node:child_process";
import {
    tmpdir as s
} from "node:os";
const f = r.join(s(), "bratvid-cache");
a.mkdirSync(f, {
    recursive: !0
});
const c = r.join(f, "impact.ttf"),
    l = process.env.EMOJI_URL ?? "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@16.0.0/img/apple/64/{code}.png",
    p = r.join(f, "emoji-cache");
let u = !1;
const h = {
        black: ["#000000", "#ffffff"],
        white: ["#ffffff", "#000000"],
        green: ["#8ace00", "#000000"],
        pink: ["#ffb6d9", "#000000"],
        blue: ["#87ceeb", "#000000"],
        sky: ["#87ceeb", "#000000"],
        cyan: ["#7fdbff", "#000000"],
        red: ["#ff5252", "#ffffff"],
        maroon: ["#800000", "#ffffff"],
        orange: ["#ffa500", "#000000"],
        yellow: ["#ffe66d", "#000000"],
        purple: ["#b19cd9", "#000000"],
        violet: ["#8a2be2", "#ffffff"],
        lavender: ["#e6e6fa", "#000000"],
        mint: ["#a8e6cf", "#000000"],
        teal: ["#008080", "#ffffff"],
        navy: ["#001f3f", "#ffffff"],
        olive: ["#808000", "#ffffff"],
        gray: ["#cccccc", "#000000"],
        grey: ["#cccccc", "#000000"],
        brown: ["#8b6f47", "#ffffff"],
        peach: ["#ffdab9", "#000000"],
        coral: ["#ff7f50", "#000000"]
    },
    m = Object.keys(h).join("|"),
    d = new RegExp(`-{1,2}(${m}|blur=\\d)\\b`, "gi"),
    g = "0:0 .1:.35 .25:.95 .38:.35 .45:.05 .52:.05 .6:.35 .75:.95 .88:.35 1:0".split(" ").map(e => e.split(":").map(Number)),
    y = 1e3,
    w = 70,
    b = 860;
async function k(e, t) {
    const n = await fetch(e);
    if (!n.ok) throw new Error(`${n.status} ${e}`);
    a.writeFileSync(t, Buffer.from(await n.arrayBuffer()))
}
async function x(e) {
    a.mkdirSync(p, {
        recursive: !0
    });
    const n = Array.from(e, e => e.codePointAt(0).toString(16).padStart(4, "0")).join("-");
    for (const e of new Set([n, n.replaceAll("-fe0f", "")])) {
        const n = r.join(p, `${e}.png`);
        try {
            return a.existsSync(n) || await k(l.replace("{code}", e), n), await t(n)
        } catch {}
    }
    return null
}
const v = new Intl.Segmenter(void 0, {
        granularity: "grapheme"
    }),
    j = e => /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u.test(e);

function S(e) {
    const t = [];
    for (const {
            segment: n
        }
        of v.segment(e)) {
        const e = j(n),
            a = t.at(-1);
        e || !a || a.em ? t.push({
            s: n,
            em: e
        }) : a.s += n
    }
    return t
}
const $ = (e, t = 1.4) => {
        const n = e - 1;
        return 1 + n * n * ((t + 1) * n + t)
    },
    M = {
        on: !1,
        scale: 0,
        alpha: 0
    },
    E = {
        on: !0,
        scale: 1,
        alpha: 1
    };

function I(e) {
    if (e < 0) return M;
    if (e >= 28) return E;
    const t = e / 27;
    return {
        on: !0,
        scale: .2 + .8 * $(t),
        alpha: Math.min(1, 1.8 * t)
    }
}

function _({
    fs: t,
    words: n
}, a, {
    theme: r,
    blur: o
}, {
    pose: i,
    sheen: s
}) {
    const [f, c] = h[r] ?? h.white, l = e(y, y), p = l.getContext("2d");
    if (p.fillStyle = f, p.fillRect(0, 0, y, y), p.beginPath(), p.rect(w, w, b, b), p.clip(), p.fillStyle = c, p.font = `${t}px Impact`, p.textAlign = "left", p.textBaseline = "top", o > 0 && (p.filter = `blur(${o}px)`), n.forEach((e, n) => {
            const {
                on: r,
                scale: o,
                alpha: s
            } = i(n);
            if (!r) return;
            const f = e.x + e.w / 2,
                c = e.y + t / 2;
            p.globalAlpha = Math.max(0, Math.min(1, s)), p.setTransform(o, 0, 0, o, f * (1 - o), c * (1 - o));
            let l = e.x;
            for (const n of e.runs) {
                const r = n.em && a.get(n.s);
                r ? p.drawImage(r, l, e.y, t, t) : p.fillText(n.s, l, e.y), l += n.em ? t : p.measureText(n.s).width
            }
        }), p.setTransform(1, 0, 0, 1, 0, 0), p.globalAlpha = 1, s > 0 && s <= 1) {
        const e = w + b * (2.8 * s - 1),
            t = p.createLinearGradient(e, e, e + 817, e + 817);
        for (const [e, n] of g) t.addColorStop(e, `rgba(255,255,255,${n})`);
        p.fillStyle = t, p.fillRect(w, w, b, b)
    }
    return l
}
const T = Object.keys(h).join(", ");

function B(e, t) {
    return `Contoh: ${e.example(t,"anjay alok -green")}\n\n🎨 *Warna* (boleh 1 atau 2 strip):\n${T}\n\n💧 *Blur*: -blur=1 s/d -blur=3\n📝 Contoh: .${t} halo dunia -pink -blur=1`
}
export default {
    run: async (t, s, {
        func: f,
        cfg: l,
        packname: p,
        author: m,
        users: g
    }) => {
        if (u) return g && g.limit && (g.limit += 3), t.reply("✦ Masih ada proses yang sedang berjalan, mohon tunggu hingga selesai.");
        let v = "";
        if (t.args.length >= 1 ? v = t.args.join(" ") : t.quoted && t.quoted.text && (v = t.quoted.text), !v) return t.reply(B(f, t.cmd));
        let j = "white",
            $ = 0;
        const T = v.replace(d, (e, t) => {
            const n = t.toLowerCase();
            return n.startsWith("blur=") ? $ = Math.max(0, Math.min(3, Number(n.split("=")[1]) || 0)) : h[n] && (j = n), ""
        }).replace(/\s+/g, " ").trim();
        if (!T) return t.reply(B(f, t.cmd));
        if (T.includes("ㅤ")) return t.reply("✗ Dilarang menggunakan tanda aneh (spasi khusus) dalam teks.");
        if (T.length > 250) return t.reply("✗ Maksimal *250* karakter!");
        let P, A;
        s.sendReact(t.chat, "🕒", t.key), u = !0;
        try {
            const f = l.path.trash;
            a.mkdirSync(f, {
                recursive: !0
            }), P = r.join(f, `bratvid_${Date.now()}.mp4`), A = r.join(f, `bratsticker_${Date.now()}.webp`), await async function(t, r, {
                theme: i = "white",
                blur: s = 0,
                hold: f = 1.5
            } = {}) {
                a.existsSync(c) || await k("https://cdn.jsdelivr.net/gh/Napoleon-Fibonacci/assets@main/font/impact.ttf", c), n.registerFromPath(c, "Impact");
                const l = String(t).trim().split(/\s+/).filter(Boolean).join(" ");
                if (!l) throw new Error("Teks kosong");
                const p = function(e, t) {
                        const n = t.split(" ").map(S),
                            a = 780,
                            r = t => n.map(n => ((e, t, n) => (e.font = `${n}px Impact`, t.reduce((t, a) => t + (a.em ? n : e.measureText(a.s).width), 0)))(e, n, t)),
                            o = t => (e.font = `${t}px Impact`, e.measureText(" ").width),
                            i = (e, t) => {
                                const n = o(t),
                                    r = [
                                        []
                                    ];
                                let i = 0;
                                return e.forEach((e, t) => {
                                    const o = r.at(-1);
                                    o.length && i + n + e > a ? (r.push([t]), i = e) : (i = o.length ? i + n + e : e, o.push(t))
                                }), r
                            },
                            s = function(e, t, n) {
                                let a = e;
                                for (; e <= t;) {
                                    const r = e + t >> 1;
                                    n(r) ? (a = r, e = r + 1) : t = r - 1
                                }
                                return a
                            }(10, 700, e => {
                                const t = r(e);
                                return Math.max(...t) <= a && i(t, e).length * (e + 15) - 15 <= a
                            }),
                            f = r(s),
                            c = i(f, s),
                            l = o(s);
                        let p = w + (b - (c.length * (s + 15) - 15)) / 2;
                        const u = [];
                        return c.forEach((e, t) => {
                            const r = t < c.length - 1 && e.length > 1 ? (a - e.reduce((e, t) => e + f[t], 0)) / (e.length - 1) : l;
                            let o = 110;
                            for (const t of e) u.push({
                                runs: n[t],
                                w: f[t],
                                x: o,
                                y: p
                            }), o += f[t] + r;
                            p += s + 15
                        }), {
                            fs: s,
                            words: u
                        }
                    }(e(y, y).getContext("2d"), l),
                    u = new Set(p.words.flatMap(e => e.runs.filter(e => e.em).map(e => e.s))),
                    h = new Map(await Promise.all([...u].map(async e => [e, await x(e)]))),
                    m = {
                        theme: i,
                        blur: [0, 1, 2, 3].includes(s) ? s : 0
                    },
                    d = function(e) {
                        const t = o("ffmpeg", ["-y", "-f", "image2pipe", "-vcodec", "png", "-framerate", String(60), "-i", "-", "-vf", "fps=60,scale=1000:1000", "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", e], {
                            stdio: ["pipe", "ignore", "pipe"]
                        });
                        let n = "";
                        t.stderr.on("data", e => {
                            n += e
                        }), t.stdin.on("error", () => {});
                        const a = new Promise((e, a) => {
                            t.on("error", a), t.on("close", t => 0 === t ? e() : a(new Error(`ffmpeg gagal (${t}): ${n.slice(-300)}`)))
                        });
                        return {
                            push: e => new Promise(n => t.stdin.write(e, () => n())),
                            finish: () => (t.stdin.end(), a)
                        }
                    }(r),
                    g = async e => [await _(p, h, m, e).encode("png"), e.repeat];
                try {
                    for await (const [e, t] of async function*(e, t) {
                        const n = [];
                        for (const a of e) n.push(t(a)), n.length >= 6 && (yield await n.shift());
                        for (; n.length;) yield await n.shift()
                    }(function*(e, t) {
                        yield {
                            pose: () => M,
                            sheen: 0,
                            repeat: Math.round(9)
                        };
                        const n = 5 * (e - 1) + 28;
                        for (let e = 0; e < n; e++) yield {
                            pose: t => I(e - 5 * t),
                            sheen: (e + 1) / n,
                            repeat: 1
                        };
                        for (let e = 1; e <= 38; e++) yield {
                            pose: () => E,
                            sheen: e / 38,
                            repeat: 1
                        };
                        yield {
                            pose: () => E,
                            sheen: 0,
                            repeat: Math.round(60 * t)
                        }
                    }(p.words.length, f), g)) for (let n = 0; n < t; n++) await d.push(e)
                } catch (e) {
                    throw await d.finish().catch(() => {}), e
                }
                return await d.finish(), r
            }(T, P, {
                theme: j,
                blur: $,
                hold: 1.5
            }), i(`ffmpeg -y -i "${P}" -vf "fps=15,scale=320:320:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2:color=0x00000000" -c:v libwebp -lossless 0 -q:v 60 -an -loop 0 -t 4 "${A}"`, {
                stdio: "inherit"
            });
            const u = a.readFileSync(A);
            await s.sendSticker(t.chat, u, t, {
                packname: p,
                author: m,
                expiration: t.expiration
            })
        } catch (e) {
            console.error("✗ Terjadi kesalahan pada Brat GIF Maker:", e), await t.reply(`✗ Terjadi kesalahan saat membuat stiker Brat GIF: ${e.message}`)
        } finally {
            u = !1;
            for (const e of [P, A])
                if (e && a.existsSync(e)) try {
                    a.unlinkSync(e)
                } catch {}
        }
    },
    cmd: "bratgif2",
    alias: ["bgif2", "bratvid2"],
    use: "teks (minimal 1 kata) + flag warna opsional",
    type: "maker",
    premium: !0,
    limit: 3,
    restrict: !0,
    location: "plugins/maker/bratgif2.js"
};
