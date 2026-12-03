import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquareHeart,
  PlayCircle,
  Settings,
} from 'lucide-react';
import { fetchAdminOverview } from '../../services/adminService';
import type { AdminOverviewStats } from '../../types/universe';
import { AnimatedCounter } from '../ui/AnimatedCounter';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';

export type AdminTabId =
  | 'home'
  | 'responses'
  | 'questions'
  | 'pictures'
  | 'settings';

interface AdminHomeProps {
  onNavigateTab: (tab: AdminTabId) => void;
}

export const AdminHome: React.FC<AdminHomeProps> = ({ onNavigateTab }) => {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [missing, setMissing] = useState<string[]>([]);
  const [stats, setStats] = useState<AdminOverviewStats>({
    totalSessions: 0,
    totalQuestionsAnswered: 0,
    totalPictureChallenges: 0,
    totalQuestions: 0,
    totalCompletedGames: 0,
    mostRecentSessionAt: null,
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetchAdminOverview();
        if (!active) return;
        setConfigured(res.configured);
        setMissing(res.missing);
        setStats(res.stats);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to fetch dashboard statistics.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const formatRecent = (iso: string | null) => {
    if (!iso) return 'No sessions yet';
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950">
          My Princess&apos;s Secret Dashboard ❤️
        </h1>
        <p className="mt-1.5 text-base text-rose-700/85 font-medium">
          Welcome back, Boss! Here you can manage your little love game.
        </p>
      </div>

      {!loading && !configured && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-sm text-amber-900 font-medium">
          <strong>Supabase &amp; Vercel Blob Setup Required:</strong> Configure{' '}
          <code className="font-bold">
            {missing.join(', ') ||
              'PUBLIC_BLOB_READ_WRITE_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY'}
          </code>{' '}
          and run{' '}
          <code className="font-bold">
            supabase/admin_dashboard_migration.sql
          </code>{' '}
          in your Supabase SQL Editor so pictures, questions, settings, and her responses persist across devices.
        </div>
      )}

      {error && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      {/* Statistic Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <GlassCard className="p-6 space-y-2" hoverLift>
          <div className="flex items-center justify-between text-rose-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Game Sessions
            </span>
            <PlayCircle className="w-5 h-5" />
          </div>
          <p className="font-display text-4xl font-bold text-rose-900">
            <AnimatedCounter target={stats.totalSessions} />
          </p>
        </GlassCard>

        <GlassCard className="p-6 space-y-2" hoverLift delay={0.04}>
          <div className="flex items-center justify-between text-purple-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Questions Answered
            </span>
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <p className="font-display text-4xl font-bold text-rose-900">
            <AnimatedCounter target={stats.totalQuestionsAnswered} />
          </p>
        </GlassCard>

        <GlassCard className="p-6 space-y-2" hoverLift delay={0.08}>
          <div className="flex items-center justify-between text-pink-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Picture Challenges
            </span>
            <Camera className="w-5 h-5" />
          </div>
          <p className="font-display text-4xl font-bold text-rose-900">
            <AnimatedCounter target={stats.totalPictureChallenges} />
          </p>
          <p className="text-xs font-semibold text-rose-500">
            {stats.totalQuestions} active/saved questions
          </p>
        </GlassCard>

        <GlassCard className="p-6 space-y-2" hoverLift delay={0.12}>
          <div className="flex items-center justify-between text-emerald-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Completed Games
            </span>
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="font-display text-4xl font-bold text-rose-900">
            <AnimatedCounter target={stats.totalCompletedGames} />
          </p>
        </GlassCard>

        <GlassCard className="p-6 space-y-2 sm:col-span-2" hoverLift delay={0.16}>
          <div className="flex items-center justify-between text-rose-500">
            <span className="text-xs font-bold uppercase tracking-wider">
              Most Recent Game Session
            </span>
            <Clock className="w-5 h-5" />
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold text-rose-900">
            {loading ? 'Loading...' : formatRecent(stats.mostRecentSessionAt)}
          </p>
        </GlassCard>
      </div>

      {/* Quick Actions */}
      <GlassCard className="p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-rose-900">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <LoveButton onClick={() => onNavigateTab('pictures')}>
            <Camera className="w-4 h-4" />
            Manage Boy Pictures
          </LoveButton>
          <LoveButton
            variant="lavender"
            onClick={() => onNavigateTab('questions')}
          >
            <HelpCircle className="w-4 h-4" />
            Create &amp; Manage Questions
          </LoveButton>
          <LoveButton
            variant="secondary"
            onClick={() => onNavigateTab('responses')}
          >
            <MessageSquareHeart className="w-4 h-4" />
            View Her Responses
          </LoveButton>
          <LoveButton
            variant="secondary"
            onClick={() => onNavigateTab('settings')}
          >
            <Settings className="w-4 h-4" />
            Edit Secret Final Question &amp; Settings
          </LoveButton>
        </div>
      </GlassCard>
    </div>
  );
};
