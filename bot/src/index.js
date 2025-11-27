const express = require('express');
const cors = require('cors');
const { initBot } = require('./bot');
const config = require('./config/env');
const db = require('./services/db');
const ai = require('./services/ai');
const pipeline = require('./services/pipeline');

// Initialize Bot
const bot = initBot();

// Initialize Express
const app = express();
app.use(cors());
app.use(express.json());

// Helper: Validate Config
const validateConfig = () => {
    const required = ['telegramToken', 'groqApiKey', 'supabaseUrl', 'supabaseKey'];
    const missing = required.filter(k => !config[k]);
    return missing;
};

// Job Store (In-memory)
const jobs = {};

// API Endpoint: Save Reel (Used by Extension & Mobile App)
app.post('/api/save-reel', async (req, res) => {
    const missingKeys = validateConfig();
    if (missingKeys.length > 0) {
        return res.status(503).json({
            error: 'MISSING_CONFIG',
            message: `System is not configured. Missing: ${missingKeys.join(', ')}`,
            missing: missingKeys
        });
    }

    const { url, userId } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    const jobId = Date.now().toString();
    jobs[jobId] = { status: 'starting', message: 'Initializing...' };

    console.log(`API: Processing ${url} for user ${userId || 'anon'} (Job: ${jobId})`);

    // Run the pipeline asynchronously
    pipeline.processReel(url, userId || 'api_user', (status) => {
        console.log(`API Status [${url}]: ${status}`);
        jobs[jobId] = { status: 'processing', message: status };
    }).then(result => {
        console.log(`API Result [${url}]:`, result.success ? 'Success' : 'Failed');
        jobs[jobId] = {
            status: result.success ? 'completed' : 'failed',
            message: result.success ? 'Reel saved successfully!' : (result.error || 'Failed to save reel'),
            result: result
        };
    });

    res.json({ success: true, jobId, message: 'Processing started.' });
});

// API Endpoint: Check Job Status
app.get('/api/status/:jobId', (req, res) => {
    const { jobId } = req.params;
    const job = jobs[jobId];
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
});

// API Endpoint: Chat with Data (Used by Mobile App)
app.post('/api/chat', async (req, res) => {
    const missingKeys = validateConfig();
    if (missingKeys.length > 0) {
        return res.status(503).json({
            error: 'MISSING_CONFIG',
            message: `System is not configured. Missing: ${missingKeys.join(', ')}`,
            missing: missingKeys
        });
    }

    const { query, userId } = req.body;

    if (!query) return res.status(400).json({ error: 'Query is required' });

    console.log(`API Chat: "${query}" for user ${userId}`);

    // 1. Search
    const { data: results, error } = await db.searchReels(userId || 'api_user', query);

    if (error || !results || results.length === 0) {
        return res.json({ answer: "I couldn't find any saved reels related to that." });
    }

    // 2. Generate Answer
    const answer = await ai.generateAnswer(query, results);
    res.json({ answer });
});

// Old landing page removed in favor of React App

const path = require('path');
const fs = require('fs');

// API Endpoint for Settings (GET)
app.get('/api/settings', (req, res) => {
    // Read .env directly to show saved state (even if not restarted)
    let envContent = '';
    const envPath = path.join(__dirname, '../../.env');
    try {
        envContent = fs.readFileSync(envPath, 'utf8');
        console.log(`📖 Reading .env from: ${envPath} (${envContent.length} bytes)`);
    } catch (e) {
        console.error(`❌ Failed to read .env at ${envPath}:`, e.message);
    }

    const envMap = {};
    envContent.split('\n').forEach(line => {
        const parts = line.split('=');
        const k = parts[0].trim();
        const v = parts.slice(1).join('=').trim(); // Handle values with =
        if (k && !k.startsWith('#')) envMap[k] = v;
    });

    console.log('🔑 Keys found in .env:', Object.keys(envMap).join(', '));

    // Return masked config
    res.json({
        TELEGRAM_BOT_TOKEN: envMap.TELEGRAM_BOT_TOKEN ? '********' : '',
        GROQ_API_KEY: envMap.GROQ_API_KEY ? '********' : '',
        SUPABASE_URL: envMap.SUPABASE_URL ? '********' : '',
        SUPABASE_KEY: envMap.SUPABASE_KEY ? '********' : '',
        RAPIDAPI_KEY: envMap.RAPIDAPI_KEY ? '********' : ''
    });
});

// API Endpoint for Settings (POST)
app.post('/api/settings', (req, res) => {
    const newConfig = req.body;
    const envPath = path.join(__dirname, '../../.env');

    // 1. Read existing config to preserve un-managed keys (like PORT)
    let existingContent = '';
    try {
        if (fs.existsSync(envPath)) {
            existingContent = fs.readFileSync(envPath, 'utf8');
        }
    } catch (e) { }

    // Simple parser to get existing values
    const currentEnv = {};
    existingContent.split('\n').forEach(line => {
        const parts = line.split('=');
        const k = parts[0].trim();
        if (k && !k.startsWith('#')) {
            currentEnv[k] = parts.slice(1).join('=').trim();
        }
    });

    // 2. Merge new values AND Update process.env (Hot Reload)
    const keysToUpdate = ['TELEGRAM_BOT_TOKEN', 'GROQ_API_KEY', 'SUPABASE_URL', 'SUPABASE_KEY', 'RAPIDAPI_KEY'];
    keysToUpdate.forEach(key => {
        if (newConfig[key] && !newConfig[key].includes('****')) {
            currentEnv[key] = newConfig[key];
            process.env[key] = newConfig[key]; // Hot Reload!
        }
    });

    // 3. Generate Clean Content
    const newContent = Object.entries(currentEnv)
        .map(([k, v]) => `${k}=${v}`)
        .join('\n');

    console.log('📝 Writing clean .env to:', envPath);

    try {
        fs.writeFileSync(envPath, newContent);
        console.log('✅ Settings saved and applied successfully.');
        res.json({ success: true, message: 'Settings saved and applied! No restart needed.' });
    } catch (err) {
        console.error('❌ Failed to write .env:', err);
        res.status(500).json({ error: 'Failed to save settings to disk.' });
    }
});

// Serve React App (Production)
const clientBuildPath = path.join(__dirname, '../../client/dist');
console.log(`👉 Serving static files from: ${clientBuildPath}`);

// Log all requests to debug
app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.url}`);
    next();
});

app.use(express.static(clientBuildPath));

// Handle React Routing (Fallback to index.html)
app.get('*', (req, res) => {
    console.log(`⚠️ Route not found, serving index.html for: ${req.url}`);
    res.sendFile(path.join(clientBuildPath, 'index.html'));
});

app.listen(config.port, () => {
    console.log(`🚀 Server running on port ${config.port}`);
});

