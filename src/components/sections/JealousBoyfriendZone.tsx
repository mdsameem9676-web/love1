import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { GIRLFRIEND_PERSONALIZATION } from '../../config/personalization';
import {
  completeConsentedGameApi,
  fetchRuntimeGameState,
  playPlayfulSound,
  startConsentedSessionApi,
  submitConsentedAnswerApi,
} from '../../services/jealousyService';
import type {
  BoyAnswerOption,
  BoyChallengeCard,
  GameSettingsData,
  JealousyZoneConfig,
  SecretFinalOption,
} from '../../types/universe';
import { PoutingBoyfriendIllustration } from '../animations/CuteIllustrations';
import { HeartExplosion } from '../animations/HeartExplosion';
import { GlassCard } from '../ui/GlassCard';
import { LoveButton } from '../ui/LoveButton';
import { BoyGallery } from './jealousy/BoyGallery';
import { BoyQuestionScreen } from './jealousy/BoyQuestionScreen';
import { FinalRomanticSurprise } from './jealousy/FinalRomanticSurprise';
import { SecretFinalQuestion } from './jealousy/SecretFinalQuestion';

type ZoneStage =
  | 'intro'
  | 'gallery'
  | 'question'
  | 'secret-final'
  | 'ending';

interface JealousyGameStorage {
  answeredMap: Record<string, string>;
  jealousyPercent: number;
  sessionId: string | null;
  consentGiven: boolean;
}

const GAME_STORAGE_KEY = 'jealousy_boyfriend_game_v2';

