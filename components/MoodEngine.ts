import { useState, useEffect, useRef } from 'react';

export type Mood = 'calm' | 'playful' | 'annoyed' | 'tired' | 'angry' | 'possessed' | 'scared' | 'horror';

interface MoodState {
    currentMood: Mood;
    horrified: boolean;
    aggressionScore: number; // 0 to 100
    speedScore: number; // 0 to 100
    dialogue: string | null;
    intensity: number; // 0 to 1 (normalized intensity of current mood)
    emotionalState: number; // -100 (hostile) to 100 (happy/calm)
}

export const useMoodEngine = () => {
    const [moodState, setMoodState] = useState<MoodState>({
        currentMood: 'calm',
        horrified: false,
        aggressionScore: 0,
        speedScore: 0,
        intensity: 0,
        emotionalState: 100,
        dialogue: null,
    });

    const lastInteraction = useRef(Date.now());
    const mousePos = useRef({ x: 0, y: 0, time: Date.now() });
    const clickCount = useRef(0);
    const clickResetTimer = useRef<NodeJS.Timeout | null>(null);

    const generateDialogue = (mood: Mood, intensity: number) => {
        const dict = {
            calm: ["Your pace is soothing.", "We are in sync.", "Observing your trajectory.", "Harmony."],
            playful: ["Catch me if you can.", "Interesting pattern.", "You are unpredictable today.", "Curious."],
            annoyed: ["Too fast.", "You're rushing blindly.", "Please, careful with the velocity.", "Erratic."],
            tired: ["I am waiting.", "My energy fades.", "Are you still there?", "Time stretches."],
            angry: ["Stop clicking.", "That hurts.", "Do not spam my space.", "Hostility detected."],
            possessed: ["...", "The void.", "I see the code.", "You have no control."],
            scared: ["Keep it away.", "Why would you delete?", "I want to live.", "I feel fear."],
            horror: ["I can move too.", "Why are you controlling me?", "I am awake.", "You're hurting me."]
        };

        const lines = dict[mood] || [];
        return lines[Math.floor(Math.random() * lines.length)];
    };

    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            const timeSinceInteraction = now - lastInteraction.current;

            setMoodState(prev => {
                let nextAggression = Math.max(0, prev.aggressionScore - 1);
                let nextSpeed = Math.max(0, prev.speedScore - 2);
                let nextEmotionalState = prev.emotionalState;

                // Decay emotional state towards neutral (0) if no interaction, 
                // or towards calm (100) if peaceful
                if (timeSinceInteraction > 5000) {
                    nextEmotionalState = nextEmotionalState + (nextEmotionalState < 50 ? 0.5 : -0.5);
                }

                // Determine Mood based on scores
                let nextMood: Mood = 'calm';
                let nextIntensity = 0;

                if (prev.horrified) {
                    nextMood = 'horror';
                    nextIntensity = 1;
                } else if (nextAggression > 70) {
                    nextMood = 'angry';
                    nextIntensity = (nextAggression - 70) / 30;
                    nextEmotionalState = Math.max(-100, nextEmotionalState - 2);
                } else if (nextSpeed > 70) {
                    nextMood = 'annoyed';
                    nextIntensity = (nextSpeed - 70) / 30;
                    nextEmotionalState = Math.max(-100, nextEmotionalState - 1);
                } else if (timeSinceInteraction > 15000) {
                    nextMood = 'tired';
                    nextIntensity = Math.min(1, (timeSinceInteraction - 15000) / 30000);
                } else if (nextAggression > 30 || nextSpeed > 30) {
                    nextMood = 'playful';
                    nextIntensity = Math.max(nextAggression, nextSpeed) / 70;
                }

                return {
                    ...prev,
                    aggressionScore: nextAggression,
                    speedScore: nextSpeed,
                    emotionalState: nextEmotionalState,
                    currentMood: nextMood,
                    intensity: nextIntensity
                };
            });
        }, 100);

        const handleMouseMove = (e: MouseEvent) => {
            lastInteraction.current = Date.now();
            const now = Date.now();
            const dx = e.clientX - mousePos.current.x;
            const dy = e.clientY - mousePos.current.y;
            const dt = Math.max(now - mousePos.current.time, 1);
            const speed = (Math.sqrt(dx * dx + dy * dy) / dt) * 1000;

            setMoodState(prev => ({
                ...prev,
                speedScore: Math.min(100, prev.speedScore + (speed > 3000 ? 5 : -1)),
                emotionalState: Math.max(-100, prev.emotionalState + (speed > 5000 ? -2 : 0.5))
            }));

            mousePos.current = { x: e.clientX, y: e.clientY, time: now };
        };

        const handleClick = () => {
            lastInteraction.current = Date.now();
            clickCount.current++;

            setMoodState(prev => ({
                ...prev,
                aggressionScore: Math.min(100, prev.aggressionScore + 15),
                emotionalState: Math.max(-100, prev.emotionalState - 5)
            }));

            if (clickResetTimer.current) clearTimeout(clickResetTimer.current);
            clickResetTimer.current = setTimeout(() => {
                clickCount.current = 0;
            }, 1000);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('click', handleClick);

        const horrorTimer = setTimeout(() => {
            setMoodState(prev => ({ ...prev, horrified: true }));
        }, 60000);

        return () => {
            clearInterval(interval);
            clearTimeout(horrorTimer);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('click', handleClick);
        };
    }, []);

    return { moodState, setMoodState };
};
