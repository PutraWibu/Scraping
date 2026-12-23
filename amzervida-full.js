// plugins/tools/am-zervida.js
/*
- Nama Plugins: am-zervida
- Creator: PutraMods Officiall
- Type: Plugins ESM
- Support by Vyn Group
- Channel: https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
- Fungsi: Scraper, resolver XML/Audio, pengganti foto otomatis dengan verifikasi upload,
          pemantau respons server (network interceptor), serta auto-render WebGL
          untuk preset Alight Motion dari https://am.zervida.my.id
*/

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONFIG = {
  BASE_URL: 'https://am.zervida.my.id',
  REFERER_FINDER: 'https://am.zervida.my.id/runtime/preset-finder.html',
  PRESET_PLAYER_URL: 'https://am.zervida.my.id/runtime/preset.html',
  ENDPOINTS: {
    SEARCH: '/api/preset-finder/search',
    RESOLVE: '/api/preset-finder/resolve',
    PROJECT_XML: '/api/project-xml',
    DRIVE_XML: '/api/drive-xml',
    REMOTE_XML: '/api/remote-xml',
    AUDIO_FALLBACK: '/api/preset-finder/audio-fallback',
    TIKTOK: '/api/tiktok',
    YOUTUBE_AUDIO: '/api/youtube-audio',
  },
  HEADERS: {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'sec-ch-ua': '"Google Chrome";v="159", "Not/A)Brand";v="8", "Chromium";v="159"',
    'sec-ch-ua-mobile': '?0',
    'sec-ch-ua-platform': '"Windows"',
    Referer: 'https://am.zervida.my.id/runtime/preset-finder.html',
    Origin: 'https://am.zervida.my.id',
  },
  TIMEOUTS: {
    HTTP_MS: 30000,
    BROWSER_NAV_MS: 60000,
    CANVAS_WAIT_MS: 30000,
    UPLOAD_VERIFY_MS: 10000,
    EXPORT_WAIT_MS: 180000,
  },
  RETRY: {
    MAX_ATTEMPTS: 3,
    BASE_DELAY_MS: 1200,
  },
};

// =============================================================================
// UTILITAS UMUM & LOGGER
// =============================================================================
function createLogger(prefix = 'AM-Zervida') {
  const logs = [];
  const push = (level, message, extra = null) => {
    const entry = {
      time: new Date().toISOString(),
      level,
      message,
      ...(extra ? { extra } : {}),
    };
    logs.push(entry);
    const tag = `[${prefix}][${level}]`;
    if (level === 'ERROR') console.error(tag, message, extra || '');
    else if (level === 'WARN') console.warn(tag, message, extra || '');
    else console.log(tag, message, extra ? JSON.stringify(extra) : '');
  };
  return {
    info: (msg, extra) => push('INFO', msg, extra),
    warn: (msg, extra) => push('WARN', msg, extra),
    error: (msg, extra) => push('ERROR', msg, extra),
    getLogs: () => logs,
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

function slugify(input) {
  return (
    String(input || 'preset')
      .toLowerCase()
      .replace(/https?:\/\//g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'preset'
  );
}
async function requestWithRetry(url, options = {}, logger = createLogger()) {
  const { MAX_ATTEMPTS, BASE_DELAY_MS } = CONFIG.RETRY;
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.TIMEOUTS.HTTP_MS);

    try {
      const startedAt = Date.now();
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          ...CONFIG.HEADERS,
          ...(options.headers || {}),
        },
      });
      clearTimeout(timer);

      const elapsedMs = Date.now() - startedAt;
      const contentType = res.headers.get('content-type') || 'unknown';
      logger.info(`HTTP ${res.status} (${elapsedMs}ms) ${url}`, { contentType, attempt });

      if (!res.ok) {
        const errBody = await res.text().catch(() => '');
        const msg = `Server membalas HTTP ${res.status} di ${url}: ${errBody.slice(0, 200)}`;
        if (res.status >= 500 || res.status === 429) {
          throw new Error(msg);
        }
        const nonRetryErr = new Error(msg);
        nonRetryErr.noRetry = true;
        throw nonRetryErr;
      }

      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      logger.warn(`Percobaan ${attempt}/${MAX_ATTEMPTS} gagal: ${err.message}`);
      if (err.noRetry || attempt === MAX_ATTEMPTS) break;
      await sleep(BASE_DELAY_MS * attempt);
    }
  }

  throw lastError || new Error(`Gagal menghubungi ${url}`);
}

