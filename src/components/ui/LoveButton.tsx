import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface LoveButtonProps
  extends Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
  > {
  variant?: 'primary' | 'secondary' | 'lavender' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  glow?: boolean;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<LoveButtonProps['variant']>, string> = {
  primary:
    'bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 text-white shadow-lg shadow-rose-300/60 hover:shadow-rose-400/75 border border-rose-300/40',
  secondary:
    'bg-white/85 text-rose-700 border border-rose-200 shadow-md shadow-rose-100/80 hover:bg-rose-50',
  lavender:
    'bg-gradient-to-r from-fuchsia-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-300/50 border border-purple-200/40',
  ghost:
    'bg-transparent text-rose-700 hover:bg-rose-100/70 border border-transparent',
  danger:
    'bg-rose-100 text-rose-700 border border-rose-300 hover:bg-rose-200/80 shadow-sm',
};

const SIZE_CLASSES: Record<NonNullable<LoveButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-sm rounded-xl gap-1.5',
  md: 'px-5 py-3 text-sm sm:text-base rounded-2xl gap-2',
  lg: 'px-7 py-3.5 text-base sm:text-lg rounded-2xl gap-2.5',
};

export const LoveButton: React.FC<LoveButtonProps> = ({
  variant = 'primary',
  size = 'md',
  glow = true,
  className = '',
  disabled,
  children,
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      whileHover={
        disabled || prefersReducedMotion
          ? undefined
          : {
              scale: 1.04,
              y: -2,
            }
      }
      whileTap={
        disabled || prefersReducedMotion
          ? undefined
          : {
              scale: 0.96,
              y: 0,
            }
      }
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      disabled={disabled}
      className={`relative inline-flex items-center justify-center font-semibold tracking-wide cursor-pointer transition-shadow select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${
        glow && variant === 'primary' ? 'hover:shadow-xl' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
};
