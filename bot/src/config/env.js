const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../../.env') });

const requiredKeys = [
    'TELEGRAM_BOT_TOKEN',
    'GROQ_API_KEY',
    'SUPABASE_URL',
    'SUPABASE_KEY'
];

const missingKeys = requiredKeys.filter(key => !process.env[key]);

if (missingKeys.length > 0) {
    console.warn(`⚠️ Missing environment variables: ${missingKeys.join(', ')}`);
    console.warn('Some features may not work correctly.');
}

module.exports = {
    get telegramToken() { return process.env.TELEGRAM_BOT_TOKEN; },
    get groqApiKey() { return process.env.GROQ_API_KEY; },
    get supabaseUrl() { return process.env.SUPABASE_URL; },
    get supabaseKey() { return process.env.SUPABASE_KEY; },
    get rapidApiKey() { return process.env.RAPIDAPI_KEY; },
    get rapidApiHost() { return process.env.RAPIDAPI_HOST || 'instagram-scraper-api2.p.rapidapi.com'; },
    get port() { return process.env.PORT || 3000; }
};
