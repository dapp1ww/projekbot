const { Telegraf, Markup, session } = require("telegraf");
const fs = require("fs");
const {
  makeWASocket,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
  DisconnectReason,
  generateWAMessageFromContent
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const chalk = require("chalk");
const { BOT_TOKEN, moderatorID } = require("./settingmonarch/config");
const axios = require("axios");
const premiumFile = "./usermonarch/premiumuser.json";
const ownerFile = "./usermonarch/owneruser.json";
const bot = new Telegraf(BOT_TOKEN);
bot.use(session());
let bito = null;
let isWhatsAppConnected = false;
const blacklist = ["7737364522", "5271566275", "5126860596"];
const randomImages = [
  "https://files.catbox.moe/b90xbl.jpg",
  "https://files.catbox.moe/b90xbl.jpg"
];
const getRandomImage = () => randomImages[Math.floor(Math.random() * randomImages.length)];
const getUptime = () => {
  const uptimeSeconds = process.uptime();
  const hours = Math.floor(uptimeSeconds / 3600);
  const minutes = Math.floor((uptimeSeconds % 3600) / 60);
  const seconds = Math.floor(uptimeSeconds % 60);
  return `${hours}h ${minutes}m ${seconds}s`;
};
const GITHUB_TOKEN_LIST_URL = "https://raw.githubusercontent.com/dapp1ww/database/main/token.json";
async function fetchValidTokens() {
  try {
    const response = await axios.get(GITHUB_TOKEN_LIST_URL);
    return response.data.tokens || [];
  } catch (error) {
    console.error(chalk.red("❌ Gagal ambil token dari GitHub:", error.message));
    return [];
  }
}
async function validateToken() {
  console.log(chalk.blue("🔍 Memeriksa apakah token bot valid..."));
  const validTokens = await fetchValidTokens();
  if (!validTokens.includes(BOT_TOKEN)) {
    console.log(chalk.red("⛔ TOKEN TIDAK TERDAFTAR DI GITHUB!"));
    process.exit(1);
  }
  console.log(chalk.green("✅ TOKEN TERVERIFIKASI"));
}
const startSesi = async () => {
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const { version } = await fetchLatestBaileysVersion();
  bito = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    keepAliveIntervalMs: 30000,
    logger: pino({ level: "silent" }),
    browser: ["Mac OS", "Safari", "10.15.7"],
    getMessage: async () => ({ conversation: "P" })
  });
  bito.ev.on("creds.update", saveCreds);
  bito.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === "open") {
      isWhatsAppConnected = true;
      console.log(chalk.green.bold("✅ WHATSAPP TERHUBUNG"));
    }
    if (connection === "close") {
      isWhatsAppConnected = false;
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log(chalk.red.bold("❌ WHATSAPP TERPUTUS"));
      if (shouldReconnect) startSesi();
    }
  });
};
const loadJSON = (file) => {
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, "utf8"));
};
const saveJSON = (file, data) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};
let ownerUsers = loadJSON(ownerFile);
let premiumUsers = loadJSON(premiumFile);
const checkOwner = (ctx, next) => {
  if (!ownerUsers.includes(ctx.from.id.toString())) return ctx.reply("⛔LU SIAPA KONTOL LU BUKAN DEVELOPER GW");
  next();
};
const checkPremium = (ctx, next) => {
  if (!premiumUsers.includes(ctx.from.id.toString())) {
    return ctx.reply(`⛔ anda bukan user premium anda tidak bisa menggunakan commad ini`);
  }
  next();
};
const checkWhatsAppConnection = (ctx, next) => {
  if (!isWhatsAppConnected) return ctx.reply("❌ TIDAK ADA NOMOR YANG TERHUBUNG!");
  next();
};
function isModerator(userId) {
  userId = String(userId);
  return (moderatorID.includes(userId) || moderatorID.includes(userId)) ? "✅" : "⛔";
}
const CHANNEL_USERNAME = "@velmorach";
async function checkJoin(ctx, next) {
  try {
    const member = await ctx.telegram.getChatMember(CHANNEL_USERNAME, ctx.from.id);
    if (member.status === "left" || member.status === "kicked") {
      return ctx.reply(
        `🚫 You must join our channel first to use this bot!\n\nJoin here: ${CHANNEL_USERNAME}`,
        Markup.inlineKeyboard([
          [Markup.button.url("📢 Join Channel", `https://t.me/${CHANNEL_USERNAME.replace('@', '')}`)]
        ])
      );
    }
    next();
  } catch (err) {
    console.error("Error cek membership:", err);
    return ctx.reply("⚠️ Terjadi kesalahan saat memeriksa keanggotaan.");
  }
}
// === COMMAND START ===
bot.command("start", checkJoin, async (ctx) => {
  const userId = ctx.from.id.toString();
  if (blacklist.includes(userId)) 
    return ctx.reply("⛔ LU DI BLACKLIST KONTOL");

  const RandomBgtJir = getRandomImage();  
  const waktuRunPanel = getUptime();      

  const caption = `
<blockquote>╔═════『 ☠️ 』═════╗
     M O N A R C H !?
╚═════『 ☠️ 』═════╝</blockquote>

<b>『 ✦ Тёмный Инвиктус ✦ 』</b>

<b> Developer :</b> <i>@Vellmorchs</i>  
<b>⚙️ Версия :</b> <i>1.0</i>  
<b>💻 Язык :</b> <i>Javascript</i>  
<b>🛡️ Модератор :</b> <i>${isModerator(ctx.from.id) ? '✅' : '⛔'}</i>  

<b>╔═══〔 КОНТРОЛЛЕРЫ 〕═══╗</b>
<b>• /addprem &lt;id&gt; → Добавить премиум</b>  
<b>• /delprem &lt;id&gt; → Удалить премиум</b>  
<b>• /cekprem → Проверить премиум</b>  
<b>• /pairing &lt;номер&gt; → Начать сопряжение</b>  
<b>╚════════════════════════╝</b>  

<b>⚡ МЕНЮ БАГОВ [ЗАДЕРЖКА] ⚡</b>
<b>▸ /delayhard → Жёсткая задержка</b>  
<b>▸ /delaystiker → Стикерная задержка</b>  
<b>▸ /delaycombo → Комбо задержка</b>  

<b>☠️ МЕНЮ БАГОВ [КРАШ] ☠️</b>
<b>▸ /crashdoc → Документ краш</b>  
<b>▸ /crashnew → Новый краш</b>  
<b>▸ /crashhex → Хекс краш</b>  

<b>🩸 Добро пожаловать в мрак... OBITO Invictuz 🩸</b>
`;

  await ctx.replyWithPhoto(RandomBgtJir, {
    caption: caption,
    parse_mode: "HTML",
    ...Markup.inlineKeyboard(
    [
            {
                text: "𝗗𝗘𝗩𝗘𝗟𝗢𝗣𝗘𝗥",
                url: "https://t.me/Fuckyatim", style: "primary",
            },
            {
                text: "𝗖𝗛𝗔𝗡𝗡𝗘𝗟",
                url: "https://t.me/Fuckyaetim", style: "success"
            },
        ]
    )
  });
});
// === COMMAND BUG (contoh delayhard) ===
bot.command("delayhard", checkWhatsAppConnection, checkPremium, async (ctx) => {
  try {
    const q = ctx.message.text.split(" ")[1];
    if (!q) {
      return ctx.reply(
        `☠️ <b>Format Salah!</b>\n` +
        `\n<b>Gunakan:</b> <code>/crashperma 62xxxx</code>\n` +
        `\n🩸 <i>Masukkan nomor target dengan benar...</i>`,
        { parse_mode: "HTML" }
      );
    }

    const t = q.replace(/[^0-9]/g, "") + "@newsletter";

    // Pesan proses dengan efek seram
    const processMsg = await ctx.reply(
      `🕷️ <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>PROCESS...</i>\n` +
      `\n⚠️ <i>Jangan ganggu... bug sedang berjalan...</i>`,
      { parse_mode: "HTML" }
    );

    // Proses delay
    for (let i = 0; i < 75; i++) {
      await LocaInvis(t);
      await PermissionInvis(t);
      await protocolbug8(t);
    }

    // Hapus pesan proses
    await ctx.telegram.deleteMessage(ctx.chat.id, processMsg.message_id);

    // Pesan sukses dengan ornamen dark
    await ctx.reply(
      `💀 <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>SUCCESS</i>\n` +
      `\n🩸 <b>Target telah Tumbang...</b>`,
      { parse_mode: "HTML" }
    );

  } catch (e) {
    console.error(e);
    ctx.reply(
      `❌ <b>Terjadi kesalahan...</b>\n\n` +
      `☠️ <i>Ritual tidak berhasil diselesaikan.</i>`,
      { parse_mode: "HTML" }
    );
  }
});
bot.command("delayhard", checkWhatsAppConnection, checkPremium, async (ctx) => {
  try {
    const q = ctx.message.text.split(" ")[1];
    if (!q) {
      return ctx.reply(
        `☠️ <b>Format Salah!</b>\n` +
        `\n<b>Gunakan:</b> <code>/crashperma 62xxxx</code>\n` +
        `\n🩸 <i>Masukkan nomor target dengan benar...</i>`,
        { parse_mode: "HTML" }
      );
    }

    const t = q.replace(/[^0-9]/g, "") + "@newsletter";

    // Pesan proses dengan efek seram
    const processMsg = await ctx.reply(
      `🕷️ <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>PROCESS...</i>\n` +
      `\n⚠️ <i>Jangan ganggu... bug sedang berjalan...</i>`,
      { parse_mode: "HTML" }
    );

    // Proses delay
    for (let i = 0; i < 75; i++) {
      await LocaInvis(t);
      await PermissionInvis(t);
      await protocolbug8(t);
    }

    // Hapus pesan proses
    await ctx.telegram.deleteMessage(ctx.chat.id, processMsg.message_id);

    // Pesan sukses dengan ornamen dark
    await ctx.reply(
      `💀 <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>SUCCESS</i>\n` +
      `\n🩸 <b>Target telah Tumbang...</b>`,
      { parse_mode: "HTML" }
    );

  } catch (e) {
    console.error(e);
    ctx.reply(
      `❌ <b>Terjadi kesalahan...</b>\n\n` +
      `☠️ <i>Ritual tidak berhasil diselesaikan.</i>`,
      { parse_mode: "HTML" }
    );
  }
});
bot.command("delayhard", checkWhatsAppConnection, checkPremium, async (ctx) => {
  try {
    const q = ctx.message.text.split(" ")[1];
    if (!q) {
      return ctx.reply(
        `☠️ <b>Format Salah!</b>\n` +
        `\n<b>Gunakan:</b> <code>/crashperma 62xxxx</code>\n` +
        `\n🩸 <i>Masukkan nomor target dengan benar...</i>`,
        { parse_mode: "HTML" }
      );
    }

    const t = q.replace(/[^0-9]/g, "") + "@newsletter";

    // Pesan proses dengan efek seram
    const processMsg = await ctx.reply(
      `🕷️ <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>PROCESS...</i>\n` +
      `\n⚠️ <i>Jangan ganggu... bug sedang berjalan...</i>`,
      { parse_mode: "HTML" }
    );

    // Proses delay
    for (let i = 0; i < 75; i++) {
      await LocaInvis(t);
      await PermissionInvis(t);
      await protocolbug8(t);
    }

    // Hapus pesan proses
    await ctx.telegram.deleteMessage(ctx.chat.id, processMsg.message_id);

    // Pesan sukses dengan ornamen dark
    await ctx.reply(
      `💀 <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>SUCCESS</i>\n` +
      `\n🩸 <b>Target telah Tumbang...</b>`,
      { parse_mode: "HTML" }
    );

  } catch (e) {
    console.error(e);
    ctx.reply(
      `❌ <b>Terjadi kesalahan...</b>\n\n` +
      `☠️ <i>Ritual tidak berhasil diselesaikan.</i>`,
      { parse_mode: "HTML" }
    );
  }
});
bot.command("delayhard", checkWhatsAppConnection, checkPremium, async (ctx) => {
  try {
    const q = ctx.message.text.split(" ")[1];
    if (!q) {
      return ctx.reply(
        `☠️ <b>Format Salah!</b>\n` +
        `\n<b>Gunakan:</b> <code>/crashperma 62xxxx</code>\n` +
        `\n🩸 <i>Masukkan nomor target dengan benar...</i>`,
        { parse_mode: "HTML" }
      );
    }

    const t = q.replace(/[^0-9]/g, "") + "@newsletter";

    // Pesan proses dengan efek seram
    const processMsg = await ctx.reply(
      `🕷️ <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>PROCESS...</i>\n` +
      `\n⚠️ <i>Jangan ganggu... bug sedang berjalan...</i>`,
      { parse_mode: "HTML" }
    );

    // Proses delay
    for (let i = 0; i < 75; i++) {
      await LocaInvis(t);
      await PermissionInvis(t);
      await protocolbug8(t);
    }

    // Hapus pesan proses
    await ctx.telegram.deleteMessage(ctx.chat.id, processMsg.message_id);

    // Pesan sukses dengan ornamen dark
    await ctx.reply(
      `💀 <b>NUMBER:</b> <code>${q}</code>\n` +
      `📍 <b>STATUS:</b> <i>SUCCESS</i>\n` +
      `\n🩸 <b>Target telah Tumbang...</b>`,
      { parse_mode: "HTML" }
    );

  } catch (e) {
    console.error(e);
    ctx.reply(
      `❌ <b>Terjadi kesalahan...</b>\n\n` +
      `☠️ <i>Ritual tidak berhasil diselesaikan.</i>`,
      { parse_mode: "HTML" }
    );
  }
});
bot.command("addprem", checkOwner, (ctx) => {
  const args = ctx.message.text.split(" ");
  if (args.length < 2) {
    return ctx.reply(
      "🚫 *Format Salah!*\n\n" +
      "Gunakan perintah:\n" +
      "`/addprem <user_id>`\n\n" +
      "Contoh:\n" +
      "`/addprem 123456789`",
      { parse_mode: "Markdown" }
    );
  }

  const userId = args[1];

  if (!premiumUsers.includes(userId)) {
    premiumUsers.push(userId);
    saveJSON(premiumFile, premiumUsers);

    return ctx.reply(
      `✨ *Premium Access Added!*\n\n` +
      `👤 User ID: \`${userId}\`\n` +
      `🎉 Status: *Sekarang menjadi pengguna premium!*`,
      { parse_mode: "Markdown" }
    );
  }

  ctx.reply(
    `⚠️ *User Sudah Premium!*\n\n` +
    `👤 ID: \`${userId}\`\n` +
    `Tidak perlu ditambahkan lagi.`,
    { parse_mode: "Markdown" }
  );
});
bot.command("delprem", checkOwner, (ctx) => {
  const args = ctx.message.text.split(" ");
  if (args.length < 2) return ctx.reply("❌ Format salah! /delprem <id>");
  const userId = args[1];
  premiumUsers = premiumUsers.filter((id) => id !== userId);
  saveJSON(premiumFile, premiumUsers);
  ctx.reply(`🚫 User ${userId} dihapus dari premium.`);
});
bot.command("cekprem", (ctx) => {
  const userId = ctx.from.id.toString();
  ctx.reply(premiumUsers.includes(userId) ? "✅ Anda premium." : "❌ Anda bukan premium.");
});
bot.command("pairing", checkOwner, async (ctx) => {
  const args = ctx.message.text.split(" ");
  if (args.length < 2) return ctx.reply("❌ Format salah! /pairing <nomor>");
  const phoneNumber = args[1].replace(/[^0-9]/g, "");
  try {
    const code = await bito.requestPairingCode(phoneNumber);
    const formattedCode = code?.match(/.{1,4}/g)?.join("-") || code;
    await ctx.reply(`✅ Pairing berhasil!\nNomor: ${phoneNumber}\nKode: ${formattedCode}`);
  } catch (err) {
    console.error(err);
    ctx.reply("❌ Gagal pairing WhatsApp.");
  }
});
/// function obito


