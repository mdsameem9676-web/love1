import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface TypingTextProps {
  text: string;
  speedMs?: number;
  startDelayMs?: number;
  className?: string;
  showCursor?: boolean;
  onComplete?: () => void;
}

export const TypingText: React.FC<TypingTextProps> = ({
  text,
  speedMs = 32,
  startDelayMs = 0,
  className = '',
  showCursor = true,
  onComplete,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [displayedCount, setDisplayedCount] = useState(
    prefersReducedMotion ? text.length : 0
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayedCount(text.length);
      onComplete?.();
      return;
    }

    setDisplayedCount(0);
    let intervalId: ReturnType<typeof setInterval> | undefined;
    const timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        setDisplayedCount((prev) => {
          const next = prev + 1;
          if (next >= text.length) {
            if (intervalId) clearInterval(intervalId);
            onComplete?.();
            return text.length;
          }
          return next;
        });
      }, speedMs);
    }, startDelayMs);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [text, speedMs, startDelayMs, prefersReducedMotion, onComplete]);

  const isDone = displayedCount >= text.length;

  return (
    <span className={className}>
      {text.slice(0, displayedCount)}
      {showCursor && !isDone && (
        <span className="inline-block w-0.5 h-[1em] ml-0.5 align-middle bg-rose-500 animate-pulse" />
      )}
    </span>
  );
};
