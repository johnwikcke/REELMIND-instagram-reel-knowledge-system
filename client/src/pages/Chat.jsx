import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';

export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hello! I'm your AI assistant. Ask me anything about your saved reels." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const userId = localStorage.getItem('telegram_user_id') || 'web_user';
      const res = await axios.post('/api/chat', { query: userMsg.content, userId });

      setMessages(prev => [...prev, { role: 'bot', content: res.data.answer }]);
    } catch (error) {
      const errData = error.response?.data;
      if (errData?.error === 'MISSING_CONFIG') {
        setMessages(prev => [...prev, { role: 'bot', content: "⚠️ **System Error**: API Keys are missing.\nPlease go to **Settings** and configure the app." }]);
      } else {
        setMessages(prev => [...prev, { role: 'bot', content: "❌ Error: Could not connect to the server." }]);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-4xl mx-auto">
      <header className="mb-6">
        <h2 className="text-3xl font-bold text-white">AI Chat</h2>
        <p className="text-gray-400">Ask questions about your knowledge base.</p>
      </header>

      {/* Chat Box */}
      <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-6 space-y-6" ref={scrollRef}>
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={clsx(
                  "flex gap-4 max-w-[80%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={clsx(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                  msg.role === 'user' ? "bg-primary text-white" : "bg-white/10 text-accent"
                )}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>

                <div className={clsx(
                  "p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap",
                  msg.role === 'user'
                    ? "bg-primary text-white rounded-tr-none"
                    : "bg-white/10 text-gray-200 rounded-tl-none"
                )}>
                  {msg.content}
                </div>
              </motion.div>
            ))}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-white/10 text-accent flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div className="bg-white/10 p-4 rounded-2xl rounded-tl-none flex items-center gap-2 text-gray-400">
                  <Loader2 className="animate-spin" size={16} />
                  <span>Thinking...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-white/10 bg-black/20">
          <div className="flex gap-4">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask something..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-primary hover:bg-primary/80 text-white p-3 rounded-xl transition-colors disabled:opacity-50"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
