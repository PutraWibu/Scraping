// plugins/maker/lirikgfxanime.js
/*
 * Nama Plugins: lirikgfxanime
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * note jangan lupa follow saluran gua ygy untuk info fitur menarik lainnya
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    spawn as t
} from "node:child_process";
import {
    mkdtemp as a,
    mkdir as o,
    readdir as r,
    readFile as e,
    writeFile as n,
    rm as i,
    access as s
} from "node:fs/promises";
import {
    tmpdir as l
} from "node:os";
import c from "node:path";
const f = c.join(l(), "lirikgfx-cache"),
    p = 1280,
    u = 720,
    m = {
        "User-Agent": "lirikgfx-bot/1.0"
    },
    d = (a, o, r = {}) => new Promise((e, n) => {
        const i = t(a, o, {
            ...r,
            stdio: ["ignore", "ignore", "pipe"]
        });
        let s = "";
        const l = setTimeout(() => i.kill("SIGKILL"), 42e4);
        i.stderr.on("data", t => s = (s + t).slice(-2e3)), i.on("error", t => {
            clearTimeout(l), n(t)
        }), i.on("close", (t, o) => {
            if (clearTimeout(l), 0 === t) return e();
            n(new Error(`${c.basename(a)} gagal (${o||"kode "+t}): ${s.trim()||"tanpa pesan, proses mati mendadak"}`))
        })
    }),
    h = async t => {
        const a = await fetch(t, {
            headers: m,
            signal: AbortSignal.timeout(2e4)
        });
        if (!a.ok) throw new Error(`HTTP ${a.status} dari ${new URL(t).host}`);
        return a.json()
    }, g = t => {
        const a = Math.max(0, Math.round(100 * t));
        return `${Math.floor(a/36e4)}:${String(Math.floor(a/6e3)%60).padStart(2,"0")}:${String(Math.floor(a/100)%60).padStart(2,"0")}.${String(a%100).padStart(2,"0")}`
    }, w = t => String(t).replace(/[{}\\]/g, "").replace(/\n/g, " "), $ = (t, a) => `m 0 0 l ${t} 0 ${t} ${a} 0 ${a}`;

function y({
    lines: t,
    title: a,
    artist: o,
    watermark: r
}, e, n) {
    const i = [],
        s = (t, a, o, r, e) => i.push(`Dialogue: ${t},${g(a)},${g(o)},${r},,0,0,0,,${e}`),
        l = Math.round(1e3 * n),
        c = t => {
            const a = Math.round(.5523 * t);
            return `m ${-t} 0 b ${-t} ${-a} ${-a} ${-t} 0 ${-t} b ${a} ${-t} ${t} ${-a} ${t} 0 b ${t} ${a} ${a} ${t} 0 ${t} b ${-a} ${t} ${-t} ${a} ${-t} 0`
        },
        f = (t, a, o, r, e, i = "") => s(t, 0, n, "Box", `{\\an7\\pos(${a},${o})\\1c&H${r}&${i}\\p1}${e}{\\p0}`);
    f(0, 540, 125, "0D0D0D", c(68)), f(0, 540, 125, "303030", c(48)), f(0, 540, 125, "0D0D0D", c(45)), f(0, 540, 125, "D8E8F0", c(22)), s(0, 0, n, "Box", `{\\an7\\pos(540,125)\\org(540,125)\\t(0,${l},\\frz${-Math.round(120*n)})\\1c&H333333&\\p1}m 6 -4 l 19 -4 19 4 6 4{\\p0}`), f(1, 60, 50, "161616", "m 18 0 l 462 0 b 472 0 480 8 480 18 l 480 132 b 480 142 472 150 462 150 l 18 150 b 8 150 0 142 0 132 l 0 18 b 0 8 8 0 18 0", "\\1a&H28&"), s(2, 0, n, "Small", `{\\pos(190,58)\\fs26\\b1}${w(a).slice(0,26)}`), s(2, 0, n, "Small", `{\\pos(190,89)\\fs17\\1c&HBBBBBB&}${w(o).slice(0,34)}`), f(2, 300, 158, "FFFFFF", "m 0 8 l 12 0 12 16 m 12 8 l 24 0 24 16"), f(2, 365, 166, "FFFFFF", c(13)), f(3, 360, 160, "161616", "m 0 0 l 4 0 4 12 0 12 m 7 0 l 11 0 11 12 7 12"), f(2, 406, 158, "FFFFFF", "m 0 0 l 12 8 0 16 m 12 0 l 24 8 12 16"), f(2, 72, 186, "666666", $(456, 4)), s(3, 0, n, "Box", `{\\an7\\pos(72,186)\\fscx0\\t(0,${l},\\fscx100)\\p1}${$(456,4)}{\\p0}`);
    let m = 7;
    const d = t => (m = 16807 * m % 2147483647) % t;
    for (let t = 0; t < 70; t++) {
        const t = d(p),
            a = 100 + d(u),
            o = 4 + d(5),
            r = d(Math.ceil(n)) - 2;
        s(4, Math.max(0, r), Math.min(n, r + o), "Box", `{\\an7\\move(${t},${a},${t+d(160)-80},${a-90-d(160)})\\fad(800,800)\\blur1\\1a&H${d(2)?"30":"80"}&\\1c&H${["FFFFFF","D2B4FF","80E6FF"][d(3)]}&\\frz${d(360)}\\t(\\frz${d(720)})\\p1}m 0 0 b 4 -7 12 -5 14 0 b 10 6 4 6 0 0{\\p0}`)
    }
    return s(2, 0, n, "Small", `{\\an2\\pos(640,700)\\fs36\\b1\\bord2\\3c&H000000&\\3a&H60&}${w(r)}`), s(2, 0, n, "Small", `{\\pos(70,515)\\fs32\\b1\\bord2\\3c&H000000&\\3a&H60&}${w(`${a} - ${o}`).slice(0,46)}`), t.forEach((a, o) => {
        const r = t[o + 1]?.t ?? a.t + 5,
            i = Math.max(0, a.t - e),
            l = Math.min(n, r - e);
        if (!a.text || l <= 0 || i >= n || l <= i) return;
        const c = w(a.text).split(/\s+/),
            f = c.join("").length,
            p = 100 * Math.min(l - i, .4 + .12 * f),
            u = c.map(t => `{\\kf${Math.round(p*t.length/f)}}${t}`).join(" ");
        s(5, i, l, "Lyric", `{\\fad(200,150)\\blur0.8}${u}`), s(5, i, l, "Small", "{\\pos(70,268)\\fad(200,150)\\fs40\\b1}• •")
    }), `[Script Info]\nScriptType: v4.00+\nPlayResX: 1280\nPlayResY: 720\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Lyric,Poppins,54,&H00FFFFFF,&H96FFFFFF,&H50000000,&H64000000,-1,0,0,0,100,100,0,0,1,3,2,4,70,600,0,1\nStyle: Small,Poppins,24,&H00FFFFFF,&H00FFFFFF,&H00000000,&H96000000,0,0,0,0,100,100,0,0,1,0,1,7,0,0,0,1\nStyle: Box,Poppins,20,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${i.join("\n")}\n`
}
const b = (t, a, o) => t.map((t, r) => t + (a[r] - t) * Math.min(1, Math.max(0, o))),
    M = [{
        kind: "field",
        top: [42, 128, 232],
        low: [190, 232, 255],
        hill: [96, 168, 150],
        grass: [112, 196, 62],
        flowers: [
            [255, 255, 255],
            [255, 214, 64],
            [255, 120, 160]
        ]
    }, {
        kind: "field",
        top: [78, 150, 240],
        low: [255, 222, 236],
        hill: [150, 150, 205],
        grass: [126, 190, 80],
        flowers: [
            [255, 182, 210],
            [255, 255, 255],
            [240, 90, 140]
        ]
    }, {
        kind: "field",
        top: [30, 156, 214],
        low: [255, 240, 196],
        hill: [80, 160, 120],
        grass: [160, 200, 56],
        flowers: [
            [255, 196, 30],
            [255, 120, 40],
            [255, 250, 220]
        ]
    }, {
        kind: "field",
        top: [150, 130, 225],
        low: [255, 205, 225],
        hill: [200, 140, 190],
        grass: [225, 140, 175],
        flowers: [
            [255, 225, 236],
            [255, 255, 255],
            [255, 150, 190]
        ]
    }, {
        kind: "field",
        top: [70, 60, 140],
        low: [255, 160, 100],
        hill: [120, 80, 120],
        grass: [120, 110, 60],
        flowers: [
            [255, 190, 90],
            [255, 120, 90],
            [255, 230, 180]
        ]
    }, {
        kind: "city",
        top: [8, 10, 40],
        low: [70, 50, 120],
        hill: [22, 20, 52],
        lights: [
            [255, 214, 120],
            [120, 220, 255],
            [255, 130, 200]
        ]
    }, {
        kind: "city",
        top: [20, 8, 45],
        low: [190, 70, 140],
        hill: [35, 14, 55],
        lights: [
            [0, 240, 255],
            [255, 60, 190],
            [255, 235, 150]
        ]
    }, {
        kind: "sea",
        top: [60, 90, 190],
        low: [255, 180, 130],
        water: [30, 70, 130]
    }, {
        kind: "sea",
        top: [20, 130, 220],
        low: [200, 240, 255],
        water: [0, 130, 165]
    }];
let k = -1;
async function x(t, a) {
    try {
        const o = await h(`https://itunes.apple.com/search?entity=song&limit=1&term=${encodeURIComponent(t)}`),
            r = o.results?.[0]?.artworkUrl100;
        if (!r) return null;
        const e = await fetch(r.replace("100x100", "300x300"), {
            signal: AbortSignal.timeout(2e4)
        });
        return e.ok ? (await n(a, Buffer.from(await e.arrayBuffer())), a) : null
    } catch {
        return null
    }
}
const F = (a, o) => new Promise((r, e) => {
    const n = t(a, o, {
            stdio: ["ignore", "pipe", "ignore"]
        }),
        i = [];
    n.stdout.on("data", t => i.push(t)), n.on("error", e), n.on("close", t => 0 === t ? r(Buffer.concat(i)) : e(new Error("gagal baca gambar")))
});
async function v(t, a) {
    const o = 100,
        r = await F(t, ["-v", "error", "-i", a, "-vf", "format=rgba,alphaextract,scale=100:100", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"]);
    let e = 0,
        n = 0,
        i = o,
        s = o,
        l = -1,
        c = -1;
    for (let t = 0; t < o; t++)
        for (let a = 0; a < o; a++) {
            const f = r[t * o + a];
            f <= 40 || (f > 200 ? e++ : n++, i = Math.min(i, a), l = Math.max(l, a), s = Math.min(s, t), c = Math.max(c, t))
        }
    if (l < 0) return {
        good: !1
    };
    const f = l - i + 1,
        p = c - s + 1,
        u = Math.max(1, Math.round(.12 * p));
    let m = 0;
    for (let t = c - u + 1; t <= c; t++)
        for (let a = i; a <= l; a++) r[t * o + a] > 200 && m++;
    return {
        good: e / (f * p) >= .38 && n / (n + e) <= .12 && m / (u * f) >= .35,
        box: [i / o, s / o, f / o, p / o]
    }
}
const S = process.env.LIRIKGFX_MENTAHAN || c.join(process.cwd(), "media", "lirikgfx");
async function H(t, a) {
    const o = await F(t, ["-v", "error", "-i", a, "-vf", "fps=4,scale=64:64:flags=neighbor", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]),
        r = (t, a, r) => [0, 1, 2].map(e => o[12288 * t + 3 * (64 * r + a) + e]),
        e = Math.floor(o.length / 12288);
    if (!e) throw new Error("video mentahan kosong");
    const n = t => Math.max(...r(Math.min(8, e - 1), 2, t)) < 20;
    let i = 0,
        s = 63;
    for (; i < 64 / 3 && n(i);) i++;
    for (; s > 128 / 3 && n(s);) s--;
    i && i++, s < 63 && s--;
    const l = r(Math.min(8, e - 1), 61, i + 2),
        [c, f, p] = l,
        u = f > 120 && f > 1.5 * c && f > 1.5 * p;
    if (!(u || p > 120 && p > 1.5 * c && p > 1.3 * f || c > 180 && c > 2.2 * f && c > 2 * p)) throw new Error("bukan video green/blue/red screen");
    const m = t => Math.hypot(t[0] - c, t[1] - f, t[2] - p) > 35;
    let d = e;
    for (let t = 4; t < e; t++)
        if (m(r(t, 2, i + 2)) && m(r(t, 61, i + 2))) {
            d = t - 1;
            break
        } return {
        key: "0x" + l.map(t => t.toString(16).padStart(2, "0")).join(""),
        green: u,
        crop: `crop=iw:trunc(ih*${(s-i+1)/64}/2)*2:0:ih*${i/64}`,
        seconds: d / 4
    }
}
const B = ["https://cdn.yonz.cloud/api/yz/mxyd2oh8580d.mp4", "https://cdn.yonz.cloud/api/yz/mxyct052662b.mp4", "https://cdn.yonz.cloud/api/yz/mxycvw97b882.mp4", "https://cdn.yonz.cloud/api/yz/mxycwgl1c24a.mp4", "https://cdn.yonz.cloud/api/yz/mxycxezif130.mp4", "https://cdn.yonz.cloud/api/yz/mxycy6kydf68.mp4", "https://cdn.yonz.cloud/api/yz/mxycz00id118.mp4", "https://cdn.yonz.cloud/api/yz/mxyczkwb074d.mp4", "https://cdn.yonz.cloud/api/yz/mxyd069z30b4.mp4", "https://cdn.yonz.cloud/api/yz/mxyd0sfsf13d.mp4"];
async function z() {
    const t = [process.env.FFMPEG_PATH, "ffmpeg"];
    for (const a of ["ffmpeg-static", "@ffmpeg-installer/ffmpeg"]) try {
        const o = (await (import(a))).default;
        t.push("string" == typeof o ? o : o?.path)
    } catch {}
    return [...new Set(t.filter(Boolean))]
}
async function I({
    dir: t,
    audio: a,
    start: o,
    dur: r,
    ass: e,
    bg: i,
    char: s,
    mentahan: l,
    cutout: m = !0,
    cover: h
}, {
    bin: g,
    lite: w
}) {
    await n(c.join(t, "sub.ass"), e);
    const $ = [],
        y = [];
    let b = 0;
    const M = (...t) => ($.push(...t), b++),
        k = w || "0" === process.env.LIRIKGFX_HD ? 1 : 1.5,
        x = t => 2 * Math.round(t * k / 2),
        F = x(p),
        v = x(u),
        S = x(640),
        H = x(700);
    if (i.video) {
        const t = M("-stream_loop", "-1", "-i", i.video);
        y.push(`[${t}:v]scale=${F}:${v}:force_original_aspect_ratio=increase:flags=lanczos,crop=${F}:${v},fps=30,setsar=1,eq=brightness=0.02:saturation=1.15[v0]`)
    } else {
        const t = M("-loop", "1", "-framerate", "30", "-i", i.sky),
            a = M("-loop", "1", "-framerate", "30", "-i", i.cloud);
        y.push(`[${a}:v]split[k1][k2]`), y.push(`[${t}:v][k1]overlay=x='-mod(n,W)':y=0:shortest=0[s1]`, `[s1][k2]overlay=x='W-mod(n,W)':y=0,scale=${F}:${v}:flags=lanczos,setsar=1[s2]`);
        const o = "0.025*(1-cos(PI*on/300))";
        y.push(w ? "[s2]null[v0]" : `[s2]format=yuv444p,perspective=x0='W*${o}':y0='H*${o}':x1='W-W*${o}':y1='H*${o}':x2='W*${o}':y2='H-H*${o}':x3='W-W*${o}':y3='H-H*${o}':interpolation=linear:eval=frame[v0]`)
    }
    let B = "v0";
    if (l || s) {
        const t = `scale=${S}:${H}:force_original_aspect_ratio=decrease:flags=lanczos`;
        if (l) {
            const a = M("-stream_loop", "-1", "-i", l.file),
                o = l.green ? "0.13:0.05" : "0.09:0.04",
                r = l.green ? ",despill=type=green:mix=0.4" : "";
            y.push(`[${a}:v]setpts=PTS-STARTPTS,fps=30,${l.crop},crop=iw-12:ih:6:0,unsharp=5:5:0.5,format=yuva444p,chromakey=${l.key}:${o},format=rgba${r},${t}[ch]`)
        } else {
            const a = M("-loop", "1", "-framerate", "30", "-i", s),
                o = m ? "" : ",geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='alpha(X,Y)*clip(min(min(X,W-X),min(Y,H-Y))/70,0,1)'";
            y.push(`[${a}:v]trim=end_frame=1,${t},format=rgba${o},loop=loop=-1:size=1,setpts=N/30/TB[ch]`)
        }
        y.push(`[${B}][ch]overlay=x='W-w-${x(30)}+(w+${x(30)})*pow(max(0,1-t/1.2),3)':y='H-h':eof_action=pass[v1]`), B = "v1"
    }
    const z = M("-ss", `${o}`, "-t", `${r}`, "-i", a),
        I = f.replace(/[\\':]/g, "\\$&");
    y.push(`[${B}]subtitles=sub.ass:fontsdir='${I}'[sb]`);
    const j = `afade=t=in:d=0.5,afade=t=out:st=${Math.max(0,r-1)}:d=1[af]`;
    if (w ? y.push("[sb]null[v2]", `[${z}:a]${j}`) : y.push(`[${z}:a]asplit[aw][ao]`, `[aw]showwaves=s=68x34:mode=cline:rate=30:colors=white:scale=sqrt,scale=340:34:flags=neighbor,format=rgba,drawgrid=w=5:h=34:t=2:c=black@0:replace=1,scale=${x(340)}:${x(34)}[wv]`, `[sb][wv]overlay=${x(190)}:${x(116)}:eof_action=pass[v2]`, `[ao]${j}`), B = "v2", h) {
        const t = M("-loop", "1", "-framerate", "30", "-i", h);
        y.push(`[${t}:v]scale=${x(106)}:${x(106)}:flags=lanczos[cv]`, `[${B}][cv]overlay=${x(72)}:${x(66)}[v3]`), B = "v3"
    }
    w || y.push(`[${B}]gblur=sigma=18:enable='lt(t,0.25)',gblur=sigma=7:enable='between(t,0.25,0.5)'[fx]`), w || (B = "fx");
    const E = c.join(t, "out.mp4");
    return await d(g, ["-y", "-v", "error", "-filter_complex_threads", "1", ...$, "-filter_complex", y.join(";"), "-map", `[${B}]`, "-map", "[af]", "-t", `${r}`, "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", k > 1 ? "22" : "24", "-maxrate", k > 1 ? "5M" : "3M", "-bufsize", k > 1 ? "10M" : "6M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", E], {
        cwd: t
    }), E
}
async function j(t, a) {
    const o = await fetch(t, {
        headers: m,
        signal: AbortSignal.timeout(12e4)
    });
    if (!o.ok) throw new Error(`HTTP ${o.status} dari ${new URL(t).host}`);
    const r = Buffer.from(await o.arrayBuffer());
    if (r.length < 1e4 || /json|html/.test(o.headers.get("content-type") || "")) throw new Error("Link audio gak ngirim file audio");
    await n(a, r)
}
const E = (t, a) => a.catch(a => {
    throw new Error(`[${t}] ${a.message}`)
});
async function L(t, g = "") {
    const w = await a(c.join(l(), "lirik-"));
    try {
        const a = await E("cari audio", async function(t) {
                const a = await h(`https://apiii-xrina.my.id/download/play?q=${encodeURIComponent(t)}`),
                    o = a.data?.music || a.data?.media?.[0];
                if (!a.status || !o) throw new Error("API gak ngasih link audio");
                const [r = 0, e = 0, n = 0] = String(a.data.duration || "").split(":").reverse().map(Number);
                return {
                    url: o,
                    duration: 3600 * n + 60 * e + r
                }
            }(t)),
            i = await E("lirik", async function(t, a) {
                const o = (await h(`https://lrclib.net/api/search?q=${encodeURIComponent(t)}`)).filter(t => t.syncedLyrics),
                    r = t => a ? Math.abs(t.duration - a) : 0,
                    e = o.slice(0, 5).sort((t, a) => r(t) - r(a))[0];
                if (!e) throw new Error("Lirik tersinkron gak ketemu. Coba tulis judul + artisnya.");
                return {
                    title: e.trackName,
                    artist: e.artistName,
                    duration: e.duration,
                    lines: (n = e.syncedLyrics, n.split("\n").flatMap(t => {
                        const a = t.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)$/);
                        return a ? [{
                            t: 60 * +a[1] + +a[2],
                            text: a[3].trim()
                        }] : []
                    }))
                };
                var n
            }(t, a.duration)),
            l = function(t) {
                const a = {};
                for (const o of t) o.text && (a[o.text] = (a[o.text] || 0) + 1);
                const o = t.filter(t => t.text).sort((t, o) => a[o.text] - a[t.text] || t.t - o.t)[0];
                return Math.max(0, (o?.t ?? 0) - 1)
            }(i.lines),
            $ = Math.min(37, (i.duration || l + 37) - l),
            F = c.join(w, "audio.mp3");
        await E("download audio", j(a.url, F)), await async function() {
            await o(f, {
                recursive: !0
            });
            for (const t of ["Poppins-Bold.ttf", "Poppins-Regular.ttf"]) {
                const a = c.join(f, t);
                try {
                    await s(a)
                } catch {
                    try {
                        const o = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/${t}`, {
                            signal: AbortSignal.timeout(2e4)
                        });
                        o.ok && await n(a, Buffer.from(await o.arrayBuffer()))
                    } catch {}
                }
            }
        }();
        const L = await async function(t, a) {
            const o = await r(S).then(t => t.filter(t => /\.(mp4|webm|mov)$/i.test(t)).map(t => c.join(S, t)), () => []),
                e = [...B, ...o, ...global.db?.lirikgfxchar || []].sort(() => Math.random() - .5);
            for (const o of e.slice(0, 3)) try {
                let r = o;
                /^https?:/.test(o) && (r = c.join(t, "raw.mp4"), await j(o, r));
                const e = await H(a, r),
                    n = c.join(t, "mentahan.mp4");
                return await d(a, ["-y", "-v", "error", "-i", r, "-t", `${e.seconds}`, "-an", "-c:v", "copy", n]), {
                    file: n,
                    video: !0,
                    ...e
                }
            } catch (t) {
                console.warn("[LIRIKGFX] mentahan dilewati:", t.message)
            }
            return null
        }(w, "ffmpeg"), P = L ? null : await async function(t) {
            try {
                const a = await h("https://nekos.best/api/v2/waifu?amount=15");
                let o;
                try {
                    o = (await (import("@imgly/background-removal-node"))).removeBackground
                } catch (t) {
                    console.warn("[LIRIKGFX] hapus background gak tersedia:", t.message)
                }
                const r = (await z())[0] === process.env.FFMPEG_PATH ? process.env.FFMPEG_PATH : "ffmpeg";
                let e = null,
                    i = 0;
                for (const s of a.results) {
                    if (i >= 6) break;
                    const a = await fetch(s.url, {
                        headers: m,
                        signal: AbortSignal.timeout(3e4)
                    });
                    if (!a.ok) continue;
                    const l = a.headers.get("content-type") || "image/png",
                        f = Buffer.from(await a.arrayBuffer());
                    i++;
                    const p = c.join(t, `ori${i}.img`);
                    if (await n(p, f), e = e || {
                            file: p,
                            cutout: !1,
                            artist: s.artist_name
                        }, !o) break;
                    try {
                        const a = await o(new Blob([f], {
                                type: l
                            })),
                            e = c.join(t, `cut${i}.png`);
                        await n(e, Buffer.from(await a.arrayBuffer()));
                        const {
                            good: p,
                            box: u
                        } = await v(r, e);
                        if (!p) continue;
                        const [m, h, g, w] = u, $ = c.join(t, "char.png");
                        return await d(r, ["-y", "-v", "error", "-i", e, "-vf", `format=rgba,lutrgb=a='if(lt(val,40),0,val)',crop=iw*${g}:ih*${w}:iw*${m}:ih*${h}`, "-frames:v", "1", $]), {
                            file: $,
                            cutout: !0,
                            artist: s.artist_name
                        }
                    } catch (t) {
                        console.warn("[LIRIKGFX] potong gambar gagal:", t.message)
                    }
                }
                return e
            } catch (t) {
                return console.warn("[LIRIKGFX] karakter gagal diambil:", t.message), null
            }
        }(w), R = P?.file;
        let T;
        const _ = global.db?.lirikgfxbg || [];
        if (_.length) try {
            const t = c.join(w, "bg.mp4");
            await j(_[Math.floor(Math.random() * _.length)], t), T = {
                video: t
            }
        } catch (t) {
            console.warn("[LIRIKGFX] background custom gagal:", t.message)
        }
        T = T || await async function(t) {
            let a = Math.floor(Math.random() * M.length);
            a === k && (a = (a + 1) % M.length);
            const o = M[k = a],
                r = function(t) {
                    const a = (a, o) => {
                            const r = 43758.5453 * Math.sin(127.1 * a + 311.7 * o + 74.7 * t);
                            return r - Math.floor(r)
                        },
                        o = (t, o) => {
                            const r = Math.floor(t),
                                e = Math.floor(o),
                                n = t - r,
                                i = o - e,
                                s = n * n * (3 - 2 * n),
                                l = i * i * (3 - 2 * i);
                            return (a(r, e) * (1 - s) + a(r + 1, e) * s) * (1 - l) + (a(r, e + 1) * (1 - s) + a(r + 1, e + 1) * s) * l
                        };
                    return (t, a) => .55 * o(t, a) + .27 * o(2 * t, 2 * a) + .13 * o(4 * t, 4 * a) + .05 * o(8 * t, 8 * a)
                }(Math.floor(999 * Math.random())),
                e = Math.round(432),
                i = Buffer.alloc(p * u * 3),
                s = (t, a, o) => {
                    if (t < 0 || a < 0 || t >= p || a >= u) return;
                    const r = 3 * (a * p + t);
                    i[r] = Math.min(255, o[0]), i[r + 1] = Math.min(255, o[1]), i[r + 2] = Math.min(255, o[2])
                },
                l = Array.from({
                    length: 40
                }, () => 180 + 260 * Math.random());
            for (let t = 0; t < p; t++) {
                const a = e - 90 * r(t / 190, 3),
                    n = e - 25 * r(t / 120, 9),
                    i = l[Math.floor(t / 33) % 40];
                for (let l = 0; l < u; l++) {
                    let c = b(o.top, o.low, l / e);
                    if ("city" === o.kind) {
                        const a = Math.hypot(t - 537.6, l - 230);
                        c = b(c, [255, 248, 220], a < 48 ? 1 : .5 * Math.exp(-(a - 48) / 45)), l > u - i && (c = o.hill, t % 33 > 6 && t % 33 < 26 && l % 24 > 8 && l % 24 < 19 && t % 11 > 3 && r(1.7 * Math.floor(t / 11), 1.3 * Math.floor(l / 24)) > .55 && (c = o.lights[(Math.floor(t / 33) + Math.floor(l / 24)) % 3]))
                    } else if (c = b(c, [255, 250, 225], Math.exp(-Math.hypot((t - .47 * p) / 1.7, l - e + 120) / 110)), "sea" === o.kind) {
                        if (l > e) {
                            c = b(b(o.water, o.low, 1 - (l - e) / 110), [8, 28, 60], (l - e) / (u - e) * .6);
                            const a = r(t / 28, l / 3.5);
                            a > .62 && (c = b(c, [255, 248, 225], 4 * (a - .62) * Math.exp(-Math.abs(t - .47 * p) / 260)))
                        }
                    } else l > a && (c = b(o.hill, o.low, .25 + (e - l) / 400)), l > n && (c = b(o.grass, [30, 90, 30], (l - e) / (u - e) * .7 + (r(t / 9, l / 5) - .5)));
                    s(t, l, c)
                }
            }
            if ("city" === o.kind)
                for (let t = 0; t < 260; t++) {
                    const a = Math.floor(Math.random() * p),
                        o = Math.floor(Math.random() * u * .4),
                        r = 150 + 105 * Math.random();
                    s(a, o, [r, r, 255]), t % 9 == 0 && (s(a + 1, o, [r, r, 255]), s(a, o + 1, [r, r, 255]))
                }
            if ("field" === o.kind)
                for (let t = 0; t < 4200; t++) {
                    const a = t / 4200,
                        r = Math.round(e + 8 + (u - e) * a),
                        n = Math.floor(Math.random() * p),
                        i = 1 + Math.round(a * a * 6),
                        l = o.flowers[Math.floor(Math.random() * o.flowers.length)];
                    for (let t = -i; t <= i; t++)
                        for (let a = -i; a <= i; a++) a * a + t * t * 2 <= i * i && s(n + a, r + t, a * a + t * t < i * i / 6 ? [255, 190, 20] : l)
                }
            const f = Math.round(360),
                m = Buffer.alloc(p * f * 4);
            for (let t = 0; t < f; t++)
                for (let a = 0; a < p; a++) {
                    const e = a / p,
                        n = r(a / 210, t / 75) * (1 - e) + r((a - p) / 210, t / 75) * e,
                        i = Math.min(1, Math.max(0, 4.5 * (n - .5))) * Math.min(1, (f - t) / 120);
                    m.set([255, 255, Math.round(255 - 12 * t / f), Math.round(i * ("city" === o.kind ? 60 : 235))], 4 * (t * p + a))
                }
            const d = c.join(t, "sky.ppm"),
                h = c.join(t, "cloud.pam");
            return await n(d, Buffer.concat([Buffer.from("P6\n1280 720\n255\n"), i])), await n(h, Buffer.concat([Buffer.from(`P7\nWIDTH 1280\nHEIGHT ${f}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n`), m])), {
                sky: d,
                cloud: h
            }
        }(w);
        const A = await E("render", async function(t) {
            const a = await z(),
                o = [];
            for (const r of [!1, !0])
                for (const e of a) try {
                    return await I(t, {
                        bin: e,
                        lite: r
                    })
                } catch (t) {
                    o.push(`${r?"ringan":"penuh"}: ${t.message.slice(0,250)}`), console.warn("[LIRIKGFX] render gagal,", e, o.at(-1))
                }
            throw new Error(o[0])
        }({
            dir: w,
            audio: F,
            start: l,
            dur: $,
            ass: y({
                ...i,
                watermark: g
            }, l, $),
            bg: T,
            char: R,
            mentahan: L,
            cutout: !P || P.cutout,
            cover: await x(`${i.artist} ${i.title}`, c.join(w, "cover.jpg"))
        }));
        return {
            video: await e(A),
            title: i.title,
            artist: i.artist,
            start: l,
            dur: $,
            illustrator: P?.artist
        }
    } finally {
        await i(w, {
            recursive: !0,
            force: !0
        })
    }
}
let P = !1;
const R = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,"0")}`;
export default {
    run: async (t, a, {
        func: o
    }) => {
        const [r, e = ""] = String(t.text || "").split("|").map(t => t.trim()), [n, i] = r.split(/\s+/);
        if (/^(add|list|del)(bg|char)$/i.test(n)) return async function(t, a, o) {
            if (!t.isOwner) return t.reply("✗ Khusus owner.");
            const r = a.endsWith("char"),
                e = r ? "lirikgfxchar" : "lirikgfxbg",
                n = r ? "Mentahan" : "Background",
                i = global.db[e] || (global.db[e] = []);
            if (a.startsWith("list")) return t.reply(i.length ? i.map((t, a) => `${a+1}. ${t}`).join("\n") : `✦ Belum ada ${n.toLowerCase()} custom.`);
            if (a.startsWith("del")) {
                const a = Number(o) - 1;
                return i[a] ? (i.splice(a, 1), t.reply(`✓ ${n} dihapus.`)) : t.reply("✗ Nomor gak ada. Cek daftarnya dulu.")
            }
            const s = t.quoted;
            if (!/video/.test(s?.mimetype || s?.msg?.mimetype || "")) return t.reply(`✗ Reply videonya, lalu ketik ${a}.`);
            try {
                return i.push(await async function(t) {
                    const a = new FormData;
                    a.append("reqtype", "fileupload"), a.append("fileToUpload", new Blob([t], {
                        type: "video/mp4"
                    }), "bg.mp4");
                    const o = await fetch("https://catbox.moe/user/api.php", {
                            method: "POST",
                            body: a,
                            signal: AbortSignal.timeout(12e4)
                        }),
                        r = (await o.text()).trim();
                    if (!o.ok || !r.startsWith("http")) throw new Error("upload ke catbox gagal");
                    return r
                }(await s.download())), t.reply(`✓ Tersimpan. Total ${n.toLowerCase()}: ${i.length}`)
            } catch (a) {
                return t.reply("✗ " + a.message)
            }
        }(t, n.toLowerCase(), i);
        if (!r) return t.reply("✗ " + o.example(t.cmd, "judul artis | watermark"));
        if (P) return t.reply("✦ Masih ada video yang dirender. Mohon tunggu.");
        P = !0;
        try {
            a.sendReact(t.chat, "🕒", t.key);
            const o = await L(r, e.slice(0, 30)),
                n = `✦ GFX ANIME LYRICS\n\n- Judul: *${o.title}*\n- Artis: ${o.artist}\n- Klip: ${R(o.start)} - ${R(o.start+o.dur)}\n` + (o.illustrator ? `- Ilustrasi: ${o.illustrator}\n` : "") + `- Ukuran: ${(o.video.length/1048576).toFixed(2)} MB`;
            await a.sendMessage(t.chat, {
                video: o.video,
                mimetype: "video/mp4",
                caption: n
            }, {
                quoted: t,
                ephemeralExpiration: t.expiration
            }), a.sendReact(t.chat, "✅", t.key)
        } catch (o) {
            console.error("[LIRIKGFXANIME]", o), a.sendReact(t.chat, "❌", t.key);
            const r = o.message.replace(/\?\S+/g, "").slice(0, 300);
            await t.reply("✗ Gagal membuat video lirik.\n" + r)
        } finally {
            P = !1
        }
    },
    cmd: "lirikgfxanime",
    alias: ["lirikgfx"],
    use: "judul artis | watermark",
    type: "maker",
    limit: 5,
    location: "plugins/maker/lirikgfxanime.js"
};