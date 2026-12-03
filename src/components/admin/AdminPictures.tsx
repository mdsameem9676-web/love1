import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  HelpCircle,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteAdminBoy,
  fetchAdminBoys,
  reorderAdminBoys,
  saveAdminBoy,
  uploadAdminBoyPhoto,
} from '../../services/adminService';
import {
  ACCEPTED_BOY_PHOTO_EXT,
  validateBoyPhotograph,
} from '../../services/jealousyService';
import type { GameBoyItem } from '../../types/universe';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { LoveModal } from '../ui/LoveModal';

interface AdminPicturesProps {
  onAskQuestionForBoy?: (boyId: string) => void;
}

export const AdminPictures: React.FC<AdminPicturesProps> = ({
  onAskQuestionForBoy,
}) => {
  const [boys, setBoys] = useState<GameBoyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GameBoyItem | null>(null);

  const [name, setName] = useState('');
  const [caption, setCaption] = useState('');
  const [description, setDescription] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminBoys();
      setBoys(res.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load boy pictures.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setCaption('');
    setDescription('');
    setPreviewUrl('');
    setPendingFile(null);
    setFormError(null);
    setProgress(null);
    setModalOpen(true);
  };

  const openEdit = (boy: GameBoyItem) => {
    setEditing(boy);
    setName(boy.name);
    setCaption(boy.caption ?? '');
    setDescription(boy.description);
    setPreviewUrl(boy.imageUrl);
    setPendingFile(null);
    setFormError(null);
    setProgress(null);
    setModalOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateBoyPhotograph(file);
    if (!check.ok) {
      setFormError(check.error);
      e.target.value = '';
      return;
    }
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    e.target.value = '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError("Please enter the boy's name or nickname.");
      return;
    }
    if (!previewUrl && !pendingFile) {
      setFormError('Please upload a picture first.');
      return;
    }

    setSaving(true);
    setProgress(pendingFile ? 0 : null);
    try {
      let imageUrl = editing?.imageUrl ?? previewUrl;
      let blobPathname = editing?.blobPathname;

      if (pendingFile) {
        const up = await uploadAdminBoyPhoto(pendingFile, (p) =>
          setProgress(p)
        );
        imageUrl = up.imageUrl;
        blobPathname = up.blobPathname;
      }

      const saved = await saveAdminBoy({
        id: editing?.id,
        sortOrder: editing ? editing.sortOrder : boys.length,
        name: name.trim(),
        caption: caption.trim() || undefined,
        description: description.trim(),
        imageUrl,
        blobPathname,
      });

      setBoys((prev) =>
        editing
          ? prev.map((b) => (b.id === saved.id ? saved : b))
          : [...prev, saved]
      );
      setModalOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save boy picture.'
      );
    } finally {
      setSaving(false);
      setProgress(null);
    }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= boys.length) return;
    const updated = [...boys];
    const [item] = updated.splice(index, 1);
    updated.splice(target, 0, item);
    const reindexed = updated.map((b, i) => ({ ...b, sortOrder: i }));
    setBoys(reindexed);
    try {
      await reorderAdminBoys(reindexed.map((b) => b.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save card order.'
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminBoy(id);
      setBoys((prev) => prev.filter((b) => b.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete picture.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-950">
            Manage Pictures
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            Upload boy pictures to Vercel Blob and manage names, captions &amp; order in Supabase.
          </p>
        </div>

        <LoveButton onClick={openAdd}>
          <Plus className="w-4 h-4" />
          + Add Boy Picture
        </LoveButton>
      </div>

      {error && (
        <p className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <GlassCard className="p-10 text-center text-rose-700 font-semibold">
          Loading uploaded pictures...
        </GlassCard>
      ) : boys.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-4">
          <h3 className="font-display text-2xl font-bold text-rose-900">
            No boy pictures uploaded yet
          </h3>
          <p className="text-sm text-rose-700/80">
            Click &ldquo;+ Add Boy Picture&rdquo; to upload your first picture, then attach questions to it in Manage Questions.
          </p>
          <LoveButton onClick={openAdd}>
            <Plus className="w-4 h-4" />
            + Add Boy Picture
          </LoveButton>
        </GlassCard>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {boys.map((boy, idx) => {
            const confirming = confirmDeleteId === boy.id;
            return (
              <GlassCard
                key={boy.id}
                className="p-4 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="overflow-hidden rounded-2xl bg-rose-50 aspect-[4/3]">
                    <img
                      src={boy.imageUrl}
                      alt={boy.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-3 space-y-1">
                    <h3 className="font-display text-xl font-bold text-rose-900">
                      {boy.name}
                    </h3>
                    {boy.caption && (
                      <p className="text-xs font-semibold text-rose-500">
                        {boy.caption}
                      </p>
                    )}
                    {boy.description && (
                      <p className="text-sm text-rose-800/85 line-clamp-2">
                        {boy.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-rose-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleMove(idx, -1)}
                        aria-label={`Move ${boy.name} up`}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {idx < boys.length - 1 && (
                      <button
                        type="button"
                        onClick={() => void handleMove(idx, 1)}
                        aria-label={`Move ${boy.name} down`}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {confirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => void handleDelete(boy.id)}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        {onAskQuestionForBoy && (
                          <button
                            type="button"
                            onClick={() => onAskQuestionForBoy(boy.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 text-xs font-bold cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                            + Question
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(boy)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(boy.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <LoveModal
        isOpen={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add New Boy Picture'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3 items-center">
            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/75 p-4 text-center cursor-pointer hover:bg-rose-100/70 min-h-[140px]">
              <input
                type="file"
                accept={ACCEPTED_BOY_PHOTO_EXT}
                onChange={handleFileChange}
                className="hidden"
              />
              <ImageIcon className="w-6 h-6 text-rose-600" />
              <span className="text-sm font-bold text-rose-900">
                {previewUrl ? 'Replace Picture' : 'Upload Picture'}
              </span>
              <span className="text-[11px] text-rose-600">
                JPG, JPEG, PNG, WEBP (max 10 MB)
              </span>
            </label>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-2 flex items-center justify-center min-h-[140px]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Boy preview"
                  className="max-h-36 w-full object-contain rounded-xl"
                />
              ) : (
                <span className="text-xs font-semibold text-rose-400">
                  Preview appears here
                </span>
              )}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Boy&apos;s Name or Nickname
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul, Arjun, Mystery Boy"
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Funny Caption (optional)
            </span>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Pretends not to notice cameras"
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Short Description (optional)
            </span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A funny short intro..."
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>

          {saving && progress !== null && (
            <div className="space-y-1.5 rounded-2xl bg-rose-50 border border-rose-200 p-3">
              <div className="flex items-center justify-between text-xs font-bold text-rose-700">
                <span>Uploading picture to Vercel Blob...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-rose-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {formError && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <LoveButton
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </LoveButton>
            <LoveButton type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Picture'}
            </LoveButton>
          </div>
        </form>
      </LoveModal>
    </div>
  );
};
