let handler = async (m, { conn }) => {
let proprietario = `
╭─「 *PROPRIETARIO RLY BOY* 」─
│
│ 👑 *Nome:* Riley
│ 📞 *Numero:* +52 81 8499 6530
│ 📸 *Instagram:* https://instagram.com/susbicaz
│ 🤖 *Bot:* RLY RILEY BOT
│ ✨ *_Creato con affetto da riley_*
│
╰────────────────────────
`.trim()

await conn.sendMessage(m.chat, { text: proprietario }, { quoted: m })
}

handler.help = ['proprietario', 'creatore']
handler.tags = ['info']
handler.command = /^(proprietario|creatore|owner|creator)$/i

export default handler