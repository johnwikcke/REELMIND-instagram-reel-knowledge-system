# 🧠 Reel Knowledge Base (ReelMind)

> **Turn your Instagram Reels into a searchable second brain.**  
> *Now with a beautiful, animated Web Dashboard.*

![ReelMind UI](https://via.placeholder.com/800x400?text=ReelMind+Dashboard)

## 🚀 Features

*   **📱 Save Reels**: Paste a link or share directly from Instagram to the Telegram Bot.
*   **🧠 AI Analysis**: Automatically extracts summaries, tools, and concepts using **Llama 3 (via Groq)**.
*   **🔍 Semantic Search**: Find content by *concept* (e.g., "AI tools"), not just keywords.
*   **💬 AI Chat**: Chat with your knowledge base using a ChatGPT-style interface.
*   **✨ Creative Web App**: A stunning React + Framer Motion dashboard with Glassmorphism design.
*   **⚙️ Easy Config**: Manage your API keys directly from the Settings page.

## 🛠️ Tech Stack

*   **Frontend**: React, Vite, Tailwind CSS, Framer Motion.
*   **Backend**: Node.js, Express.
*   **AI**: Groq SDK (Llama 3.3 70B).
*   **Database**: Supabase (PostgreSQL + pgvector).
*   **Bot**: Telegram Bot API.

## 🏁 Getting Started

### Prerequisites
*   Node.js (v18+)
*   A Supabase Project
*   A Groq API Key
*   A Telegram Bot Token

### Installation

1.  **Clone the repo**
    ```bash
    git clone https://github.com/yourusername/reel-knowledge-base.git
    cd reel-knowledge-base
    ```

2.  **Install Dependencies**
    ```bash
    # Install Backend Deps
    npm install

    # Install Frontend Deps
    cd client
    npm install
    cd ..
    ```

3.  **Build the Frontend**
    ```bash
    cd client
    npm run build
    cd ..
    ```

4.  **Start the Server**
    ```bash
    npm start
    ```

5.  **Open the App**
    *   Go to `http://localhost:3000`
    *   Navigate to **Settings** and enter your API Keys.
    *   Start saving reels!

## 📖 Usage

### 1. Saving a Reel
*   **Web**: Go to the Dashboard, paste the link, and click "Save Reel".
*   **Telegram**: Just send the link to your bot.

### 2. Chatting
*   Go to the **Chat** page.
*   Ask questions like: *"What AI tools did I save?"* or *"Show me recipes for dinner."*

### 3. Search
*   The system uses **Semantic Search**, so you don't need to match words exactly. It understands your intent!

## 🤝 Contributing
Pull requests are welcome! This project is open source.

## 📄 License
MIT
