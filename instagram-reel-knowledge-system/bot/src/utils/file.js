const fs = require('fs').promises;
const path = require('path');
const os = require('os');

const TEMP_DIR = path.join(process.cwd(), 'temp');

async function ensureTempDir() {
    try {
        await fs.access(TEMP_DIR);
    } catch {
        await fs.mkdir(TEMP_DIR, { recursive: true });
    }
    return TEMP_DIR;
}

async function cleanupFiles(files) {
    for (const file of files) {
        if (file) {
            try {
                await fs.unlink(file);
            } catch (err) {
                console.warn(`Failed to delete temp file ${file}:`, err.message);
            }
        }
    }
}

function getTempFilePath(filename) {
    return path.join(TEMP_DIR, filename);
}

module.exports = {
    ensureTempDir,
    cleanupFiles,
    getTempFilePath
};
