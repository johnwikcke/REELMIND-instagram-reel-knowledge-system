const TelegramBot = require('node-telegram-bot-api');
const config = require('../config/env');
const handlers = require('./handlers');

function initBot() {
    if (!config.telegramToken) {
        console.error('❌ Telegram Bot Token missing.');
        return null;
    }

    const bot = new TelegramBot(config.telegramToken, { polling: true });

    // Commands
    bot.onText(/\/start/, (msg) => handlers.handleStart(bot, msg));
    bot.onText(/\/search (.+)/, (msg, match) => handlers.handleSearch(bot, msg, match));
    bot.onText(/\/stats/, (msg) => handlers.handleStats(bot, msg));

    // General Messages
    bot.on('message', (msg) => handlers.handleMessage(bot, msg));

    console.log('🤖 Telegram Bot initialized and polling...');
    return bot;
}

module.exports = {
    initBot
};
