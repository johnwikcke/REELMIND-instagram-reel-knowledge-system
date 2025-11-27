const Groq = require('groq-sdk');
const fs = require('fs');
const config = require('../config/env');

let groqInstance = null;

const getGroqClient = () => {
    if (groqInstance) return groqInstance;

    if (config.groqApiKey) {
        groqInstance = new Groq({ apiKey: config.groqApiKey });
        return groqInstance;
    }
    return null;
};

async function transcribeAudio(filePath) {
    const groq = getGroqClient();
    if (!groq) throw new Error('Groq not configured');

    try {
        const transcription = await groq.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: 'whisper-large-v3',
            language: 'en' // Auto-detect is default but 'en' is safer for now
        });
        return transcription.text;
    } catch (error) {
        console.error('Transcription error:', error);
        return null;
    }
}

async function analyzeVisuals(imagePath) {
    const groq = getGroqClient();
    if (!groq) throw new Error('Groq not configured');

    try {
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');

        const completion = await groq.chat.completions.create({
            model: 'llama-3.2-11b-vision-preview',
            messages: [
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: 'Describe this image in detail. Extract any visible text (OCR). Identify any apps, websites, or tools shown.' },
                        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
                    ]
                }
            ]
        });

        return completion.choices[0].message.content;
    } catch (error) {
        console.error('Vision analysis error:', error);
        return null;
    }
}

async function extractEntities(caption, transcript, visualDescription) {
    const groq = getGroqClient();
    if (!groq) throw new Error('Groq not configured');

    const prompt = `
    You are an expert Technical Analyst. Your task is to extract a comprehensive knowledge base entry from this Instagram Reel.
    Do not be vague. Be extremely specific. If a tool is mentioned, explain how it is used.

    DATA SOURCES:
    1. Caption: ${caption}
    2. Transcript: ${transcript}
    3. Visual Analysis: ${visualDescription}

    OUTPUT REQUIREMENTS (JSON format):
    {
      "summary": "A detailed, high-quality summary (approx 50-80 words) that explains the core value, the specific problem solved, and the solution provided.",
      "category": "A precise technical category (e.g., 'Generative AI Video Workflow').",
      "tools": ["An exhaustive list of every tool, library, AI model, or software mentioned."],
      "websites": ["Any URLs or platform names."],
      "concepts": ["Key technical terms or strategies."],
      "step_by_step": ["A detailed numbered list of steps described in the reel. Be verbose."],
      "actionable_tips": ["Specific advice, settings to use, or mistakes to avoid."]
    }
    `;

    try {
        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.1,
            response_format: { type: 'json_object' }
        });

        return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
        console.error('Entity extraction error:', error);
        // Fallback structure
        return {
            summary: caption ? caption.substring(0, 100) : 'No summary available',
            category: 'Uncategorized',
            tools: [],
            websites: [],
            concepts: [],
            actionable_tips: []
        };
    }
}

async function generateAnswer(query, contextReels) {
    const groq = getGroqClient();
    if (!groq) throw new Error('Groq not configured');

    const contextString = contextReels.map((r, i) => `
    [Reel ${i + 1}]
    Summary: ${r.extracted_data.summary}
    Tools: ${r.extracted_data.tools.join(', ')}
    Steps: ${r.extracted_data.step_by_step ? r.extracted_data.step_by_step.join('; ') : ''}
    Link: ${r.url}
    `).join('\n\n');

    const prompt = `
    You are a helpful assistant with access to a user's personal knowledge base of Instagram Reels.
    
    USER QUESTION: "${query}"

    RELEVANT KNOWLEDGE BASE ENTRIES:
    ${contextString}

    INSTRUCTIONS:
    1. Answer the user's question using ONLY the information from the provided reels.
    2. STRUCTURE YOUR ANSWER:
       - **Direct Answer**: A concise summary answering the question.
       - **Key Insights**: Bullet points with specific details, tools, or strategies mentioned.
       - **Sources**: List the reels used, with links.
    3. Synthesize the information. If multiple reels mention similar tools, group them.
    4. If the user asks for a recommendation (e.g., "website for components"), look for reels that mention that.
    5. CITE your sources. When you mention a tool or concept, refer to the Reel number or provide the link.
    6. Be professional yet conversational.
    `;

    try {
        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.3
        });

        return completion.choices[0].message.content;
    } catch (error) {
        console.error('Answer generation error:', error);
        return "I'm sorry, I couldn't generate an answer right now.";
    }
}

async function extractSearchTerms(userQuery) {
    const groq = getGroqClient();
    if (!groq) throw new Error('Groq not configured');

    const prompt = `
    You are a Knowledge Retrieval Assistant.
    User Query: "${userQuery}"

    Goal: Identify the key subjects and technical terms in the user's query to retrieve relevant knowledge base entries.
    
    Instructions:
    1. Analyze the user's intent.
    2. Extract the core subjects (e.g., "AI", "Video Editing", "Databases").
    3. Include relevant synonyms if helpful.
    4. Return a simple list of search terms.

    Example:
    Query: "What AI tools did I save?"
    Result: { "keywords": ["AI", "Artificial Intelligence", "Tools", "Software"] }
    `;

    try {
        const completion = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.1
        });

        const content = completion.choices[0].message.content;
        // Find JSON in the response (in case of extra text)
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        const jsonStr = jsonMatch ? jsonMatch[0] : content;

        return JSON.parse(jsonStr);
    } catch (error) {
        console.error('Search term extraction error:', error);
        // Better fallback: split by spaces and remove common words
        const stopWords = ['what', 'did', 'i', 'save', 'show', 'me', 'find', 'is', 'a', 'the'];
        const fallbackKeywords = userQuery.toLowerCase().split(' ')
            .filter(w => !stopWords.includes(w) && w.length > 2);

        return { keywords: fallbackKeywords };
    }
}

module.exports = {
    transcribeAudio,
    analyzeVisuals,
    extractEntities,
    generateAnswer,
    extractSearchTerms
};
