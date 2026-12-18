// plugins/group/faketag.js
/*
 * Nama Plugins: faketag
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import {
    generateMessageIDV2 as t
} from "@whiskeysockets/baileys";

function i(t) {
    return `120363${Date.now().toString().slice(-10)}${String(t+1).padStart(2,"0")}@g.us`
}
export default {
    run: async (e, a) => {
        const n = e.chat;
        if (!n?.endsWith("@g.us")) return e.reply("✗ Fitur ini hanya bisa digunakan di grup.");
        const r = String(e.text || e.q || "").trim();
        if (!r) return e.reply("✗ Format salah!\nContoh: *.faketag @joootzyh | hai*");
        const s = [];
        let o = "";
        if (!r.includes("\n") && r.includes("|")) {
            const [t, ...e] = r.split("|"), a = t.trim().match(/^@(.+)$/);
            if (a?.[1]?.trim()) {
                s.push(a[1].trim());
                const t = e.join("|").trim();
                o = `@${i(0)}${t?` ${t}`:""}`
            }
        } else {
            const t = [];
            for (const e of r.split(/\r?\n/)) {
                const a = e.match(/^(\s*)@(.+?)\s*$/);
                if (a && a[2].trim()) {
                    const e = s.length;
                    s.push(a[2].trim()), t.push(`${a[1]}@${i(e)}`)
                } else t.push(e)
            }
            o = t.join("\n")
        }
        if (!s.length) return e.reply("✗ Tidak ada fake tag valid.\nNama wajib diawali @ dan ditulis satu nama per baris.\n\nContoh: .faketag @Jokowi");
        try {
            const e = await a.groupMetadata(n),
                u = (e?.participants || []).map(t => t.id).filter(Boolean),
                l = s.map((t, e) => ({
                    groupJid: i(e),
                    groupSubject: t
                }));
            if (r.includes("\n") || !r.includes("|")) {
                let t = 0;
                o = r.split(/\r?\n/).map(i => {
                    const e = i.match(/^(\s*)@(.+?)\s*$/);
                    if (e && e[2].trim()) {
                        const i = l[t++].groupJid;
                        return `${e[1]}@${i}`
                    }
                    return i
                }).join("\n")
            } else {
                const t = r.split("|").slice(1).join("|").trim();
                o = `@${l[0].groupJid}${t?` ${t}`:""}`
            }
            await a.relayMessage(n, {
                extendedTextMessage: {
                    text: o,
                    contextInfo: {
                        previewType: "NONE",
                        mentionedJid: u,
                        groupMentions: l
                    }
                }
            }, {
                messageId: t(a.user?.id)
            })
        } catch (t) {
            return console.error("[faketag] Error:", t), e.reply(`✗ Gagal mengirim FakeTag: ${t?.message||t}`)
        }
    },
    cmd: "faketag",
    alias: "ftag",
    type: "group",
    group: !0,
    location: "plugins/group/faketag.js"
};
