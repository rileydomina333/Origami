let handler = async (m, { conn }) => {
let proprietario = `
╭─「 *PROPRIETARIO ORIGAMI* 」─
│
│ 👑 *Nome:* Riley
│ 📞 *Numero:* +39 379 372 4922
│ 📸 *Instagram:* https://instagram.com/susbicaz
│ 💻 *GitHub:* https://github.com/Rileydomina333
│
│ 🤖 *Bot:* ORIGAMI
│ ✨ *_Creato con affetto da riley_*
│
╰─────────────────
`.trim()

await conn.sendMessage(m.chat, { text: proprietario }, { quoted: m })
}

handler.help = ['proprietario', 'creatore']
handler.tags = ['info']
handler.command = /^(proprietario|creatore|owner|creator)$/i

export default handler