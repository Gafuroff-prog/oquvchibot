import TelegramBot from "node-telegram-bot-api";
import fs from "fs";

// ❗ Tokenni tekshir — ortiqcha probel yo‘q bo‘lsin!
const token = "8465991694:AAHfx2g1ZYKHXjK6dMQ9YOHDJfDm9SQPNlY"; 
const bot = new TelegramBot(token.trim(), { polling: true });

// Admin ID larni raqam ko‘rinishida yoz
const admins = [5782037609];

const DATA_FILE = "data.json";
let userData = {};

function saveToFile(data) {
  let oldData = [];
  if (fs.existsSync(DATA_FILE)) {
    oldData = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
  }
  oldData.push(data);
  fs.writeFileSync(DATA_FILE, JSON.stringify(oldData, null, 2), "utf-8");
}

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  userData[chatId] = { step: 1 };

  bot.sendMessage(chatId, "👋 Assalomu alaykum! Ismingizni kiriting:");
});

bot.on("message", (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();

  if (!userData[chatId]) return;
  let step = userData[chatId].step;

  if (step === 1) {
    userData[chatId].name = text;
    userData[chatId].step = 2;
    bot.sendMessage(chatId, "Familiyangizni kiriting:");
  } else if (step === 2) {
    userData[chatId].surname = text;
    userData[chatId].step = 3;
    bot.sendMessage(chatId, "Sinfingizni kiriting (masalan: 9-A):");
  } else if (step === 3) {
    const sinfRegex = /^[0-9]{1,2}-[A-Za-zА-Яа-я]$/;
    if (!sinfRegex.test(text)) {
      return bot.sendMessage(chatId, "❌ Xato! Sinfni to‘g‘ri kiriting (masalan: 9-A).");
    }
    userData[chatId].class = text;
    userData[chatId].step = 4;
    bot.sendMessage(chatId, "Telefon raqamingizni kiriting (+998901234567):");
  } else if (step === 4) {
    const phoneRegex = /^(\+998|998)?[0-9]{9}$/;
    if (!phoneRegex.test(text)) {
      return bot.sendMessage(chatId, "❌ Xato! Telefon raqamini to‘g‘ri yozing (masalan: +998901234567).");
    }
    userData[chatId].phone = text;
    userData[chatId].step = 5;
    bot.sendMessage(chatId, "Maktab haqida fikringizni yozing:");
  } else if (step === 5) {
    userData[chatId].feedback = text;

    let info = {
      name: userData[chatId].name,
      surname: userData[chatId].surname,
      class: userData[chatId].class,
      phone: userData[chatId].phone,
      feedback: userData[chatId].feedback,
      time: new Date().toLocaleString(),
    };

    saveToFile(info);
    let message = `


Taklifingiz qabul qilindi! 👤 O'quvchi ${info.name}
    `;

    admins.forEach((adminId) => {
      bot.sendMessage(adminId, message);
    });

    bot.sendMessage(chatId, "Rahmat! Fikringiz yuborildi ✅");
    delete userData[chatId];
  }
});