export async function searchPresets(query, logger = createLogger()) {
  const url = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.SEARCH}`;
  const res = await requestWithRetry(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    },
    logger
  );
  const data = await res.json();
  const videos = Array.isArray(data?.videos) ? data.videos : [];
  if (!videos.length) {
    throw new Error(`Tidak ditemukan video untuk query: "${query}"`);
  }
  logger.info(`Step 1 sukses: ${videos.length} video ditemukan`);
  return { raw: data, videos };
}

export async function resolvePresetLinks(video, logger = createLogger()) {
  const url = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.RESOLVE}`;
  const res = await requestWithRetry(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ video }),
    },
    logger
  );
  const data = await res.json();
  const presetLinks = Array.isArray(data?.presetLinks) ? data.presetLinks : [];
  logger.info(`Step 2 sukses: ${presetLinks.length} presetLinks ditemukan`);
  return { raw: data, presetLinks };
}

export async function fetchPresetXml(presetLink, projectName = '', logger = createLogger()) {
  const targetUrl = typeof presetLink === 'string' ? presetLink : presetLink?.url;
  if (!targetUrl) throw new Error('URL preset kosong.');

  const lower = targetUrl.toLowerCase();
  let endpoint;
  if (lower.includes('alightcreative.com') || lower.includes('alight.link') || presetLink?.type === '5mb') {
    endpoint = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.PROJECT_XML}?url=${encodeURIComponent(targetUrl)}`;
    if (projectName) endpoint += `&project=${encodeURIComponent(projectName)}`;
  } else if (lower.includes('drive.google.com')) {
    endpoint = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.DRIVE_XML}?url=${encodeURIComponent(targetUrl)}`;
  } else {
    endpoint = `${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.REMOTE_XML}?url=${encodeURIComponent(targetUrl)}`;
  }

  const res = await requestWithRetry(endpoint, { method: 'GET' }, logger);
  const xmlText = await res.text();
  if (!xmlText.trim()) {
    throw new Error(`Respons XML kosong dari ${endpoint}`);
  }
  logger.info(`Step 3 sukses: XML diterima (${xmlText.length} bytes)`);
  return { endpoint, targetUrl, xmlText };
}

