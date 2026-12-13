
import { existsSync, promises as fsPromises } from 'fs';
import path from 'path';

const handler = async (message, { conn, isOwner, isROwner }) => {

  // Controllo proprietario
  if (!isOwner && !isROwner) {
    return conn.sendMessage(message.chat, {
      text: "❌ Comando riservato esclusivamente ai proprietari."
    }, { quoted: message });
  }

  // Controllo numero principale del bot
  if (global.conn?.user?.jid !== conn.user?.jid) {
    return conn.sendMessage(message.chat, {
      text: "*🚨 Utilizza questo comando direttamente nel numero principale del bot.*"
    }, { quoted: message });
  }

  try {
    // Percorso originale del primo plugin
    const sessionFolder = './' + (global.authFile || 'sessioni');

    if (!existsSync(sessionFolder)) {
      return conn.sendMessage(message.chat, {
        text: "*❌ La cartella delle sessioni non esiste.*"
      }, { quoted: message });
    }

    const sessionFiles = await fsPromises.readdir(sessionFolder);

    let deletedCount = 0;
    let skippedCount = 0;

    for (const file of sessionFiles) {

      // Mantiene le credenziali principali
      if (file === 'creds.json') {
        skippedCount++;
        continue;
      }

      const filePath = path.join(sessionFolder, file);
      const stat = await fsPromises.lstat(filePath);

      // Elimina solamente file normali
      if (!stat.isFile() || stat.isSymbolicLink()) {
        skippedCount++;
        continue;
      }

      await fsPromises.unlink(filePath);
      deletedCount++;
    }

    await conn.sendMessage(message.chat, {
      text:
        `💨 *PULIZIA SESSIONI COMPLETATA!*\n\n` +
        `🗑️ File eliminati: ${deletedCount}\n` +
        `🔒 File conservati: ${skippedCount}\n\n` +
        `📁 Cartella: ${sessionFolder}\n` +
        `✅ creds.json conservato.`
    }, { quoted: message });

  } catch (error) {
    console.error('⚠️ Errore eliminazione sessioni:', error);

    await conn.sendMessage(message.chat, {
      text: "❌ Errore durante l'eliminazione dei file di sessione."
    }, { quoted: message });
  }
};

handler.help = ['deletession'];
handler.tags = ['owner'];
handler.command = /^(deletession|ds|clearallsession)$/i;
handler.owner = true;
handler.admin = false;

export default handler;
