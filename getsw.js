// plugins/owner/colong.js
/*
 * Creator: PutraMods Officall
 * Support By Vyn Group 
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/
 */
import {
    downloadContentFromMessage as e,
    normalizeMessageContent as t
} from "@whiskeysockets/baileys";
import s from "../../system/store.js";
import n from "../../system/lid.js";
const o = "status@broadcast",
    a = new Set(["ephemeralMessage", "viewOnceMessage", "viewOnceMessageV2", "viewOnceMessageV2Extension", "documentWithCaptionMessage", "editedMessage", "deviceSentMessage", "groupStatusMessage", "groupStatusMessageV2"]),
    i = new Set(["imageMessage", "videoMessage", "audioMessage", "documentMessage", "stickerMessage"]);

function r(e) {
    return "number" == typeof e ? e : "function" == typeof e?.toNumber ? e.toNumber() : Number(e?.low ?? e ?? 0) || 0
}

function c(e) {
    let t = String(e || "").replace(/\D/g, "");
    return t ? (t.startsWith("0062") && (t = t.slice(2)), t.startsWith("0") ? t = `62${t.slice(1)}` : t.startsWith("8") && (t = `62${t}`), !t.startsWith("62") || t.length < 9 || t.length > 16 ? null : t) : null
}

function u(e) {
    if ("string" != typeof e || !e) return null;
    let t = e.split(":")[0];
    return t.endsWith("@lid") && (t = n.get(t) || ""), t = t.replace(/@s\.whatsapp\.net$/i, "").replace(/@.*$/, ""), c(t)
}

function f(e, t = 0, s = new Set) {
    if (!e || "object" != typeof e || t > 10 || s.has(e)) return !1;
    s.add(e);
    for (const [n, o] of Object.entries(e)) {
        if ("groupStatusMessage" === n || "groupStatusMessageV2" === n) return !0;
        if (o && "object" == typeof o && f(o, t + 1, s)) return !0
    }
    return !1
}

function g(e) {
    if ("function" != typeof e?.getAllStores) return [];
    const t = Math.floor(Date.now() / 1e3) - 86400;
    return e.getAllStores().filter(e => {
        if (!e?.key?.id || !e?.message) return !1;
        const s = e.key.remoteJid === o || String(e.key.remoteJid || "").endsWith("@g.us") && f(e.message),
            n = r(e.messageTimestamp);
        return s && n >= t
    })
}

function l(e, t = 0, s = new Set) {
    if (!e || "object" != typeof e || t > 12 || s.has(e)) return null;
    if (s.add(e), e.protocolMessage?.key?.id) {
        const t = e.protocolMessage.key;
        if (!t.remoteJid || t.remoteJid === o) return t
    }
    if (e.groupStatusMentionMessage?.message) {
        const n = l(e.groupStatusMentionMessage.message, t + 1, s);
        if (n) return n
    }
    for (const [n, a] of Object.entries(e)) {
        if ("key" === n && a?.id && a.remoteJid === o) return a;
        if (a && "object" == typeof a) {
            const e = l(a, t + 1, s);
            if (e) return e
        }
    }
    return null
}

function m(e, t) {
    if (!t) return null;
    const s = e?.loadMessage?.(t) || e?.get?.(t);
    return s?.key?.remoteJid === o && s.message ? s : g(e).find(e => e.key.id === t) || null
}

