import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Lock, LockOpen, Mic, Pause, Play, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import type { SecretLockerItem } from '../../types/universe';
import { AnimatedEnvelope } from '../animations/AnimatedEnvelope';
import { HeartLockIllustration } from '../animations/HeartLockIllustration';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { LoveModal } from '../ui/LoveModal';
import { TypingText } from '../ui/TypingText';

const KIND_LABELS: Record<SecretLockerItem['kind'], { label: string; emoji: string }> = {
  letter: { label: 'Hidden Letter', emoji: '💌' },
  message: { label: 'Personal Note', emoji: '📝' },
  surprise: { label: 'Special Surprise', emoji: '🎁' },
  anniversary: { label: 'Anniversary Note', emoji: '🌹' },
  voice: { label: 'Voice Recording', emoji: '🎙️' },
};

export const SecretLoveLocker: React.FC = () => {
  const { config, progress, markSecretUnlocked } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [lockerOpen, setLockerOpen] = useState(false);
  const [activeEntry, setActiveEntry] = useState<SecretLockerItem | null>(null);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  const audioTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopVoiceChime = () => {
    if (audioTimerRef.current) {
      clearInterval(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    setIsPlayingVoice(false);
  };

  useEffect(() => {
    return () => {
      stopVoiceChime();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  if (!config) return null;

  const openEntryModal = (item: SecretLockerItem) => {
    stopVoiceChime();
    setActiveEntry(item);
    setEnvelopeOpened(false);
    markSecretUnlocked(item.id);
    setTimeout(() => {
      setEnvelopeOpened(true);
    }, 350);
  };

  const closeEntryModal = () => {
    stopVoiceChime();
    setActiveEntry(null);
    setEnvelopeOpened(false);
  };

  const toggleVoicePlayback = () => {
    if (isPlayingVoice) {
      stopVoiceChime();
      return;
    }

    setIsPlayingVoice(true);

    // Gentle synthesized music-box notes so the voice card feels alive without external audio files
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioContextClass) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 783.99];
        let step = 0;

        const playNote = () => {
          if (!audioCtxRef.current) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = notes[step % notes.length];
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.7);
          step += 1;
        };

        playNote();
        audioTimerRef.current = setInterval(playNote, 750);
      }
    } catch {
      // Visual waveform still animates smoothly if Web Audio is blocked
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
          <Lock className="w-3.5 h-3.5" />
          Private Digital Love Diary
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
          Secret Love Locker
        </h1>
        <p className="text-sm sm:text-base text-rose-700/85 max-w-xl mx-auto">
          {GIRLFRIEND_PERSONALIZATION.loveLetters.vaultSubtitle}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!lockerOpen ? (
          <motion.div
            key="locked-vault"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            className="max-w-lg mx-auto"
          >
            <GlassCard className="p-8 sm:p-10 text-center space-y-5 bg-gradient-to-br from-rose-100/90 via-white/90 to-purple-100/90 border-2 border-rose-200">
              <HeartLockIllustration unlocked={false} shakeKey={0} />
              <div className="space-y-2">
                <h2 className="font-display text-2xl font-bold text-rose-900">
                  {GIRLFRIEND_PERSONALIZATION.loveLetters.vaultTitle}
                </h2>
                <p className="text-sm text-rose-700 font-medium">
                  Contains {config.secretLocker.length} sealed letters, love coupons, and a bedtime voice note.
                </p>
              </div>
              <LoveButton size="lg" onClick={() => setLockerOpen(true)}>
                <LockOpen className="w-5 h-5" />
                Unlock Secret Diary ✨
              </LoveButton>
            </GlassCard>
          </motion.div>
        ) : (
          <motion.div
            key="open-vault"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {config.secretLocker.map((item, idx) => {
              const meta = KIND_LABELS[item.kind];
              const alreadyOpened = progress.unlockedSecretIds.includes(item.id);

              return (
                <GlassCard
                  key={item.id}
                  hoverLift
                  delay={idx * 0.06}
                  onClick={() => openEntryModal(item)}
                  className="p-6 flex flex-col justify-between bg-gradient-to-br from-white/90 via-rose-50/90 to-pink-50/90"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                        <span>{meta.emoji}</span>
                        {meta.label}
                      </span>
                      {alreadyOpened && (
                        <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          Opened ✓
                        </span>
                      )}
                    </div>

                    <div className="py-2">
                      <AnimatedEnvelope
                        isOpen={false}
                        size="sm"
                        label={item.title}
                      />
                    </div>

                    <div className="text-center">
                      <h3 className="font-display text-xl font-bold text-rose-900">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-rose-700/80">
                        {item.preview}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-rose-100 flex items-center justify-between text-xs font-bold text-rose-500">
                    <span>{item.date}</span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Open Note
                    </span>
                  </div>
                </GlassCard>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Letter / Voice Modal */}
      <LoveModal
        isOpen={Boolean(activeEntry)}
        onClose={closeEntryModal}
        title={activeEntry?.title}
        maxWidthClass="max-w-2xl"
      >
        {activeEntry && (
          <div className="space-y-6">
            <div className="pt-4">
              <AnimatedEnvelope
                isOpen={envelopeOpened}
                size="md"
                label={activeEntry.date}
                sublabel="From Your Boyfriend ❤️"
              />
            </div>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-3xl bg-white/95 border border-rose-200 p-6 sm:p-8 shadow-inner space-y-4"
            >
              {activeEntry.kind === 'voice' && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-100/90 to-purple-100/90 border border-rose-200 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleVoicePlayback}
                        aria-label={
                          isPlayingVoice ? 'Pause voice chime' : 'Play voice chime'
                        }
                        className="w-11 h-11 rounded-full bg-rose-500 text-white flex items-center justify-center shadow-md hover:bg-rose-600 transition-colors cursor-pointer"
                      >
                        {isPlayingVoice ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5 ml-0.5" />
                        )}
                      </button>
                      <div>
                        <p className="text-sm font-bold text-rose-900 flex items-center gap-1.5">
                          <Mic className="w-4 h-4 text-rose-500" />
                          Bedtime Heartbeat Note
                        </p>
                        <p className="text-xs text-rose-600 font-semibold">
                          Duration: {activeEntry.voiceDuration ?? '0:24'}
                        </p>
                      </div>
                    </div>

                    {/* Animated Audio Waveform */}
                    <div className="flex items-center gap-1 h-8">
                      {Array.from({ length: 14 }, (_, idx) => (
                        <motion.span
                          key={idx}
                          className="w-1 rounded-full bg-rose-500"
                          animate={
                            isPlayingVoice && !prefersReducedMotion
                              ? { height: [6, 10 + ((idx * 7) % 20), 6] }
                              : { height: 6 + (idx % 4) * 3 }
                          }
                          transition={{
                            duration: 0.55,
                            repeat: isPlayingVoice ? Infinity : 0,
                            delay: idx * 0.06,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {activeEntry.voiceTranscript && (
                    <p className="text-sm italic text-rose-800 bg-white/80 rounded-xl p-3 border border-rose-100">
                      {activeEntry.voiceTranscript}
                    </p>
                  )}
                </div>
              )}

              <div className="font-handwriting text-2xl sm:text-3xl text-rose-900 leading-relaxed whitespace-pre-line">
                <TypingText
                  text={activeEntry.content}
                  speedMs={16}
                  showCursor={false}
                />
              </div>

              <p className="pt-3 text-right font-handwriting text-2xl font-bold text-rose-600">
                {activeEntry.signature}
              </p>
            </motion.div>
          </div>
        )}
      </LoveModal>
    </div>
  );
};
