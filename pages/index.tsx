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

  // Initialize Memory & Smooth Scroll
  useEffect(() => {
    // Determine greeting
    const msg = getWelcomeMessage();
    if (msg) setWelcomeMsg(msg);

    // Save initial load memory visit, we'll update score on unmount conceptually
    // but browser might not fire it, so we rely on constant saves or just final hit.
    const interval = setInterval(() => {
      saveMemory({
        aggressionScore: moodState.aggressionScore,
        speedScore: moodState.speedScore,
      });
    }, 5000);

    // Smooth scroll setup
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

    return () => clearInterval(interval);
  }, [moodState.aggressionScore, moodState.speedScore]);

  // Horror mode random texts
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

  return (
    <>
      <Head>
        <title>Cursor Is Alive</title>
        <meta name="description" content="An ultra-premium interactive website where the cursor behaves like a living character." />
      </Head>

      <Cursor moodState={moodState} />
      <GlitchEffect isActive={moodState.currentMood === 'horror'} />

      <motion.div
        className="relative min-h-screen w-full bg-[#050505] text-white selection:bg-white/20"
        animate={{
          backgroundColor: moodState.horrified ? '#000000' : '#050505',
        }}
        transition={{ duration: 10, ease: "linear" }}
      >
        {/* Soft Ambient Background / Parallax */}
        <div className="fixed inset-0 pointer-events-none z-0 opacity-40">
          <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-blue-900/10 blur-[120px]" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-purple-900/10 blur-[120px]" />
        </div>

        <WebGLBackground horrified={moodState.horrified} />

        {/* Horror Mode Random Text */}
        <AnimatePresence>
          {moodState.horrified && randomCreepyText && (
            <motion.p
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 0.3, scale: 1 }}
              exit={{ opacity: 0 }}
              className="fixed z-40 text-red-500 font-mono text-xl pointer-events-none tracking-widest whitespace-nowrap"
              style={{ top: creepyTextPos.top, left: creepyTextPos.left }}
            >
              {randomCreepyText}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Welcome message */}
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

        {/* Main Content */}
        <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 pt-32 pb-64">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="text-center max-w-4xl mx-auto space-y-12"
          >
            <div className="space-y-6">
              <h1 className="text-5xl md:text-8xl font-bold tracking-tighter loading-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-neutral-500">
                  It feels you.
                </span>
              </h1>
              <p className="text-lg md:text-2xl text-neutral-400 font-light max-w-2xl mx-auto tracking-wide">
                Move gently. Do not anger it.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-12">
              <MagneticButton>
                Interact Carefully
              </MagneticButton>
              <MagneticButton isDelete>
                Delete Existence
              </MagneticButton>
            </div>
          </motion.div>

          {/* Cards section to allow scrolling */}
          <div className="mt-64 grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl">
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: i * 0.1 }}
                className="group p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-lg hover:bg-white/10 transition-colors cursor-none"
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
    </>
  );
}
