import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Download } from 'lucide-react';
import { Button } from './Button';
import { Card } from './Card'; // Assuming you have a Card component
import './VideoPlayer.css';

export const VideoPlayer = ({ videoData, onBack }) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
    const [isFinished, setIsFinished] = useState(false);
    const [isRecording, setIsRecording] = useState(false);

    const synth = useRef(window.speechSynthesis);
    const utterRef = useRef(null);
    const playerRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const recordedChunksRef = useRef([]);

    const slides = videoData?.slides || [];
    const currentSlide = slides[currentSlideIndex];

    // Calculate estimated duration (approx 140 words per minute)
    const totalWords = slides.reduce((acc, slide) => acc + slide.text.split(' ').length, 0);
    const estimatedDurationSec = Math.ceil(totalWords / (140 / 60));
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // cleanup on unmount
    useEffect(() => {
        return () => {
            synth.current.cancel();
        };
    }, []);

    // Handle slide changes and audio
    useEffect(() => {
        if (!isPlaying || isFinished) return;

        const speakText = () => {
            // Cancel previous utterance
            synth.current.cancel();

            const text = currentSlide.text;
            const utterance = new SpeechSynthesisUtterance(text);

            if (videoData.voice) {
                utterance.voice = videoData.voice;
            }

            utterance.rate = 1.1; // Slightly faster for better pacing

            utterance.onend = () => {
                handleSlideEnd();
            };

            utterRef.current = utterance;
            synth.current.speak(utterance);
        };

        speakText();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentSlideIndex, isPlaying]);


    const handleSlideEnd = () => {
        if (currentSlideIndex < slides.length - 1) {
            setCurrentSlideIndex(prev => prev + 1);
        } else {
            setIsPlaying(false);
            setIsFinished(true);
            stopRecording(); // Stop recording if finished
        }
    };

    const togglePlay = () => {
        if (isFinished) {
            // Replay
            setIsFinished(false);
            setCurrentSlideIndex(0);
            setIsPlaying(true);
            return;
        }

        if (isPlaying) {
            synth.current.pause();
            setIsPlaying(false);
        } else {
            if (synth.current.paused) {
                synth.current.resume();
            } else {
                synth.current.resume();
            }
            setIsPlaying(true);
        }
    };

    const handleReplay = () => {
        synth.current.cancel();
        setIsFinished(false);
        setCurrentSlideIndex(0);
        setIsPlaying(true);
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            playerRef.current.requestFullscreen().catch(err => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: { mediaSource: "screen" },
                audio: true // Start with system audio desire
            });

            // We need to mix the speech synthesis audio if possible, but standard browser APIs
            // don't easily capture SpeechSynthesis output directly into the stream.
            // Screen recording will capture system audio if user selects "Share Audio".

            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm; codecs=vp9' });
            recordedChunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    recordedChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `video-${Date.now()}.webm`; // Saving as webm, browser default
                a.click();
                URL.revokeObjectURL(url);
                setIsRecording(false);

                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);

            // Auto-play when recording starts
            if (!isPlaying && !isFinished) {
                togglePlay();
            } else if (isFinished) {
                handleReplay();
            }

        } catch (err) {
            console.error("Error starting recording:", err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
    };

    const handleDownload = () => {
        if (isRecording) {
            stopRecording();
        } else {
            alert("To download: \n1. Select the window/tab to record.\n2. Ensure 'Share Audio' is checked.\n3. The video will play and record.\n4. Recording stops automatically at the end.");
            startRecording();
        }
    };

    return (
        <div className="player-wrapper" ref={playerRef}>
            <div className="player-header" style={{ display: 'flex', justifyContent: 'space-between', color: '#888', marginBottom: '0.5rem' }}>
                <span>Duration: ~{formatTime(estimatedDurationSec)}</span>
                {isRecording && <span style={{ color: 'red' }}>● Recording...</span>}
            </div>

            <Card className="video-display">
                <div className="video-aspect-ratio">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlideIndex}
                            initial={{ opacity: 0, scale: 1.1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.8 }}
                            className="slide-container" // Changed class name
                            style={{ width: '100%', height: '100%', position: 'absolute', overflow: 'hidden' }}
                        >
                            <motion.div
                                className="slide-content"
                                style={{ backgroundImage: `url(${currentSlide.image})` }}
                                initial={{ scale: 1.0 }}
                                animate={{ scale: 1.2 }}
                                transition={{ duration: 10, ease: "linear" }} // Ken Burns effect
                            />
                            <div className="slide-overlay">
                                <motion.p
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.3 }}
                                    className="slide-text"
                                >
                                    {currentSlide.text}
                                </motion.p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Play Overlay if not playing */}
                    {!isPlaying && !isFinished && currentSlideIndex === 0 && (
                        <div className="start-overlay" onClick={togglePlay}>
                            <Play size={48} fill="white" />
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="player-controls">
                    <button className="control-btn" onClick={togglePlay} title={isPlaying ? "Pause" : "Play"}>
                        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                    </button>

                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${((currentSlideIndex) / slides.length) * 100}%` }}
                        />
                    </div>

                    <span style={{ fontSize: '0.8rem', color: '#aaa', marginRight: '1rem' }}>
                        {currentSlideIndex + 1} / {slides.length}
                    </span>

                    <button className="control-btn" onClick={handleReplay} title="Replay">
                        <RotateCcw size={20} />
                    </button>

                    <button className="control-btn" onClick={toggleFullscreen} title="Fullscreen">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
                    </button>

                    <button className="control-btn" onClick={handleDownload} title={isRecording ? "Stop Recording" : "Download Video (Record)"} style={{ color: isRecording ? 'red' : 'white' }}>
                        <Download size={20} />
                    </button>
                </div>
            </Card>

            <div className="player-actions">
                <Button variant="outline" onClick={onBack}>Back to Edit</Button>
            </div>
        </div>
    );
};
