import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '563492ad6f91700001000001d8f0b0f1c0d84a7e9c5e8f5c8e5c8e5c';

const commonWords = new Set([
    'the', 'and', 'is', 'in', 'at', 'of', 'a', 'an', 'to', 'for', 'with', 'on', 'by', 'as', 'it', 'this', 'that',
    'are', 'was', 'were', 'be', 'been', 'has', 'have', 'had', 'do', 'does', 'did', 'but', 'or', 'nor', 'so',
    'yet', 'from', 'up', 'down', 'out', 'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there',
    'when', 'where', 'why', 'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
    'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'can', 'will', 'just', 'should', 'now',
    'process', 'system', 'structure', 'function', 'method', 'use', 'used', 'using', 'also', 'may', 'these', 'those',
    'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'among', 'their', 'them', 'they',
    'what', 'which', 'who', 'whom', 'whose', 'whether', 'while', 'within', 'without', 'would', 'could', 'might'
]);

const splitTextToChunks = (text) => {
    const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
    const chunks = [];
    let currentChunk = "";

    sentences.forEach((sentence) => {
        if ((currentChunk + sentence).length < 150) {
            currentChunk += " " + sentence;
        } else {
            if (currentChunk.trim()) chunks.push(currentChunk.trim());
            currentChunk = sentence;
        }
    });
    if (currentChunk.trim()) chunks.push(currentChunk.trim());
    return chunks;
};

const tamilToEnglish = {
    'மரம்': 'tree',
    'சூரியன்': 'sun',
    'சந்திரன்': 'moon',
    'தண்ணீர்': 'water',
    'நெருப்பு': 'fire',
    'காற்று': 'wind',
    'இயற்கை': 'nature',
    'பூமி': 'earth',
    'விண்வெளி': 'space',
    'பள்ளி': 'school',
    'மாணவர்': 'student',
    'ஆசிரியர்': 'teacher',
    'புத்தகம்': 'book',
    'கல்வி': 'education',
    'அறிவியல்': 'science',
    'செடி': 'plant',
    'விலங்கு': 'animal',
    'பறவை': 'bird',
    'கடல்': 'ocean',
    'மலை': 'mountain'
};

const extractKeyword = (text) => {
    // Support English and Tamil characters
    const words = text.replace(/[^\u0B80-\u0BFFa-zA-Z ]/g, "").split(/\s+/);

    // Check for Tamil keywords first (priority)
    const tamilWords = words.filter(word => /[\u0B80-\u0BFF]/.test(word));
    if (tamilWords.length > 0) {
        // Try to translate the longest Tamil word
        tamilWords.sort((a, b) => b.length - a.length);
        for (const tw of tamilWords) {
            if (tamilToEnglish[tw]) return tamilToEnglish[tw];
        }
        // If not in mapping, fallback to the first Tamil word (Pexels might still work better than "education")
        return tamilWords[0];
    }

    const significantWords = words.filter(word =>
        word.length > 3 && !commonWords.has(word.toLowerCase())
    );
    significantWords.sort((a, b) => b.length - a.length);
    if (significantWords.length > 0) {
        if (significantWords.length > 1 && significantWords[0].length > 5) {
            return `${significantWords[0].toLowerCase()} ${significantWords[1].toLowerCase()}`;
        }
        return significantWords[0].toLowerCase();
    }
    return "education";
};

const fetchPexelsImage = async (keyword) => {
    try {
        const response = await axios.get(
            `https://api.pexels.com/v1/search?query=${encodeURIComponent(keyword)}&per_page=1&orientation=landscape`,
            {
                headers: {
                    Authorization: PEXELS_API_KEY
                }
            }
        );

        if (response.data.photos && response.data.photos.length > 0) {
            return response.data.photos[0].src.large2x;
        }
    } catch (error) {
        console.warn(`Pexels API failed for keyword "${keyword}":`, error.message);
    }
    const seed = keyword.replace(/[^a-z0-9]/g, '');
    return `https://picsum.photos/seed/${seed}/1600/900`;
};

const translateText = async (text, targetLang) => {
    try {
        // Using a free/open translation API (MyMemory) for demonstration
        // Note: For production, a paid service like Google Cloud Translate is recommended
        const response = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=auto|${targetLang}`);

        if (response.data && response.data.responseData && response.data.responseData.translatedText) {
            return response.data.responseData.translatedText;
        }
    } catch (error) {
        console.warn('Translation API failed, using original text:', error.message);
    }
    return text; // Fallback to original text
};

app.post('/api/generate', async (req, res) => {
    const { text, language } = req.body;
    console.log(`Generating for target language: ${language}`);

    try {
        // 1. Translate the entire text if needed
        // target language 'ta' needs translation if not already Tamil
        // target language 'en' needs translation if not already English

        // Simple heuristic: if target is 'ta' and text has no Tamil characters, translate
        // If target is 'en' and text has Tamil characters, translate
        const hasTamil = /[\u0B80-\u0BFF]/.test(text);
        let processedText = text;

        if (language === 'ta' && !hasTamil) {
            console.log("Translating to Tamil...");
            processedText = await translateText(text, 'ta');
        } else if (language === 'en' && hasTamil) {
            console.log("Translating to English...");
            processedText = await translateText(text, 'en');
        }

        const chunks = splitTextToChunks(processedText);
        const slidePromises = chunks.map(async (chunk, index) => {
            let searchKeyword = extractKeyword(chunk);

            // If we are in Tamil mode, we should use English keywords for Pexels search
            // since Pexels works better with English.
            if (language === 'ta') {
                // If extractKeyword gave us a Tamil word, try to translate it to English for searching
                const isTamilKW = /[\u0B80-\u0BFF]/.test(searchKeyword);
                if (isTamilKW) {
                    const translatedKW = await translateText(searchKeyword, 'en');
                    searchKeyword = translatedKW;
                }
            }

            const imageUrl = await fetchPexelsImage(searchKeyword);
            return {
                id: index,
                text: chunk,
                image: imageUrl,
                keyword: searchKeyword
            };
        });

        const slides = await Promise.all(slidePromises);
        res.json({ slides });
    } catch (error) {
        console.error('Generation failed:', error);
        res.status(500).json({ error: 'Failed to generate video data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
