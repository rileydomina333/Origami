
import { performance } from 'perf_hooks'
import { existsSync } from 'fs'
import { fetchLatestBaileysVersion } from '@whiskeysockets/baileys'

const toMathematicalAlphanumericSymbols = number => {
  const map = {
    '0': '𝟎', '1': '𝟏', '2': '𝟐', '3': '𝟑',
    '4': '𝟒', '5': '𝟓', '6': '𝟔', '7': '𝟕',
    '8': '𝟖', '9': '𝟗', '.': '.'
  }

  return number.toString().split('').map(d => map[d] || d).join('')
}

const clockString = ms => {
  const giorni = Math.floor(ms / 86400000)
  const ore = Math.floor((ms % 86400000) / 3600000)
  const minuti = Math.floor((ms % 3600000) / 60000)
  const secondi = Math.floor((ms % 60000) / 1000)

  return `${String(giorni).padStart(2, '0')}g ` +
         `${String(ore).padStart(2, '0')}o ` +
         `${String(minuti).padStart(2, '0')}m ` +
         `${String(secondi).padStart(2, '0')}s`
}

const formatBytes = bytes => {
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0

  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024
    i++
  }

  return `${bytes.toFixed(2)} ${units[i]}`
}

let baileysCache = { value: null, at: 0 }
const BAILEYS_TTL_MS = 6 * 60 * 60 * 1000

const handler = async (m, { conn, usedPrefix }) => {
  const nomeBot = 'ORIGAMI BOT'
  const versioneBot = global.versione || 'N/D'

  // Versione Baileys con cache
  const now = Date.now()

  if (!baileysCache.value || now - baileysCache.at > BAILEYS_TTL_MS) {
    try {
      baileysCache.value = (
        await fetchLatestBaileysVersion()
      ).version.join('.')

      baileysCache.at = Date.now()
    } catch {
      if (!baileysCache.value) {
        baileysCache = {
          value: 'N/D',
          at: Date.now()
        }
      }
    }
  }

  const baileys = baileysCache.value

  // Calcolo ping
  const inizio = performance.now()
  await Promise.resolve()
  const fine = performance.now()

  const velocita = (fine - inizio).toFixed(4)
  const attivita = clockString(process.uptime() * 1000)
  const ram = formatBytes(process.memoryUsage().rss)

  const caption = `
╭━━〔 ├┬┴┴ 𝐎𝐑𝐈𝐆𝐀𝐌𝐈 𝐏𝐈𝐍𝐆 ┬┴┴┤ 〕━━╮
┃
┃  ◈ 𝗩𝗘𝗟𝗢𝗖𝗜𝗧𝗔̀ 𝗗𝗜 𝗥𝗜𝗦𝗣𝗢𝗦𝗧𝗔
┃  └─ ${toMathematicalAlphanumericSymbols(velocita)} ms
┃
┃  ◈ 𝗧𝗘𝗠𝗣𝗢 𝗗𝗜 𝗔𝗧𝗧𝗜𝗩𝗜𝗧𝗔̀
┃  └─ ${attivita}
┃
┃  ◈ 𝗠𝗘𝗠𝗢𝗥𝗜𝗔 𝗥𝗔𝗠
┃  └─ ${toMathematicalAlphanumericSymbols(ram)}
┃
┃  ◈ 𝗩𝗘𝗥𝗦𝗜𝗢𝗡𝗘 𝗕𝗢𝗧
┃  └─ ${versioneBot}
┃
┃  ◈ 𝗕𝗔𝗜𝗟𝗘𝗬𝗦
┃  └─ v${baileys}
┃
┃  ◈ 𝗦𝗧𝗔𝗧𝗢 𝗗𝗘𝗟 𝗕𝗢𝗧
┃  └─ 🟢 Online
┃
╰━━━━━━━━━━━━━━━━━━━━━━━╯
`.trim()

  const imgPath = './media/IMG-20261026-WA0005.jpg'

  const buttons = [
    {
      buttonId: `${usedPrefix}ping`,
      buttonText: { displayText: '🔄 RICALCOLA PING' },
      type: 1
    },
    {
      buttonId: `${usedPrefix}status`,
      buttonText: { displayText: '⚙️ STATO BOT' },
      type: 1
    },
    {
      buttonId: `${usedPrefix}menu`,
      buttonText: { displayText: '📋 MENU' },
      type: 1
    }
  ]

  if (existsSync(imgPath)) {
    await conn.sendMessage(m.chat, {
      image: { url: imgPath },
      caption,
      footer: '『 O R I G A M I • B O T 』',
      buttons,
      headerType: 4
    }, { quoted: m })
  } else {
    await conn.sendMessage(m.chat, {
      text: caption,
      footer: '『 O R I G A M I • B O T 』',
      buttons,
      headerType: 1
    }, { quoted: m })
  }
}

handler.help = ['ping']
handler.tags = ['info']
handler.command = /^(ping)$/i

export default handler
