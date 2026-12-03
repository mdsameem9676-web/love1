import React, { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface HeartExplosionProps {
  triggerKey: number;
  count?: number;
  mode?: 'hearts' | 'confetti';
}

const COLORS = [
  '#f43f5e',
  '#ec4899',
  '#fb7185',
  '#d946ef',
  '#a855f7',
  '#f59e0b',
];

export const HeartExplosion: React.FC<HeartExplosionProps> = ({
  triggerKey,
  count = 28,
  mode = 'hearts',
}) => {
  const prefersReducedMotion = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => {
        const angle = (idx / count) * Math.PI * 2 + (idx % 3) * 0.15;
        const distance = 90 + ((idx * 37) % 190);
        return {
          id: `${triggerKey}-${idx}`,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 40,
          rotate: (idx % 2 === 0 ? 1 : -1) * (120 + (idx % 5) * 45),
          size: 14 + (idx % 4) * 6,
          color: COLORS[idx % COLORS.length],
          isStar: mode === 'confetti' && idx % 3 === 0,
        };
      }),
    [triggerKey, count, mode]
  );

  if (triggerKey <= 0 || prefersReducedMotion) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute"
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
            animate={{
              x: p.x,
              y: p.y,
              scale: [0.3, 1.25, 0.85],
              opacity: [1, 1, 0],
              rotate: p.rotate,
            }}
            transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {p.isStar ? (
              <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
              </svg>
            ) : (
              <svg width={p.size} height={p.size} viewBox="0 0 24 24" fill={p.color}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
