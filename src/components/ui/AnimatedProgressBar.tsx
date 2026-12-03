import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface AnimatedProgressBarProps {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  heightClassName?: string;
  delay?: number;
}

export const AnimatedProgressBar: React.FC<AnimatedProgressBarProps> = ({
  percent,
  barClassName = 'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500',
  trackClassName = 'bg-rose-100/90',
  heightClassName = 'h-3',
  delay = 0,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${trackClassName} ${heightClassName}`}
    >
      <motion.div
        className={`h-full rounded-full ${barClassName}`}
        initial={{ width: prefersReducedMotion ? `${clamped}%` : '0%' }}
        whileInView={{ width: `${clamped}%` }}
        viewport={{ once: true, amount: 0.2 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 1.0, delay, ease: [0.22, 1, 0.36, 1] }
        }
      />
    </div>
  );
};
