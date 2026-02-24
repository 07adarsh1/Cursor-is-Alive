import React, { useRef, useState, MouseEvent } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
    children: React.ReactNode;
    isDelete?: boolean;
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({ children, isDelete }) => {
    const ref = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e: MouseEvent<HTMLButtonElement>) => {
        if (!ref.current) return;
        const { clientX, clientY } = e;
        const { height, width, left, top } = ref.current.getBoundingClientRect();
        const x = clientX - (left + width / 2);
        const y = clientY - (top + height / 2);

        // magnetic resistance depending on isDelete
        const multiplier = isDelete ? -0.5 : 0.3; // push away heavily if delete
        setPosition({ x: x * multiplier, y: y * multiplier });
    };

    const reset = () => {
        setPosition({ x: 0, y: 0 });
    };

    return (
        <motion.button
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
            className={`relative inline-flex items-center justify-center rounded-xl px-8 py-4 font-semibold tracking-wide transition-colors ${isDelete
                    ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.1)]'
                    : 'bg-white/5 text-white hover:bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10 backdrop-blur-md'
                } cursor-none select-none`}
            data-cursor-hover={isDelete ? 'scared' : 'expand'}
            onClick={() => {
                // Just empty click handler for simulation
            }}
        >
            {children}
        </motion.button>
    );
};
