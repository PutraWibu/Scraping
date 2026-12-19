/**
ᘎ 𝗡𝗮𝗺𝗲 : Template Viral Scraper
ᘎ 𝗖𝗿𝗲𝗮𝘁𝗼𝗿 : Rin imup
ᘎ 𝗕𝗮𝘀𝗲 : https://templateviral(.)web(.)id/id
ᘎ 𝗦𝘂𝗺𝗯𝗲𝗿 : https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m
✎ 𝗡𝗼𝘁𝗲 : Eror? fix sendiri ya
‎**/

const axios = require('axios');
const cheerio = require('cheerio');
const { URL } = require('url');

const creator = 'Rin imup';
const source = 'https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m';

const BASE_URL = 'https://templateviral.web.id/id';
const ORIGIN_URL = 'https://templateviral.web.id';
const sampleInput = {
  url: 'https://templateviral.web.id/id',
  category: 'all',
  query: '',
  limit: 30,
  includeDetails: true
};

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
];

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildHeaders(ua, referer = ORIGIN_URL, isJson = false) {
  const headers = {
    'User-Agent': ua,
    'Accept': isJson ? 'application/json, text/plain, */*' : 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'Referer': referer,
    'Origin': ORIGIN_URL,
    'Sec-Fetch-Dest': isJson ? 'empty' : 'document',
    'Sec-Fetch-Mode': isJson ? 'cors' : 'navigate',
    'Sec-Fetch-Site': 'same-origin',
    'Sec-Ch-Ua': '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
    'Sec-Ch-Ua-Mobile': '?0',
    'Sec-Ch-Ua-Platform': '"Windows"',
    'Upgrade-Insecure-Requests': '1'
  };
  if (isJson) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

function createCookieStore() {
  const cookies = new Map();
  let toughJar = null;
  try {
    const tough = require('tough-cookie');
    if (tough && tough.CookieJar) {
      toughJar = new tough.CookieJar();
    }
  } catch (_) {
    toughJar = null;
  }

  function recordSetCookie(setCookieHeader, targetUrl) {
    if (!setCookieHeader) return;
    const list = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
    for (const raw of list) {
      if (!raw || typeof raw !== 'string') continue;
      const firstPart = raw.split(';')[0].trim();
      const eqIdx = firstPart.indexOf('=');
      if (eqIdx <= 0) continue;
      const name = firstPart.slice(0, eqIdx).trim();
      const value = firstPart.slice(eqIdx + 1).trim();
      cookies.set(name, value);
      if (toughJar) {
        try {
          toughJar.setCookieSync(raw, targetUrl || ORIGIN_URL);
        } catch (_) {}
      }
    }
  }

  function getCookieHeader(targetUrl) {
    if (toughJar && targetUrl) {
      try {
        const jarStr = toughJar.getCookieStringSync(targetUrl);
        if (jarStr) return jarStr;
      } catch (_) {}
    }
    if (cookies.size === 0) return '';
    return Array.from(cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }

  return { recordSetCookie, getCookieHeader };
}

function isChallengeOrErrorHtml(html, status) {
  if (!html || typeof html !== 'string') return true;
  if (status === 403 || status === 429 || status >= 500) return true;
  const lower = html.toLowerCase();
  if (
    lower.includes('just a moment...') ||
    lower.includes('cf-browser-verification') ||
    lower.includes('enable javascript and cookies to continue') ||
    (lower.includes('access denied') && html.length < 2500)
  ) {
    return true;
  }
  return false;
}

async function fetchWithRetry(targetUrl, cookieStore, opts = {}) {
  const maxRetries = opts.maxRetries || 3;
  const referer = opts.referer || ORIGIN_URL;
  const isJson = Boolean(opts.isJson);
  const timeout = opts.timeout || 15000;
  let lastResponse = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const ua = USER_AGENTS[attempt % USER_AGENTS.length];
    const headers = buildHeaders(ua, referer, isJson);
    const cookieStr = cookieStore.getCookieHeader(targetUrl);
    if (cookieStr) {
      headers['Cookie'] = cookieStr;
    }

    try {
      const res = await axios.get(targetUrl, {
        headers,
        timeout,
        validateStatus: () => true,
        responseType: isJson ? 'json' : 'text'
      });

      if (res && res.headers && res.headers['set-cookie']) {
        cookieStore.recordSetCookie(res.headers['set-cookie'], targetUrl);
      }

      lastResponse = res;
      const bodyStr = typeof res.data === 'string' ? res.data : JSON.stringify(res.data || '');

      if (res.status === 200 && bodyStr && !isChallengeOrErrorHtml(bodyStr, res.status)) {
        return res;
      }

      if (attempt < maxRetries - 1) {
        await sleep(600 * (attempt + 1));
      }
    } catch (err) {
      if (attempt < maxRetries - 1) {
        await sleep(600 * (attempt + 1));
      } else {
        throw err;
      }
    }
  }

  return lastResponse;
}

function normalizeUrl(href, base = ORIGIN_URL) {
  if (!href || typeof href !== 'string') return null;
  const trimmed = href.trim();
  if (!trimmed || trimmed.startsWith('javascript:') || trimmed.startsWith('mailto:') || trimmed.startsWith('#')) {
    return null;
  }
  try {
    const resolved = new URL(trimmed, base);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return resolved.toString();
  } catch (_) {
    return null;
  }
}

function inferCategoryFromUrl(u, title = '') {
  const combined = `${u} ${title}`.toLowerCase();
  if (combined.includes('/alight-motion') || combined.includes('alight motion') || combined.includes('preset')) {
    return 'alight-motion';
  }
  if (combined.includes('/capcut') || combined.includes('capcut')) {
    return 'capcut';
  }
  return 'general';
}

function isStaticOrNoiseUrl(u) {
  if (!u || typeof u !== 'string') return true;
  const lower = u.toLowerCase();
  if (
    lower.includes('favicon.png') ||
    lower.includes('social-card.png') ||
    lower.includes('cloudflareinsights.com') ||
    lower.includes('schema.org') ||
    lower.includes('/privacy') ||
    lower.includes('/terms') ||
    lower.includes('/how-it-works') ||
    lower.includes('/auth/')
  ) {
    return true;
  }
  return false;
}

function extractTokensAndAssets(html, pageUrl) {
  const $ = cheerio.load(html || '');
  const tokens = {};
  $('meta').each((_, el) => {
    const name = $(el).attr('name') || $(el).attr('property') || '';
    const content = $(el).attr('content') || '';
    if (name && content && /csrf|token|nonce|build|version|app-id/i.test(name)) {
      tokens[name] = content;
    }
  });

  const scripts = [];
  $('script[src]').each((_, el) => {
    const src = normalizeUrl($(el).attr('src'), pageUrl);
    if (src && !isStaticOrNoiseUrl(src)) {
      scripts.push(src);
    }
  });

  const jsonLd = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).html();
    if (!raw) return;
    try {
      jsonLd.push(JSON.parse(raw));
    } catch (_) {}
  });

  return { tokens, scripts: Array.from(new Set(scripts)), jsonLd };
}

