import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from './Card';
import { TextArea } from './TextArea';
import { VoiceSelector } from './VoiceSelector';
import { Button } from './Button';
import { Video, Sparkles } from 'lucide-react';
import './InputSection.css';

export const InputSection = ({ onGenerate, isGenerating }) => {
    const [text, setText] = useState('');
    const [selectedVoice, setSelectedVoice] = useState(null);
    const [language, setLanguage] = useState('en'); // 'en' or 'ta'

    const handleGenerate = () => {
        if (!text.trim()) return;
        onGenerate({ text, voice: selectedVoice, language });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
        >
            <Card className="input-section-card">
                <div className="input-header">
                    <motion.div
                        animate={{
                            rotate: [0, 10, -10, 10, 0],
                            scale: [1, 1.1, 1, 1.1, 1]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            repeatDelay: 1
                        }}
                    >
                        <Sparkles className="icon-sparkle" size={24} />
                    </motion.div>
                    <h2>Create Your Video</h2>
                </div>

                <p className="input-description">
                    Enter your syllabus text, notes, or concepts below. We'll turn it into an engaging educational video.
                </p>

                <motion.div
                    className="input-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <div className="input-field">
                        <label className="input-label">Select Language</label>
                        <div className="language-toggle">
                            <button
                                type="button"
                                id="lang-en"
                                className={`toggle-btn ${language === 'en' ? 'active' : ''}`}
                                onClick={() => {
                                    console.log("Switching to English");
                                    setLanguage('en');
                                }}
                            >
                                English
                            </button>
                            <button
                                type="button"
                                id="lang-ta"
                                className={`toggle-btn ${language === 'ta' ? 'active' : ''}`}
                                onClick={() => {
                                    console.log("Switching to Tamil");
                                    setLanguage('ta');
                                }}
                            >
                                Tamil (தமிழ்)
                            </button>
                        </div>
                    </div>

                    <TextArea
                        label="Content Script"
                        placeholder="Paste your text here (e.g., 'Photosynthesis is the process used by plants...')"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        maxLength={2000}
                    />

                    <VoiceSelector
                        selectedVoice={selectedVoice}
                        onVoiceChange={setSelectedVoice}
                        language={language}
                    />

                    <div className="action-row">
                        <Button
                            onClick={handleGenerate}
                            isLoading={isGenerating}
                            disabled={!text.trim()}
                            className="generate-btn"
                        >
                            <Video size={20} />
                            Generate Video
                        </Button>
                    </div>
                </motion.div>
            </Card>
        </motion.div>
    );
};