function loadGameState(): JealousyGameStorage {
  try {
    const raw = localStorage.getItem(GAME_STORAGE_KEY);
    if (!raw) {
      return {
        answeredMap: {},
        jealousyPercent: 15,
        sessionId: null,
        consentGiven: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<JealousyGameStorage>;
    return {
      answeredMap:
        parsed.answeredMap && typeof parsed.answeredMap === 'object'
          ? parsed.answeredMap
          : {},
      jealousyPercent:
        typeof parsed.jealousyPercent === 'number'
          ? Math.max(0, Math.min(100, parsed.jealousyPercent))
          : 15,
      sessionId: typeof parsed.sessionId === 'string' ? parsed.sessionId : null,
      consentGiven: Boolean(parsed.consentGiven),
    };
  } catch {
    return {
      answeredMap: {},
      jealousyPercent: 15,
      sessionId: null,
      consentGiven: false,
    };
  }
}

export const JealousBoyfriendZone: React.FC = () => {
  const { config, incrementHugs } = useUniverse();
  const prefersReducedMotion = useReducedMotion();

  const [zoneStage, setZoneStage] = useState<ZoneStage>('intro');
  const [cards, setCards] = useState<BoyChallengeCard[]>([]);
  const [settings, setSettings] = useState<GameSettingsData | null>(null);
  const [loadingGame, setLoadingGame] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [gameState, setGameState] = useState<JealousyGameStorage>(() =>
    loadGameState()
  );
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [happyModeActive, setHappyModeActive] = useState(false);
  const [randomReactionText, setRandomReactionText] = useState<string | null>(
    null
  );
  const [muted, setMuted] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore storage quota errors
    }
  }, [gameState]);

  const loadGame = useCallback(async () => {
    if (!config) return;
    setLoadingGame(true);
    setLoadError(null);
    try {
      const res = await fetchRuntimeGameState();
      setSettings(res.settings);
      setCards(res.cards);
      setGameState((prev) => ({
        ...prev,
        jealousyPercent:
          Object.keys(prev.answeredMap).length === 0
            ? res.settings.startingJealousy
            : prev.jealousyPercent,
      }));
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to load the love game.'
      );
      setCards([]);
    } finally {
      setLoadingGame(false);
    }
  }, [config]);

  useEffect(() => {
    void loadGame();
  }, [loadGame]);

  if (!config) return null;

  const fallbackJz = config.jealousyZone;
  const introHeading = settings?.introHeading ?? fallbackJz.introHeading;
  const introSubtitle = settings?.introSubtitle ?? fallbackJz.introSubtitle;
  const introSpeech = settings?.introSpeech ?? fallbackJz.introSpeech;
  const makeHappyMessage =
    settings?.makeHappyMessage ?? fallbackJz.makeHappyMessage;
  const randomReactions =
    settings?.randomReactions?.length
      ? settings.randomReactions
      : fallbackJz.randomReactions;

  const secretFinalConfig: JealousyZoneConfig['secretFinal'] = settings
    ? {
        teaserMessage: settings.secretTeaser,
        openButtonLabel: fallbackJz.secretFinal.openButtonLabel,
        question: settings.secretQuestion,
        options: settings.secretOptions,
      }
    : fallbackJz.secretFinal;

  const finalSurpriseConfig: JealousyZoneConfig['finalSurprise'] = settings
    ? {
        heading: settings.finalHeading,
        subtitle: settings.finalSubtitle,
        paragraphs: settings.finalParagraphs,
        closingLine: settings.finalClosingLine,
        hugButtonLabel: settings.finalHugButton,
        hugReply: settings.finalHugReply,
        footer: settings.finalFooter,
      }
    : fallbackJz.finalSurprise;

  const activeCard = cards.find((c) => c.id === activeCardId) ?? null;

  const handleStartClick = async () => {
    let sessionId = gameState.sessionId;
    if (!sessionId) {
      try {
        sessionId = await startConsentedSessionApi(
          settings?.startingJealousy ?? 15
        );
      } catch {
        sessionId = null;
      }
    }
    setGameState((prev) => ({
      ...prev,
      consentGiven: true,
      sessionId,
    }));
    setZoneStage('gallery');
  };

  const handleAnswerBoy = async (
    card: BoyChallengeCard,
    option: BoyAnswerOption
  ) => {
    setHappyModeActive(false);
    setRandomReactionText(null);
    const nextJealousy = Math.max(
      0,
      Math.min(100, gameState.jealousyPercent + option.jealousyDelta)
    );

    setGameState((prev) => ({
      ...prev,
      answeredMap: { ...prev.answeredMap, [card.id]: option.id },
      jealousyPercent: nextJealousy,
    }));

    if (option.expression === 'happy') {
      setBurstKey((k) => k + 1);
      playPlayfulSound('happy', muted);
    } else {
      playPlayfulSound('dramatic', muted);
    }

    if (gameState.consentGiven && gameState.sessionId) {
      await submitConsentedAnswerApi({
        sessionId: gameState.sessionId,
        boyId: card.boyId,
        questionId: card.id,
        boyName: card.name,
        boyImageUrl: card.imageUrl,
        questionText: card.question,
        availableOptions: card.options.map((o) => ({
          label: o.label,
          text: o.text,
        })),
        selectedLabel: option.label,
        selectedText: option.text,
        reactionDisplayed: option.reaction,
        jealousyLevel: nextJealousy,
      }).catch(() => {});
    }
  };

  const handleMakeHappy = () => {
    setHappyModeActive(true);
    setRandomReactionText(null);
    setGameState((prev) => ({ ...prev, jealousyPercent: 0 }));
    setBurstKey((k) => k + 1);
    incrementHugs();
    playPlayfulSound('hug', muted);
  };

  const handleRandomQuestion = () => {
    if (cards.length === 0) return;
    const unanswered = cards.filter((c) => !gameState.answeredMap[c.id]);
    const pool = unanswered.length > 0 ? unanswered : cards;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      setActiveCardId(pick.id);
      setZoneStage('question');
    }
  };

  const handleShowReaction = () => {
    setHappyModeActive(false);
    const next =
      randomReactions[Math.floor(Math.random() * randomReactions.length)];
    setRandomReactionText(next);
    playPlayfulSound('dramatic', muted);
  };

  const handleResetGame = async () => {
    setHappyModeActive(false);
    setRandomReactionText(null);
    let nextSessionId: string | null = null;
    if (gameState.consentGiven) {
      try {
        nextSessionId = await startConsentedSessionApi(
          settings?.startingJealousy ?? 15
        );
      } catch {
        nextSessionId = null;
      }
    }
    setGameState((prev) => ({
      answeredMap: {},
      jealousyPercent: settings?.startingJealousy ?? 15,
      consentGiven: prev.consentGiven,
      sessionId: nextSessionId,
    }));
    setZoneStage('gallery');
  };

  const handleSecretOption = async (opt: SecretFinalOption) => {
    if (opt.expression === 'happy') {
      playPlayfulSound('hug', muted);
    } else {
      playPlayfulSound('dramatic', muted);
    }

    if (gameState.consentGiven && gameState.sessionId) {
      await completeConsentedGameApi({
        sessionId: gameState.sessionId,
        finalJealousyLevel: gameState.jealousyPercent,
        finalSecretOptionLabel: opt.id,
        finalSecretOptionText: opt.text,
        finalSecretReaction: opt.reaction,
      }).catch(() => {});
    }
  };

  if (!loadingGame && settings && !settings.isGameEnabled) {
    return (
      <div className="space-y-6">
        <div className="border-b border-rose-200/70 pb-4">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
            {fallbackJz.title}
          </h1>
        </div>
        <GlassCard className="p-10 text-center space-y-4">
          <PoutingBoyfriendIllustration mood="curious" />
          <h2 className="font-display text-2xl font-bold text-rose-900">
            {GIRLFRIEND_PERSONALIZATION.jealousyZone.disabledHeading}
          </h2>
          <p className="text-base text-rose-700 max-w-md mx-auto">
            Your favourite jealous idiot is updating a few new surprises for this game right now. Check back in a moment!
          </p>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <HeartExplosion triggerKey={burstKey} count={28} mode="hearts" />

      {/* Section Header (No Emojis in Title, Clean Girlfriend Experience) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-rose-200/70 pb-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-rose-900">
            {fallbackJz.title}
          </h1>
          <p className="text-sm text-rose-700/85 font-medium mt-0.5">
            {GIRLFRIEND_PERSONALIZATION.jealousyZone.headerSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-white/85 border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer self-start sm:self-auto"
        >
          {muted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              Sound Off
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5" />
              Sound On
            </>
          )}
        </button>
      </div>

      {loadError && (
        <p
          role="alert"
          className="text-xs sm:text-sm font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3"
        >
          {loadError}
        </p>
      )}

      <AnimatePresence mode="wait">
        {zoneStage === 'intro' && (
          <motion.div
            key="stage-intro"
            initial={
              prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <GlassCard className="p-7 sm:p-12 text-center space-y-6 bg-gradient-to-br from-rose-50/95 via-white to-purple-50/95 border-2 border-white shadow-xl">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5" />
                Picture Challenge Mini-Game
              </div>

              <PoutingBoyfriendIllustration mood="curious" />

              <div className="max-w-lg mx-auto rounded-2xl bg-white border border-rose-200 px-5 py-3 shadow-sm">
                <p className="text-sm sm:text-base font-semibold text-rose-800 italic">
                  &ldquo;{introSpeech}&rdquo;
                </p>
              </div>

              <div className="space-y-3 max-w-2xl mx-auto">
                <h2 className="font-display text-3xl sm:text-5xl font-bold text-rose-950 leading-tight">
                  {introHeading}
                </h2>
                <p className="text-base sm:text-lg text-rose-700/90 font-medium">
                  {introSubtitle}
                </p>
                <p className="text-sm text-rose-600/85 font-medium max-w-xl mx-auto pt-1">
                  Share your genuine, playful picks as you go — there are no right or wrong answers, just a lighthearted little moment made to make you smile.
                </p>
              </div>

              <div className="pt-2">
                <LoveButton
                  size="lg"
                  onClick={() => void handleStartClick()}
                  className="px-10 py-4 text-lg"
                >
                  Start Playing
                </LoveButton>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {zoneStage === 'gallery' && (
          <motion.div
            key="stage-gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {loadingGame ? (
              <GlassCard className="p-10 text-center text-rose-700 font-semibold">
                Loading picture challenges...
              </GlassCard>
            ) : (
              <BoyGallery
                cards={cards}
                answeredMap={gameState.answeredMap}
                jealousyPercent={gameState.jealousyPercent}
                happyModeActive={happyModeActive}
                happyMessage={makeHappyMessage}
                randomReactionText={randomReactionText}
                onSelectCard={(card) => {
                  setActiveCardId(card.id);
                  setZoneStage('question');
                }}
                onMakeHappy={handleMakeHappy}
                onRandomQuestion={handleRandomQuestion}
                onShowReaction={handleShowReaction}
                onResetGame={() => void handleResetGame()}
                onUnlockFinal={() => setZoneStage('secret-final')}
              />
            )}
          </motion.div>
        )}

        {zoneStage === 'question' && activeCard && (
          <motion.div
            key={`stage-question-${activeCard.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <BoyQuestionScreen
              card={activeCard}
              previousOptionId={gameState.answeredMap[activeCard.id]}
              onSubmitAnswer={(c, o) => void handleAnswerBoy(c, o)}
              onContinue={() => {
                const reqCards = cards.filter((c) => c.isRequired !== false);
                const allRequiredDone =
                  reqCards.length > 0 &&
                  reqCards.every((c) => Boolean(gameState.answeredMap[c.id]));
                setZoneStage(allRequiredDone ? 'secret-final' : 'gallery');
              }}
              onBack={() => setZoneStage('gallery')}
            />
          </motion.div>
        )}

        {zoneStage === 'secret-final' && (
          <motion.div
            key="stage-secret-final"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <SecretFinalQuestion
              secretFinal={secretFinalConfig}
              onOptionPicked={(o) => void handleSecretOption(o)}
              onContinueToSurprise={() => {
                setZoneStage('ending');
                playPlayfulSound('hug', muted);
              }}
            />
          </motion.div>
        )}

        {zoneStage === 'ending' && (
          <motion.div
            key="stage-ending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <FinalRomanticSurprise
              finalSurprise={finalSurpriseConfig}
              onHug={() => {
                incrementHugs();
                playPlayfulSound('hug', muted);
              }}
              onBackToGallery={() => setZoneStage('gallery')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
