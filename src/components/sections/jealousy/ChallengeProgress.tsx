import React from 'react';
import { Lock, Sparkles, Unlock } from 'lucide-react';
import { AnimatedProgressBar } from '../../ui/AnimatedProgressBar';
import { GlassCard } from '../../ui/GlassCard';
import { LoveButton } from '../../ui/LoveButton';

interface ChallengeProgressProps {
  total: number;
  completed: number;
  requiredTotal: number;
  requiredCompleted: number;
  onUnlockFinal: () => void;
}

export const ChallengeProgress: React.FC<ChallengeProgressProps> = ({
  total,
  completed,
  requiredTotal,
  requiredCompleted,
  onUnlockFinal,
}) => {
  const remaining = Math.max(0, total - completed);
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allRequiredComplete =
    requiredTotal > 0 ? requiredCompleted >= requiredTotal : total > 0 && completed >= total;

  return (
    <GlassCard className="p-5 sm:p-6 bg-gradient-to-r from-white/90 via-rose-50/85 to-purple-50/85">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-lg sm:text-xl font-bold text-rose-900">
              {completed} out of {total} {total === 1 ? 'boy' : 'boys'} investigated!
            </span>
            <span className="text-xs sm:text-sm font-bold text-rose-600">
              {percent}% complete &middot; {remaining} remaining
            </span>
          </div>
          <AnimatedProgressBar percent={percent} heightClassName="h-3.5" />
        </div>

        <div className="shrink-0">
          {allRequiredComplete ? (
            <LoveButton onClick={onUnlockFinal} size="md">
              <Unlock className="w-4 h-4" />
              Open Secret Final Question
            </LoveButton>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-100/80 text-rose-700 text-xs sm:text-sm font-bold border border-rose-200">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                Finish all required challenges ({requiredCompleted}/{requiredTotal}) to unlock the final question
              </span>
              <Sparkles className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
