/*
 * Nama Plugins: Ping
 * Desk Plugins: pong
 * Creator: PutraMods Officiall
 * Type: Plugins ESM
 * Support by Vyn Group
 * Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
Note: klo eror fix sendiri
 */
import n from "os";
import e from "fs";
import a from "path";
import t from "crypto";
import {
	execFileSync as s
} from "child_process";
import {
	pathToFileURL as i
} from "url";

function r(n) {
	const e = ["B", "KB", "MB", "GB", "TB", "PB"];
	let a = 0,
		t = Math.max(0, Number(n) || 0);
	for (; t >= 1024 && a < e.length - 1;) t /= 1024, a++;
	const s = 0 === a || t >= 100 ? 0 : t >= 10 ? 1 : 2;
	return t.toFixed(s) + " " + e[a]
}

function c(n) {
	const e = r(n),
		a = e.split(" ");
	return {
		num: a[0] || "0",
		unit: a[1] || "B",
		full: e
	}
}

function o(n) {
	return String(null != n ? n : "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;")
}

function d(n, e, a) {
	const t = Number(n);
	return Number.isFinite(t) ? Math.max(e, Math.min(a, t)) : e
}

function l(a) {
	const t = n.cpus() || [],
		i = t.length || 1,
		o = n.loadavg(),
		l = +d(o[0] / i * 100, .5, 99.9).toFixed(1),
		p = +d(o[1] / i * 25, 0, Math.max(0, 100 - l)).toFixed(1),
		u = (t[0] && t[0].model || "Server CPU").replace(/\(R\)|\(TM\)|CPU|@.*$/gi, " ").replace(/\s+/g, " ").trim(),
		g = function() {
			const a = n.totalmem() || 1,
				t = n.freemem();
			let s = t,
				i = t,
				c = 0,
				o = 0,
				l = 0;
			try {
				if (e.existsSync("/proc/meminfo")) {
					const n = e.readFileSync("/proc/meminfo", "utf8"),
						a = function(e) {
							const a = n.match(new RegExp("^" + e + ":\\s+(\\d+)", "m"));
							return a ? 1024 * Number(a[1]) : null
						},
						t = a("MemFree"),
						r = a("MemAvailable"),
						d = a("Buffers") || 0,
						p = a("Cached") || 0,
						u = a("SReclaimable") || 0,
						g = a("SwapTotal"),
						b = a("SwapFree");
					null != t && (s = t), d + p + u > 0 && (c = d + p + u), null != r && (i = r, !c && r > s && (c = r - s)), null != g && (o = g), null != b && (l = b)
				}
			} catch (n) {}
			let p = Math.max(0, a - s - c);
			p + c + s > a && (c = Math.max(0, a - p - s));
			const u = +d(p / a * 100, 0, 100).toFixed(1),
				g = +d(c / a * 100, 0, Math.max(0, 100 - u)).toFixed(1);
			let b = "mati";
			return o > 0 && (b = r(Math.max(0, o - l)) + " / " + r(o)), {
				total: a,
				used: p,
				cache: c,
				free: s,
				avail: i,
				percent: u,
				cachePercent: g,
				swapTxt: b
			}
		}(),
		b = function() {
			try {
				if ("function" == typeof e.statfsSync) {
					const n = e.statfsSync("win32" === process.platform ? "C:" : "/"),
						a = Number(n.blocks) * Number(n.bsize),
						t = Number(n.bavail) * Number(n.bsize),
						s = Number(n.bfree) * Number(n.bsize),
						i = Math.max(0, a - s),
						r = Math.max(0, s - t);
					if (a > 0) {
						const n = +d(i / a * 100, 0, 100).toFixed(1),
							e = +d(r / a * 100, 0, Math.max(0, 100 - n)).toFixed(1);
						return {
							total: a,
							used: i,
							reserved: r,
							free: Math.max(0, t),
							percent: n,
							reservedPercent: e
						}
					}
				}
			} catch (n) {}
			try {
				const n = s("df", ["-kP", "/"], {
					timeout: 3e3,
					encoding: "utf8",
					stdio: ["ignore", "pipe", "ignore"]
				}).trim().split("\n");
				if (n.length >= 2) {
					const e = n[n.length - 1].trim().split(/\s+/);
					if (e.length >= 4) {
						const n = 1024 * Number(e[1]),
							a = 1024 * Number(e[2]),
							t = 1024 * Number(e[3]),
							s = Math.max(0, n - a - t);
						if (n > 0) {
							const e = +d(a / n * 100, 0, 100).toFixed(1),
								i = +d(s / n * 100, 0, Math.max(0, 100 - e)).toFixed(1);
							return {
								total: n,
								used: a,
								reserved: s,
								free: Math.max(0, t),
								percent: e,
								reservedPercent: i
							}
						}
					}
				}
			} catch (n) {}
			return {
				total: 0,
				used: 0,
				reserved: 0,
				free: 0,
				percent: 0,
				reservedPercent: 0
			}
		}(),
		f = process.memoryUsage(),
		m = "undefined" != typeof Bun,
		v = a && a.user && a.user.name || global.namebot || global.botname || "Hinata AI";
	return {
		botName: String(v),
		cpu: {
			percent: l,
			sysPercent: p,
			cores: i,
			model: u,
			load1: o[0].toFixed(2),
			load5: o[1].toFixed(2),
			load15: o[2].toFixed(2),
			idlePct: Math.max(0, +(100 - l).toFixed(1))
		},
		ram: {
			percent: g.percent,
			cachePercent: g.cachePercent,
			used: c(g.used),
			cache: c(g.cache),
			free: c(g.free),
			total: c(g.total),
			swapTxt: g.swapTxt,
			heapTxt: r(f.heapUsed),
			rssTxt: r(f.rss)
		},
		disk: {
			percent: b.percent,
			reservedPercent: b.reservedPercent,
			used: c(b.used),
			reserved: c(b.reserved),
			free: c(b.free),
			total: c(b.total)
		},
		runtimeName: m ? "Bun " + (Bun.version || "") : "Node " + process.version,
		osType: n.type() + " " + n.release(),
		arch: n.arch(),
		hostname: n.hostname(),
		botUpSec: Math.floor(process.uptime()),
		sysUpSec: Math.floor(n.uptime()),
		at: Date.now()
	}
}
let p = null;