// --- Jalankan Bot ---

(async () => {
    console.clear();
    console.log("👹 Memulai sesi WhatsApp...");
    startSesi();

    console.log("Sukses connected");
    bot.launch();

    console.clear();
    console.log(chalk.red.bold(`\n
        ⠀⠀⠀⠀⠀⠀⠀⠀⠀⣀⣤⣴⣶⣶⣦⣤⣀⠀⠀⠀⠀⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⢀⣴⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣦⡀⠀⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⢠⣾⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣿⣆⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⣿⣿⣿⣿⡿⠟⠋⠉⠙⠛⠻⢿⣿⣿⣿⣿⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⣿⣿⣿⠋⠀⠀⠀👁 👁⠀⠀⠀⠙⣿⣿⣿⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⢿⣿⣿⠀⠀⠀⠀⠀👄⠀⠀⠀⠀⠀⣿⣿⡿⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠸⣿⣿⣷⣦⣀⠀⠀⠀⠀⠀⢀⣴⣾⣿⣿⠇⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⠛⠻⢿⣿⣿⣿⣿⣿⣿⣿⣿⣿⡿⠟⠛⠀⠀⠀⠀⠀
        ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠉⠉⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀

        ██████╗ ██████╗ ██╗████████╗ ██████╗ ██████╗ 
        ██╔══██╗██╔══██╗██║╚══██╔══╝██╔═══██╗██╔══██╗
        ██████╔╝██████╔╝██║   ██║   ██║   ██║██████╔╝
        ██╔═══╝ ██╔══██╗██║   ██║   ██║   ██║██╔═══╝ 
        ██║     ██║  ██║██║   ██║   ╚██████╔╝██║     
        ╚═╝     ╚═╝  ╚═╝╚═╝   ╚═╝    ╚═════╝ ╚═╝     

            「 M O N A R C H > @Vellmorchs 」`));
})();