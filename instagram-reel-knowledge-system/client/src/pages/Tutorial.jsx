import { motion } from 'framer-motion';
import { ChevronRight, ExternalLink, Copy } from 'lucide-react';

const Step = ({ number, title, children }) => (
    <div className="flex gap-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold border border-primary/20">
            {number}
        </div>
        <div className="space-y-2 pb-8 border-l border-white/10 ml-4 pl-8 -mt-2 last:border-0">
            <h3 className="text-lg font-bold text-white">{title}</h3>
            <div className="text-gray-400 text-sm leading-relaxed space-y-2">
                {children}
            </div>
        </div>
    </div>
);

const CodeBlock = ({ code }) => (
    <div className="bg-black/40 rounded-lg p-3 font-mono text-xs text-gray-300 border border-white/5 flex justify-between items-center group">
        <code>{code}</code>
        <button
            onClick={() => navigator.clipboard.writeText(code)}
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all"
        >
            <Copy size={14} />
        </button>
    </div>
);

export default function Tutorial() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto space-y-8"
        >
            <header>
                <h2 className="text-3xl font-bold text-white">Getting Started</h2>
                <p className="text-gray-400">How to set up your Reel Knowledge Base.</p>
            </header>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-md space-y-8">
                <Step number="1" title="Get Telegram Bot Token">
                    <p>1. Open Telegram and search for <b>@BotFather</b>.</p>
                    <p>2. Click <b>Start</b> and send the command <code>/newbot</code>.</p>
                    <p>3. Choose a name for your bot (e.g., <i>My Reel Bot</i>).</p>
                    <p>4. Choose a username ending in 'bot' (e.g., <i>my_reel_knowledge_bot</i>).</p>
                    <p>5. Copy the <b>HTTP API Token</b> provided by BotFather.</p>
                    <CodeBlock code="123456789:ABCdefGHIjklMNOpqrsTUVwxyz" />
                </Step>

                <Step number="2" title="Get Groq API Key (The Brain)">
                    <p>1. Go to <a href="https://console.groq.com" target="_blank" className="text-primary hover:underline inline-flex items-center gap-1">Groq Console <ExternalLink size={12} /></a>.</p>
                    <p>2. Sign up or Log in.</p>
                    <p>3. Navigate to <b>API Keys</b> in the sidebar.</p>
                    <p>4. Click <b>Create API Key</b> and give it a name.</p>
                    <p>5. Copy the key starting with <code>gsk_</code>.</p>
                </Step>

                <Step number="3" title="Setup Supabase Database (The Memory)">
                    <p>1. Create a new project on <a href="https://supabase.com" target="_blank" className="text-primary hover:underline inline-flex items-center gap-1">Supabase <ExternalLink size={12} /></a>.</p>
                    <p>2. Once ready, go to the <b>SQL Editor</b> (sidebar icon).</p>
                    <p>3. Click <b>New Query</b> and paste the setup script from the repo (<code>setup.sql</code>).</p>
                    <p>4. Click <b>Run</b> to create the tables.</p>
                    <p>5. Go to <b>Project Settings</b> &gt; <b>API</b>.</p>
                    <p>6. Copy the <b>Project URL</b> and <b>anon public</b> key.</p>
                </Step>

                <Step number="4" title="Configure App">
                    <p>1. Go to the <b>Settings</b> page in this app.</p>
                    <p>2. Paste all your keys into the respective fields.</p>
                    <p>3. Click <b>Save Changes</b>.</p>
                    <p>4. The server will restart automatically. If you see a green success message, you are ready!</p>
                </Step>
            </div>
        </motion.div>
    );
}
