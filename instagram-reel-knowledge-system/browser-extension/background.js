// background.js

// Replace with your server URL
const API_URL = 'http://localhost:3000/api/save-reel';

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "saveReel",
        title: "Save to Knowledge Base",
        contexts: ["link", "page"],
        documentUrlPatterns: ["*://www.instagram.com/reel/*", "*://instagram.com/reel/*"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "saveReel") {
        const url = info.linkUrl || info.pageUrl;

        if (url && url.includes('instagram.com/reel')) {
            saveReel(url);
        } else {
            console.log('Not a reel URL');
        }
    }
});

function saveReel(url) {
    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            url: url,
            userId: 'browser-user' // In real app, allow user to configure this
        })
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                chrome.notifications.create({
                    type: 'basic',
                    iconUrl: 'icon.png',
                    title: 'Reel Saved',
                    message: 'Processing started...'
                });
            } else {
                throw new Error(data.error);
            }
        })
        .catch(error => {
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icon.png',
                title: 'Error',
                message: 'Failed to save reel: ' + error.message
            });
        });
}
