/*
* Created By PutraMods 😜😹
* Support by Vyn Group 
* Plugin Esm WhatsApp 


* Base : https://am.zervida.my.id/
* Jangan hapus credit bang 😊
*/

import i from "axios";

const e = new Map(),
    a = new Map(),
    s = async (n, t) => {
        try {
            return (
                await i.post(n, t, {
                    headers: {
                        "content-type": "application/json"
                    },
                    timeout: 15e3
                })
            ).data;
        } catch (i) {
            return null;
        }
    },
    f = n => {
        const t = Math.floor((Date.now() - n) / 1000);

        return t < 60
            ? `${t}s`
            : `${Math.floor(t / 60)}m ${t % 60}s`;
    };

export default {
    run: async (i, t) => {
        const r = String(i.command || "").toLowerCase(),
            m = String(i.text || "").trim(),
            l = i.sender || i.chat || i.from;

        try {
            if ("am2" === r || "ampremium2" === r) {
                if (!m)
                    return i.reply(
                        "╭─「 ALIGHT MOTION 2 」\n" +
                        "│\n" +
                        "│ ✗ Email wajib diisi.\n" +
                        "│\n" +
                        "│ Contoh:\n" +
                        "│ .am2 user@gmail.com\n" +
                        "│\n" +
                        "╰────────────\n" +
                        "© Vyn Group"
                    );

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m))
                    return i.reply(
                        "✗ Format email tidak valid.\n\n© Vyn Group"
                    );

                const n = m.toLowerCase();

                if ("active" === a.get(n))
                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ⚠️ EMAIL SUDAH PREMIUM\n` +
                        `│\n` +
                        `│ 📧 Email : ${m}\n` +
                        `│ 💎 Status : Active\n` +
                        `│\n` +
                        `│ Double verify dibatalkan.\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );

                if (
                    "processing" === a.get(n) ||
                    "verifying" === a.get(n)
                )
                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ⏳ Email sedang diproses.\n` +
                        `│\n` +
                        `│ 📧 Email : ${m}\n` +
                        `│\n` +
                        `│ Tunggu proses sebelumnya selesai.\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );

                e.set(l, n);
                a.set(n, "processing");

                const start = Date.now();

                await i.reply(
                    `╭─「 ALIGHT MOTION 2 」\n` +
                    `│\n` +
                    `│ ✦ Mengirim magic link...\n` +
                    `│\n` +
                    `│ 📧 Email : ${m}\n` +
                    `│ ⏳ Status : Processing\n` +
                    `│\n` +
                    `╰────────────\n` +
                    `© Vyn Group`
                );

                const result = await s(
                    "https://am.zervida.my.id/api/amprem/link",
                    {
                        email: m
                    }
                );

                const duration = f(start);

                if (!result || !1 === result.status) {
                    a.delete(n);
                    e.delete(l);

                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ✗ Gagal mengirim magic link.\n` +
                        `│\n` +
                        `│ 📧 Email : ${m}\n` +
                        `│ ⏱️ Waktu : ${duration}\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );
                }

                return i.reply(
                    `╭─「 ALIGHT MOTION 2 」\n` +
                    `│\n` +
                    `│ ✓ Magic link berhasil dikirim.\n` +
                    `│\n` +
                    `│ 📧 Email : ${m}\n` +
                    `│ ⏱️ Waktu : ${duration}\n` +
                    `│\n` +
                    `│ Cek Inbox / Spam Gmail.\n` +
                    `│\n` +
                    `│ Setelah mendapatkan raw link:\n` +
                    `│ .amverify2 <raw_link>\n` +
                    `│\n` +
                    `╰────────────\n` +
                    `© Vyn Group`
                );
            }

            if ("amverify2" === r) {
                const link = m.trim();

                if (!/^https?:\/\//i.test(link))
                    return i.reply(
                        "╭─「 ALIGHT MOTION 2 」\n" +
                        "│\n" +
                        "│ ✗ Link tidak valid.\n" +
                        "│\n" +
                        "│ Masukkan raw link dari email.\n" +
                        "│\n" +
                        "╰────────────\n" +
                        "© Vyn Group"
                    );

                const email = e.get(l);

                if (!email)
                    return i.reply(
                        "╭─「 ALIGHT MOTION 2 」\n" +
                        "│\n" +
                        "│ ✗ Email tidak ditemukan.\n" +
                        "│\n" +
                        "│ Silakan jalankan:\n" +
                        "│ .am2 email@gmail.com\n" +
                        "│\n" +
                        "╰────────────\n" +
                        "© Vyn Group"
                    );

                if ("active" === a.get(email))
                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ⚠️ EMAIL SUDAH PREMIUM\n` +
                        `│\n` +
                        `│ 📧 Email : ${email}\n` +
                        `│ 💎 Status : Active\n` +
                        `│\n` +
                        `│ Double verify dibatalkan.\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );

                if ("verifying" === a.get(email))
                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ⏳ Email sedang diverifikasi.\n` +
                        `│\n` +
                        `│ 📧 Email : ${email}\n` +
                        `│\n` +
                        `│ Jangan menjalankan verify dua kali.\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );

                a.set(email, "verifying");

                const start = Date.now();

                await i.reply(
                    `╭─「 ALIGHT MOTION 2 」\n` +
                    `│\n` +
                    `│ ✦ Memproses verifikasi...\n` +
                    `│\n` +
                    `│ 📧 Email : ${email}\n` +
                    `│ ⏳ Status : Processing\n` +
                    `│\n` +
                    `╰────────────\n` +
                    `© Vyn Group`
                );

                const result = await s(
                    "https://am.zervida.my.id/api/amprem/claim",
                    {
                        email,
                        link
                    }
                );

                const duration = f(start);

                if (!result || !1 === result.status) {
                    a.set(email, "processing");

                    return i.reply(
                        `╭─「 ALIGHT MOTION 2 」\n` +
                        `│\n` +
                        `│ ✗ Verifikasi gagal.\n` +
                        `│\n` +
                        `│ 📧 Email : ${email}\n` +
                        `│ ⏱️ Waktu : ${duration}\n` +
                        `│\n` +
                        `│ Link mungkin sudah expired\n` +
                        `│ atau sudah digunakan.\n` +
                        `│\n` +
                        `╰────────────\n` +
                        `© Vyn Group`
                    );
                }

                a.set(email, "active");
                e.delete(l);

                return i.reply(
                    `╭─「 ALIGHT MOTION 2 」\n` +
                    `│\n` +
                    `│ ✓ VERIFIKASI BERHASIL\n` +
                    `│\n` +
                    `│ 📧 Email : ${email}\n` +
                    `│ 💎 Premium : Active\n` +
                    `│ ⏱️ Waktu : ${duration}\n` +
                    `│\n` +
                    `│ ✓ Double verify protection aktif.\n` +
                    `│\n` +
                    `╰────────────\n` +
                    `© Vyn Group`
                );
            }
        } catch (n) {
            console.error("[ALIGHT MOTION 2 ERROR]", n);

            return i.reply(
                `╭─「 ALIGHT MOTION 2 ERROR 」\n` +
                `│\n` +
                `│ ✗ ${n.message}\n` +
                `│\n` +
                `╰────────────\n` +
                `© Vyn Group`
            );
        }
    },

    cmd: ["am2", "ampremium2", "amverify2"],
    use: "am2 <email> | amverify2 <raw_link>",
    type: "developer",
    premium: !0,
    location: "plugins/developer/alightmotion2.js"
};
