import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { Mood } from './MoodEngine';

interface CursorProps {
    moodState: {
        currentMood: Mood;
        horrified: boolean;
        intensity: number;
        emotionalState: number;
        dialogue?: string | null;
    };
}

const WHISPERS = [
    "I'm here.",
    "Do you see?",
    "Tracing...",
    "Waiting.",
    "Still.",
    "Softly.",
];

export const Cursor: React.FC<CursorProps> = ({ moodState }) => {
    const cursorRef = useRef<HTMLDivElement>(null);
    const trailRef = useRef<HTMLDivElement>(null);
    const eyesRef = useRef<HTMLDivElement>(null);
    const [speechText, setSpeechText] = useState<string | null>(null);
    const [whisper, setWhisper] = useState<string | null>(null);
    const easterEggKeys = useRef<string>('');

    const [hoverState, setHoverState] = useState<string | null>(null);
    const requestRef = useRef<number | undefined>(undefined);
    const mouse = useRef({ x: 100, y: 100 });
    const previousMouse = useRef({ x: 0, y: 0 });
    const pos = useRef({ x: 0, y: 0 });
    const trailPos = useRef({ x: 0, y: 0 });
    const velocity = useRef({ x: 0, y: 0 });

    const currentColor = useRef({ r: 255, g: 255, b: 255, a: 1 });
    const isTakingControl = useRef(false);

    useEffect(() => {
        document.documentElement.classList.add('hide-cursor');
        return () => document.documentElement.classList.remove('hide-cursor');
    }, []);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isTakingControl.current) {
                mouse.current = { x: e.clientX, y: e.clientY };
            }
            const target = e.target as HTMLElement;
            const hoverNode = target.closest('[data-cursor-hover]');
            setHoverState(hoverNode ? hoverNode.getAttribute('data-cursor-hover') : null);
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key.length === 1) {
                easterEggKeys.current += e.key.toLowerCase();
                if (easterEggKeys.current.length > 20) easterEggKeys.current = easterEggKeys.current.slice(-20);
                if (easterEggKeys.current.includes("freeme")) {
                    setSpeechText("Not yet.");
                    easterEggKeys.current = "";
                    setTimeout(() => setSpeechText(null), 3000);
                }
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    useEffect(() => {
        let horrorTween: gsap.core.Timeline | null = null;
        let whisperTimer: NodeJS.Timeout | null = null;

        const render = () => {
            if (!cursorRef.current || !trailRef.current || !eyesRef.current) return;

            let targetX = mouse.current.x;
            let targetY = mouse.current.y;

            // Cinematic Horror Control Takeover
            if (moodState.horrified && !isTakingControl.current && Math.random() < 0.001) {
                isTakingControl.current = true;

                // Show a subtle whisper
                setWhisper(WHISPERS[Math.floor(Math.random() * WHISPERS.length)]);
                whisperTimer = setTimeout(() => setWhisper(null), 2000);

                horrorTween = gsap.timeline({
                    onComplete: () => {
                        // Wait a bit after deliberation before returning
                        setTimeout(() => { isTakingControl.current = false; }, 1000);
                    }
                });

                // Move slowly and deliberately (intelligent behavior)
                const point1 = { x: window.innerWidth * 0.3, y: window.innerHeight * 0.4 };
                const point2 = { x: window.innerWidth * 0.7, y: window.innerHeight * 0.6 };

                horrorTween.to(mouse.current, {
                    x: point1.x,
                    y: point1.y,
                    duration: 2.5,
                    ease: "power2.inOut",
                }).to(mouse.current, {
                    x: point2.x,
                    y: point2.y,
                    duration: 3,
                    ease: "sine.inOut",
                });
            }

            // Interpolation: Slower during takeover for weight
            const lerpSpeed = isTakingControl.current ? 0.03 : 0.2;
            pos.current.x += (targetX - pos.current.x) * lerpSpeed;
            pos.current.y += (targetY - pos.current.y) * lerpSpeed;

            trailPos.current.x += (pos.current.x - trailPos.current.x) * 0.1;
            trailPos.current.y += (pos.current.y - trailPos.current.y) * 0.1;

            // Target color interpolation
            let targetC = { r: 255, g: 255, b: 255 };
            if (moodState.currentMood === 'angry') targetC = { r: 239, g: 68, b: 68 };
            else if (moodState.currentMood === 'annoyed') targetC = { r: 250, g: 204, b: 21 };
            else if (moodState.currentMood === 'playful') targetC = { r: 56, g: 189, b: 248 };
            else if (moodState.currentMood === 'horror') targetC = { r: 168, g: 85, b: 247 };
            else if (moodState.currentMood === 'tired') targetC = { r: 156, g: 163, b: 175 };

            currentColor.current.r += (targetC.r - currentColor.current.r) * 0.05;
            currentColor.current.g += (targetC.g - currentColor.current.g) * 0.05;
            currentColor.current.b += (targetC.b - currentColor.current.b) * 0.05;

            const colorRGB = `rgb(${Math.round(currentColor.current.r)}, ${Math.round(currentColor.current.g)}, ${Math.round(currentColor.current.b)})`;

            // Emotional jitter
            let jitterX = 0; let jitterY = 0;
            if (moodState.currentMood === 'annoyed' && Math.random() < 0.1) {
                jitterX = (Math.random() - 0.5) * 4 * moodState.intensity;
                jitterY = (Math.random() - 0.5) * 4 * moodState.intensity;
            }

            gsap.set(cursorRef.current, {
                x: pos.current.x + jitterX,
                y: pos.current.y + jitterY,
                backgroundColor: colorRGB,
                boxShadow: `0 0 ${20 + (moodState.currentMood === 'angry' ? 20 * moodState.intensity : 0)}px ${colorRGB}`,
                scale: 1 + (hoverState === 'expand' ? 1 : 0) + (moodState.currentMood === 'angry' ? 0.5 * moodState.intensity : 0)
            });
            gsap.set(trailRef.current, { x: trailPos.current.x, y: trailPos.current.y, backgroundColor: colorRGB });

            velocity.current.x = pos.current.x - previousMouse.current.x;
            velocity.current.y = pos.current.y - previousMouse.current.y;
            previousMouse.current.x = pos.current.x;
            previousMouse.current.y = pos.current.y;

            const angle = Math.atan2(velocity.current.y, velocity.current.x);
            const speed = Math.sqrt(velocity.current.x ** 2 + velocity.current.y ** 2);
            const clampedSpeed = Math.min(speed, 20);

            const eyeX = Math.cos(angle) * (clampedSpeed * 0.2);
            const eyeY = Math.sin(angle) * (clampedSpeed * 0.2);
            let eyeScaleY = 1;
            if (moodState.currentMood === 'annoyed') eyeScaleY = 0.4;
            if (moodState.currentMood === 'angry') eyeScaleY = 0.2;
            if (performance.now() % 4000 < 150) eyeScaleY = 0.1;

            gsap.set(eyesRef.current, { x: eyeX, y: eyeY, scaleY: eyeScaleY });
            gsap.set(cursorRef.current, { skewX: velocity.current.x * 0.1, skewY: velocity.current.y * 0.1 });

            requestRef.current = requestAnimationFrame(render);
        };

        requestRef.current = requestAnimationFrame(render);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            if (horrorTween) horrorTween.kill();
            if (whisperTimer) clearTimeout(whisperTimer);
        };
    }, [moodState.currentMood, moodState.horrified, moodState.intensity, hoverState]);

    return (
        <div className="pointer-events-none z-[99999] fixed inset-0 overflow-hidden">
            <div ref={trailRef} className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen transition-opacity duration-300"
                style={{ width: 72, height: 72, opacity: 0.3, filter: 'blur(15px)' }}
            />
            <div ref={cursorRef} className={`absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-transform duration-300 ${moodState.currentMood === 'tired' ? 'animate-pulse' : ''} ${hoverState === 'scared' ? 'animate-shake' : ''}`}>
                <div ref={eyesRef} className="flex gap-1 relative z-10" style={{ opacity: isTakingControl.current ? 0.3 : 1 }}>
                    <div className="w-1.5 h-1.5 bg-black rounded-full transition-all" style={{ height: moodState.currentMood === 'tired' ? '1px' : '6px', backgroundColor: moodState.horrified ? '#2a0a4a' : '#000' }} />
                    <div className="w-1.5 h-1.5 bg-black rounded-full transition-all" style={{ height: moodState.currentMood === 'tired' ? '1px' : '6px', backgroundColor: moodState.horrified ? '#2a0a4a' : '#000' }} />
                </div>
            </div>

            {/* Whisper text near cursor */}
            <AnimatePresence>
                {whisper && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 0.6, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute pointer-events-none text-indigo-300/40 text-[10px] uppercase tracking-[0.4em] font-light"
                        style={{
                            left: pos.current.x + 30,
                            top: pos.current.y - 40
                        }}
                    >
                        {whisper}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {(speechText || moodState.dialogue) && (
                    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="absolute left-0 top-0 pointer-events-none"
                        style={{ transform: `translate(${pos.current.x + 30}px, ${pos.current.y + 10}px)` }}>
                        <div className="bg-white/10 backdrop-blur-md rounded-2xl rounded-tl-none py-2 px-4 border border-white/20 text-white/90 text-sm font-medium tracking-wide shadow-[0_0_25px_rgba(255,255,255,0.1)] max-w-xs">
                            {speechText || moodState.dialogue}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
