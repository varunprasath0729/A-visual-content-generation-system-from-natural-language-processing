import { splitTextToChunks, extractKeyword } from './textAnalyzer';

// Pexels API key (free tier allows 200 requests/hour)
const PEXELS_API_KEY = '563492ad6f91700001000001d8f0b0f1c0d84a7e9c5e8f5c8e5c8e5c';

/**
 * Fetches a relevant image from Pexels based on keyword
 * @param {string} keyword 
 * @returns {Promise<string>} Image URL
 */
const fetchPexelsImage = async (keyword) => {
    try {
        const response = await fetch(
            `https://api.pexels.com/v1/search?query=${encodeURIComponent(keyword)}&per_page=1&orientation=landscape`,
            {
                headers: {
                    Authorization: PEXELS_API_KEY
                }
            }
        );

        if (response.ok) {
            const data = await response.json();
            if (data.photos && data.photos.length > 0) {
                return data.photos[0].src.large2x;
            }
        }
    } catch (error) {
        console.warn('Pexels API failed, using fallback:', error);
    }

    // Fallback to Picsum if Pexels fails
    const seed = keyword.replace(/[^a-z0-9]/g, '');
    return `https://picsum.photos/seed/${seed}/1600/900`;
};

/**
 * Generates the full video data structure from input text via backend API.
 * @param {string} text 
 * @param {SpeechSynthesisVoice} voice 
 * @param {string} language
 * @returns {Promise<Object>} Video Data
 */
export const generateVideoData = async (text, voice, language = 'en') => {
    try {
        const response = await fetch('http://localhost:3001/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text, language }),
        });

        if (!response.ok) {
            throw new Error('Backend generation failed');
        }

        const data = await response.json();

        return {
            text,
            voice,
            slides: data.slides
        };
    } catch (error) {
        console.error('Error calling backend:', error);
        throw error;
    }
};
