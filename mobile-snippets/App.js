// App.js Example
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getSharedData, processSharedUrl } from './ShareExtension';

// Replace with your actual server URL (e.g., ngrok or deployed server)
const API_URL = 'http://YOUR_SERVER_IP:3000';

export default function App() {
    const [status, setStatus] = useState('Waiting for share...');

    useEffect(() => {
        const checkShare = async () => {
            const data = await getSharedData();
            if (data && data.value) {
                setStatus(`Found URL: ${data.value}`);

                if (data.value.includes('instagram.com')) {
                    setStatus('Sending to Knowledge Base...');
                    const result = await processSharedUrl(data.value, API_URL);

                    if (result.success) {
                        setStatus('✅ Saved successfully!');
                    } else {
                        setStatus(`❌ Error: ${result.error}`);
                    }
                } else {
                    setStatus('❌ Not an Instagram URL');
                }
            }
        };

        // Check on mount
        checkShare();

        // In a real app, you'd add a listener for new shares while app is open
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.text}>{status}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    text: {
        fontSize: 18,
        textAlign: 'center',
        margin: 20,
    },
});
