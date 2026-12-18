// plugins/tools/rch6.js
/*
 * Desk Plugins: reaction whatsapp mencapai 160+ 
 * Creator: PutraMods Officiall
 * Base: Plugin ESM Bot WhatsApp
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/
 */

export default {
  run: async (m, sock, { args, prefix, command }) => {
    const text = m.text || "";
    const argsText = text.slice((prefix + command).length).trim();
    const parts = argsText.split(/\s+/);

    if (parts.length < 2) {
      return m.reply(
        `❌ *Format Salah*\n\n` +
        `Gunakan: \`${prefix}${command} <link> <emoji>\`\n\n` +
        `Contoh:\n` +
        `\`${prefix}${command} https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/239 😹\``
      );
    }

    const link = parts[0];
    const emoji = parts.slice(1).join(" ");

    // Validasi link channel
    const linkRegex = /whatsapp\.com\/channel\/[0-9A-Za-z]+\/\d+/i;
    if (!linkRegex.test(link)) {
      return m.reply("❌ Link channel tidak valid. Pastikan formatnya: `https://whatsapp.com/channel/<id>/<serverId>`");
    }

    await sock.sendReact(m.chat, "⏳", m.key).catch(() => {});

    try {
      const apiUrl = `https://api-cloud.my.id/tools/rchv2?link=${encodeURIComponent(link)}&emoji=${encodeURIComponent(emoji)}`;

      const res = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "Accept": "application/json, text/plain, */*",
        },
        signal: AbortSignal.timeout(30_000),
      });

      const raw = await res.text();
      let json = null;
      try { json = JSON.parse(raw); } catch {}

      if (!res.ok) {
        await sock.sendReact(m.chat, "❌", m.key).catch(() => {});
        return m.reply(
          `❌ *API Error (HTTP ${res.status})*\n\n` +
          `> ${raw.slice(0, 500)}`
        );
      }

      await sock.sendReact(m.chat, "✅", m.key).catch(() => {});

      if (json) {
        const status = json.status ?? json.success ?? json.ok;
        const msg = json.message || json.msg || json.result || JSON.stringify(json, null, 2);
        return m.reply(
          `✅ *Reaction Terkirim!*\n\n` +
          `• Link: ${link}\n` +
          `• Emoji: ${emoji}\n` +
          `• Status: ${status !== undefined ? status : "OK"}\n\n` +
          `> By PutraMods Officiall 🕊️`
        );
      }

      return m.reply(
        `✅ *Reaction Terkirim!*\n\n` +
        `• Link: ${link}\n` +
        `• Emoji: ${emoji}\n\n` +
        `> By PutraMods Officiall 🕊️`
      );
    } catch (err) {
      console.error("[RCH6 ERROR]", err);
      await sock.sendReact(m.chat, "❌", m.key).catch(() => {});
      return m.reply(`❌ Gagal request ke API:\n> ${err.message}`);
    }
  },
  cmd: "rch6",
  alias: ["reactch6"],
  use: "rch6 <link> <emoji>",
  type: "tools",
  desc: "Kirim reaction ke postingan channel via API",
  devs: false,
  location: "plugins/tools/rch6.js",
};
