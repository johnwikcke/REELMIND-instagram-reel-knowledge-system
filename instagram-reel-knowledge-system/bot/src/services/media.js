const { exec } = require('child_process');
const util = require('util');
const fileUtils = require('../utils/file');

const execPromise = util.promisify(exec);

async function extractAudio(videoPath, outputId) {
    try {
        const audioPath = fileUtils.getTempFilePath(`${outputId}.mp3`);
        const ffmpegPath = require('path').join(process.cwd(), 'bin', 'ffmpeg.exe');
        // Extract audio as MP3, overwrite if exists (-y)
        await execPromise(`"${ffmpegPath}" -i "${videoPath}" -vn -acodec libmp3lame -q:a 2 "${audioPath}" -y`);
        return audioPath;
    } catch (error) {
        console.error('Audio extraction error:', error.message);
        return null;
    }
}

async function extractFrame(videoPath, outputId) {
    try {
        const framePath = fileUtils.getTempFilePath(`${outputId}.jpg`);
        const ffmpegPath = require('path').join(process.cwd(), 'bin', 'ffmpeg.exe');
        // Extract first frame
        await execPromise(`"${ffmpegPath}" -i "${videoPath}" -vf "select=eq(n\\,0)" -vframes 1 "${framePath}" -y`);
        return framePath;
    } catch (error) {
        console.error('Frame extraction error:', error.message);
        return null;
    }
}

module.exports = {
    extractAudio,
    extractFrame
};