export async function fetchAudioFallback(sourceUrl, logger = createLogger()) {
  if (!sourceUrl) return null;
  const lower = sourceUrl.toLowerCase();
  const candidates = [];

  if (lower.includes('tiktok.com')) {
    candidates.push(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.AUDIO_FALLBACK}?url=${encodeURIComponent(sourceUrl)}`);
    candidates.push(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.TIKTOK}?url=${encodeURIComponent(sourceUrl)}`);
  } else if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    candidates.push(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.YOUTUBE_AUDIO}?url=${encodeURIComponent(sourceUrl)}`);
  } else {
    candidates.push(`${CONFIG.BASE_URL}${CONFIG.ENDPOINTS.AUDIO_FALLBACK}?url=${encodeURIComponent(sourceUrl)}`);
  }

  for (const endpoint of candidates) {
    try {
      const res = await requestWithRetry(endpoint, { method: 'GET' }, logger);
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        logger.info(`Step 4 sukses (JSON): ${endpoint}`);
        return { endpoint, type: 'json', data };
      }
      const buffer = Buffer.from(await res.arrayBuffer());
      const ext = contentType.includes('mpeg') || contentType.includes('mp3')
        ? '.mp3'
        : contentType.includes('mp4') || contentType.includes('m4a')
          ? '.m4a'
          : '.bin';
      logger.info(`Step 4 sukses (Binary ${buffer.length} bytes): ${endpoint}`);
      return { endpoint, type: 'binary', contentType, ext, buffer };
    } catch (err) {
      logger.warn(`Audio candidate gagal (${endpoint}): ${err.message}`);
    }
  }

  logger.warn('Step 4: Tidak ada audio fallback yang berhasil diambil.');
  return null;
}

export function buildPresetPlayerUrl({ alightUrl, audioFallbackUrl, tiktokAudioUrl }) {
  const params = new URLSearchParams();
  if (alightUrl) params.set('alight', alightUrl);
  if (audioFallbackUrl) params.set('aufall', audioFallbackUrl);
  if (tiktokAudioUrl) params.set('taudio', tiktokAudioUrl);
  return `${CONFIG.PRESET_PLAYER_URL}?${params.toString()}`;
}

// =============================================================================
// VERIFIKASI UPLOAD FOTO & PEMANTAUAN RESPONS SERVER DI BROWSER
// =============================================================================
async function verifyPhotoUploaded(page, inputHandle, expectedFileName, logger) {
  const verification = await page.evaluate(
    (el, expected) => {
      const files = el && el.files ? Array.from(el.files) : [];
      const matched = files.some((f) => f.name === expected && f.size > 0);
      return {
        inputFileCount: files.length,
        fileNames: files.map((f) => ({ name: f.name, size: f.size, type: f.type })),
        matched,
      };
    },
    inputHandle,
    expectedFileName
  );

  if (verification.matched) {
    logger.info(`Verifikasi upload OK: ${expectedFileName}`, verification);
    return { uploaded: true, details: verification };
  }

  logger.warn(`Verifikasi upload BELUM terbaca untuk: ${expectedFileName}`, verification);
  return { uploaded: false, details: verification };
}

/**
 * Membuka preset.html dengan WebGL aktif, memantau respons jaringan server,
 * mengganti foto beserta verifikasi upload, lalu klik Export/Render.
 */
export async function replacePhotosAndRender({
  playerUrl,
  photoPaths = [],
  downloadDir,
  headless = true,
  timeoutMs = CONFIG.TIMEOUTS.EXPORT_WAIT_MS,
  logger = createLogger(),
}) {
  const { default: puppeteer } = await import('puppeteer');
  ensureDir(downloadDir);

  const serverResponses = [];
  const serverErrors = [];

  const browser = await puppeteer.launch({
    headless: headless ? 'new' : false,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      '--enable-webgl2',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--window-size=1280,800',
    ],
    defaultViewport: { width: 1280, height: 800 },
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(CONFIG.HEADERS['User-Agent']);
    await page.setExtraHTTPHeaders({
      'Accept-Language': CONFIG.HEADERS['Accept-Language'],
      Referer: CONFIG.REFERER_FINDER,
    });

    // Pemantau seluruh respons server untuk /api/ & resource penting
    page.on('response', (response) => {
      const url = response.url();
      const status = response.status();
      if (url.includes('/api/') || url.includes('am.zervida.my.id')) {
        const record = {
          url,
          status,
          ok: response.ok(),
          contentType: response.headers()['content-type'] || '',
          time: new Date().toISOString(),
        };
        serverResponses.push(record);
        if (!response.ok() && status >= 400) {
          serverErrors.push(record);
          logger.warn(`Respons server bermasalah: HTTP ${status} ${url}`);
        }
      }
    });

    page.on('requestfailed', (req) => {
      const record = {
        url: req.url(),
        reason: req.failure()?.errorText || 'unknown_failure',
        time: new Date().toISOString(),
      };
      serverErrors.push(record);
      logger.warn(`Request gagal: ${record.url} (${record.reason})`);
    });

    const client = await page.createCDPSession();
    await client.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: path.resolve(downloadDir),
    });

    logger.info(`Navigasi ke player: ${playerUrl}`);
    await page.goto(playerUrl, {
      waitUntil: 'networkidle2',
      timeout: CONFIG.TIMEOUTS.BROWSER_NAV_MS,
    });

    const webglInfo = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return { supported: false };
      return {
        supported: true,
        renderer: gl.getParameter(gl.RENDERER),
        vendor: gl.getParameter(gl.VENDOR),
      };
    });
    logger.info('Status WebGL:', webglInfo);

    await page.waitForSelector('canvas', { timeout: CONFIG.TIMEOUTS.CANVAS_WAIT_MS }).catch(() => null);
    await sleep(3500);

    // Ganti foto + verifikasi upload
    const uploadReport = [];
    const validPhotos = photoPaths.filter((p) => p && fs.existsSync(p));

    if (validPhotos.length > 0) {
      const fileInputs = await page.$$('input[type="file"]');
      logger.info(`Ditemukan ${fileInputs.length} slot input file di DOM.`);

      for (let i = 0; i < fileInputs.length; i += 1) {
        const photoPath = validPhotos[i % validPhotos.length];
        const expectedName = path.basename(photoPath);
        try {
          await fileInputs[i].uploadFile(photoPath);
          await sleep(1000);
          const check = await verifyPhotoUploaded(page, fileInputs[i], expectedName, logger);
          uploadReport.push({ slot: i, file: expectedName, ...check });
        } catch (err) {
          logger.error(`Gagal upload slot #${i}: ${err.message}`);
          uploadReport.push({ slot: i, file: expectedName, uploaded: false, error: err.message });
        }
      }
    }

    const totalUploaded = uploadReport.filter((r) => r.uploaded).length;
    logger.info(`Ringkasan upload foto: ${totalUploaded}/${uploadReport.length} terverifikasi.`);

    // Klik tombol export / render
    const clickedExport = await page.evaluate(() => {
      const keywords = ['export', 'render', 'ekspor', 'download video', 'save video'];
      const buttons = Array.from(document.querySelectorAll('button, a, [role="button"]'));
      const target = buttons.find((el) => {
        const label = (el.innerText || el.getAttribute('aria-label') || '').toLowerCase();
        return keywords.some((kw) => label.includes(kw));
      });
      if (target) {
        target.click();
        return (target.innerText || target.getAttribute('aria-label') || 'export').trim();
      }
      return null;
    });

    if (!clickedExport) {
      return {
        ok: false,
        reason: 'export_button_not_found',
        webglInfo,
        uploadReport,
        totalUploaded,
        serverResponses,
        serverErrors,
      };
    }

    logger.info(`Tombol export diklik: "${clickedExport}". Menunggu hasil render...`);
    const initialFiles = new Set(fs.readdirSync(downloadDir));
    const started = Date.now();
    let videoPath = null;

    while (Date.now() - started < timeoutMs) {
      const files = fs.readdirSync(downloadDir);
      const finished = files.find(
        (f) => !initialFiles.has(f) && !f.endsWith('.crdownload') && !f.endsWith('.tmp')
      );
      if (finished) {
        videoPath = path.join(downloadDir, finished);
        break;
      }
      await sleep(2000);
    }

    return {
      ok: Boolean(videoPath),
      reason: videoPath ? 'success' : 'export_timeout',
      videoPath,
      clickedExport,
      webglInfo,
      uploadReport,
      totalUploaded,
      serverResponses,
      serverErrors,
    };
  } finally {
    await browser.close();
  }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const logger = createLogger('WA-Plugin');
  const query = (text || '').trim();

  if (!query) {
    return m.reply(
      `Masukkan query pencarian, link TikTok, atau link YouTube.\n\n` +
        `Contoh:\n` +
        `• *${usedPrefix + command}* dj tuhan ikhlaskan hatiku x jamilah\n` +
        `• Kirim/reply foto dengan caption *${usedPrefix + command} <query/link>* untuk ganti foto otomatis.`
    );
  }

  const jobDir = ensureDir(path.join(os.tmpdir(), `am_zervida_${Date.now()}`));
  let tempPhotoPath = null;

  try {
    await m.reply(`⏳ Mencari preset untuk:\n_${query}_`);

    // Ambil foto jika user melampirkan atau me-reply gambar
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';
    if (mime.startsWith('image/') && typeof q.download === 'function') {
      const imgBuffer = await q.download();
      const ext = mime.includes('png') ? '.png' : '.jpg';
      tempPhotoPath = path.join(jobDir, `user_photo${ext}`);
      fs.writeFileSync(tempPhotoPath, imgBuffer);
      logger.info(`Foto user tersimpan: ${tempPhotoPath} (${imgBuffer.length} bytes)`);
    }

    // Eksekusi alur HAR
    const { videos } = await searchPresets(query, logger);
    const chosenVideo = videos[0];
    const { presetLinks } = await resolvePresetLinks(chosenVideo, logger);

    let xmlResult = null;
    if (presetLinks.length > 0) {
      xmlResult = await fetchPresetXml(presetLinks[0], '', logger);
      fs.writeFileSync(path.join(jobDir, 'preset.xml'), xmlResult.xmlText, 'utf8');
    }

    const audioSourceUrl = chosenVideo.url || chosenVideo.videoUrl || query;
    const audioResult = await fetchAudioFallback(audioSourceUrl, logger);

    const playerUrl = buildPresetPlayerUrl({
      alightUrl: xmlResult?.targetUrl || presetLinks[0]?.url || '',
      audioFallbackUrl: audioSourceUrl,
      tiktokAudioUrl: audioSourceUrl.includes('tiktok.com') ? audioSourceUrl : '',
    });

    await m.reply(
      tempPhotoPath
        ? '🎨 Preset ditemukan! Sedang mengganti foto (dengan verifikasi upload) & render video...'
        : '🎨 Preset ditemukan! Memproses render video...'
    );

    const renderRes = await replacePhotosAndRender({
      playerUrl,
      photoPaths: tempPhotoPath ? [tempPhotoPath] : [],
      downloadDir: path.join(jobDir, 'exports'),
      headless: true,
      timeoutMs: CONFIG.TIMEOUTS.EXPORT_WAIT_MS,
      logger,
    });

    const summary = [
      `Judul: ${chosenVideo.title || query}`,
      `Foto terupload & terverifikasi: ${renderRes.totalUploaded}/${renderRes.uploadReport?.length || 0}`,
      `Respons server error: ${renderRes.serverErrors?.length || 0}`,
    ].join('\n');

    if (renderRes.ok && renderRes.videoPath && fs.existsSync(renderRes.videoPath)) {
      await conn.sendMessage(
        m.chat,
        {
          video: fs.readFileSync(renderRes.videoPath),
          caption: `✅ *Selesai!*\n${summary}`,
        },
        { quoted: m }
      );
    } else {
      const xmlPath = path.join(jobDir, 'preset.xml');
      const caption = `⚠️ Render otomatis belum selesai (${renderRes.reason}).\n${summary}\nPlayer: ${playerUrl}`;
      if (fs.existsSync(xmlPath)) {
        await conn.sendMessage(
          m.chat,
          {
            document: fs.readFileSync(xmlPath),
            fileName: `${slugify(chosenVideo.title || query)}.xml`,
            mimetype: 'application/xml',
            caption,
          },
          { quoted: m }
        );
      } else {
        await m.reply(caption);
      }
    }

    if (audioResult?.type === 'binary' && audioResult.buffer) {
      await conn.sendMessage(
        m.chat,
        {
          audio: audioResult.buffer,
          mimetype: audioResult.contentType || 'audio/mpeg',
          ptt: false,
        },
        { quoted: m }
      );
    }
  } catch (err) {
    logger.error('Gagal memproses command', err.message);
    await m.reply(`❌ Gagal memproses preset:\n${err.message}`);
  } finally {
    try {
      fs.rmSync(jobDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  }
};

handler.help = ['amzervida <query/link>'];
handler.tags = ['tools'];
handler.command = /^(amzervida|presetam|am)$/i;

export default handler;
