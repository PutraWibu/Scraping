// plugins/searching/pinz.js
/*
 * Desk Plugins: download pinterest dengan airich 
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 */

import e from "fs";
import n from "path";
import t from "crypto";
import {
    pathToFileURL as i
} from "url";
const a = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
    o = new Set,
    s = e => /^https?:\/\/[^/]*pinimg\.com\//i.test(e),
    r = (e, n) => String(e).replace(/\/(?:originals|\d+x)\//, "/" + n + "/").replace(/\.(?:png|webp)$/i, ".jpg");
let l = null;
async function c(e) {
    const n = await fetch(e, {
        headers: {
            "User-Agent": a,
            Referer: "https://www.pinterest.com/"
        },
        signal: AbortSignal.timeout(15e3)
    });
    if (!n.ok) return null;
    const t = String(n.headers.get("content-type") || "").split(";")[0];
    if (!t.startsWith("image/")) return null;
    const i = Buffer.from(await n.arrayBuffer());
    return !i.length || i.length > 3145728 ? null : {
        buf: i,
        mime: t
    }
}
async function d(e) {
    try {
        let n = await c(r(e, "474x"));
        if (n || (n = await c(r(e, "236x"))), n || (n = await c(e)), !n) return null;
        let {
            buf: t,
            mime: i
        } = n;
        const a = await (l || (l = import("sharp").then(function(e) {
            return e.default || e
        }).catch(function() {
            return null
        })), l);
        if (a) try {
            t = await a(t).resize({
                width: 380,
                withoutEnlargement: !0
            }).jpeg({
                quality: 70,
                mozjpeg: !0
            }).toBuffer(), i = "image/jpeg"
        } catch (e) {}
        if (t.length > 71680) {
            const n = await c(r(e, "236x"));
            if (!(n && n.buf.length <= 71680)) return null;
            t = n.buf, i = n.mime
        }
        return {
            url: e,
            mime: i,
            b64: t.toString("base64")
        }
    } catch (e) {
        return null
    }
}
export default {
    run: async (t, r, {
        func: l
    }) => {
        let c = String(t.text || t.quoted && t.quoted.text || "").trim();
        if (!c) return t.reply(l && l.example ? l.example(t.cmd, "hutao") : "Contoh:\n.pinz hutao\n.pinz wallpaper pc 30");
        let g = 20;
        const m = c.match(/^(.*\S)\s+(\d{1,2})$/);
        m && parseInt(m[2], 10) > 1 && (g = Math.min(parseInt(m[2], 10), 30), c = m[1]);
        const h = c.slice(0, 100);
        if (o.has(h)) return t.reply("✦ Masih ada proses pencarian pinz yang berjalan.");
        o.add(h);
        try {
            await r.sendReact(t.chat, "🕒", t.key);
            const o = await async function(e) {
                const n = await fetch("https://theresapis.vercel.app/search/pinterest?q=" + encodeURIComponent(e), {
                    headers: {
                        "User-Agent": a
                    },
                    signal: AbortSignal.timeout(2e4)
                });
                if (!n.ok) throw new Error("HTTP " + n.status);
                const t = await n.json(),
                    i = t && Array.isArray(t.result) ? t.result : [],
                    o = [];
                for (const e of i) {
                    const n = e && e.directLink || e && e.link;
                    "string" == typeof n && s(n) && !o.includes(n) && o.push(n)
                }
                return o
            }(h);
            if (!o.length) return t.reply("✗ Tidak ada gambar ditemukan dari Pinterest.");
            const l = (b = o, [...b].sort(() => Math.random() - .5)).slice(0, g + 10),
                c = await async function(e, n, t) {
                    const i = new Array(e.length);
                    let a = 0;
                    return await Promise.all(Array.from({
                        length: Math.min(6, e.length)
                    }, async () => {
                        for (; a < e.length;) {
                            const n = a++;
                            i[n] = await t(e[n])
                        }
                    })), i
                }(l, 0, d), m = [];
            let x = 0;
            for (const e of c) {
                if (!e || m.length >= g) continue;
                const n = .75 * e.b64.length;
                if (x + n > 665600) break;
                m.push(e), x += n
            }
            if (!m.length) return t.reply("✗ Gagal memuat gambar dari Pinterest.");
            const y = function(e, n) {
                    let t = "",
                        i = "";
                    n.forEach((e, n) => {
                        const a = '<div class="cell" data-i="' + n + '"><img src="data:' + e.mime + ";base64," + e.b64 + '" alt=""></div>';
                        n % 2 == 0 ? t += a : i += a
                    });
                    const a = JSON.stringify(n.map(e => e.url)).replace(/</g, "\\u003c"),
                        o = JSON.stringify(e).replace(/</g, "\\u003c");
                    return `<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">\n<style>\n*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}\nhtml,body{background:transparent!important}\nbody{color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;user-select:none;-webkit-user-select:none;padding:2px;overflow-x:hidden}\n.card{width:100%;max-width:420px;margin:0 auto;position:relative;padding:10px 12px 12px;border:4px solid rgba(255,255,255,.10);border-radius:26px;background:linear-gradient(165deg,#1a1a22,#0c0c12 55%,#101018);box-shadow:inset 0 0 0 3px rgba(0,0,0,.45),0 8px 24px rgba(0,0,0,.45)}\n.topbar{display:flex;gap:8px;padding:2px 2px 8px}\n.topbar input{flex:1;min-width:0;height:40px;border-radius:20px;border:2px solid rgba(255,255,255,.16);background:rgba(0,0,0,.35);color:#fff;padding:0 15px;font-size:13.5px;outline:none}\n.topbar input:focus{border-color:#e60023}\n.topbar button{height:40px;min-width:64px;border:0;border-radius:20px;background:linear-gradient(#ff4d5e,#e60023);color:#fff;font-weight:800;font-size:13px;box-shadow:0 3px rgba(120,0,15,.8);cursor:pointer}\n.chips{display:flex;gap:6px;overflow-x:auto;padding:0 2px 8px;scrollbar-width:none}\n.chips::-webkit-scrollbar{display:none}\n.chip{flex:0 0 auto;padding:5px 12px;border-radius:14px;background:rgba(255,255,255,.12);color:#fff;font-size:11.5px;border:none;cursor:pointer}\n.screen{position:relative;height:480px;border-radius:18px;overflow:hidden;background:#0a0a0e;border:3px solid rgba(0,0,0,.55);box-shadow:inset 0 0 0 2px rgba(255,255,255,.05)}\n.gr{position:absolute;inset:0;overflow-y:auto;padding:8px;touch-action:pan-y;overflow-anchor:none}\n.round{display:flex;gap:8px;align-items:flex-start;margin-bottom:8px}\n.gcol{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}\n.cell{border-radius:12px;overflow:hidden;background:#17171f;cursor:pointer;width:100%}\n.cell img{width:100%;display:block}\n.cell:active{opacity:.8}\n.gnav{position:absolute;right:8px;z-index:5;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:rgba(20,20,28,.9);color:#fff;font-size:14px;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.5)}\n.gnav.up{bottom:52px}\n.gnav.dn{bottom:10px}\n.gnav:active{transform:scale(.9)}\n.fs{position:absolute;inset:0;z-index:20;display:none;flex-direction:column;background:#000}\n.fs.on{display:flex}\n.fbar{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:8px 10px;background:rgba(0,0,0,.85)}\n.fbar .fpos{flex:1;text-align:center;font:bold 11px monospace;letter-spacing:.5px;opacity:.9}\n.fbtn{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:none}\n.fbtn:active{transform:scale(.9)}\n.fbtn.dl{background:#e60023;border-color:#ff6b76}\n.fbtn.lk{background:rgba(255,255,255,.16)}\n.fscroll{flex:1;overflow-y:auto;scroll-snap-type:y mandatory;touch-action:pan-y}\n.fslide{height:100%;scroll-snap-align:start;scroll-snap-stop:always;display:flex;align-items:center;justify-content:center;padding:6px}\n.fslide img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px}\n.fnav{position:absolute;right:10px;z-index:6;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(28,28,38,.92);color:#fff;font-size:15px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.55)}\n.fnav.up{bottom:74px}\n.fnav.dn{bottom:24px}\n.fnav:active{transform:scale(.9)}\n.toast{position:absolute;left:50%;bottom:14px;transform:translateX(-50%) translateY(16px);background:rgba(25,25,32,.95);padding:8px 14px;border-radius:12px;font-size:11.5px;opacity:0;transition:all .25s;z-index:30;pointer-events:none;max-width:88%;text-align:center}\n.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}\n</style>\n\n<div class="card">\n  <div class="topbar">\n    <input id="q" type="search" placeholder="Cari di Pinterest..." enterkeyhint="search">\n    <button id="go">Cari</button>\n  </div>\n  <div class="chips" id="chips"></div>\n  <div class="screen" id="screen">\n    <div class="gr" id="grid">\n      <div class="round" id="r0">\n        <div class="gcol">${t}</div>\n        <div class="gcol">${i}</div>\n      </div>\n    </div>\n    <button class="gnav up" id="gup">▲</button>\n    <button class="gnav dn" id="gdn">▼</button>\n\n    <div class="fs" id="fs">\n      <div class="fbar">\n        <button class="fbtn" id="fBack">←</button>\n        <div class="fpos" id="fPos">1 / 1</div>\n        <button class="fbtn lk" id="fLink" title="Salin link">🔗</button>\n        <button class="fbtn dl" id="fDl" title="Salin .pinsave">⬇️</button>\n      </div>\n      <div class="fscroll" id="fscroll"></div>\n      <button class="fnav up" id="fUp">▲</button>\n      <button class="fnav dn" id="fDn">▼</button>\n    </div>\n    <div class="toast" id="toast"></div>\n  </div>\n</div>\n\n<script>\n(function(){\n  var LINKS = ${a};\n  var QDEF = ${o};\n  var N = LINKS.length;\n\n  var grid=document.getElementById('grid'), base=document.getElementById('r0'),\n      fsEl=document.getElementById('fs'), fscroll=document.getElementById('fscroll'),\n      fPos=document.getElementById('fPos'), toastEl=document.getElementById('toast'),\n      input=document.getElementById('q');\n  var cur=0, toastT=null, tpl=null, inited=false, rounds=1, fT=null;\n\n  input.value=QDEF;\n\n  function toast(t){\n    toastEl.textContent=t; toastEl.classList.add('show');\n    clearTimeout(toastT); toastT=setTimeout(function(){ toastEl.classList.remove('show'); },3000);\n  }\n\n  function copyText(t, okMsg){\n    var started=false;\n    try{\n      if(navigator.clipboard && navigator.clipboard.writeText){\n        started=true;\n        navigator.clipboard.writeText(t)\n          .then(function(){ toast(okMsg); })\n          .catch(function(){ fallback(t, okMsg); });\n      }\n    }catch(e){}\n    if(!started) fallback(t, okMsg);\n    function fallback(t2, m2){\n      try{\n        var ta=document.createElement('textarea');\n        ta.value=t2; ta.style.position='fixed'; ta.style.opacity='0';\n        document.body.appendChild(ta); ta.focus(); ta.select();\n        var ok=document.execCommand('copy');\n        ta.remove();\n        toast(ok?m2:'Gagal menyalin');\n      }catch(e){ toast('Gagal menyalin'); }\n    }\n  }\n\n  function init(){\n    if(inited) return;\n    inited=true;\n    var ch=grid.clientHeight||480;\n    var h=base.offsetHeight+8;\n    if(h>0 && h<ch*1.6){\n      var cols=base.querySelectorAll('.gcol'), reps=Math.ceil(ch*1.6/h);\n      for(var c=0;c<cols.length;c++){\n        var s=cols[c].innerHTML;\n        for(var r=1;r<reps;r++) cols[c].insertAdjacentHTML('beforeend', s);\n      }\n    }\n    tpl=base.cloneNode(true); tpl.removeAttribute('id');\n    grid.appendChild(tpl.cloneNode(true)); rounds++;\n    grid.addEventListener('scroll', onGrid);\n  }\n  function onGrid(){\n    var st=grid.scrollTop, ch=grid.clientHeight, sh=grid.scrollHeight;\n    if(st+ch >= sh-ch*1.5){\n      grid.appendChild(tpl.cloneNode(true)); rounds++;\n      if(rounds>12){\n        var f=grid.firstElementChild;\n        var hh=f.offsetHeight+8;\n        if(st>hh+ch){ grid.removeChild(f); rounds--; grid.scrollTop=st-hh; }\n      }\n    }\n  }\n  var imgs=base.querySelectorAll('img'), left=imgs.length;\n  function one(){ left--; if(left<=0) init(); }\n  for(var i=0;i<imgs.length;i++){\n    (function(im){\n      if(im.complete && im.naturalWidth){ one(); }\n      else{\n        im.addEventListener('load',one);\n        im.addEventListener('error',one);\n      }\n    })(imgs[i]);\n  }\n  setTimeout(init,1500);\n  if(!imgs.length) init();\n\n  grid.addEventListener('click',function(e){\n    var t=e.target;\n    while(t && t!==grid && !(t.classList && t.classList.contains('cell'))) t=t.parentNode;\n    if(t && t!==grid) openFs(parseInt(t.getAttribute('data-i'),10));\n  });\n  document.getElementById('gup').addEventListener('click',function(){ grid.scrollBy({top:-Math.round(grid.clientHeight*0.8), behavior:'smooth'}); });\n  document.getElementById('gdn').addEventListener('click',function(){ grid.scrollBy({top:Math.round(grid.clientHeight*0.8), behavior:'smooth'}); });\n\n  function H(){ return fscroll.clientHeight||400; }\n  function mkSlide(k){\n    var sl=document.createElement('div'); sl.className='fslide'; sl.setAttribute('data-k',k);\n    var s=grid.querySelector('.cell[data-i="'+k+'"] img');\n    if(s){ var im=document.createElement('img'); im.src=s.src; im.alt=''; sl.appendChild(im); }\n    return sl;\n  }\n  function jumpTo(idx){\n    fscroll.style.scrollSnapType='none';\n    fscroll.scrollTop=idx*H();\n    setTimeout(function(){ fscroll.style.scrollSnapType=''; },30);\n  }\n  function updPos(){ fPos.textContent=(cur+1)+' / '+N; }\n\n  function openFs(i){\n    if(i<0||i>=N) return;\n    cur=i;\n    fscroll.innerHTML='';\n    fscroll.appendChild(mkSlide(N-1));\n    for(var k=0;k<N;k++) fscroll.appendChild(mkSlide(k));\n    fscroll.appendChild(mkSlide(0));\n    fsEl.classList.add('on');\n    requestAnimationFrame(function(){\n      jumpTo(i+1); updPos();\n    });\n  }\n  function closeFs(){ fsEl.classList.remove('on'); }\n  function fsGo(d){ fscroll.scrollBy({ top:d*H(), behavior:'smooth' }); }\n\n  fscroll.addEventListener('scroll',function(){\n    var idx=Math.round(fscroll.scrollTop/H());\n    var k=((idx-1)%N+N)%N;\n    if(k!==cur){ cur=k; updPos(); }\n    clearTimeout(fT);\n    fT=setTimeout(function(){\n      var i2=Math.round(fscroll.scrollTop/H());\n      if(i2<=0){ jumpTo(N); }\n      else if(i2>=N+1){ jumpTo(1); }\n    },140);\n  });\n\n  document.getElementById('fBack').addEventListener('click',closeFs);\n  document.getElementById('fUp').addEventListener('click',function(){ fsGo(-1); });\n  document.getElementById('fDn').addEventListener('click',function(){ fsGo(1); });\n  document.getElementById('fLink').addEventListener('click',function(){\n    var u=LINKS[cur]; if(!u){ toast('Gak ada gambar'); return; }\n    copyText(u, '🔗 Link gambar disalin!');\n  });\n  document.getElementById('fDl').addEventListener('click',function(){\n    var u=LINKS[cur]; if(!u){ toast('Gak ada gambar'); return; }\n    copyText('.pinsave '+u, '✅ Disalin! Paste di chat lalu kirim');\n  });\n\n  function goSearch(q){\n    q=(q||'').trim();\n    if(!q){ toast('Isi kata kunci dulu'); return; }\n    copyText('.pinz '+q, '✅ Disalin! Paste di chat lalu kirim');\n  }\n  document.getElementById('go').addEventListener('click',function(){ goSearch(input.value); });\n  input.addEventListener('keydown',function(e){ if(e.key==='Enter') goSearch(input.value); });\n  ['anime aesthetic','wallpaper pc','anime food','kucing lucu'].forEach(function(t){\n    var c=document.createElement('button'); c.className='chip'; c.textContent=t;\n    c.addEventListener('click',function(){ goSearch(t); });\n    document.getElementById('chips').appendChild(c);\n  });\n})();\n<\/script>`
                }(h, m),
                v = await async function() {
                    if (u) return u;
                    ! function() {
                        try {
                            const t = process.cwd(),
                                i = [n.join(t, "lib/ui/MessageBuilder.js"), n.join(t, "lib/MessageBuilder.js")];
                            for (let a = 0; a < i.length; a++) {
                                const o = i[a];
                                if (e.existsSync(o)) {
                                    let i = e.readFileSync(o, "utf8");
                                    if (i.includes("@rexxhayanasi/elaina-baileys") && !e.existsSync(n.join(t, "node_modules/@rexxhayanasi/elaina-baileys"))) {
                                        const n = p();
                                        n && (i = i.replace(/@rexxhayanasi\/elaina-baileys/g, n), e.writeFileSync(o, i, "utf8"))
                                    }
                                }
                            }
                        } catch (e) {}
                    }();
                    const t = [i(n.join(process.cwd(), "lib/ui/MessageBuilder.js")).href, "../../lib/ui/MessageBuilder.js", "../lib/ui/MessageBuilder.js", "./lib/ui/MessageBuilder.js", "../ui/MessageBuilder.js", "./MessageBuilder.js"];
                    for (let e = 0; e < t.length; e++) try {
                        const n = await (import(t[e] + "?mb=" + Date.now())),
                            i = n.AIRich || n.default && n.default.AIRich || n.default;
                        if ("function" == typeof i) return u = i, i
                    } catch (e) {}
                    return f
                }(), k = new v(r);
            k.addSection({
                view_model: {
                    primitive: {
                        __typename: "GenAIaeacdsnwHtmlPrimitive",
                        payload: y,
                        trusted_sources: ["nixel.dev"]
                    },
                    __typename: "GenAISingleLayoutViewModel"
                }
            }), await k.send(t.chat, {
                quoted: t,
                forwardWrapper: !1,
                bypassDownload: !0
            })
        } catch (e) {
            console.error("PINZ ERROR:", e), t.reply(`✗ Error: ${e.message}`)
        } finally {
            o.delete(h)
        }
        var b
    },
    cmd: ["pinz", "pinterest"],
    use: "kata kunci [jumlah]",
    type: "searching",
    restrict: !0,
    limit: 2,
    location: "plugins/searching/pinz.js"
};
let u = null;

function p() {
    try {
        const t = process.cwd(),
            i = ["@whiskeysockets/baileys", "baileys", "@itsliaaa/baileys", "@adiwajshing/baileys", "@yudzxml/baileys", "@kelvdra/baileys", "baileysx", "ourin-baileys", "@japofc/baileys"];
        for (let a = 0; a < i.length; a++)
            if (e.existsSync(n.join(t, "node_modules", i[a]))) return i[a];
        const a = n.join(t, "package.json");
        if (e.existsSync(a)) {
            const i = JSON.parse(e.readFileSync(a, "utf8")),
                o = Object.assign({}, i.dependencies, i.devDependencies);
            for (const i of Object.keys(o))
                if (i.toLowerCase().includes("baileys") && e.existsSync(n.join(t, "node_modules", i))) return i
        }
    } catch (e) {}
    return null
}
class f {
    constructor(e) {
        this.sock = e, this._sections = [], this._submessages = [], this._contextInfo = {}, this._responseId = t.randomUUID(), this._botResponseId = t.randomUUID()
    }
    setContextInfo(e) {
        return this._contextInfo = e || {}, this
    }
    addSection(e) {
        const n = e && e.__typename ? e : Object.assign({
            __typename: "GenAIUnifiedResponseSection"
        }, e);
        return this._sections.push(n), this
    }
    addText(e) {
        return this._sections.push({
            __typename: "GenAIUnifiedResponseSection",
            view_model: {
                primitive: {
                    text: String(e),
                    __typename: "GenAIMarkdownTextUXPrimitive"
                },
                __typename: "GenAISingleLayoutViewModel"
            }
        }), this._submessages.push({
            messageType: 2,
            messageText: String(e)
        }), this
    }
    async send(e, n) {
        const i = (n = n || {}).quoted,
            a = i && i.key ? {
                stanzaId: i.key.id,
                participant: i.key.participant || i.participant || i.key.remoteJid,
                quotedType: 0,
                quotedMessage: i.message || i
            } : {},
            o = JSON.stringify({
                response_id: this._responseId,
                sections: this._sections
            }).replace(/[\u007f-\uffff]/g, function(e) {
                return "\\u" + e.charCodeAt(0).toString(16).padStart(4, "0")
            }),
            s = "3EB0" + t.randomBytes(14).toString("hex").toUpperCase(),
            r = {
                messageContextInfo: {
                    deviceListMetadata: {},
                    deviceListMetadataVersion: 2,
                    botMetadata: {
                        messageDisclaimerText: "",
                        botResponseId: this._botResponseId,
                        verificationMetadata: {
                            proofs: [{
                                version: 1,
                                useCase: 1,
                                signature: "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LVZlcmlmaWNhdGlvblNpZ25hdHVyZS5NZXRhZGF0YeN55YRyad2+ZA==",
                                certificateChain: ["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"]
                            }]
                        }
                    }
                },
                botForwardedMessage: {
                    message: {
                        richResponseMessage: {
                            messageType: 1,
                            submessages: this._submessages,
                            unifiedResponse: {
                                data: Buffer.from(o).toString("base64")
                            },
                            contextInfo: Object.assign({
                                forwardingScore: 1,
                                isForwarded: !0,
                                forwardedAiBotMessageInfo: {
                                    botJid: "867051314767696@bot"
                                },
                                forwardOrigin: 4
                            }, a, this._contextInfo)
                        }
                    }
                }
            };
        await this.sock.relayMessage(e, r, {
            messageId: s
        });
        try {
            const n = "3EB0" + t.randomBytes(14).toString("hex").toUpperCase();
            await this.sock.relayMessage(e, {
                protocolMessage: {
                    key: {
                        remoteJid: e,
                        fromMe: !0,
                        id: s
                    },
                    type: 14,
                    editedMessage: r
                }
            }, {
                messageId: n
            })
        } catch (e) {}
    }
}
