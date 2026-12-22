/**
 * ============================================================================
 *  TemplateViral Full Scraper, Preset Importer, Photo Replacer & Auto-Renderer
 *  creator : PutraMods Officiall
 *  channel  : https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 *  target  : https://templateviral.web.id/id
 *  runtime : Node.js 18+
 *  deps    : npm install puppeteer
 *  note    : Jangan hapus credit minimal dek
 * ============================================================================
 */

'use strict';

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

// ---------------------------------------------------------------------------
// Konfigurasi Global
// ---------------------------------------------------------------------------
const CONFIG = {
  baseUrl: 'https://templateviral.web.id',
  paths: {
    all: '/id',
    alightMotion: '/id/alight-motion',
    capcut: '/id/capcut',
    howItWorks: '/id/how-it-works'
  },
  defaultTimeout: 30000,
  importTimeout: 180000,
  renderTimeout: 10 * 60 * 1000,
  downloadDir: path.resolve(process.cwd(), 'downloads'),
  viewport: { width: 1366, height: 900 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
};

const DEFAULT_HEADERS = {
  Accept: 'application/json, text/plain, */*',
  'Content-Type': 'application/json',
  Origin: CONFIG.baseUrl,
  Referer: `${CONFIG.baseUrl}/id`,
  'User-Agent': CONFIG.userAgent
};

// Selector DOM yang diverifikasi langsung dari templateviral.web.id/id & /id/t/<id>
const SELECTORS = {
  // Promo & Navigasi
  promoClose: 'button[aria-label="Tutup"]',
  urlInput: 'input#f-url[type="url"]',
  urlSubmitBtn: 'button[type="submit"]',
  photoFilterBtn: 'button.photo-trigger',

  // Kartu Katalog Home / Kategori
  card: 'article.tcard',
  cardPackClass: 'tcard-pack',
  cardLink: 'a.info',
  cardCover: 'div.media img',
  cardLikeBtn: 'button.like.card-like',
  cardSeek: 'input.card-seek',
  cardMuteBtn: 'button.card-vol.mute',
  cardVolRange: 'input.card-vol-range',

  // Modal Editor Template
  playerModal: 'div#player.view.player-modal',
  modalCloseBtn: 'button#pm-close.icon-btn.pm-close',
  modalLikeBtn: 'button.like.bar-like',
  playBtn: 'button#play.play',
  muteBtn: 'button#mute.icon-btn.mute',
  volumeRange: 'input#volume.vol-range',

  // Slot Media & Upload / Ganti Foto
  fileInput: 'input#file[type="file"]',
  slotDock: 'div.slot-dock',
  slotButtons: 'div.slot-dock button.pic',
  slotPrevBtn: 'button#slots-prev',
  slotNextBtn: 'button#slots-next',
  slotMenu: 'div.slot-menu',
  cropZoomRange: 'input#crop-zoom.crop-zoom',

  // Tab Inspector (muncul pada beberapa mode editor)
  tabTemplate: 'button#tab-template',
  tabPhotos: 'button#tab-photos',
  tabText: 'button#tab-text',
  tabLayers: 'button#tab-layers',

  // Tombol & Pengaturan Export / Render
  exportBtn: 'button#export.export',
  exportLabel: 'span#export-label',
  exportFab: 'div#export-fab.export-fab',
  exportRes: {
    '720p': '#es-opt-720',
    '1080p': '#es-opt-1080',
    src: '#es-opt-src',
    asli: '#es-opt-src'
  },
  exportFps: {
    native: '#es-fps-native',
    asli: '#es-fps-native',
    '60': '#es-fps-60',
    '60fps': '#es-fps-60'
  },
  exportWhere: {
    device: '#es-where-device',
    cloud: '#es-where-cloud'
  },
  exportResultCard: 'div#export-result.export-card',
  downloadBtn: 'a#download-export',
  shareBtn: 'button#share-export',
  retryBtn: 'button#retry-export',
  reloadBtn: 'button#reload-export',
  exportDismissBtn: 'button#export-dismiss',
  exportThumbVideo: 'video#export-thumb'
};

// ---------------------------------------------------------------------------
// Utility Functions
// ---------------------------------------------------------------------------
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toAbs(urlOrPath) {
  if (!urlOrPath) return null;
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  if (urlOrPath.startsWith('//')) return `https:${urlOrPath}`;
  return `${CONFIG.baseUrl}${urlOrPath.startsWith('/') ? '' : '/'}${urlOrPath}`;
}

function sanitizeFileName(name, fallback = 'templateviral-output') {
  const clean = String(name || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return clean || fallback;
}

function resolveCategoryUrl(category = 'all') {
  const key = String(category || 'all')
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
  if (key === 'alightmotion' || key === 'am') {
    return `${CONFIG.baseUrl}${CONFIG.paths.alightMotion}`;
  }
  if (key === 'capcut' || key === 'cc') {
    return `${CONFIG.baseUrl}${CONFIG.paths.capcut}`;
  }
  return `${CONFIG.baseUrl}${CONFIG.paths.all}`;
}

function resolveTemplateUrl(idOrUrl) {
  if (!idOrUrl) throw new Error('Template ID atau URL wajib diisi.');
  const raw = String(idOrUrl).trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith('/')) return toAbs(raw);
  return `${CONFIG.baseUrl}/id/t/${encodeURIComponent(raw)}`;
}

function extractTemplateId(idOrUrl) {
  const str = String(idOrUrl || '').trim();
  if (/^\d+$/.test(str)) return str;
  const match = str.match(/\/[tp]\/(\d+)/i);
  return match ? match[1] : null;
}

async function apiRequest(endpoint, options = {}) {
  const url = toAbs(endpoint);
  const res = await fetch(url, {
    ...options,
    headers: {
      ...DEFAULT_HEADERS,
      ...(options.headers || {})
    }
  });

  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} pada ${url}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

function extractTemplateArray(apiPayload) {
  if (Array.isArray(apiPayload)) return apiPayload;
  if (Array.isArray(apiPayload?.templates)) return apiPayload.templates;
  if (Array.isArray(apiPayload?.items)) return apiPayload.items;
  if (Array.isArray(apiPayload?.result)) return apiPayload.result;
  if (Array.isArray(apiPayload?.data)) return apiPayload.data;
  return [];
}

function normalizePhotoInputList(photos, totalSlots) {
  const list = Array.isArray(photos) ? photos : [photos];
  const resolved = list
    .filter(Boolean)
    .map((item) => {
      const abs = path.resolve(String(item));
      if (!fs.existsSync(abs)) {
        throw new Error(`File media tidak ditemukan: ${abs}`);
      }
      return abs;
    });

  if (!resolved.length) {
    throw new Error('Minimal 1 file foto/video harus diberikan.');
  }

  // Jika jumlah file lebih sedikit dari jumlah slot preset, ulangi secara siklik
  if (totalSlots > 0 && resolved.length < totalSlots) {
    const filled = [];
    for (let i = 0; i < totalSlots; i++) {
      filled.push(resolved[i % resolved.length]);
    }
    return filled;
  }

  // Jika lebih banyak, potong sesuai jumlah slot preset
  if (totalSlots > 0 && resolved.length > totalSlots) {
    return resolved.slice(0, totalSlots);
  }

  return resolved;
}

// ---------------------------------------------------------------------------
// Kelas Utama: TemplateViralClient
// ---------------------------------------------------------------------------
class TemplateViralClient {
  constructor(options = {}) {
    this.options = {
      headless: options.headless !== undefined ? options.headless : false,
      downloadDir: options.downloadDir || CONFIG.downloadDir,
      executablePath: options.executablePath || undefined,
      viewport: options.viewport || CONFIG.viewport,
      userAgent: options.userAgent || CONFIG.userAgent,
      slowMo: options.slowMo || 0,
      defaultTimeout: options.defaultTimeout || CONFIG.defaultTimeout,
      importTimeout: options.importTimeout || CONFIG.importTimeout,
      renderTimeout: options.renderTimeout || CONFIG.renderTimeout,
      debug: Boolean(options.debug)
    };

    this.browser = null;
    this.page = null;
    this.cdp = null;
  }

  log(...args) {
    if (this.options.debug) {
      console.log('[TemplateViral]', ...args);
    }
  }

  // =========================================================================
  // A. INISIALISASI & TUTUP BROWSER (PUPPETEER)
  // =========================================================================
  async init() {
    ensureDir(this.options.downloadDir);

    this.browser = await puppeteer.launch({
      headless: this.options.headless,
      executablePath: this.options.executablePath,
      slowMo: this.options.slowMo,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-blink-features=AutomationControlled',
        '--autoplay-policy=no-user-gesture-required',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader'
      ]
    });

    this.page = await this.browser.newPage();
    this.page.setDefaultTimeout(this.options.defaultTimeout);
    await this.page.setViewport(this.options.viewport);
    await this.page.setUserAgent(this.options.userAgent);

    this.cdp = await this.page.target().createCDPSession();
    await this.cdp.send('Page.setDownloadBehavior', {
      behavior: 'allow',
      downloadPath: this.options.downloadDir
    });

    await this.page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => false });
    });

    this.log('Puppeteer browser siap.');
    return this;
  }

  async ensurePage() {
    if (!this.browser || !this.page) {
      await this.init();
    }
    return this.page;
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
      this.cdp = null;
      this.log('Browser ditutup.');
    }
  }

  async dismissPromoIfAny() {
    const page = await this.ensurePage();
    try {
      await page.evaluate((sel) => {
        const btns = Array.from(document.querySelectorAll(sel));
        for (const btn of btns) {
          const text = btn.closest('div, section, aside')?.innerText || '';
          if (/tidak ada wm|watermark/i.test(text)) {
            btn.click();
          }
        }
      }, SELECTORS.promoClose);
    } catch (_) {}
  }

  // =========================================================================
  // B. DIRECT API: HOME, TEMPLATE DETAIL, MEDIA SLOT, & IMPORT PRESET/LINK
  // =========================================================================
  async getTemplatesApi({
    kind = 'all',
    seed = Math.floor(Math.random() * 9000000) + 1000000,
    mine = null
  } = {}) {
    const params = new URLSearchParams({ kind, _tv: '2' });
    if (kind === 'all') params.set('seed', String(seed));
    if (mine) params.set('mine', String(mine));

    const endpoint = `/api/templates?${params.toString()}`;
    const raw = await apiRequest(endpoint, { method: 'GET' });
    const items = extractTemplateArray(raw);

    return {
      creator: 'PutraMods',
      source: 'api',
      endpoint: toAbs(endpoint),
      kind,
      total: items.length,
      templates: items,
      raw
    };
  }

  async getTemplateDetailApi(idOrUrl) {
    const id = extractTemplateId(idOrUrl);
    if (!id) throw new Error(`Template ID tidak valid: ${idOrUrl}`);

    const meta = await apiRequest(`/api/t/${encodeURIComponent(id)}`, { method: 'GET' });
    let job = null;
    try {
      job = await apiRequest(`/api/t/${encodeURIComponent(id)}/job`, { method: 'GET' });
    } catch (_) {}

    return {
      creator: 'PutraMods',
      id,
      editorUrl: `${CONFIG.baseUrl}/id/t/${id}`,
      coverUrl: `${CONFIG.baseUrl}/api/t/${id}/cover.webp`,
      previewUrl: `${CONFIG.baseUrl}/api/t/${id}/preview.mp4`,
      meta,
      job
    };
  }

  async getMineTemplates(mineIds = []) {
    const ids = Array.isArray(mineIds) ? mineIds.join(',') : String(mineIds || '');
    return this.getTemplatesApi({ kind: 'mine', mine: ids || null });
  }

  async getMeApi() {
    return apiRequest('/api/me', { method: 'GET' });
  }

  async getWatermarkKeyApi() {
    return apiRequest('/api/watermark/key', { method: 'GET' });
  }

  /**
   * Import link preset Alight Motion / CapCut / TikTok / YouTube via API
   */
  async importPresetByApi(
    presetOrVideoUrl,
    { pollIntervalMs = 2000, timeoutMs = this.options.importTimeout } = {}
  ) {
    if (!presetOrVideoUrl) throw new Error('URL preset/video wajib diisi.');

    const created = await apiRequest('/api/imports', {
      method: 'POST',
      body: JSON.stringify({ url: presetOrVideoUrl })
    });

    const jobId =
      created?.id ||
      created?.jobId ||
      created?.importId ||
      created?.result?.id ||
      created?.data?.id ||
      null;

    if (!jobId) {
      return {
        creator: 'PutraMods',
        source: 'api',
        jobId: null,
        templateId: created?.templateId || created?.template_id || created?.template?.id || null,
        raw: created
      };
    }

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const status = await apiRequest(`/api/imports/${encodeURIComponent(jobId)}`, {
        method: 'GET'
      });

      const stateText = String(status?.status || status?.state || status?.stage || '');
      const templateId =
        status?.templateId || status?.template_id || status?.template?.id || null;

      this.log(`API polling /api/imports/${jobId} ->`, stateText || status);

      if (/fail|error/i.test(stateText)) {
        throw new Error(`Import gagal: ${JSON.stringify(status)}`);
      }

      if (/ready|done|complete|success/i.test(stateText) || templateId) {
        return {
          creator: 'PutraMods',
          source: 'api',
          jobId,
          templateId: templateId ? String(templateId) : null,
          editorUrl: templateId ? `${CONFIG.baseUrl}/id/t/${templateId}` : null,
          title: status?.title || status?.name || status?.template?.title || null,
          status
        };
      }

      await sleep(pollIntervalMs);
    }

    throw new Error(`Timeout polling /api/imports/${jobId}`);
  }

  // =========================================================================
  // C. SCRAPE HOME (DOM PUPPETEER) & FUNGSI PENCARIAN
  // =========================================================================
  async scrollToLoadCards({ maxScrolls = 4, scrollDelayMs = 1200 } = {}) {
    const page = await this.ensurePage();
    let prevCount = 0;

    for (let i = 0; i < maxScrolls; i++) {
      const count = await page.$$eval(SELECTORS.card, (els) => els.length);
      this.log(`Scroll #${i + 1} -> ${count} kartu`);
      if (i > 0 && count === prevCount) break;
      prevCount = count;

      await page.evaluate(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      });
      await sleep(scrollDelayMs);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  async switchCatalogTab(tabLabel = 'Public') {
    const page = await this.ensurePage();
    const ok = await page.evaluate((label) => {
      const btn = Array.from(document.querySelectorAll('button')).find(
        (b) => b.textContent.trim().toLowerCase() === label.toLowerCase()
      );
      if (btn) {
        btn.click();
        return true;
      }
      return false;
    }, tabLabel);
    if (ok) await sleep(800);
    return ok;
  }

  async getHome({
    category = 'all',
    tab = 'Public',
    maxScrolls = 4,
    scrollDelayMs = 1200
  } = {}) {
    const page = await this.ensurePage();
    const url = resolveCategoryUrl(category);

    this.log(`Scrape Home: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2' });
    await this.dismissPromoIfAny();

    if (tab && tab.toLowerCase() !== 'public') {
      await this.switchCatalogTab(tab);
    }

    await page.waitForSelector(SELECTORS.card, { timeout: 15000 }).catch(() => null);
    if (maxScrolls > 0) {
      await this.scrollToLoadCards({ maxScrolls, scrollDelayMs });
    }

    const scraped = await page.evaluate(
      (sel, baseUrl) => {
        const toAbsUrl = (v) => {
          if (!v) return null;
          if (/^https?:\/\//i.test(v)) return v;
          return `${baseUrl}${v.startsWith('/') ? '' : '/'}${v}`;
        };

        const parseLikes = (aria) => {
          if (!aria) return 0;
          const m = aria.match(/(\d[\d.,]*)\s*suka/i);
          return m ? parseInt(m[1].replace(/[.,]/g, ''), 10) || 0 : 0;
        };

        const cards = Array.from(document.querySelectorAll(sel.card)).map((card, index) => {
          const link = card.querySelector(sel.cardLink);
          const img = card.querySelector(sel.cardCover);
          const likeBtn = card.querySelector(sel.cardLikeBtn);
          const href = link?.getAttribute('href') || null;
          const id = card.getAttribute('data-id') || null;
          const isPack =
            card.classList.contains(sel.cardPackClass) || (href || '').includes('/p/');
          const title = (link?.textContent || img?.getAttribute('alt') || '')
            .replace(/\s+/g, ' ')
            .trim();
          const rawText = (card.innerText || '').replace(/\s+/g, ' ').trim();
          const photoMatch = rawText.match(/(\d+)\s*foto/i);

          return {
            index,
            id,
            type: isPack ? 'pack' : 'template',
            title,
            url: toAbsUrl(href),
            editorUrl: id ? `${baseUrl}/id/${isPack ? 'p' : 't'}/${id}` : toAbsUrl(href),
            coverUrl: img?.getAttribute('src') ? toAbsUrl(img.getAttribute('src')) : null,
            previewUrl: toAbsUrl(card.getAttribute('data-preview-src')),
            previewFallbackUrl: toAbsUrl(card.getAttribute('data-preview-fallback')),
            likes: parseLikes(likeBtn?.getAttribute('aria-label') || ''),
            photoCount: photoMatch ? parseInt(photoMatch[1], 10) : null,
            rawText
          };
        });

        return {
          title: document.title,
          url: window.location.href,
          h1: document.querySelector('h1')?.textContent.trim() || null,
          totalTemplates: cards.length,
          templates: cards
        };
      },
      SELECTORS,
      CONFIG.baseUrl
    );

    return {
      creator: 'PutraMods',
      category,
      tab,
      scrapedAt: new Date().toISOString(),
      ...scraped
    };
  }

  /**
   * Pencarian template: mendukung filter keyword, ID, kategori, jumlah foto,
   * jumlah suka, dan pengurutan (karena situs tidak punya input search bawaan).
   */
  async searchTemplates(
    query = '',
    {
      category = 'all',
      maxScrolls = 6,
      type = null,
      minPhotos = null,
      maxPhotos = null,
      minLikes = 0,
      sortBy = 'default',
      limit = 30
    } = {}
  ) {
    const home = await this.getHome({ category, maxScrolls });
    const q = String(query || '').trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    let results = home.templates.filter((tpl) => {
      if (type && tpl.type !== type) return false;
      if (minPhotos !== null && (tpl.photoCount === null || tpl.photoCount < minPhotos)) {
        return false;
      }
      if (maxPhotos !== null && (tpl.photoCount === null || tpl.photoCount > maxPhotos)) {
        return false;
      }
      if (minLikes > 0 && tpl.likes < minLikes) return false;
      if (!tokens.length) return true;

      const haystack = `${tpl.id || ''} ${tpl.title || ''} ${tpl.rawText || ''} ${tpl.type}`.toLowerCase();
      return tokens.every((tk) => haystack.includes(tk));
    });

    if (sortBy === 'likes') {
      results.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === 'title') {
      results.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'photos') {
      results.sort((a, b) => (a.photoCount || 0) - (b.photoCount || 0));
    }

    if (limit > 0) {
      results = results.slice(0, limit);
    }

    return {
      creator: 'PutraMods',
      query,
      category,
      totalScanned: home.totalTemplates,
      totalMatched: results.length,
      results
    };
  }

  // =========================================================================
  // D. IMPORT PRESET / LINK VIA BROWSER (PUPPETEER)
  // =========================================================================
  async importPresetViaBrowser(presetOrVideoUrl, { timeoutMs = this.options.importTimeout } = {}) {
    if (!presetOrVideoUrl) throw new Error('URL preset/video wajib diisi.');
    const page = await this.ensurePage();

    this.log(`Import preset via browser: ${presetOrVideoUrl}`);
    await page.goto(resolveCategoryUrl('all'), { waitUntil: 'networkidle2' });
    await this.dismissPromoIfAny();
    await page.waitForSelector(SELECTORS.urlInput);

    let importJobId = null;
    let resolvedTemplateId = null;
    let resolvedTitle = null;
    const discoveredEndpoints = new Set();

    const onResponse = async (res) => {
      const url = res.url();
      if (url.includes('/api/')) discoveredEndpoints.add(url);

      if (url.includes('/api/imports') && res.status() < 400) {
        try {
          const json = await res.json();
          if (json?.id && !url.endsWith(`/api/imports/${json.id}`)) {
            importJobId = json.id;
          }
          const tid = json?.templateId || json?.template_id || json?.template?.id;
          if (tid) resolvedTemplateId = String(tid);
          const ttl = json?.title || json?.name || json?.template?.title;
          if (ttl) resolvedTitle = ttl;
        } catch (_) {}
      }

      if (url.includes('kind=mine&mine=')) {
        const m = url.match(/mine=(\d+)/);
        if (m) resolvedTemplateId = m[1];
      }
    };

    page.on('response', onResponse);

    await page.click(SELECTORS.urlInput, { clickCount: 3 });
    await page.type(SELECTORS.urlInput, presetOrVideoUrl, { delay: 15 });
    await page.click(SELECTORS.urlSubmitBtn);

    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (resolvedTemplateId) break;

      const cardInfo = await page.evaluate(() => {
        const link = Array.from(document.querySelectorAll('a')).find((el) =>
          /pakai template/i.test(el.textContent || '')
        );
        if (!link) return null;
        return {
          href: link.getAttribute('href') || '',
          text: link.closest('div, article, section')?.innerText || ''
        };
      });

      if (cardInfo?.href) {
        const match = cardInfo.href.match(/\/t\/(\d+)/);
        if (match) {
          resolvedTemplateId = match[1];
          break;
        }
      }

      await sleep(1500);
    }

    page.off('response', onResponse);

    if (!resolvedTemplateId) {
      throw new Error('Timeout menunggu template ID selesai diimpor.');
    }

    return {
      creator: 'PutraMods',
      source: 'browser',
      importJobId,
      templateId: resolvedTemplateId,
      title: resolvedTitle,
      editorUrl: `${CONFIG.baseUrl}/id/t/${resolvedTemplateId}`,
      discoveredEndpoints: Array.from(discoveredEndpoints)
    };
  }

  // =========================================================================
  // E. BUKA EDITOR & INSPEKSI PRESET (SLOT MEDIA, AM-PACK, & STATUS)
  // =========================================================================
  async openTemplate(idOrUrl, { captureNetwork = true } = {}) {
    const page = await this.ensurePage();
    const url = resolveTemplateUrl(idOrUrl);
    const mediaAssets = [];
    let amPackUrl = null;

    const onResponse = (res) => {
      const resUrl = res.url();
      if (resUrl.includes('/am-pack')) amPackUrl = resUrl;
      if (resUrl.includes('/am/media/slot-')) mediaAssets.push(resUrl);
    };

    if (captureNetwork) page.on('response', onResponse);

    this.log(`Membuka editor: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.waitForSelector(SELECTORS.playerModal, { timeout: this.options.defaultTimeout });
    await sleep(1500);

    if (captureNetwork) page.off('response', onResponse);

    const info = await this.getEditorInfo();
    return {
      ...info,
      amPackUrl,
      originalSlotMediaUrls: Array.from(new Set(mediaAssets))
    };
  }

  async getEditorInfo() {
    const page = await this.ensurePage();
    return page.evaluate((sel) => {
      const modal = document.querySelector(sel.playerModal);
      const modalText = modal?.innerText || '';

      const slots = Array.from(document.querySelectorAll(sel.slotButtons)).map((btn, idx) => {
        const img = btn.querySelector('img');
        const vid = btn.querySelector('video');
        return {
          index: idx,
          slotNumber: idx + 1,
          ariaLabel: btn.getAttribute('aria-label') || '',
          hasMedia: Boolean(img || vid),
          mediaSrc: img?.getAttribute('src') || vid?.getAttribute('src') || null,
          disabled: Boolean(btn.disabled)
        };
      });

      const exportBtn = document.querySelector(sel.exportBtn);
      const playBtn = document.querySelector(sel.playBtn);
      const mediaCounterMatch = modalText.match(/(\d+)\s*dari\s*(\d+)/i);
      const noticeMatch = modalText.match(/Preview ini perlu dibuka[^\n]+/i);

      return {
        url: window.location.href,
        title: document.title,
        totalSlots: slots.length,
        filledSlots: slots.filter((s) => s.hasMedia).length,
        mediaCounterText: mediaCounterMatch ? mediaCounterMatch[0] : null,
        slots,
        exportDisabled: exportBtn ? Boolean(exportBtn.disabled) : true,
        exportLabel: document.querySelector(sel.exportLabel)?.textContent.trim() || null,
        playDisabled: playBtn ? Boolean(playBtn.disabled) : true,
        previewNotice: noticeMatch ? noticeMatch[0] : null
      };
    }, SELECTORS);
  }

  // =========================================================================
  // F. FUNGSI GANTI FOTO SESUAI SLOT PRESET
  // =========================================================================
  /**
   * Mengganti satu slot spesifik (0-based) menggunakan menu "Ganti foto" atau fileChooser.
   */
  async replaceSingleSlot(slotIndex, filePath, { cropZoom = null } = {}) {
    const page = await this.ensurePage();
    const absPath = path.resolve(filePath);
    if (!fs.existsSync(absPath)) {
      throw new Error(`File foto tidak ditemukan: ${absPath}`);
    }

    const slotBtns = await page.$$(SELECTORS.slotButtons);
    if (!slotBtns[slotIndex]) {
      throw new Error(`Slot #${slotIndex + 1} tidak ada (total slot: ${slotBtns.length}).`);
    }

    const hasMedia = await page.evaluate(
      (btn) => Boolean(btn.querySelector('img, video')),
      slotBtns[slotIndex]
    );

    this.log(`Ganti Slot #${slotIndex + 1} -> ${path.basename(absPath)} (hasMedia=${hasMedia})`);

    if (hasMedia) {
      await slotBtns[slotIndex].click();
      await sleep(350);

      const [fileChooser] = await Promise.all([
        page.waitForFileChooser({ timeout: 5000 }).catch(() => null),
        page.evaluate(() => {
          const btn = Array.from(document.querySelectorAll('div.slot-menu button, button')).find(
            (b) => /ganti foto/i.test(b.textContent || '')
          );
          if (btn) btn.click();
        })
      ]);

      if (fileChooser) {
        await fileChooser.accept([absPath]);
      } else {
        const input = await page.$(SELECTORS.fileInput);
        if (!input) throw new Error('Input file #file tidak ditemukan.');
        await input.uploadFile(absPath);
      }
    } else {
      const [fileChooser] = await Promise.all([
        page.waitForFileChooser({ timeout: 5000 }).catch(() => null),
        slotBtns[slotIndex].click()
      ]);

      if (fileChooser) {
        await fileChooser.accept([absPath]);
      } else {
        const input = await page.$(SELECTORS.fileInput);
        if (!input) throw new Error('Input file #file tidak ditemukan.');
        await input.uploadFile(absPath);
      }
    }

    await sleep(1200);

    if (cropZoom !== null) {
      await this.setCropZoom(cropZoom);
    }

    return this.getEditorInfo();
  }

  /**
   * Mengganti SEMUA foto sesuai jumlah slot preset secara otomatis.
   * Mendukung:
   *  - mode 'auto'   : pakai upload multiple via input#file jika slot masih kosong,
   *                    lalu fallback per-slot jika belum terisi penuh
   *  - mode 'batch'  : upload sekaligus via input#file[multiple]
   *  - mode 'perslot': klik dan ganti satu per satu dari Slot 1..N
   */
  async replacePhotosForPreset(
    photos,
    { mode = 'auto', cropZoom = null, perSlotDelayMs = 800 } = {}
  ) {
    const page = await this.ensurePage();
    await page.waitForSelector(SELECTORS.playerModal);

    const before = await this.getEditorInfo();
    const targetFiles = normalizePhotoInputList(photos, before.totalSlots);

    this.log(
      `Preset memiliki ${before.totalSlots} slot. Memasukkan ${targetFiles.length} foto (mode=${mode}).`
    );

    if (mode === 'batch' || (mode === 'auto' && before.filledSlots === 0)) {
      const input = await page.$(SELECTORS.fileInput);
      if (input) {
        await input.uploadFile(...targetFiles);
        await sleep(2000);
      }
    }

    const afterBatch = await this.getEditorInfo();
    const needPerSlot =
      mode === 'perslot' ||
      (mode === 'auto' && afterBatch.totalSlots > 0 && afterBatch.filledSlots < afterBatch.totalSlots);

    if (needPerSlot) {
      for (let i = 0; i < targetFiles.length; i++) {
        await this.replaceSingleSlot(i, targetFiles[i], { cropZoom });
        if (perSlotDelayMs > 0) await sleep(perSlotDelayMs);
      }
    } else if (cropZoom !== null) {
      await this.setCropZoom(cropZoom);
    }

    const finalInfo = await this.getEditorInfo();
    return {
      creator: 'PutraMods',
      requestedPhotos: targetFiles,
      ...finalInfo
    };
  }

  async setCropZoom(value = 1) {
    const page = await this.ensurePage();
    return page.evaluate(
      (sel, val) => {
        const range = document.querySelector(sel);
        if (!range) return false;
        range.value = String(val);
        range.dispatchEvent(new Event('input', { bubbles: true }));
        range.dispatchEvent(new Event('change', { bubbles: true }));

        const applyBtn = Array.from(document.querySelectorAll('button')).find(
          (b) => b.offsetParent !== null && /^terapkan$/i.test(b.textContent.trim())
        );
        if (applyBtn) applyBtn.click();
        return true;
      },
      SELECTORS.cropZoomRange,
      value
    );
  }

  // =========================================================================
  // G. EXPORT & RENDER MP4 (PUPPETEER)
  // =========================================================================
  async configureExport({ resolution = '1080p', fps = 'native', where = 'device' } = {}) {
    const page = await this.ensurePage();

    const clickRadio = async (selector) => {
      if (!selector) return false;
      return page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return false;
        el.click();
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return true;
      }, selector);
    };

    const resKey = String(resolution).toLowerCase();
    const fpsKey = String(fps).toLowerCase();
    const whereKey = String(where).toLowerCase();

    return {
      resolution: await clickRadio(SELECTORS.exportRes[resKey] || SELECTORS.exportRes['1080p']),
      fps: await clickRadio(SELECTORS.exportFps[fpsKey] || SELECTORS.exportFps.native),
      where: await clickRadio(SELECTORS.exportWhere[whereKey] || SELECTORS.exportWhere.device)
    };
  }

  async exportVideo({
    resolution = '720p',
    fps = 'native',
    where = 'device', // 'device' atau 'cloud'
    outputFileName = null,
    timeoutMs = this.options.renderTimeout,
    onProgress = null
  } = {}) {
    const page = await this.ensurePage();
    const info = await this.getEditorInfo();

    if (info.exportDisabled) {
      throw new Error(
        `Tombol Export masih disabled (terisi ${info.filledSlots}/${info.totalSlots}). ` +
          (info.previewNotice ? `Pesan situs: "${info.previewNotice}"` : '')
      );
    }

    ensureDir(this.options.downloadDir);
    const filesBefore = new Set(fs.readdirSync(this.options.downloadDir));

    // Buka modal pengaturan Export
    await page.click(SELECTORS.exportBtn);
    await sleep(600);

    const applied = await this.configureExport({ resolution, fps, where });
    this.log('Opsi export:', applied);
    await sleep(300);

    // Klik konfirmasi "Export MP4"
    const clickedExportMp4 = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(
        (b) => b.offsetParent !== null && /export mp4/i.test(b.textContent || '')
      );
      if (btn && !btn.disabled) {
        btn.click();
        return true;
      }
      return false;
    });
    this.log('Klik Export MP4:', clickedExportMp4);

    // Tunggu sampai div#export-result tampil & a#download-export memiliki href
    const start = Date.now();
    let ready = false;
    let lastProgress = '';

    while (Date.now() - start < timeoutMs) {
      const state = await page.evaluate((sel) => {
        const resultCard = document.querySelector(sel.exportResultCard);
        const dlBtn = document.querySelector(sel.downloadBtn);
        const fab = document.querySelector(sel.exportFab);
        const progressEl = document.querySelector(
          '[role="progressbar"], .export-progress, #export-status'
        );

        const isVisible = (el) =>
          Boolean(el && el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');

        return {
          resultVisible: isVisible(resultCard),
          hasHref: Boolean(dlBtn && (dlBtn.getAttribute('href') || dlBtn.href)),
          errorText:
            resultCard && /gagal|error/i.test(resultCard.innerText || '')
              ? resultCard.innerText.replace(/\s+/g, ' ').trim()
              : null,
          progress: (progressEl?.innerText || fab?.innerText || '')
            .replace(/\s+/g, ' ')
            .trim()
        };
      }, SELECTORS);

      if (state.progress && state.progress !== lastProgress) {
        lastProgress = state.progress;
        if (typeof onProgress === 'function') onProgress(state.progress);
        this.log('Progress render:', state.progress);
      }

      if (state.errorText) {
        throw new Error(`Render gagal: ${state.errorText}`);
      }

      if (state.resultVisible && state.hasHref) {
        ready = true;
        break;
      }

      await sleep(1500);
    }

    if (!ready) {
      throw new Error(`Timeout menunggu hasil render (${Math.round(timeoutMs / 1000)}s).`);
    }

    const fileName = outputFileName
      ? outputFileName.endsWith('.mp4')
        ? outputFileName
        : `${outputFileName}.mp4`
      : `${sanitizeFileName(info.title)}-${Date.now()}.mp4`;
    const outputPath = path.join(this.options.downloadDir, fileName);

    // Prioritas 1: ambil blob/URL hasil render langsung dari browser context ke disk
    const savedBlob = await this._saveExportBlob(outputPath);
    if (savedBlob) {
      return {
        creator: 'PutraMods',
        success: true,
        method: 'blob-fetch',
        outputPath,
        sizeBytes: fs.statSync(outputPath).size
      };
    }

    // Prioritas 2: klik tombol "Simpan" (a#download-export) via CDP download
    await page.click(SELECTORS.downloadBtn);
    const downloadedPath = await this._waitForDownload(filesBefore, 60000);
    if (!downloadedPath) {
      throw new Error('File hasil render tidak ditemukan di folder download.');
    }

    return {
      creator: 'PutraMods',
      success: true,
      method: 'cdp-download',
      outputPath: downloadedPath,
      sizeBytes: fs.statSync(downloadedPath).size
    };
  }

  async _saveExportBlob(outputPath) {
    const page = await this.ensurePage();
    try {
      const base64 = await page.evaluate(async (sel) => {
        const dl = document.querySelector(sel);
        const href = dl?.getAttribute('href') || dl?.href;
        if (!href) return null;

        const res = await fetch(href);
        if (!res.ok) return null;
        const blob = await res.blob();

        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const raw = String(reader.result || '');
            const idx = raw.indexOf(',');
            resolve(idx >= 0 ? raw.slice(idx + 1) : raw);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }, SELECTORS.downloadBtn);

      if (!base64) return false;
      fs.writeFileSync(outputPath, Buffer.from(base64, 'base64'));
      return true;
    } catch (err) {
      this.log('Blob fetch gagal, fallback ke CDP download:', err.message);
      return false;
    }
  }

  async _waitForDownload(filesBefore, timeoutMs = 60000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const added = fs
        .readdirSync(this.options.downloadDir)
        .filter((f) => !filesBefore.has(f) && !f.endsWith('.crdownload') && !f.endsWith('.tmp'));
      if (added.length > 0) {
        return path.join(this.options.downloadDir, added[0]);
      }
      await sleep(1000);
    }
    return null;
  }

  // =========================================================================
  // H. PIPELINE LENGKAP: IMPORT PRESET -> BUKA -> GANTI FOTO -> EXPORT MP4
  // =========================================================================
  async runPresetPipeline({
    presetUrlOrId,
    photos = [],
    photoMode = 'auto',
    cropZoom = null,
    resolution = '720p',
    fps = 'native',
    where = 'device',
    outputFileName = null,
    onProgress = null
  }) {
    let targetTemplateId = extractTemplateId(presetUrlOrId);
    let importResult = null;

    if (!targetTemplateId) {
      importResult = await this.importPresetViaBrowser(presetUrlOrId);
      targetTemplateId = importResult.templateId;
    }

    const editorBefore = await this.openTemplate(targetTemplateId);
    const editorAfterPhotos =
      photos.length > 0
        ? await this.replacePhotosForPreset(photos, { mode: photoMode, cropZoom })
        : editorBefore;

    const exportResult = await this.exportVideo({
      resolution,
      fps,
      where,
      outputFileName,
      onProgress
    });

    return {
      creator: 'PutraMods',
      templateId: targetTemplateId,
      importResult,
      editorBefore,
      editorAfterPhotos,
      exportResult
    };
  }

  async screenshot(filePath = 'debug.png', fullPage = false) {
    const page = await this.ensurePage();
    const abs = path.resolve(filePath);
    ensureDir(path.dirname(abs));
    await page.screenshot({ path: abs, fullPage });
    return abs;
  }
}

