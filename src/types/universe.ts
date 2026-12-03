export type MemoryCategory =
  | 'Our First Conversation'
  | 'Our First Meeting'
  | 'Favourite Pictures'
  | 'Funniest Moments'
  | 'Special Days'
  | 'Unforgettable Memories';

export type MemoryMediaType = 'image' | 'video';

export interface CoupleProfile {
  girlfriendNickname: string;
  boyfriendNickname: string;
  boyfriendShortName: string;
  coupleTagline: string;
  importantDates: {
    label: string;
    date: string;
    note: string;
  }[];
  couplePhotos: {
    heroImage: string;
    herAvatar: string;
    hisAvatar: string;
  };
}

export interface WelcomeContent {
  heading: string;
  subtitle: string;
  typingLines: string[];
  ctaLabel: string;
}

export interface LoveQuestionContent {
  firstQuestion: string;
  yesResponse: string;
  secondQuestion: string;
  noAgainHeadline: string;
  noAgainSubline: string;
  dodgingMessages: string[];
}

export interface MemoryItem {
  id: string;
  category: MemoryCategory;
  title: string;
  date: string;
  description: string;
  mediaType: MemoryMediaType;
  mediaUrl: string;
  blobPathname?: string;
  sticker: string;
  rotation: number;
  isDefault?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface ReasonItem {
  id: string;
  shortText: string;
  fullText: string;
  emoji: string;
}

export type JealousyMood =
  | 'calm'
  | 'curious'
  | 'jealous'
  | 'dramatic'
  | 'maxDrama'
  | 'happy'
  | 'betrayed'
  | 'confused'
  | 'suspicious';

export interface BoyAnswerOption {
  id: string;
  label: string;
  text: string;
  reaction: string;
  expression: JealousyMood;
  jealousyDelta: number;
}

export interface BoyChallengeCard {
  id: string;
  boyId?: string;
  sortOrder: number;
  name: string;
  caption?: string;
  description: string;
  imageUrl: string;
  blobPathname?: string;
  question: string;
  isRequired?: boolean;
  isEnabled?: boolean;
  options: BoyAnswerOption[];
  isSample?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface SecretFinalOption {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
  reaction: string;
  expression: JealousyMood;
}

export interface JealousyZoneConfig {
  title: string;
  introHeading: string;
  introSubtitle: string;
  introSpeech: string;
  makeHappyMessage: string;
  randomReactions: string[];
  secretFinal: {
    teaserMessage: string;
    openButtonLabel: string;
    question: string;
    options: SecretFinalOption[];
  };
  finalSurprise: {
    heading: string;
    subtitle: string;
    paragraphs: string[];
    closingLine: string;
    hugButtonLabel: string;
    hugReply: string;
    footer: string;
  };
  starterCards: BoyChallengeCard[];
}

export interface SecretLockerItem {
  id: string;
  kind: 'letter' | 'message' | 'surprise' | 'anniversary' | 'voice';
  title: string;
  preview: string;
  date: string;
  content: string;
  signature: string;
  voiceDuration?: string;
  voiceTranscript?: string;
}

export interface FinalLetterContent {
  paragraphs: string[];
  closingLine: string;
  hugButtonText: string;
  hugReplyText: string;
  footerText: string;
}

export interface LoveUniverseConfig {
  profile: CoupleProfile;
  welcome: WelcomeContent;
  loveQuestion: LoveQuestionContent;
  memories: MemoryItem[];
  reasons: ReasonItem[];
  jealousyZone: JealousyZoneConfig;
  secretLocker: SecretLockerItem[];
  finalLetter: FinalLetterContent;
}

/* ============================================================================
 * Hidden Boyfriend Admin Dashboard & Supabase Game Types
 * ==========================================================================*/

export interface GameBoyItem {
  id: string;
  sortOrder: number;
  name: string;
  caption?: string;
  description: string;
  imageUrl: string;
  blobPathname?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GameOptionItem {
  id: string;
  optionLabel: 'A' | 'B' | 'C' | 'D';
  optionText: string;
  reactionText: string;
  expression: JealousyMood;
  jealousyDelta: number;
  sortOrder: number;
}

export interface GameQuestionItem {
  id: string;
  boyId: string;
  boyName?: string;
  boyImageUrl?: string;
  sortOrder: number;
  questionText: string;
  isEnabled: boolean;
  isRequired: boolean;
  options: GameOptionItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface GameSettingsData {
  id: string;
  isGameEnabled: boolean;
  introHeading: string;
  introSubtitle: string;
  introSpeech: string;
  startingJealousy: number;
  makeHappyMessage: string;
  randomReactions: string[];
  secretTeaser: string;
  secretQuestion: string;
  secretOptions: SecretFinalOption[];
  finalHeading: string;
  finalSubtitle: string;
  finalParagraphs: string[];
  finalClosingLine: string;
  finalHugButton: string;
  finalHugReply: string;
  finalFooter: string;
  updatedAt?: string;
}

export interface GameResponseRecord {
  id: string;
  sessionId: string;
  boyId?: string | null;
  questionId?: string | null;
  boyName: string;
  boyImageUrl: string;
  questionText: string;
  availableOptions: { label: string; text: string }[];
  selectedLabel: string;
  selectedText: string;
  reactionDisplayed: string;
  submittedAt: string;
}

export interface GameSessionWithResponses {
  id: string;
  consentGiven: boolean;
  startedAt: string;
  completedAt?: string | null;
  isCompleted: boolean;
  finalJealousyLevel: number;
  finalSecretOptionLabel?: string | null;
  finalSecretOptionText?: string | null;
  finalSecretReaction?: string | null;
  responses: GameResponseRecord[];
}

export interface AdminOverviewStats {
  totalSessions: number;
  totalQuestionsAnswered: number;
  totalPictureChallenges: number;
  totalQuestions: number;
  totalCompletedGames: number;
  mostRecentSessionAt: string | null;
}
