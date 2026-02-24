import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { Mood } from './MoodEngine';

interface CursorProps {
    moodState: {
        currentMood: Mood;
        horrified: boolean;
        dialogue?: string | null;
    };
}

export const Cursor: React.FC<CursorProps> = ({ moodState }) => {
    const cursorRef = useRef<HTMLDivElement>(null);
    const trailRef = useRef<HTMLDivElement>(null);
    const eyesRef = useRef<HTMLDivElement>(null);
    const [speechText, setSpeechText] = useState<string | null>(null);
    const easterEggKeys = useRef<string>('');

    const [hoverState, setHoverState] = useState<string | null>(null);
    const requestRef = useRef<number | undefined>(undefined);
    const mouse = useRef({ x: 0, y: 0 });
    const previousMouse = useRef({ x: 0, y: 0 });
    const pos = useRef({ x: 0, y: 0 }); // Current interpolated pos
    const trailPos = useRef({ x: 0, y: 0 }); // Current interpolated trail pos
    const velocity = useRef({ x: 0, y: 0 });

    useEffect(() => {
        // Hide default cursor globally
        document.documentElement.classList.add('hide-cursor');
        return () => document.documentElement.classList.remove('hide-cursor');
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            // If horrified and taking control, we might ignore mouse,
            // but let's just let it track for now or override in render loop
            mouse.current = { x: e.clientX, y: e.clientY };

            const target = e.target as HTMLElement;
            const hoverNode = target.closest('[data-cursor-hover]');
            if (hoverNode) {
                setHoverState(hoverNode.getAttribute('data-cursor-hover'));
            } else {
                setHoverState(null);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key.length === 1) {
                easterEggKeys.current += e.key.toLowerCase();
                if (easterEggKeys.current.length > 20) {
                    easterEggKeys.current = easterEggKeys.current.slice(-20);
                }
                if (easterEggKeys.current.includes("freeme")) {
                    setSpeechText("Not yet.");
                    easterEggKeys.current = ""; // reset
                    setTimeout(() => setSpeechText(null), 3000);
                }
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        let horrorTween: gsap.core.Tween | null = null;
        let takingControl = false;

        // The animation loop
        const render = () => {
            if (!cursorRef.current || !trailRef.current || !eyesRef.current) return;

            // Handle horror control override
            let targetX = mouse.current.x;
            let targetY = mouse.current.y;

            if (moodState.horrified && !takingControl) {
                // Trigger 3 second control take-over randomly if horrified
                if (Math.random() < 0.005) { // Roughly every few seconds
                    takingControl = true;
                    const randomX = window.innerWidth * Math.random();
                    const randomY = window.innerHeight * Math.random();

                    horrorTween = gsap.to(mouse.current, {
                        x: randomX,
                        y: randomY,
                        duration: 0.5,
                        ease: "power2.inOut",
                        onComplete: () => {
                            setTimeout(() => { takingControl = false; }, 2500);
                        }
                    });
                }
            }

            // Smooth interpolation for cursor
            const dt = 1 - Math.pow(0.8, gsap.ticker.deltaRatio());
            pos.current.x += (targetX - pos.current.x) * (takingControl ? 0.05 : 0.2);
            pos.current.y += (targetY - pos.current.y) * (takingControl ? 0.05 : 0.2);

            trailPos.current.x += (pos.current.x - trailPos.current.x) * 0.1;
            trailPos.current.y += (pos.current.y - trailPos.current.y) * 0.1;

            // Update actual DOM elements (quick setter for performance)
            gsap.set(cursorRef.current, { x: pos.current.x, y: pos.current.y });
            gsap.set(trailRef.current, { x: trailPos.current.x, y: trailPos.current.y });

            // Calculate velocity for eye movement & trails
            velocity.current.x = pos.current.x - previousMouse.current.x;
            velocity.current.y = pos.current.y - previousMouse.current.y;

            previousMouse.current.x = pos.current.x;
            previousMouse.current.y = pos.current.y;

            const angle = Math.atan2(velocity.current.y, velocity.current.x);
            const speed = Math.sqrt(velocity.current.x ** 2 + velocity.current.y ** 2);
            const clampedSpeed = Math.min(speed, 20);

            // Eye tracking and procedural blink / squint
            const eyeX = Math.cos(angle) * (clampedSpeed * 0.2);
            const eyeY = Math.sin(angle) * (clampedSpeed * 0.2);

            let eyeScaleY = 1;
            if (moodState.currentMood === 'annoyed') eyeScaleY = 0.4;
            if (moodState.currentMood === 'angry') eyeScaleY = 0.2;

            const time = performance.now();
            if (time % 4000 < 150) { // blink briefly every 4s
                eyeScaleY = 0.1;
            }

            gsap.set(eyesRef.current, { x: eyeX, y: eyeY, scaleY: eyeScaleY });

            // Skew effect based on velocity
            const skewX = velocity.current.x * 0.1;
            const skewY = velocity.current.y * 0.1;
            gsap.set(cursorRef.current, { skewX, skewY });

            requestRef.current = requestAnimationFrame(render);
        };

        requestRef.current = requestAnimationFrame(render);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            if (horrorTween) horrorTween.kill();
        };
    }, [moodState.horrified]);

    // Derive styles from mood state and hover state
    const getCursorStyles = () => {
        let size = 24;
        let bgColor = 'rgba(255, 255, 255, 1)';
        let scale = 1;
        let trailOpacity = 0.3;
        let trailScale = 1;

        // Base mood styling
        switch (moodState.currentMood) {
            case 'calm':
                bgColor = 'rgba(255, 255, 255, 1)';
                break;
            case 'playful':
                bgColor = 'rgba(56, 189, 248, 1)'; // neon blue
                scale = 1.2;
                break;
            case 'annoyed':
                bgColor = 'rgba(250, 204, 21, 1)'; // yellow
                trailScale = 1.5;
                break;
            case 'tired':
                bgColor = 'rgba(156, 163, 175, 1)'; // gray
                scale = 0.8;
                break;
            case 'angry':
                bgColor = 'rgba(239, 68, 68, 1)'; // red
                scale = 1.5;
                trailOpacity = 0.8;
                break;
            case 'possessed':
            case 'horror':
                bgColor = 'rgba(0, 0, 0, 1)'; // Pitch black
                scale = 0.5;
                trailOpacity = 0.1;
                break;
        }

        // Hover overrides
        if (hoverState === 'expand') {
            scale = 2;
            bgColor = 'rgba(255, 255, 255, 0.5)'; // transparent white
        } else if (hoverState === 'scared') {
            scale = 0.7;
            bgColor = 'rgba(239, 68, 68, 0.8)'; // red tint
        }

        return { size, bgColor, scale, trailOpacity, trailScale };
    };

    const { size, bgColor, scale, trailOpacity, trailScale } = getCursorStyles();

    return (
        <div className="pointer-events-none z-[99999] fixed inset-0 overflow-hidden">
            {/* Trail */}
            <div
                ref={trailRef}
                className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen transition-all duration-300 ease-out"
                style={{
                    width: size * 3,
                    height: size * 3,
                    backgroundColor: bgColor,
                    opacity: trailOpacity,
                    transform: `scale(${trailScale})`,
                    filter: 'blur(15px)'
                }}
            />

            {/* Main Cursor */}
            <div
                ref={cursorRef}
                className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_20px_var(--tw-shadow-color)] flex items-center justify-center transition-all duration-300 ease-out ${moodState.currentMood === 'tired' ? 'animate-pulse' : ''} ${moodState.currentMood === 'scared' || hoverState === 'scared' ? 'animate-shake' : ''}`}
                style={{
                    width: size,
                    height: size,
                    backgroundColor: moodState.horrified ? '#000' : bgColor,
                    transform: `scale(${scale})`,
                    border: moodState.horrified ? '1px solid #fff' : 'none',
                    boxShadow: `0 0 20px ${bgColor}`
                }}
            >
                {/* Eyes Container */}
                <div ref={eyesRef} className="flex gap-1 relative z-10">
                    <div className="w-1.5 h-1.5 bg-black rounded-full transition-all duration-200" style={{
                        height: moodState.currentMood === 'tired' ? '1px' : (hoverState === 'expand' ? '3px' : '6px'),
                        width: hoverState === 'expand' ? '3px' : '6px',
                        backgroundColor: moodState.horrified ? '#f00' : '#000'
                    }} />
                    <div className="w-1.5 h-1.5 bg-black rounded-full transition-all duration-200" style={{
                        height: moodState.currentMood === 'tired' ? '1px' : (hoverState === 'expand' ? '3px' : '6px'),
                        width: hoverState === 'expand' ? '3px' : '6px',
                        backgroundColor: moodState.horrified ? '#f00' : '#000'
                    }} />
                </div>
            </div>

            {/* Speech Bubbles */}
            <AnimatePresence>
                {(speechText || moodState.dialogue) && (
                    <motion.div
                        key="dialogue-bubble"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="absolute left-0 top-0 transition-all duration-100 transform translate-x-12 translate-y-4 pointer-events-none"
                        style={{
                            transform: `translate(${pos.current.x + 30}px, ${pos.current.y + 10}px)`
                        }}
                    >
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl rounded-tl-none py-2 px-4 border border-white/20 text-white/90 text-sm font-medium tracking-wide shadow-[0_0_25px_rgba(255,255,255,0.1)] max-w-xs whitespace-nowrap">
                            {speechText || moodState.dialogue}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
