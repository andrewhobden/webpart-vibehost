require('dotenv').config();
const express = require('express');
const path = require('path');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3000;

// Validate API key
if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your-openai-api-key-here') {
    console.error('⚠️  Please set your OPENAI_API_KEY in the .env file');
    process.exit(1);
}

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Enable CORS for host application (must be before other middleware)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// Middleware
app.use(express.json());

// Serve properties.json for the host application
app.get('/properties.json', (req, res) => {
    res.sendFile(path.join(__dirname, 'properties.json'));
});

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to generate baby names
app.post('/api/generate-names', async (req, res) => {
    try {
        const { gender } = req.body;
        
        if (!gender || !['male', 'female'].includes(gender)) {
            return res.status(400).json({ error: 'Invalid gender. Must be "male" or "female".' });
        }

        const genderText = gender === 'male' ? 'boy' : 'girl';
        
        const prompt = `Generate a list of 10 unique and beautiful ${genderText} baby names. For each name, provide a brief meaning or origin (max 8 words). 
        
        Return the response as a valid JSON array in this exact format:
        [
            {"name": "Name1", "meaning": "Brief meaning or origin"},
            {"name": "Name2", "meaning": "Brief meaning or origin"}
        ]
        
        Only return the JSON array, no other text.`;

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful assistant that generates baby names. Always respond with valid JSON only.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            temperature: 0.9,
            max_tokens: 500
        });

        const content = completion.choices[0].message.content.trim();
        
        // Parse the JSON response
        let names;
        try {
            names = JSON.parse(content);
        } catch (parseError) {
            // Try to extract JSON from the response
            const jsonMatch = content.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
                names = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('Failed to parse name suggestions');
            }
        }

        res.json({ names, gender });

    } catch (error) {
        console.error('Error generating names:', error);
        
        if (error.code === 'invalid_api_key') {
            return res.status(401).json({ error: 'Invalid OpenAI API key. Please check your .env file.' });
        }
        
        if (error.code === 'rate_limit_exceeded') {
            return res.status(429).json({ error: 'Rate limit exceeded. Please try again in a moment.' });
        }
        
        res.status(500).json({ error: error.message || 'Failed to generate names' });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🍼 Baby Name Chooser running at http://localhost:${PORT}`);
    console.log('✅ OpenAI API key loaded from .env file');
});
