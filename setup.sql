-- Create reels table
CREATE TABLE IF NOT EXISTS reels (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    reel_id TEXT UNIQUE NOT NULL,
    url TEXT NOT NULL,
    video_url TEXT,
    caption TEXT,
    transcript TEXT,
    visual_description TEXT,
    extracted_data JSONB,
    embedding_text TEXT,
    -- embedding vector(384), -- Uncomment if you enable pgvector extension
    user_id TEXT NOT NULL,
    author TEXT,
    thumbnail TEXT,
    duration FLOAT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reels_user_id ON reels(user_id);
CREATE INDEX IF NOT EXISTS idx_reels_reel_id ON reels(reel_id);

-- Enable Row Level Security
ALTER TABLE reels ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own reels
-- Note: This assumes you are using Supabase Auth. 
-- Since we are using Telegram Chat ID as user_id, we might need a custom auth function or just use service role key for the bot.
-- For the bot (using service role), RLS is bypassed. 
-- But if we build a frontend later, we need this.

CREATE POLICY "Users can view own reels" ON reels
    FOR SELECT
    USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert own reels" ON reels
    FOR INSERT
    WITH CHECK (auth.uid()::text = user_id);
