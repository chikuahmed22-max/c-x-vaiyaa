
const fs = require("fs");
const path = require("path");
const pino = require("pino");

const sessionsDir = path.join(__dirname, "sessions");

if (!fs.existsSync(sessionsDir)) {
  fs.mkdirSync(sessionsDir, { recursive: true });
}

const activeSessions = new Map();

async function startPairing(telegramId, phoneNumber) {
  const id = String(telegramId);

  if (!/^\d+$/.test(id)) {
    throw new Error("Invalid Telegram user ID.");
  }

  const phone = String(phoneNumber).replace(/\D/g, "");

  if (phone.length < 10 || phone.length > 15) {
    throw new Error("সঠিক country code-সহ ফোন নম্বর দাও।");
  }

  if (activeSessions.has(id)) {
    throw new Error("তোমার একটি pairing request ইতিমধ্যে চলছে।");
  }

  const sessionPath = path.join(sessionsDir, id);

  fs.mkdirSync(sessionPath, { recursive: true });

  activeSessions.set(id, true);

  try {
    const {
      default: makeWASocket,
      useMultiFileAuthState,
      DisconnectReason
    } = await import("@whiskeysockets/baileys");

    const { state, saveCreds } =
      await useMultiFileAuthState(sessionPath);

    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: "silent" }),
      printQRInTerminal: false,
      browser: ["C.X Vaiyaa", "Chrome", "1.0.0"]
    });

    sock.ev.on("creds.update", saveCreds);

    const pairingCode = await sock.requestPairingCode(phone);

    return {
      code: pairingCode,
      socket: sock
    };
  } catch (error) {
    activeSessions.delete(id);
    throw error;
  }
}

function finishPairing(telegramId) {
  activeSessions.delete(String(telegramId));
}

module.exports = {
  startPairing,
  finishPairing
};
