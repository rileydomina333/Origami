
const sleep = ms => new Promise(r => setTimeout(r, ms))

const games = new Map()

const handler = async (m, { conn, command, text, usedPrefix = '.' }) => {
  const id = m.chat
  const arg = (text || '').trim().toLowerCase()

  if (arg === 'stop') {
    games.delete(id)
    return conn.sendMessage(id, {
      text: '🛑 Partita terminata!'
    }, { quoted: m })
  }

  if (games.has(id)) {
    return conn.sendMessage(id, {
      text: '⚠️ C\'è già una partita in corso!'
    }, { quoted: m })
  }

  const game = {
    score: 0,
    record: 0,
    active: true,
    step: 0,
    obstacles: ['🌵', '🐦', '🌵🌵', '🌵', '🐦']
  }

  games.set(id, game)

  const frames = [
`      🦖
  ━━━━━━━━━━━━━
       🌵`,
`       🦖
  ━━━━━━━━━━━━━
       🌵`,
`      🦖
  ━━━━━━━━━━━━━
      🌵`,
`       🦖
  ━━━━━━━━━━━━━
      🌵`
  ]

  let sent

  try {
    sent = await conn.sendMessage(id, {
      text: `╭━━ 🦖 DINO JUMP ━━╮

🏆 Punteggio: 0

${frames[0]}

🎮 La partita è iniziata!

Usa:
${usedPrefix}salta
${usedPrefix}scivola
${usedPrefix}dino stop

╰━━━━━━━━━━━━━━━━╯`
    }, { quoted: m })

    const update = async content => {
      await conn.sendMessage(id, {
        text: content,
        edit: sent.key
      })
    }

    while (game.active && game.step < 100) {
      await sleep(1200)

      if (!game.active) break

      const obstacle =
        game.obstacles[game.step % game.obstacles.length]

      const required = obstacle === '🐦' ? 'scivola' : 'salta'

      game.waiting = required
      game.answered = false

      await update(
`╭━━ 🦖 DINO JUMP ━━╮

🏆 Punteggio: ${game.score}

${frames[game.step % frames.length]}

⚠️ Ostacolo: ${obstacle}

🎮 Rispondi con:
${usedPrefix}${required}

⏳ Hai 5 secondi!

╰━━━━━━━━━━━━━━━━╯`
      )

      const start = Date.now()

      while (!game.answered && game.active &&
        Date.now() - start < 5000) {
        await sleep(100)
      }

      if (!game.active) break

      if (!game.answered) {
        game.active = false
        break
      }

      game.score += 10
      game.step++
    }

    games.delete(id)

    await update(
`╭━━ 🦖 GAME OVER ━━╮

💥 Partita terminata!

🏆 Punteggio: ${game.score}

${game.score >= 100 ? '🔥 INCREDIBILE!' : '👏 Bravo!'}

Per giocare ancora:
${usedPrefix}dino

╰━━━━━━━━━━━━━━━━╯`
    )

  } catch (e) {
    games.delete(id)
    console.error('[DINO JUMP]', e)
  }
}

handler.before = async (m, { conn }) => {
  const game = games.get(m.chat)
  if (!game || !game.active || !game.waiting) return

  if (m.sender === conn.user.id) return

  const action = (m.text || '').trim().toLowerCase()
    .replace(/^[.!/]/, '')

  if (!['salta', 'scivola'].includes(action)) return

  if (game.answered) return

  game.answered = true

  if (action !== game.waiting) {
    game.active = false
  }
}

handler.help = ['dino', 'dino stop']
handler.tags = ['game']
handler.command = ['dino']
handler.group = true

export default handler
