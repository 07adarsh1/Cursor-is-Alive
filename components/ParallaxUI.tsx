import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';

interface ParallaxUIProps {
    children: React.ReactNode;
    horrified?: boolean;
    horrorIntensity?: number;
}

export const ParallaxUI: React.FC<ParallaxUIProps> = ({ children, horrified = false, horrorIntensity = 0 }) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const springConfig = { damping: 30, stiffness: 100, mass: 0.5 };
    const smoothX = useSpring(mouseX, springConfig);
    const smoothY = useSpring(mouseY, springConfig);

    // Parallax layers movement
    const bgX = useTransform(smoothX, [-1, 1], [15, -15]);
    const bgY = useTransform(smoothY, [-1, 1], [15, -15]);

    const gridX = useTransform(smoothX, [-1, 1], [25, -25]);
    const gridY = useTransform(smoothY, [-1, 1], [25, -25]);

    const contentX = useTransform(smoothX, [-1, 1], [40, -40]);
    const contentY = useTransform(smoothY, [-1, 1], [40, -40]);

    const rotateX = useTransform(smoothY, [-1, 1], [5, -5]);
    const rotateY = useTransform(smoothX, [-1, 1], [-5, 5]);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
            mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [mouseX, mouseY]);

    return (
        <div className="relative w-full min-h-screen overflow-hidden bg-[#050505] perspective-[1200px]">
            {/* Background Layer: Animated Gradient Mesh */}
            <motion.div
                style={{ x: bgX, y: bgY }}
                className="absolute inset-[-10%] z-0 pointer-events-none"
                animate={{
                    opacity: horrified ? 0.3 * (1 - horrorIntensity * 0.8) : 0.3,
                    filter: horrified ? `blur(${20 * horrorIntensity}px)` : 'blur(0px)'
                }}
            >
                <div className="absolute inset-0">
                    <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_30%,#1e1b4b_0%,transparent_50%),radial-gradient(circle_at_80%_70%,#4c1d95_0%,transparent_50%),radial-gradient(circle_at_50%_50%,#0f172a_0%,transparent_100%)] animate-pulse duration-[8s] ease-in-out infinite" />
                </div>
            </motion.div>

            {/* Grid Layer */}
            <motion.div
                style={{ x: gridX, y: gridY }}
                className="absolute inset-[-10%] z-10 pointer-events-none opacity-[0.03]"
                animate={{
                    opacity: horrified ? 0.03 * (1 - horrorIntensity) : 0.03
                }}
            >
                <div className="w-full h-full bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:60px_60px]" />
            </motion.div>

            {/* Vignette Overlay: Deepens in Horror */}
            <motion.div
                className="fixed inset-0 z-20 pointer-events-none"
                animate={{
                    boxShadow: horrified
                        ? `inset 0 0 ${150 + 400 * horrorIntensity}px rgba(0,0,0,${0.9 + 0.1 * horrorIntensity})`
                        : 'inset 0 0 150px rgba(0,0,0,0.9)'
                }}
                transition={{ duration: 2 }}
            />

            {/* Chromatic Aberration / Glitch Layer (Whole Screen) */}
            <AnimatePresence>
                {horrified && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.1 * horrorIntensity }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-40 pointer-events-none"
                    >
                        {/* Red Shift */}
                        <div className="absolute inset-0 mix-blend-screen bg-red-500/20 translate-x-[1px]" />
                        {/* Cyan Shift */}
                        <div className="absolute inset-0 mix-blend-screen bg-cyan-500/20 translate-x-[-1px]" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Content Layer */}
            <motion.div
                style={{
                    x: contentX,
                    y: contentY,
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d"
                }}
                className="relative z-30 w-full min-h-screen"
            >
                {children}
            </motion.div>

            {/* Subtle Noise / Flicker */}
            <AnimatePresence>
                {horrified && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.03 * horrorIntensity }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay"
                    />
                )}
            </AnimatePresence>
        </div>
    );
};
