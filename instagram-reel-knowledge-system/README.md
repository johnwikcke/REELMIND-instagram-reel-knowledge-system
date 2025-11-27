# 🧠 ReelMind: Instagram Reel Knowledge System

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-v18%2B-green.svg)
![Status](https://img.shields.io/badge/status-stable-brightgreen.svg)

> **Turn your mindless scrolling into a powerful Knowledge Base.**  
> Save Instagram Reels, extract their wisdom using AI, and chat with your saved content like it's a second brain.

---

## 🚀 Features

*   **📥 One-Click Save**: Paste an Instagram Reel link, and we handle the rest.
*   **🤖 AI-Powered Analysis**:
    *   **Transcription**: Converts audio to text using Whisper.
    *   **Visual Recognition**: "Sees" the video content (apps, websites, code) using Llama Vision.
    *   **Entity Extraction**: Automatically identifies tools, tips, and categories.
*   **🧠 Semantic Search**: Forget keywords. Ask "How do I build an AI agent?" and it finds the relevant reels.
*   **💬 Chat with your Reels**: A ChatGPT-style interface to query your personal knowledge base.
*   **⚡ Hot Reload Configuration**: Update API keys on the fly without restarting the server.
*   **🔒 Privacy First**: Your data lives in *your* Supabase database.

---

## 🛠️ Tech Stack

*   **Frontend**: React, Vite, TailwindCSS, Framer Motion (Glassmorphism UI)
*   **Backend**: Node.js, Express
*   **AI Engine**: Groq (Llama 3, Whisper)
*   **Database**: Supabase (PostgreSQL + pgvector)
*   **Media Processing**: yt-dlp, FFmpeg

---

## 📦 Installation

### Prerequisites
*   Node.js (v18 or higher)
*   Git
*   FFmpeg (installed and in your system PATH)
*   A Supabase account (Free tier is fine)
*   A Groq API Key (Free beta available)

### 1. Clone the Repository
```bash
git clone https://github.com/johnwikcke/REELMIND-instagram-reel-knowledge-system.git
cd REELMIND-instagram-reel-knowledge-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 3. Configure Environment
The app comes with a built-in **Settings** page. You don't need to manually edit files!
However, if you prefer, you can create a `.env` file in the root:
```env
TELEGRAM_BOT_TOKEN=your_token_here
GROQ_API_KEY=your_groq_key
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
RAPIDAPI_KEY=your_rapidapi_key
```

### 4. Setup Database
Run the SQL script provided in `setup.sql` in your Supabase SQL Editor to create the necessary tables and vector search functions.

### 5. Run the App
```bash
npm start
```
Visit `http://localhost:3000` in your browser.

---

## 🎮 Usage

1.  **Configure**: Go to the **Settings** page and enter your API keys.
2.  **Save**: Paste an Instagram Reel URL on the **Home** page. Watch the progress bars as AI analyzes it.
3.  **Chat**: Go to the **Chat** page and ask questions like:
    *   *"What AI tools did I save last week?"*
    *   *"Show me reels about financial advice."*
    *   *"Summarize the video about React hooks."*

---

## 🔮 Future Roadmap

We are constantly evolving! Here is what's coming next:

*   **📱 Native Mobile App**: A dedicated iOS/Android app is in the works.
    *   **Direct Share**: Share reels directly from the Instagram app to ReelMind via the "Share Sheet".
    *   **Offline Mode**: Access your knowledge base without internet.
    *   **Push Notifications**: Get alerts when your reel is processed.
*   **🧠 Deeper AI Analysis**: Identifying speakers, sentiment analysis, and more.
*   **🌐 Browser Extension**: Save reels directly from Chrome/Edge on desktop.

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## ☕ Support

If this project saved you time (or brain cells), consider buying me a beer! 🍺

<a href="https://buymeacoffee.com/kuldipsinht" target="_blank">
  <img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Beer" style="height: 60px !important;width: 217px !important;" >
</a>

---

## 📞 Contact

**Developer**: Nonpopular  
**Email**: spectorharvy42@gmail.com  
**Project Link**: [https://github.com/johnwikcke/REELMIND-instagram-reel-knowledge-system](https://github.com/johnwikcke/REELMIND-instagram-reel-knowledge-system)
