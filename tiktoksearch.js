
/**
 * Plugin : TikTok Search
 * Author : PutraMods Officiall
 * Support: Vyn Group
 * API    : Xrina 
 * Channel : https://whatsapp.com/channel/0029Vb8OjOMKgsNvQphabP45
 */

const API_URL = "https://apiii-xrina.my.id/search/ttsearch";
const MAX_PAGE = 20;
const VIDEO_PER_PAGE = 48;

function parseQuery(text = "") {
    const parts = String(text).trim().split("|");
    const query = parts[0]?.trim();

    let page = 1;

    if (parts[1]) {
        const value = parts[1].trim().replace(/[()]/g, "");

        if (!/^\d+$/.test(value)) {
            throw new Error("Page harus berupa angka.");
        }

        page = Number(value);
    }

    if (!query) {
        throw new Error("Masukkan kata kunci pencarian.");
    }

    if (page < 1 || page > MAX_PAGE) {
        throw new Error("Page hanya tersedia dari 1 sampai 20.");
    }

    return { query, page };
}

async function fetchTTSearch(query, page = 1) {
    const url = new URL(API_URL);
    url.searchParams.set("q", query);
    url.searchParams.set("pages", String(page));

    const response = await fetch(url, {
        method: "GET",
        headers: {
            Accept: "application/json",
            "User-Agent": "Mozilla/5.0"
        },
        signal: AbortSignal.timeout(60000)
    });

    const raw = await response.text();

    if (!response.ok) {
        throw new Error(`API Error: HTTP ${response.status}`);
    }

    try {
        return JSON.parse(raw);
    } catch {
        throw new Error("Respons API bukan JSON yang valid.");
    }
}

function extractVideos(data) {
    const keys = [
        "videos", "video", "results", "result",
        "data", "items", "aweme_list", "video_list", "list"
    ];

    const visited = new Set();

    function search(value, depth = 0) {
        if (
            !value ||
            typeof value !== "object" ||
            depth > 8 ||
            visited.has(value)
        ) return null;

        visited.add(value);

        if (Array.isArray(value)) {
            if (value.some(item =>
                item &&
                typeof item === "object" &&
                (
                    item.aweme_id ||
                    item.video ||
                    item.play ||
                    item.play_url ||
                    item.video_url ||
                    item.desc
                )
            )) return value;

            for (const item of value) {
                const found = search(item, depth + 1);
                if (found) return found;
            }

            return null;
        }

        for (const key of keys) {
            if (value[key] !== undefined) {
                const found = search(value[key], depth + 1);
                if (found) return found;
            }
        }

        for (const item of Object.values(value)) {
            const found = search(item, depth + 1);
            if (found) return found;
        }

        return null;
    }

    return search(data) || [];
}

function getVideoUrl(item = {}) {
    return (
        item.play ||
        item.play_url ||
        item.video_url ||
        item.download_url ||
        item.url ||
        item.playAddr ||
        item.video?.play_addr?.url_list?.[0] ||
        item.video?.playAddr ||
        item.video?.url ||
        null
    );
}

function getVideoTitle(item = {}) {
    return (
        item.title ||
        item.desc ||
        item.description ||
        item.caption ||
        item.video?.title ||
        "Tanpa judul"
    );
}

function getVideoAuthor(item = {}) {
    return (
        item.author?.nickname ||
        item.author?.unique_id ||
        item.author?.uniqueId ||
        item.nickname ||
        item.username ||
        "Unknown"
    );
}

function getVideoStats(item = {}) {
    const stats = item.statistics || item.stats || {};

    return {
        views: stats.play_count ?? stats.view_count ?? item.play_count ?? 0,
        likes: stats.digg_count ?? stats.like_count ?? item.digg_count ?? 0,
        comments: stats.comment_count ?? item.comment_count ?? 0,
        shares: stats.share_count ?? item.share_count ?? 0
    };
}

async function getTTSearch(query, page = 1) {
    if (!Number.isInteger(page) || page < 1 || page > MAX_PAGE) {
        throw new Error("Page harus berada di antara 1-20.");
    }

    const apiResponse = await fetchTTSearch(query, page);
    const videos = extractVideos(apiResponse);

    return {
        query,
        page,
        perPage: VIDEO_PER_PAGE,
        totalVideos: videos.length,
        videos: videos.map((item, index) => ({
            number: index + 1,
            title: getVideoTitle(item),
            author: getVideoAuthor(item),
            url: getVideoUrl(item),
            stats: getVideoStats(item),
            raw: item
        })),
        apiResponse
    };
}

function formatNumber(number) {
    return Number(number || 0).toLocaleString("id-ID");
}

async function sendLongText(m, client, text) {
    const chunks = [];
    const limit = 3500;
    let current = "";

    for (const line of text.split("\n")) {
        if ((current + "\n" + line).length > limit) {
            if (current.trim()) chunks.push(current);
            current = line;
        } else {
            current += (current ? "\n" : "") + line;
        }
    }

    if (current.trim()) chunks.push(current);

    for (const chunk of chunks) {
        if (typeof m.reply === "function") {
            await m.reply(chunk);
        } else {
            await client.sendMessage(m.chat, {
                text: chunk
            }, {
                quoted: m
            });
        }
    }
}

export default {
    run: async (m, client, {
        func,
        cfg
    } = {}) => {
        try {
            const { query, page } = parseQuery(
                m.text || m.body || m.args?.join(" ") || ""
            );

            await m.reply?.(
                `🔎 *TIKTOK SEARCH*\n\n` +
                `Query: ${query}\n` +
                `Page: ${page}/${MAX_PAGE}\n` +
                `Mengambil data video...`
            );

            const result = await getTTSearch(query, page);

            if (!result.videos.length) {
                return sendLongText(
                    m,
                    client,
                    "❌ Tidak ditemukan video.\n\n" +
                    "Respons API:\n" +
                    JSON.stringify(result.apiResponse, null, 2)
                );
            }

            let output =
                `乂 *TIKTOK SEARCH*\n\n` +
                `乂 Query: ${result.query}\n` +
                `乂 Page: ${result.page}/${MAX_PAGE}\n` +
                `乂 Total: ${result.totalVideos}/${VIDEO_PER_PAGE}\n\n`;

            for (const video of result.videos) {
                output +=
                    `┌─「 *VIDEO ${video.number}* 」\n` +
                    `│\n` +
                    `│ Title: ${video.title}\n` +
                    `│ Author: ${video.author}\n` +
                    `│ Views: ${formatNumber(video.stats.views)}\n` +
                    `│ Likes: ${formatNumber(video.stats.likes)}\n` +
                    `│ Comments: ${formatNumber(video.stats.comments)}\n` +
                    `│ Shares: ${formatNumber(video.stats.shares)}\n` +
                    `│\n` +
                    `│ URL: ${video.url || "Tidak tersedia"}\n` +
                    `└──────────────\n\n`;
            }

            await sendLongText(m, client, output);

        } catch (error) {
            console.error("[TTSEARCH]", error);

            const message = `❌ *TIKTOK SEARCH ERROR*\n\n${error.message}`;

            if (typeof m.reply === "function") {
                await m.reply(message);
            } else {
                await client.sendMessage(m.chat, {
                    text: message
                }, {
                    quoted: m
                });
            }
        }
    },

    cmd: "ttsearch",
    alias: ["tiktoksearch", "ttsrc"],
    use: "query | page (1-20)",
    type: "search",
    location: "plugins/search/ttsearch.js"
};

export {
    fetchTTSearch,
    extractVideos,
    getTTSearch,
    parseQuery
};
