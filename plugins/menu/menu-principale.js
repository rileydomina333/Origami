import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MENU_SECTIONS = [
  {
    title: 'MENU PRINCIPALE',
    video: 'file_00000000fc589210885dee227c716f47.png',
    image: 'file_00000000fc589210885dee227c716f47.png',
    rows: [
      { title: '⚙️ 𝐅𝐮𝐧𝐳𝐢𝐨𝐧𝐢', command: 'funzioni' },
      { title: '🛡️ 𝐌𝐨𝐝𝐞𝐫𝐚𝐭𝐨𝐫𝐢', command: 'mods' },
      { title: '👑 𝐀𝐝𝐦𝐢𝐧', command: 'admin' },
    ],
  },
  {
    title: 'GIOCHI, RPG E AUDIO',
    video: 'file_00000000fc589210885dee227c716f47.png',
    image: 'file_00000000fc589210885dee227c716f47.png',
    rows: [
      { title: '🎮 𝐆𝐢𝐨𝐜𝐡𝐢', command: 'giochi' },
      { title: '🎰 𝐑𝐏𝐆', command: 'rpg' },
      { title: '🎵 𝐀𝐮𝐝𝐢𝐨', command: 'menuaudio' },
    ],
  },
  {
    title: 'STATS E OWNER',
    video: 'file_00000000fc589210885dee227c716f47.png',
    image: 'file_00000000fc589210885dee227c716f47.png',
    rows: [
      { title: '📊 𝐒𝐭𝐚𝐭𝐬', command: 'modstats' },
      { title: '🔐 𝐎𝐰𝐧𝐞𝐫', command: 'owner' },
    ],
  },
];

const handler = async (m, { conn, usedPrefix = '.' }) => {
  const botName = global.db?.data?.nomedelbot || 'RLY RILEY BOT';
  const botVersion = global.db?.data?.version || '1.5';
  const menuText = `⚡ *${botName}*\n*VERSIONE*: ${botVersion}\n\n🛡️ *Staff & Moderatori:* ${usedPrefix}mods\n\n📂 *Scorri il carosello e scegli una categoria.*`;
  const mediaDir = path.join(__dirname, '..', '..', 'media');
  const iconsDir = path.join(__dirname, '..', '..', 'icone');

  // 🔥 FIX: il tuo file è un .png, quindi va mandato come image, mai come video
  const getImage = (fileName) => {
    if (fs.existsSync(path.join(mediaDir, fileName))) return fs.readFileSync(path.join(mediaDir, fileName))
    if (fs.existsSync(path.join(iconsDir, fileName))) return fs.readFileSync(path.join(iconsDir, fileName))
    return null
  }

  const cards = MENU_SECTIONS.map(section => {
    const img = getImage(section.image)
    return {
      ...(img ? { image: img } : {}),
      title: section.title,
      text: section.rows.map(({ title, command }) => `${title}\n${usedPrefix}${command}`).join('\n\n'),
      footer: botName,
      buttons: section.rows.map(({ title, command }) => ({
        buttonId: `${usedPrefix}${command}`,
        buttonText: { displayText: title },
        type: 1
      }))
    }
  });

  const textFallback = `${menuText}\n\n${MENU_SECTIONS.map(({ title, rows }) =>
    `📂 *${title}*\n${rows.map(({ title: rowTitle, command }) => `• ${rowTitle}: ${usedPrefix}${command}`).join('\n')}`
  ).join('\n\n')}`;

  try {
    return await conn.sendMessage(m.chat, {
      text: menuText,
      footer: botName, // 🔥 FIX: prima era Botname -> crash
      cards
    }, { quoted: m });
  } catch (error) {
    console.warn(`[MENU] Carosello non inviato: ${error.message}`);
    return conn.sendMessage(m.chat, { text: textFallback }, { quoted: m });
  }
};

handler.help = ['menu'];
handler.tags = ['menu'];
handler.command = /^(menu|comandi|commands|help)$/i;

export default handler;