function u() {
	try {
		const n = process.cwd(),
			t = ["@whiskeysockets/baileys", "baileys", "@itsliaaa/baileys", "@adiwajshing/baileys", "@yudzxml/baileys", "@kelvdra/baileys", "baileysx", "ourin-baileys", "@japofc/baileys"];
		for (let s = 0; s < t.length; s++) {
			const i = t[s];
			if (e.existsSync(a.join(n, "node_modules", i))) return i
		}
		const s = a.join(n, "package.json");
		if (e.existsSync(s)) {
			const t = JSON.parse(e.readFileSync(s, "utf8")),
				i = Object.assign({}, t.dependencies, t.devDependencies);
			for (const t of Object.keys(i))
				if (t.toLowerCase().includes("baileys") && e.existsSync(a.join(n, "node_modules", t))) return t
		}
	} catch (n) {}
	return null
}
class g {
	constructor(n) {
		this.sock = n, this._sections = [], this._submessages = [], this._contextInfo = {}, this._responseId = t.randomUUID(), this._botResponseId = t.randomUUID()
	}
	setContextInfo(n) {
		return this._contextInfo = n || {}, this
	}
	addSection(n) {
		const e = n && n.__typename ? n : Object.assign({
			__typename: "GenAIUnifiedResponseSection"
		}, n);
		return this._sections.push(e), this
	}
	addText(n) {
		return this._sections.push({
			__typename: "GenAIUnifiedResponseSection",
			view_model: {
				primitive: {
					text: String(n),
					__typename: "GenAIMarkdownTextUXPrimitive"
				},
				__typename: "GenAISingleLayoutViewModel"
			}
		}), this._submessages.push({
			messageType: 2,
			messageText: String(n)
		}), this
	}
	async send(n, e) {
		const a = (e = e || {}).quoted,
			s = a && a.key ? {
				stanzaId: a.key.id,
				participant: a.key.participant || a.participant || a.key.remoteJid,
				quotedType: 0,
				quotedMessage: a.message || a
			} : {},
			i = JSON.stringify({
				response_id: this._responseId,
				sections: this._sections
			}).replace(/[\u007f-\uffff]/g, function(n) {
				return "\\u" + n.charCodeAt(0).toString(16).padStart(4, "0")
			}),
			r = "3EB0" + t.randomBytes(14).toString("hex").toUpperCase(),
			c = {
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
								data: Buffer.from(i).toString("base64")
							},
							contextInfo: Object.assign({
								forwardingScore: 1,
								isForwarded: !0,
								forwardedAiBotMessageInfo: {
									botJid: "867051314767696@bot"
								},
								forwardOrigin: 4
							}, s, this._contextInfo)
						}
					}
				}
			};
		await this.sock.relayMessage(n, c, {
			messageId: r
		});
		try {
			const e = "3EB0" + t.randomBytes(14).toString("hex").toUpperCase();
			await this.sock.relayMessage(n, {
				protocolMessage: {
					key: {
						remoteJid: n,
						fromMe: !0,
						id: r
					},
					type: 14,
					editedMessage: c
				}
			}, {
				messageId: e
			})
		} catch (n) {}
	}
}
const b = async n => {
	try {
		if ("function" != typeof n) return;
		await n()
	} catch (n) {}
};
export default {
	cmd: "ping",
	alias: ["pinglive"],
	type: "info",
	limit: !1,
	location: "plugins/info/ping.js",
	run: async (n, t) => {
		{
			const e = String(n && (n.chat || n.from) || "");
			if (n && (n.isGroup || n.isGc || n.group) || e.endsWith("@g.us")) {
				const a = global.db && global.db.blockcmdbygc && global.db.blockcmdbygc[e] || [],
					t = String(n && (n.command || n.cmd) || "").toLowerCase().replace(/^\./, "");
				if (Array.isArray(a) && a.includes(t)) return n.reply(`✗ Fitur *.${t}* sedang diblokir di grup ini.\n\nFitur ini masih bisa dipakai di private chat.`)
			}
		}
		const s = Date.now();
		await b(() => t.sendReact(n.chat, "📡", n.key));
		try {
			const r = l(t);
			r.speed = Math.max(1, Date.now() - s);
			const c = function(n) {
					const e = JSON.stringify({
						ram: n.ram.percent,
						ramCache: n.ram.cachePercent,
						disk: n.disk.percent,
						diskRes: n.disk.reservedPercent,
						cpu: n.cpu.percent,
						cpuSys: n.cpu.sysPercent,
						botUpSec: n.botUpSec,
						sysUpSec: n.sysUpSec,
						speed: n.speed,
						at: n.at
					}).replace(/</g, "\\u003c");

					function a(n) {
						return n >= 90 ? {
							cls: "crit",
							label: "Kritis",
							color: "#f85149"
						} : n >= 75 ? {
							cls: "warn",
							label: "Waspada",
							color: "#f59e0b"
						} : {
							cls: "ok",
							label: "Normal",
							color: "#22c55e"
						}
					}
					const t = a(n.ram.percent),
						s = a(n.disk.percent),
						i = a(n.cpu.percent);
					return `<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>\n*{\n  box-sizing:border-box;\n  margin:0;\n  padding:0;\n  -webkit-tap-highlight-color:transparent;\n  user-select:none;\n  -webkit-user-select:none;\n}\nhtml,body{\n  width:100%;\n  background:transparent;\n  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;\n  color:#f3f4f6;\n  -webkit-font-smoothing:antialiased;\n}\nbody{\n  padding:4px;\n}\n.card{\n  position:relative;\n  width:100%;\n  max-width:410px;\n  margin:0 auto;\n  border-radius:26px;\n  background:linear-gradient(180deg, #0d0d10 0%, #08080a 100%);\n  border:1px solid rgba(255,255,255,.1);\n  box-shadow:0 18px 44px rgba(0,0,0,.85), inset 0 1px 0 rgba(255,255,255,.08);\n  padding:16px 16px 14px;\n  overflow:hidden;\n}\n\n/* Header */\n.hdr{\n  display:flex;\n  align-items:flex-start;\n  justify-content:space-between;\n  gap:10px;\n  padding-bottom:13px;\n  border-bottom:1px solid rgba(255,255,255,.07);\n}\n.hdrLeft{\n  min-width:0;\n  flex:1;\n}\n.botTitle{\n  font-size:15px;\n  font-weight:800;\n  color:#ffffff;\n  letter-spacing:.1px;\n  white-space:nowrap;\n  overflow:hidden;\n  text-overflow:ellipsis;\n}\n.subSnap{\n  display:flex;\n  align-items:center;\n  gap:6px;\n  margin-top:4px;\n  font-size:11px;\n  font-weight:500;\n  color:#71717a;\n}\n.subDot{\n  width:6px;\n  height:6px;\n  border-radius:50%;\n  background:#52525b;\n}\n.hdrRight{\n  display:flex;\n  align-items:flex-start;\n  gap:16px;\n  flex:none;\n}\n.hMetric{\n  text-align:left;\n}\n.hMetric i{\n  display:block;\n  font-style:normal;\n  font-size:10.5px;\n  font-weight:500;\n  color:#71717a;\n  margin-bottom:3px;\n}\n.hMetric b{\n  display:flex;\n  align-items:center;\n  gap:5px;\n  font-size:13.5px;\n  font-weight:800;\n  color:#f4f4f5;\n  font-variant-numeric:tabular-nums;\n  white-space:nowrap;\n}\n.pingDot{\n  width:7px;\n  height:7px;\n  border-radius:50%;\n  background:#22c55e;\n  box-shadow:0 0 8px rgba(34,197,94,.8);\n}\n\n/* Swipe Viewport & Pages */\n.viewport{\n  position:relative;\n  width:100%;\n  overflow:hidden;\n  padding-top:14px;\n  touch-action:pan-y;\n}\n.pagesTrack{\n  display:flex;\n  width:300%;\n  transition:transform .34s cubic-bezier(.22,1,.36,1);\n}\n.page{\n  width:33.333333%;\n  flex-shrink:0;\n  padding:0 2px;\n}\n\n/* Page Top Row */\n.pTop{\n  display:flex;\n  align-items:flex-start;\n  justify-content:space-between;\n  gap:8px;\n}\n.pTitle{\n  font-size:19px;\n  font-weight:800;\n  color:#ffffff;\n  letter-spacing:.2px;\n}\n.pSub{\n  margin-top:2px;\n  font-size:11.5px;\n  color:#71717a;\n  font-weight:500;\n}\n.statusPill{\n  display:inline-flex;\n  align-items:center;\n  gap:6px;\n  padding:5px 12px;\n  border-radius:999px;\n  font-size:11.5px;\n  font-weight:700;\n  border:1px solid rgba(255,255,255,.12);\n}\n.statusPill .sDot{\n  width:7px;\n  height:7px;\n  border-radius:50%;\n}\n.statusPill.crit{\n  background:rgba(248,81,73,.1);\n  border-color:rgba(248,81,73,.32);\n  color:#f87171;\n}\n.statusPill.crit .sDot{background:#f85149;box-shadow:0 0 8px #f85149}\n.statusPill.warn{\n  background:rgba(245,158,11,.1);\n  border-color:rgba(245,158,11,.32);\n  color:#fbbf24;\n}\n.statusPill.warn .sDot{background:#f59e0b;box-shadow:0 0 8px #f59e0b}\n.statusPill.ok{\n  background:rgba(34,197,94,.1);\n  border-color:rgba(34,197,94,.32);\n  color:#4ade80;\n}\n.statusPill.ok .sDot{background:#22c55e;box-shadow:0 0 8px #22c55e}\n\n/* Semi-Circle Gauge */\n.arcWrap{\n  position:relative;\n  width:270px;\n  height:148px;\n  margin:8px auto 6px;\n  display:flex;\n  align-items:flex-end;\n  justify-content:center;\n}\n.arcSvg{\n  width:270px;\n  height:148px;\n  overflow:visible;\n  display:block;\n}\n.arcTrack{\n  fill:none;\n  stroke:#1c1d22;\n  stroke-width:16;\n  stroke-linecap:round;\n}\n.arcFill{\n  fill:none;\n  stroke-width:16;\n  stroke-linecap:round;\n  stroke-dasharray:326.73;\n  stroke-dashoffset:326.73;\n  transition:stroke-dashoffset .85s cubic-bezier(.22,1,.36,1), stroke .3s ease;\n}\n.arcFill.crit{stroke:#f85a54;filter:drop-shadow(0 0 10px rgba(248,90,84,.35))}\n.arcFill.warn{stroke:#f59e0b;filter:drop-shadow(0 0 10px rgba(245,158,11,.35))}\n.arcFill.ok{stroke:#22c55e;filter:drop-shadow(0 0 10px rgba(34,197,94,.35))}\n.arcTick{\n  stroke:rgba(255,255,255,.35);\n  stroke-width:1.6;\n}\n.arcTipDot{\n  fill:#ffffff;\n  transition:cx .85s cubic-bezier(.22,1,.36,1), cy .85s cubic-bezier(.22,1,.36,1);\n}\n.arcCenter{\n  position:absolute;\n  left:0;\n  right:0;\n  bottom:6px;\n  text-align:center;\n  pointer-events:none;\n}\n.arcPctRow{\n  display:inline-flex;\n  align-items:baseline;\n  justify-content:center;\n  line-height:1;\n}\n.arcPctNum{\n  font-size:52px;\n  font-weight:300;\n  color:#f4f4f5;\n  letter-spacing:-1.5px;\n  font-variant-numeric:tabular-nums;\n}\n.arcPctSym{\n  font-size:19px;\n  font-weight:500;\n  color:#71717a;\n  margin-left:3px;\n}\n.arcSub{\n  margin-top:5px;\n  font-size:12px;\n  font-weight:500;\n  color:#8e929b;\n}\n\n/* Segmented Linear Bar + 75 / 90 Thresholds */\n.segWrap{\n  margin-top:10px;\n}\n.segBar{\n  position:relative;\n  height:15px;\n  border-radius:999px;\n  background:#1c1d22;\n  overflow:hidden;\n  display:flex;\n}\n.segPrimary{\n  height:100%;\n  transition:width .85s cubic-bezier(.22,1,.36,1);\n}\n.segPrimary.crit{background:#f85a54}\n.segPrimary.warn{background:#f59e0b}\n.segPrimary.ok{background:#22c55e}\n.segSecondary{\n  height:100%;\n  background:#374973;\n  transition:width .85s cubic-bezier(.22,1,.36,1);\n}\n.segMark{\n  position:absolute;\n  top:0;\n  bottom:0;\n  width:2px;\n  background:#09090b;\n  z-index:2;\n}\n.segMark.m75{left:75%}\n.segMark.m90{left:90%}\n.segScale{\n  position:relative;\n  height:14px;\n  margin-top:4px;\n  font-size:9.5px;\n  font-weight:600;\n  color:#52525b;\n}\n.segScale span{\n  position:absolute;\n  transform:translateX(-50%);\n}\n.segScale .s75{left:75%}\n.segScale .s90{left:90%}\n\n/* Legend Row */\n.legendRow{\n  display:flex;\n  align-items:center;\n  gap:14px;\n  margin-top:6px;\n  font-size:11px;\n  color:#8e929b;\n  flex-wrap:wrap;\n}\n.legItem{\n  display:inline-flex;\n  align-items:center;\n  gap:5px;\n}\n.legSq{\n  width:8px;\n  height:8px;\n  border-radius:2.5px;\n}\n.legSq.crit{background:#f85a54}\n.legSq.warn{background:#f59e0b}\n.legSq.ok{background:#22c55e}\n.legSq.sec{background:#374973}\n.legSq.free{background:#27272a}\n.legItem b{\n  color:#f4f4f5;\n  font-weight:700;\n}\n\n/* 3 Stat Boxes */\n.statGrid{\n  display:grid;\n  grid-template-columns:1fr 1fr 1fr;\n  gap:8px;\n  margin-top:12px;\n}\n.statBox{\n  border-radius:15px;\n  background:#0f0f13;\n  border:1px solid rgba(255,255,255,.07);\n  padding:11px 11px 10px;\n  min-width:0;\n}\n.statBox i{\n  display:block;\n  font-style:normal;\n  font-size:10.5px;\n  font-weight:500;\n  color:#71717a;\n  margin-bottom:5px;\n}\n.statVal{\n  display:flex;\n  align-items:baseline;\n  gap:3px;\n  white-space:nowrap;\n}\n.statVal b{\n  font-size:17.5px;\n  font-weight:800;\n  color:#f4f4f5;\n  font-variant-numeric:tabular-nums;\n}\n.statVal span{\n  font-size:11px;\n  font-weight:600;\n  color:#71717a;\n}\n\n/* Trend Sparkline Section */\n.trendWrap{\n  margin-top:13px;\n}\n.trendHdr{\n  display:flex;\n  align-items:center;\n  justify-content:space-between;\n  font-size:11px;\n  margin-bottom:6px;\n}\n.trendHdr span{\n  color:#71717a;\n  font-weight:500;\n}\n.trendHdr b{\n  color:#a1a1aa;\n  font-weight:700;\n  font-variant-numeric:tabular-nums;\n}\n.trendChart{\n  position:relative;\n  height:52px;\n  border-radius:10px;\n  background:#0f0f13;\n  border:1px solid rgba(255,255,255,.05);\n  overflow:hidden;\n}\n.trendSvg{\n  width:100%;\n  height:100%;\n  display:block;\n  overflow:visible;\n}\n\n/* Bottom Meta Strip */\n.metaRow{\n  display:flex;\n  align-items:center;\n  justify-content:space-between;\n  gap:6px;\n  margin-top:10px;\n  font-size:10.5px;\n  color:#71717a;\n  white-space:nowrap;\n  overflow:hidden;\n}\n.metaRow span b{\n  color:#e4e4e7;\n  font-weight:700;\n}\n\n/* Swipe Hint + Bottom Segmented Tabs */\n.swipeHint{\n  text-align:center;\n  margin-top:14px;\n  font-size:10.5px;\n  font-weight:500;\n  color:#52525b;\n}\n.tabBar{\n  margin-top:10px;\n  padding:4px;\n  border-radius:16px;\n  background:#121216;\n  border:1px solid rgba(255,255,255,.06);\n  display:grid;\n  grid-template-columns:1fr 1fr 1fr;\n  gap:4px;\n}\n.tabBtn{\n  height:36px;\n  border-radius:12px;\n  border:none;\n  background:transparent;\n  color:#a1a1aa;\n  font-size:12.5px;\n  font-weight:700;\n  display:flex;\n  align-items:center;\n  justify-content:center;\n  gap:6px;\n  cursor:pointer;\n  transition:background .2s ease, color .2s ease, transform .12s ease;\n}\n.tabBtn:active{transform:scale(.96)}\n.tabBtn.active{\n  background:#f4f4f6;\n  color:#09090b;\n  box-shadow:0 2px 10px rgba(0,0,0,.4);\n}\n.tDot{\n  width:7px;\n  height:7px;\n  border-radius:50%;\n}\n.tDot.crit{background:#f85149}\n.tDot.warn{background:#f59e0b}\n.tDot.ok{background:#22c55e}\n</style>\n\n<div class="card">\n  \x3c!-- Header --\x3e\n  <div class="hdr">\n    <div class="hdrLeft">\n      <div class="botTitle">${o(n.botName)}</div>\n      <div class="subSnap"><span class="subDot"></span>Snapshot, Panel</div>\n    </div>\n    <div class="hdrRight">\n      <div class="hMetric">\n        <i>Ping</i>\n        <b><span class="pingDot"></span><span id="pingVal">${o(n.speed)} ms</span></b>\n      </div>\n      <div class="hMetric">\n        <i>Runtime</i>\n        <b id="runtimeVal">${o(function(n){n=Math.max(0,Math.floor(Number(n)||0));const e=Math.floor(n/86400),a=Math.floor(n%86400/3600),t=Math.floor(n%3600/60),s=n%60,i=String(t).padStart(2,"0"),r=String(s).padStart(2,"0");return e>0?e+"h "+a+"j "+i+"m "+r+"d":a+"j "+i+"m "+r+"d"}(n.botUpSec))}</b>\n      </div>\n    </div>\n  </div>\n\n  \x3c!-- Swipeable Pages --\x3e\n  <div class="viewport" id="viewport">\n    <div class="pagesTrack" id="pagesTrack">\n\n      \x3c!-- PAGE 0: RAM --\x3e\n      <div class="page" data-page="0">\n        <div class="pTop">\n          <div>\n            <div class="pTitle">RAM</div>\n            <div class="pSub">Memori server</div>\n          </div>\n          <div class="statusPill ${t.cls}" id="pill-ram">\n            <span class="sDot"></span>\n            <span id="pillTxt-ram">${t.label}</span>\n          </div>\n        </div>\n\n        <div class="arcWrap">\n          <svg class="arcSvg" viewBox="0 0 320 156">\n            <path class="arcTrack" d="M 56 132 A 104 104 0 0 1 264 132" />\n            <path class="arcFill ${t.cls}" id="arc-ram" d="M 56 132 A 104 104 0 0 1 264 132" />\n            \x3c!-- 75% tick (45 deg) --\x3e\n            <line class="arcTick" x1="227.9" y1="64.1" x2="239.2" y2="52.8" />\n            \x3c!-- 90% tick (18 deg) --\x3e\n            <line class="arcTick" x1="251.3" y1="102.3" x2="266.5" y2="97.4" />\n            <circle class="arcTipDot" id="dot-ram" cx="56" cy="132" r="4.5" />\n          </svg>\n          <div class="arcCenter">\n            <div class="arcPctRow">\n              <span class="arcPctNum" id="pct-ram">${Math.round(n.ram.percent)}</span>\n              <span class="arcPctSym">%</span>\n            </div>\n            <div class="arcSub">${o(n.ram.used.full)} dari ${o(n.ram.total.full)}</div>\n          </div>\n        </div>\n\n        <div class="segWrap">\n          <div class="segBar">\n            <div class="segPrimary ${t.cls}" id="barP-ram" style="width:${n.ram.percent}%"></div>\n            <div class="segSecondary" id="barS-ram" style="width:${n.ram.cachePercent}%"></div>\n            <div class="segMark m75"></div>\n            <div class="segMark m90"></div>\n          </div>\n          <div class="segScale">\n            <span class="s75">75</span>\n            <span class="s90">90</span>\n          </div>\n        </div>\n\n        <div class="legendRow">\n          <span class="legItem"><span class="legSq ${t.cls}" id="legSq-ram"></span>Pakai <b>${o(n.ram.used.full)}</b></span>\n          <span class="legItem"><span class="legSq sec"></span>Cache <b>${o(n.ram.cache.full)}</b></span>\n          <span class="legItem"><span class="legSq free"></span>Bebas <b>${o(n.ram.free.full)}</b></span>\n        </div>\n\n        <div class="statGrid">\n          <div class="statBox">\n            <i>Terpakai</i>\n            <div class="statVal"><b>${o(n.ram.used.num)}</b><span>${o(n.ram.used.unit)}</span></div>\n          </div>\n          <div class="statBox">\n            <i>Bebas</i>\n            <div class="statVal"><b>${o(n.ram.free.num)}</b><span>${o(n.ram.free.unit)}</span></div>\n          </div>\n          <div class="statBox">\n            <i>Total</i>\n            <div class="statVal"><b>${o(n.ram.total.num)}</b><span>${o(n.ram.total.unit)}</span></div>\n          </div>\n        </div>\n\n        <div class="trendWrap">\n          <div class="trendHdr">\n            <span>Tren memori</span>\n            <b id="peak-ram">puncak ${Math.round(n.ram.percent)}%</b>\n          </div>\n          <div class="trendChart">\n            <svg class="trendSvg" viewBox="0 0 340 52" preserveAspectRatio="none">\n              <line x1="0" y1="13" x2="340" y2="13" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="26" x2="340" y2="26" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="39" x2="340" y2="39" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <path id="tArea-ram" d="" fill="rgba(248,90,84,.16)" />\n              <path id="tLine-ram" d="" fill="none" stroke="#f85a54" stroke-width="2" />\n              <circle id="tDot-ram" cx="336" cy="26" r="3.5" fill="#f85a54" />\n            </svg>\n          </div>\n        </div>\n\n        <div class="metaRow">\n          <span>Swap <b>${o(n.ram.swapTxt)}</b></span>\n          <span>Heap bot <b>${o(n.ram.heapTxt)}</b></span>\n          <span>RSS bot <b>${o(n.ram.rssTxt)}</b></span>\n        </div>\n      </div>\n\n      \x3c!-- PAGE 1: DISK --\x3e\n      <div class="page" data-page="1">\n        <div class="pTop">\n          <div>\n            <div class="pTitle">Disk</div>\n            <div class="pSub">Penyimpanan server</div>\n          </div>\n          <div class="statusPill ${s.cls}" id="pill-disk">\n            <span class="sDot"></span>\n            <span id="pillTxt-disk">${s.label}</span>\n          </div>\n        </div>\n\n        <div class="arcWrap">\n          <svg class="arcSvg" viewBox="0 0 320 156">\n            <path class="arcTrack" d="M 56 132 A 104 104 0 0 1 264 132" />\n            <path class="arcFill ${s.cls}" id="arc-disk" d="M 56 132 A 104 104 0 0 1 264 132" />\n            <line class="arcTick" x1="227.9" y1="64.1" x2="239.2" y2="52.8" />\n            <line class="arcTick" x1="251.3" y1="102.3" x2="266.5" y2="97.4" />\n            <circle class="arcTipDot" id="dot-disk" cx="56" cy="132" r="4.5" />\n          </svg>\n          <div class="arcCenter">\n            <div class="arcPctRow">\n              <span class="arcPctNum" id="pct-disk">${Math.round(n.disk.percent)}</span>\n              <span class="arcPctSym">%</span>\n            </div>\n            <div class="arcSub">${o(n.disk.used.full)} dari ${o(n.disk.total.full)}</div>\n          </div>\n        </div>\n\n        <div class="segWrap">\n          <div class="segBar">\n            <div class="segPrimary ${s.cls}" id="barP-disk" style="width:${n.disk.percent}%"></div>\n            <div class="segSecondary" id="barS-disk" style="width:${n.disk.reservedPercent}%"></div>\n            <div class="segMark m75"></div>\n            <div class="segMark m90"></div>\n          </div>\n          <div class="segScale">\n            <span class="s75">75</span>\n            <span class="s90">90</span>\n          </div>\n        </div>\n\n        <div class="legendRow">\n          <span class="legItem"><span class="legSq ${s.cls}" id="legSq-disk"></span>Pakai <b>${o(n.disk.used.full)}</b></span>\n          <span class="legItem"><span class="legSq sec"></span>Sistem <b>${o(n.disk.reserved.full)}</b></span>\n          <span class="legItem"><span class="legSq free"></span>Bebas <b>${o(n.disk.free.full)}</b></span>\n        </div>\n\n        <div class="statGrid">\n          <div class="statBox">\n            <i>Terpakai</i>\n            <div class="statVal"><b>${o(n.disk.used.num)}</b><span>${o(n.disk.used.unit)}</span></div>\n          </div>\n          <div class="statBox">\n            <i>Bebas</i>\n            <div class="statVal"><b>${o(n.disk.free.num)}</b><span>${o(n.disk.free.unit)}</span></div>\n          </div>\n          <div class="statBox">\n            <i>Total</i>\n            <div class="statVal"><b>${o(n.disk.total.num)}</b><span>${o(n.disk.total.unit)}</span></div>\n          </div>\n        </div>\n\n        <div class="trendWrap">\n          <div class="trendHdr">\n            <span>Tren penyimpanan</span>\n            <b id="peak-disk">puncak ${Math.round(n.disk.percent)}%</b>\n          </div>\n          <div class="trendChart">\n            <svg class="trendSvg" viewBox="0 0 340 52" preserveAspectRatio="none">\n              <line x1="0" y1="13" x2="340" y2="13" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="26" x2="340" y2="26" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="39" x2="340" y2="39" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <path id="tArea-disk" d="" fill="rgba(34,197,94,.16)" />\n              <path id="tLine-disk" d="" fill="none" stroke="#22c55e" stroke-width="2" />\n              <circle id="tDot-disk" cx="336" cy="26" r="3.5" fill="#22c55e" />\n            </svg>\n          </div>\n        </div>\n\n        <div class="metaRow">\n          <span>Mount <b>/</b></span>\n          <span>OS <b>${o(n.osType)}</b></span>\n          <span>Host <b>${o(n.hostname)}</b></span>\n        </div>\n      </div>\n\n      \x3c!-- PAGE 2: CPU --\x3e\n      <div class="page" data-page="2">\n        <div class="pTop">\n          <div>\n            <div class="pTitle">CPU</div>\n            <div class="pSub">${o(n.cpu.model)}</div>\n          </div>\n          <div class="statusPill ${i.cls}" id="pill-cpu">\n            <span class="sDot"></span>\n            <span id="pillTxt-cpu">${i.label}</span>\n          </div>\n        </div>\n\n        <div class="arcWrap">\n          <svg class="arcSvg" viewBox="0 0 320 156">\n            <path class="arcTrack" d="M 56 132 A 104 104 0 0 1 264 132" />\n            <path class="arcFill ${i.cls}" id="arc-cpu" d="M 56 132 A 104 104 0 0 1 264 132" />\n            <line class="arcTick" x1="227.9" y1="64.1" x2="239.2" y2="52.8" />\n            <line class="arcTick" x1="251.3" y1="102.3" x2="266.5" y2="97.4" />\n            <circle class="arcTipDot" id="dot-cpu" cx="56" cy="132" r="4.5" />\n          </svg>\n          <div class="arcCenter">\n            <div class="arcPctRow">\n              <span class="arcPctNum" id="pct-cpu">${Math.round(n.cpu.percent)}</span>\n              <span class="arcPctSym">%</span>\n            </div>\n            <div class="arcSub">Load ${o(n.cpu.load1)} dari ${o(n.cpu.cores)} Core</div>\n          </div>\n        </div>\n\n        <div class="segWrap">\n          <div class="segBar">\n            <div class="segPrimary ${i.cls}" id="barP-cpu" style="width:${n.cpu.percent}%"></div>\n            <div class="segSecondary" id="barS-cpu" style="width:${n.cpu.sysPercent}%"></div>\n            <div class="segMark m75"></div>\n            <div class="segMark m90"></div>\n          </div>\n          <div class="segScale">\n            <span class="s75">75</span>\n            <span class="s90">90</span>\n          </div>\n        </div>\n\n        <div class="legendRow">\n          <span class="legItem"><span class="legSq ${i.cls}" id="legSq-cpu"></span>Pakai <b id="legCpuUsed">${n.cpu.percent}%</b></span>\n          <span class="legItem"><span class="legSq sec"></span>Load 5m <b>${o(n.cpu.load5)}</b></span>\n          <span class="legItem"><span class="legSq free"></span>Idle <b id="legCpuIdle">${n.cpu.idlePct}%</b></span>\n        </div>\n\n        <div class="statGrid">\n          <div class="statBox">\n            <i>Beban</i>\n            <div class="statVal"><b id="boxCpuPct">${n.cpu.percent}</b><span>%</span></div>\n          </div>\n          <div class="statBox">\n            <i>Total Core</i>\n            <div class="statVal"><b>${o(n.cpu.cores)}</b><span>vCPU</span></div>\n          </div>\n          <div class="statBox">\n            <i>Load Avg</i>\n            <div class="statVal"><b>${o(n.cpu.load1)}</b><span>1m</span></div>\n          </div>\n        </div>\n\n        <div class="trendWrap">\n          <div class="trendHdr">\n            <span>Tren prosesor</span>\n            <b id="peak-cpu">puncak ${Math.round(n.cpu.percent)}%</b>\n          </div>\n          <div class="trendChart">\n            <svg class="trendSvg" viewBox="0 0 340 52" preserveAspectRatio="none">\n              <line x1="0" y1="13" x2="340" y2="13" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="26" x2="340" y2="26" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <line x1="0" y1="39" x2="340" y2="39" stroke="rgba(255,255,255,.04)" stroke-width="1"/>\n              <path id="tArea-cpu" d="" fill="rgba(34,197,94,.16)" />\n              <path id="tLine-cpu" d="" fill="none" stroke="#22c55e" stroke-width="2" />\n              <circle id="tDot-cpu" cx="336" cy="26" r="3.5" fill="#22c55e" />\n            </svg>\n          </div>\n        </div>\n\n        <div class="metaRow">\n          <span>Engine <b>${o(n.runtimeName)}</b></span>\n          <span>Arch <b>${o(n.arch)}</b></span>\n          <span>Load 15m <b>${o(n.cpu.load15)}</b></span>\n        </div>\n      </div>\n\n    </div>\n  </div>\n\n  <div class="swipeHint">Geser untuk pindah halaman</div>\n\n  \x3c!-- Segmented Tab Bar --\x3e\n  <div class="tabBar">\n    <button class="tabBtn active" data-tab="0" id="tabBtn-0">\n      <span class="tDot ${t.cls}" id="tabDot-ram"></span>RAM\n    </button>\n    <button class="tabBtn" data-tab="1" id="tabBtn-1">\n      <span class="tDot ${s.cls}" id="tabDot-disk"></span>Disk\n    </button>\n    <button class="tabBtn" data-tab="2" id="tabBtn-2">\n      <span class="tDot ${i.cls}" id="tabDot-cpu"></span>CPU\n    </button>\n  </div>\n</div>\n\n<script>\n(function(){\n  var D = ${e};\n  var ARC_LEN = 326.73;\n  var CX = 160, CY = 132, R = 104;\n  var curTab = 0;\n\n  function $(id) { return document.getElementById(id); }\n  function clamp(v, lo, hi) {\n    v = +v;\n    if (!isFinite(v)) v = lo;\n    return Math.max(lo, Math.min(hi, v));\n  }\n\n  function statusInfo(pct) {\n    if (pct >= 90) return { cls: 'crit', label: 'Kritis', stroke: '#f85a54', fill: 'rgba(248,90,84,.16)' };\n    if (pct >= 75) return { cls: 'warn', label: 'Waspada', stroke: '#f59e0b', fill: 'rgba(245,158,11,.16)' };\n    return { cls: 'ok', label: 'Normal', stroke: '#22c55e', fill: 'rgba(34,197,94,.16)' };\n  }\n\n  function setTab(idx) {\n    curTab = clamp(idx, 0, 2);\n    var track = $('pagesTrack');\n    if (track) {\n      track.style.transform = 'translateX(-' + (curTab * 33.333333) + '%)';\n    }\n    for (var i = 0; i < 3; i++) {\n      var b = $('tabBtn-' + i);\n      if (b) b.classList.toggle('active', i === curTab);\n    }\n  }\n\n  for (var t = 0; t < 3; t++) {\n    (function(idx){\n      var btn = $('tabBtn-' + idx);\n      if (btn) btn.addEventListener('click', function(){ setTab(idx); });\n    })(t);\n  }\n\n  /* Touch / Pointer Swipe Support */\n  var vp = $('viewport');\n  var startX = 0, startY = 0, tracking = false;\n  if (vp) {\n    vp.addEventListener('pointerdown', function(e) {\n      startX = e.clientX;\n      startY = e.clientY;\n      tracking = true;\n    });\n    vp.addEventListener('pointerup', function(e) {\n      if (!tracking) return;\n      tracking = false;\n      var dx = e.clientX - startX;\n      var dy = e.clientY - startY;\n      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {\n        if (dx < 0 && curTab < 2) setTab(curTab + 1);\n        else if (dx > 0 && curTab > 0) setTab(curTab - 1);\n      }\n    });\n    vp.addEventListener('pointercancel', function() { tracking = false; });\n  }\n\n  /* Trend Histories */\n  var hist = {\n    ram: [],\n    disk: [],\n    cpu: []\n  };\n  var peaks = {\n    ram: Math.round(D.ram),\n    disk: Math.round(D.disk),\n    cpu: Math.round(D.cpu)\n  };\n  for (var k = 0; k < 20; k++) {\n    hist.ram.push(clamp(D.ram + (Math.random() - 0.5) * 1.2, 1, 100));\n    hist.disk.push(clamp(D.disk + (Math.random() - 0.5) * 0.3, 1, 100));\n    hist.cpu.push(clamp(D.cpu + (Math.random() - 0.5) * 4.0, 1, 100));\n  }\n\n  function renderGauge(key, pct) {\n    pct = clamp(pct, 0, 100);\n    var st = statusInfo(pct);\n    var arc = $('arc-' + key);\n    var dot = $('dot-' + key);\n    var pctEl = $('pct-' + key);\n    var barP = $('barP-' + key);\n    var pill = $('pill-' + key);\n    var pillTxt = $('pillTxt-' + key);\n    var legSq = $('legSq-' + key);\n    var tabDot = $('tabDot-' + key);\n\n    if (arc) {\n      arc.style.strokeDashoffset = String(ARC_LEN * (1 - pct / 100));\n      arc.setAttribute('class', 'arcFill ' + st.cls);\n    }\n    if (dot) {\n      var theta = Math.PI * (1 - pct / 100);\n      var dx = CX + R * Math.cos(theta);\n      var dy = CY - R * Math.sin(theta);\n      dot.setAttribute('cx', dx.toFixed(1));\n      dot.setAttribute('cy', dy.toFixed(1));\n    }\n    if (pctEl) pctEl.textContent = String(Math.round(pct));\n    if (barP) {\n      barP.style.width = pct.toFixed(1) + '%';\n      barP.className = 'segPrimary ' + st.cls;\n    }\n    if (pill) pill.className = 'statusPill ' + st.cls;\n    if (pillTxt) pillTxt.textContent = st.label;\n    if (legSq) legSq.className = 'legSq ' + st.cls;\n    if (tabDot) tabDot.className = 'tDot ' + st.cls;\n  }\n\n  function renderTrend(key, arr) {\n    var area = $('tArea-' + key);\n    var line = $('tLine-' + key);\n    var dot = $('tDot-' + key);\n    var peakEl = $('peak-' + key);\n    if (!area || !line || !arr.length) return;\n\n    var latest = arr[arr.length - 1];\n    if (Math.round(latest) > peaks[key]) peaks[key] = Math.round(latest);\n    if (peakEl) peakEl.textContent = 'puncak ' + peaks[key] + '%';\n\n    var st = statusInfo(latest);\n    var W = 336, H = 52;\n    var pts = [];\n    for (var i = 0; i < arr.length; i++) {\n      var px = (i / (arr.length - 1)) * W;\n      var py = H - 6 - (clamp(arr[i], 0, 100) / 100) * (H - 14);\n      pts.push([px, py]);\n    }\n    var dLine = 'M ' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);\n    for (var j = 1; j < pts.length; j++) {\n      dLine += ' L ' + pts[j][0].toFixed(1) + ' ' + pts[j][1].toFixed(1);\n    }\n    var dArea = dLine + ' L ' + W + ' ' + H + ' L 0 ' + H + ' Z';\n    line.setAttribute('d', dLine);\n    line.setAttribute('stroke', st.stroke);\n    area.setAttribute('d', dArea);\n    area.setAttribute('fill', st.fill);\n    if (dot) {\n      var last = pts[pts.length - 1];\n      dot.setAttribute('cx', last[0].toFixed(1));\n      dot.setAttribute('cy', last[1].toFixed(1));\n      dot.setAttribute('fill', st.stroke);\n    }\n  }\n\n  function fmtRuntime(sec) {\n    sec = Math.max(0, Math.floor(sec || 0));\n    var d = Math.floor(sec / 86400);\n    var h = Math.floor((sec % 86400) / 3600);\n    var m = Math.floor((sec % 3600) / 60);\n    var s = sec % 60;\n    var mm = String(m).padStart(2, '0');\n    var ss = String(s).padStart(2, '0');\n    if (d > 0) return d + 'h ' + h + 'j ' + mm + 'm ' + ss + 'd';\n    return h + 'j ' + mm + 'm ' + ss + 'd';\n  }\n\n  function tickClock() {\n    var elapsed = Math.floor((Date.now() - D.at) / 1000);\n    var rt = $('runtimeVal');\n    if (rt) rt.textContent = fmtRuntime(D.botUpSec + elapsed);\n  }\n\n  function updateLiveMetrics() {\n    var r = clamp(D.ram + (Math.random() - 0.48) * 0.7, 1, 99.8);\n    var d = clamp(D.disk + (Math.random() - 0.5) * 0.15, 0.5, 99.8);\n    var c = clamp(D.cpu + (Math.random() - 0.48) * 3.2, 0.5, 99.8);\n\n    hist.ram.shift(); hist.ram.push(r);\n    hist.disk.shift(); hist.disk.push(d);\n    hist.cpu.shift(); hist.cpu.push(c);\n\n    renderGauge('ram', r);\n    renderGauge('disk', d);\n    renderGauge('cpu', c);\n\n    renderTrend('ram', hist.ram);\n    renderTrend('disk', hist.disk);\n    renderTrend('cpu', hist.cpu);\n\n    var cUsed = $('legCpuUsed'), cIdle = $('legCpuIdle'), bCpu = $('boxCpuPct');\n    if (cUsed) cUsed.textContent = c.toFixed(1) + '%';\n    if (cIdle) cIdle.textContent = Math.max(0, 100 - c).toFixed(1) + '%';\n    if (bCpu) bCpu.textContent = c.toFixed(1);\n  }\n\n  renderGauge('ram', D.ram);\n  renderGauge('disk', D.disk);\n  renderGauge('cpu', D.cpu);\n  renderTrend('ram', hist.ram);\n  renderTrend('disk', hist.disk);\n  renderTrend('cpu', hist.cpu);\n  tickClock();\n\n  setInterval(tickClock, 1000);\n  setInterval(updateLiveMetrics, 2000);\n})();\n<\/script>`
				}(r),
				d = new(await async function() {
					if (p) return p;
					! function() {
						try {
							const n = process.cwd(),
								t = [a.join(n, "lib/ui/MessageBuilder.js"), a.join(n, "lib/MessageBuilder.js")];
							for (let s = 0; s < t.length; s++) {
								const i = t[s];
								if (e.existsSync(i)) {
									let t = e.readFileSync(i, "utf8");
									if (t.includes("@rexxhayanasi/elaina-baileys") && !e.existsSync(a.join(n, "node_modules/@rexxhayanasi/elaina-baileys"))) {
										const n = u();
										n && (t = t.replace(/@rexxhayanasi\/elaina-baileys/g, n), e.writeFileSync(i, t, "utf8"))
									}
								}
							}
						} catch (n) {}
					}();
					const n = [i(a.join(process.cwd(), "lib/ui/MessageBuilder.js")).href, "../../lib/ui/MessageBuilder.js", "../lib/ui/MessageBuilder.js", "./lib/ui/MessageBuilder.js", "../ui/MessageBuilder.js", "./MessageBuilder.js"];
					for (let e = 0; e < n.length; e++) try {
						const a = await (import(n[e] + "?mb=" + Date.now())),
							t = a.AIRich || a.default && a.default.AIRich || a.default;
						if ("function" == typeof t) return p = t, t
					} catch (n) {}
					return g
				}())(t);
			d.addSection({
				view_model: {
					primitive: {
						__typename: "GenAIaeacdsnwHtmlPrimitive",
						payload: c,
						trusted_sources: ["nixel.dev"]
					},
					__typename: "GenAISingleLayoutViewModel"
				}
			}), await d.send(n.chat, {
				quoted: n,
				forwardWrapper: !1,
				bypassDownload: !0
			}), await b(() => t.sendReact(n.chat, "✅", n.key))
		} catch (e) {
			console.error("[PING LIVE]", e), await b(() => t.sendReact(n.chat, "❌", n.key));
			try {
				const e = l(t);
				e.speed = Math.max(1, Date.now() - s), await b(() => n.reply(`📡 *SERVER LIVE*\n\n⚡ Ping : ${e.speed} ms\n🧠 CPU : ${e.cpu.percent}% · ${e.cpu.cores} core\n💾 RAM : ${e.ram.percent}% (${e.ram.used.full}/${e.ram.total.full})\n🗄 Disk : ${e.disk.percent}% (${e.disk.used.full}/${e.disk.total.full})`))
			} catch (n) {}
		}
	}
};
