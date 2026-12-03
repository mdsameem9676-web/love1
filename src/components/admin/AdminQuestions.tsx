import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminQuestion,
  fetchAdminBoys,
  fetchAdminQuestions,
  reorderAdminQuestions,
  saveAdminQuestion,
} from '../../services/adminService';
import type {
  GameBoyItem,
  GameOptionItem,
  GameQuestionItem,
  JealousyMood,
} from '../../types/universe';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { LoveModal } from '../ui/LoveModal';

const DEFAULT_Q_OPTIONS: Omit<GameOptionItem, 'id'>[] = [
  {
    optionLabel: 'A',
    optionText: 'This guy.',
    reactionText: 'EXCUSE ME?! I NEED A MOMENT TO RECOVER FROM THIS BETRAYAL! 😂',
    expression: 'betrayed',
    jealousyDelta: 26,
    sortOrder: 0,
  },
  {
    optionLabel: 'B',
    optionText: 'My boyfriend.',
    reactionText:
      "CORRECT ANSWER! Your boyfriend's happiness has increased by 1000%! ❤️",
    expression: 'happy',
    jealousyDelta: -25,
    sortOrder: 1,
  },
  {
    optionLabel: 'C',
    optionText: 'Both are cute.',
    reactionText: 'BOTH?! PRINCESS, I THOUGHT THIS WAS A COMPETITION! 😂',
    expression: 'confused',
    jealousyDelta: 12,
    sortOrder: 2,
  },
  {
    optionLabel: 'D',
    optionText: 'I refuse to answer!',
    reactionText: 'NICE ESCAPE STRATEGY. I AM WATCHING YOU, PRINCESS! 😂',
    expression: 'suspicious',
    jealousyDelta: 15,
    sortOrder: 3,
  },
];

const EXPRESSIONS: { value: JealousyMood; label: string }[] = [
  { value: 'happy', label: 'Happy & Loved' },
  { value: 'betrayed', label: 'Dramatic Shock' },
  { value: 'confused', label: 'Confused / Pouting' },
  { value: 'suspicious', label: 'Suspicious Detective' },
];

interface AdminQuestionsProps {
  preselectedBoyId?: string | null;
  onClearPreselectedBoy?: () => void;
}

