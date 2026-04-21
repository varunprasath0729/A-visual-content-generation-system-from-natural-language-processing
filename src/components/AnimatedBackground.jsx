import { motion } from 'framer-motion';
import './AnimatedBackground.css';

export const AnimatedBackground = () => {
    const orbs = [
        { id: 1, size: 300, color: 'from-purple-500 to-pink-500', duration: 20, delay: 0 },
        { id: 2, size: 250, color: 'from-blue-500 to-cyan-500', duration: 25, delay: 2 },
        { id: 3, size: 200, color: 'from-orange-500 to-red-500', duration: 18, delay: 4 },
        { id: 4, size: 350, color: 'from-green-500 to-emerald-500', duration: 22, delay: 1 },
        { id: 5, size: 180, color: 'from-yellow-500 to-amber-500', duration: 28, delay: 3 },
    ];

    return (
        <div className="animated-background">
            {orbs.map((orb) => (
                <motion.div
                    key={orb.id}
                    className={`orb orb-${orb.id}`}
                    style={{
                        width: orb.size,
                        height: orb.size,
                    }}
                    animate={{
                        x: [0, 100, -50, 80, 0],
                        y: [0, -80, 100, -60, 0],
                        scale: [1, 1.2, 0.9, 1.1, 1],
                    }}
                    transition={{
                        duration: orb.duration,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: orb.delay,
                    }}
                />
            ))}
        </div>
    );
};