function p(e) {
    const s = function(e) {
            let s = e;
            for (let e = 0; e < 12 && s && "object" == typeof s; e++) {
                const e = t(s);
                if (e && e !== s) {
                    s = e;
                    continue
                }
                const n = Object.keys(s).find(e => a.has(e) && s[e]?.message);
                if (!n) break;
                s = s[n].message
            }
            return s || {}
        }(e?.message || e?.fakeObj?.message || {}),
        n = Object.keys(s);
    let o = n[0] || null;
    if ("senderKeyDistributionMessage" === o && n.length > 1 ? o = "messageContextInfo" === n[1] && n.length > 2 ? n[2] : n[1] : "messageContextInfo" === o && n.length > 1 && (o = n[1]), !o || "object" != typeof s[o] && "string" != typeof s[o]) return {
        type: null,
        content: null
    };
    if ("groupStatusMentionMessage" === o) {
        const e = s[o]?.message;
        if (e) return p({
            message: e
        })
    }
    return {
        type: o,
        content: s[o]
    }
}
async function d(e, t, s, n) {
    try {
        if ("function" == typeof e?.sendReact) return await e.sendReact(t, s, n);
        if (n) return await e.sendMessage(t, {
            react: {
                text: s,
                key: n
            }
        })
    } catch (e) {
        console.warn("[COLONG] Gagal mengirim reaction:", e?.message || e)
    }
}
export default {
    run: async (t, n, {
        store: a = s
    } = {}) => {
        const y = t.chat;
        let M = null;
        const w = String(t.text || "").trim();
        if (w) {
            const e = c(w);
            e && (M = function(e, t) {
                const s = [];
                for (const n of g(e)) {
                    const e = n.key || {};
                    [e.participant, e.participantAlt, e.participantPn, e.remoteJidAlt, e.senderPn, e.author].some(e => u(e) === t) && s.push(n)
                }
                return s.sort((e, t) => r(t.messageTimestamp) - r(e.messageTimestamp)), s[0] || null
            }(a, e))
        } else t.quoted && (M = function(e, t) {
            const s = function(e, t) {
                return e ? e.chat !== o && e.fakeObj?.key?.remoteJid !== o ? null : m(t, e.id || e.fakeObj?.key?.id) || (e.fakeObj?.message ? e.fakeObj : e.mtype && e.msg ? {
                    key: {
                        remoteJid: o,
                        id: e.id,
                        participant: e.sender
                    },
                    message: {
                        [e.mtype]: e.msg
                    },
                    messageTimestamp: e.messageTimestamp
                } : null) : null
            }(e, t);
            if (s) return s;
            const n = e?.fakeObj || (e?.mtype && e?.msg ? {
                key: {
                    remoteJid: e.chat,
                    id: e.id,
                    participant: e.sender
                },
                message: {
                    [e.mtype]: e.msg
                }
            } : null);
            if (n?.message && f(n.message)) return n;
            const a = l(e);
            if (a?.id) {
                const e = m(t, a.id);
                if (e) return e
            }
            const i = l(e?.fakeObj?.message);
            if (i?.id) {
                const e = m(t, i.id);
                if (e) return e
            }
            return null
        }(t.quoted, a));
        if (!M) return t.reply("✗ Reply story WA yang ingin dicolong!");
        try {
            const {
                type: s,
                content: o
            } = p(M);
            if (!s || !o) throw new Error("Konten status tidak ditemukan.");
            const a = function(e, t, s) {
                return "string" == typeof s?.caption && s.caption.trim() ? s.caption : "string" == typeof s?.text && s.text.trim() ? s.text : "conversation" === t && "string" == typeof s ? s : "extendedTextMessage" === t && "string" == typeof s?.text ? s.text : "string" == typeof e?.text ? e.text : ""
            }(M, s, o);
            if (i.has(s) || Boolean(o?.mimetype)) {
                const i = await async function(t, s, n) {
                    const o = s.replace(/Message$/i, "").toLowerCase();
                    if ("function" == typeof t?.downloadMediaMessage) try {
                        const e = await t.downloadMediaMessage({
                            mtype: s,
                            msg: n
                        });
                        if (Buffer.isBuffer(e) && e.length) return e
                    } catch (e) {
                        console.warn("[COLONG] Socket media downloader failed:", e?.message || e)
                    }
                    const a = await e(n, o),
                        i = [];
                    for await (const e of a) i.push(e);
                    const r = Buffer.concat(i);
                    if (!r.length) throw new Error("Media status kosong atau tidak dapat diunduh.");
                    return r
                }(n, s, o);
                if ("function" == typeof n?.sendMedia) await n.sendMedia(y, i, t, {
                    caption: a,
                    expiration: t.expiration
                });
                else {
                    const e = s.replace(/Message$/i, "").toLowerCase();
                    await n.sendMessage(y, {
                        [e]: i,
                        mimetype: o.mimetype,
                        ...a ? {
                            caption: a
                        } : {}
                    }, {
                        quoted: t,
                        ephemeralExpiration: t.expiration
                    })
                }
            } else {
                const e = "conversation" === s && "string" == typeof o ? o : o?.text || o?.caption || a;
                if (!e) throw new Error("Status tidak berisi teks yang dapat disalin.");
                await n.sendMessage(y, {
                    text: e
                }, {
                    quoted: t,
                    ephemeralExpiration: t.expiration
                })
            }
            await d(n, y, "✅", t.key)
        } catch (e) {
            console.error("✗ Error colong status:", e), await d(n, y, "❌", t.key), await t.reply("✗ Gagal mencolong media story.")
        }
    },
    cmd: "colong",
    alias: "svsw",
    use: "reply SW / .colong 628xxx",
    type: "owner",
    owner: !0,
    location: "plugins/owner/colong.js"
};
