/**
 * Created by PutraMods 😹💦
 * Netflix Token ( fix )
 * base : https://nexrey-netflix(.)vercel(.)app
 * Error fix sendiri ya 
*/


import axios from "axios";

const DEVICE_TYPES = {
    direct: "Direct",
    pc: "PC",
    android: "Android",
    tv: "TV",
    ios: "iOS"
};

const DEVICE_ORDER = [
    "direct",
    "pc",
    "android",
    "tv",
    "ios"
];

function formatLabel(value) {
    return (
        DEVICE_TYPES[value.toLowerCase()] ||
        value
            .replace(/([a-z])([A-Z])/g, "$1 $2")
            .replace(/[_-]+/g, " ")
            .replace(/^\w/, char => char.toUpperCase())
    );
}

function isPrimitive(value) {
    return ["string", "number", "boolean"].includes(
        typeof value
    );
}

function formatResult(data, index, total) {
    const {
        links,
        codes,
        tokens,
        meta
    } = (() => {
        const links = [];
        const codes = [];
        const tokens = [];
        const meta = [];

        const addValue = (key, label, value) => {
            const string = String(value);

            if (!string) return;

            if (/^https?:\/\//i.test(string)) {
                links.push({
                    key,
                    label,
                    value: string
                });
            } else if (/code|pin|otp/i.test(key)) {
                codes.push({
                    key,
                    label,
                    value: string
                });
            } else if (/^token$/i.test(key)) {
                tokens.push({
                    key,
                    label,
                    value: string
                });
            } else {
                meta.push({
                    key,
                    label,
                    value: string
                });
            }
        };

        for (const [key, value] of Object.entries(data || {})) {
            if (isPrimitive(value)) {
                addValue(key, formatLabel(key), value);
            } else if (Array.isArray(value)) {
                const filtered = value.filter(isPrimitive);

                if (filtered.length) {
                    addValue(
                        key,
                        formatLabel(key),
                        filtered.join(", ")
                    );
                }
            } else if (value && typeof value === "object") {
                for (const [childKey, childValue] of Object.entries(value)) {
                    if (isPrimitive(childValue)) {
                        addValue(
                            childKey,
                            key.toLowerCase() === "links"
                                ? formatLabel(childKey)
                                : `${formatLabel(key)} ${formatLabel(childKey)}`,
                            childValue
                        );
                    }
                }
            }
        }

        const getOrder = item => {
            const index = DEVICE_ORDER.indexOf(
                item.key.toLowerCase()
            );

            return index === -1
                ? DEVICE_ORDER.length
                : index;
        };

        links.sort((a, b) => getOrder(a) - getOrder(b));

        return {
            links,
            codes,
            tokens,
            meta
        };
    })();

    let text =
        `╭ ┈ ┈ ┈ ꒰ *Result ${index + 1}/${total}* ꒱ ┈ ┈ ┈ 𐙚`;

    if (links.length) {
        text += "\n\n*Link Login*";

        links.forEach(item => {
            text += `\n\n*${item.label}*\n${item.value}`;
        });
    }

    if (codes.length) {
        text += "\n\n*Kode Login*";

        codes.forEach(item => {
            text += `\n\n*${item.label}*\n\`\`\`${item.value}\`\`\``;
        });
    }

    tokens.forEach(item => {
        text += `\n\n*${item.label}*\n\`\`\`${item.value}\`\`\``;
    });

    if (meta.length) {
        text += "\n\n┈ ┈ ┈ ┈ ┈ ┈ ┈ ┈ ┈\n";

        text += meta
            .map(item => `• ${item.label} : ${item.value}`)
            .join("\n");
    }

    return text;
}

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

function help(command) {
    return (
        `𐙚 *Netflix Generator*\n\n` +
        `Masukkan jumlah generate (1 - 5).\n\n` +
        `*Cara pakai:*\n` +
        `*${command} <jumlah>*\n\n` +
        `*Contoh:*\n` +
        `*${command} 3*\n\n` +
        `Setiap jumlah akan membuat satu request API.`
    );
}

