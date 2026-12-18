// plugins/tools/ascii.js
/*
 * Nama Plugins: ascii (ide dari Leenz) 
 * Creator: JoooTzyh
 * Type: Plugins ESM
 * Modified for Lulli Bot
 * no hapus sumber
 * Channel: https://whatsapp.com/channel/0029VbCMK1N35fLocOdiz00T
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { pathToFileURL } from "url";
import sharp from "sharp";
import { downloadContentFromMessage } from "@whiskeysockets/baileys";

const BOT_BRAND = "Lulli Bot";

// Menghindari karakter kutip (' " `) dan slash (/ \) agar tidak memicu syntax highlight string/komentar saat ditempel di MT Manager (.js)
const CHAR_SETS = {
  detailed: "$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft|()1{}[]?-_+~<>!lI;:,^. ",
  blocks: "█▓▒░ ",
  minimal: "@%#*+=-:. ",
};

const ASPECT_PRESETS = {
  "1:1": 1 / 1,
  "16:9": 16 / 9,
  "9:16": 9 / 16,
  "4:5": 4 / 5,
  "5:4": 5 / 4,
  "4:3": 4 / 3,
  "3:4": 3 / 4,
  "3:2": 3 / 2,
  "2:3": 2 / 3,
  "21:9": 21 / 9,
};

let cachedRichClass = null;

function findBaileysModule() {
  try {
    const cwd = process.cwd();
    const known = [
      "@whiskeysockets/baileys",
      "baileys",
      "@itsliaaa/baileys",
      "@adiwajshing/baileys",
      "@yudzxml/baileys",
      "@kelvdra/baileys",
      "baileysx",
      "ourin-baileys",
      "@japofc/baileys",
    ];
    for (const modName of known) {
      if (fs.existsSync(path.join(cwd, "node_modules", modName))) return modName;
    }
    const pkgPath = path.join(cwd, "package.json");
    if (fs.existsSync(pkgPath)) {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
      const deps = Object.assign({}, pkg.dependencies, pkg.devDependencies);
      for (const depName of Object.keys(deps)) {
        if (depName.toLowerCase().includes("baileys") && fs.existsSync(path.join(cwd, "node_modules", depName))) {
          return depName;
        }
      }
    }
  } catch {}
  return null;
}

class FallbackRichBuilder {
  constructor(sock) {
    this.sock = sock;
    this._sections = [];
    this._submessages = [];
    this._contextInfo = {};
    this._responseId = crypto.randomUUID();
    this._botResponseId = crypto.randomUUID();
  }

  setContextInfo(ctx) {
    this._contextInfo = ctx || {};
    return this;
  }

  addSection(sec) {
    const normalized = sec && sec.__typename
      ? sec
      : Object.assign({ __typename: "GenAIUnifiedResponseSection" }, sec);
    this._sections.push(normalized);
    return this;
  }

  addText(txt) {
    this._sections.push({
      __typename: "GenAIUnifiedResponseSection",
      view_model: {
        primitive: {
          text: String(txt),
          __typename: "GenAIMarkdownTextUXPrimitive",
        },
        __typename: "GenAISingleLayoutViewModel",
      },
    });
    this._submessages.push({ messageType: 2, messageText: String(txt) });
    return this;
  }

  async send(jid, opts = {}) {
    const q = opts.quoted;
    const quotedCtx = q && q.key
      ? {
          stanzaId: q.key.id,
          participant: q.key.participant || q.participant || q.key.remoteJid,
          quotedType: 0,
          quotedMessage: q.message || {},
        }
      : {};

    const payloadJson = JSON.stringify({
      response_id: this._responseId,
      sections: this._sections,
    }).replace(/[\u007f-\uffff]/g, (ch) => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));

    const msgId = "3EB0" + crypto.randomBytes(14).toString("hex").toUpperCase();
    const richMsg = {
      messageContextInfo: {
        deviceListMetadata: {},
        deviceListMetadataVersion: 2,
        botMetadata: {
          messageDisclaimerText: "",
          botResponseId: this._botResponseId,
          verificationMetadata: {
            proofs: [
              {
                version: 1,
                useCase: 1,
                signature:
                  "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LVZlcmlmaWNhdGlvblNpZ25hdHVyZS5NZXRhZGF0YeN55YRyad2+ZA==",
                certificateChain: [
                  "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGEOvtJr968bbpKdZreOTwkk9aPN++XPE60RfuzNLkXXc7LE8BOkJOWRpo2oNXaRJ3uCNJ43HY3A+oetnvHSfcxWqmvvTSrBOI5V1NOD6RMsZ/st1XVPUx83AGps1l5jYBOYzqMNy6un2tToJ2Bt9bXRo29tWLZTu8m7TNY/hISwVpVc5tjSet5U7btPN+dMIx2UvykB1jcbWGsdklheeuz8RXSStNXzeaGvsf1lpZ/ugLE4b2BdmlRNKrY6zLE4qFtRYQoS7axOyQX+4QUyN2m9bfm7urQmn+QRSXJwMO7X5kAJJLbkVGJFt9Pm9VXPwQVrK2aaqiXlpusj+7DfDw00OULmYMmZDTqXM0nUVLxj13z0LhMQoQhhNG8utdUn4uKOFceliTZ/xiP+A54GnX9620641bqw3ctfh9NNXPsTEK8hAUD7FDqUhVntHmoEYYEHq8X1tHHZYP49/f2iezTiE8AUaoZo42/jIWQIKohOGNUib2hEqMkW8NsR8vPihvNuqPc0zKZcl6359YFQdjiiW8kCRD/rsDOr9v1eYLFZKYloFyzFqEgj+jcG/V47elOjShJ5CCPwatXwP6HIloVwtgygFsnOFmCg6Ojoivfoz8Nw1qxFwg5OU2cq/1WbWNELKnaFg4eUWCAIJ/3ZIJsEPkgemZxGhE+hdiNn9dkQYBJs1kx2BxdIkJmQ9vJSKkrMz6lTxZM3IJ9mhmKS6zYdU1ppeAao0/ayte997DQParb/AHLN79g0iW1ad0z8ir5jAl0q3a+UZPTSa4YiSqC2PZ/gfxG5wvL2mKmeKowG0RXjmEp5iNxrni+T/HRLZOoH7y0DQ24nMCPg",
                  "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC43LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGHsL0Ccm0ELINFZ2IaBhKaeWnVuh0o6nZLCioCn9xpSADzwIS5VCWO+1eVXT2atJOyf7FYlpB0/JA3Us+aQtekuIkHu/zBXijORZ4ClF4+sF3cSTNg6gY/+6iwLK/zs3bMg+GeJrcI65vXfs95Shxlb2Rd5GRT2/2yBmR6Zkf5QwMJuptUHWtM26WY7/xlkEKGFYDZVqOSylusiOzSALa815zC6dCiHoJNLBEKMlaZZQOk57/+OYoU5zzTaEgLhyvNFHSyAlyLQ3SGFtVHAaJZHSmmSPyJowCOB+92Gkk6SWVMsk6FbU8QJWFtlhzV/W/gZ7WzUlS/AKgN0th9/cq20ToFkW7X9c+rtYavufmuieqFhXgaMD8AGsoN9QC/HzNC9D1nydPfFYEUr9BHVy2nF5gM58Y59r2rT8p5LPARIkUp8g+5DLhyW0tdZFZ1305o4AHCayZnp5rjcU2Xi/c1Qf/djBGakmijlMs4aMzKJYD0c4Q8jdI7sNyd876K2wRD+L6KeD2QB3PtCS4P7BWAl5gh5CJ6ZBrwcaKXZqcSjEwm52MqVCgYZdapAaNYUy/QndttjLOG0wxxwuX1hIhMjPnIKZR1kwnqD5EqlHpilrnojRZvjVGN4zEKmilS8rNstt4HHs/D849W+Q6LRVWiWMs0cT2IugrX+Skxd8En7Gq52UEmuVBrSTpN+UpIu20NsVb9lsvuYh3XO441606tOEY2eKcZJdTtqrOTNqbbTk0zVn1yhbOCvmfctBNDhTwaC5QMi0P9wjU5XI9SBtkdQLizc5oqpoiHeqgb8+aJHVLcbgIJ/KLZKtRWFDfzRNM02Csx4etUUapVd2NA/L0oMs/O5T9sVj9FBJ7q99GWr3PVmxJb36mHZLXC4k1gGN9swE0LtzYsUdT5tUo9ri/hS3W/SM+F1p4Kh4QIgRcG3ciIHGN44bnDh3HDCz0fDnzKYw0bclMxZPctEyJ5gEOPF6OAkjD9dEaRGq/tEPf1k9Aub+v2dEjnfrYWAm4E5Zfhs2Xh0CT0k+SzhgKd0K/46ChJ20G5+blwpIvahvTVS68+aVIX6CwXs4tcVx6FnmVsMOOkIasfaqQLZYbNBkuLoZnQAq4j8yRekrQ==",
                ],
              },
            ],
          },
        },
      },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: this._submessages,
            unifiedResponse: {
              data: Buffer.from(payloadJson).toString("base64"),
              contextInfo: Object.assign(
                {
                  forwardingScore: 1,
                  isForwarded: true,
                  forwardedAiBotMessageInfo: { botJid: "867051314767696@bot" },
                  forwardOrigin: 4,
                },
                quotedCtx,
                this._contextInfo
              ),
            },
          },
        },
      },
    };

    await this.sock.relayMessage(jid, richMsg, { messageId: msgId });
    try {
      const editId = "3EB0" + crypto.randomBytes(14).toString("hex").toUpperCase();
      await this.sock.relayMessage(
        jid,
        {
          protocolMessage: {
            key: { remoteJid: jid, fromMe: true, id: msgId },
            type: 14,
            editedMessage: richMsg,
          },
        },
        { messageId: editId }
      );
    } catch {}
  }
}

async function getRichBuilder(sock) {
  if (cachedRichClass) return new cachedRichClass(sock);

  try {
    const cwd = process.cwd();
    const builderFiles = [
      path.join(cwd, "lib/ui/MessageBuilder.js"),
      path.join(cwd, "lib/MessageBuilder.js"),
    ];
    for (const file of builderFiles) {
      if (fs.existsSync(file)) {
        let src = fs.readFileSync(file, "utf8");
        if (src.includes("@rexxhayanasi/elaina-baileys") && !fs.existsSync(path.join(cwd, "node_modules/@rexxhayanasi/elaina-baileys"))) {
          const found = findBaileysModule();
          if (found) {
            src = src.replace(/@rexxhayanasi\/elaina-baileys/g, found);
            fs.writeFileSync(file, src, "utf8");
          }
        }
      }
    }
  } catch {}

  const candidates = [
    pathToFileURL(path.join(process.cwd(), "lib/ui/MessageBuilder.js")).href,
    "../../lib/ui/MessageBuilder.js",
    "../lib/ui/MessageBuilder.js",
    "./lib/ui/MessageBuilder.js",
    "../ui/MessageBuilder.js",
    "./MessageBuilder.js",
  ];

  for (const target of candidates) {
    try {
      const mod = await import(`${target}?mb=${Date.now()}`);
      const RichClass = mod.AIRich || mod.default?.AIRich || mod.default;
      if (typeof RichClass === "function") {
        cachedRichClass = RichClass;
        return new RichClass(sock);
      }
    } catch {}
  }

  return new FallbackRichBuilder(sock);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseOptions(rawText) {
  const normalizedText = String(rawText || "")
    .replace(/[—–−]/g, "--")
    .replace(/^[.!#/\\]?ascii\b/i, "")
    .trim();

  const tokens = normalizedText
    .split(/[\s,;|]+/)
    .filter(Boolean);

  const opts = {
    customDim: null,
    aspectRatioOverride: null,
    aspectLabelOverride: null,
    invert: false,
    colored: false,
    style: "detailed",
  };

  for (const token of tokens) {
    const clean = token.toLowerCase().replace(/^[-+/]+/, "").trim();
    if (!clean) continue;

    if (/^(invert|inv|i)$/.test(clean)) {
      opts.invert = true;
      continue;
    }

    if (/^(color|colored|warna|rgb|c)$/.test(clean)) {
      opts.colored = true;
      continue;
    }

    if (/^(blocks|block|blok|b)$/.test(clean)) {
      opts.style = "blocks";
      continue;
    }

    if (/^(minimal|min|simple|m)$/.test(clean)) {
      opts.style = "minimal";
      continue;
    }

    if (/^(detailed|detail|d)$/.test(clean)) {
      opts.style = "detailed";
      continue;
    }

    const dimMatch = clean.match(/^(\d{2,3})\s*[x*]\s*(\d{2,3})$/);
    if (dimMatch) {
      opts.customDim = {
        width: Math.min(96, Math.max(24, parseInt(dimMatch[1], 10))),
        height: Math.min(96, Math.max(14, parseInt(dimMatch[2], 10))),
      };
      continue;
    }

    const ratioMatch = clean.match(/^(\d{1,2}):(\d{1,2})$/);
    if (ratioMatch) {
      const rw = parseInt(ratioMatch[1], 10);
      const rh = parseInt(ratioMatch[2], 10);
      if (rw > 0 && rh > 0) {
        const key = `${rw}:${rh}`;
        opts.aspectRatioOverride = ASPECT_PRESETS[key] || rw / rh;
        opts.aspectLabelOverride = key;
      }
    }
  }

  return opts;
}

function detectAspectLabel(width, height) {
  if (!width || !height) return "1:1";
  const ratio = width / height;
  for (const [label, val] of Object.entries(ASPECT_PRESETS)) {
    if (Math.abs(ratio - val) <= 0.035) return label;
  }
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(Math.round(width), Math.round(height));
  const rw = Math.round(width / d);
  const rh = Math.round(height / d);
  if (rw <= 24 && rh <= 24) return `${rw}:${rh}`;
  return ratio >= 1 ? `${ratio.toFixed(2)}:1` : `1:${(1 / ratio).toFixed(2)}`;
}

function computeAspectGrid(origWidth, origHeight, customDim, aspectRatioOverride) {
  if (customDim) {
    return {
      width: customDim.width,
      height: customDim.height,
      effectiveRatio: customDim.width / Math.max(1, customDim.height * 1.48),
    };
  }

  const w = Math.max(1, Number(origWidth) || 1);
  const h = Math.max(1, Number(origHeight) || 1);
  const imgRatio = aspectRatioOverride || w / h;

  // Kalibrasi rasio sel karakter (0.68) & 68 kolom agar tetap proporsional 1:1 baik di preview HTML maupun saat ditempel ke MT Manager
  const charAspect = 0.68;
  const targetRatio = imgRatio / charAspect;

  const cols = 68;
  let rows = Math.round(cols / targetRatio);

  if (imgRatio <= 0.72) {
    rows = Math.min(88, Math.max(48, rows));
  } else if (imgRatio >= 1.45) {
    rows = Math.min(44, Math.max(22, rows));
  } else {
    rows = Math.min(52, Math.max(38, rows));
  }

  return { width: cols, height: rows, effectiveRatio: imgRatio };
}

async function imageToAscii(buffer, opts) {
  const baseImage = sharp(buffer, { failOn: "none" })
    .rotate()
    .flatten({ background: { r: 10, g: 14, b: 22 } })
    .toColorspace("srgb");

  const meta = await baseImage.metadata();
  const origWidth = meta.width || 1;
  const origHeight = meta.height || 1;
  const { width, height, effectiveRatio } = computeAspectGrid(
    origWidth,
    origHeight,
    opts.customDim,
    opts.aspectRatioOverride
  );
  const aspectLabel =
    opts.aspectLabelOverride ||
    (opts.customDim ? `${width}x${height}` : detectAspectLabel(origWidth, origHeight));

  const sampleFactor = 2;
  const sW = width * sampleFactor;
  const sH = height * sampleFactor;

  const resizeOpt = opts.aspectRatioOverride
    ? { fit: "cover", position: "centre", kernel: sharp.kernel.lanczos3 }
    : { fit: "fill", kernel: sharp.kernel.lanczos3 };

  const { data: grayData } = await baseImage
    .clone()
    .resize(sW, sH, resizeOpt)
    .grayscale()
    .normalize()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let rgbData = null;
  if (opts.colored) {
    const rgbRes = await baseImage
      .clone()
      .resize(sW, sH, resizeOpt)
      .modulate({ saturation: 1.35, brightness: 1.08 })
      .raw()
      .toBuffer({ resolveWithObject: true });
    rgbData = { data: rgbRes.data, w: rgbRes.info.width, h: rgbRes.info.height };
  }

  const cellLum = new Float32Array(width * height);
  let minLum = 255;
  let maxLum = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let dy = 0; dy < sampleFactor; dy++) {
        for (let dx = 0; dx < sampleFactor; dx++) {
          const sx = x * sampleFactor + dx;
          const sy = y * sampleFactor + dy;
          sum += grayData[sy * sW + sx];
        }
      }
      const avg = sum / (sampleFactor * sampleFactor);
      cellLum[y * width + x] = avg;
      if (avg < minLum) minLum = avg;
      if (avg > maxLum) maxLum = avg;
    }
  }

  const palette = CHAR_SETS[opts.style] || CHAR_SETS.detailed;
  const span = Math.max(1, maxLum - minLum);
  const plainLines = [];
  const htmlLines = [];

  for (let y = 0; y < height; y++) {
    let plainRow = "";
    let htmlRow = "";
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const norm = Math.min(1, Math.max(0, (cellLum[idx] - minLum) / span));

      const left = x > 0 ? cellLum[idx - 1] : cellLum[idx];
      const right = x < width - 1 ? cellLum[idx + 1] : cellLum[idx];
      const up = y > 0 ? cellLum[idx - width] : cellLum[idx];
      const down = y < height - 1 ? cellLum[idx + width] : cellLum[idx];

      const gx = (right - left) / span;
      const gy = (down - up) / span;
      const edge = Math.min(0.28, Math.hypot(gx, gy) * 0.35);

      const shaped = Math.pow(norm, 0.88);
      let brightness = Math.min(1, Math.max(0, shaped - edge));
      if (opts.invert) brightness = 1 - brightness;

      const charIndex = Math.min(
        palette.length - 1,
        Math.max(0, Math.floor(brightness * (palette.length - 1)))
      );
      const ch = palette[charIndex];
      plainRow += ch;

      if (opts.colored && rgbData) {
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let cCount = 0;
        for (let dy = 0; dy < sampleFactor; dy++) {
          for (let dx = 0; dx < sampleFactor; dx++) {
            const sx = Math.min(rgbData.w - 1, x * sampleFactor + dx);
            const sy = Math.min(rgbData.h - 1, y * sampleFactor + dy);
            const p = (sy * rgbData.w + sx) * 3;
            rSum += rgbData.data[p];
            gSum += rgbData.data[p + 1];
            bSum += rgbData.data[p + 2];
            cCount++;
          }
        }
        const r = Math.round(rSum / Math.max(1, cCount));
        const g = Math.round(gSum / Math.max(1, cCount));
        const b = Math.round(bSum / Math.max(1, cCount));
        const escapedCh = ch === " " ? "&nbsp;" : escapeHtml(ch);
        htmlRow += `<span style="color:rgb(${r},${g},${b})">${escapedCh}</span>`;
      }
    }
    plainLines.push(plainRow);
    if (opts.colored) htmlLines.push(htmlRow);
  }

  const plainAscii = plainLines.join("\n");
  return {
    plainAscii,
    displayHtml: opts.colored ? htmlLines.join("\n") : escapeHtml(plainAscii),
    width,
    height,
    effectiveRatio,
    aspectLabel,
    isColored: opts.colored,
  };
}

function buildAsciiHtmlCard({
  plainAscii,
  displayHtml,
  width,
  height,
  totalChars,
  effectiveRatio,
  aspectLabel,
  brandName,
}) {
  const encodedForScript = JSON.stringify(plainAscii).replace(/</g, "\\u003c");
  const sizeText = `${aspectLabel} • ${width}x${height} | ${totalChars} chars`;
  const creditText = `© Generate By ${brandName}`;

  const cardMaxWidth = effectiveRatio <= 0.72 ? 420 : effectiveRatio >= 1.45 ? 560 : 380;

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>ASCII Art</title>
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{
  margin:0;
  padding:6px;
  background:#090d14;
  color:#e6edf3;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
.card{
  width:100%;
  max-width:${cardMaxWidth}px;
  margin:0 auto;
  background:#111722;
  border:1px solid rgba(255,255,255,.14);
  border-radius:14px;
  overflow:hidden;
  box-shadow:0 12px 28px rgba(0,0,0,.45);
}
.hdr{
  display:flex;
  justify-content:space-between;
  align-items:center;
  gap:8px;
  padding:10px 12px;
  background:#172030;
  border-bottom:1px solid rgba(255,255,255,.1);
}
.hdr-title{
  font-weight:700;
  font-size:13px;
  color:#fff;
  white-space:nowrap;
}
.hdr-meta{
  color:#9fb0c7;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:10px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.art-wrap{
  padding:10px;
  background:#070a10;
  overflow-x:auto;
  overflow-y:hidden;
  overscroll-behavior-x:contain;
  -webkit-overflow-scrolling:touch;
  touch-action:pan-x;
}
.art-wrap::-webkit-scrollbar{height:5px}
.art-wrap::-webkit-scrollbar-track{background:rgba(255,255,255,.03)}
.art-wrap::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:999px}
pre{
  margin:0;
  width:max-content;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono","DejaVu Sans Mono","Noto Sans Mono",monospace;
  font-size:clamp(4.6px,1.35vw,7.6px);
  line-height:0.94;
  letter-spacing:0.03em;
  color:#eef4fb;
  white-space:pre;
  user-select:text;
}
.ftr{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  padding:10px 12px;
  background:#151c2b;
  border-top:1px solid rgba(255,255,255,.1);
}
.ftr-credit{
  font-size:11px;
  color:#9fb0c7;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.copy-btn{
  flex-shrink:0;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  padding:7px 14px;
  border:1px solid rgba(255,255,255,.16);
  border-radius:8px;
  background:#1f6feb;
  color:#fff;
  font-size:12px;
  font-weight:600;
  cursor:pointer;
  transition:background .15s ease,transform .1s ease;
  white-space:nowrap;
}
.copy-btn:hover{background:#388bfd}
.copy-btn:active{transform:scale(.97)}
.copy-btn.copied{background:#238636;border-color:rgba(63,185,80,.4)}
</style>
</head>
<body>
<div class="card">
  <div class="hdr">
    <span class="hdr-title">🖼️ ASCII Art</span>
    <span class="hdr-meta">${escapeHtml(sizeText)}</span>
  </div>
  <div class="art-wrap">
    <pre id="asciiPre">${displayHtml}</pre>
  </div>
  <div class="ftr">
    <span class="ftr-credit" id="copyStatus">${escapeHtml(creditText)}</span>
    <button type="button" class="copy-btn" id="copyBtn" onclick="copyAscii()">click to copy</button>
  </div>
</div>
<script>
const RAW_ASCII = ${encodedForScript};
const DEFAULT_CREDIT = ${JSON.stringify(creditText)};

function copyAscii() {
  const btn = document.getElementById("copyBtn");
  const status = document.getElementById("copyStatus");
  const onSuccess = () => {
    btn.textContent = "copied!";
    btn.classList.add("copied");
    status.textContent = "Tersalin ke clipboard";
    setTimeout(() => {
      btn.textContent = "click to copy";
      btn.classList.remove("copied");
      status.textContent = DEFAULT_CREDIT;
    }, 2000);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(RAW_ASCII).then(onSuccess).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
  function fallbackCopy() {
    const ta = document.createElement("textarea");
    ta.value = RAW_ASCII;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); onSuccess(); } catch (e) {
      status.textContent = "Gagal menyalin";
    }
    document.body.removeChild(ta);
  }
}
</script>
</body>
</html>`;
}

function unwrapMessageContent(rawMsg) {
  let current = rawMsg;
  for (let i = 0; i < 6 && current && typeof current === "object"; i++) {
    if (current.ephemeralMessage?.message) {
      current = current.ephemeralMessage.message;
      continue;
    }
    if (current.viewOnceMessage?.message) {
      current = current.viewOnceMessage.message;
      continue;
    }
    if (current.viewOnceMessageV2?.message) {
      current = current.viewOnceMessageV2.message;
      continue;
    }
    if (current.viewOnceMessageV2Extension?.message) {
      current = current.viewOnceMessageV2Extension.message;
      continue;
    }
    if (current.documentWithCaptionMessage?.message) {
      current = current.documentWithCaptionMessage.message;
      continue;
    }
    break;
  }
  return current;
}

function extractImageNode(m) {
  const directMsg = unwrapMessageContent(m?.message);
  const quotedMsg = unwrapMessageContent(
    m?.quoted?.message ||
      m?.quoted?.fakeObj?.message ||
      m?.msg?.contextInfo?.quotedMessage
  );

  const candidates = [
    m,
    m?.msg,
    directMsg?.imageMessage,
    directMsg?.stickerMessage,
    directMsg?.documentMessage,
    m?.quoted,
    m?.quoted?.msg,
    quotedMsg?.imageMessage,
    quotedMsg?.stickerMessage,
    quotedMsg?.documentMessage,
  ];

  for (const node of candidates) {
    if (!node || typeof node !== "object") continue;
    const mime = node.mimetype || "";
    const fileName = node.fileName || "";
    const isImgMime = /^image\/(jpe?g|png|webp|gif|bmp|tiff?|avif)/i.test(mime);
    const isImgDoc = /\.(jpe?g|png|webp|gif|bmp|tiff?|avif)$/i.test(fileName);
    const hasMediaPayload = Boolean(
      (node.url || node.directPath) && node.mediaKey && !node.seconds && !node.pageCount
    );
    if (isImgMime || isImgDoc || hasMediaPayload) {
      const mediaType =
        /webp/i.test(mime) && !node.fileName ? "sticker" : "image";
      return { node, mime: mime || "image/jpeg", mediaType };
    }
  }

  return { node: null, mime: "", mediaType: "image" };
}

async function downloadImageBuffer(sock, q, node, mediaType = "image") {
  if (node?.mediaKey && (node?.url || node?.directPath)) {
    try {
      const stream = await downloadContentFromMessage(node, mediaType);
      const chunks = [];
      for await (const chunk of stream) chunks.push(chunk);
      const buf = Buffer.concat(chunks);
      if (buf.length) return buf;
    } catch {}
  }

  if (typeof q?.download === "function") {
    try {
      const buf = await q.download();
      if (buf?.length) return buf;
    } catch {}
  }

  if (typeof sock?.downloadMediaMessage === "function") {
    try {
      const buf = await sock.downloadMediaMessage(q || node);
      if (buf?.length) return buf;
    } catch {}
  }

  throw new Error("Metode download media tidak tersedia.");
}

export default {
  run: async (m, sock, { func }) => {
    const { node: imageNode, mime, mediaType } = extractImageNode(m);

    if (!imageNode || !/^(image\/(jpe?g|png|webp|gif|bmp|tiff?|avif)|application\/octet-stream)$/i.test(mime)) {
      const example = func?.example
        ? func.example(m.cmd, "[1:1 | 68x46] [color] [inv] [blocks|min] (reply/kirim gambar atau stiker)")
        : ".ascii [1:1 | 68x46] [color] [inv] [blocks|min] (reply/kirim gambar atau stiker)";
      return m.reply(`*Kirim atau reply gambar/stiker terlebih dahulu!*\n\nContoh:\n${example}`);
    }

    const directMsgForText = unwrapMessageContent(m?.message);
    const rawCmdText = [
      m?.text,
      m?.body,
      m?.msg?.caption,
      directMsgForText?.imageMessage?.caption,
      directMsgForText?.extendedTextMessage?.text,
      directMsgForText?.conversation,
    ].find((v) => typeof v === "string" && v.trim().length > 0) || "";
    const opts = parseOptions(rawCmdText);

    await sock.sendReact(m.chat, "🕒", m.key).catch(() => {});

    try {
      const mediaBuffer = await downloadImageBuffer(sock, m.quoted || m, imageNode, mediaType);
      if (!mediaBuffer?.length) {
        throw new Error("Gagal mengunduh media gambar/stiker.");
      }

      const {
        plainAscii,
        displayHtml,
        width,
        height,
        effectiveRatio,
        aspectLabel,
      } = await imageToAscii(mediaBuffer, opts);

      const totalChars = plainAscii.length;
      const brandName = (sock?.user?.name || BOT_BRAND).trim() || BOT_BRAND;
      const htmlPayload = buildAsciiHtmlCard({
        plainAscii,
        displayHtml,
        width,
        height,
        totalChars,
        effectiveRatio,
        aspectLabel,
        brandName,
      });

      const rich = await getRichBuilder(sock);
      rich.addSection({
        view_model: {
          primitive: {
            __typename: "GenAIaeacdsnwHtmlPrimitive",
            payload: htmlPayload,
            trusted_sources: ["example.com"],
          },
          __typename: "GenAISingleLayoutViewModel",
        },
      });

      await rich.send(m.chat, {
        quoted: m,
        forwardWrapper: false,
        bypassDownload: true,
      });

      await sock.sendReact(m.chat, "✅", m.key).catch(() => {});
    } catch (err) {
      await sock.sendReact(m.chat, "❌", m.key).catch(() => {});
      return m.reply(`Gagal mengonversi gambar ke ASCII:\n${err.message || err}`);
    }
  },
  cmd: "ascii",
  alias: ["img2ascii", "toascii"],
  use: "[1:1 | 68x46] [color] [inv] [blocks|min] (reply/kirim gambar)",
  type: "tools",
  location: "plugins/tools/ascii.js",
};
