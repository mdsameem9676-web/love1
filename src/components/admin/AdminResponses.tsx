import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Download,
  MessageSquareHeart,
  Search,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminResponseSession,
  fetchAdminResponses,
} from '../../services/adminService';
import type { GameSessionWithResponses } from '../../types/universe';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { LoveModal } from '../ui/LoveModal';

function csvEscape(val: string | number | null | undefined): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export const AdminResponses: React.FC = () => {
  const [sessions, setSessions] = useState<GameSessionWithResponses[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchBoy, setSearchBoy] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [selectedSession, setSelectedSession] =
    useState<GameSessionWithResponses | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminResponses();
      setSessions(res.sessions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load her responses.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      if (filterDate && !s.startedAt.slice(0, 10).includes(filterDate)) {
        return false;
      }
      if (searchBoy.trim()) {
        const q = searchBoy.trim().toLowerCase();
        const matchesBoy = s.responses.some((r) =>
          r.boyName.toLowerCase().includes(q)
        );
        if (!matchesBoy) return false;
      }
      return true;
    });
  }, [sessions, searchBoy, filterDate]);

  const handleExportCsv = () => {
    const header = [
      'Session ID',
      'Session Started',
      'Completed',
      'Boy Name',
      'Question',
      'Selected Option',
      'Selected Answer',
      'Reaction Displayed',
      'Submitted At',
      'Final Secret Answer',
    ];
    const rows: string[] = [header.join(',')];

    for (const s of filteredSessions) {
      if (s.responses.length === 0) {
        rows.push(
          [
            s.id,
            s.startedAt,
            s.isCompleted ? 'Yes' : 'No',
            '',
            '',
            '',
            '',
            '',
            '',
            s.finalSecretOptionText ?? '',
          ]
            .map(csvEscape)
            .join(',')
        );
        continue;
      }
      for (const r of s.responses) {
        rows.push(
          [
            s.id,
            s.startedAt,
            s.isCompleted ? 'Yes' : 'No',
            r.boyName,
            r.questionText,
            r.selectedLabel,
            r.selectedText,
            r.reactionDisplayed,
            r.submittedAt,
            s.finalSecretOptionText ?? '',
          ]
            .map(csvEscape)
            .join(',')
        );
      }
    }

    const blob = new Blob([rows.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `her-love-game-responses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteSession = async (sessionId: string) => {
    try {
      await deleteAdminResponseSession(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (selectedSession?.id === sessionId) setSelectedSession(null);
      setConfirmDeleteId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete session.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950">
            Her Responses
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            Voluntary answers she shared during consented Jealous Boyfriend Zone sessions.
          </p>
        </div>

        <LoveButton
          variant="secondary"
          disabled={filteredSessions.length === 0}
          onClick={handleExportCsv}
        >
          <Download className="w-4 h-4" />
          Export CSV
        </LoveButton>
      </div>

      {/* Filters */}
      <GlassCard className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchBoy}
            onChange={(e) => setSearchBoy(e.target.value)}
            placeholder="Search by boy's name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-rose-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
        </div>
        <div className="relative sm:w-52">
          <Calendar className="w-4 h-4 text-rose-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            aria-label="Filter by date"
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-rose-200 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
        </div>
        {(searchBoy || filterDate) && (
          <LoveButton
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchBoy('');
              setFilterDate('');
            }}
          >
            Clear
          </LoveButton>
        )}
      </GlassCard>

      {error && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <GlassCard className="p-10 text-center text-rose-700 font-semibold">
          Loading consented responses...
        </GlassCard>
      ) : filteredSessions.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-2">
          <MessageSquareHeart className="w-10 h-10 text-rose-300 mx-auto" />
          <h3 className="font-display text-2xl font-bold text-rose-900">
            No saved game sessions yet
          </h3>
          <p className="text-sm text-rose-700/80">
            Once Princess agrees to play and submits her answers, each game session appears here.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session) => {
            const isConfirming = confirmDeleteId === session.id;
            return (
              <GlassCard
                key={session.id}
                hoverLift
                onClick={() => setSelectedSession(session)}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                      Session {session.id.slice(0, 8)}
                    </span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        session.isCompleted
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {session.isCompleted ? 'Completed' : 'In Progress'}
                    </span>
                    <span className="text-xs font-semibold text-rose-500">
                      {new Date(session.startedAt).toLocaleString()}
                    </span>
                  </div>

                  <p className="font-display text-lg font-bold text-rose-900">
                    {session.responses.length} answered{' '}
                    {session.responses.length === 1 ? 'question' : 'questions'}
                    {session.finalSecretOptionText
                      ? ` · Final Answer: "${session.finalSecretOptionText}"`
                      : ''}
                  </p>
                </div>

                <div
                  className="flex items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <LoveButton
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedSession(session)}
                  >
                    Open Session
                  </LoveButton>
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSession(session.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(session.id)}
                      aria-label={`Delete session ${session.id}`}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Session Detail Modal */}
      <LoveModal
        isOpen={Boolean(selectedSession)}
        onClose={() => setSelectedSession(null)}
        title={
          selectedSession
            ? `Session ${selectedSession.id.slice(0, 8)} History`
            : ''
        }
        maxWidthClass="max-w-3xl"
      >
        {selectedSession && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-3 text-xs font-bold text-rose-600 bg-rose-50 p-3.5 rounded-2xl border border-rose-100">
              <span>Session ID: {selectedSession.id}</span>
              <span>•</span>
              <span>
                Started: {new Date(selectedSession.startedAt).toLocaleString()}
              </span>
              <span>•</span>
              <span>Final Jealousy: {selectedSession.finalJealousyLevel}%</span>
            </div>

            {selectedSession.responses.length === 0 ? (
              <p className="text-sm text-rose-700">
                No individual question answers recorded in this session.
              </p>
            ) : (
              <div className="space-y-4">
                {selectedSession.responses.map((resp, idx) => (
                  <div
                    key={resp.id}
                    className="rounded-2xl bg-white border border-rose-200 p-4 space-y-3 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={resp.boyImageUrl}
                        alt={resp.boyName}
                        className="w-14 h-14 rounded-xl object-cover bg-rose-50 shrink-0"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-lg font-bold text-rose-900">
                            #{idx + 1} · {resp.boyName}
                          </span>
                          <span className="text-[11px] font-semibold text-rose-500">
                            {new Date(resp.submittedAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-rose-700">
                          {resp.questionText}
                        </p>
                      </div>
                    </div>

                    {resp.availableOptions.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-1.5 text-xs">
                        {resp.availableOptions.map((o) => {
                          const isChosen =
                            o.label === resp.selectedLabel ||
                            o.text === resp.selectedText;
                          return (
                            <div
                              key={o.label + o.text}
                              className={`px-3 py-1.5 rounded-lg border ${
                                isChosen
                                  ? 'bg-rose-500 text-white border-rose-500 font-bold'
                                  : 'bg-rose-50/50 text-rose-800 border-rose-100'
                              }`}
                            >
                              {o.label}. {o.text}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="text-xs sm:text-sm bg-purple-50 border border-purple-100 rounded-xl p-3 space-y-1">
                      <p className="font-bold text-purple-900">
                        Her Selected Answer: {resp.selectedLabel}.{' '}
                        {resp.selectedText}
                      </p>
                      <p className="text-purple-700 italic">
                        Reaction shown: &ldquo;{resp.reactionDisplayed}&rdquo;
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedSession.finalSecretOptionText && (
              <div className="rounded-2xl bg-gradient-to-r from-rose-100 to-purple-100 border border-rose-200 p-4 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                  Final Secret Question Answer
                </p>
                <p className="font-display text-lg font-bold text-rose-950">
                  {selectedSession.finalSecretOptionLabel}.{' '}
                  {selectedSession.finalSecretOptionText}
                </p>
                {selectedSession.finalSecretReaction && (
                  <p className="text-xs sm:text-sm text-rose-700 italic">
                    &ldquo;{selectedSession.finalSecretReaction}&rdquo;
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </LoveModal>
    </div>
  );
};
