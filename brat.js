// plugins/maker/brat.js
/*
 * Nama Plugins: brat
 * Desk Plugins: membuat stiker teks 
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
Note: klo eror fix sendiri
 */

import t from "axios";
const e = new Set(["hitam", "putih", "hijau", "pink"]),
	a = {
		hitam: "#000000",
		putih: "#FFFFFF",
		hijau: "#00FF00",
		pink: "#FF69B4"
	},
	r = {
		red: "#FF0000",
		blue: "#0000FF",
		green: "#008000",
		yellow: "#FFFF00",
		orange: "#FFA500",
		purple: "#800080",
		violet: "#8F00FF",
		indigo: "#4B0082",
		cyan: "#00FFFF",
		aqua: "#00FFFF",
		magenta: "#FF00FF",
		fuchsia: "#FF00FF",
		lime: "#00FF00",
		navy: "#000080",
		teal: "#008080",
		gold: "#FFD700",
		coral: "#FF7F50",
		tomato: "#FF6347",
		salmon: "#FA8072",
		brown: "#A52A2A",
		maroon: "#800000",
		olive: "#808000",
		silver: "#C0C0C0",
		gray: "#808080",
		grey: "#808080",
		hotpink: "#FF69B4",
		deeppink: "#FF1493",
		skyblue: "#87CEEB",
		deepskyblue: "#00BFFF",
		royalblue: "#4169E1",
		dodgerblue: "#1E90FF",
		turquoise: "#40E0D0",
		neon: "#39FF14"
	};
