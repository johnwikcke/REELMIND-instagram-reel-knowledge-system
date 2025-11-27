const downloader = require('../services/downloader');
const media = require('../services/media');
const ai = require('../services/ai');
const db = require('../services/db');
const fileUtils = require('../utils/file');
const config = require('../config/env');

const INSTAGRAM_REGEX = /https?:\/\/(www\.)?instagram\.com\/(reel|p)\/([a-zA-Z0-9_-]+)/;

async function handleStart(bot, msg) {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId,
        '👋 Welcome to Reel Knowledge Base!\n\n' +
        'Send me any Instagram reel link and I\'ll save it for you.\n' +
        'Use /search <query> to find saved reels.\n' +
        'Use /stats to see your usage.'
    );
}

async function handleMessage(bot, msg) {
    const chatId = msg.chat.id;
    const text = msg.text;

    if (!text) return;

    // Check for Instagram URL
    // Check for Instagram URL
    const match = text.match(INSTAGRAM_REGEX);
    if (!match) {
        // If it's not a URL and not a command, treat it as a "Chat with Knowledge Base" request
        if (!text.startsWith('/')) {
            console.log(`Received chat query: "${text}"`);

            // 1. Search for relevant reels
            const { data: results, error } = await db.searchReels(chatId.toString(), text);

            if (error || !results || results.length === 0) {
                bot.sendMessage(chatId, "🤔 I couldn't find any saved reels related to that.");
                return;
            }

            bot.sendChatAction(chatId, 'typing');

            // 2. Generate AI Answer
            const answer = await ai.generateAnswer(text, results);
            bot.sendMessage(chatId, answer);
        }
        return;
    }

    const reelUrl = match[0];
    const reelId = match[3];

    // Check if already saved
    const { data: existing } = await db.findReelById(reelId);
    if (existing) {
        bot.sendMessage(chatId, '✅ Already saved this reel!');
        return;
    }

    const processingMsg = await bot.sendMessage(chatId, '⏳ Processing your reel...');
    const updateStatus = (text) => {
        bot.editMessageText(text, {
            chat_id: chatId,
            message_id: processingMsg.message_id
        }).catch(() => { }); // Ignore errors if message not modified
    };

    try {
        // 1. Download
        updateStatus('⏳ Step 1/4: Downloading video...');
        const downloadResult = await downloader.downloadReel(reelUrl, reelId);

        if (!downloadResult.success) {
            throw new Error(`Download failed: ${downloadResult.error}`);
        }

        const videoPath = downloadResult.filePath;

        // 2. Media Processing
        updateStatus('⏳ Step 2/4: Processing media...');
        const audioPath = await media.extractAudio(videoPath, reelId);
        const framePath = await media.extractFrame(videoPath, reelId);

        console.log('Audio Path:', audioPath);
        console.log('Frame Path:', framePath);

        // 3. AI Analysis
        updateStatus('⏳ Step 3/4: AI Analysis (This may take a moment)...');

        const [transcript, visualDescription] = await Promise.all([
            audioPath ? ai.transcribeAudio(audioPath) : null,
            framePath ? ai.analyzeVisuals(framePath) : null
        ]);

        console.log('Transcript:', transcript ? transcript.substring(0, 50) + '...' : 'None');
        console.log('Visual Description:', visualDescription ? visualDescription.substring(0, 50) + '...' : 'None');

        const extractedData = await ai.extractEntities(
            downloadResult.metadata.description,
            transcript || '',
            visualDescription || ''
        );

        console.log('Extracted Data:', JSON.stringify(extractedData, null, 2));

        // 4. Save to DB
        updateStatus('⏳ Step 4/4: Saving to database...');

        const embeddingText = `
            ${extractedData.summary}
            ${extractedData.concepts.join(' ')}
            ${extractedData.tools.join(' ')}
            ${transcript || ''}
        `.trim();

        const reelRecord = {
            reel_id: reelId,
            url: reelUrl,
            video_url: downloadResult.metadata.videoUrl,
            caption: downloadResult.metadata.description,
            transcript: transcript,
            visual_description: visualDescription,
            extracted_data: extractedData,
            embedding_text: embeddingText,
            user_id: chatId.toString(),
            author: downloadResult.metadata.author,
            thumbnail: downloadResult.metadata.thumbnail,
            duration: downloadResult.metadata.duration
        };

        const { error: dbError } = await db.saveReel(reelRecord);
        if (dbError) throw new Error(`Database error: ${dbError.message}`);

        // Cleanup
        await fileUtils.cleanupFiles([videoPath, audioPath, framePath]);

        // Success Response
        const summary =
            '✅ Reel Saved!\n\n' +
            `📝 ${extractedData.summary}\n\n` +
            `🏷️ Category: ${extractedData.category}\n` +
            `🔧 Tools: ${extractedData.tools.join(', ') || 'None'}\n` +
            `💡 Concepts: ${extractedData.concepts.slice(0, 5).join(', ')}\n\n` +
            `� **Steps:**\n${extractedData.step_by_step ? extractedData.step_by_step.map(s => '• ' + s).join('\n') : 'No steps extracted.'}\n\n` +
            `Use /search to find this later!`;

        updateStatus(summary);

    } catch (error) {
        console.error('Processing error:', error);
        updateStatus(`❌ Error: ${error.message}`);
    }
}

async function handleSearch(bot, msg, match) {
    const chatId = msg.chat.id;
    const query = match[1];

    if (!query) {
        bot.sendMessage(chatId, 'Please provide a search query. Example: /search ai tools');
        return;
    }

    console.log(`Searching for: "${query}" for user ${chatId}`);
    const { data: results, error } = await db.searchReels(chatId.toString(), query);

    if (error) {
        console.error('Search DB Error:', error);
        bot.sendMessage(chatId, '❌ Search failed.');
        return;
    }

    console.log(`Found ${results ? results.length : 0} results`);

    if (!results || results.length === 0) {
        bot.sendMessage(chatId, '❌ No reels found.');
        return;
    }

    let response = `🔍 Found ${results.length} reel(s):\n\n`;
    results.forEach((reel, i) => {
        const data = reel.extracted_data;
        response += `${i + 1}. ${data.summary}\n`;
        response += `   🔗 ${reel.url}\n\n`;
    });

    bot.sendMessage(chatId, response);
}

async function handleStats(bot, msg) {
    const chatId = msg.chat.id;
    const { count, error } = await db.getUserStats(chatId.toString());

    if (error) {
        bot.sendMessage(chatId, '❌ Could not fetch stats.');
        return;
    }

    bot.sendMessage(chatId, `📊 You have saved ${count} reels!`);
}

module.exports = {
    handleStart,
    handleMessage,
    handleSearch,
    handleStats
};
