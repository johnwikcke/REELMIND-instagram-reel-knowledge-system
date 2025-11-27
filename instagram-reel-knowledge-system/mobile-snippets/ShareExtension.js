// ShareExtension.js
// This is a snippet to be used in a React Native project with 'react-native-share-menu' or similar library.

import { NativeModules, NativeEventEmitter } from 'react-native';

// Example using a hypothetical ShareExtension native module
// You would typically use a library like 'react-native-share-menu'
const ShareExtension = NativeModules.ShareExtension;

export const getSharedData = async () => {
    try {
        const data = await ShareExtension.data();
        // data.value will contain the shared text/URL
        return data;
    } catch (error) {
        console.error('Error getting shared data:', error);
        return null;
    }
};

export const processSharedUrl = async (url, apiUrl) => {
    if (!url || !url.includes('instagram.com')) {
        return { success: false, error: 'Not an Instagram URL' };
    }

    try {
        const response = await fetch(`${apiUrl}/api/save-reel`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                url: url,
                userId: 'mobile-user' // You should replace this with actual user ID logic
            }),
        });

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        return { success: false, error: error.message };
    }
};
