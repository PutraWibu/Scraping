// plugins/maker/lyricscode2.js
/*
 * Nama Plugins: lyricscode2
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

const t = async (e, {
    sock: n
}) => {
    const {
        createCanvas: r,
        loadImage: o,
        GlobalFonts: a
    } = await (import("@napi-rs/canvas")), {
        spawn: i,
        spawnSync: s
    } = await (import("child_process")), {
        default: l
    } = await (import("fs")), {
        default: c
    } = await (import("os")), {
        default: u
    } = await (import("path")), f = "lyricscode2", h = 720, m = 1280, p = "https://cdn.jsdelivr.net/npm/@fontsource", d = (t, e = 0, n = 1) => Math.min(n, Math.max(e, t)), g = (t, e, n) => t + (e - t) * n, w = t => t * t * (3 - 2 * t), b = t => t * t * t * (t * (6 * t - 15) + 10), x = t => {
        let e = 2166136261;
        for (let n = 0; n < t.length; n++) e = Math.imul(e ^ t.charCodeAt(n), 16777619);
        return e >>> 0
    }, y = t => {
        let e = 0 | t;
        return () => {
            e = e + 1831565813 | 0;
            let t = Math.imul(e ^ e >>> 15, 1 | e);
            return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296
        }
    }, M = (t, e = 1) => `rgba(${Math.round(t[0])},${Math.round(t[1])},${Math.round(t[2])},${e})`, k = t => {
        const e = Math.max(0, Math.round(Number.isFinite(t) ? t : 0));
        return `${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`
    }, v = t => {
        if ("string" != typeof t || t.length > 16) return null;
        let e = /^(\d{1,3}):(\d{1,2})(?:[.,](\d{1,3}))?$/.exec(t);
        if (e) {
            const t = Number(e[1]),
                n = Number(e[2]);
            if (n >= 60) return null;
            const r = 60 * t + n + (e[3] ? Number("0." + e[3]) : 0);
            return Number.isFinite(r) ? r : null
        }
        if (e = /^(\d{1,4})(?:[.,](\d{1,3}))?s$/i.exec(t), e) {
            const t = Number(e[1]) + (e[2] ? Number("0." + e[2]) : 0);
            return Number.isFinite(t) ? t : null
        }
        return null
    }, $ = t => String(t || "").normalize("NFKC").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\ufeff]/g, "").trim(), S = t => $(t).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(), E = t => {
        const e = String(t || "").toLowerCase().replace(/^--?/, "");
        return ["putih", "white", "light", "terang"].includes(e) ? "light" : ["hitam", "black", "dark", "gelap"].includes(e) ? "dark" : null
    }, T = t => {
        const e = /^(?:--?)?(60|120)(?:fps)?$/i.exec(String(t || ""));
        return e ? Number(e[1]) : null
    }, B = t => {
        const e = $(t).split(/\s+/).filter(Boolean);
        let n = "dark",
            r = 60;
        const o = () => {
            let t = !0;
            for (; t && e.length;) {
                t = !1;
                const o = E(e[e.length - 1]);
                if (o) {
                    n = o, e.pop(), t = !0;
                    continue
                }
                const a = T(e[e.length - 1]);
                a && (r = a, e.pop(), t = !0)
            }
        };
        o(), (() => {
            let t = !0;
            for (; t && e.length > 1;) {
                t = !1;
                const o = E(e[0]);
                if (o) {
                    n = o, e.shift(), t = !0;
                    continue
                }
                const a = T(e[0]);
                a && (r = a, e.shift(), t = !0)
            }
        })();
        const a = [];
        for (; e.length && a.length < 2;) {
            const t = v(e[e.length - 1]);
            if (null === t) break;
            a.unshift(t), e.pop()
        }
        o();
        const i = e.join(" ").trim(),
            s = i.split(/\s+[-|]\s+/);
        return {
            query: i.replace(/\s+[-|]\s+/g, " "),
            track: s.length > 1 ? s[0].trim() : "",
            artist: s.length > 1 ? s.slice(1).join(" ").trim() : "",
            start: a.length ? a[0] : null,
            end: a.length > 1 ? a[1] : null,
            theme: n,
            fps: r
        }
    };
    async function N(t, e = 15e3, n = {}) {
        const r = await fetch(t, {
            ...n,
            signal: AbortSignal.timeout(e),
            headers: {
                "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Mobile Safari/537.36",
                ...n.headers || {}
            }
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return Buffer.from(await r.arrayBuffer())
    }
    const D = async (t, e, n) => JSON.parse((await N(t, e, n)).toString("utf8")), L = async (t, e, n, r) => {
        try {
            await t.sendMessage(e, {
                react: {
                    text: r,
                    key: n
                }
            })
        } catch {}
    }, A = encodeURIComponent;

    function C(t) {
        const e = [],
            n = /\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g;
        for (const r of String(t || "").split(/\r?\n/)) {
            const t = [...r.matchAll(n)];
            if (!t.length) continue;
            let o = r.replace(n, "").trim(),
                a = null;
            if (/<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/.test(o)) {
                const t = [],
                    e = /<(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)>([^<]*)/g;
                let n;
                for (; n = e.exec(o);) t.push({
                    t: 60 * Number(n[1]) + parseFloat(n[2].replace(":", ".")),
                    text: n[3]
                });
                t.length && (a = [], t.forEach((e, n) => {
                    const r = e.text.split(/\s+/).filter(Boolean),
                        o = (n + 1 < t.length ? t[n + 1].t : e.t + .5) - e.t;
                    r.forEach((t, n) => a.push({
                        w: t,
                        t: e.t + o * (n / r.length)
                    }))
                })), o = o.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
            }
            for (const n of t) e.push({
                time: 60 * Number(n[1]) + parseFloat(n[2].replace(":", ".")),
                text: o,
                words: a
            })
        }
        return e.sort((t, e) => t.time - e.time)
    }

    function I(t, e) {
        const n = S(e.query),
            r = t.trackName || t.name || "",
            o = S(r),
            a = S(`${r} ${t.artistName||""}`),
            i = /\b(remix|live|cover|karaoke|instrumental|sped|slowed|acoustic|nightcore)\b/;
        let s = 0;
        if (e.track) {
            const t = S(e.track);
            o === t ? s += 100 : o.includes(t) && (s += 60)
        } else o === n ? s += 100 : a === n ? s += 95 : a.includes(n) && (s += 60);
        const l = n.split(" ").filter(Boolean),
            c = a.split(" ");
        if (s += l.filter(t => c.includes(t)).length / Math.max(1, l.length) * 50, e.artist) {
            const n = S(t.artistName),
                r = S(e.artist);
            n && (n.includes(r) || r.includes(n)) && (s += 40)
        }
        const u = Number(t.duration) || 0;
        if (u && (u < 60 || u > 600) && (s -= 20), u && e.audioDuration) {
            const t = Math.abs(u - e.audioDuration);
            s += t <= 2 ? 50 : t <= 5 ? 30 : t <= 12 ? 5 : -30
        }
        return i.test(o) && !i.test(n) && (s -= 25), s
    }
    async function F(t) {
        let e = null;
        try {
            e = await async function(t) {
                const e = [];
                t.track && e.push(`https://lrclib.net/api/search?track_name=${A(t.track)}${t.artist?`&artist_name=${A(t.artist)}`:""}`), e.push(`https://lrclib.net/api/search?q=${A(t.query)}`);
                let n = null;
                for (const r of e) {
                    let e = null;
                    try {
                        e = await D(r, 15e3, {
                            headers: {
                                "Lrclib-Client": "IdeLyric3 (whatsapp bot)"
                            }
                        })
                    } catch {
                        continue
                    }
                    Array.isArray(e) && e.forEach((e, r) => {
                        if (!e.syncedLyrics || e.instrumental) return;
                        const o = I(e, t) - .4 * r;
                        (!n || o > n.sc) && (n = {
                            sc: o,
                            it: e
                        })
                    })
                }
                if (!n) return null;
                const r = n.it;
                return {
                    source: "lrclib",
                    track: r.trackName || r.name,
                    artist: r.artistName || "",
                    album: r.albumName || "",
                    duration: Number(r.duration) || 0,
                    rows: C(r.syncedLyrics)
                }
            }(t)
        } catch {}
        if (e && e.rows.length >= 3) return e;
        try {
            e = await async function(t) {
                const e = {
                        headers: {
                            Referer: "https://music.163.com/"
                        }
                    },
                    n = await D(`https://music.163.com/api/search/get/web?csrf_token=hlpretag=&hlposttag=&s=${A(t.query)}&type=1&offset=0&total=true&limit=8`, 15e3, e);
                let r = null;
                if ((n?.result?.songs || []).forEach((e, n) => {
                        const o = {
                                trackName: e.name,
                                artistName: (e.artists || []).map(t => t.name).join(" "),
                                duration: (e.duration || 0) / 1e3
                            },
                            a = I(o, t) - .4 * n;
                        (!r || a > r.sc) && (r = {
                            sc: a,
                            s: e,
                            item: o
                        })
                    }), !r) return null;
                const o = await D(`https://music.163.com/api/song/lyric?id=${r.s.id}&lv=1&kv=1&tv=-1`, 15e3, e),
                    a = C(o?.lrc?.lyric);
                return a.length < 3 ? null : {
                    source: "netease",
                    track: r.item.trackName,
                    artist: r.item.artistName,
                    album: r.s.album?.name || "",
                    duration: r.item.duration,
                    rows: a
                }
            }(t)
        } catch {}
        return e && e.rows.length >= 3 ? e : null
    }
    async function _(t, e, n = "bin") {
        if (!t || t.length < 4e4) throw new Error("audio terlalu kecil");
        if (t.length > 83886080) throw new Error("audio terlalu besar");
        const r = n.replace(/[^a-z0-9]/gi, "").slice(0, 8) || "bin",
            o = u.join(e, `audio-${Date.now()}.${r}`);
        return l.writeFileSync(o, t), o
    }

    function j(t) {
        const e = `${s("ffmpeg",["-hide_banner","-i",t],{encoding:"utf8",timeout:3e4}).stderr||""}`;
        if (!/Audio:/.test(e)) return 0;
        const n = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(e);
        return n ? 3600 * Number(n[1]) + 60 * Number(n[2]) + Number(n[3]) : 0
    }
    async function O(t, e) {
        const n = await D(`https://apiii-xrina.my.id/download/play?q=${A(t)}`, 6e4),
            r = n.data || {},
            o = r.music || r.media?.[0];
        if (!n.status || !o) throw new Error("API Riin tidak memberi link audio");
        const a = await _(await N(o, 18e4), e, "mp3"),
            i = j(a);
        if (i < 20) throw new Error("file audio dari API tidak valid");
        return {
            file: a,
            duration: i
        }
    }
    const R = new Set(["oh", "ooh", "ohh", "ooo", "oooh", "yeah", "yea", "hey", "la", "na", "nah", "uh", "uhh", "ah", "aah", "ahh", "mm", "mmm", "mmmm", "hmm", "woah", "whoa", "ay", "ayy", "yo", "ha", "eh", "huh", "woo", "doo", "da", "du"]),
        q = new Set(["fn", "let", "mut", "pub", "use", "mod", "struct", "enum", "impl", "trait", "match", "if", "else", "while", "for", "in", "loop", "return", "async", "await", "move", "ref", "self", "Self", "super", "crate", "type", "where", "true", "false", "as", "break", "continue"]),
        z = new Set(["if", "when", "whenever", "once", "unless", "since", "because", "cause", "jika", "bila", "kalau"]),
        P = new Set(["while", "until", "till", "during", "selama", "hingga"]),
        Y = ["still vivid", "only in my mind", "never forgot you", "somewhere quiet", "hard to let go", "still here", "echoes remain", "unresolved memory"],
        U = [
            ["move_on()", "deprecated"],
            ["let_go()", "unreachable"],
            ["forget_all()", "never_called"],
            ["stay_here()", "deprecated"]
        ],
        G = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""),
        K = t => t ? t[0].toUpperCase() + t.slice(1) : t;

    function X(t) {
        const e = [];
        for (const n of t.replace(/[()\[\]{}"“”]/g, " ").split(/\s+/).filter(Boolean)) {
            const t = G(n);
            if (!t) continue;
            const r = n.replace(/[’`]/g, "'").replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "").toLowerCase() || t,
                o = /^\d/.test(t) ? `_${t}` : t;
            e.push({
                raw: r,
                id: o,
                Id: K(o)
            })
        }
        return e
    }
    const W = [
        [1, 1, "fn:{0} pun:( pun:) pun:;"],
        [1, 1, "kw:let _ var:{0} _ pun:= _ var:{0} pun:;"],
        [1, 1, "pun:. fn:{0} pun:( pun:) pun:;"],
        [2, 2, "kw:let _ var:{0} _ pun:= _ fn:{1} pun:( pun:) pun:;"],
        [2, 2, "var:{0} pun:. fn:{1} pun:( pun:) pun:;"],
        [2, 2, "fn:{0} pun:( NL > var:{1} pun:) pun:;"],
        [2, 2, 'pun:. fn:{0} pun:( NL > err:{"1} pun:) pun:;'],
        [3, 3, "var:{0} pun:. fn:{1} pun:( NL > var:{2} pun:) pun:;"],
        [3, 3, "fn:{0} pun:( var:{1} pun:) NL > pun:. fn:{2} pun:( pun:) pun:;"],
        [3, 3, "kw:let _ var:{0} _ pun:= _ var:{1} pun:. fn:{2} pun:( pun:) pun:;"],
        [3, 3, "pun:. fn:{0} pun:( NL > var:{1} pun:. err:{2} pun:) pun:;"],
        [4, 4, 'fn:{0} pun:( var:{1} pun:) NL > pun:. fn:{2} pun:( NL > err:{"3} pun:) pun:;'],
        [4, 4, "var:{0} pun:. fn:{1} pun:( NL > var:{2} pun:. err:{3} pun:) pun:;"],
        [4, 99, "fn:{0..1} pun:( NL > var:{2..} pun:) pun:;"],
        [5, 99, "var:{0} pun:. fn:{1..2} pun:( NL > var:{3..} pun:) pun:;"],
        [5, 99, 'fn:{0..1} pun:( var:{2} pun:) NL > pun:. fn:{3} pun:( NL > err:{"4..} pun:) pun:;'],
        [6, 99, "var:{0..1} pun:. fn:{2..3} pun:( NL > var:{4} pun:. err:{5..} pun:) pun:;"]
    ];
    const J = t => Math.max(1, (t.match(/[aeiouy]+/g) || []).length);

    function V(t) {
        const e = t.words.length;
        if (t.given && t.given.length === e) return t.given.map((n, r) => ({
            a: n.t,
            b: r + 1 < e ? Math.max(n.t + .08, t.given[r + 1].t) : Math.min(t.end, n.t + 1.1)
        }));
        const n = t.words.map((t, n) => (J(t.raw) + .07 * t.raw.length) * (n === e - 1 ? 1.4 : 1)),
            r = n.reduce((t, e) => t + e, 0),
            o = t.words.reduce((t, e) => t + J(e.raw), 0),
            a = d(t.end - t.time - .15, .4, Math.max(1.2, .55 * o + .6));
        let i = 0;
        return n.map(e => {
            const n = t.time + i / r * a;
            return i += e, {
                a: n,
                b: t.time + i / r * a
            }
        })
    }

    function H(t, e) {
        let n = 0,
            r = t.length - 1,
            o = -1;
        for (; n <= r;) {
            const a = n + r >> 1;
            t[a] <= e ? (o = a, n = a + 1) : r = a - 1
        }
        return o
    }

    function Q(t, e) {
        const {
            doc: n,
            ev: r,
            evT: o,
            born: a
        } = t, i = H(o, e), s = Math.max(0, H(a, e));
        if (i < 0) return {
            li: Math.min(2, n.length - 1),
            col: n[Math.min(2, n.length - 1)].text.length,
            last: -9
        };
        const l = r[i];
        return l.li >= s ? {
            li: l.li,
            col: l.col + 1,
            last: o[i]
        } : {
            li: s,
            col: 0,
            last: o[i]
        }
    }
    const Z = 64,
        tt = '"Roboto Mono", "DejaVu Sans Mono", "Liberation Mono", monospace',
        et = '"Inter", "DejaVu Sans", "Liberation Sans", sans-serif',
        nt = [
            ["IDEMono4", "roboto-mono", 400, "normal", "RobotoMono-Regular"],
            ["IDEMono5", "roboto-mono", 500, "normal", "RobotoMono-Medium"],
            ["IDEMono7", "roboto-mono", 700, "normal", "RobotoMono-Bold"],
            ["IDEMonoI", "roboto-mono", 400, "italic", "RobotoMono-Italic"],
            ["IDESans5", "inter", 500, "normal", null],
            ["IDESans7", "inter", 700, "normal", null]
        ],
        rt = {
            code: `700 38px "IDEMono7", ${tt}`,
            codeB: `700 38px "IDEMono7", ${tt}`,
            codeR: `400 38px "IDEMono4", ${tt}`,
            codeI: `italic 400 38px "IDEMonoI", ${tt}`,
            ui: `500 38px "IDESans5", ${et}`,
            uiB: `700 38px "IDESans7", ${et}`
        },
        ot = {
            dark: {
                isLight: !1,
                bgStops: ["#07090e", "#0b0e15", "#040508"],
                fadeBg: [4, 5, 8],
                blend: "lighter",
                palette: {
                    kw: "#c792ea",
                    ty: "#73daca",
                    fn: "#70b2ff",
                    var: "#ffae66",
                    str: "#82daee",
                    err: "#ff667c",
                    cm: "#5e6b86",
                    cmt: "#5e6b86",
                    pun: "#a9b1d6",
                    sp: "#ffffff"
                },
                bandFill: [24, 32, 50],
                bandAlpha: .56,
                accentErr: [255, 95, 118],
                accentOk: [112, 178, 255],
                caretCore: [255, 255, 255],
                gutterDim: [62, 72, 94],
                gutterAct: [176, 190, 220],
                tabBg: [15, 19, 29],
                tabText: [235, 240, 255],
                tabDim: [120, 130, 152],
                crumbText: [112, 124, 150],
                divider: [30, 38, 56],
                ghostBg: [24, 30, 44],
                ghostBorder: [52, 64, 92],
                ghostText: [132, 146, 176],
                popBg: [16, 21, 33],
                popBorder: [48, 60, 88],
                popSel: [32, 46, 74],
                popText: [235, 240, 255],
                popDim: [120, 132, 158],
                popDet: [115, 218, 202],
                popDetDim: [90, 98, 122],
                termBg: [8, 10, 16],
                termBorder: [36, 44, 64],
                termText: [235, 240, 255],
                termDim: [92, 104, 130],
                termOut: [130, 145, 175],
                squiggle: [255, 78, 102],
                reflAlpha: .25,
                hotMix: [255, 255, 255]
            },
            light: {
                isLight: !0,
                bgStops: ["#f8fafc", "#ffffff", "#f1f5f9"],
                fadeBg: [248, 250, 252],
                blend: "source-over",
                palette: {
                    kw: "#8839ef",
                    ty: "#0f766e",
                    fn: "#1d4ed8",
                    var: "#c2410c",
                    str: "#0369a1",
                    err: "#dc2626",
                    cm: "#64748b",
                    cmt: "#64748b",
                    pun: "#334155",
                    sp: "#0f172a"
                },
                bandFill: [219, 234, 254],
                bandAlpha: .65,
                accentErr: [220, 38, 38],
                accentOk: [37, 99, 235],
                caretCore: [15, 23, 42],
                gutterDim: [148, 163, 184],
                gutterAct: [30, 41, 59],
                tabBg: [241, 245, 249],
                tabText: [15, 23, 42],
                tabDim: [100, 116, 139],
                crumbText: [100, 116, 139],
                divider: [203, 213, 225],
                ghostBg: [241, 245, 249],
                ghostBorder: [203, 213, 225],
                ghostText: [71, 85, 105],
                popBg: [255, 255, 255],
                popBorder: [203, 213, 225],
                popSel: [219, 234, 254],
                popText: [15, 23, 42],
                popDim: [100, 116, 139],
                popDet: [15, 118, 110],
                popDetDim: [148, 163, 184],
                termBg: [241, 245, 249],
                termBorder: [203, 213, 225],
                termText: [15, 23, 42],
                termDim: [100, 116, 139],
                termOut: [71, 85, 105],
                squiggle: [220, 38, 38],
                reflAlpha: .16,
                hotMix: [15, 23, 42]
            }
        };

    function at(t, e, n, r, o, a, i = 3) {
        const s = a ? n : r,
            l = a ? r : n,
            c = a ? 4 : 4 * n,
            u = a ? 4 * n : 4,
            f = 1 / (2 * o + 1);
        for (let n = 0; n < l; n++) {
            const r = n * u;
            for (let n = 0; n < i; n++) {
                let a = 0;
                for (let e = 0; e <= o && e < s; e++) a += t[r + e * c + n];
                for (let i = 0; i < s; i++) {
                    e[r + i * c + n] = a * f;
                    const l = i + o + 1,
                        u = i - o;
                    l < s && (a += t[r + l * c + n]), u >= 0 && (a -= t[r + u * c + n])
                }
            }
        }
    }

    function it(t, e, n, r, o = 3) {
        if (r < .4) return;
        const a = new Uint8ClampedArray(t.length);
        for (const i of function(t) {
                const e = Math.sqrt(12 * t * t / 3 + 1);
                let n = Math.floor(e);
                n % 2 == 0 && n--;
                const r = n + 2,
                    o = Math.round((12 * t * t - 3 * n * n - 12 * n - 9) / (-4 * n - 4));
                return Array.from({
                    length: 3
                }, (t, e) => e < o ? n : r)
            }(r)) {
            const r = Math.max(0, i - 1 >> 1);
            at(t, a, e, n, r, !0, o), at(a, t, e, n, r, !1, o)
        }
    }
    const st = [0, 1.3, 2.8, 5, 8.5, 13],
        lt = [1.5, 1.5, 1, .7, .5, .35];

    function ct(t, e, n, r, o, a) {
        const i = o === 1 / 0 ? r.text.length : ((t, e) => H(t.times, e) + 1)(r, o);
        if (i <= 0) return;
        const s = n.cw;
        for (const e of r.runs) {
            const l = Math.min(e.text.length, i - e.c0);
            if (l <= 0) continue;
            const c = n.colors[e.role] || n.colors.pun,
                u = "cm" === e.role || "cmt" === e.role ? "codeI" : "code";
            let f = 0;
            for (; f < l;) {
                let n = Math.min(6, l - f);
                const i = a ? o - r.times[e.c0 + f] : 9;
                if (a)
                    if (i < .28) n = 1;
                    else {
                        let t = 1;
                        for (; t < n && o - r.times[e.c0 + f + t] >= .28;) t++;
                        n = t
                    } t(e.text.slice(f, f + n), (r.x0 + e.c0 + f) * s, c, i < .28 ? 1 - i / .28 : 0, u), f += n
            }
        }
        for (const t of r.tokens)(t.err || t.sq) && (o !== 1 / 0 && o < t.t1 + .12 || e((r.x0 + t.c0) * s, (r.x0 + t.c1) * s))
    }
    async function ut(t, e, n) {
        if (e.cache[n]) return e.cache[n];
        const a = st[n],
            i = lt[n],
            s = Math.ceil(3 * a) + 6,
            l = e.x0 * t.cw - s,
            c = -38 - s,
            u = Math.max(2, Math.ceil((e.text.length * t.cw + 2 * s) * i)),
            f = Math.max(2, Math.ceil((55.1 + 2 * s) * i)),
            h = r(u, f),
            m = h.getContext("2d");
        t.theme.isLight || (m.fillStyle = "#000", m.fillRect(0, 0, u, f), m.globalCompositeOperation = "lighter"), m.setTransform(i, 0, 0, i, -l * i, -c * i), ct((t, e, n, r, o) => {
            m.font = rt[o], m.fillStyle = M(n, 1), m.fillText(t, e, 0)
        }, (e, n) => {
            m.strokeStyle = M(t.theme.squiggle, .95), m.lineWidth = 2.4, m.beginPath();
            for (let t = e, r = 0; t <= n; t += 4, r++) {
                const e = 10.64 + (r % 2 ? 2.5 : -.5);
                r ? m.lineTo(t, e) : m.moveTo(t, e)
            }
            m.stroke()
        }, t, e, 1 / 0, !1), m.setTransform(1, 0, 0, 1, 0, 0);
        const p = m.getImageData(0, 0, u, f);
        it(p.data, u, f, a * i, t.theme.isLight ? 4 : 3), m.putImageData(p, 0, 0);
        const d = await o(h.toBuffer("image/png"));
        return e.cache[n] = {
            img: d,
            x0: l,
            y0: c,
            s: i,
            w: u,
            h: f
        }, e.cache[n]
    }

    function ft(t, e, n, r, o, a) {
        const i = t(e, n),
            s = t(e + r, n);
        if (i[0] > 880 && s[0] > 880 || i[0] < -160 && s[0] < -160) return null;
        if (i[1] > 1480 || i[1] < -200) return null;
        const l = t(e, a ? n - o : n + o);
        return [(s[0] - i[0]) / r, (s[1] - i[1]) / r, (l[0] - i[0]) / o, (l[1] - i[1]) / o, i[0], i[1]]
    }

    function ht(t, e, n, r) {
        const o = 1 + 2 * r * n,
            a = r * (n * n),
            i = r * a,
            s = 1 / (o + i),
            l = (o * t.x + r * t.v + i * e) * s;
        t.v = (t.v + a * (e - t.x)) * s, t.x = l
    }
    const mt = t => t < .65 ? 1 : .24 + .76 * Math.exp(.7 * -(t - .65));

    function pt(t, e, n = 1) {
        t.setTransform(e[0] * n, e[1] * n, e[2] * n, e[3] * n, e[4], e[5])
    }

    function dt(t, e, n, r, o, a, i, s, l, c = 1) {
        const u = ft(e, r, o, Math.max(t.cw, n.length * t.cw), 38, l);
        if (!u) return;
        const f = t.ctx;
        pt(f, u, c), t.curFont !== s && (f.font = rt[s], t.curFont = s), f.fillStyle = M(a, i), f.fillText(n, 0, 0)
    }

    function gt(t, e, n, r, o, a, i) {
        ct((n, o, i, s, l) => {
            return dt(t, e, n, o, r, s ? (c = i, u = t.theme.hotMix, f = .38 * s, [c[0] + (u[0] - c[0]) * f, c[1] + (u[1] - c[1]) * f, c[2] + (u[2] - c[2]) * f]) : i, a, l, !1);
            var c, u, f
        }, (n, o) => function(t, e, n, r, o, a) {
            const i = t.ctx;
            i.setTransform(1, 0, 0, 1, 0, 0), i.strokeStyle = M(t.theme.squiggle, .95 * a), i.lineWidth = Math.max(1.2, 2.3 * e(n, o)[2]), i.beginPath();
            let s = 0;
            for (let t = n; t <= r; t += 4, s++) {
                const n = e(t, o + 10.64 + (s % 2 ? 2.5 : -.5));
                s ? i.lineTo(n[0], n[1]) : i.moveTo(n[0], n[1])
            }
            i.stroke()
        }(t, e, n, o, r, a), t, n, o, i)
    }

    function wt(t, e, n, r, o) {
        const a = t.ctx,
            i = Math.max(16, Math.round(8 * t.cw * n.s)),
            s = r + n.y0,
            l = s + n.h / n.s;
        a.globalAlpha = d(o);
        for (let t = 0; t < n.w; t += i) {
            const r = Math.min(i, n.w - t),
                o = n.x0 + t / n.s,
                c = n.x0 + (t + r) / n.s,
                u = e(o, s),
                f = e(c, s);
            if (u[0] > 920 && f[0] > 920 || u[0] < -200 && f[0] < -200) continue;
            const h = e(o, l);
            u[1] > 1580 && h[1] > 1580 || u[1] < -300 && h[1] < -300 || (a.setTransform((f[0] - u[0]) / r, (f[1] - u[1]) / r, (h[0] - u[0]) / n.h, (h[1] - u[1]) / n.h, u[0], u[1]), a.drawImage(n.img, t, 0, r, n.h, 0, 0, r, n.h))
        }
        a.globalAlpha = 1
    }

    function bt(t, e) {
        t.beginPath(), e.forEach((e, n) => n ? t.lineTo(e[0], e[1]) : t.moveTo(e[0], e[1])), t.closePath()
    }

    function xt(t, e, n, r, o) {
        return [t(e, n), t(r, n), t(r, o), t(e, o)]
    }

    function yt(t, e, n, r, o, a, i) {
        const s = t.ctx;
        s.setTransform(1, 0, 0, 1, 0, 0), bt(s, xt(e, n, r, o, a)), s.fillStyle = i, s.fill()
    }
    async function Mt(t) {
        const e = r(h, m),
            n = e.getContext("2d"),
            a = n.createLinearGradient(0, 0, 0, m);
        return a.addColorStop(0, t.bgStops[0]), a.addColorStop(.5, t.bgStops[1]), a.addColorStop(1, t.bgStops[2]), n.fillStyle = a, n.fillRect(0, 0, h, m), o(e.toBuffer("image/png"))
    }

    function kt(t, e) {
        const n = new Float32Array(h * m),
            r = e ? .14 : .72;
        for (let t = 0; t < m; t++)
            for (let e = 0; e < h; e++) {
                const o = (e - 360) / 360,
                    a = (t - 640) / 640,
                    i = Math.sqrt(o * o * .88 + a * a * .96);
                n[t * h + e] = 1 - r * w(d((i - .32) / .9))
            }
        const o = y(7842321 ^ t),
            a = new Int8Array(65536),
            i = e ? 1.5 : 3;
        for (let t = 0; t < a.length; t++) a[t] = Math.round((o() + o() - 1) * i);
        return {
            vig: n,
            noise: a
        }
    }

    function vt() {
        const t = new Int16Array(h),
            e = new Float32Array(h);
        for (let n = 0; n < h; n++) {
            const r = (n - 4) / 8,
                o = d(Math.floor(r), 0, 89);
            t[n] = o, e[n] = d(r - o, 0, 1)
        }
        const n = new Int16Array(m),
            r = new Float32Array(m);
        for (let t = 0; t < m; t++) {
            const e = (t - 4) / 8,
                o = d(Math.floor(e), 0, 159);
            n[t] = o, r[t] = d(e - o, 0, 1)
        }
        return {
            gw: 90,
            gh: 160,
            a8: new Uint8ClampedArray(57600),
            a16: new Uint8ClampedArray(14400),
            rb: new Float32Array(273),
            gx0: t,
            gfx: e,
            gy0: n,
            gfy: r
        }
    }
    async function $t(t, e) {
        const n = t.fps,
            r = e / n,
            o = function(t, e, n) {
                if (!t) {
                    const t = e / n;
                    return {
                        bass: .4 + .3 * Math.sin(2 * t * Math.PI * 1.6),
                        rms: .4,
                        onset: 0
                    }
                }
                const r = Math.min(e, t.bass.length - 1);
                return {
                    bass: t.bass[r],
                    rms: t.rms[r],
                    onset: t.onset[r]
                }
            }(t.audio, e, n);
        t.env = o;
        const a = function(t, e, n) {
                const {
                    tl: r,
                    dir: o,
                    env: a
                } = t, i = Q(r, e + .14), s = Q(r, e + .22), l = function(t, e) {
                    let n = 0;
                    for (const r of t.gaps) {
                        const t = b(d((e - r.a) / .65)),
                            o = b(d((r.b - e) / .65));
                        n = Math.max(n, Math.min(t, o))
                    }
                    return n
                }(r, e), c = b(d((e - (r.dur - 2.2)) / 1.65)), u = 1 - b(d(e / t.introEnd)), f = t.zMacro * g(1, .58, l) * g(1, t.zFit / t.zMacro, c) * g(1, .64, u) * (1 + .012 * a.bass + .006 * Math.sin(.55 * e));
                let m = function(t, e, n, r) {
                        const o = t.doc[n],
                            a = (o.x0 + r) * t.cw,
                            i = o.x0 * t.cw;
                        return Math.max(a - .14 * h / e, i + 244.8 / e)
                    }(t, t.zMacro * g(1, .58, l), s.li, s.col),
                    p = i.li * Z - 9.5 - 1.3 * l * Z;
                m = g(m, t.docCx, .42 * l), m = g(m, t.docCx, c), p = g(p, t.docCy, c), m = g(m, t.titleX, u), p = g(p, t.titleY, u);
                const x = g(.018 * Math.sin(.35 * e) - .115, -.068, c),
                    y = g(-.04, -.018, c) - .03 * l,
                    M = g(.1, .055, c) + .03 * l,
                    k = Math.abs(m - o.fx.x) * Math.exp(o.lz.x),
                    v = 4.2 + 2.8 * w(d((k - .35 * h) / 576));
                return ht(o.fx, m, v, n), ht(o.fy, p, 4.6, n), ht(o.lz, Math.log(f), 2.8, n), ht(o.roll, x, 3.2, n), ht(o.pitch, y, 3.2, n), ht(o.yaw, M, 3.2, n), {
                    fx: o.fx.x,
                    fy: o.fy.x,
                    z: Math.exp(o.lz.x),
                    roll: o.roll.x,
                    pitch: o.pitch.x,
                    yaw: o.yaw.x,
                    pull: l,
                    out: c,
                    intro: u,
                    dof: d(1 - .72 * l - .92 * c, .06, 1),
                    car: i
                }
            }(t, r, 1 / n),
            i = function(t) {
                const e = Math.cos(t.roll),
                    n = Math.sin(t.roll),
                    r = Math.cos(t.pitch),
                    o = Math.sin(t.pitch),
                    a = Math.cos(t.yaw),
                    i = Math.sin(t.yaw),
                    s = a * e - i * o * n,
                    l = -r * n,
                    c = a * n + i * o * e,
                    u = r * e,
                    f = -i * r,
                    h = o,
                    m = t.z,
                    p = t.fx,
                    d = t.fy;
                return (t, e) => {
                    const n = (t - p) * m,
                        r = (e - d) * m,
                        o = 900 / Math.max(80, 900 + f * n + h * r);
                    return [360 + (s * n + l * r) * o, 640 + (c * n + u * r) * o, o * m]
                }
            }(a),
            s = t.ctx,
            l = t.doc,
            c = t.theme.blend;
        t.curFont = "", s.globalCompositeOperation = "source-over", s.globalAlpha = 1, s.setTransform(1, 0, 0, 1, 0, 0), s.drawImage(t.bg, 0, 0);
        const u = Q(t.tl, r),
            f = 1344 / a.z,
            p = d(Math.floor((a.fy - f) / Z), 0, l.length - 1),
            x = d(Math.ceil((a.fy + f) / Z), 0, l.length - 1),
            y = (1 - .7 * a.pull) * (1 - a.out);
        ! function(t, e, n, r) {
            if (r < .02) return;
            const o = t.theme,
                a = n.li * Z - 9.5,
                i = 30.72;
            yt(t, e, -3.8 * t.cw, a - i, t.rightX, a + i, M(o.bandFill, o.bandAlpha * r));
            const s = t.doc[n.li].tokens.some(t => "err" === t.role || t.sq) ? o.accentErr : o.accentOk;
            yt(t, e, -1.25 * t.cw, a - i, -1 * t.cw, a + i, M(s, .92 * r))
        }(t, i, u, y), s.globalCompositeOperation = c,
            function(t, e, n, r, o) {
                if (o < .02) return;
                const a = t.ctx,
                    i = t.doc[n.li];
                if (!i || i.born > r) return;
                const s = n.li * Z,
                    l = 2 * (s + .34 * 38) - s + 2;
                ct((n, r, i, s, c) => {
                    const u = ft(e, r, l, Math.max(t.cw, n.length * t.cw), 38, !0);
                    if (!u) return;
                    pt(a, u), t.curFont !== c && (a.font = rt[c], t.curFont = c);
                    const f = a.createLinearGradient(0, 0, 0, -34.2);
                    f.addColorStop(0, M(i, t.theme.reflAlpha * o)), f.addColorStop(1, M(i, 0)), a.fillStyle = f, a.fillText(n, 0, 0)
                }, () => {}, t, i, r, !1)
            }(t, i, u, r, y);
        for (let e = p; e <= x; e++) {
            const n = l[e];
            if (n.born > r) continue;
            const o = e * Z,
                u = Math.abs(o - 9.5 - a.fy) / Z,
                f = mt(u);
            if (f < .015) continue;
            const h = d(1.45 * (u - 1.35) * a.dof, 0, 5),
                m = r < n.t1 + .35,
                p = m ? 0 : w(d((h - .35) / .55));
            if (p < .999 && (s.globalCompositeOperation = c, gt(t, i, n, o, r, f * (1 - p), m)), p > .001) {
                const e = Math.max(1, h),
                    r = Math.min(5, Math.floor(e)),
                    a = r >= 5 ? 0 : e - r;
                s.globalCompositeOperation = c, wt(t, i, await ut(t, n, r), o, f * p * (1 - a)), a > .01 && wt(t, i, await ut(t, n, r + 1), o, f * p * a)
            }
        }
        s.globalCompositeOperation = c,
            function(t, e, n, r, o, a, i) {
                const s = t.theme,
                    l = t.cw;
                for (let c = a; c <= i; c++) {
                    if (t.doc[c].born > n) continue;
                    const a = c * Z,
                        i = Math.abs(a - 9.5 - r.fy) / Z,
                        u = d(1.45 * (i - 1.35) * r.dof, 0, 5),
                        f = mt(i) * (1 - w(d((u - .35) / 1.2)));
                    f < .02 || dt(t, e, String(c + 1).padStart(2, "0"), -3.2 * l, a, c === o.li ? s.gutterAct : s.gutterDim, f, "codeR", !1, .72)
                }
            }(t, i, r, a, u, p, x), s.globalCompositeOperation = "source-over",
            function(t, e, n) {
                if (n < .02) return;
                const r = t.theme,
                    o = t.cw,
                    a = t.chrome,
                    i = -3.4 * o,
                    s = a.tabY;
                yt(t, e, i, s - 62.72, i + a.wTab1, s + 14.08, M(r.tabBg, .94 * n)), yt(t, e, i, s - 62.72, i + a.wTab1, s - 62.72 + 4, M(r.accentErr, .95 * n)), yt(t, e, i + .5 * o, s - 39.68, i + 1.85 * o, s - 5.12, M([185, 92, 48], .95 * n)), dt(t, e, "RS", i + .62 * o, s - 12.8, [255, 235, 220], n, "uiB", !1, .44), dt(t, e, a.tab1, i + 2.25 * o, s - 12.8, r.tabText, n, "uiB", !1, .6), yt(t, e, i + a.wTab1 - 1.15 * o, s - 30.72, i + a.wTab1 - .72 * o, s - 14.08, M([234, 179, 8], .95 * n));
                const l = i + a.wTab1 + .8 * o;
                yt(t, e, l, s - 39.68, l + 1.35 * o, s - 5.12, M([130, 74, 52], .78 * n)), dt(t, e, "RS", l + .12 * o, s - 12.8, [245, 230, 220], .85 * n, "uiB", !1, .44), dt(t, e, "memories.rs", l + 1.75 * o, s - 12.8, r.tabDim, .85 * n, "ui", !1, .6);
                const c = a.crumbY;
                dt(t, e, a.crumb, i + .2 * o, c, r.crumbText, .9 * n, "ui", !1, .52), yt(t, e, i, c + 17.92, t.rightX, c + 19.84, M(r.divider, .8 * n))
            }(t, i, 1 - w(d((Math.abs(t.chrome.tabY - a.fy) / Z - 3.5) / 4.5))),
            function(t, e, n, r, o) {
                const a = t.ctx,
                    i = t.theme,
                    s = t.cw;
                for (let l = r; l <= o; l++) {
                    const r = t.doc[l];
                    if (!r.ghost || n < r.t1 + .12) continue;
                    const o = w(d((n - (r.t1 + .12)) / .35));
                    if (o < .02) continue;
                    const c = l * Z,
                        u = (r.x0 + r.text.length + 1.4) * s,
                        f = (.62 * r.ghost.length + 1.6) * s,
                        h = c - .68 * 38,
                        m = c + 6.08;
                    yt(t, e, u, h, u + f, m, M(i.ghostBg, .9 * o)), a.setTransform(1, 0, 0, 1, 0, 0), bt(a, xt(e, u, h, u + f, m)), a.strokeStyle = M(i.ghostBorder, .9 * o), a.lineWidth = Math.max(1, 1.2 * e(u, h)[2]), a.stroke(), dt(t, e, r.ghost, u + .75 * s, c - 2.28, i.ghostText, .92 * o, "codeR", !1, .56)
                }
            }(t, i, r, p, x),
            function(t, e, n, r, o) {
                if (o < .02) return;
                const a = t.ctx,
                    i = t.theme;
                for (const s of [r.li, r.li - 1]) {
                    const r = t.doc[s];
                    if (r)
                        for (const l of r.tokens) {
                            if (!l.pop) continue;
                            const c = l.t0 + .25 * (l.t1 - l.t0),
                                u = l.t1 + .45;
                            if (n < c || n > u + .18) continue;
                            const f = w(d((n - c) / .16)) * (1 - w(d((n - u) / .2))) * o;
                            if (f < .02) continue;
                            const h = l.pop,
                                m = t.cw,
                                p = 48.64,
                                g = Math.max(...h.map(t => t.label.length + t.detail.length)) + 6,
                                b = (r.x0 + l.c0) * m - .4 * m,
                                x = s * Z + 33.28,
                                y = b + Math.max(18, .78 * g) * m,
                                k = x + h.length * p + 8;
                            a.setTransform(1, 0, 0, 1, 0, 0), bt(a, xt(e, b, x, y, k)), a.fillStyle = M(i.popBg, .97 * f), a.fill(), a.strokeStyle = M(i.popBorder, .92 * f), a.lineWidth = Math.max(1, 1.6 * e(b, x)[2]), a.stroke(), h.forEach((n, r) => {
                                const o = x + 4 + r * p;
                                n.selected && yt(t, e, b + 6, o + 2, y - 6, o + p - 2, M(i.popSel, .94 * f));
                                const a = n.selected ? i.accentOk : i.popDim;
                                yt(t, e, b + .6 * m, o + .36 * p, b + 1 * m, o + .62 * p, M(a, f)), dt(t, e, n.label, b + 1.5 * m, o + .7 * p, n.selected ? i.popText : i.popDim, f, n.selected ? "codeB" : "codeR", !1, .66);
                                const s = n.detail.length * m * .54;
                                dt(t, e, n.detail, y - s - .8 * m, o + .68 * p, n.selected ? i.popDet : i.popDetDim, .9 * f, "codeR", !1, .54)
                            })
                        }
                }
            }(t, i, r, u, y),
            function(t, e, n, r) {
                if (r < .02) return;
                const o = t.theme,
                    a = t.cw,
                    i = t.termY,
                    s = -3.4 * a;
                yt(t, e, s, i, t.rightX, i + 230.4, M(o.termBg, .96 * r)), yt(t, e, s, i, t.rightX, i + 2, M(o.termBorder, .9 * r)), dt(t, e, "PROBLEMS   OUTPUT", s + .4 * a, i + 39.68, o.termDim, .85 * r, "ui", !1, .5), dt(t, e, "TERMINAL", s + 9.2 * a, i + 39.68, o.termText, r, "uiB", !1, .52), yt(t, e, s + 9.2 * a, i + 51.2, s + 12.8 * a, i + 53.76, M(o.accentErr, r)), dt(t, e, "DEBUG CONSOLE", s + 14 * a, i + 39.68, o.termDim, .85 * r, "ui", !1, .5), dt(t, e, `${t.meta.artistSlug}/${t.meta.slug}`, s + .4 * a, i + 97.28, t.colors.ty, r, "codeB", !1, .55);
                const l = (t.meta.artistSlug.length + t.meta.slug.length + 2.5) * a * .55;
                dt(t, e, "main*", s + .4 * a + l, i + 97.28, t.colors.kw, r, "codeR", !1, .55), dt(t, e, "cargo run --release", s + .4 * a + l + 3.6 * a, i + 97.28, o.termText, r, "codeB", !1, .55), dt(t, e, `  Compiling ${t.meta.slug} v0.1.0`, s + .4 * a, i + 142.08, o.termOut, .9 * r, "codeR", !1, .54), n >= t.tl.lastT - .3 && dt(t, e, `error: still_${t.meta.slug}`, s + .4 * a, i + 186.88, t.colors.err, r, "codeB", !1, .56)
            }(t, i, r, d(Math.max(a.out, 1 - w(d((t.termY - a.fy) / Z - 4) / 3)))), s.globalCompositeOperation = c,
            function(t, e, n, r, o) {
                if (o < .02) return;
                const a = t.ctx,
                    i = t.theme,
                    s = t.doc[r.li],
                    l = (s.x0 + r.col) * t.cw + 1,
                    c = r.li * Z,
                    u = n - r.last,
                    f = u < .45 ? 1 : .4 + .6 * Math.abs(Math.sin(3.6 * (u - .45))),
                    h = s.tokens.some(t => "err" === t.role || t.sq) ? i.accentErr : i.accentOk;
                a.setTransform(1, 0, 0, 1, 0, 0);
                for (const [t, n] of [
                        [18, i.isLight ? .08 : .09],
                        [10, i.isLight ? .14 : .18]
                    ]) bt(a, xt(e, l - t / 2 + 2, c - 36.1, l + t / 2 + 2, c + 9.5)), a.fillStyle = M(h, n * f * o), a.fill();
                bt(a, xt(e, l, c - 34.96, l + 4.2, c + 8.36)), a.fillStyle = M(i.caretCore, .98 * f * o), a.fill()
            }(t, i, r, u, 1 - .85 * a.out);
        const k = Math.min(b(d(r / .45)), 1 - b(d((r - (t.dur - .55)) / .55)));
        return function(t, e, n) {
            const r = t.ctx.getImageData(0, 0, h, m).data,
                o = new Uint8ClampedArray(h * m * 4),
                {
                    vig: a,
                    noise: i
                } = t.luts,
                s = 256 * t.rnd() | 0,
                l = 256 * t.rnd() | 0,
                c = e >= .999 ? 1 : e;
            if (t.theme.isLight) {
                const n = t.theme.fadeBg,
                    u = 1 - e;
                for (let t = 0; t < m; t++) {
                    const f = t * h,
                        m = (t + l & 255) << 8;
                    for (let t = 0; t < h; t++) {
                        const l = f + t << 2,
                            h = a[f + t],
                            p = i[m + (t + s & 255)] * c;
                        o[l] = r[l] * h * e + n[0] * u + p, o[l + 1] = r[l + 1] * h * e + n[1] * u + p, o[l + 2] = r[l + 2] * h * e + n[2] * u + p, o[l + 3] = 255
                    }
                }
                return Buffer.from(o.buffer, o.byteOffset, o.byteLength)
            }
            const u = t.glow,
                f = function(t, e) {
                    const {
                        a8: n,
                        a16: r,
                        gw: o,
                        gh: a
                    } = e;
                    for (let e = 0; e < a; e++)
                        for (let r = 0; r < o; r++) {
                            let a = 0,
                                i = 0,
                                s = 0;
                            for (let n = 0; n < 4; n++) {
                                const o = (8 * e + (2 & n ? 6 : 2)) * h + 8 * r + (1 & n ? 6 : 2) << 2,
                                    l = t[o],
                                    c = t[o + 1],
                                    u = t[o + 2],
                                    f = l > c ? l > u ? l : u : c > u ? c : u;
                                if (f > 42) {
                                    let t = (f - 42) / 160;
                                    t > 1 && (t = 1), t = t * t * 1.25, a += l * t, i += c * t, s += u * t
                                }
                            }
                            const l = e * o + r << 2;
                            n[l] = .25 * a, n[l + 1] = .25 * i, n[l + 2] = .25 * s, n[l + 3] = 255
                        }
                    const i = o >> 1,
                        s = a >> 1;
                    for (let t = 0; t < s; t++)
                        for (let e = 0; e < i; e++) {
                            const a = t * i + e << 2,
                                s = 2 * t * o + 2 * e << 2,
                                l = s + (o << 2);
                            for (let t = 0; t < 3; t++) r[a + t] = n[s + t] + n[s + 4 + t] + n[l + t] + n[l + 4 + t] >> 2;
                            r[a + 3] = 255
                        }
                    it(n, o, a, 1.8), it(r, i, s, 1.6);
                    for (let t = 0; t < a; t++) {
                        const e = Math.min(s - 1, t >> 1) * i;
                        for (let a = 0; a < o; a++) {
                            const s = t * o + a << 2,
                                l = e + Math.min(i - 1, a >> 1) << 2;
                            n[s] = .8 * n[s] + .95 * r[l], n[s + 1] = .8 * n[s + 1] + .95 * r[l + 1], n[s + 2] = .8 * n[s + 2] + .95 * r[l + 2]
                        }
                    }
                    return n
                }(r, u),
                {
                    gw: p,
                    gh: d,
                    rb: g,
                    gx0: w,
                    gfx: b,
                    gy0: x,
                    gfy: y
                } = u;
            for (let t = 0; t < m; t++) {
                const u = t * h,
                    m = (t + l & 255) << 8,
                    M = x[t],
                    k = M + 1 < d ? M + 1 : M,
                    v = y[t];
                for (let t = 0; t < p; t++) {
                    const e = M * p + t << 2,
                        r = k * p + t << 2,
                        o = 3 * t;
                    g[o] = (f[e] + (f[r] - f[e]) * v) * n, g[o + 1] = (f[e + 1] + (f[r + 1] - f[e + 1]) * v) * n, g[o + 2] = (f[e + 2] + (f[r + 2] - f[e + 2]) * v) * n
                }
                g[3 * p] = g[3 * p - 3], g[3 * p + 1] = g[3 * p - 2], g[3 * p + 2] = g[3 * p - 1];
                for (let t = 0; t < h; t++) {
                    const n = u + t << 2,
                        l = 3 * w[t],
                        f = b[t],
                        h = a[u + t] * e,
                        p = i[m + (t + s & 255)] * c;
                    o[n] = (r[n] + g[l] + (g[l + 3] - g[l]) * f) * h + p, o[n + 1] = (r[n + 1] + g[l + 1] + (g[l + 4] - g[l + 1]) * f) * h + p, o[n + 2] = (r[n + 2] + g[l + 2] + (g[l + 5] - g[l + 2]) * f) * h + p, o[n + 3] = 255
                }
            }
            return Buffer.from(o.buffer, o.byteOffset, o.byteLength)
        }(t, k, (.58 + .25 * o.rms + .2 * o.bass) * (.65 + .35 * k))
    }
    const St = t.active || (t.active = new Set),
        Et = e.chat || e.key?.remoteJid,
        Tt = t => e.reply(t),
        Bt = `${(Nt=e).chat||Nt.key?.remoteJid}:${Nt.sender||Nt.key?.participant||""}`;
    var Nt;
    const Dt = `${e.prefix||"."}${f}`,
        Lt = t => (t || "").replace(new RegExp(`^\\S?${f}\\b\\s*`, "i"), ""),
        At = [Lt(e.text), Lt(e.msg?.caption), Lt(e.body)].map(t => (t || "").trim()).find(Boolean) || "",
        Ct = (t => {
            const e = $(t).split("|").map(t => t.trim()).filter(Boolean);
            if (e.length < 2) return {
                ...B(t),
                offset: 0,
                full: !1
            };
            const n = {
                query: e[0],
                track: "",
                artist: "",
                start: null,
                end: null,
                theme: "dark",
                fps: 60,
                offset: 0,
                full: !1
            };
            for (const t of e.slice(1)) {
                if (/^full$/i.test(t)) {
                    n.full = !0;
                    continue
                }
                if (/^[+-]\d{1,2}([.,]\d+)?$/.test(t)) {
                    n.offset = Number(t.replace(",", "."));
                    continue
                }
                const e = E(t);
                if (e) {
                    n.theme = e;
                    continue
                }
                const r = T(t);
                if (r) {
                    n.fps = r;
                    continue
                }
                const o = t.split(/\s+|\s*-\s*/).filter(Boolean).map(v);
                if (!o.length || o.length > 2 || o.includes(null)) return {
                    ...n,
                    error: `Bagian "${t}" tidak dikenali.`
                };
                n.start = o[0], n.end = o.length > 1 ? o[1] : null
            }
            return n
        })(Array.isArray(e.args) && e.args.length ? e.args.join(" ") : At),
        It = ["*LYRICS CODE 2*", "", `Format : ${Dt} judul lagu | mulai akhir | hitam/putih | 60fps/120fps`, `Contoh : ${Dt} dewi threesixty | 00:25 01:00 | hitam | 60fps`, `Full   : ${Dt} dewi threesixty | full`, "", "Durasi 6 detik sampai 5 menit. Tanpa waktu otomatis 30 detik.", "Lirik kecepetan/telat? Tambahkan geseran, misal | +1.5 (lirik lebih lambat) atau | -1.5."].join("\n");
    if (!Ct.query) return Tt(It);
    if (Ct.error) return Tt(`${Ct.error}\n\n${It}`);
    if (St.has(Bt)) return await L(n, Et, e.key, "⏳"), Tt("Prosesmu sebelumnya masih berjalan, tunggu sebentar.");
    if (St.size >= 2) return Tt("Server lagi merender 2 video sekaligus, coba lagi beberapa saat ya.");
    St.add(Bt), await L(n, Et, e.key, "⏳");
    const Ft = l.mkdtempSync(u.join(c.tmpdir(), "idelyric3-"));
    try {
        const o = function() {
            for (const t of ["scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "format=yuv420p"])
                if (0 === s("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=c=black:s=64x64:d=0.2:r=10", "-vf", t, "-c:v", "libx264", "-preset", "ultrafast", "-f", "null", "-"], {
                        encoding: "utf8",
                        timeout: 2e4
                    }).status) return t;
            return null
        }();
        if (!o) throw new Error("ffmpeg dengan libx264 tidak tersedia di server bot.");
        let c = null;
        try {
            c = await async function(t, e) {
                const n = t.quoted,
                    r = n?.mimetype || n?.msg?.mimetype || "";
                if (!n || !/^(audio|video)\//.test(r) || "function" != typeof n.download) return null;
                const o = await n.download(),
                    a = /mpeg/.test(r) ? "mp3" : /ogg/.test(r) ? "ogg" : /mp4/.test(r) ? "mp4" : /webm/.test(r) ? "webm" : "bin",
                    i = await _(Buffer.from(o), e, a),
                    s = j(i);
                return s > 1 ? {
                    file: i,
                    duration: s
                } : null
            }(e, Ft)
        } catch {}
        c || (c = await O(Ct.query, Ft));
        const f = await F({
            ...Ct,
            audioDuration: c.duration
        });
        if (!f) throw new Error(`Lirik tersinkron tidak ketemu. Coba tulis judul dan artis: ${Dt} About You - The 1975 | 0:01 0:33`);
        const g = f.duration && Math.abs(f.duration - c.duration) > 5;
        Ct.offset && (f.rows = f.rows.map(t => ({
            ...t,
            time: t.time + Ct.offset,
            words: t.words && t.words.map(t => ({
                w: t.w,
                t: t.t + Ct.offset
            }))
        })));
        const w = f.rows.find(t => t.text && t.text.trim()),
            b = Ct.full ? 0 : null === Ct.start ? Math.max(0, (w?.time ?? 0) - .4) : Ct.start;
        let M = Ct.full ? c.duration : null === Ct.end ? b + 30 : Ct.end;
        if (M <= b) throw new Error("Waktu akhir harus lebih besar dari waktu mulai.");
        M = Math.min(M, b + 300, c.duration);
        const v = Math.round(10 * (M - b)) / 10;
        if (v < 6) throw new Error("Durasi minimal 6 detik.");
        const $ = function(t, e, n) {
            const r = [];
            return t.forEach((o, a) => {
                const i = o.text.replace(/[♪♫♬]+/g, "").trim();
                if (!i || /^\[[^\]]*\]$/.test(i)) return;
                const s = t.slice(a + 1).find(t => t.time > o.time + .05),
                    l = s ? s.time : o.time + 5;
                if (o.time < e - .8 || o.time >= n - .5) return;
                const c = Math.max(o.time, e + .1),
                    u = Math.min(l, o.time + 9, n - .3);
                u - c < .55 || r.push({
                    time: c - e,
                    end: u - e,
                    text: i,
                    words: o.words && o.time >= e ? o.words.map(t => ({
                        w: t.w,
                        t: t.t - e
                    })) : null
                })
            }), r
        }(f.rows, b, b + v);
        if (!$.length) throw new Error("Tidak ada lirik di rentang waktu itu. Cek lagi waktu mulai dan akhirnya.");
        const S = v > 90 ? 60 : Ct.fps,
            E = Math.round(v * S);
        let T = null;
        if (c) try {
            T = function(t, e, n) {
                const r = Math.floor(t.length / 4);
                if (r < 800) return null;
                const o = new Float32Array(t.buffer.slice(t.byteOffset, t.byteOffset + 4 * r)),
                    a = 8e3 / n,
                    i = new Float32Array(e),
                    s = new Float32Array(e);
                let l = 0;
                for (let t = 0; t < e; t++) {
                    const e = Math.floor(t * a),
                        n = Math.min(r, Math.floor((t + 1) * a));
                    let c = 0,
                        u = 0;
                    for (let t = e; t < n; t++) l += .068 * (o[t] - l), c += o[t] * o[t], u += l * l;
                    const f = Math.max(1, n - e);
                    i[t] = Math.sqrt(c / f), s[t] = Math.sqrt(u / f)
                }
                const c = t => {
                        const e = Float32Array.from(t).sort(),
                            n = e[Math.floor(.95 * e.length)] || 1e-6;
                        return t.map(t => d(t / Math.max(n, 1e-6)))
                    },
                    u = c(i),
                    f = c(s),
                    h = new Float32Array(e),
                    m = new Float32Array(e),
                    p = Math.pow(.86, 30 / n),
                    g = Math.max(6, Math.round(n / 30 * 6)),
                    w = 1 - Math.pow(.65, 30 / n);
                let b = 0;
                for (let t = 0; t < e; t++) {
                    b = Math.max(f[t], b * p), h[t] = b;
                    let e = 0;
                    for (let n = 1; n <= g; n++) e += f[Math.max(0, t - n)];
                    m[t] = d(3 * (f[t] - e / g - .12))
                }
                const x = new Float32Array(e);
                let y = 0;
                for (let t = 0; t < e; t++) y += (u[t] - y) * w, x[t] = y;
                return {
                    bass: h,
                    rms: x,
                    onset: m
                }
            }(await
                function(t, e, n) {
                    return new Promise((r, o) => {
                        const a = i("ffmpeg", ["-v", "error", "-ss", String(e), "-t", String(n + .2), "-i", t, "-vn", "-ac", "1", "-ar", "8000", "-f", "f32le", "pipe:1"], {
                                stdio: ["ignore", "pipe", "pipe"]
                            }),
                            s = [],
                            l = setTimeout(() => {
                                a.kill("SIGKILL"), o(new Error("decode timeout"))
                            }, 6e4);
                        a.stdout.on("data", t => s.push(t)), a.on("error", t => {
                            clearTimeout(l), o(t)
                        }), a.on("close", t => {
                            clearTimeout(l), 0 === t ? r(Buffer.concat(s)) : o(new Error(`decode exit ${t}`))
                        })
                    })
                }(c.file, b, v), E, S)
        } catch {}
        const B = `${f.track}${f.artist?" - "+f.artist:""}`,
            D = "light" === Ct.theme ? "putih" : "hitam";
        await Tt(`${B}\n${k(b)} - ${k(b+v)} | ${$.length} baris | ${S}fps | tema ${D} | audio ok\nLagi dirender...${v>90?" (durasi panjang, bisa lama)":""}${g?"\nVersi lirik beda durasi dengan audio. Kalau meleset, pakai geseran | +1.5 atau | -1.5.":""}`);
        const A = await async function({
            track: e,
            artist: n,
            lines: o,
            dur: i,
            seed: s,
            audio: l,
            themeName: c,
            fps: u
        }) {
            await (t.fontReady || (t.fontReady = Promise.all(nt.map(async t => {
                for (const e of (([, t, e, n]) => [`${p}/${t}@5.0.8/files/${t}-latin-${e}-${n}.woff`, `${p}/${t}/files/${t}-latin-${e}-${n}.woff`, `https://fastly.jsdelivr.net/npm/@fontsource/${t}@5.0.8/files/${t}-latin-${e}-${n}.woff`])(t)) try {
                    const n = await N(e, 25e3);
                    if (n.length > 4e3 && a.register(n, t[0])) return !0
                } catch {}
                return !1
            }))), t.fontReady);
            const f = ot["light" === c ? "light" : "dark"],
                g = Object.fromEntries(Object.entries(f.palette).map(([t, e]) => {
                    return [t, (n = e, [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)])];
                    var n
                })),
                w = r(h, m),
                b = w.getContext("2d");
            b.font = rt.code;
            const x = b.measureText("M").width,
                M = function(t, e) {
                    const n = y(e),
                        r = [],
                        o = new Set;
                    let a = "";
                    return t.forEach((e, i) => {
                        const s = X(e.text);
                        if (!s.length) return;
                        const l = i === t.length - 1,
                            c = i ? e.time - t[i - 1].end : 99,
                            u = s.map(t => t.id).join(" "),
                            f = o.has(u);
                        o.add(u);
                        const h = s.every(t => R.has(t.id)) || /^\(.*\)$/.test(e.text.trim());
                        let m, p = "stmt";
                        if (l && s.length >= 1) m = 'err:Err pun:( err:{"0..} pun:)', p = "err";
                        else if (h || f && n() < .55) m = "cm:// _ cmt:{=0..}", p = "cmt";
                        else if (s.length >= 2 && (z.has(s[0].id) || P.has(s[0].id))) m = 2 === s.length ? "var:{0} pun:. fn:{1} pun:( pun:)" : 'var:{0} pun:. fn:{1} pun:( NL > err:{"2..} pun:) pun:;';
                        else {
                            const t = W.filter(t => s.length >= t[0] && s.length <= t[1] && t[2] !== a),
                                e = t.length ? t : W.filter(t => s.length >= t[0] && s.length <= t[1]);
                            m = e[Math.floor(n() * e.length)][2]
                        }
                        a = m;
                        const d = function(t, e) {
                            const n = e.length,
                                r = [{
                                    ind: 0,
                                    tokens: []
                                }];
                            let o = 0;
                            const a = () => r[r.length - 1];
                            for (const i of t.split(" ")) {
                                if (!i) continue;
                                if ("NL" === i) {
                                    r.push({
                                        ind: o,
                                        tokens: []
                                    });
                                    continue
                                }
                                if (">" === i || "<" === i) {
                                    o += ">" === i ? 1 : -1, a().ind = o;
                                    continue
                                }
                                if ("_" === i) {
                                    a().tokens.push({
                                        text: " ",
                                        role: "sp"
                                    });
                                    continue
                                }
                                const s = i.indexOf(":"),
                                    l = i.slice(0, s);
                                let c, u = i.slice(s + 1);
                                const f = /@(\d+)(?:\.\.(\d+))?$/.exec(u);
                                f && (c = void 0 !== f[2] ? [Number(f[1]), Number(f[2])] : Number(f[1]), u = u.slice(0, f.index));
                                const h = /^\{(["=^]?)(\d+)(?:(\.\.)(\d*))?(\^?)\}$/.exec(u);
                                if (!h) {
                                    a().tokens.push({
                                        text: u,
                                        role: l,
                                        wi: c,
                                        parts: "number" == typeof c ? [{
                                            w: c,
                                            n: u.length
                                        }] : void 0
                                    });
                                    continue
                                }
                                const m = Number(h[2]),
                                    p = h[3] ? h[4] ? Number(h[4]) : n - 1 : m;
                                if (m > n - 1 || p > n - 1 || p < m) throw new Error(`template ${t} n=${n}`);
                                const d = m === p ? m : [m, p],
                                    g = e.slice(m, p + 1);
                                let w, b;
                                if ('"' === h[1]) {
                                    const t = g.map(t => t.id);
                                    w = `"${t.join("_")}"`, b = t.map((e, n) => ({
                                        w: m + n,
                                        n: e.length + (n < t.length - 1 ? 1 : 0) + (0 === n ? 1 : 0) + (n === t.length - 1 ? 1 : 0)
                                    }))
                                } else if ("=" === h[1]) w = g.map(t => t.raw).join(" "), b = g.map((t, e) => ({
                                    w: m + e,
                                    n: t.raw.length + (e < g.length - 1 ? 1 : 0)
                                }));
                                else if (m === p) w = h[5] ? g[0].Id : g[0].id, b = [{
                                    w: m,
                                    n: w.length
                                }];
                                else {
                                    const t = g.map(t => t.id);
                                    w = t.join("_"), b = t.map((e, n) => ({
                                        w: m + n,
                                        n: e.length + (n < t.length - 1 ? 1 : 0)
                                    }))
                                }
                                a().tokens.push({
                                    text: w,
                                    role: l,
                                    wi: d,
                                    parts: b
                                })
                            }
                            return r
                        }(m, s).map(t => ({
                            ind: 1 + t.ind,
                            tokens: t.tokens
                        }));
                        d.forEach((t, e) => {
                            t.tokens.forEach(t => {
                                if ("err" === t.role && "Err" !== t.text && (t.sq = !0), "fn" === t.role && t.text.length >= 5 && n() < .35 && (t.sq = !0), "var" === t.role && q.has(t.text) && (t.err = !0), "fn" === t.role && t.text.length >= 5 && !l && n() < .32) {
                                    const e = U[Math.floor(n() * U.length)];
                                    t.pop = [{
                                        label: t.text,
                                        detail: n() < .5 ? "Option<Memory>" : "Dream<Us>",
                                        selected: !0
                                    }, {
                                        label: e[0],
                                        detail: e[1],
                                        selected: !1
                                    }]
                                }
                            }), e === d.length - 1 && (l || "cmt" !== p && c > 1.2 || n() < .28) && (t.ghost = Y[(i + Math.floor(n() * Y.length)) % Y.length])
                        }), r.push({
                            time: e.time,
                            end: e.end,
                            given: e.words,
                            words: s,
                            lines: d,
                            kind: p,
                            fresh: !r.length || c > 1.6
                        })
                    }), {
                        units: r
                    }
                }(o, s);
            if (!M.units.length) throw new Error("Lirik tidak bisa diubah jadi kode (bukan huruf latin?).");
            const k = function(t, e) {
                    const n = X(t).slice(0, 4),
                        r = X(e).slice(0, 2),
                        o = n.length ? n.map(t => t.id).join("_") : "about_you";
                    return {
                        fn: o,
                        file: `${o}.rs`,
                        slug: o,
                        artistSlug: r.length ? r.map(t => t.id).join("") : "memories",
                        typeA: n[0]?.Id || "Memory",
                        typeB: n[1]?.Id || "Echo"
                    }
                }(e, n),
                v = function(t, e) {
                    const n = [];
                    return n.push({
                        ind: 0,
                        unit: -1,
                        tokens: [{
                            text: "use",
                            role: "kw"
                        }, {
                            text: " ",
                            role: "sp"
                        }, {
                            text: "memory::",
                            role: "pun"
                        }, {
                            text: "{",
                            role: "pun"
                        }, {
                            text: e.typeA,
                            role: "ty"
                        }, {
                            text: ", ",
                            role: "pun"
                        }, {
                            text: e.typeB,
                            role: "ty"
                        }, {
                            text: "};",
                            role: "pun"
                        }]
                    }), n.push({
                        ind: 0,
                        unit: -1,
                        tokens: [{
                            text: "// status: forgetting -> failed",
                            role: "cmt"
                        }]
                    }), n.push({
                        ind: 0,
                        unit: -1,
                        tokens: [{
                            text: "async fn",
                            role: "kw"
                        }, {
                            text: " ",
                            role: "sp"
                        }, {
                            text: e.fn,
                            role: "fn"
                        }, {
                            text: "() -> ",
                            role: "pun"
                        }, {
                            text: "Result",
                            role: "ty"
                        }, {
                            text: "<(), ",
                            role: "pun"
                        }, {
                            text: "Memory",
                            role: "ty"
                        }, {
                            text: "> {",
                            role: "pun"
                        }]
                    }), t.units.forEach((t, e) => {
                        t.lines.forEach(t => n.push({
                            ind: t.ind,
                            tokens: t.tokens,
                            unit: e,
                            ghost: t.ghost || null
                        }))
                    }), n.push({
                        ind: 0,
                        unit: -2,
                        closer: !0,
                        tokens: [{
                            text: "}",
                            role: "pun"
                        }]
                    }), n.forEach(t => {
                        let e = 0;
                        t.tokens.forEach(t => {
                            t.c0 = e, e += t.text.length, t.c1 = e
                        }), t.text = t.tokens.map(t => t.text).join(""), t.runs = [], t.tokens.forEach(e => {
                            if ("sp" === e.role) return;
                            const n = t.runs[t.runs.length - 1];
                            n && n.role === e.role && n.c0 + n.text.length === e.c0 ? n.text += e.text : t.runs.push({
                                c0: e.c0,
                                text: e.text,
                                role: e.role
                            })
                        })
                    }), n
                }(M, k);
            v.forEach(t => t.cache = []);
            const $ = function(t, e, n) {
                    const r = e.map(V),
                        o = [];
                    t.forEach((t, e) => {
                        t.li = e, t.x0 = 4 * t.ind, t.times = new Array(t.text.length).fill(0), t.tokens.forEach(n => {
                            const a = o.length;
                            for (let r = 0; r < n.text.length; r++) o.push({
                                li: e,
                                line: t,
                                tok: n,
                                col: n.c0 + r,
                                unit: t.unit,
                                t: 0,
                                anch: !1
                            });
                            if (t.unit >= 0 && n.parts) {
                                let e = 0;
                                n.parts.forEach(n => {
                                    const i = r[t.unit][n.w];
                                    if (!i) return;
                                    const s = d(.9 * (i.b - i.a) / n.n, .018, .12);
                                    for (let t = 0; t < n.n && a + e < o.length; t++, e++) o[a + e].t = i.a + t * s, o[a + e].anch = !0
                                })
                            }
                        })
                    });
                    let a = -1 / 0;
                    o.forEach(t => {
                        t.anch && (t.t = Math.max(t.t, a + .012), a = t.t)
                    });
                    let i = 0;
                    o.forEach(t => {
                        t.anch && (i = t.t)
                    });
                    let s = 0;
                    for (; s < o.length;) {
                        const t = o[s];
                        if (t.anch || t.unit < 0) {
                            s++;
                            continue
                        }
                        let n = s;
                        for (; n + 1 < o.length && !o[n + 1].anch && o[n + 1].unit === t.unit;) n++;
                        const r = n + 1 < o.length && o[n + 1].anch && o[n + 1].unit === t.unit ? o[n + 1] : null;
                        if (r) {
                            let t = r.t - .03;
                            for (let e = n; e >= s; e--) o[e].t = t, t -= .02
                        } else {
                            const r = s > 0 && o[s - 1].unit === t.unit ? o[s - 1].t : e[t.unit].time;
                            for (let t = s; t <= n; t++) o[t].t = r + .035 + .02 * (t - s)
                        }
                        s = n + 1
                    }
                    const l = e.length ? Math.max(...e.map(t => t.time + .3)) : 0;
                    let c = Math.max(i + .35, Math.min(l + .35, n - 1.4));
                    o.forEach(t => {
                        -1 === t.unit ? t.t = -9 : -2 === t.unit && (t.t = c, c += .06)
                    }), a = -1 / 0, o.forEach(t => {
                        t.t = Math.max(t.t, a + .004), a = t.t, t.line.times[t.col] = t.t
                    }), t.forEach(t => {
                        t.tokens.forEach(e => {
                            e.t0 = t.times[e.c0], e.t1 = t.times[e.c1 - 1]
                        }), t.t0 = Math.min(...t.times), t.t1 = Math.max(...t.times), t.born = -1 === t.unit ? -10 : t.t0 - .14
                    });
                    for (let e = 1; e < t.length; e++) t[e].born = Math.max(t[e].born, t[e - 1].born);
                    const u = [],
                        f = new Array(e.length).fill(0),
                        h = new Array(e.length).fill(1 / 0);
                    t.forEach(t => {
                        t.unit >= 0 && (f[t.unit] = Math.max(f[t.unit], t.t1), h[t.unit] = Math.min(h[t.unit], t.born))
                    });
                    for (let t = 0; t + 1 < e.length; t++) {
                        const e = f[t] + .25,
                            n = h[t + 1] - .4;
                        n - e >= .9 && u.push({
                            a: e,
                            b: n
                        })
                    }
                    return {
                        doc: t,
                        units: e,
                        ev: o,
                        evT: Float64Array.from(o.map(t => t.t)),
                        born: Float64Array.from(t.map(t => t.born)),
                        gaps: u,
                        dur: n,
                        firstBorn: t.length > 3 ? t[3].born : .6,
                        lastT: o.length ? o[o.length - 1].t : 0
                    }
                }(v, M.units, i),
                S = (Math.max(...v.map(t => t.x0 + t.text.length + (t.ghost ? .65 * t.ghost.length + 3 : 0)), 30) + 4) * x,
                E = (v.length + .7) * Z,
                T = E + 230.4,
                B = k.file,
                D = {
                    canvas: w,
                    ctx: b,
                    cw: x,
                    doc: v,
                    tl: $,
                    seed: s,
                    meta: k,
                    chrome: {
                        tab1: B,
                        wTab1: Math.max(10 * x, (.68 * B.length + 4.2) * x),
                        crumb: `${k.artistSlug}  >  src  >  ${B}  >  async fn ${k.fn}()`,
                        tabY: -140.8,
                        crumbY: -70.4
                    },
                    rightX: S,
                    termY: E,
                    audio: l,
                    theme: f,
                    colors: g,
                    fps: u,
                    env: {
                        bass: 0,
                        rms: 0,
                        onset: 0
                    },
                    curFont: "",
                    zMacro: 48.96 / x,
                    zFit: Math.min(.78 * m / (T - -192), 590.4 / (S + 4 * x)),
                    docCx: (S - 3.4 * x) / 2,
                    docCy: (-192 + T) / 2,
                    titleX: 10 * x,
                    titleY: 25.6,
                    introEnd: d($.firstBorn - .1, .9, 1.9),
                    bg: await Mt(f),
                    glow: vt(),
                    luts: kt(s, f.isLight),
                    rnd: y(6517 ^ s),
                    dur: i
                };
            return D.dir = function(t) {
                const e = t => ({
                    x: t,
                    v: 0
                });
                return {
                    fx: e(t.titleX),
                    fy: e(t.titleY),
                    lz: e(Math.log(.64 * t.zMacro)),
                    roll: e(-.105),
                    pitch: e(-.038),
                    yaw: e(.095)
                }
            }(D), D
        }({
            track: f.track,
            artist: f.artist,
            lines: $,
            dur: v,
            seed: x(`${f.track}|${f.artist}|${Math.round(b)}`),
            audio: T,
            themeName: Ct.theme,
            fps: S
        }), C = u.join(Ft, "out.mp4"), I = function({
            out: t,
            audio: e,
            start: n,
            dur: r,
            vf: o,
            fps: a
        }) {
            const s = a >= 120 ? 36 : 20,
                l = d(Math.floor(8192 * s / r) - 160, r > 90 ? 800 : 1800, a >= 120 ? 11e3 : 6500),
                c = a >= 120 ? "5.1" : "4.2",
                u = ["-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "720x1280", "-r", String(a), "-i", "pipe:0"];
            e && u.push("-ss", String(n), "-t", String(r), "-i", e.file), u.push("-map", "0:v:0"), e && u.push("-map", "1:a:0"), u.push("-vf", o, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-maxrate", `${l}k`, "-bufsize", 2 * l + "k"), u.push("-profile:v", "high", "-level", c, "-pix_fmt", "yuv420p", "-r", String(a), "-g", String(2 * a)), o.includes("bt709") && u.push("-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"), e && (u.push("-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-ac", "2"), u.push("-af", `afade=t=in:st=0:d=0.25,afade=t=out:st=${Math.max(0,r-.6).toFixed(2)}:d=0.6,apad`, "-shortest")), u.push("-movflags", "+faststart", t);
            const f = i("ffmpeg", u, {
                stdio: ["pipe", "ignore", "pipe"]
            });
            let h = "",
                m = null;
            f.stderr.on("data", t => h = (h + t.toString()).slice(-600)), f.stdin.on("error", t => m = m || t), f.on("error", t => m = m || t);
            const p = new Promise(t => f.on("close", e => t(e)));
            return {
                write: t => new Promise((e, n) => {
                    if (m) return n(m);
                    f.stdin.write(t, t => t ? n(t) : e())
                }),
                finish: async () => {
                    f.stdin.end();
                    const t = await p;
                    if (0 !== t) throw new Error(`ffmpeg gagal (${t}) ${h.trim().split("\n").slice(-2).join(" ")}`)
                },
                abort: () => {
                    try {
                        f.kill("SIGKILL")
                    } catch {}
                }
            }
        }({
            out: C,
            audio: c,
            start: b,
            dur: v,
            vf: o,
            fps: S
        });
        try {
            await async function(t, e, n) {
                const r = Date.now() + 27e5;
                for (let o = 0; o < n; o++) {
                    if (Date.now() > r) throw new Error("Render terlalu lama, coba durasi yang lebih pendek.");
                    await e.write(await $t(t, o))
                }
                await e.finish()
            }(A, I, E)
        } catch (t) {
            throw I.abort(), t
        }
        const G = l.readFileSync(C),
            K = `${B}\n${k(b)} - ${k(b+v)} | ${S}fps | tema ${D}`;
        await n.sendMessage(Et, {
            video: G,
            caption: K,
            mimetype: "video/mp4"
        }, {
            quoted: e
        }), await L(n, Et, e.key, "✅")
    } catch (t) {
        console.error("[IDELYRIC3]", t), await L(n, Et, e.key, "❌"), await Tt(`Gagal: ${t.message}`)
    } finally {
        St.delete(Bt);
        try {
            l.rmSync(Ft, {
                recursive: !0,
                force: !0
            })
        } catch {}
    }
};
export default {
    run: async (e, n) => t(e, {
        sock: n
    }),
    cmd: ["lyricscode2"],
    use: "judul | 0:01 0:33 | [hitam|putih] | [60fps|120fps]",
    type: "maker",
    limit: !0,
    location: "plugins/maker/lyricscode2.js"
};
