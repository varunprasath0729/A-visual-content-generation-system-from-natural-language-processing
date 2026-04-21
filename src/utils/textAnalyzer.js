/**
 * Splits text into manageable chunks for slides.
 * @param {string} text 
 * @returns {Array<string>} Array of text chunks
 */
export const splitTextToChunks = (text) => {
    // Simple splitting by sentence for MVP
    // In a real app, we'd use NLP or max character length logic
    const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];

    // Group short sentences to avoid too many slides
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

/**
 * Extracts a keyword for image search from a text chunk.
 * @param {string} text 
 * @returns {string} Keyword
 */
export const extractKeyword = (text) => {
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

    // Support English and Tamil characters (range \u0B80-\u0BFF)
    const words = text.replace(/[^\u0B80-\u0BFFa-zA-Z ]/g, "").split(/\s+/);

    // Collect all significant words
    const significantWords = words.filter(word =>
        word.length > 3 && !commonWords.has(word.toLowerCase())
    );

    // Prioritize longer words (usually more specific nouns)
    significantWords.sort((a, b) => b.length - a.length);

    // Return the most significant keyword or a combination
    if (significantWords.length > 0) {
        // If we have multiple good keywords, combine the top 2
        if (significantWords.length > 1 && significantWords[0].length > 5) {
            return `${significantWords[0].toLowerCase()}-${significantWords[1].toLowerCase()}`;
        }
        return significantWords[0].toLowerCase();
    }

    return "education";
};