function parseTemplatesFromHtml(html, pageUrl) {
  const $ = cheerio.load(html || '');
  const templatesMap = new Map();
  const pages = new Set();

  $('a[href]').each((_, el) => {
    const abs = normalizeUrl($(el).attr('href'), pageUrl);
    if (!abs || isStaticOrNoiseUrl(abs)) return;
    const parsed = new URL(abs);
    if (!parsed.hostname.includes('templateviral.web.id')) return;

    const text = $(el).text().replace(/\s+/g, ' ').trim();
    const matchTpl = parsed.pathname.match(/\/(?:id\/)?t\/([^/?#]+)/i);

    if (matchTpl) {
      const id = decodeURIComponent(matchTpl[1]);
      const existing = templatesMap.get(id) || {
        id,
        title: '',
        category: inferCategoryFromUrl(abs, text),
        url: abs,
        coverUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/cover`,
        previewUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/preview`
      };
      if (text && !existing.title) {
        existing.title = text;
      }
      templatesMap.set(id, existing);
    } else if (parsed.pathname !== '/' && parsed.pathname !== '/id') {
      pages.add(abs);
    }
  });

  return {
    templates: Array.from(templatesMap.values()),
    pages: Array.from(pages)
  };
}

function extractEmbeddedDataFromScripts(scriptTexts) {
  const extractedItems = [];
  const apiEndpoints = new Set();

  for (const code of scriptTexts) {
    if (!code || typeof code !== 'string') continue;

    const endpointMatches = code.match(/\/api\/[a-zA-Z0-9_\-/${}.?&=%]+/g) || [];
    for (const ep of endpointMatches) {
      if (!ep.includes('${')) {
        apiEndpoints.add(`${ORIGIN_URL}${ep.startsWith('/') ? '' : '/'}${ep}`);
      } else {
        const cleanBase = ep.split('${')[0];
        if (cleanBase && cleanBase.startsWith('/api/')) {
          apiEndpoints.add(`${ORIGIN_URL}${cleanBase}`);
        }
      }
    }

    const jsonArrayRegex = /\[\s*\{\s*"id"\s*:\s*"?[^",}]+"?\s*,\s*"title"\s*:\s*"[^"]+"/g;
    let m;
    while ((m = jsonArrayRegex.exec(code)) !== null) {
      const startIdx = m.index;
      let bracketDepth = 0;
      let endIdx = -1;
      for (let i = startIdx; i < Math.min(code.length, startIdx + 200000); i++) {
        const ch = code[i];
        if (ch === '[') bracketDepth++;
        else if (ch === ']') {
          bracketDepth--;
          if (bracketDepth === 0) {
            endIdx = i + 1;
            break;
          }
        }
      }
      if (endIdx > startIdx) {
        const candidateSlice = code.slice(startIdx, endIdx);
        try {
          const arr = JSON.parse(candidateSlice);
          if (Array.isArray(arr) && arr.length > 0 && arr[0] && (arr[0].title || arr[0].name)) {
            for (const item of arr) {
              if (!item || typeof item !== 'object') continue;
              const id = String(item.id || item.slug || '');
              const title = String(item.title || item.name || '').trim();
              if (id || title) {
                extractedItems.push({
                  id: id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  title,
                  category: String(item.category || item.type || inferCategoryFromUrl('', title)),
                  url: id ? `${BASE_URL}/t/${encodeURIComponent(id)}` : BASE_URL,
                  coverUrl: id ? `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/cover` : null,
                  previewUrl: id ? `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/preview` : null
                });
              }
            }
          }
        } catch (_) {}
      }
    }
  }

  return {
    embeddedTemplates: extractedItems,
    discoveredApiPaths: Array.from(apiEndpoints)
  };
}

async function runSandboxTier(html, pageUrl) {
  let jsdomMod = null;
  let vmMod = null;
  try {
    jsdomMod = require('jsdom');
  } catch (_) {
    jsdomMod = null;
  }
  try {
    vmMod = require('vm');
  } catch (_) {
    vmMod = null;
  }

  if (!jsdomMod || !jsdomMod.JSDOM) {
    return { templates: [], pages: [] };
  }

  try {
    const { JSDOM, ResourceLoader } = jsdomMod;
    const loader = new ResourceLoader({
      userAgent: USER_AGENTS[0],
      strictSSL: false
    });

    const dom = new JSDOM(html, {
      url: pageUrl,
      referrer: ORIGIN_URL,
      runScripts: 'dangerously',
      resources: loader,
      pretendToBeVisual: true
    });

    await sleep(1500);

    let vmExtracted = [];
    if (vmMod && dom.window) {
      try {
        const ctx = vmMod.createContext({
          window: dom.window,
          document: dom.window.document,
          location: dom.window.location,
          navigator: dom.window.navigator
        });
        vmMod.runInContext(
          'window.__scrapedLinks = Array.from(document.querySelectorAll("a[href]")).map(a => ({ href: a.href, text: (a.textContent || "").trim() }));',
          ctx,
          { timeout: 2000 }
        );
        if (Array.isArray(dom.window.__scrapedLinks)) {
          vmExtracted = dom.window.__scrapedLinks;
        }
      } catch (_) {}
    }

    const serializedHtml = dom.serialize();
    dom.window.close();

    const parsed = parseTemplatesFromHtml(serializedHtml, pageUrl);
    for (const linkObj of vmExtracted) {
      const abs = normalizeUrl(linkObj.href, pageUrl);
      if (!abs || isStaticOrNoiseUrl(abs)) continue;
      const mTpl = abs.match(/\/(?:id\/)?t\/([^/?#]+)/i);
      if (mTpl) {
        const id = decodeURIComponent(mTpl[1]);
        if (!parsed.templates.some((t) => t.id === id)) {
          parsed.templates.push({
            id,
            title: linkObj.text || '',
            category: inferCategoryFromUrl(abs, linkObj.text || ''),
            url: abs,
            coverUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/cover`,
            previewUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/preview`
          });
        }
      }
    }

    return parsed;
  } catch (_) {
    return { templates: [], pages: [] };
  }
}

async function runHeadlessTier(targetUrl, inputObj) {
  let browser = null;
  const capturedItems = [];
  const capturedLinks = [];

  try {
    let puppeteer = null;
    try {
      const pe = require('puppeteer-extra');
      try {
        const stealth = require('puppeteer-extra-plugin-stealth');
        if (pe && pe.use && stealth) pe.use(stealth());
      } catch (_) {}
      puppeteer = pe;
    } catch (_) {}

    if (!puppeteer) {
      try {
        puppeteer = require('puppeteer-core');
      } catch (_) {}
    }
    if (!puppeteer) {
      try {
        puppeteer = require('puppeteer');
      } catch (_) {}
    }

    if (!puppeteer || typeof puppeteer.launch !== 'function') {
      return { templates: [], pages: [] };
    }

    const launchOpts = {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-zygote'
      ]
    };
    if (process.env.PUPPETEER_EXECUTABLE_PATH) {
      launchOpts.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
    }

    browser = await puppeteer.launch(launchOpts);
    const page = await browser.newPage();
    await page.setUserAgent(USER_AGENTS[0]);
    await page.setViewport({ width: 1280, height: 800 });

    page.on('response', async (res) => {
      try {
        const reqUrl = res.url();
        const ct = (res.headers()['content-type'] || '').toLowerCase();
        if (ct.includes('application/json') && res.status() === 200) {
          const jsonData = await res.json().catch(() => null);
          const list = Array.isArray(jsonData)
            ? jsonData
            : Array.isArray(jsonData && jsonData.items)
            ? jsonData.items
            : Array.isArray(jsonData && jsonData.templates)
            ? jsonData.templates
            : Array.isArray(jsonData && jsonData.data)
            ? jsonData.data
            : null;
          if (list) {
            for (const row of list) {
              if (!row || typeof row !== 'object') continue;
              const id = String(row.id || row.slug || '');
              const title = String(row.title || row.name || '').trim();
              if (id || title) {
                capturedItems.push({
                  id: id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                  title,
                  category: String(row.category || row.type || inferCategoryFromUrl(reqUrl, title)),
                  url: id ? `${BASE_URL}/t/${encodeURIComponent(id)}` : BASE_URL,
                  coverUrl: id ? `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/cover` : null,
                  previewUrl: id ? `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/preview` : null
                });
              }
            }
          }
        }
      } catch (_) {}
    });

    await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 22000 }).catch(() => {});
    await sleep(1200);

    if (inputObj && typeof inputObj.query === 'string' && inputObj.query.trim()) {
      const searchInput = await page.$('input[type="search"], input[placeholder*="Search"], input[placeholder*="Cari"], input');
      if (searchInput) {
        await searchInput.click();
        await searchInput.type(inputObj.query.trim(), { delay: 40 });
        await page.keyboard.press('Enter').catch(() => {});
        await sleep(1500);
      }
    }

    const domLinks = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('a[href]')).map((a) => ({
        href: a.href,
        text: (a.textContent || '').trim()
      }));
    }).catch(() => []);

    for (const l of domLinks) {
      capturedLinks.push(l);
    }

    const parsed = parseTemplatesFromHtml(await page.content().catch(() => ''), targetUrl);
    for (const l of capturedLinks) {
      const abs = normalizeUrl(l.href, targetUrl);
      if (!abs || isStaticOrNoiseUrl(abs)) continue;
      const mTpl = abs.match(/\/(?:id\/)?t\/([^/?#]+)/i);
      if (mTpl) {
        const id = decodeURIComponent(mTpl[1]);
        if (!parsed.templates.some((t) => t.id === id)) {
          parsed.templates.push({
            id,
            title: l.text || '',
            category: inferCategoryFromUrl(abs, l.text || ''),
            url: abs,
            coverUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/cover`,
            previewUrl: `${ORIGIN_URL}/api/t/${encodeURIComponent(id)}/preview`
          });
        }
      }
    }

    for (const item of capturedItems) {
      if (!parsed.templates.some((t) => t.id === item.id)) {
        parsed.templates.push(item);
      }
    }

    return parsed;
  } catch (_) {
    return { templates: [], pages: [] };
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

async function enrichTemplateDetails(templates, cookieStore, limitCount) {
  const slice = templates.slice(0, Math.min(limitCount, 12));
  const enriched = [];

  for (const tpl of slice) {
    const copy = { ...tpl };
    try {
      const res = await fetchWithRetry(tpl.url, cookieStore, {
        referer: BASE_URL,
        maxRetries: 2,
        timeout: 12000
      });
      if (res && res.status === 200 && typeof res.data === 'string') {
        const $ = cheerio.load(res.data);
        const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').text() || '';
        const ogDesc = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content') || '';
        const cleanTitle = ogTitle.replace(/\s*\|.*$/, '').trim();
        if (cleanTitle && (!copy.title || copy.title.length < 2)) {
          copy.title = cleanTitle;
        }
        if (ogDesc) {
          copy.description = ogDesc.trim();
        }
      }
    } catch (_) {}
    enriched.push(copy);
  }

  const remaining = templates.slice(slice.length);
  return [...enriched, ...remaining];
}

function deduplicateTemplates(items) {
  const seen = new Map();
  for (const item of items) {
    if (!item) continue;
    const key = (item.id || item.url || item.title || '').toString().trim().toLowerCase();
    if (!key) continue;
    if (!seen.has(key)) {
      seen.set(key, {
        id: item.id || key,
        title: (item.title || '').trim(),
        category: item.category || 'general',
        url: item.url || BASE_URL,
        coverUrl: item.coverUrl || null,
        previewUrl: item.previewUrl || null,
        ...(item.description ? { description: item.description } : {})
      });
    } else {
      const prev = seen.get(key);
      if (!prev.title && item.title) prev.title = item.title.trim();
      if (!prev.description && item.description) prev.description = item.description;
    }
  }
  return Array.from(seen.values());
}

async function scrape(input) {
  try {
    const cfg = input && typeof input === 'object' ? input : sampleInput;
    const targetUrl = normalizeUrl(cfg.url, BASE_URL) || BASE_URL;
    const categoryFilter = (cfg.category || 'all').toString().trim().toLowerCase();
    const searchQuery = (cfg.query || '').toString().trim().toLowerCase();
    const limit = typeof cfg.limit === 'number' && cfg.limit > 0 ? cfg.limit : 30;
    const includeDetails = cfg.includeDetails !== false;

    const cookieStore = createCookieStore();

    const mainRes = await fetchWithRetry(targetUrl, cookieStore, {
      referer: ORIGIN_URL,
      maxRetries: 3,
      timeout: 18000
    });

    if (!mainRes || typeof mainRes.data !== 'string' || mainRes.status !== 200) {
      return {
        ok: false,
        status: mainRes ? mainRes.status || 500 : 500,
        creator,
        source,
        data: {
          message: `Gagal mengambil halaman utama (${targetUrl}) dengan status ${mainRes ? mainRes.status : 'unknown'}.`
        }
      };
    }

    const html = mainRes.data;
    const { scripts, jsonLd } = extractTokensAndAssets(html, targetUrl);
    const htmlParsed = parseTemplatesFromHtml(html, targetUrl);

    let collectedTemplates = [...htmlParsed.templates];
    let collectedPages = new Set(htmlParsed.pages);

    const scriptTexts = [];
    for (const sUrl of scripts.slice(0, 4)) {
      try {
        const sRes = await fetchWithRetry(sUrl, cookieStore, {
          referer: targetUrl,
          maxRetries: 2,
          timeout: 15000
        });
        if (sRes && sRes.status === 200 && typeof sRes.data === 'string') {
          scriptTexts.push(sRes.data);
        }
      } catch (_) {}
    }

    const embedded = extractEmbeddedDataFromScripts(scriptTexts);
    collectedTemplates.push(...embedded.embeddedTemplates);

    if (collectedTemplates.length < 5) {
      const sandboxRes = await runSandboxTier(html, targetUrl);
      collectedTemplates.push(...sandboxRes.templates);
      for (const p of sandboxRes.pages) collectedPages.add(p);
    }

    if (collectedTemplates.length === 0) {
      const headlessRes = await runHeadlessTier(targetUrl, cfg);
      collectedTemplates.push(...headlessRes.templates);
      for (const p of headlessRes.pages) collectedPages.add(p);
    }

    let finalTemplates = deduplicateTemplates(collectedTemplates);

    if (categoryFilter && categoryFilter !== 'all') {
      finalTemplates = finalTemplates.filter((t) => t.category.toLowerCase().includes(categoryFilter));
    }
    if (searchQuery) {
      finalTemplates = finalTemplates.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery) ||
          t.id.toLowerCase().includes(searchQuery) ||
          t.category.toLowerCase().includes(searchQuery)
      );
    }

    finalTemplates = finalTemplates.slice(0, limit);

    if (includeDetails && finalTemplates.length > 0) {
      finalTemplates = await enrichTemplateDetails(finalTemplates, cookieStore, limit);
    }

    const siteInfo = {};
    for (const block of jsonLd) {
      if (block && Array.isArray(block['@graph'])) {
        for (const node of block['@graph']) {
          if (node['@type'] === 'WebSite' && node.name) {
            siteInfo.name = node.name;
          }
          if (node['@type'] === 'WebApplication' && node.description) {
            siteInfo.description = node.description;
          }
        }
      }
    }

    const pagesList = Array.from(collectedPages).map((pUrl) => ({
      url: pUrl,
      category: inferCategoryFromUrl(pUrl)
    }));

    if (finalTemplates.length === 0 && pagesList.length === 0) {
      return {
        ok: false,
        status: 500,
        creator,
        source,
        data: {
          message: 'Tidak ada data template maupun halaman yang berhasil diambil dari situs.'
        }
      };
    }

    return {
      ok: true,
      status: 200,
      creator,
      source,
      data: {
        site: siteInfo,
        totalTemplates: finalTemplates.length,
        templates: finalTemplates,
        pages: pagesList
      }
    };
  } catch (err) {
    return {
      ok: false,
      status: 500,
      creator,
      source,
      data: {
        message: err && err.message ? err.message : 'Terjadi kesalahan saat melakukan scraping.'
      }
    };
  }
}

module.exports = { scrape, sampleInput };

if (require.main === module) {
  scrape(sampleInput)
    .then((result) => {
      console.log(JSON.stringify(result, null, 2));
    })
    .catch((err) => {
      console.log(
        JSON.stringify(
          {
            ok: false,
            status: 500,
            creator,
            source,
            data: {
              message: err && err.message ? err.message : 'Gagal menjalankan scraper.'
            }
          },
          null,
          2
        )
      );
    });
}
