import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  Camera,
  Clock,
  Film,
  Grid3X3,
  Image as ImageIcon,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import {
  ACCEPTED_PHOTO_EXT,
  ACCEPTED_VIDEO_EXT,
  validateSelectedMedia,
} from '../../services/memoryService';
import type {
  MemoryCategory,
  MemoryItem,
  MemoryMediaType,
} from '../../types/universe';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { LoveModal } from '../ui/LoveModal';

const CATEGORIES: MemoryCategory[] = [
  'Our First Conversation',
  'Our First Meeting',
  'Favourite Pictures',
  'Funniest Moments',
  'Special Days',
  'Unforgettable Memories',
];

const STICKERS = ['💖', '📸', '🌸', '✨', '💌', '🎀', '🦋', '🌙'];

export const MemoryLane: React.FC = () => {
  const {
    memories,
    memoriesLoading,
    memoriesLoadError,
    cloudConfigured,
    missingCloudVars,
    saveMemoryWithOptionalUpload,
    deleteMemoryItem,
  } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState<'All' | MemoryCategory>(
    'All'
  );
  const [viewMode, setViewMode] = useState<'scrapbook' | 'timeline'>('scrapbook');
  const [viewerMemory, setViewerMemory] = useState<MemoryItem | null>(null);

  // Add / Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<MemoryCategory>('Favourite Pictures');
  const [description, setDescription] = useState('');
  const [sticker, setSticker] = useState('💖');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewType, setPreviewType] = useState<MemoryMediaType>('image');
  const [pendingFile, setPendingFile] = useState<{
    file: File;
    mediaType: MemoryMediaType;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Lock background page scroll and close full-screen viewer with Escape
  useEffect(() => {
    if (!viewerMemory) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerMemory(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerMemory]);

  const sortedAndFiltered = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? memories
        : memories.filter((m) => m.category === selectedCategory);

    if (viewMode === 'timeline') {
      return [...base].sort((a, b) => b.date.localeCompare(a.date));
    }
    return base;
  }, [memories, selectedCategory, viewMode]);

  const openAddModal = () => {
    setEditingMemory(null);
    setTitle('');
    setDate(new Date().toISOString().slice(0, 10));
    setCategory('Favourite Pictures');
    setDescription('');
    setSticker('💖');
    setPreviewUrl('');
    setPreviewType('image');
    setPendingFile(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (memory: MemoryItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setEditingMemory(memory);
    setTitle(memory.title);
    setDate(memory.date);
    setCategory(memory.category);
    setDescription(memory.description);
    setSticker(memory.sticker || '💖');
    setPreviewUrl(memory.mediaUrl);
    setPreviewType(memory.mediaType);
    setPendingFile(null);
    setFormError(null);
    setFormOpen(true);
  };

  const closeFormModal = () => {
    if (saving) return;
    setFormOpen(false);
    setFormError(null);
  };

  const handleMediaPick = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: MemoryMediaType
  ) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateSelectedMedia(file, kind);
    if (!validation.ok) {
      setFormError(validation.error);
      e.target.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setPreviewType(validation.mediaType);
    setPendingFile({ file, mediaType: validation.mediaType });
    e.target.value = '';
  };

  const handleSaveMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter a memory title.');
      return;
    }
    if (!date.trim()) {
      setFormError('Please choose a memory date.');
      return;
    }
    if (!description.trim()) {
      setFormError('Please write a short description for this memory.');
      return;
    }
    if (!previewUrl && !pendingFile) {
      setFormError('Please upload a photo or a video before saving.');
      return;
    }

    setSaving(true);
    setUploadProgress(pendingFile ? 0 : null);
    try {
      await saveMemoryWithOptionalUpload(
        {
          id: editingMemory ? editingMemory.id : `mem-${Date.now()}`,
          category,
          title: title.trim(),
          date: date.trim(),
          description: description.trim(),
          sticker,
          rotation: editingMemory
            ? editingMemory.rotation
            : Number((Math.random() * 4 - 2).toFixed(2)),
          isDefault: editingMemory?.isDefault ?? false,
          mediaType: editingMemory?.mediaType ?? previewType,
          mediaUrl: editingMemory?.mediaUrl ?? previewUrl,
          blobPathname: pendingFile ? undefined : editingMemory?.blobPathname,
          createdAt: editingMemory?.createdAt,
        },
        pendingFile,
        Boolean(editingMemory),
        (pct) => setUploadProgress(pct)
      );
      setFormOpen(false);
      setUploadProgress(null);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save this memory.'
      );
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  const handleDelete = async (memory: MemoryItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActionError(null);
    try {
      await deleteMemoryItem(memory);
      setConfirmDeleteId(null);
      if (viewerMemory?.id === memory.id) {
        setViewerMemory(null);
      }
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to delete this memory from cloud storage.'
      );
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold mb-2">
            <Camera className="w-3.5 h-3.5" />
            Personal Scrapbook Gallery
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
            {GIRLFRIEND_PERSONALIZATION.memories.heading}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-rose-700/85">
            {GIRLFRIEND_PERSONALIZATION.memories.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-2xl bg-white/85 p-1 border border-rose-200 shadow-sm">
            <button
              type="button"
              onClick={() => setViewMode('scrapbook')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'scrapbook'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-rose-700 hover:bg-rose-50'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              Scrapbook
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'timeline'
                  ? 'bg-rose-500 text-white shadow'
                  : 'text-rose-700 hover:bg-rose-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Timeline
            </button>
          </div>

          <LoveButton onClick={openAddModal} size="md">
            <Plus className="w-4 h-4" />
            + Add Memory
          </LoveButton>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('All')}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md'
              : 'bg-white/80 text-rose-700 border border-rose-200 hover:bg-rose-50'
          }`}
        >
          All Memories ({memories.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md'
                : 'bg-white/80 text-rose-700 border border-rose-200 hover:bg-rose-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Cloud storage status & error messages */}
      {!memoriesLoading &&
        !cloudConfigured &&
        (!memoriesLoadError || missingCloudVars.length > 0) && (
        <div className="rounded-2xl bg-amber-50/95 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-900 font-medium">
          <strong>Permanent Cloud Storage Setup Needed:</strong> To upload, edit, and share photos/videos across devices, configure{' '}
          <code className="font-bold">
            {missingCloudVars.length > 0
              ? missingCloudVars.join(', ')
              : 'PUBLIC_BLOB_READ_WRITE_TOKEN, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY'}
          </code>{' '}
          in your server environment variables and run{' '}
          <code className="font-bold">supabase/schema.sql</code>.
        </div>
      )}

      {(memoriesLoadError || actionError) && (
        <p
          role="alert"
          className="text-xs sm:text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3"
        >
          {actionError || memoriesLoadError}
        </p>
      )}

      {/* Gallery */}
      {memoriesLoading ? (
        <GlassCard className="p-10 text-center text-rose-700 font-semibold">
          Loading our scrapbook memories...
        </GlassCard>
      ) : sortedAndFiltered.length === 0 ? (
        <GlassCard className="p-10 text-center space-y-4">
          <p className="font-display text-2xl font-bold text-rose-900">
            No memories in this category yet
          </p>
          <p className="text-sm text-rose-700/85">
            Click &ldquo;+ Add Memory&rdquo; to upload your first photo or video here.
          </p>
          <LoveButton onClick={openAddModal}>
            <Plus className="w-4 h-4" />
            + Add Memory
          </LoveButton>
        </GlassCard>
      ) : (
        <AnimatePresence mode="wait">
          {viewMode === 'scrapbook' ? (
            <motion.div
              key={`scrapbook-${selectedCategory}`}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2"
            >
              {sortedAndFiltered.map((memory, idx) => {
                const isFeaturedCard =
                  sortedAndFiltered.length >= 4 && idx % 5 === 0;
                const isConfirmingDelete = confirmDeleteId === memory.id;

                return (
                  <motion.article
                    key={memory.id}
                    layout
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 20, scale: 0.97 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={
                      prefersReducedMotion
                        ? undefined
                        : { y: -6, scale: 1.015 }
                    }
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                    onClick={() => setViewerMemory(memory)}
                    className={`relative group cursor-pointer rounded-2xl bg-[#fffdf9] p-4 pb-5 shadow-[0_18px_40px_-16px_rgba(136,19,55,0.22)] border border-rose-100/90 flex flex-col justify-between ${
                      isFeaturedCard ? 'sm:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    {/* Washi-tape & Sticker */}
                    <span
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 rounded-sm bg-rose-200/75 -rotate-1 pointer-events-none"
                    />
                    <span className="absolute -top-2.5 -right-2 z-10 text-2xl drop-shadow select-none">
                      {memory.sticker}
                    </span>

                    <div>
                      {/* Media Preview */}
                      <div
                        className={`relative overflow-hidden rounded-2xl bg-rose-50 ${
                          isFeaturedCard ? 'aspect-[16/9]' : 'aspect-[4/3]'
                        }`}
                      >
                        {memory.mediaType === 'video' ? (
                          <>
                            <video
                              src={memory.mediaUrl}
                              muted
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-rose-950/20 group-hover:bg-rose-950/30 transition-colors flex items-center justify-center">
                              <span className="w-14 h-14 rounded-full bg-white/95 text-rose-600 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                                <Play className="w-6 h-6 fill-rose-500 ml-0.5" />
                              </span>
                            </div>
                            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950/75 text-white text-[11px] font-bold">
                              <Film className="w-3 h-3" />
                              Video
                            </span>
                          </>
                        ) : (
                          <img
                            src={memory.mediaUrl}
                            alt={memory.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>

                      {/* Title, Date & Description below each memory */}
                      <div className="mt-3.5 px-1 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-rose-500 uppercase tracking-wider">
                          <span>{memory.category}</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {memory.date}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-rose-900 leading-snug">
                          {memory.title}
                        </h3>
                        <p className="text-sm text-rose-800/85 leading-relaxed">
                          {memory.description}
                        </p>
                      </div>
                    </div>

                    {/* Edit & Delete Controls */}
                    <div
                      className="mt-4 pt-3 border-t border-rose-100 flex items-center justify-end gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-rose-700">
                            Delete?
                          </span>
                          <button
                            type="button"
                            onClick={(e) => void handleDelete(memory, e)}
                            className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-100 text-rose-700 text-xs font-bold hover:bg-rose-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={(e) => openEditModal(memory, e)}
                            aria-label={`Edit ${memory.title}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(memory.id)}
                            aria-label={`Delete ${memory.title}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`timeline-${selectedCategory}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-rose-400 before:to-purple-400"
            >
              {sortedAndFiltered.map((memory, idx) => (
                <GlassCard
                  key={memory.id}
                  hoverLift
                  delay={Math.min(idx * 0.05, 0.25)}
                  onClick={() => setViewerMemory(memory)}
                  className="relative p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center"
                >
                  <span className="absolute -left-[25px] sm:-left-[33px] top-6 w-5 h-5 rounded-full bg-rose-500 border-4 border-rose-100 shadow" />

                  <div className="relative w-full sm:w-48 h-36 rounded-2xl overflow-hidden bg-rose-50 shrink-0">
                    {memory.mediaType === 'video' ? (
                      <>
                        <video
                          src={memory.mediaUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-rose-950/25 flex items-center justify-center">
                          <span className="w-10 h-10 rounded-full bg-white/95 text-rose-600 flex items-center justify-center shadow">
                            <Play className="w-4 h-4 fill-rose-500 ml-0.5" />
                          </span>
                        </div>
                      </>
                    ) : (
                      <img
                        src={memory.mediaUrl}
                        alt={memory.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                        {memory.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500">
                        <Calendar className="w-3.5 h-3.5" />
                        {memory.date}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-rose-900">
                      {memory.title}
                    </h3>
                    <p className="text-sm text-rose-800/85">
                      {memory.description}
                    </p>
                    <div
                      className="pt-2 flex gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => openEditModal(memory, e)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={(e) => void handleDelete(memory, e)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Full-Screen Lightbox Image Viewer & Video Player (portaled to body, zero scrollbars) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {viewerMemory && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setViewerMemory(null)}
                role="dialog"
                aria-modal="true"
                aria-label={viewerMemory.title}
                className="fixed inset-0 z-[100] h-dvh w-dvw overflow-hidden overscroll-none bg-rose-950/92 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewerMemory(null);
                  }}
                  aria-label="Close full-screen viewer"
                  className="fixed top-4 right-4 sm:top-6 sm:right-6 z-20 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer shadow-lg"
                >
                  <X className="w-6 h-6" />
                </button>

                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { scale: 0.94, opacity: 0 }
                  }
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full h-full max-w-5xl max-h-full min-h-0 flex flex-col items-center justify-center gap-3 sm:gap-4 pt-10 sm:pt-4 overflow-hidden"
                >
                  {/* Media container strictly bounded inside viewport */}
                  <div className="flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden">
                    {viewerMemory.mediaType === 'video' ? (
                      <video
                        src={viewerMemory.mediaUrl}
                        controls
                        autoPlay
                        playsInline
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded-2xl bg-black shadow-2xl"
                      />
                    ) : (
                      <img
                        src={viewerMemory.mediaUrl}
                        alt={viewerMemory.title}
                        className="max-w-full max-h-full w-auto h-auto object-contain rounded-2xl shadow-2xl select-none"
                      />
                    )}
                  </div>

                  {/* Caption strictly sized without causing overflow */}
                  <div className="shrink-0 w-full max-w-2xl rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 px-4 py-3 sm:px-5 sm:py-4 text-white text-center space-y-1">
                    <div className="flex items-center justify-center gap-3 text-xs font-bold text-rose-200">
                      <span>{viewerMemory.category}</span>
                      <span>•</span>
                      <span>{viewerMemory.date}</span>
                    </div>
                    <h3 className="font-display text-lg sm:text-2xl font-bold truncate">
                      {viewerMemory.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-rose-100/90 line-clamp-2">
                      {viewerMemory.description}
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {/* Add / Edit Memory Modal */}
      <LoveModal
        isOpen={formOpen}
        onClose={closeFormModal}
        title={editingMemory ? 'Edit Memory' : 'Add a New Memory'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSaveMemory} className="space-y-4">
          {/* Upload Photo & Upload Video Buttons */}
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/75 p-4 text-center cursor-pointer hover:bg-rose-100/70 transition-colors">
              <input
                type="file"
                accept={ACCEPTED_PHOTO_EXT}
                onChange={(e) => handleMediaPick(e, 'image')}
                className="hidden"
              />
              <ImageIcon className="w-6 h-6 text-rose-600" />
              <span className="text-sm font-bold text-rose-900">
                Upload Photo
              </span>
              <span className="text-[11px] text-rose-600">
                JPG, JPEG, PNG, WEBP (max 10 MB)
              </span>
            </label>

            <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-purple-300 bg-purple-50/70 p-4 text-center cursor-pointer hover:bg-purple-100/70 transition-colors">
              <input
                type="file"
                accept={ACCEPTED_VIDEO_EXT}
                onChange={(e) => handleMediaPick(e, 'video')}
                className="hidden"
              />
              <Film className="w-6 h-6 text-purple-600" />
              <span className="text-sm font-bold text-rose-900">
                Upload Video
              </span>
              <span className="text-[11px] text-purple-700">
                MP4, WEBM, MOV (max 50 MB)
              </span>
            </label>
          </div>

          {/* Live Media Preview Before Saving */}
          {previewUrl && (
            <div className="rounded-2xl overflow-hidden border border-rose-200 bg-rose-50/70 p-2">
              {previewType === 'video' ? (
                <video
                  src={previewUrl}
                  controls
                  playsInline
                  className="w-full max-h-64 rounded-xl bg-black"
                />
              ) : (
                <img
                  src={previewUrl}
                  alt="Memory preview"
                  className="w-full max-h-64 object-contain rounded-xl mx-auto"
                />
              )}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold text-rose-700">
                Memory Title
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Late Night Ice Cream Walk"
                className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </label>

            <label className="block">
              <span className="text-xs font-bold text-rose-700">
                Memory Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-bold text-rose-700">
              Short Description
            </span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a sweet memory note..."
              className="mt-1 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>

          <div>
            <span className="text-xs font-bold text-rose-700 block mb-1.5">
              Decorative Sticker
            </span>
            <div className="flex flex-wrap gap-2">
              {STICKERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSticker(s)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer transition-all ${
                    sticker === s
                      ? 'bg-rose-500 text-white scale-110 shadow'
                      : 'bg-rose-100 hover:bg-rose-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {saving && uploadProgress !== null && (
            <div className="space-y-1.5 rounded-2xl bg-rose-50 border border-rose-200 p-3">
              <div className="flex items-center justify-between text-xs font-bold text-rose-700">
                <span>Uploading media to Vercel Blob...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-rose-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-500 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {formError && (
            <p
              role="alert"
              className="text-xs sm:text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3"
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <LoveButton
              type="button"
              variant="secondary"
              disabled={saving}
              onClick={closeFormModal}
            >
              Cancel
            </LoveButton>
            <LoveButton type="submit" disabled={saving}>
              {saving ? 'Saving Memory...' : 'Save Memory'}
            </LoveButton>
          </div>
        </form>
      </LoveModal>
    </div>
  );
};
