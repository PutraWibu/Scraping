// 3. plugins/gatesaluran.js (Plugin Kontrol Owner)
export async function gateSaluranPlugin(conn, m, { args, isOwner, chatId }) {
  if (!isOwner) return;

  const sub = (args[0] || '').toLowerCase();

  if (sub === 'on') {
    global.CHANNEL_CONFIG.enabled = true;
    return conn.sendMessage(
      chatId,
      { text: '✅ Gate Saluran Realtime: *AKTIF*' },
      { quoted: m }
    );
  }

  if (sub === 'off') {
    global.CHANNEL_CONFIG.enabled = false;
    return conn.sendMessage(
      chatId,
      { text: '❌ Gate Saluran Realtime: *NONAKTIF*' },
      { quoted: m }
    );
  }

  if (sub === 'set' && args[1] && args[2]) {
    global.CHANNEL_CONFIG.jid = args[1];
    global.CHANNEL_CONFIG.link = args[2];
    global.CHANNEL_CONFIG.followers.clear();
    return conn.sendMessage(
      chatId,
      {
        text:
          `✅ Saluran diperbarui:\n` +
          `JID: ${args[1]}\n` +
          `Link: ${args[2]}`,
      },
      { quoted: m }
    );
  }

  return conn.sendMessage(
    chatId,
    {
      text:
        `*GATE SALURAN REALTIME*\n` +
        `Status: ${global.CHANNEL_CONFIG.enabled ? 'ON' : 'OFF'}\n` +
        `JID: ${global.CHANNEL_CONFIG.jid}\n` +
        `Link: ${global.CHANNEL_CONFIG.link}\n\n` +
        `Gunakan:\n` +
        `.gatesaluran on\n` +
        `.gatesaluran off\n` +
        `.gatesaluran set <jid@newsletter> <link>`,
    },
    { quoted: m }
  );
}
