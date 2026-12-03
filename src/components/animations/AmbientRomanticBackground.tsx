import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AmbientRomanticBackgroundProps {
  variant?: 'pastel' | 'night';
  enabled?: boolean;
  showPetals?: boolean;
  showStars?: boolean;
}

export const AmbientRomanticBackground: React.FC<
  AmbientRomanticBackgroundProps
> = ({
  variant = 'pastel',
  enabled = true,
  showPetals = true,
  showStars = true,
}) => {
  const prefersReducedMotion = useReducedMotion();

  const hearts = useMemo(
    () =>
      Array.from({ length: variant === 'night' ? 10 : 6 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 15 + 6) % 92}%`,
        size: 13 + (idx % 3) * 6,
        duration: 14 + (idx % 4) * 3,
        delay: idx * 1.4,
        drift: idx % 2 === 0 ? 18 : -18,
        opacity: variant === 'night' ? 0.28 : 0.16,
      })),
    [variant]
  );

  const petals = useMemo(
    () =>
      Array.from({ length: variant === 'night' ? 8 : 4 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 17 + 5) % 94}%`,
        duration: 15 + (idx % 3) * 3,
        delay: idx * 1.8,
        rotate: idx % 2 === 0 ? 160 : -160,
      })),
    [variant]
  );

  const stars = useMemo(
    () =>
      Array.from({ length: variant === 'night' ? 16 : 8 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 13.3 + 5) % 95}%`,
        top: `${(idx * 17.1 + 7) % 88}%`,
        size: 7 + (idx % 3) * 4,
        delay: (idx % 5) * 0.7,
        duration: 2.8 + (idx % 3) * 0.9,
      })),
    [variant]
  );

  if (!enabled || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Floating Hearts */}
      {hearts.map((h) => (
        <motion.div
          key={`heart-${h.id}`}
          className="absolute -bottom-10"
          style={{ left: h.left, opacity: h.opacity }}
          animate={{
            y: ['0vh', '-115vh'],
            x: [0, h.drift, -h.drift / 2, 0],
            rotate: [-8, 12, -6],
          }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <svg
            width={h.size}
            height={h.size}
            viewBox="0 0 24 24"
            fill={variant === 'night' ? '#fb7185' : '#f43f5e'}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </motion.div>
      ))}

      {/* Floating Rose Petals */}
      {showPetals &&
        petals.map((p) => (
          <motion.div
            key={`petal-${p.id}`}
            className="absolute -top-8"
            style={{ left: p.left }}
            animate={{
              y: ['0vh', '112vh'],
              x: [0, 30, -25, 15],
              rotate: [0, p.rotate],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          >
            <svg width="16" height="20" viewBox="0 0 16 20">
              <path
                d="M8 1C12 4 15 9 13 15C11.5 18.5 5.5 19.5 3 16C0.5 12.5 3 5 8 1Z"
                fill={variant === 'night' ? '#fda4af' : '#fb7185'}
                fillOpacity="0.35"
              />
            </svg>
          </motion.div>
        ))}

      {/* Sparkling Stars */}
      {showStars &&
        stars.map((s) => (
          <motion.div
            key={`star-${s.id}`}
            className="absolute"
            style={{ left: s.left, top: s.top }}
            animate={{
              scale: [0.6, 1.25, 0.6],
              opacity:
                variant === 'night' ? [0.25, 0.95, 0.25] : [0.2, 0.65, 0.2],
            }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <svg
              width={s.size}
              height={s.size}
              viewBox="0 0 24 24"
              fill={variant === 'night' ? '#fde68a' : '#f472b6'}
            >
              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
            </svg>
          </motion.div>
        ))}
    </div>
  );
};
