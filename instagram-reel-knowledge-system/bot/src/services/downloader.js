const { exec } = require('child_process');
const util = require('util');
const axios = require('axios');
const config = require('../config/env');
const fileUtils = require('../utils/file');

const execPromise = util.promisify(exec);

async function downloadWithYtDlp(url, outputId) {
    try {
        await fileUtils.ensureTempDir();
        const outputPath = fileUtils.getTempFilePath(`${outputId}.mp4`);

        // Get metadata first
        const ytDlpPath = require('path').join(process.cwd(), 'bin', 'yt-dlp.exe');
        // Fallback to global if local doesn't exist (or just try local first)
        const cmd = `"${ytDlpPath}" --dump-json "${url}"`;

        const { stdout } = await execPromise(cmd);
        const metadata = JSON.parse(stdout);

        // Download video
        await execPromise(`"${ytDlpPath}" -o "${outputPath}" "${url}"`);

        return {
            success: true,
            filePath: outputPath,
            metadata: {
                description: metadata.description || metadata.title || '',
                author: metadata.uploader || '',
                duration: metadata.duration || 0,
                thumbnail: metadata.thumbnail || '',
                originalUrl: url,
                videoUrl: metadata.url
            }
        };
    } catch (error) {
        console.error('yt-dlp error:', error.message);
        return { success: false, error: error.message };
    }
}

async function downloadWithRapidApi(url, outputId) {
    if (!config.rapidApiKey) {
        return { success: false, error: 'RapidAPI key not configured' };
    }

    try {
        // Extract shortcode
        // https://www.instagram.com/reel/C12345/ -> C12345
        const match = url.match(/\/(reel|p)\/([^\/]+)/);
        if (!match) return { success: false, error: 'Invalid Instagram URL' };
        const shortcode = match[2];

        const options = {
            method: 'GET',
            url: `https://${config.rapidApiHost}/v1/post_info`,
            params: { code_or_id_or_url: shortcode },
            headers: {
                'X-RapidAPI-Key': config.rapidApiKey,
                'X-RapidAPI-Host': config.rapidApiHost
            }
        };

        const response = await axios.request(options);
        const data = response.data.data;

        if (!data) return { success: false, error: 'No data found from RapidAPI' };

        // Download the video file manually
        const videoUrl = data.video_url;
        const outputPath = fileUtils.getTempFilePath(`${outputId}.mp4`);

        const writer = require('fs').createWriteStream(outputPath);
        const videoStream = await axios({
            url: videoUrl,
            method: 'GET',
            responseType: 'stream'
        });

        videoStream.data.pipe(writer);

        await new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });

        return {
            success: true,
            filePath: outputPath,
            metadata: {
                description: data.caption?.text || '',
                author: data.owner?.username || '',
                duration: data.video_duration || 0,
                thumbnail: data.thumbnail_src || data.display_url,
                originalUrl: url,
                videoUrl: videoUrl
            }
        };

    } catch (error) {
        console.error('RapidAPI error:', error.message);
        return { success: false, error: error.message };
    }
}

async function downloadReel(url, outputId) {
    console.log(`Attempting download with yt-dlp: ${url}`);
    const ytResult = await downloadWithYtDlp(url, outputId);

    if (ytResult.success) {
        return ytResult;
    }

    console.log('yt-dlp failed, falling back to RapidAPI...');
    return await downloadWithRapidApi(url, outputId);
}

module.exports = {
    downloadReel
};
