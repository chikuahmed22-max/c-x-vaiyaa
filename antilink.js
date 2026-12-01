
const LINK_REGEX =
  /(https?:\/\/|www\.|chat\.whatsapp\.com\/|t\.me\/|whatsapp\.com\/channel\/)/i;

async function antiLink(sock, update) {
  try {
    const message = update.messages?.[0];

    if (!message || !message.key?.remoteJid) return;
    if (!message.key.remoteJid.endsWith("@g.us")) return;
    if (message.key.fromMe) return;

    const text =
      message.message?.conversation ||
      message.message?.extendedTextMessage?.text ||
      "";

    if (!LINK_REGEX.test(text)) return;

    const group = message.key.remoteJid;
    const sender = message.key.participant;

    if (!sender) return;

    const metadata = await sock.groupMetadata(group);

    const botJid = sock.user?.id?.split(":")[0] + "@s.whatsapp.net";

    const bot = metadata.participants.find(
      (participant) => participant.id === botJid
    );

    const senderInfo = metadata.participants.find(
      (participant) => participant.id === sender
    );

    // গ্রুপ অ্যাডমিনের মেসেজ ডিলিট করবে না
    if (senderInfo?.admin) return;

    // বট অ্যাডমিন না হলে মেসেজ ডিলিট করতে পারবে না
    if (!bot?.admin) return;

    await sock.sendMessage(group, {
      delete: message.key
    });

  } catch (error) {
    console.error("Anti-Link Error:", error.message);
  }
}

function activateAntiLink(sock) {
  sock.ev.on("messages.upsert", async (update) => {
    await antiLink(sock, update);
  });
}

module.exports = { activateAntiLink };
