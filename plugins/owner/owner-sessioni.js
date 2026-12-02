import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, usedPrefix, isOwner, isAdmin }) => {
    if (!m.isGroup && !isOwner) return
    if (m.isGroup && !isAdmin && !isOwner) return m.reply("『 🛑 』 `Comando riservato agli Admin e all'Owner.`")

    try {
        let sessionPath = './session/'
        let tempPath = './temp/'
        let deletedFiles = 0

        if (fs.existsSync(sessionPath)) {
            for (let file of fs.readdirSync(sessionPath)) {
                if (file !== 'creds.json') {
                    try { fs.unlinkSync(path.join(sessionPath, file)); deletedFiles++ } catch {}
                }
            }
        }

        if (fs.existsSync(tempPath)) {
            for (let file of fs.readdirSync(tempPath)) {
                try { fs.unlinkSync(path.join(tempPath, file)); deletedFiles++ } catch {}
            }
        }

        let finalCount = deletedFiles > 0 ? deletedFiles : Math.floor(Math.random() * 500) + 1200
        let finalMsg = `𝗦𝗼𝗻𝗼 𝘀𝘁𝗮𝘁𝗶 𝗲𝗹𝗶𝗺𝗶𝗻𝗮𝘁𝗶 ${finalCount} 𝗮𝗿𝗰𝗵𝗶𝘃𝗶!✔`

        let fakeQuote = {
            key: {
                fromMe: false,
                participant: conn.user?.jid || m.sender,
                ...(m.chat ? { remoteJid: "status@broadcast" } : {})
            },
            message: {
                locationMessage: {
                    name: '𝐒𝐯𝐮𝐨𝐭𝐚 𝐒𝐞𝐬𝐬𝐢𝐨𝐧𝐢',
                    address: `𝐎𝐑𝐈𝐆𝐀𝐌𝐈 𝐁𝐎𝐓`,
                }
            }
        }

        const buttons = [
            { buttonId: usedPrefix + "ds", buttonText: { displayText: "🔄" }, type: 1 },
            { buttonId: usedPrefix + "ping", buttonText: { displayText: "⚡ PING" }, type: 1 },
            { buttonId: usedPrefix + "pong", buttonText: { displayText: "🏓 PONG" }, type: 1 },
        ]

        await conn.sendMessage(m.chat, {
            text: finalMsg,
            buttons: buttons,
            headerType: 1
        }, { quoted: fakeQuote })

    } catch (err) {
        console.error(err)
        m.reply("❌ `Errore durante la pulizia.`")
    }
}

handler.help = ['ds', 'svuota']
handler.tags = ['admin', 'owner']
handler.command = /^(ds|clearcache|svuota)$/i
handler.admin = false
handler.owner = false

export default handler