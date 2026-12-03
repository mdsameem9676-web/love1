import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';

interface AnimatedEnvelopeProps {
  isOpen: boolean;
  label?: string;
  sublabel?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export const AnimatedEnvelope: React.FC<AnimatedEnvelopeProps> = ({
  isOpen,
  label = GIRLFRIEND_PERSONALIZATION.finalPage.envelopeLabel,
  sublabel,
  size = 'md',
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const sizeClass =
    size === 'sm'
      ? 'w-44 h-32'
      : size === 'lg'
        ? 'w-72 h-48 sm:w-80 sm:h-52'
        : 'w-56 h-40';

  return (
    <motion.div
      onClick={onClick}
      whileHover={onClick && !prefersReducedMotion ? { y: -4, scale: 1.02 } : undefined}
      className={`relative mx-auto select-none ${sizeClass} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Letter sliding out */}
      <motion.div
        initial={false}
        animate={
          isOpen
            ? { y: -48, opacity: 1, scale: 1 }
            : { y: 8, opacity: 0, scale: 0.94 }
        }
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-x-4 top-3 bottom-6 rounded-xl bg-white shadow-md border border-rose-200 flex flex-col items-center justify-center p-3 text-center z-10"
      >
        <span className="font-handwriting text-lg sm:text-xl text-rose-600 font-bold leading-tight">
          {label}
        </span>
        {sublabel && (
          <span className="text-[11px] text-rose-400 mt-1">{sublabel}</span>
        )}
      </motion.div>

      {/* Envelope Back */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-rose-200 to-pink-300 shadow-xl border border-rose-300/70 overflow-hidden z-0" />

      {/* Envelope Top Flap */}
      <motion.div
        initial={false}
        animate={isOpen ? { rotateX: 180, zIndex: 5 } : { rotateX: 0, zIndex: 30 }}
        transition={{ duration: 0.55, ease: 'easeInOut' }}
        style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
        className="absolute inset-x-0 top-0 h-1/2 pointer-events-none"
      >
        <svg viewBox="0 0 200 100" preserveAspectRatio="none" className="w-full h-full">
          <polygon
            points="0,0 200,0 100,96"
            fill="#fda4af"
            stroke="#fb7185"
            strokeWidth="2"
          />
        </svg>
      </motion.div>

      {/* Envelope Front Pocket */}
      <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-2xl">
        <svg viewBox="0 0 200 140" preserveAspectRatio="none" className="w-full h-full">
          <polygon points="0,0 100,72 0,140" fill="#ffe4e6" />
          <polygon points="200,0 100,72 200,140" fill="#fecdd3" />
          <polygon
            points="0,140 100,68 200,140"
            fill="#fff1f2"
            stroke="#fda4af"
            strokeWidth="2"
          />
        </svg>
      </div>

      {/* Wax Heart Seal */}
      <motion.div
        initial={false}
        animate={isOpen ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 shadow-md flex items-center justify-center text-white text-lg border-2 border-rose-100"
      >
        ❤️
      </motion.div>
    </motion.div>
  );
};
