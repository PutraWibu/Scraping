// Author : PutraMods Offciall
// 2. handler.js (Gate Pengecekan Realtime & Auto Lock/Kick)
import { gateSaluranPlugin } from './plugins/gatesaluran.js';

export async function initChannelRealtimeGate(conn) {
  const { jid } = global.CHANNEL_CONFIG;

  try {
    if (typeof conn.newsletterSubscribers === 'function') {
      const res = await conn.newsletterSubscribers(jid);
      const list = res?.subscribers || res?.participants || [];
      global.CHANNEL_CONFIG.followers = new Set(list.map((u) => u.id || u.jid));
    }
  } catch {}

  conn.ev.on('newsletter-participants.update', async (update) => {
    if (update.id !== global.CHANNEL_CONFIG.jid) return;

    for (const participant of update.participants || []) {
      if (['subscribe', 'add', 'promote'].includes(update.action)) {
        global.CHANNEL_CONFIG.followers.add(participant);
      } else if (['unsubscribe', 'remove', 'demote'].includes(update.action)) {
        global.CHANNEL_CONFIG.followers.delete(participant);
      }
    }
  });
}

async function isUserJoinedRealtime(conn, sender) {
  const { jid, followers } = global.CHANNEL_CONFIG;

  if (followers.has(sender)) return true;

  try {
    if (typeof conn.newsletterSubscribers === 'function') {
      const res = await conn.newsletterSubscribers(jid);
      const list = res?.subscribers || res?.participants || [];
      const found = list.some((u) => (u.id || u.jid) === sender);
      if (found) {
        followers.add(sender);
        return true;
      } else {
        followers.delete(sender);
        return false;
      }
    }
  } catch {}

  return false;
}

export async function handler(conn, m) {
  const chatId = m.key.remoteJid;
  const isGroup = chatId.endsWith('@g.us');
  const sender = isGroup ? m.key.participant : chatId;
  const body =
    m.message?.conversation ||
    m.message?.extendedTextMessage?.text ||
    m.message?.imageMessage?.caption ||
    m.message?.videoMessage?.caption ||
    '';

  const prefix = /^[.!#/]/;
  if (!prefix.test(body)) return;

  const args = body.slice(1).trim().split(/\s+/);
  const command = args.shift()?.toLowerCase();
  const isOwner = sender === '6281234567890@s.whatsapp.net';

  if (['gatesaluran', 'gatechannel'].includes(command)) {
    return gateSaluranPlugin(conn, m, { args, isOwner, sender, chatId });
  }

  if (global.CHANNEL_CONFIG.enabled && !isOwner) {
    const joined = await isUserJoinedRealtime(conn, sender);

    if (!joined) {
      await conn.sendMessage(
        chatId,
        {
          text:
            `⛔ *BOT TERKUNCI (BELUM JOIN SALURAN)*\n\n` +
            `@${sender.split('@')[0]} wajib follow saluran terlebih dahulu sebelum memakai bot.\n` +
            `🔗 ${global.CHANNEL_CONFIG.link}\n\n` +
            `_(Jika keluar saluran, bot otomatis mati/terkunci kembali secara realtime)_`,
          mentions: [sender],
        },
        { quoted: m }
      );

      if (isGroup) {
        try {
          await conn.groupParticipantsUpdate(chatId, [sender], 'remove');
        } catch {}
      }

      return;
    }
  }

  if (command === 'menu') {
    await conn.sendMessage(
      chatId,
      { text: '✅ Akses terbuka! Selamat menggunakan bot.' },
      { quoted: m }
    );
  }
}