async function i(e, a = 6e4) {
	return function(t) {
		const e = Buffer.isBuffer(t.data) ? t.data : Buffer.from(t.data || []),
			a = String(t.headers?.["content-type"] || "").toLowerCase(),
			r = e.length > 8 && e.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
			i = e.length > 3 && 255 === e[0] && 216 === e[1] && 255 === e[2],
			n = e.length > 12 && "RIFF" === e.toString("ascii", 0, 4) && "WEBP" === e.toString("ascii", 8, 12),
			o = e.length > 6 && ["GIF87a", "GIF89a"].includes(e.toString("ascii", 0, 6));
		if (r || i || n || o || a.startsWith("image/")) return e;
		const s = e.toString("utf8");
		try {
			const t = JSON.parse(s);
			throw new Error(t.message || t.error || t.msg || "API tidak mengembalikan gambar.")
		} catch (t) {
			if (t instanceof SyntaxError) throw new Error(s.slice(0, 250) || "API tidak mengembalikan gambar.");
			throw t
		}
	}(await t.get(e, {
		responseType: "arraybuffer",
		timeout: a,
		maxContentLength: 15728640,
		headers: {
			"User-Agent": "Mozilla/5.0",
			Accept: "image/png,image/jpeg,image/webp,image/gif,*/*"
		},
		validateStatus: t => t >= 200 && t < 300
	}))
}
export default {
	run: async (t, n, {
		func: o,
		packname: s,
		author: l
	}) => {
		const u = String(t?.chat || t?.from || ""),
			p = (c = t, String(c?.command || c?.cmd || "").toLowerCase().replace(/^\./, ""));
		var c;
		if (t?.isGroup || t?.isGc || t?.group || u.endsWith("@g.us")) {
			const e = global.db?.blockcmdbygc?.[u] || [];
			if (Array.isArray(e) && e.includes(p)) return t.reply(`✗ Fitur *.${p}* sedang diblokir di grup ini.\n\nFitur ini masih bisa dipakai di private chat.`)
		}
		const m = "bratgif2" === p,
			h = "brat2" === p,
			F = m ? 250 : 150,
			g = function(t) {
				const e = Array.isArray(t?.args) ? t.args.map(String) : [],
					a = [];
				let r = null,
					i = null;
				for (let t = 0; t < e.length; t++) {
					const n = e[t],
						o = n.toLowerCase();
					if (["--color", "-c", "--theme"].includes(o)) {
						const a = e[t + 1];
						if (!a || a.startsWith("--")) {
							i = `Opsi *${n}* harus diikuti nama warna atau kode HEX.\nContoh: *.brat halo --color #FF0000*`;
							break
						}
						r = a, t++;
						continue
					}
					if (o.startsWith("--color=") || o.startsWith("--theme=")) {
						const t = n.slice(n.indexOf("=") + 1).trim();
						if (!t) {
							i = "Warna setelah opsi `--color=` tidak boleh kosong.";
							break
						}
						r = t;
						continue
					}
					a.push(n)
				}
				const n = t?.quoted?.text || t?.quoted?.caption || "";
				return {
					text: a.join(" ").trim() || String(n).trim(),
					colorValue: r,
					optionError: i
				}
			}(t);
		if (g.optionError) return t.reply(`✗ ${g.optionError}`);
		const f = g.text;
		if (!f) return t.reply(`${o?.example?o.example(t.cmd||p,"yaudah iya"):`Contoh: .${p} yaudah iya`}\n\nWarna: *.${p} teks --color red* atau *.${p} teks --color #FF0000*`);
		if (f.includes("ㅤ")) return t.reply("✗ Dilarang menggunakan tanda aneh (spasi khusus) dalam teks.");
		if (f.length > F) return t.reply(`✗ Maksimal *${F}* karakter!`);
		if (m && f.split(/\s+/).filter(Boolean).length < 2) return t.reply("✗ Minimal 2 kata untuk GIF brat!");
		let d = {
			type: "default"
		};
		if (g.colorValue && (d = function(t) {
				const i = String(t || "").trim().toLowerCase();
				if (!i) return {
					type: "default"
				};
				const n = {
					hitam: "hitam",
					black: "hitam",
					putih: "putih",
					white: "putih",
					hijau: "hijau",
					pink: "pink"
				} [i] || (e.has(i) ? i : null);
				if (n) return {
					type: "theme",
					value: n,
					hex: a[n]
				};
				const o = function(t) {
					let e = String(t || "").trim();
					return /^#[0-9a-f]{3}$/i.test(e) ? e = `#${e[1]}${e[1]}${e[2]}${e[2]}${e[3]}${e[3]}` : /^[0-9a-f]{3}$/i.test(e) ? e = `#${e[0]}${e[0]}${e[1]}${e[1]}${e[2]}${e[2]}` : /^[0-9a-f]{6}$/i.test(e) && (e = `#${e}`), /^#[0-9a-f]{6}$/i.test(e) ? e.toUpperCase() : null
				}(r[i] || i);
				return o ? {
					type: "custom",
					value: o,
					hex: o
				} : {
					type: "invalid"
				}
			}(g.colorValue), "invalid" === d.type)) return t.reply("✗ Warna tidak dikenali. Gunakan tema *hitam/putih/hijau/pink*, nama warna seperti *red/blue/purple*, atau HEX seperti *#FF0000*.");
		try {
			let e;
			if (await (n.sendReact?.(t.chat, "🕒", t.key)), m) e = await i(`https://api.ryzendesu.vip/api/image/brat/animated?text=${encodeURIComponent(f)}`, 9e4);
			else if (h) e = await i(`https://api.siputzx.my.id/api/m/brat?text=${encodeURIComponent(f)}`);
			else {
				const t = new URLSearchParams({
					text: f
				});
				"theme" === d.type ? t.set("theme", d.value) : "custom" === d.type && t.set("theme", "putih"), e = await i(`https://apiii-xrina.my.id/maker/brat?${t.toString()}`)
			}("custom" === d.type || "theme" === d.type && (h || m)) && (e = await async function(t, e) {
				let a;
				try {
					a = await (import("sharp"))
				} catch {
					throw new Error('Warna custom membutuhkan package "sharp". Jalankan: npm install sharp')
				}
				const r = a.default || a,
					i = await r(t, {
						animated: !0
					}).metadata(),
					n = function(t) {
						const e = t.replace("#", "");
						return {
							r: parseInt(e.slice(0, 2), 16),
							g: parseInt(e.slice(2, 4), 16),
							b: parseInt(e.slice(4, 6), 16)
						}
					}(e),
					o = function({
						r: t,
						g: e,
						b: a
					}) {
						const r = t => {
							const e = t / 255;
							return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4
						};
						return .2126 * r(t) + .7152 * r(e) + .0722 * r(a) > .42 ? {
							r: 0,
							g: 0,
							b: 0
						} : {
							r: 255,
							g: 255,
							b: 255
						}
					}(n),
					s = [(n.r - o.r) / 255, (n.g - o.g) / 255, (n.b - o.b) / 255],
					l = [o.r, o.g, o.b],
					u = r(t, {
						animated: !0
					}).flatten({
						background: "#FFFFFF"
					}).linear(s, l);
				if (i.pages && i.pages > 1) {
					const t = Number.isInteger(i.loop) ? i.loop : 0,
						e = Array.isArray(i.delay) && i.delay.length ? i.delay : 100;
					return "gif" === i.format ? u.gif({
						loop: t,
						delay: e
					}).toBuffer() : u.webp({
						loop: t,
						delay: e,
						quality: 95
					}).toBuffer()
				}
				return u.png().toBuffer()
			}(e, d.hex)), await n.sendStickerFromUrl(t.chat, e, t, {
				packname: s,
				author: l,
				expiration: t.expiration
			})
		} catch (e) {
			console.error("✗ Terjadi kesalahan saat membuat stiker brat:", e);
			const a = `✗ Gagal membuat stiker brat: ${String(e?.message||e||"Kesalahan tidak diketahui")}`;
			"function" == typeof n.reply ? await n.reply(t.chat, a, t, {
				expiration: t.expiration
			}) : "function" == typeof t.reply && await t.reply(a)
		}
	},
	cmd: ["brat", "brat2", "bratgif2"],
	use: "teks",
	type: "maker",
	limit: !0,
	restrict: !0,
	premium: !1,
	location: "plugins/maker/brat.js"
};
