// plugins/maker/buyburger.js
/*
 * Nama Plugins: buyburger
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
    spawn as o
} from "node:child_process";
import {
    mkdtemp as n,
    mkdir as r,
    readFile as i,
    writeFile as s,
    rename as f,
    access as c,
    rm as l
} from "node:fs/promises";
import {
    tmpdir as d
} from "node:os";
import m from "node:path";
const u = 1080,
    g = {
        burger: "https://cdn.yonz.cloud/api/yz/my8d7rb5d236.png",
        drink: "https://cdn.yonz.cloud/api/yz/my8d6jm3f585.png",
        dining: "https://cdn.yonz.cloud/api/yz/my8bwu4l9fa6.png",
        counter: "https://cdn.yonz.cloud/api/yz/my8bypj3a6a0.jpg"
    },
    h = t => c(t).then(() => !0, () => !1);
async function p(a) {
    const o = await async function(a) {
        const o = await e(a),
            n = t(o.width, o.height);
        return n.getContext("2d").drawImage(o, 0, 0), n.toBuffer("image/png")
    }(a);
    try {
        return await async function(t) {
            const e = new FormData;
            e.append("reqtype", "fileupload"), e.append("time", "1h"), e.append("fileToUpload", new Blob([t], {
                type: "image/png"
            }), "foto.png");
            const a = await fetch("https://litterbox.catbox.moe/resources/internals/api.php", {
                    method: "POST",
                    body: e,
                    signal: AbortSignal.timeout(6e4)
                }),
                o = (await a.text()).trim();
            if (!o.startsWith("https://")) throw new Error("Upload foto gagal");
            const n = await fetch("https://apiii-xrina.my.id/tools/removebg?url=" + encodeURIComponent(o), {
                signal: AbortSignal.timeout(9e4)
            });
            if (!n.ok) throw new Error("HTTP " + n.status);
            if (/^image\//i.test(n.headers.get("content-type") || "")) return Buffer.from(await n.arrayBuffer());
            const r = JSON.stringify(await n.json()).match(/https?:\/\/[^"\\]+/g)?.find(t => t !== o);
            if (!r) throw new Error("API tidak mengembalikan gambar");
            return Buffer.from(await (await fetch(r, {
                signal: AbortSignal.timeout(6e4)
            })).arrayBuffer())
        }(o)
    } catch (t) {
        console.warn("[REMOVEBG] API Riin gagal:", t.message);
        const {
            removeBackground: e
        } = await (import("@imgly/background-removal-node")), a = await e(new Blob([o], {
            type: "image/png"
        }));
        return Buffer.from(await a.arrayBuffer())
    }
}
async function w(a) {
    const o = await e(a),
        n = Math.min(1, 1200 / Math.max(o.width, o.height)),
        r = Math.round(o.width * n),
        i = Math.round(o.height * n),
        s = t(r, i),
        f = s.getContext("2d");
    f.drawImage(o, 0, 0, r, i);
    const c = f.getImageData(0, 0, r, i).data;
    let l = r,
        d = i,
        m = 0,
        u = 0;
    for (let t = 0; t < i; t++)
        for (let e = 0; e < r; e++) c[4 * (t * r + e) + 3] > 20 && (l = Math.min(l, e), d = Math.min(d, t), m = Math.max(m, e), u = Math.max(u, t));
    if (m <= l || u <= d) throw new Error("Orangnya gak kedeteksi. Pakai foto yang wajahnya jelas.");
    const g = t(m - l + 1, u - d + 1);
    return g.getContext("2d").drawImage(s, -l, -d), g
}
async function y(t) {
    const e = m.join(d(), "buyburger-assets", m.basename(t));
    if (await h(e)) return e;
    try {
        await r(m.dirname(e), {
            recursive: !0
        });
        const a = await fetch(t, {
            headers: {
                "user-agent": "Mozilla/5.0"
            },
            signal: AbortSignal.timeout(6e4)
        });
        if (!a.ok) throw new Error("HTTP " + a.status);
        return await s(e + ".part", Buffer.from(await a.arrayBuffer())), await f(e + ".part", e), e
    } catch (e) {
        return console.warn("[BUYBURGER] gagal diunduh:", t, e.message), null
    }
}

function b(t, e, a, o, n, r, i = 0) {
    t.fillStyle = r, t.beginPath(), t.roundRect(e, a, o, n, i), t.fill()
}

function x(t, e, a, o, n) {
    t.font = `${n}px CookEmoji`, t.textAlign = "center", t.textBaseline = "middle", t.fillStyle = "#000", t.fillText(e, a, o)
}

function B(t, e, a, o, n, r, i = 0) {
    t.font = `bold ${n}px sans-serif`, t.textAlign = "center", t.textBaseline = "middle", i && (t.lineJoin = "round", t.lineWidth = i, t.strokeStyle = "#111", t.strokeText(e, a, o)), t.fillStyle = r, t.fillText(e, a, o)
}

function k(t) {
    b(t, 0, 0, u, 620, "#e9c99a"), b(t, 0, 620, u, 460, "#8b5a35"), b(t, 0, 0, u, 110, "#f2e3c6");
    for (let e = 90; e < u; e += 225) b(t, e, 45, 90, 24, "#fffbe8", 12);
    b(t, 0, 110, 330, 700, "#3b2a22"), B(t, "JOOO", 165, 250, 76, "#ffc93c"), B(t, "BURGER", 165, 325, 58, "#ffc93c"), x(t, "🍔", 165, 440, 120), b(t, 390, 170, 650, 390, "#5b4636", 10);
    for (let e = 0; e < 4; e++) b(t, 408 + 157 * e, 188, 143, 354, "#cfe6ea", 4);
    for (const e of [90, 430, 790]) b(t, e + 20, 640, 190, 150, "#c8382c", 40), b(t, e - 20, 745, 270, 36, "#f0d3a4", 16), b(t, e + 100, 778, 28, 150, "#3b2a22")
}

function M(t) {
    b(t, 0, 0, u, u, "#2a2624"), B(t, "JOOO BURGER", 540, 85, 110, "#fff"), [
        ["🍔", "Burger"],
        ["🍟", "Kentang"],
        ["🍗", "Ayam"],
        ["🥤", "Soda"]
    ].forEach(([e, a], o) => {
        b(t, 35 + 255 * o, 180, 240, 250, "#fff4dc", 16), x(t, e, 155 + 255 * o, 285, 140), B(t, a, 155 + 255 * o, 395, 40, "#b3261e")
    }), b(t, 0, 450, u, 390, "#5d5a58");
    for (let e = 60; e < u; e += 200) b(t, e, 480, 150, 330, "#77736f", 12)
}
const R = [{
        from: 0,
        text: "I"
    }, {
        from: .45,
        text: "I WANT"
    }, {
        from: 1.1,
        text: "A HAMBURGER",
        food: "🍔"
    }, {
        from: 2.45,
        text: "PLEASE SIR!"
    }, {
        from: 3.1,
        text: "A HAMBURGER!",
        food: "🍔"
    }, {
        from: 4.45,
        cashier: !0
    }, {
        from: 6.45,
        text: "HAMBURGER",
        food: "🍔"
    }, {
        from: 7.45,
        text: "AND SODA :3",
        food: "🥤"
    }],
    E = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

function A(t, e, a, o, n, r) {
    const i = Math.min(n / e.height, 860 / e.width),
        s = e.width * i * (1 + .006 * Math.sin(4 * r)),
        f = e.height * i * (1 - .006 * Math.sin(4 * r));
    t.drawImage(e, a - s / 2, o - f, s, f)
}
export function drawScene(t, e, a, o, n) {
    let r = 0;
    for (; r + 1 < R.length && e >= R[r + 1].from;) r++;
    const i = R[r],
        s = e - i.from;
    if (i.cashier) {
        t.save();
        const a = 1 + .05 * E(s / 2);
        t.translate(540, 540), t.scale(a, a), t.translate(-540, -540), t.drawImage(n.counter, 0, 0, u, u), A(t, o, 540, 900, 650, e), n.customCounter ? t.drawImage(n.counter, 0, 840, u, 240, 0, 840, u, 240) : (b(t, 0, 840, u, 240, "#c98a3f"), b(t, 0, 840, u, 34, "#f3d49b")), t.restore(), B(t, ".".repeat(1 + Math.floor(3 * s) % 3), 850, 420, 110, "#fff", 14)
    } else t.drawImage(n.dining, 0, 0, u, u), A(t, a, 560, 1010, 800, e), n.customDining || b(t, 0, 990, u, 90, "#3b2a22"), i.food && function(t, e, a, o) {
        const n = E(a);
        t.save(), t.translate(810, 270), t.scale(n, n), t.fillStyle = "#fff", t.strokeStyle = "#222", t.lineWidth = 6;
        const r = [
                [-200, 230, 22],
                [-160, 170, 36]
            ],
            i = [
                [0, 0, 160],
                [-130, 20, 95],
                [130, 20, 95],
                [-70, -100, 100],
                [80, -95, 100],
                [0, 100, 100]
            ];
        for (const [e, a, o] of [...r, ...i]) t.beginPath(), t.arc(e, a, o, 0, 2 * Math.PI), t.stroke(), t.fill();
        for (const [e, a, o] of i) t.beginPath(), t.arc(e, a, o - 5, 0, 2 * Math.PI), t.fill();
        if (o) {
            const e = Math.min(230 / o.width, 230 / o.height),
                a = o.width * e,
                n = o.height * e;
            t.globalCompositeOperation = "multiply", t.drawImage(o, -a / 2, -n / 2, a, n)
        } else x(t, e, 0, 0, 210);
        t.restore()
    }(t, i.food, R[r - 1]?.food === i.food ? 1 : s / .3, "🍔" === i.food ? n.burger : n.drink), B(t, i.text, 540, 960 + 18 * (1 - E(s / .18)), 82, "#fff", 16);
    e > 8.75 && (t.globalAlpha = .85 * Math.min(1, (e - 8.75) / .35), b(t, 0, 0, u, u, "#000"), t.globalAlpha = 1)
}

function S(e, a) {
    const o = t(u, u);
    return e ? function(t, e) {
        const a = Math.max(u / e.width, u / e.height),
            o = e.width * a,
            n = e.height * a;
        t.drawImage(e, (u - o) / 2, (u - n) / 2, o, n)
    }(o.getContext("2d"), e) : a(o.getContext("2d")), o
}
export async function renderBurger(n, c, b) {
    await async function() {
        if (a.has("CookEmoji")) return;
        let t = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf";
        if (!await h(t)) {
            const e = m.join(d(), "tocooking-font");
            if (t = m.join(e, "emoji.ttf"), !await h(t)) {
                await r(e, {
                    recursive: !0
                });
                const a = await fetch("https://cdn.jsdelivr.net/gh/googlefonts/noto-emoji@v2.047/fonts/NotoColorEmoji.ttf", {
                    signal: AbortSignal.timeout(18e4)
                });
                if (!a.ok) throw new Error("Gagal mengunduh font emoji");
                await s(t + ".part", Buffer.from(await a.arrayBuffer())), await f(t + ".part", t)
            }
        }
        a.registerFromPath(t, "CookEmoji")
    }();
    const x = await w(await p(n)),
        B = await w(await p(c)),
        [R, E, A, j] = await Promise.all(["burger", "drink", "dining", "counter"].map(t => async function(t) {
            const a = await y(t);
            if (!a) return null;
            try {
                return await e(await i(a))
            } catch (e) {
                return console.warn("[BUYBURGER] bukan gambar:", t, e.message), await l(a, {
                    force: !0
                }), null
            }
        }(g[t]))),
        I = {
            burger: R,
            drink: E,
            customDining: Boolean(A),
            customCounter: Boolean(j),
            dining: S(A, k),
            counter: S(j, M)
        },
        v = await y("https://cdn.yonz.cloud/api/yz/my8ax2x084cb.mp4"),
        P = ["-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1080x1080", "-r", "60", "-i", "pipe:0"];
    v && P.push("-i", v, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "128k", "-af", "apad"), P.push("-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-t", "9.1", "-movflags", "+faststart", b);
    const U = o("ffmpeg", P);
    let C = "";
    U.stderr.on("data", t => {
        C = (C + t).slice(-2e3)
    }), U.stdin.on("error", () => {});
    const D = new Promise((t, e) => {
            U.on("error", e), U.on("close", t)
        }),
        G = setTimeout(() => U.kill("SIGKILL"), 42e4),
        O = t(u, u).getContext("2d");
    for (let t = 0; t < Math.round(546) && null === U.exitCode && !U.killed; t++) {
        drawScene(O, t / 60, x, B, I);
        const e = Buffer.from(O.getImageData(0, 0, u, u).data.buffer);
        U.stdin.write(e) || await Promise.race([new Promise(t => U.stdin.once("drain", t)), D])
    }
    U.stdin.end();
    const T = await D;
    if (clearTimeout(G), 0 !== T) throw new Error("FFmpeg: " + (C.slice(-200) || "proses dihentikan"))
}
const j = new Map;
export default {
    run: async (t, e) => {
        const a = t.quoted && /^image\//i.test(t.quoted.mime || "") ? t.quoted : t,
            o = !1 === t.isPrefix ? "" : t.prefix || ".",
            r = `${t.chat}|${t.sender}`;
        if (!/^image\//i.test(a.mime || "")) return t.reply(`1️⃣ Balas foto *pembeli* dengan ${o}buyburger\n2️⃣ Balas foto *kasir* dengan ${o}buyburger`);
        const s = await a.download();
        if (!s) return t.reply("✗ Foto gagal diunduh.");
        const f = j.get(r);
        if (!f || Date.now() - f.at > 3e5) return j.set(r, {
            photo: s,
            at: Date.now()
        }), t.reply(`✅ Foto pembeli disimpan.\nSekarang balas foto *kasir* dengan *${o}buyburger* (maks. 5 menit).`);
        j.delete(r), await e.sendReact(t.chat, "🕒", t.key);
        const c = await n(m.join(d(), "buyburger-"));
        try {
            const a = m.join(c, "out.mp4");
            await renderBurger(f.photo, s, a);
            const o = await i(a),
                n = `*B U Y  H A M B U R G E R  HD*\n\n┌─ *Detail Render*\n│ ◦ Mode : *MP4 HD (2 Foto)*\n│ ◦ Resolusi : *1080×1080 (HD)*\n│ ◦ Frame : *60 FPS*\n│ ◦ Durasi : *9.1s*\n│ ◦ Ukuran : *${(o.length/1048576).toFixed(2)} MB*\n└────`;
            await e.sendMessage(t.chat, {
                video: o,
                mimetype: "video/mp4",
                caption: n
            }, {
                quoted: t
            }), await e.sendReact(t.chat, "✅", t.key)
        } catch (a) {
            console.error("[BUYBURGER]", a), await e.sendReact(t.chat, "❌", t.key), await t.reply("✗ Gagal: " + a.message)
        } finally {
            await l(c, {
                recursive: !0,
                force: !0
            })
        }
    },
    cmd: "buyburger",
    alias: ["buyhamburger"],
    use: "balas foto",
    type: "maker",
    premium: !0,
    limit: 2,
    location: "plugins/maker/buyburger.js"
};
