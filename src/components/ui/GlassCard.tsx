import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
  delay?: number;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hoverLift = false,
  delay = 0,
  onClick,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      whileHover={
        hoverLift && !prefersReducedMotion
          ? { y: -5, scale: 1.01 }
          : undefined
      }
      onClick={onClick}
      className={`rounded-3xl bg-white/75 backdrop-blur-md border border-white/80 shadow-[0_14px_40px_-12px_rgba(225,29,72,0.16)] ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </motion.div>
  );
};
