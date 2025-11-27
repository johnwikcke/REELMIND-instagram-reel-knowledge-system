import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Link as LinkIcon, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';

export default function Home() {
    const [url, setUrl] = useState('');
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [message, setMessage] = useState('');

    const handleSave = async () => {
        if (!url) return;

        setStatus('loading');
        setMessage('Starting process...');

        try {
            // Get User ID from localStorage or default
            const userId = localStorage.getItem('telegram_user_id') || 'web_user';

            const res = await axios.post('/api/save-reel', { url, userId });
            const jobId = res.data.jobId;

            // Poll for status
            const interval = setInterval(async () => {
                try {
                    const statusRes = await axios.get(`/api/status/${jobId}`);
                    const job = statusRes.data;

                    if (job.status === 'processing') {
                        setMessage(job.message);
                    } else if (job.status === 'completed') {
                        clearInterval(interval);
                        setStatus('success');
                        setMessage(job.message);
                        setUrl('');
                    } else if (job.status === 'failed') {
                        clearInterval(interval);
                        setStatus('error');
                        setMessage(job.message);
                    }
                } catch (e) {
                    clearInterval(interval);
                    setStatus('error');
                    setMessage('Lost connection to server.');
                }
            }, 1000);

        } catch (error) {
            setStatus('error');
            const errData = error.response?.data;
            if (errData?.error === 'MISSING_CONFIG') {
                setMessage('⚠️ System not configured. Please go to Settings and add your API keys.');
            } else {
                setMessage(errData?.error || 'Failed to save reel. Make sure the server is running.');
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12 max-w-4xl mx-auto"
        >
            <header className="text-center space-y-4">
                <h2 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-200 to-gray-500">
                    Reel Knowledge Base
                </h2>
                <p className="text-xl text-gray-400">
                    Turn your Instagram Reels into a searchable second brain.
                </p>
            </header>

            {/* Input Section */}
            <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
                <div className="relative p-8 bg-black/50 backdrop-blur-xl border border-white/10 rounded-2xl space-y-6">

                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <LinkIcon className="h-5 w-5 text-gray-500" />
                            </div>
                            <input
                                type="text"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="Paste Instagram Reel Link here..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all outline-none"
                            />
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={status === 'loading' || !url}
                            className="bg-white text-black font-bold px-8 py-4 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {status === 'loading' ? <Loader2 className="animate-spin" /> : <Plus />}
                            <span>Save Reel</span>
                        </button>
                    </div>

                    {/* Status Message */}
                    {status !== 'idle' && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className={clsx(
                                "p-4 rounded-xl flex items-center gap-3",
                                status === 'loading' && "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                                status === 'success' && "bg-green-500/10 text-green-400 border border-green-500/20",
                                status === 'error' && "bg-red-500/10 text-red-400 border border-red-500/20",
                            )}
                        >
                            {status === 'loading' && <Loader2 className="animate-spin" />}
                            {status === 'success' && <CheckCircle />}
                            {status === 'error' && <AlertCircle />}
                            <span>{message}</span>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { title: "AI Analysis", desc: "Extracts insights, tools, and summaries automatically." },
                    { title: "Semantic Search", desc: "Find reels by concept, not just keywords." },
                    { title: "Chat Interface", desc: "Ask questions about your saved content." }
                ].map((item, i) => (
                    <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors">
                        <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                        <p className="text-gray-400">{item.desc}</p>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}
