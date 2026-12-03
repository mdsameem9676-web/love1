import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { JealousyMood } from '../../types/universe';

export const TeddyBearIllustration: React.FC<{ className?: string }> = ({
  className = 'w-44 h-44',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      animate={
        prefersReducedMotion
          ? undefined
          : { y: [0, -8, 0], rotate: [-1.5, 1.5, -1.5] }
      }
      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      className={`inline-block ${className}`}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
        <circle cx="55" cy="52" r="24" fill="#d99b66" />
        <circle cx="55" cy="52" r="13" fill="#f7c8a4" />
        <circle cx="145" cy="52" r="24" fill="#d99b66" />
        <circle cx="145" cy="52" r="13" fill="#f7c8a4" />
        <ellipse cx="100" cy="145" rx="50" ry="44" fill="#d99b66" />
        <ellipse cx="100" cy="147" rx="33" ry="30" fill="#f7c8a4" />
        <ellipse cx="100" cy="86" rx="52" ry="45" fill="#e2a874" />
        <ellipse cx="100" cy="98" rx="22" ry="16" fill="#fbe2cc" />
        <ellipse cx="100" cy="91" rx="8" ry="6" fill="#4a1935" />
        <path
          d="M92 103 Q100 110 108 103"
          fill="none"
          stroke="#4a1935"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="78" cy="78" r="5.5" fill="#3b152c" />
        <circle cx="76" cy="76" r="2" fill="#ffffff" />
        <circle cx="122" cy="78" r="5.5" fill="#3b152c" />
        <circle cx="120" cy="76" r="2" fill="#ffffff" />
        <ellipse cx="67" cy="92" rx="8" ry="5" fill="#fb7185" fillOpacity="0.45" />
        <ellipse cx="133" cy="92" rx="8" ry="5" fill="#fb7185" fillOpacity="0.45" />
        <ellipse cx="62" cy="142" rx="16" ry="14" fill="#e2a874" />
        <ellipse cx="138" cy="142" rx="16" ry="14" fill="#e2a874" />
        <motion.path
          d="M100 166 C82 153 72 141 72 129 C72 120 79 114 87 114 C93 114 97 117 100 122 C103 117 107 114 113 114 C121 114 128 120 128 129 C128 141 118 153 100 166 Z"
          fill="#f43f5e"
          stroke="#ffe4e6"
          strokeWidth="2.5"
          animate={prefersReducedMotion ? undefined : { scale: [1, 1.09, 1] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '100px 140px' }}
        />
      </svg>
    </motion.div>
  );
};

