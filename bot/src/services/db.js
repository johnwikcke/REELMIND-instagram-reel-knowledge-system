const { createClient } = require('@supabase/supabase-js');
const config = require('../config/env');
const ai = require('./ai');

let supabaseInstance = null;

const getSupabase = () => {
    if (supabaseInstance) return supabaseInstance;

    if (config.supabaseUrl && config.supabaseKey) {
        supabaseInstance = createClient(config.supabaseUrl, config.supabaseKey);
        return supabaseInstance;
    }
    return null;
};

async function saveReel(reelData) {
    const supabase = getSupabase();
    if (!supabase) return { error: 'Supabase not configured' };

    const { data, error } = await supabase
        .from('reels')
        .insert([reelData])
        .select();

    return { data, error };
}

async function findReelById(reelId) {
    const supabase = getSupabase();
    if (!supabase) return { error: 'Supabase not configured' };

    const { data, error } = await supabase
        .from('reels')
        .select('*')
        .eq('reel_id', reelId)
        .single();

    return { data, error };
}

async function searchReels(userId, query) {
    const supabase = getSupabase();
    if (!supabase) return { error: 'Supabase not configured' };

    // 1. Try Exact Phrase Search first
    let { data, error } = await supabase
        .from('reels')
        .select('*')
        // .eq('user_id', userId) // Removed to allow global search
        .or(`caption.ilike.%${query}%,transcript.ilike.%${query}%,embedding_text.ilike.%${query}%`)
        .limit(5);

    if (error) return { data: [], error };

    // 2. If no results, use AI-Powered Semantic Search
    if (!data || data.length === 0) {
        // Ask AI to identify key subjects
        const { keywords } = await ai.extractSearchTerms(query);

        if (keywords && keywords.length > 0) {
            // Construct a flexible OR query
            const conditions = keywords.map(k => `caption.ilike.%${k}%,transcript.ilike.%${k}%,embedding_text.ilike.%${k}%`).join(',');

            const { data: keywordData, error: keywordError } = await supabase
                .from('reels')
                .select('*')
                // .eq('user_id', userId) // Removed to allow global search
                .or(conditions)
                .limit(10);

            if (!keywordError) {
                data = keywordData;
            }
        }
    }

    return { data, error };
}

async function getUserStats(userId) {
    const supabase = getSupabase();
    if (!supabase) return { error: 'Supabase not configured' };

    const { count, error } = await supabase
        .from('reels')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

    return { count, error };
}

module.exports = {
    get supabase() { return getSupabase(); }, // Getter for backward compatibility if needed
    saveReel,
    findReelById,
    searchReels,
    getUserStats
};
