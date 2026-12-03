import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CalendarHeart,
  Camera,
  Heart,
  Lock,
  Mail,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useUniverse, type UniverseSectionId } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import { LoveButton } from '../ui/LoveButton';

const STORY_CHAPTERS: {
  id: UniverseSectionId;
  chapter: string;
  title: string;
  description: string;
  icon: React.FC<{ className?: string }>;
  surfaceClass: string;
}[] = [
  {
    id: 'memories',
    chapter: 'Chapter I',
    title: 'Our Memories',
    description:
      'A personal scrapbook of our photos, videos, laughter, and the moments we want to keep forever.',
    icon: Camera,
    surfaceClass: 'from-[#fff7f9] to-[#ffeef4]',
  },
  {
    id: 'reasons',
    chapter: 'Chapter II',
    title: 'Reasons I Love You',
    description:
      'Flip through little love notes about your smile, your voice, and all the tiny things that make you special.',
    icon: Sparkles,
    surfaceClass: 'from-[#fff9f5] to-[#fff0f3]',
  },
  {
    id: 'jealousy',
    chapter: 'Chapter III',
    title: 'Jealous Boyfriend Zone',
    description:
      'A playful look at my dramatic boyfriend meter whenever someone notices how wonderful you are.',
    icon: ShieldAlert,
    surfaceClass: 'from-[#faf5ff] to-[#fff1f7]',
  },
  {
    id: 'locker',
    chapter: 'Chapter IV',
    title: 'Secret Love Locker',
    description:
      'Sealed letters, private confessions, hug vouchers, and a quiet bedtime voice note just for you.',
    icon: Lock,
    surfaceClass: 'from-[#fff5f8] to-[#f6effe]',
  },
  {
    id: 'final-letter',
    chapter: 'Chapter V',
    title: 'Final Love Letter',
    description:
      'Open the final envelope for a quiet, heartfelt letter written straight from my heart.',
    icon: Mail,
    surfaceClass: 'from-[#fff0f5] to-[#ffe6ef]',
  },
];

export const HomeHub: React.FC = () => {
  const { config, memories, progress, navigateToSection, setStage } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  if (!config) return null;

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Full-Width Editorial Hero Section */}
      <section className="relative rounded-[2.5rem] bg-gradient-to-br from-[#fffdf9] via-rose-50/90 to-purple-50/85 border border-rose-100/90 shadow-[0_24px_70px_-24px_rgba(190,18,60,0.2)] p-7 sm:p-12 lg:p-14 overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              {config.profile.boyfriendShortName} &amp;{' '}
              {config.profile.girlfriendNickname}
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-5xl font-bold text-rose-950 leading-[1.14]">
              {GIRLFRIEND_PERSONALIZATION.home.heroHeading}
            </h1>

            <p className="text-lg sm:text-xl text-rose-900/80 font-medium leading-relaxed max-w-2xl">
              {config.profile.coupleTagline}{' '}
              {GIRLFRIEND_PERSONALIZATION.home.secondaryQuote} Right now we have{' '}
              <span className="font-bold text-rose-700">
                {memories.length} saved memories
              </span>{' '}
              and{' '}
              <span className="font-bold text-rose-700">
                {progress.revealedReasonIds.length}/{config.reasons.length} love
                notes
              </span>{' '}
              discovered in our story.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <LoveButton size="lg" onClick={() => navigateToSection('memories')}>
                Explore Our Memories
                <ArrowRight className="w-4 h-4" />
              </LoveButton>
              <LoveButton
                variant="secondary"
                size="lg"
                onClick={() => navigateToSection('final-letter')}
              >
                Read Final Love Letter
              </LoveButton>
              <button
                type="button"
                onClick={() => setStage('love-question')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-semibold text-rose-600 hover:bg-rose-100/70 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Replay Intro Game
              </button>
            </div>
          </div>

          {/* Framed Scrapbook Portrait */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.figure
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={prefersReducedMotion ? undefined : { rotate: 0, scale: 1.02 }}
              transition={{ duration: 0.5 }}
              className="relative bg-[#fffdf9] p-4 pb-8 rounded-2xl shadow-[0_24px_50px_-15px_rgba(136,19,55,0.25)] border border-rose-100 max-w-xs w-full rotate-2"
            >
              {/* Washi tape accent */}
              <span
                aria-hidden="true"
                className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-sm bg-rose-200/70 backdrop-blur-xs -rotate-2 shadow-xs"
              />
              <img
                src={config.profile.couplePhotos.heroImage}
                alt="Couple portrait"
                className="w-full h-56 object-cover rounded-xl bg-rose-50"
              />
              <figcaption className="mt-4 text-center font-handwriting text-2xl text-rose-800 font-bold">
                {GIRLFRIEND_PERSONALIZATION.home.portraitCaption}
              </figcaption>
            </motion.figure>
          </div>
        </div>
      </section>

      {/* Editorial Dates & Milestones Band */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-rose-200/70 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
              Timeline Notes
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950 mt-1">
              Our Important Dates
            </h2>
          </div>
          <p className="text-sm text-rose-700/80 font-medium">
            Little calendar pages we never want to forget
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {config.profile.importantDates.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="rounded-3xl bg-[#fffdf9]/90 border border-rose-100 p-6 shadow-sm space-y-3"
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1 rounded-full">
                <CalendarHeart className="w-3.5 h-3.5" />
                {item.date}
              </div>
              <h3 className="font-display text-xl font-bold text-rose-950">
                {item.label}
              </h3>
              <p className="text-sm sm:text-base text-rose-800/85 leading-relaxed">
                {item.note}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Chapters of Our Universe */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-rose-200/70 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">
              Storybook Navigation
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-rose-950 mt-1">
              Chapters of Our Universe
            </h2>
          </div>
          <p className="text-sm text-rose-700/80 font-medium">
            Take your time and open whichever chapter feels right
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STORY_CHAPTERS.map((chapter, idx) => {
            const Icon = chapter.icon;
            return (
              <motion.button
                key={chapter.id}
                type="button"
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={prefersReducedMotion ? undefined : { y: -4 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => navigateToSection(chapter.id)}
                className={`group text-left rounded-3xl bg-gradient-to-br ${chapter.surfaceClass} border border-rose-100 p-6 sm:p-7 shadow-[0_14px_35px_-18px_rgba(190,18,60,0.22)] hover:shadow-[0_20px_45px_-16px_rgba(190,18,60,0.28)] transition-all cursor-pointer flex flex-col justify-between gap-5`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-rose-500">
                      {chapter.chapter}
                    </span>
                    <Icon className="w-5 h-5 text-rose-400 group-hover:text-rose-600 transition-colors" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-rose-950 group-hover:text-rose-700 transition-colors">
                    {chapter.title}
                  </h3>
                  <p className="text-sm sm:text-base text-rose-800/85 leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600 group-hover:gap-2.5 transition-all">
                  Open chapter
                  <ArrowRight className="w-4 h-4" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