export const PoutingBoyfriendIllustration: React.FC<{
  mood: JealousyMood;
  className?: string;
}> = ({ mood, className = 'w-36 h-36 sm:w-40 sm:h-40 mx-auto' }) => {
  const prefersReducedMotion = useReducedMotion();
  const isHappy = mood === 'happy' || mood === 'calm';
  const isBetrayed = mood === 'betrayed' || mood === 'maxDrama' || mood === 'dramatic';
  const isCurious = mood === 'curious' || mood === 'suspicious' || mood === 'confused';

  return (
    <motion.div
      key={mood}
      initial={prefersReducedMotion ? false : { scale: 0.9, y: 6 }}
      animate={
        prefersReducedMotion
          ? { scale: 1, y: 0 }
          : isHappy
            ? { scale: [1, 1.05, 1], y: [0, -5, 0] }
            : isBetrayed
              ? { scale: [1, 1.04, 1], rotate: [-3, 3, -3] }
              : { scale: 1, rotate: [-2, 2, -2] }
      }
      transition={{
        duration: isHappy ? 1.8 : isBetrayed ? 1.15 : 2.2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      <svg viewBox="0 0 180 180" className="w-full h-full drop-shadow-xl">
        <circle
          cx="90"
          cy="94"
          r="64"
          fill={isHappy ? '#ffe4e6' : isBetrayed ? '#fecdd3' : '#f3e8ff'}
          fillOpacity="0.65"
        />

        {/* Hair */}
        <path
          d="M42 75 C40 36 140 36 138 75 C130 56 112 48 90 50 C68 48 50 56 42 75 Z"
          fill="#3b152c"
        />
        {/* Face */}
        <circle cx="90" cy="94" r="46" fill="#ffd9c2" />
        <path
          d="M46 78 Q68 58 90 68 Q112 56 134 78 Q116 44 90 44 Q62 44 46 78 Z"
          fill="#3b152c"
        />

        {/* Cheeks */}
        <ellipse
          cx="61"
          cy="105"
          rx={isHappy ? 9 : 13}
          ry={isHappy ? 6 : 9}
          fill="#fb7185"
          fillOpacity={isHappy ? 0.36 : 0.58}
        />
        <ellipse
          cx="119"
          cy="105"
          rx={isHappy ? 9 : 13}
          ry={isHappy ? 6 : 9}
          fill="#fb7185"
          fillOpacity={isHappy ? 0.36 : 0.58}
        />

        {/* Eyebrows */}
        {isHappy ? (
          <>
            <path d="M62 78 Q71 72 79 78" stroke="#3b152c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M101 78 Q109 72 118 78" stroke="#3b152c" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        ) : isCurious ? (
          <>
            <path d="M62 74 Q71 67 80 75" stroke="#3b152c" strokeWidth="3.8" fill="none" strokeLinecap="round" />
            <path d="M100 79 L118 77" stroke="#3b152c" strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M62 75 L80 82" stroke="#3b152c" strokeWidth="4" strokeLinecap="round" />
            <path d="M118 75 L100 82" stroke="#3b152c" strokeWidth="4" strokeLinecap="round" />
          </>
        )}

        {/* Eyes */}
        {mood === 'betrayed' ? (
          <>
            <circle cx="71" cy="90" r="6.5" fill="#ffffff" stroke="#3b152c" strokeWidth="2.5" />
            <circle cx="71" cy="90" r="3" fill="#3b152c" />
            <circle cx="109" cy="90" r="6.5" fill="#ffffff" stroke="#3b152c" strokeWidth="2.5" />
            <circle cx="109" cy="90" r="3" fill="#3b152c" />
          </>
        ) : (
          <>
            <circle cx="71" cy="90" r="5" fill="#3b152c" />
            <circle cx="69.5" cy="88.5" r="1.8" fill="#ffffff" />
            <circle cx="109" cy="90" r="5" fill="#3b152c" />
            <circle cx="107.5" cy="88.5" r="1.8" fill="#ffffff" />
          </>
        )}

        {/* Mouth */}
        {mood === 'happy' ? (
          <path
            d="M74 109 Q90 125 106 109"
            fill="none"
            stroke="#be123c"
            strokeWidth="4"
            strokeLinecap="round"
          />
        ) : mood === 'calm' ? (
          <path
            d="M78 111 Q90 120 102 111"
            fill="none"
            stroke="#be123c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ) : isCurious ? (
          <path
            d="M80 112 Q90 115 101 108"
            fill="none"
            stroke="#3b152c"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        ) : isBetrayed ? (
          <ellipse cx="90" cy="114" rx="8" ry="10" fill="#be123c" />
        ) : (
          <path
            d="M79 115 Q90 106 101 115"
            fill="none"
            stroke="#3b152c"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        )}

        {/* Mood accessories */}
        {(mood === 'curious' || mood === 'suspicious') && (
          <g transform="translate(117, 98)">
            <circle cx="13" cy="13" r="11" fill="#e0f2fe" fillOpacity="0.65" stroke="#475569" strokeWidth="3.2" />
            <line x1="21" y1="21" x2="32" y2="32" stroke="#475569" strokeWidth="3.8" strokeLinecap="round" />
          </g>
        )}
        {(mood === 'maxDrama' || mood === 'betrayed') && (
          <path
            d="M138 64 C138 56 146 56 146 64 C146 70 138 74 138 64 Z"
            fill="#60a5fa"
          />
        )}
        {mood === 'happy' && (
          <path
            d="M140 52 C133 47 129 42 129 37 C129 33 132 30 136 30 C138 30 140 32 140 34 C140 32 142 30 144 30 C148 30 151 33 151 37 C151 42 147 47 140 52 Z"
            fill="#f43f5e"
          />
        )}
      </svg>
    </motion.div>
  );
};

export const HuggingCoupleCharacters: React.FC<{ hugged: boolean }> = ({
  hugged,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative h-40 flex items-center justify-center overflow-hidden">
      <motion.div
        animate={hugged ? { x: 22, rotate: 6 } : { x: -34, rotate: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 210, damping: 16 }
        }
        className="text-6xl sm:text-7xl select-none"
      >
        🧸
      </motion.div>

      <motion.div
        animate={
          hugged
            ? { scale: [0.6, 1.35, 1.15], opacity: 1, y: -28 }
            : { scale: 0.4, opacity: 0, y: 0 }
        }
        transition={{ duration: 0.55 }}
        className="absolute text-4xl sm:text-5xl select-none"
      >
        💞
      </motion.div>

      <motion.div
        animate={hugged ? { x: -22, rotate: -6 } : { x: 34, rotate: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: 'spring', stiffness: 210, damping: 16 }
        }
        className="text-6xl sm:text-7xl select-none"
      >
        🐰
      </motion.div>
    </div>
  );
};
