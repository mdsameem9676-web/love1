import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface HeartLockIllustrationProps {
  unlocked: boolean;
  shakeKey: number;
}

export const HeartLockIllustration: React.FC<HeartLockIllustrationProps> = ({
  unlocked,
  shakeKey,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      key={shakeKey}
      animate={
        shakeKey > 0 && !unlocked && !prefersReducedMotion
          ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
          : { x: 0 }
      }
      transition={{ duration: 0.45 }}
      className="relative inline-flex items-center justify-center w-28 h-28"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-lg">
        <defs>
          <linearGradient id="lockBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
        </defs>

        {/* Shackle */}
        <motion.path
          d="M40 50 V34 C40 20 80 20 80 34 V50"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="8"
          strokeLinecap="round"
          initial={false}
          animate={
            unlocked
              ? { y: -12, rotate: -18, originX: '40px', originY: '50px' }
              : { y: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        />

        {/* Heart Padlock Body */}
        <motion.path
          d="M60 104 C34 86 18 69 18 50 C18 37 28 28 40 28 C48 28 55 32 60 39 C65 32 72 28 80 28 C92 28 102 37 102 50 C102 69 86 86 60 104 Z"
          fill="url(#lockBodyGrad)"
          stroke="#fff1f2"
          strokeWidth="3"
          animate={
            unlocked || prefersReducedMotion
              ? { scale: 1 }
              : { scale: [1, 1.04, 1] }
          }
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Keyhole */}
        <circle cx="60" cy="60" r="6" fill="#fff1f2" />
        <path
          d="M57 63 L55 76 H65 L63 63 Z"
          fill="#fff1f2"
          strokeLinejoin="round"
        />

        {/* Highlight */}
        <ellipse
          cx="37"
          cy="45"
          rx="5"
          ry="8"
          transform="rotate(-25 37 45)"
          fill="#ffffff"
          fillOpacity="0.4"
        />
      </svg>

      {unlocked && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1.2, opacity: 1 }}
          className="absolute -top-2 -right-2 text-2xl"
        >
          ✨
        </motion.span>
      )}
    </motion.div>
  );
};
