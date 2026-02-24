import { useState, useEffect, useRef } from 'react';

export type Mood = 'calm' | 'playful' | 'annoyed' | 'tired' | 'angry' | 'possessed' | 'scared' | 'horror';

interface MoodState {
    currentMood: Mood;
    horrified: boolean; // horror mode override
    aggressionScore: number;
    speedScore: number;
    dialogue: string | null;
}

export const useMoodEngine = () => {
    const [moodState, setMoodState] = useState<MoodState>({
        currentMood: 'calm',
        horrified: false,
        aggressionScore: 0,
        speedScore: 0,
        dialogue: null,
    });

    const generateDialogue = (mood: Mood, speed: number, clicks: number, idle: number) => {
        // Generate AI-like procedural strings based on subtle states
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
        let text = lines[Math.floor(Math.random() * lines.length)];

        // Add variations based on exact hidden states to feel highly responsive/AI generated
        if (speed > 4000) text += ` Speed: ${Math.floor(speed)}px/s...`;
        if (clicks > 3) text += ` Aggression index rising: ${clicks}.`;

        return text;
    };

    const mousePos = useRef({ x: 0, y: 0, time: Date.now() });
    const idleTimer = useRef<NodeJS.Timeout | null>(null);
    const clickCount = useRef(0);
    const clickTimer = useRef<NodeJS.Timeout | null>(null);
    const horrorTimer = useRef<NodeJS.Timeout | null>(null);
    const lastState = useRef(moodState);

    useEffect(() => {
        lastState.current = moodState;
    }, [moodState]);

    useEffect(() => {
        // Horror mode triggers after 60s
        horrorTimer.current = setTimeout(() => {
            setMoodState((prev) => ({ ...prev, horrified: true, currentMood: 'horror' }));
        }, 60000);

        const handleMouseMove = (e: MouseEvent) => {
            if (lastState.current.horrified) return;

            const now = Date.now();
            const dx = e.clientX - mousePos.current.x;
            const dy = e.clientY - mousePos.current.y;
            const dt = Math.max(now - mousePos.current.time, 1);
            const speed = (Math.sqrt(dx * dx + dy * dy) / dt) * 1000;

            // Update speed score
            setMoodState((prev) => ({
                ...prev,
                speedScore: Math.min(100, prev.speedScore + (speed > 1500 ? 5 : -0.1)),
            }));

            // Reset idle timer
            if (idleTimer.current) clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => {
                if (!lastState.current.horrified) {
                    setMoodState((prev) => ({ ...prev, currentMood: 'tired' }));
                }
            }, 10000); // 10s idle -> tired

            // Change mood based on speed
            if (speed > 5000) {
                setMoodState((prev) => ({ ...prev, currentMood: 'annoyed', dialogue: generateDialogue('annoyed', speed, clickCount.current, 0) }));
            } else if (lastState.current.currentMood === 'tired') {
                // wake up
                setMoodState((prev) => ({ ...prev, currentMood: 'calm', dialogue: generateDialogue('calm', speed, clickCount.current, 0) }));
            } else if (lastState.current.currentMood === 'annoyed' && speed < 1000) {
                // cool down immediately
            }

            mousePos.current = { x: e.clientX, y: e.clientY, time: now };
        };

        const handleClick = () => {
            if (lastState.current.horrified) return;

            clickCount.current++;

            // Update aggression
            setMoodState((prev) => ({ ...prev, aggressionScore: Math.min(100, prev.aggressionScore + 10) }));

            if (!clickTimer.current) {
                clickTimer.current = setTimeout(() => {
                    if (clickCount.current >= 4) {
                        setMoodState((prev) => ({ ...prev, currentMood: 'angry', dialogue: generateDialogue('angry', 0, clickCount.current, 0) }));
                        setTimeout(() => {
                            setMoodState((prev) => ({ ...prev, currentMood: 'calm' }));
                        }, 3000);
                    } else if (clickCount.current >= 2) {
                        setMoodState((prev) => ({ ...prev, currentMood: 'playful', dialogue: generateDialogue('playful', 0, clickCount.current, 0) }));
                        setTimeout(() => {
                            setMoodState((prev) => ({ ...prev, currentMood: 'calm' }));
                        }, 2000);
                    }
                    clickCount.current = 0;
                    clickTimer.current = null;
                }, 1000);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('click', handleClick);

        idleTimer.current = setTimeout(() => {
            if (!lastState.current.horrified) {
                setMoodState((prev) => ({ ...prev, currentMood: 'tired' }));
            }
        }, 10000);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('click', handleClick);
            if (idleTimer.current) clearTimeout(idleTimer.current);
            if (horrorTimer.current) clearTimeout(horrorTimer.current);
            if (clickTimer.current) clearTimeout(clickTimer.current);
        };
    }, []);

    return { moodState, setMoodState };
};
