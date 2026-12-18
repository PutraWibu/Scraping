// plugins/downloader/ythplay
/*
 * Desk Plugins: Play downloader search+download audio youtube
 * Creator: PutraMods Officiall
 * Base: Plugin ESM Bot WhatsApp
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45/
 */

const a = new Set;
export default {
	run: async (t, n, {
		quoted: e
	} = {}) => {
		const i = t.text?.trim() || "";
		if (!i) return t.reply("╭─〔 *YOUTUBE PLAY* 〕─╮\n│\n│ 🎵 Cari dan putar lagu\n│\n│ Contoh:\n│ .ythplay dj tiktok viral\n│ .ythplay night changes\n│\n╰────────────────────╯");
		const r = `ythplay-${t.sender}`;
		if (a.has(r)) return t.reply("✦ Permintaan sebelumnya masih diproses.");
		a.add(r), await n.sendReact(t.chat, "🕒", t.key);
		try {
			const a = await async function(a) {
				const t = new URLSearchParams;
				t.set("query", a), t.set("apikey", "Putzyy");
				const n = `https://www.apiii-putzyy.my.id/api/download/ytplay?${t.toString()}`,
					e = await fetch(n, {
						method: "GET",
						headers: {
							Accept: "application/json",
							"User-Agent": "Mozilla/5.0"
						},
						signal: AbortSignal.timeout(6e4)
					});
				if (!e.ok) throw new Error(`HTTP ${e.status}`);
				const i = await e.json();
				if (!i.status) throw new Error(i.message || "Gagal mencari lagu.");
				const r = i.result || i.data;
				if (!r) throw new Error("Data lagu tidak ditemukan.");
				return {
					title: r.title || r.name || "Unknown",
					artist: r.channel || r.artist || r.author || "-",
					thumbnail: r.thumbnail || r.image,
					duration: r.duration || "-",
					audio: r.download_url || r.downloadUrl || r.url || r.audio || r.download?.url
				}
			}(i);
			if (!a.audio) throw new Error("URL audio tidak ditemukan dalam response API.");
			const r = `╭─〔 *YOUTUBE PLAY* 〕─╮\n│\n│ 🎵 *Judul:* ${a.title}\n│ 👤 *Artist:* ${a.artist}\n│ ⏱️ *Durasi:* ${a.duration}\n│ 🎚️ *Bitrate:* 128 kbps\n│\n╰────────────────────╯\n\n⏳ Audio masih dikemas, mohon tunggu...`;
			a.thumbnail ? await n.sendMessage(t.chat, {
				image: {
					url: a.thumbnail
				},
				caption: r
			}, {
				quoted: e || t
			}) : await t.reply(r), await n.sendMessage(t.chat, {
				audio: {
					url: a.audio
				},
				mimetype: "audio/mpeg",
				fileName: `${a.title} (128kbps).mp3`,
				ptt: !1
			}, {
				quoted: e || t
			}), await n.sendReact(t.chat, "✅", t.key)
		} catch (a) {
			return await n.sendReact(t.chat, "❌", t.key), t.reply(`❌ *YouTube Play Gagal*\n\n${a?.message||a}`)
		} finally {
			a.delete(r)
		}
	},
	cmd: "ythplay",
	alias: ["ytplay", "play"],
	use: "<judul lagu>",
	type: "downloader",
	restrict: !0,
	limit: 3,
	location: "plugins/downloader/ythplay.js"
};
