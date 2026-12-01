
const { Markup } = require("telegraf");

const joinButtons = Markup.inlineKeyboard([
  [
    Markup.button.url(
      "📢 JOIN GROUP 1",
      "https://t.me/+W9yhk4ptUPpjZTVl"
    ),
    Markup.button.url(
      "📢 JOIN GROUP 2",
      "https://t.me/+rYqqrLJyv3BkNTc1"
    )
  ],
  [
    Markup.button.url(
      "📡 TELEGRAM CHANNEL",
      "https://t.me/+uMkVUnJU6Cg2Njdl"
    )
  ],
  [
    Markup.button.url(
      "🌿 WHATSAPP CHANNEL",
      "https://whatsapp.com/channel/0029VbC0cUX2phHNm35Mlq0v"
    )
  ]
]);

module.exports = { joinButtons };