// ---------------------------------------------------------------------------
// Ekspor Modul
// ---------------------------------------------------------------------------
module.exports = {
  creator: 'PutraMods',
  CONFIG,
  SELECTORS,
  TemplateViralClient
};

// ---------------------------------------------------------------------------
// Runner Langsung (CLI)
// node templateviral.js
// ---------------------------------------------------------------------------
if (require.main === module) {
  (async () => {
    const client = new TemplateViralClient({
      headless: false, // Gunakan Chrome penuh agar preview WASM & tombol Export aktif
      debug: true
    });

    try {
      await client.init();

      // 1. Ambil katalog Home
      const home = await client.getHome({ category: 'all', maxScrolls: 2 });
      console.log(`Home loaded: ${home.totalTemplates} template.`);

      // 2. Cari template
      const search = await client.searchTemplates('drop', {
        category: 'all',
        maxScrolls: 2,
        sortBy: 'likes',
        limit: 5
      });
      console.log(`Search matched: ${search.totalMatched} template.`);

      // 3. Jalankan full pipeline preset Alight Motion -> ganti 4 foto -> export MP4
      //    (sesuaikan path foto lokal kamu sebelum menjalankan export)
      const presetUrl =
        'https://alightcreative.com/am/share/u/XgIgbXekj0Mn4P9xR0bf2Ivgjup1/p/pcH9uSmva2-7b4a5635b7137298';

      const imported = await client.importPresetViaBrowser(presetUrl);
      console.log('Imported:', imported);

      const editor = await client.openTemplate(imported.templateId);
      console.log(`Editor terbuka: ${editor.url} (${editor.totalSlots} slot)`);

      const localPhotos = ['./1.jpg', './2.jpg', './3.jpg', './4.jpg'];
      const allExist = localPhotos.every((p) => fs.existsSync(path.resolve(p)));

      if (allExist) {
        await client.replacePhotosForPreset(localPhotos, { mode: 'auto' });
        const exported = await client.exportVideo({
          resolution: '720p',
          fps: 'native',
          where: 'device', // ubah ke 'cloud' jika ingin render via Cloud beta
          outputFileName: `preset-${imported.templateId}.mp4`,
          onProgress: (p) => console.log('[PROGRESS]', p)
        });
        console.log('Export selesai:', exported);
      } else {
        console.log(
          'Siapkan file ./1.jpg, ./2.jpg, ./3.jpg, ./4.jpg lalu jalankan ulang untuk ganti foto & export.'
        );
      }
    } catch (err) {
      console.error('Error:', err.message);
    } finally {
      await client.close();
    }
  })();
}