export const AdminQuestions: React.FC<AdminQuestionsProps> = ({
  preselectedBoyId,
  onClearPreselectedBoy,
}) => {
  const [questions, setQuestions] = useState<GameQuestionItem[]>([]);
  const [boys, setBoys] = useState<GameBoyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editing, setEditing] = useState<GameQuestionItem | null>(null);

  const [questionText, setQuestionText] = useState('');
  const [boyId, setBoyId] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [isRequired, setIsRequired] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);
  const [options, setOptions] = useState<Omit<GameOptionItem, 'id'>[]>(
    DEFAULT_Q_OPTIONS.map((o) => ({ ...o }))
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [qRes, bRes] = await Promise.all([
        fetchAdminQuestions(),
        fetchAdminBoys(),
      ]);
      setQuestions(qRes.items);
      setBoys(bRes.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load questions.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (!loading && preselectedBoyId) {
      setEditing(null);
      setQuestionText('');
      setBoyId(preselectedBoyId);
      setIsEnabled(true);
      setIsRequired(true);
      setSortOrder(questions.length);
      setOptions(DEFAULT_Q_OPTIONS.map((o) => ({ ...o })));
      setFormError(null);
      setModalOpen(true);
      onClearPreselectedBoy?.();
    }
  }, [loading, preselectedBoyId, questions.length, onClearPreselectedBoy]);

  const openCreate = () => {
    setEditing(null);
    setQuestionText('');
    setBoyId(boys[0]?.id ?? '');
    setIsEnabled(true);
    setIsRequired(true);
    setSortOrder(questions.length);
    setOptions(DEFAULT_Q_OPTIONS.map((o) => ({ ...o })));
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (q: GameQuestionItem) => {
    setEditing(q);
    setQuestionText(q.questionText);
    setBoyId(q.boyId || boys[0]?.id || '');
    setIsEnabled(q.isEnabled);
    setIsRequired(q.isRequired);
    setSortOrder(q.sortOrder);
    setOptions(
      q.options.length === 4
        ? q.options.map((o) => ({
            optionLabel: o.optionLabel,
            optionText: o.optionText,
            reactionText: o.reactionText,
            expression: o.expression,
            jealousyDelta: o.jealousyDelta,
            sortOrder: o.sortOrder,
          }))
        : DEFAULT_Q_OPTIONS.map((o) => ({ ...o }))
    );
    setFormError(null);
    setModalOpen(true);
  };

  const handleDuplicate = async (q: GameQuestionItem) => {
    try {
      const saved = await saveAdminQuestion({
        boyId: q.boyId,
        sortOrder: questions.length,
        questionText: `${q.questionText} (Copy)`,
        isEnabled: q.isEnabled,
        isRequired: q.isRequired,
        options: q.options.map((o) => ({
          optionLabel: o.optionLabel,
          optionText: o.optionText,
          reactionText: o.reactionText,
          expression: o.expression,
          jealousyDelta: o.jealousyDelta,
          sortOrder: o.sortOrder,
        })),
      });
      setQuestions((prev) => [...prev, saved]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to duplicate question.'
      );
    }
  };

  const handleToggleEnabled = async (q: GameQuestionItem) => {
    try {
      const saved = await saveAdminQuestion({
        id: q.id,
        boyId: q.boyId,
        sortOrder: q.sortOrder,
        questionText: q.questionText,
        isEnabled: !q.isEnabled,
        isRequired: q.isRequired,
        options: q.options,
      });
      setQuestions((prev) => prev.map((item) => (item.id === q.id ? saved : item)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update toggle.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!questionText.trim()) {
      setFormError('Please enter question text.');
      return;
    }
    if (!boyId) {
      setFormError('Please upload/select a boy picture first in Manage Pictures.');
      return;
    }
    if (options.some((o) => !o.optionText.trim() || !o.reactionText.trim())) {
      setFormError('Please fill in all four options A–D and their reactions.');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveAdminQuestion({
        id: editing?.id,
        boyId,
        sortOrder,
        questionText: questionText.trim(),
        isEnabled,
        isRequired,
        options,
      });
      setQuestions((prev) => {
        const next = editing
          ? prev.map((q) => (q.id === saved.id ? saved : q))
          : [...prev, saved];
        return [...next].sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save question.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= questions.length) return;
    const updated = [...questions];
    const [item] = updated.splice(index, 1);
    updated.splice(target, 0, item);
    const reindexed = updated.map((q, i) => ({ ...q, sortOrder: i }));
    setQuestions(reindexed);
    try {
      await reorderAdminQuestions(reindexed.map((q) => q.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reorder.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminQuestion(id);
      setQuestions((prev) => prev.filter((q) => q.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete question.');
    }
  };

  const selectedBoyForPreview = boys.find((b) => b.id === boyId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950">
            Manage Questions
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            Create, reorder, duplicate, and customize teasing questions, options A–D, and boyfriend reactions.
          </p>
        </div>

        <LoveButton onClick={openCreate}>
          <Plus className="w-4 h-4" />
          + Create New Question
        </LoveButton>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <GlassCard className="p-10 text-center text-rose-700 font-semibold">
          Loading questions...
        </GlassCard>
      ) : questions.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-4">
          <h3 className="font-display text-2xl font-bold text-rose-900">
            No custom questions created yet
          </h3>
          <p className="text-sm text-rose-700/80">
            Upload a boy picture in Manage Pictures first, then click &ldquo;+ Create New Question&rdquo;.
          </p>
          <LoveButton onClick={openCreate}>
            <Plus className="w-4 h-4" />
            + Create New Question
          </LoveButton>
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) => {
            const confirming = confirmDeleteId === q.id;
            return (
              <GlassCard
                key={q.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  {q.boyImageUrl && (
                    <img
                      src={q.boyImageUrl}
                      alt={q.boyName ?? 'Boy'}
                      className="w-16 h-16 rounded-2xl object-cover bg-rose-50 shrink-0"
                    />
                  )}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700">
                        #{idx + 1} · {q.boyName ?? 'Unassigned'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleToggleEnabled(q)}
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full cursor-pointer ${
                          q.isEnabled
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {q.isEnabled ? 'Enabled' : 'Disabled'}
                      </button>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          q.isRequired
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {q.isRequired ? 'Required' : 'Optional'}
                      </span>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-rose-900">
                      {q.questionText}
                    </h3>
                    <p className="text-xs text-rose-700/80">
                      Options:{' '}
                      {q.options
                        .map((o) => `${o.optionLabel}) ${o.optionText}`)
                        .join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMove(idx, -1)}
                      aria-label="Move question up"
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  )}
                  {idx < questions.length - 1 && (
                    <button
                      type="button"
                      onClick={() => void handleMove(idx, 1)}
                      aria-label="Move question down"
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDuplicate(q)}
                    aria-label="Duplicate question"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(q)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>

                  {confirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleDelete(q.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(q.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Create / Edit Question Modal */}
      <LoveModal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Edit Question' : 'Create New Question'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-rose-700">
                Select Boy / Picture
              </span>
              <select
                value={boyId}
                onChange={(e) => setBoyId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                {boys.length === 0 ? (
                  <option value="">No uploaded boys yet</option>
                ) : (
                  boys.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-bold text-rose-700">
                Question Order
              </span>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Question Text
            </span>
            <input
              type="text"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="e.g. Princess, who is this handsome gentleman?"
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>

          <div className="flex flex-wrap gap-6 py-1">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-rose-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="w-4 h-4 accent-rose-500"
              />
              Enable Question
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-bold text-rose-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="w-4 h-4 accent-purple-500"
              />
              Required for Final Secret Question
            </label>
          </div>

          <div className="space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 block">
              Answer Options (A–D) &amp; Custom Reactions
            </span>
            {options.map((opt, idx) => (
              <div
                key={opt.optionLabel}
                className="p-3 rounded-2xl bg-white border border-rose-100 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {opt.optionLabel}
                  </span>
                  <input
                    type="text"
                    value={opt.optionText}
                    onChange={(e) =>
                      setOptions((prev) =>
                        prev.map((o, i) =>
                          i === idx ? { ...o, optionText: e.target.value } : o
                        )
                      )
                    }
                    placeholder={`Answer option ${opt.optionLabel}`}
                    className="flex-1 rounded-xl border border-rose-200 px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
                <input
                  type="text"
                  value={opt.reactionText}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((o, i) =>
                        i === idx ? { ...o, reactionText: e.target.value } : o
                      )
                    )
                  }
                  placeholder={`Custom reaction for answer ${opt.optionLabel}`}
                  className="w-full rounded-xl border border-rose-100 bg-rose-50/50 px-3 py-1.5 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-rose-700">
                  <label className="flex items-center gap-2">
                    <span>Expression:</span>
                    <select
                      value={opt.expression}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((o, i) =>
                            i === idx
                              ? { ...o, expression: e.target.value as JealousyMood }
                              : o
                          )
                        )
                      }
                      className="flex-1 rounded-lg border border-rose-200 bg-white px-2 py-1"
                    >
                      {EXPRESSIONS.map((ex) => (
                        <option key={ex.value} value={ex.value}>
                          {ex.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <span>Jealousy +/-:</span>
                    <input
                      type="number"
                      min={-50}
                      max={50}
                      value={opt.jealousyDelta}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((o, i) =>
                            i === idx
                              ? { ...o, jealousyDelta: Number(e.target.value) || 0 }
                              : o
                          )
                        )
                      }
                      className="w-20 rounded-lg border border-rose-200 bg-white px-2 py-1"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {formError && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <LoveButton
              type="button"
              variant="secondary"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye className="w-4 h-4" />
              Preview Question
            </LoveButton>

            <div className="flex gap-2">
              <LoveButton
                type="button"
                variant="secondary"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </LoveButton>
              <LoveButton type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Question'}
              </LoveButton>
            </div>
          </div>
        </form>
      </LoveModal>

      {/* Preview Question Modal */}
      <LoveModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Question Preview"
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4 text-center">
          {selectedBoyForPreview && (
            <>
              <img
                src={selectedBoyForPreview.imageUrl}
                alt={selectedBoyForPreview.name}
                className="w-full h-52 object-cover rounded-2xl bg-rose-50"
              />
              <p className="font-display text-xl font-bold text-rose-900">
                {selectedBoyForPreview.name}
              </p>
            </>
          )}
          <h3 className="font-display text-2xl font-bold text-rose-950">
            {questionText || 'Your question text appears here'}
          </h3>
          <div className="space-y-2 text-left">
            {options.map((o) => (
              <div
                key={o.optionLabel}
                className="p-3 rounded-xl bg-white border border-rose-200 text-sm font-semibold text-rose-900"
              >
                {o.optionLabel}. {o.optionText}
              </div>
            ))}
          </div>
        </div>
      </LoveModal>
    </div>
  );
};
