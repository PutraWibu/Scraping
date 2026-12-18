/*
Title : **INSTAGRAM DOWNLOADER**

 *Description* : 
_Instagram Downloader video! cukup salin link dari reel yang kalian temukan di Instagram, lalu kalian eksekusi menggunakan scrape yang sudah saya buat ini, jika ada keluhan dan pertanyaan silahkan hubungi : putramodss@gmail.com_

/** Created By PutraMods 😹🤝
/** Base: https://Instagram.com
/**
*/

import axios from "axios";
import * as cheerio from "cheerio";

const CREATOR = "© PutraMods Officiall 😜";
export async function igScrape(link) {
    if (!link) throw new Error("Link Instagram wajib diisi.");
    if (!/instagram\.com/i.test(link)) {
        throw new Error("Link Instagram tidak valid.");
        }
    const match = link.match(
        /(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/
    );  if (!match?.[1]) {
        throw new Error("Format URL Instagram tidak valid.");
    }
    const shortcode = match[1];
    const embedUrl =
        `https://www.instagram.com/p/${shortcode}/embed/captioned/`;
        
    const response = await axios.get(embedUrl, {
        timeout: 30000,
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
            "Accept":
                "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
            "Sec-Fetch-Dest": "document",
            "Sec-Fetch-Mode": "navigate",
            "Referer": "https://www.instagram.com/"
        },
        validateStatus: () => true
    });
    if (response.status !== 200) {
        throw new Error(
            `Instagram gagal diakses\nStatus: ${response.status}`
        );
    }
    const html = response.data;
    let mediaUrl = "";
    let type = "";
    const videoMatch =
        html.match(/\\?"video_url\\?":\s*\\?"([^"]+)\\?"/) ||
        html.match(/"video_url":"([^"]+)"/);
        
    if (videoMatch?.[1]) {
        mediaUrl = videoMatch[1]
            .replace(/\\/g, "")
            .replace(/u0026/g, "&");

        type = "video";
    }

    if (!mediaUrl) {
        const imageMatch =
            html.match(
                /\\?"display_url\\?":\s*\\?"([^"]+)\\?"/
            ) ||
            html.match(/"display_url":"([^"]+)"/);
        if (imageMatch?.[1]) {
            mediaUrl = imageMatch[1]
                .replace(/\\u0026/g, "&")
                .replace(/\\/g, "");

            type = "image";
        }
    }

    if (!mediaUrl) {
        const $ = cheerio.load(html);
        const video = $("video").first();
        if (video.attr("src")) {
            mediaUrl = video.attr("src");
            type = "video";
        }
    }

    if (!mediaUrl) {
        const $ = cheerio.load(html);

        const image =
            $("img.EmbeddedMediaImage").first().attr("src") ||
            $('meta[property="og:image"]').attr("content");

        if (image) {
            mediaUrl = image;
            type = "image";
        }
    }

    if (!mediaUrl) {
        throw new Error(
            "Gagal mengambil media. Postingan mungkin privat atau dibatasi."
        );
    }

    return {
        success: true,
        creator: CREATOR,
        data: {
            shortcode,
            type,
            url: mediaUrl
        }
    };
}

export default igScrape;
