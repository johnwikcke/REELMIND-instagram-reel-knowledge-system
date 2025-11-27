import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye, EyeOff, Check, AlertTriangle } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';

const InputField = ({ label, value, onChange, type = "text", placeholder }) => {
    const [show, setShow] = useState(false);
    const isPassword = type === "password";

    return (
        <div className="space-y-2">
            <label className="text-sm font-medium text-gray-400">{label}</label>
            <div className="relative">
                <input
                    type={isPassword && !show ? "password" : "text"}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all pr-12"
                />
                {isPassword && (
                    <button
                        onClick={() => setShow(!show)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    >
                        {show ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                )}
            </div>
        </div>
    );
};

export default function Settings() {
    const [keys, setKeys] = useState({
        TELEGRAM_BOT_TOKEN: '',
        GROQ_API_KEY: '',
        SUPABASE_URL: '',
        SUPABASE_KEY: '',
        RAPIDAPI_KEY: ''
    });
    const [status, setStatus] = useState({ type: '', msg: '' });

    useEffect(() => {
        // Load current config (masked)
        axios.get('/api/settings').then(res => {
            if (res.data) setKeys(prev => ({ ...prev, ...res.data }));
        }).catch(() => { });
    }, []);

    const handleSave = async () => {
        // Client-side validation
        const missing = [];
        if (!keys.TELEGRAM_BOT_TOKEN) missing.push('Telegram Bot Token');
        if (!keys.GROQ_API_KEY) missing.push('Groq API Key');
        if (!keys.SUPABASE_URL) missing.push('Supabase URL');
        if (!keys.SUPABASE_KEY) missing.push('Supabase Key');

        if (missing.length > 0) {
            setStatus({ type: 'error', msg: `Missing: ${missing.join(', ')}` });
            return;
        }

        setStatus({ type: 'loading', msg: 'Saving configuration...' });
        try {
            await axios.post('/api/settings', keys);
            setStatus({ type: 'success', msg: 'Configuration saved and applied! No restart needed.' });
        } catch (error) {
            setStatus({ type: 'error', msg: 'Failed to save configuration.' });
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto space-y-8"
        >
            <header>
                <h2 className="text-3xl font-bold text-white">Settings</h2>
                <p className="text-gray-400">Configure your API keys.</p>
            </header>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6 backdrop-blur-md">
                <InputField
                    label="Telegram Bot Token"
                    value={keys.TELEGRAM_BOT_TOKEN}
                    onChange={v => setKeys({ ...keys, TELEGRAM_BOT_TOKEN: v })}
                    type="password"
                    placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                />
                <InputField
                    label="Groq API Key"
                    value={keys.GROQ_API_KEY}
                    onChange={v => setKeys({ ...keys, GROQ_API_KEY: v })}
                    type="password"
                    placeholder="gsk_..."
                />
                <div className="grid grid-cols-2 gap-4">
                    <InputField
                        label="Supabase URL"
                        value={keys.SUPABASE_URL}
                        onChange={v => setKeys({ ...keys, SUPABASE_URL: v })}
                        placeholder="https://xyz.supabase.co"
                    />
                    <InputField
                        label="Supabase Key"
                        value={keys.SUPABASE_KEY}
                        onChange={v => setKeys({ ...keys, SUPABASE_KEY: v })}
                        type="password"
                        placeholder="eyJh..."
                    />
                </div>
                <InputField
                    label="RapidAPI Key (Optional)"
                    value={keys.RAPIDAPI_KEY}
                    onChange={v => setKeys({ ...keys, RAPIDAPI_KEY: v })}
                    type="password"
                    placeholder="Optional for Instagram API"
                />

                <div className="pt-4 flex items-center justify-between">
                    {status.msg && (
                        <div className={clsx(
                            "text-sm flex items-center gap-2",
                            status.type === 'success' ? "text-green-400" :
                                status.type === 'error' ? "text-red-400" : "text-blue-400"
                        )}>
                            {status.type === 'success' ? <Check size={16} /> :
                                status.type === 'error' ? <AlertTriangle size={16} /> :
                                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
                            {status.msg}
                        </div>
                    )}

                    <button
                        onClick={handleSave}
                        className="bg-primary hover:bg-primary/80 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-colors ml-auto"
                    >
                        <Save size={18} />
                        Save Changes
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
