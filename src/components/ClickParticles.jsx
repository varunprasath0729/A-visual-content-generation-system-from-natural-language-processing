import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ClickParticles.css';

export const ClickParticles = () => {
    const [particles, setParticles] = useState([]);

    const handleClick = (e) => {
        // Don't spawn particles on form elements or buttons
        if (e.target.tagName === 'INPUT' ||
            e.target.tagName === 'TEXTAREA' ||
            e.target.tagName === 'BUTTON' ||
            e.target.closest('button') ||
            e.target.closest('input') ||
            e.target.closest('textarea') ||
            e.target.closest('select')) {
            return;
        }

        const particleCount = 5; // Limit particles per click
        const newParticles = [];

        for (let i = 0; i < particleCount; i++) {
            newParticles.push({
                id: Date.now() + i,
                x: e.clientX,
                y: e.clientY,
                offsetX: (Math.random() - 0.5) * 100,
                offsetY: Math.random() * -150 - 50,
                size: Math.random() * 20 + 10,
                color: `hsl(${Math.random() * 360}, 70%, 60%)`,
                delay: i * 0.05,
            });
        }

        setParticles(prev => [...prev, ...newParticles]);

        // Auto cleanup after animation
        setTimeout(() => {
            setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
        }, 2000);
    };

    useEffect(() => {
        window.addEventListener('click', handleClick);
        return () => window.removeEventListener('click', handleClick);
    }, []);

    return (
        <div className="click-particles-container">
            <AnimatePresence>
                {particles.map((particle) => (
                    <motion.div
                        key={particle.id}
                        className="click-particle"
                        style={{
                            left: particle.x,
                            top: particle.y,
                            width: particle.size,
                            height: particle.size,
                            background: `radial-gradient(circle, ${particle.color}, transparent)`,
                        }}
                        initial={{
                            opacity: 1,
                            scale: 0,
                            x: 0,
                            y: 0
                        }}
                        animate={{
                            opacity: 0,
                            scale: 1.5,
                            x: particle.offsetX,
                            y: particle.offsetY
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                            duration: 1.5,
                            delay: particle.delay,
                            ease: "easeOut"
                        }}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};
