import { useState } from 'react';
import { motion } from 'framer-motion';
import { LandingPage } from './components/LandingPage';
import { InputSection } from './components/InputSection';
import { VideoPlayer } from './components/VideoPlayer';
import { Loader } from './components/Loader';
import { AnimatedBackground } from './components/AnimatedBackground';
import { ClickParticles } from './components/ClickParticles';
import './index.css';
import { generateVideoData } from './utils/assetGenerator';

function App() {
  const [view, setView] = useState('landing'); // landing, input, loading, result
  const [videoData, setVideoData] = useState(null);
  const [language, setLanguage] = useState('en');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async ({ text, voice, language: selectedLang }) => {
    setLanguage(selectedLang);
    setView('loading');
    setIsGenerating(true);

    try {
      // Small artificial delay for UX so it doesn't feel instant if text is short
      const minDelay = new Promise(resolve => setTimeout(resolve, 1500));

      const [data] = await Promise.all([
        generateVideoData(text, voice, selectedLang),
        minDelay
      ]);

      setVideoData(data);
      setView('result');
    } catch (error) {
      console.error("Generation failed:", error);
      setView('input');
      alert("Failed to generate video. Make sure the backend server (npm run dev:all) is running!");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEnter = () => {
    setView('input');
  };

  const handleBack = () => {
    setView('input');
    setVideoData(null);
  };

  return (
    <>
      <AnimatedBackground />
      <ClickParticles />
      <div className="app-wrapper">
        {view === 'landing' && (
          <LandingPage onEnter={handleEnter} />
        )}

        {view === 'input' && (
          <div className="fullscreen-layout">
            <div className="hero-section">
              <motion.h1
                className="hero-title"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 1 }}
              >
                <span className="gradient-text">Texveo3</span>
              </motion.h1>
            </div>
            <div className="main-content">
              <InputSection onGenerate={handleGenerate} isGenerating={isGenerating} />
            </div>
            <motion.button
              className="back-to-landing"
              onClick={() => setView('landing')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              ← Back to Home
            </motion.button>
          </div>
        )}

        {view === 'loading' && (
          <div className="app-container">
            <Loader text="Analyzing text and generating visuals..." />
          </div>
        )}

        {view === 'result' && (
          <div className="app-container">
            <VideoPlayer videoData={videoData} onBack={handleBack} />
          </div>
        )}
      </div>
    </>
  );
}

export default App;
