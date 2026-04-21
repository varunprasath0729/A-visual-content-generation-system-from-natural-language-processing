import { useState, useEffect } from 'react';
import './Input.css'; // Reusing input styles

export const VoiceSelector = ({ selectedVoice, onVoiceChange, language }) => {
    const [voices, setVoices] = useState([]);

    useEffect(() => {
        const loadVoices = () => {
            const available = window.speechSynthesis.getVoices();
            setVoices(available);
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            window.speechSynthesis.onvoiceschanged = null;
        }
    }, []);

    const filteredVoices = voices.filter(v => {
        if (language === 'ta') return v.lang.startsWith('ta');
        return v.lang.startsWith('en');
    });

    // Auto-select a voice if none is selected for the current language
    useEffect(() => {
        if (filteredVoices.length > 0 && (!selectedVoice || !filteredVoices.find(v => v.name === selectedVoice.name))) {
            onVoiceChange(filteredVoices[0]);
        }
    }, [language, filteredVoices, selectedVoice, onVoiceChange]);

    return (
        <div className="input-field">
            <label className="input-label">Select Narrator Voice ({language === 'ta' ? 'Tamil' : 'English'})</label>
            <select
                className="input-textarea"
                style={{ height: 'auto', padding: '0.8rem' }}
                value={selectedVoice?.name || ''}
                onChange={(e) => {
                    const voice = voices.find(v => v.name === e.target.value);
                    onVoiceChange(voice);
                }}
            >
                {filteredVoices.length === 0 && <option value="">No {language === 'ta' ? 'Tamil' : 'English'} voices found on this device</option>}
                {filteredVoices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                        {voice.name} ({voice.lang})
                    </option>
                ))}
            </select>
        </div>
    );
};
