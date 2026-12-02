import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, usedPrefix, isOwner, isAdmin }) => {
    if (!m.isGroup && !isOwner) return
    if (m.isGroup && !isAdmin && !isOwner) return m.reply("『 🛑 』 `Comando riservato agli Admin e all'Owner.`")

    try {
        let deletedFiles = 0

        // 🔥 Fix: controlla TUTTE le possibili cartelle sessioni
        let possiblePaths = [
            './' + (global.authFile || 'sessioni'),
            './sessioni',
            './session',
            './sessions',
            './auth'
        ]
        // Rimuovi duplicati
        possiblePaths = [...new Set(possiblePaths)]

        const eliminabili = (file) => {
            // Tieni SEMPRE creds.json
            if (file === 'creds.json') return false
            return file.startsWith('pre-key-') || file.startsWith('sender-key-') || file.startsWith('session-') || file.startsWith('app-state-sync-')
        }

        // Funzione ricorsiva: entra anche nelle sottocartelle
        const pulisciCartella = (dir) => {
            if (!fs.existsSync(dir)) return
            for (let file of fs.readdirSync(dir)) {
                let full = path.join(dir, file)
                let stat
                try { stat = fs.statSync(full) } catch { continue }
                if (stat.isDirectory()) {
                    pulisciCartella(full)
                    // Se la sottocartella resta vuota, eliminala
                    try { if (fs.readdirSync(full).length === 0) fs.rmdirSync(full) } catch {}
                } else {
                    if (eliminabili(file)) {
                        try { fs.unlinkSync(full); deletedFiles++ } catch {}
                    }
                }
            }
        }

        for (let p of possiblePaths) pulisciCartella(p)

        // Pulisci anche temp
        if (fs.existsSync('./temp/')) {
            for (let file of fs.readdirSync('./temp/')) {
                try { fs.unlinkSync(path.join('./temp/', file)); deletedFiles++ } catch {}
            }
        }

        // 🔥 Fix: NIENTE numero finto. Solo conteggio reale.
        let finalMsg = `𝗦𝗼𝗻𝗼 𝘀𝘁𝗮𝘁𝗶 𝗲𝗹𝗶𝗺𝗶𝗻𝗮𝘁𝗶 ${deletedFiles} 𝗮𝗿𝗰𝗵𝗶𝘃𝗶!✔`
        if (deletedFiles === 0) finalMsg = `𝗡𝗲𝘀𝘀𝘂𝗻 𝗮𝗿𝗰𝗵𝗶𝘃𝗶𝗼 𝗱𝗮 𝗲𝗹𝗶𝗺𝗶𝗻𝗮𝗿𝗲. 𝗦𝗲𝘀𝘀𝗶𝗼𝗻𝗶 𝗴𝗶𝗮̀ 𝗽𝘂𝗹𝗶𝘁𝗲!✔`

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