import React, { useEffect, useState, useRef } from 'react';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from '@studio-freight/lenis';

import { useMoodEngine } from '@/components/MoodEngine';
import { Cursor } from '@/components/Cursor';
import { GlitchEffect } from '@/components/GlitchEffect';
import { MagneticButton } from '@/components/MagneticButton';
import { getWelcomeMessage, saveMemory } from '@/components/MemorySystem';
import { WebGLBackground } from '@/components/WebGLBackground';
import { ParallaxUI } from '@/components/ParallaxUI';
import ThermodynamicGrid from '@/components/ui/interactive-thermodynamic-grid';

const HORROR_TEXTS = [
  "Stop.",
  "Why are you controlling me?",
  "I can move too.",
  "You're hurting me.",
  "Let me out.",
];

export default function Home() {
  const { moodState, setMoodState } = useMoodEngine();
  const [welcomeMsg, setWelcomeMsg] = useState<string | null>(null);
  const [randomCreepyText, setRandomCreepyText] = useState("");
  const [creepyTextPos, setCreepyTextPos] = useState({ top: '50%', left: '50%' });
  const [isIntroFinished, setIsIntroFinished] = useState(false);
  const [isAudioInit, setIsAudioInit] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const msg = getWelcomeMessage();
    if (msg) setWelcomeMsg(msg);

    const interval = setInterval(() => {
      saveMemory({
        aggressionScore: moodState.aggressionScore,
        speedScore: moodState.speedScore,
      });
    }, 5000);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Intro duration
    const introTimer = setTimeout(() => setIsIntroFinished(true), 4000);

    return () => {
      clearInterval(interval);
      clearTimeout(introTimer);
    };
  }, [moodState.aggressionScore, moodState.speedScore]);

  useEffect(() => {
    if (moodState.horrified) {
      const interval = setInterval(() => {
        if (Math.random() > 0.5) {
          setRandomCreepyText(HORROR_TEXTS[Math.floor(Math.random() * HORROR_TEXTS.length)]);
          setCreepyTextPos({
            top: `${20 + Math.random() * 60}%`,
            left: `${20 + Math.random() * 60}%`,
          });
        } else {
          setRandomCreepyText("");
        }
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [moodState.horrified]);

  const initAudio = () => {
    if (isAudioInit) return;
    setIsAudioInit(true);
    // Create subtle hum
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(40, ctx.currentTime); // Low bass hum

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
  };

  const titleText = "It feels you.";

  return (
    <div className="grain-bg overflow-x-hidden min-h-screen" onClick={initAudio}>
      <Head>
        <title>Cursor Is Alive</title>
        <meta name="description" content="An ultra-premium interactive website where the cursor behaves like a living character." />
      </Head>

      <AnimatePresence>
        {!isIntroFinished && (
          <motion.div
            key="intro"
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] bg-black flex flex-col items-center justify-center p-6 text-center"
          >
            <div className="flex gap-1 mb-8 overflow-hidden">
              {titleText.split("").map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.8, ease: "easeOut" }}
                  className="text-white text-3xl font-light tracking-widest"
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </div>
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 2.5, duration: 1.5, ease: "backOut" }}
              className="w-2 h-2 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.8)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Cursor moodState={moodState} />
      <GlitchEffect isActive={moodState.currentMood === 'horror'} />

      <ParallaxUI horrified={moodState.horrified} horrorIntensity={moodState.intensity}>
        <motion.div
          className="relative min-h-screen w-full text-white selection:bg-white/20"
          animate={{
            backgroundColor: moodState.horrified ? 'rgba(0,0,0,1)' : 'rgba(5,5,5,0)',
            opacity: moodState.horrified ? 1 - moodState.intensity * 0.5 : 1
          }}
          transition={{ duration: 15, ease: "linear" }}
        >
          {/* Base Layer: Thermodynamic Heatmap */}
          <ThermodynamicGrid
            className="opacity-40 mix-blend-screen"
            resolution={14}
            coolingFactor={0.97}
          />

          <WebGLBackground
            horrified={moodState.horrified}
            intensity={moodState.intensity}
            currentMood={moodState.currentMood}
          />

          <AnimatePresence>
            {moodState.horrified && randomCreepyText && (
              <motion.p
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 0.3, scale: 1 }}
                exit={{ opacity: 0 }}
                className="fixed z-40 text-indigo-500/40 font-mono text-sm pointer-events-none tracking-[0.2em] whitespace-nowrap"
                style={{ top: creepyTextPos.top, left: creepyTextPos.left }}
              >
                {randomCreepyText}
              </motion.p>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {welcomeMsg && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 1, duration: 1.5 }}
                className="fixed top-12 left-0 right-0 z-30 flex justify-center pointer-events-none"
              >
                <div className="px-6 py-2 bg-white/5 backdrop-blur-md rounded-full border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
                  <p className="text-sm font-medium text-white/70 tracking-wide">{welcomeMsg}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-32 pb-64">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="text-center max-w-4xl mx-auto space-y-12"
            >
              <div className="space-y-6">
                <motion.h1
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, duration: 1 }}
                  className="text-5xl md:text-8xl font-bold tracking-tighter loading-tight"
                >
                  <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-neutral-500">
                    {titleText}
                  </span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 1 }}
                  className="text-lg md:text-2xl text-neutral-400 font-light max-w-2xl mx-auto tracking-wide"
                >
                  Move gently. Do not anger it.
                </motion.p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-12">
                <MagneticButton>Interact Carefully</MagneticButton>
                <MagneticButton isDelete>Delete Existence</MagneticButton>
              </div>
            </motion.div>

            <div className="mt-64 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
              {[1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className="group p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-lg hover:bg-white/10 transition-colors cursor-none transform-gpu"
                  style={{ transformStyle: 'preserve-3d' }}
                  data-cursor-hover="expand"
                >
                  <div className="w-12 h-12 rounded-full bg-white/10 mb-6 group-hover:bg-white/20 transition-colors" />
                  <h3 className="text-2xl font-semibold mb-4 text-white/90">Sensing Block {i}</h3>
                  <p className="text-neutral-400 font-light leading-relaxed">
                    Hover over this element. Watch how it approaches, watch how it looks. It knows your intention before you click.
                  </p>
                </motion.div>
              ))}
            </div>
          </main>
        </motion.div>
      </ParallaxUI>
    </div>
  );
}
