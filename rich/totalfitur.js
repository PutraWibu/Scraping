// plugins/info/totalfitur.js
/*
 * Nama Plugins: totalfitur
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import t from "fs";
import n from "path";
import {
    pathToFileURL as a
} from "url";
let e = null;
export default {
    run: async (t, i, {
        func: s,
        plugins: r
    }) => {
        try {
            const o = Object.entries(r || {}).filter(([, t]) => t && t.run && t.cmd),
                p = {};
            for (const [, t] of o) t.type && (p[t.type] || (p[t.type] = []), p[t.type].push(t));
            const d = Object.keys(p).sort().map(t => {
                    const n = p[t].flatMap(t => Array.isArray(t.cmd) ? t.cmd.map(t => ({
                        cmd: t
                    })) : [{
                        cmd: t.cmd
                    }]);
                    return {
                        label: s && "function" == typeof s.ucword ? s.ucword(t) : t,
                        count: n.length
                    }
                }),
                l = Object.keys(r || {}).length,
                c = s && "function" == typeof s.totalFeature ? s.totalFeature(r) : d.reduce((t, n) => t + n.count, 0),
                x = function({
                    categoriesData: t,
                    totalPlugins: n,
                    totalCommands: a
                }) {
                    const e = Math.max(1, ...t.map(t => t.count)),
                        i = t.map((t, n) => {
                            return `\n\t\t\t<div class="cat-card" style="--tilt:${n%2==0?"-0.7deg":"0.7deg"};--bar:${Math.max(12,Math.round(t.count/e*100))}%;--tag:${n%3==0?"#ffe066":n%3==1?"#ffd8a8":"#d8f5a2"};">\n\t\t\t\t<div class="cat-top">\n\t\t\t\t\t<span class="cat-name">${a=t.label,String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}</span>\n\t\t\t\t\t<span class="cat-pill">${t.count} fitur</span>\n\t\t\t\t</div>\n\t\t\t\t<div class="ink-track">\n\t\t\t\t\t<div class="ink-fill"></div>\n\t\t\t\t</div>\n\t\t\t</div>`;
                            var a
                        }).join("");
                    return `<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />\n<title>Total Fitur Bot</title>\n<style>\n:root{\n\t--paper:#fbf6ee;\n\t--card:#fffdf9;\n\t--ink:#1e1b18;\n\t--muted:#5c554e;\n\t--yellow:#ffd43b;\n\t--mint:#b2f2bb;\n\t--sky:#a5d8ff;\n}\n*{box-sizing:border-box;user-select:none;-webkit-tap-highlight-color:transparent}\nhtml,body{margin:0;padding:0;background:#ece5d8;color:var(--ink);font-family:"Comic Sans MS","Chalkboard SE","Bradley Hand",system-ui,-apple-system,sans-serif}\n.sheet{\n\tmax-width:440px;\n\tmargin:12px auto;\n\tbackground:var(--paper);\n\tborder:2.5px solid var(--ink);\n\tborder-radius:18px 22px 16px 24px / 22px 16px 24px 18px;\n\tbox-shadow:5px 6px 0 var(--ink);\n\tpadding:16px;\n\tposition:relative;\n\toverflow:hidden;\n}\n.sheet::before{\n\tcontent:"";\n\tposition:absolute;\n\tinset:0;\n\tbackground-image:radial-gradient(rgba(30,27,24,0.06) 1px, transparent 0);\n\tbackground-size:14px 14px;\n\tpointer-events:none;\n}\n.top-bar{\n\tdisplay:flex;\n\talign-items:center;\n\tjustify-content:flex-start;\n\tgap:8px;\n\tmargin-bottom:12px;\n\tposition:relative;\n}\n.brand{\n\tdisplay:inline-flex;\n\talign-items:center;\n\tgap:8px;\n\tbackground:var(--yellow);\n\tborder:2px solid var(--ink);\n\tborder-radius:12px 16px 13px 15px / 15px 12px 16px 13px;\n\tpadding:5px 12px;\n\tfont-weight:800;\n\tfont-size:15px;\n\ttransform:rotate(-1.2deg);\n\tbox-shadow:2px 3px 0 var(--ink);\n}\n.hero-box{\n\tbackground:var(--card);\n\tborder:2.2px solid var(--ink);\n\tborder-radius:15px 19px 14px 18px / 18px 14px 19px 15px;\n\tpadding:14px;\n\tmargin-bottom:14px;\n\tbox-shadow:3px 4px 0 var(--ink);\n\tposition:relative;\n}\n.hero-title{\n\tmargin:0 0 4px;\n\tfont-size:20px;\n\tfont-weight:900;\n\tletter-spacing:-0.3px;\n}\n.hero-sub{\n\tmargin:0 0 12px;\n\tfont-size:12px;\n\tcolor:var(--muted);\n}\n.stats-grid{\n\tdisplay:grid;\n\tgrid-template-columns:1fr 1fr;\n\tgap:10px;\n}\n.stat-box{\n\tborder:2px solid var(--ink);\n\tborder-radius:12px 15px 12px 14px / 14px 12px 15px 12px;\n\tpadding:10px 12px;\n\tbox-shadow:2.5px 3px 0 var(--ink);\n}\n.stat-box.plugins{background:var(--sky);transform:rotate(-0.8deg)}\n.stat-box.cmds{background:var(--mint);transform:rotate(0.8deg)}\n.stat-label{font-size:11px;font-weight:700;opacity:0.85}\n.stat-val{font-size:22px;font-weight:900;line-height:1.15;margin-top:2px}\n.stat-unit{font-size:11px;font-weight:700}\n.sec-head{\n\tdisplay:flex;\n\talign-items:center;\n\tjustify-content:space-between;\n\tmargin:4px 2px 10px;\n\tfont-size:13px;\n\tfont-weight:900;\n}\n.cat-list{\n\tdisplay:flex;\n\tflex-direction:column;\n\tgap:9px;\n\tposition:relative;\n}\n.cat-card{\n\tbackground:var(--card);\n\tborder:2px solid var(--ink);\n\tborder-radius:12px 15px 13px 14px / 14px 12px 15px 13px;\n\tpadding:9px 12px;\n\ttransform:rotate(var(--tilt, 0deg));\n\tbox-shadow:2.5px 3px 0 var(--ink);\n}\n.cat-top{\n\tdisplay:flex;\n\talign-items:center;\n\tjustify-content:space-between;\n\tgap:8px;\n\tmargin-bottom:6px;\n}\n.cat-name{font-size:13px;font-weight:800}\n.cat-pill{\n\tbackground:var(--tag, var(--yellow));\n\tborder:1.8px solid var(--ink);\n\tborder-radius:999px;\n\tpadding:1px 9px;\n\tfont-size:11px;\n\tfont-weight:800;\n}\n.ink-track{\n\theight:9px;\n\tborder:1.8px solid var(--ink);\n\tborder-radius:999px;\n\tbackground:#f1ece1;\n\toverflow:hidden;\n}\n.ink-fill{\n\theight:100%;\n\twidth:var(--bar, 40%);\n\tbackground:var(--ink);\n\tborder-radius:999px;\n}\n</style>\n</head>\n<body>\n<div class="sheet">\n\t<div class="top-bar">\n\t\t<div class="brand">\n\t\t\t<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1e1b18" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">\n\t\t\t\t<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>\n\t\t\t</svg>\n\t\t\t<span>TOTAL FITUR</span>\n\t\t</div>\n\t</div>\n\n\t<div class="hero-box">\n\t\t<h1 class="hero-title">Rekap Perintah &amp; Kategori</h1>\n\t\t<p class="hero-sub">Rincian fitur aktif yang terpasang di bot saat ini.</p>\n\t\t<div class="stats-grid">\n\t\t\t<div class="stat-box plugins">\n\t\t\t\t<div class="stat-label">Total Plugins</div>\n\t\t\t\t<div class="stat-val">${n}</div>\n\t\t\t\t<div class="stat-unit">file</div>\n\t\t\t</div>\n\t\t\t<div class="stat-box cmds">\n\t\t\t\t<div class="stat-label">Total Fitur</div>\n\t\t\t\t<div class="stat-val">${a}</div>\n\t\t\t\t<div class="stat-unit">perintah</div>\n\t\t\t</div>\n\t\t</div>\n\t</div>\n\n\t<div class="sec-head">\n\t\t<span>Per Kategori</span>\n\t\t<span>${t.length} kategori</span>\n\t</div>\n\n\t<div class="cat-list">\n\t\t${i||'<div class="cat-card"><div class="cat-top"><span class="cat-name">Belum ada kategori</span><span class="cat-pill">0 fitur</span></div></div>'}\n\t</div>\n</div>\n</body>\n</html>`
                }({
                    categoriesData: d,
                    totalPlugins: l,
                    totalCommands: c
                }),
                u = new(await async function(t) {
                    if (e) return e;
                    const i = process.cwd(),
                        s = [a(n.join(i, "lib/ui/MessageBuilder.js")).href, "../../lib/ui/MessageBuilder.js", "../lib/ui/MessageBuilder.js", "./lib/ui/MessageBuilder.js", "../ui/MessageBuilder.js", "./MessageBuilder.js"];
                    for (const t of s) try {
                        const n = await (import(`${t}?mb=${Date.now()}`)),
                            a = n.AIRich || n.default && n.default.AIRich || n.default;
                        if ("function" == typeof a) return e = a, a
                    } catch {}
                    if (t && "function" == typeof t.sendMessage) throw new Error("AIRich dari lib/ui/MessageBuilder.js tidak ditemukan");
                    return null
                }(i))(i);
            u.addSection({
                view_model: {
                    primitive: {
                        __typename: "GenAIaeacdsnwHtmlPrimitive",
                        payload: x,
                        trusted_sources: ["example.com"]
                    },
                    __typename: "GenAISingleLayoutViewModel"
                }
            }), await u.send(t.chat, {
                quoted: t,
                forwardWrapper: !1,
                bypassDownload: !0
            })
        } catch (n) {
            console.error("[TOTALFITUR RICH]", n), i && "function" == typeof i.sendReact && await i.sendReact(t.chat, "❌", t.key), "function" == typeof t.reply && await t.reply(`✗ Gagal menampilkan total fitur: ${n&&n.message?n.message:n}`)
        }
    },
    cmd: "totalfitur",
    alias: "fitur",
    type: "info",
    location: "plugins/info/totalfitur.js"
};
