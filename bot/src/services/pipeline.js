const downloader = require('./downloader');
const media = require('./media');
const ai = require('./ai');
const db = require('./db');
const fileUtils = require('../utils/file');

async function processReel(url, userId, statusCallback = () => { }) {
    try {
        const reelIdMatch = url.match(/\/reel\/([a-zA-Z0-9_-]+)/);
        const reelId = reelIdMatch ? reelIdMatch[1] : 'unknown_' + Date.now();

        // Check if already saved
        const { data: existing } = await db.findReelById(reelId);
        if (existing) {
            statusCallback('✅ Already saved this reel!');
            return { success: true, message: 'Already saved', data: existing };
        }

        // 1. Download
        statusCallback('⏳ Step 1/4: Downloading video...');
        const downloadResult = await downloader.downloadReel(url, reelId);

        if (!downloadResult.success) {
            throw new Error(`Download failed: ${downloadResult.error}`);
        }

        const videoPath = downloadResult.filePath;

        // 2. Media Processing
        statusCallback('⏳ Step 2/4: Processing media...');
        const audioPath = await media.extractAudio(videoPath, reelId);
        const framePath = await media.extractFrame(videoPath, reelId);

        // 3. AI Analysis
        statusCallback('⏳ Step 3/4: AI Analysis (This may take a moment)...');

        const [transcript, visualDescription] = await Promise.all([
            audioPath ? ai.transcribeAudio(audioPath) : null,
            framePath ? ai.analyzeVisuals(framePath) : null
        ]);

        const extractedData = await ai.extractEntities(
            downloadResult.metadata.description,
            transcript || '',
            visualDescription || ''
        );

        // 4. Save to DB
        statusCallback('⏳ Step 4/4: Saving to database...');

        const embeddingText = `
            ${extractedData.summary}
            ${extractedData.concepts.join(' ')}
            ${extractedData.tools.join(' ')}
            ${transcript || ''}
        `.trim();

        const reelRecord = {
            reel_id: reelId,
            url: url,
            video_url: downloadResult.metadata.videoUrl,
            caption: downloadResult.metadata.description,
            transcript: transcript,
            visual_description: visualDescription,
            extracted_data: extractedData,
            embedding_text: embeddingText,
            user_id: userId,
            author: downloadResult.metadata.author,
            thumbnail: downloadResult.metadata.thumbnail,
            duration: downloadResult.metadata.duration
        };

        const { error: dbError } = await db.saveReel(reelRecord);
        if (dbError) throw new Error(`Database error: ${dbError.message}`);

        // Cleanup
        await fileUtils.cleanupFiles([videoPath, audioPath, framePath]);

        return { success: true, data: reelRecord };

    } catch (error) {
        console.error('Pipeline Error:', error);
        statusCallback(`❌ Error: ${error.message}`);
        return { success: false, error: error.message };
    }
}

module.exports = { processReel };
