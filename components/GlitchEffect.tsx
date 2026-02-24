import { motion } from 'framer-motion';

export const GlitchEffect = ({ isActive }: { isActive: boolean }) => {
    if (!isActive) return null;

    return (
        <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
            {/* Subtle Purple / Blue RGB Split Distortion */}
            <motion.div
                className="absolute inset-0 bg-purple-500/10 mix-blend-screen mix-blend-color-dodge transition-opacity"
                animate={{
                    x: [0, -1, 1, -2, 2, 0],
                    y: [0, 1, -1, 0, 1, 0],
                    opacity: [0.05, 0.1, 0.05, 0.15, 0.05],
                    scale: [1, 1.01, 1],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                style={{ filter: 'blur(2px)' }}
            />
            <motion.div
                className="absolute inset-0 bg-blue-500/10 mix-blend-screen transition-opacity"
                animate={{
                    x: [0, 2, -1, 1, -2, 0],
                    y: [0, -1, 1, -2, 1, 0],
                    opacity: [0.05, 0.15, 0.05, 0.1, 0.05],
                    scale: [1, 1.02, 1],
                }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'linear', delay: 0.1 }}
                style={{ filter: 'blur(1px)' }}
            />

            {/* Psychological Dark Vignette */}
            <motion.div
                className="absolute inset-0 bg-black"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{ duration: 3, ease: 'easeOut' }}
                style={{
                    background: 'radial-gradient(circle at center, transparent 30%, rgba(10, 0, 15, 0.8) 100%)',
                }}
            />
        </div>
    );
};
