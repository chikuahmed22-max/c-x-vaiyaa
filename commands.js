
const { Markup } = require("telegraf");
const { joinButtons } = require("./buttons");
const { startPairing } = require("./pair");

const BOT_NAME = "C.X Vaiyaa";
const waitingForPhone = new Set();

function registerCommands(bot) {
  bot.start(async (ctx) => {
    waitingForPhone.delete(ctx.from.id);

    await ctx.reply(
      `👋 Welcome to ${BOT_NAME}!\n\n` +
      `🤖 Public WhatsApp MD Pairing Bot\n\n` +
      `📌 Commands:\n` +
      `/start - Start Bot\n` +
      `/pair - WhatsApp Pairing\n` +
      `/status - Bot Status\n\n` +
      `👇 আমাদের গ্রুপ ও চ্যানেলে যুক্ত হও:`,
      joinButtons
    );
  });

  bot.command("pair", async (ctx) => {
    waitingForPhone.add(ctx.from.id);

    await ctx.reply(
      "🔗 WhatsApp Pairing\n\n" +
      "তোমার WhatsApp নম্বর country code-সহ পাঠাও।\n\n" +
      "উদাহরণ: 8801XXXXXXXXX\n\n" +
      "বাতিল করতে /cancel পাঠাও।"
    );
  });

  bot.command("cancel", async (ctx) => {
    waitingForPhone.delete(ctx.from.id);
    await ctx.reply("❌ Pairing request বাতিল করা হয়েছে।");
  });

  bot.command("status", async (ctx) => {
    await ctx.reply(
      `🤖 ${BOT_NAME}\n\n` +
      "🟢 Telegram Bot: Online\n" +
      "🟡 WhatsApp: Pairing system connected, session status not verified."
    );
  });

  bot.on("text", async (ctx) => {
    const userId = ctx.from.id;

    if (!waitingForPhone.has(userId)) return;

    const phone = ctx.message.text.trim();

    if (phone.startsWith("/")) return;

    if (!/^\+?\d{10,15}$/.test(phone.replace(/[\s-]/g, ""))) {
      await ctx.reply(
        "❌ নম্বরটি সঠিক নয়। Country code-সহ আবার পাঠাও।"
      );
      return;
    }

    waitingForPhone.delete(userId);

    try {
      await ctx.reply("⏳ Pairing code তৈরি হচ্ছে...");

      const result = await startPairing(
        userId,
        phone.replace(/\D/g, "")
      );

      await ctx.reply(
        `✅ তোমার Pairing Code:\n\n` +
        `${result.code}\n\n` +
        "WhatsApp খুলে Linked Devices → Link a Device → Link with phone number বেছে কোডটি দাও।\n\n" +
        "⚠️ এই কোড কাউকে দেবে না।"
      );
    } catch (error) {
      console.error("Pairing Error:", error);

      await ctx.reply(
        "❌ Pairing code তৈরি হয়নি। আবার চেষ্টা করো।"
      );
    }
  });
}

module.exports = { registerCommands };
