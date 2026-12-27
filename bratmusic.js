// plugins/maker/bratmusic.js
/*
 * Nama Plugins: bratmusic
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    createCanvas as t,
    GlobalFonts as e
} from "@napi-rs/canvas";
import {
    spawn as a
} from "node:child_process";
import {
    mkdtemp as r,
    writeFile as i,
    readFile as n,
    rm as o
} from "node:fs/promises";
import {
    tmpdir as s
} from "node:os";
import l from "node:path";
e.registerFromPath(l.join(process.cwd(), "media", "arialnarrow.ttf"), "BratNarrow");
const u = {
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126 Safari/537.36"
    },
    c = 576,
    f = {
        putih: ["#FDFDFD", "#111111"],
        hitam: ["#000000", "#FFFFFF"],
        hijau: ["#8ACE00", "#000000"],
        pink: ["#FF69B4", "#000000"]
    };
async function d(t, e = 6e4) {
    const a = await fetch(t, {
        headers: u,
        signal: AbortSignal.timeout(e)
    });
    if (!a.ok) throw new Error(`HTTP ${a.status} dari ${new URL(t).host}`);
    return a
}

function m(t) {
    return new Promise((e, r) => {
        const i = a("ffmpeg", ["-hide_banner", "-y", ...t]);
        let n = "";
        const o = setTimeout(() => i.kill("SIGKILL"), 24e4);
        i.stderr.on("data", t => {
            n = (n + t).slice(-3e3)
        }), i.on("error", r), i.on("close", t => {
            clearTimeout(o), e({
                code: t,
                log: n
            })
        })
    })
}
const h = t => {
        const e = /^(?:(\d{1,2}):)?(\d{1,3}(?:[.,]\d+)?)s?$/i.exec(t);
        return e ? 60 * Number(e[1] || 0) + Number(e[2].replace(",", ".")) : null
    },
    p = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;
export function parseInput(t) {
    const e = String(t || "").split("|").map(t => t.trim()).filter(Boolean),
        a = {
            query: e.shift() || "",
            start: null,
            end: null,
            theme: "putih",
            offset: 0,
            full: !1
        };
    for (const t of e) {
        const e = t.toLowerCase();
        if (f[e]) a.theme = e;
        else if ("full" === e) a.full = !0;
        else if (/^[+-]\d{1,2}([.,]\d+)?$/.test(e)) a.offset = Number(e.replace(",", "."));
        else {
            const r = e.split(/\s+|\s*-\s*/).filter(Boolean).map(h);
            if (!r.length || r.length > 2 || r.includes(null)) return {
                ...a,
                error: `Bagian "${t}" tidak dikenali.`
            };
            a.start = r[0], a.end = r.length > 1 ? r[1] : null
        }
    }
    return a
}
export async function findLyrics(t, e) {
    const a = await (await d(`https://lrclib.net/api/search?q=${encodeURIComponent(t)}`, 3e4)).json(),
        r = t.toLowerCase().split(/\s+/),
        i = t => {
            const a = `${t.trackName} ${t.artistName}`.toLowerCase();
            return r.filter(t => a.includes(t)).length / r.length * 50 - Math.min(40, Math.abs((t.duration || 0) - e))
        },
        n = a.filter(t => t.syncedLyrics && !t.instrumental).sort((t, e) => i(e) - i(t))[0];
    if (!n) throw new Error("Lirik tersinkron tidak ketemu. Coba tulis judul + nama artis.");
    const o = [];
    for (const t of n.syncedLyrics.split(/\r?\n/)) {
        const e = /^\[(\d+):(\d+(?:\.\d+)?)\](.*)$/.exec(t.trim());
        e && o.push({
            t: 60 * Number(e[1]) + Number(e[2]),
            text: e[3].replace(/[♪♫]/g, "").trim()
        })
    }
    return {
        title: n.trackName,
        artist: n.artistName,
        duration: n.duration,
        lines: o
    }
}
export function timeline(t, e, a, r) {
    const i = [];
    t.forEach((n, o) => {
        const s = n.t + r,
            l = o + 1 < t.length ? t[o + 1].t + r : s + 5;
        if (l <= e || s >= a) return;
        const u = n.text.split(/\s+/).filter(Boolean);
        if (!u.length) return void i.push({
            at: s - e,
            words: []
        });
        const c = u.map(t => Math.max(1, (t.match(/[aeiouy]+/gi) || []).length)),
            f = c.reduce((t, e) => t + e, 0),
            d = Math.min(.85 * (l - s), .45 * f);
        let m = 0;
        u.forEach((t, a) => {
            i.push({
                at: s + d * m / f - e,
                words: u.slice(0, a + 1)
            }), m += c[a]
        }), l - s > d + 3 && i.push({
            at: s + d + 2 - e,
            words: []
        })
    });
    const n = a - e,
        o = [{
            at: 0,
            words: []
        }];
    for (const t of i) t.at >= n || (t.at <= 0 ? o[0].words = t.words : o.push(t));
    return o.map((t, e) => ({
        words: t.words,
        duration: (e + 1 < o.length ? o[e + 1].at : n) - t.at
    })).filter(t => t.duration > 0)
}
export function drawFrame(e, a) {
    const r = t(c, c),
        i = r.getContext("2d"),
        [n, o] = f[a];
    if (i.fillStyle = n, i.fillRect(0, 0, c, c), e.length) {
        let t = 52,
            a = [];
        for (; t >= 18; t -= 2) {
            i.font = `${t}px BratNarrow, "Noto Color Emoji", sans-serif`, a = [];
            for (const t of e) {
                const e = a[a.length - 1];
                e && i.measureText(`${e} ${t}`).width <= 400 ? a[a.length - 1] = `${e} ${t}` : a.push(t)
            }
            if (a.every(t => i.measureText(t).width <= 400) && a.length * t * 1.05 <= 400) break
        }
        const r = Math.max(...a.map(t => i.measureText(t).width)),
            n = (c - a.length * t * 1.05) / 2;
        i.fillStyle = o, i.textBaseline = "middle", i.filter = "blur(0.6px)", a.forEach((e, a) => i.fillText(e, (c - r) / 2, n + 1.05 * t * (a + .5)))
    }
    return r.toBuffer("image/png")
}
export default {
    run: async (t, e) => {
        const a = parseInput(Array.isArray(t.args) && t.args.length ? t.args.join(" ") : String(t.text || "")),
            u = !1 === t.isPrefix ? "" : t.prefix || ".";
        if (!a.query) return t.reply(`Contoh:\n${u}bratlagu dewi threesixty | 0:25 0:55\n${u}bratlagu dewi threesixty | full | hitam`);
        if (a.error) return t.reply(a.error);
        await e.sendReact(t.chat, "🕒", t.key);
        const c = await r(l.join(s(), "bratlagu-"));
        try {
            const r = await (await d(`https://apiii-xrina.my.id/download/play?q=${encodeURIComponent(a.query)}`)).json(),
                o = r.data?.music || r.data?.media?.[0];
            if (!r.status || !o) throw new Error("API Riin tidak memberi link audio");
            const s = l.join(c, "audio");
            await i(s, Buffer.from(await (await d(o, 18e4)).arrayBuffer()));
            const u = await m(["-i", s]),
                f = /Duration: (\d+):(\d+):([\d.]+)/.exec(u.log);
            if (!f) throw new Error("File audio tidak valid");
            const h = 3600 * Number(f[1]) + 60 * Number(f[2]) + Number(f[3]),
                w = await findLyrics(a.query, h),
                g = w.lines.find(t => t.text),
                y = a.full ? 0 : a.start ?? Math.max(0, (g?.t ?? 0) + a.offset - .3),
                x = Math.min(a.full ? h : a.end ?? y + 30, y + 300, h);
            if (x - y < 3) throw new Error("Rentang waktunya terlalu pendek atau melewati durasi lagu.");
            const $ = timeline(w.lines, y, x, a.offset);
            let b = "";
            for (let t = 0; t < $.length; t++) await i(l.join(c, `${t}.png`), drawFrame($[t].words, a.theme)), b += `file '${t}.png'\nduration ${$[t].duration.toFixed(3)}\n`;
            b += `file '${$.length-1}.png'\n`, await i(l.join(c, "list.txt"), b);
            const k = l.join(c, "out.mp4"),
                F = (x - y).toFixed(3),
                N = await m(["-f", "concat", "-safe", "0", "-i", l.join(c, "list.txt"), "-ss", `${y}`, "-t", F, "-i", s, "-map", "0:v", "-map", "1:a", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-tune", "stillimage", "-crf", "23", "-c:a", "aac", "-b:a", "192k", "-t", F, "-movflags", "+faststart", k]);
            if (0 !== N.code) throw new Error("FFmpeg: " + N.log.slice(-200));
            const j = w.duration && Math.abs(w.duration - h) > 5 ? "\nKalau teksnya meleset, geser pakai | +1.5 atau | -1.5" : "";
            await e.sendMessage(t.chat, {
                video: await n(k),
                mimetype: "video/mp4",
                caption: `${w.title} - ${w.artist}\n${p(y)} - ${p(x)}${j}`
            }, {
                quoted: t
            }), await e.sendReact(t.chat, "✅", t.key)
        } catch (a) {
            console.error("[BRATLAGU]", a), await e.sendReact(t.chat, "❌", t.key), await t.reply("✗ Gagal: " + a.message.replace(/\?\S+/g, ""))
        } finally {
            await o(c, {
                recursive: !0,
                force: !0
            })
        }
    },
    cmd: "bratmusic",
    alias: ["bratmusik", "bratlagu"],
    use: "judul | 0:25 0:55 | [hitam|putih]",
    type: "maker",
    location: "plugins/maker/bratmusic.js"
};
