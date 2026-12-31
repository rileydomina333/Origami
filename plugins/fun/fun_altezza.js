// Plugin Altezza - RILEY BOT
let handler = async (m, { conn, text, command }) => {

  // Se scrive un numero, esempio: .altezza 180
  if (text && !isNaN(text)) {
    let cm = parseInt(text)
    if (cm < 50 || cm > 250) return m.reply('⚠️ Riley, inserisci un\'altezza vera, tra 50 e 250 cm.')
    return m.reply(`📏 *RILEY BOT - MISURATORE*\n\nAltezza: *${cm} cm*\nGiudizio: ${giudizio(cm)}`)
  }

  // Chi devo misurare? Tag, risposta o chi scrive
  let target = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
  let nome = '@' + target.split('@')[0]

  // Altezza fissa per ogni persona (da 145 a 205 cm)
  let altezza = altezzaDaNumero(target)

  let testo = `
📏 *RILEY BOT - MISURATORE ALTEZZA*

👤 Persona: ${nome}
📐 Altezza: *${altezza} cm*
⭐ Giudizio: ${giudizio(altezza)}
${barra(altezza)}
`.trim()

  await conn.sendMessage(m.chat, {
    text: testo,
    mentions: [target]
  }, { quoted: m })
}

function altezzaDaNumero(jid) {
  let numero = jid.split('@')[0]
  let hash = 0
  for (let i = 0; i < numero.length; i++) {
    hash = (hash * 31 + numero.charCodeAt(i)) >>> 0
  }
  return 145 + (hash % 61) // da 145 a 205 cm
}

function giudizio(cm) {
  if (cm < 155) return '🧸 Nano da giardino'
  if (cm < 165) return '😅 Bassino, ma con stile'
  if (cm < 175) return '👍 Altezza normale'
  if (cm < 185) return '🔥 Alto, si nota'
  if (cm < 195) return '🏀 Da giocatore di basket'
  return '🦒 Giraffa umana, attento alle porte'
}

function barra(cm) {
  let pieni = Math.round((cm - 145) / 6)
  if (pieni < 0) pieni = 0
  if (pieni > 10) pieni = 10
  return '▰'.repeat(pieni) + '▱'.repeat(10 - pieni)
}

handler.help = ['altezza', 'altezza @utente', 'altezza 180']
handler.tags = ['fun']
handler.command = /^(altezza|height|misura)$/i

export default handler