async function generate() {
    const response = await axios.post(
        "https://nexrey-netflix.vercel.app/api/generate",
        {
            count: 1,
            stream: false
        },
        {
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json"
            },
            timeout: 20000,
            maxRedirects: 0,
            validateStatus: () => true,
            responseType: "text",
            transformResponse: [data => data]
        }
    );

    let data = response.data;

    const raw = typeof data === "string"
        ? data
        : JSON.stringify(data);

    if (typeof data === "string") {
        try {
            data = JSON.parse(data);
        } catch {
            data = {
                result: data
            };
        }
    }

    if (response.status < 200 || response.status >= 300) {
        throw new Error(
            `HTTP ${response.status}: ${
                data?.message ||
                data?.error ||
                raw ||
                "Request gagal"
            }`
        );
    }

    if (
        data &&
        typeof data === "object" &&
        (data.success === false || data.status === false)
    ) {
        throw new Error(
            data.message ||
            data.error ||
            "API menolak permintaan."
        );
    }

    const result = data?.data ?? data?.result ?? data;

    if (Array.isArray(result)) {
        return result.map(item =>
            typeof item === "object" && item !== null
                ? item
                : { result: String(item) }
        );
    }

    if (result && typeof result === "object") {
        return [result];
    }

    if (
        typeof result === "string" &&
        /^https?:\/\//i.test(result)
    ) {
        return [{ url: result }];
    }

    if (result != null) {
        return [{ result: String(result) }];
    }

    throw new Error(
        "API tidak mengembalikan hasil generate."
    );
}

export default {
    run: async (e, t, { func: a, cfg: n }) => {
        const prefix = e.prefix || ".";

        const command = (e.cmd || "")
            .toLowerCase()
            .replace(/^[.!?#/\\]+/, "");

        const usage = prefix + command;

        const text = String(e.text || "")
            .trim()
            .replace(
                new RegExp(`^[.!?#/\\\\]*${command}\\s*`, "i"),
                ""
            );

        const match = text.match(/^\d+/)?.[0];

        if (!match) {
            return t.sendMessage(
                e.chat,
                {
                    text: help(usage)
                },
                {
                    quoted: e
                }
            );
        }

        const count = parseInt(match, 10);

        if (count < 1 || count > 5) {
            return t.sendMessage(
                e.chat,
                {
                    text:
                        `✗ *Jumlah tidak valid!*\n` +
                        `Pilih angka dari 1 sampai 5.\n\n` +
                        `*Contoh:*\n` +
                        `*${usage} 3*`
                },
                {
                    quoted: e
                }
            );
        }

        await t.sendReact(
            e.chat,
            "🕒",
            e.key
        ).catch(() => {});

        let success = 0;
        const errors = [];

        try {
            for (let i = 0; i < count; i++) {
                try {
                    const results = await generate();

                    for (const result of results) {
                        const message = formatResult(
                            result,
                            success,
                            count
                        );

                        await t.sendMessage(
                            e.chat,
                            {
                                text: message
                            },
                            {
                                quoted: e,
                                ephemeralExpiration: e.expiration
                            }
                        );

                        success++;

                        await sleep(700);
                    }
                } catch (error) {
                    console.error(
                        "[nftoken] Request error:",
                        error.message
                    );

                    errors.push(
                        `Request ${i + 1}: ${error.message}`
                    );
                }
            }

            if (success > 0) {
                await t.sendReact(
                    e.chat,
                    "✅",
                    e.key
                ).catch(() => {});
            } else {
                await t.sendReact(
                    e.chat,
                    "❌",
                    e.key
                ).catch(() => {});
            }

            if (errors.length) {
                await t.sendMessage(
                    e.chat,
                    {
                        text:
                            `⚠️ *Generate selesai dengan ${errors.length} request gagal.*\n\n` +
                            errors
                                .map(error => `• ${error}`)
                                .join("\n")
                                .slice(0, 3000)
                    },
                    {
                        quoted: e
                    }
                );
            }

            if (success === 0 && errors.length === 0) {
                await t.sendMessage(
                    e.chat,
                    {
                        text: "✗ API tidak menghasilkan result."
                    },
                    {
                        quoted: e
                    }
                );
            }

        } catch (error) {
            console.error(
                "[nftoken] Error:",
                error.message
            );

            await t.sendReact(
                e.chat,
                "❌",
                e.key
            ).catch(() => {});

            await t.sendMessage(
                e.chat,
                {
                    text:
                        `✗ *Gagal generate:*\n${error.message}`
                },
                {
                    quoted: e
                }
            );
        }
    },

    cmd: "nftoken3",
    alias: [
        "nft3",
        "nftokengen3"
    ],
    use: "jumlah (1-5)",
    type: "tools",
    premium: true,
    location: "plugins/tools/nftoken3.js"
};
