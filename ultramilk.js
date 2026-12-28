// plugins/maker/ultramilk.js
/*
 * Nama Plugins: ultramilk
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    createCanvas as a,
    loadImage as t
} from "@napi-rs/canvas";
import {
    readFile as e,
    access as r
} from "node:fs/promises";
import o from "node:path";
const i = {
        chocolate: {
            label: "Chocolate",
            url: "https://cdn.yonz.cloud/api/yz/my6wpsli76a3.webp",
            local: ["media/ultramilk-chocolate.webp", "media/chocolate.webp"]
        },
        strawberry: {
            label: "Strawberry",
            url: "https://cdn.yonz.cloud/api/yz/my6wp53lad5f.webp",
            local: ["media/ultramilk-strawberry.webp", "media/strawberry.webp"]
        },
        mocca: {
            label: "Mocca",
            url: "https://cdn.yonz.cloud/api/yz/my6wok652c3d.webp",
            local: ["media/ultramilk-mocca.webp", "media/mocca.webp"]
        },
        taro: {
            label: "Taro",
            url: "https://cdn.yonz.cloud/api/yz/my6wnym17200.webp",
            local: ["media/ultramilk-taro.webp", "media/taro.webp"]
        },
        caramel: {
            label: "Caramel",
            url: "https://cdn.yonz.cloud/api/yz/my6wn1gud087.webp",
            local: ["media/ultramilk-caramel.webp", "media/caramel.webp"]
        },
        fullcream: {
            label: "Fullcream",
            url: "https://cdn.yonz.cloud/api/yz/my6wmeg03d40.webp",
            local: ["media/ultramilk-fullcream.webp", "media/fullcream.webp"]
        }
    },
    l = .015;
async function n(a) {
    return r(a).then(() => !0, () => !1)
}
async function c(a) {
    const t = await fetch(a, {
        signal: AbortSignal.timeout(45e3)
    });
    if (!t.ok) throw new Error(`HTTP ${t.status}`);
    return Buffer.from(await t.arrayBuffer())
}
async function s(e) {
    const r = await t(e),
        o = Math.min(1, 1600 / Math.max(r.width, r.height)),
        i = a(Math.round(r.width * o), Math.round(r.height * o));
    i.getContext("2d").drawImage(r, 0, 0, i.width, i.height);
    const l = i.toBuffer("image/png");
    try {
        const a = new FormData;
        a.append("file", new Blob([l], {
            type: "image/png"
        }), "foto.png");
        const t = await fetch("https://apiii-xrina.my.id/tools/removebg", {
                method: "POST",
                body: a,
                signal: AbortSignal.timeout(6e4)
            }),
            e = t.headers.get("content-type") || "";
        if (t.ok && e.includes("image/")) return Buffer.from(await t.arrayBuffer());
        if (t.ok && e.includes("application/json")) {
            const a = await t.json(),
                e = a?.result?.url || a?.url || a?.result;
            if ("string" == typeof e && e.startsWith("http")) return c(e);
            if ("string" == typeof e) return Buffer.from(e.replace(/^data:image\/\w+;base64,/, ""), "base64")
        }
        throw new Error("API Rin gagal")
    } catch {
        try {
            const a = new FormData;
            a.append("file", new Blob([l], {
                type: "image/png"
            }), "foto.png");
            const t = await fetch("https://xmz-rmvbg.vercel.app/api/remove", {
                    method: "POST",
                    body: a,
                    signal: AbortSignal.timeout(6e4)
                }),
                e = await t.json();
            if (e?.success && e?.result) return Buffer.from(e.result, "base64");
            throw new Error("Fallback gagal")
        } catch {
            const {
                removeBackground: a
            } = await (import("@imgly/background-removal-node")), t = await a(new Blob([l], {
                type: "image/png"
            }));
            return Buffer.from(await t.arrayBuffer())
        }
    }
}
async function d(e) {
    const r = await t(e),
        o = a(r.width, r.height),
        i = o.getContext("2d");
    i.drawImage(r, 0, 0);
    const l = i.getImageData(0, 0, r.width, r.height).data;
    let n = r.width,
        c = r.height,
        s = 0,
        d = 0;
    for (let a = 0; a < r.height; a++)
        for (let t = 0; t < r.width; t++) l[4 * (a * r.width + t) + 3] > 16 && (t < n && (n = t), a < c && (c = a), t > s && (s = t), a > d && (d = a));
    if (s <= n || d <= c) return o;
    const m = a(s - n + 1, d - c + 1);
    return m.getContext("2d").drawImage(o, -n, -c), m
}
async function m(a, r) {
    const l = i[a] || i.chocolate;
    for (const a of l.local || []) {
        const i = o.join(r, a);
        if (await n(i)) return t(await e(i))
    }
    return t(await c(l.url))
}
export async function renderUltramilk(t, e, r = process.cwd()) {
    const [o, i] = await Promise.all([m(e, r), s(t).then(d)]), n = a(o.width, o.height), c = n.getContext("2d");
    c.drawImage(o, 0, 0);
    const h = .34 * o.width,
        u = .3 * o.height,
        w = 1 * Math.min(h / i.width, u / i.height),
        g = Math.max(1, Math.round(i.width * w)),
        f = Math.max(1, Math.round(i.height * w)),
        p = a(g, f),
        b = p.getContext("2d");
    b.drawImage(i, 0, 0, g, f);
    b.save(), b.globalCompositeOperation = "source-atop", b.globalAlpha = .05, b.fillStyle = {
        strawberry: "rgba(255, 185, 210, 1)",
        chocolate: "rgba(190, 130, 90, 1)",
        mocca: "rgba(180, 135, 105, 1)",
        taro: "rgba(210, 175, 235, 1)",
        caramel: "rgba(220, 175, 110, 1)",
        fullcream: "rgba(245, 240, 220, 1)"
    } [e] || "rgba(255, 220, 210, 1)", b.fillRect(0, 0, g, f), b.restore();
    const y = a(g, f),
        k = y.getContext("2d");
    k.fillStyle = "#ffffff", k.fillRect(0, 0, g, f);
    {
        const a = Math.max(1, Math.round(.07 * f)),
            t = k.createLinearGradient(0, f - a, 0, f);
        t.addColorStop(0, "rgba(0,0,0,0)"), t.addColorStop(1, "rgba(0,0,0,1)"), k.save(), k.globalCompositeOperation = "destination-out", k.fillStyle = t, k.fillRect(0, f - a, g, a), k.restore()
    } {
        const a = Math.max(1, Math.round(g * l)),
            t = Math.max(1, Math.round(f * l));
        k.save(), k.globalCompositeOperation = "destination-out";
        const e = k.createLinearGradient(0, 0, a, 0);
        e.addColorStop(0, "rgba(0,0,0,1)"), e.addColorStop(1, "rgba(0,0,0,0)"), k.fillStyle = e, k.fillRect(0, 0, a, f);
        const r = k.createLinearGradient(g - a, 0, g, 0);
        r.addColorStop(0, "rgba(0,0,0,0)"), r.addColorStop(1, "rgba(0,0,0,1)"), k.fillStyle = r, k.fillRect(g - a, 0, a, f);
        const o = k.createLinearGradient(0, 0, 0, t);
        o.addColorStop(0, "rgba(0,0,0,1)"), o.addColorStop(1, "rgba(0,0,0,0)"), k.fillStyle = o, k.fillRect(0, 0, g, t), k.restore()
    }
    b.save(), b.globalCompositeOperation = "destination-in", b.drawImage(y, 0, 0), b.restore();
    const C = .63 * o.width - g / 2,
        M = .865 * o.height - f;
    c.save(), c.beginPath(), c.roundRect(.16 * o.width, .06 * o.height, .68 * o.width, .88 * o.height, 10), c.clip();
    const S = .63 * o.width,
        x = .865 * o.height;
    return c.translate(S, x), c.rotate(0), c.translate(-S, -x), c.shadowColor = "rgba(40, 15, 25, 0.20)", c.shadowBlur = Math.max(4, .012 * o.width), c.shadowOffsetX = .003 * -o.width, c.shadowOffsetY = .005 * o.width, c.drawImage(p, C, M, g, f), c.restore(), n.toBuffer("image/jpeg", 93)
}
export default {
    run: async (a, t) => {
        const e = !1 === a.isPrefix ? "" : a.prefix || ".",
            r = a.quoted && /^image\//i.test(a.quoted.mime || "") ? a.quoted : a;
        if (!/^image\//i.test(r.mime || "")) return a.reply(`Kirim atau balas foto dengan *${e}ultramilk* atau *${e}ultramilk mocca*`);
        const o = (Array.isArray(a.args) ? a.args.join(" ") : String(a.text || "")).trim(),
            {
                key: l,
                isRandom: n
            } = function(a) {
                const t = (a || "").toLowerCase().replace(/\s+/g, ""),
                    e = {
                        coklat: "chocolate",
                        choco: "chocolate",
                        stroberi: "strawberry",
                        strawbery: "strawberry",
                        moca: "mocca",
                        mocha: "mocca",
                        karamel: "caramel",
                        fullcream: "fullcream",
                        "full-cream": "fullcream"
                    } [t] || t,
                    r = Object.keys(i).find(a => e.startsWith(a));
                if (r) return {
                    key: r,
                    isRandom: !1
                };
                const o = Object.keys(i);
                return {
                    key: o[Math.floor(Math.random() * o.length)],
                    isRandom: !0
                }
            }(o),
            c = i[l].label;
        await t.sendReact(a.chat, "🕒", a.key);
        try {
            const e = await r.download();
            if (!e) throw new Error("Foto gagal diunduh");
            const o = await renderUltramilk(e, l),
                i = n ? `🎉 Redeem dapat: *${c}*` : `🥛 *${c}*`;
            await t.sendMessage(a.chat, {
                image: o,
                caption: i
            }, {
                quoted: a
            }), await t.sendReact(a.chat, "✅", a.key)
        } catch (e) {
            console.error("[ULTRAMILK]", e), await t.sendReact(a.chat, "❌", a.key), await a.reply("✗ Gagal: " + e.message)
        }
    },
    cmd: "ultramilk",
    alias: ["umilk", "susuultra"],
    use: "balas / kirim foto [varian]",
    type: "maker",
    location: "plugins/maker/ultramilk.js"
};
