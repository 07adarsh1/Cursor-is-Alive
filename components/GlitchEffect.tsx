import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export const GlitchEffect = ({ isActive }: { isActive: boolean }) => {
    const [glitchPositions, setGlitchPositions] = useState<number[]>([0, 10, 20]);

    useEffect(() => {
        if (!isActive) return;
        const interval = setInterval(() => {
            setGlitchPositions([
                Math.random() * 100,
                Math.random() * 100,
                Math.random() * 100,
            ]);
        }, 50);
        return () => clearInterval(interval);
    }, [isActive]);

    if (!isActive) return null;

    return (
        <>
            <motion.div
                className="pointer-events-none fixed inset-0 z-50 mix-blend-difference"
                style={{
                    backgroundColor: 'rgba(255, 0, 0, 0.1)',
                }}
                animate={{
                    clipPath: [
                        `inset(${glitchPositions[0]}% 0 ${100 - glitchPositions[0] - 5}% 0)`,
                        `inset(${glitchPositions[1]}% 0 ${100 - glitchPositions[1] - 5}% 0)`,
                        `inset(${glitchPositions[2]}% 0 ${100 - glitchPositions[2] - 5}% 0)`
                    ],
                    x: [0, -5, 5, -2, 2, 0],
                }}
                transition={{ duration: 0.1, repeat: Infinity }}
            />
            <motion.div
                className="pointer-events-none fixed inset-0 z-50 mix-blend-screen"
                style={{
                    backgroundColor: 'rgba(0, 255, 255, 0.1)',
                }}
                animate={{
                    clipPath: [
                        `inset(${100 - glitchPositions[0] - 5}% 0 ${glitchPositions[0]}% 0)`,
                        `inset(${100 - glitchPositions[1] - 5}% 0 ${glitchPositions[1]}% 0)`,
                        `inset(${100 - glitchPositions[2] - 5}% 0 ${glitchPositions[2]}% 0)`
                    ],
                    x: [0, 5, -5, 2, -2, 0],
                }}
                transition={{ duration: 0.15, repeat: Infinity, delay: 0.05 }}
            />
        </>
    );
};
