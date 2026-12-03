import { del } from '@vercel/blob';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { LOVE_UNIVERSE_CONFIG } from '../../config/loveUniverse.js';
import type {
  AdminOverviewStats,
  BoyChallengeCard,
  GameBoyItem,
  GameOptionItem,
  GameQuestionItem,
  GameResponseRecord,
  GameSessionWithResponses,
  GameSettingsData,
  JealousyMood,
} from '../../src/types/universe.js';
import { getCloudConfigStatus } from './memoryStore.js';

export const ALLOWED_BOY_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];
export const MAX_BOY_IMAGE_BYTES = 10 * 1024 * 1024;

export function getDefaultGameSettings(): GameSettingsData {
  const jz = LOVE_UNIVERSE_CONFIG.jealousyZone;
  return {
    id: 'default',
    isGameEnabled: true,
    introHeading: jz.introHeading,
    introSubtitle: jz.introSubtitle,
    introSpeech: jz.introSpeech,
    startingJealousy: 15,
    makeHappyMessage: jz.makeHappyMessage,
    randomReactions: jz.randomReactions,
    secretTeaser: jz.secretFinal.teaserMessage,
    secretQuestion: jz.secretFinal.question,
    secretOptions: jz.secretFinal.options,
    finalHeading: jz.finalSurprise.heading,
    finalSubtitle: jz.finalSurprise.subtitle,
    finalParagraphs: jz.finalSurprise.paragraphs,
    finalClosingLine: jz.finalSurprise.closingLine,
    finalHugButton: jz.finalSurprise.hugButtonLabel,
    finalHugReply: jz.finalSurprise.hugReply,
    finalFooter: jz.finalSurprise.footer,
  };
}

function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function isVercelBlobUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  try {
    return new URL(url).hostname.endsWith('.blob.vercel-storage.com');
  } catch {
    return false;
  }
}

async function deleteBlobIfManaged(url: string | null | undefined): Promise<void> {
  if (!isVercelBlobUrl(url)) return;
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!token) return;
  await del(url, { token });
}

/* ============================================================================
 * BOYS / PICTURES MANAGEMENT
 * ==========================================================================*/
interface BoyRow {
  id: string;
  sort_order: number;
  name: string;
  caption: string | null;
  description: string;
  image_url: string;
  blob_pathname: string | null;
  created_at: string;
  updated_at: string;
}

export async function listGameBoys(): Promise<{
  configured: boolean;
  missing: string[];
  items: GameBoyItem[];
}> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return { configured: false, missing: status.missing, items: [] };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('love_game_boys')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Failed to load boy pictures: ${error.message}`);
  }

  const rows = (data ?? []) as BoyRow[];
  return {
    configured: status.fullyConfigured,
    missing: status.missing,
    items: rows.map((r) => ({
      id: r.id,
      sortOrder: r.sort_order,
      name: r.name,
      caption: r.caption ?? undefined,
      description: r.description,
      imageUrl: r.image_url,
      blobPathname: r.blob_pathname ?? undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
  };
}

export async function saveGameBoy(
  boy: Partial<GameBoyItem> & { name: string; imageUrl: string }
): Promise<GameBoyItem> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    throw new Error(`Missing cloud configuration: ${status.missing.join(', ')}`);
  }

  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();

  if (boy.id) {
    const { data: existing } = await supabase
      .from('love_game_boys')
      .select('image_url')
      .eq('id', boy.id)
      .maybeSingle();

    const prevUrl = (existing as { image_url?: string } | null)?.image_url;
    if (prevUrl && prevUrl !== boy.imageUrl) {
      await deleteBlobIfManaged(prevUrl).catch(() => {});
    }

    const { data, error } = await supabase
      .from('love_game_boys')
      .update({
        sort_order: boy.sortOrder ?? 0,
        name: boy.name.trim(),
        caption: boy.caption?.trim() || null,
        description: boy.description?.trim() ?? '',
        image_url: boy.imageUrl,
        blob_pathname: boy.blobPathname ?? null,
        updated_at: nowIso,
      })
      .eq('id', boy.id)
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(`Failed to update boy picture: ${error?.message}`);
    }
    const r = data as BoyRow;
    return {
      id: r.id,
      sortOrder: r.sort_order,
      name: r.name,
      caption: r.caption ?? undefined,
      description: r.description,
      imageUrl: r.image_url,
      blobPathname: r.blob_pathname ?? undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  const { data, error } = await supabase
    .from('love_game_boys')
    .insert({
      sort_order: boy.sortOrder ?? 0,
      name: boy.name.trim(),
      caption: boy.caption?.trim() || null,
      description: boy.description?.trim() ?? '',
      image_url: boy.imageUrl,
      blob_pathname: boy.blobPathname ?? null,
      updated_at: nowIso,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new Error(`Failed to save boy picture: ${error?.message}`);
  }
  const r = data as BoyRow;
  return {
    id: r.id,
    sortOrder: r.sort_order,
    name: r.name,
    caption: r.caption ?? undefined,
    description: r.description,
    imageUrl: r.image_url,
    blobPathname: r.blob_pathname ?? undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function reorderGameBoys(orderedIds: string[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  await Promise.all(
    orderedIds.map((id, idx) =>
      supabase
        .from('love_game_boys')
        .update({ sort_order: idx, updated_at: nowIso })
        .eq('id', id)
    )
  );
}

export async function deleteGameBoy(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from('love_game_boys')
    .select('image_url')
    .eq('id', id)
    .maybeSingle();

  const url = (existing as { image_url?: string } | null)?.image_url;
  await deleteBlobIfManaged(url).catch(() => {});

  const { error } = await supabase.from('love_game_boys').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete boy picture: ${error.message}`);
  }
}

/* ============================================================================
 * QUESTIONS & OPTIONS MANAGEMENT
 * ==========================================================================*/
interface QuestionRow {
  id: string;
  boy_id: string | null;
  sort_order: number;
  question_text: string;
  is_enabled: boolean;
  is_required: boolean;
  created_at: string;
  updated_at: string;
}

interface OptionRow {
  id: string;
  question_id: string;
  option_label: 'A' | 'B' | 'C' | 'D';
  option_text: string;
  reaction_text: string;
  expression: string;
  jealousy_delta: number;
  sort_order: number;
}

export async function listGameQuestions(): Promise<{
  configured: boolean;
  missing: string[];
  items: GameQuestionItem[];
}> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return { configured: false, missing: status.missing, items: [] };
  }

  const supabase = getSupabaseAdmin();
  const [{ data: qRows, error: qErr }, { data: oRows, error: oErr }, { data: bRows }] =
    await Promise.all([
      supabase
        .from('love_game_questions')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('love_game_options')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase.from('love_game_boys').select('id, name, image_url'),
    ]);

  if (qErr) throw new Error(`Failed to load questions: ${qErr.message}`);
  if (oErr) throw new Error(`Failed to load options: ${oErr.message}`);

  const boyMap = new Map(
    ((bRows ?? []) as { id: string; name: string; image_url: string }[]).map(
      (b) => [b.id, b]
    )
  );
  const optionsByQ = new Map<string, GameOptionItem[]>();
  for (const o of (oRows ?? []) as OptionRow[]) {
    const arr = optionsByQ.get(o.question_id) ?? [];
    arr.push({
      id: o.id,
      optionLabel: o.option_label,
      optionText: o.option_text,
      reactionText: o.reaction_text,
      expression: (o.expression as JealousyMood) || 'dramatic',
      jealousyDelta: o.jealousy_delta,
      sortOrder: o.sort_order,
    });
    optionsByQ.set(o.question_id, arr);
  }

  const items: GameQuestionItem[] = ((qRows ?? []) as QuestionRow[]).map(
    (q) => {
      const boy = q.boy_id ? boyMap.get(q.boy_id) : undefined;
      return {
        id: q.id,
        boyId: q.boy_id ?? '',
        boyName: boy?.name,
        boyImageUrl: boy?.image_url,
        sortOrder: q.sort_order,
        questionText: q.question_text,
        isEnabled: q.is_enabled,
        isRequired: q.is_required,
        options: optionsByQ.get(q.id) ?? [],
        createdAt: q.created_at,
        updatedAt: q.updated_at,
      };
    }
  );

  return { configured: status.fullyConfigured, missing: status.missing, items };
}

export async function saveGameQuestion(input: {
  id?: string;
  boyId: string;
  sortOrder: number;
  questionText: string;
  isEnabled: boolean;
  isRequired: boolean;
  options: Omit<GameOptionItem, 'id'>[];
}): Promise<GameQuestionItem> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();

  let questionId = input.id;
  if (questionId) {
    const { error } = await supabase
      .from('love_game_questions')
      .update({
        boy_id: input.boyId || null,
        sort_order: input.sortOrder,
        question_text: input.questionText.trim(),
        is_enabled: input.isEnabled,
        is_required: input.isRequired,
        updated_at: nowIso,
      })
      .eq('id', questionId);
    if (error) throw new Error(`Failed to update question: ${error.message}`);

    await supabase
      .from('love_game_options')
      .delete()
      .eq('question_id', questionId);
  } else {
    const { data, error } = await supabase
      .from('love_game_questions')
      .insert({
        boy_id: input.boyId || null,
        sort_order: input.sortOrder,
        question_text: input.questionText.trim(),
        is_enabled: input.isEnabled,
        is_required: input.isRequired,
        updated_at: nowIso,
      })
      .select('id')
      .single();
    if (error || !data) {
      throw new Error(`Failed to create question: ${error?.message}`);
    }
    questionId = (data as { id: string }).id;
  }

  const labels: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D'];
  const optionInserts = input.options.slice(0, 4).map((opt, idx) => ({
    question_id: questionId,
    option_label: labels[idx] ?? 'A',
    option_text: opt.optionText.trim(),
    reaction_text: opt.reactionText.trim(),
    expression: opt.expression || 'dramatic',
    jealousy_delta: Number.isFinite(opt.jealousyDelta) ? opt.jealousyDelta : 0,
    sort_order: idx,
  }));

  const { error: optErr } = await supabase
    .from('love_game_options')
    .insert(optionInserts);
  if (optErr) {
    throw new Error(`Failed to save answer options: ${optErr.message}`);
  }

  const all = await listGameQuestions();
  const found = all.items.find((q) => q.id === questionId);
  if (!found) throw new Error('Question saved but failed to reload');
  return found;
}

export async function reorderGameQuestions(orderedIds: string[]): Promise<void> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();
  await Promise.all(
    orderedIds.map((id, idx) =>
      supabase
        .from('love_game_questions')
        .update({ sort_order: idx, updated_at: nowIso })
        .eq('id', id)
    )
  );
}

export async function deleteGameQuestion(id: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('love_game_questions')
    .delete()
    .eq('id', id);
  if (error) throw new Error(`Failed to delete question: ${error.message}`);
}

/* ============================================================================
 * GAME SETTINGS & SECRET FINAL QUESTION
 * ==========================================================================*/
interface SettingsRow {
  id: string;
  is_game_enabled: boolean;
  intro_heading: string;
  intro_subtitle: string;
  intro_speech: string;
  starting_jealousy: number;
  make_happy_message: string;
  random_reactions: string[];
  secret_teaser: string;
  secret_question: string;
  secret_options: GameSettingsData['secretOptions'];
  final_heading: string;
  final_subtitle: string;
  final_paragraphs: string[];
  final_closing_line: string;
  final_hug_button: string;
  final_hug_reply: string;
  final_footer: string;
  updated_at: string;
}

export async function getGameSettings(): Promise<{
  configured: boolean;
  settings: GameSettingsData;
}> {
  const defaults = getDefaultGameSettings();
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return { configured: false, settings: defaults };
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('love_game_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load game settings: ${error.message}`);
  }
  if (!data) {
    return { configured: status.fullyConfigured, settings: defaults };
  }

  const r = data as SettingsRow;
  return {
    configured: status.fullyConfigured,
    settings: {
      id: r.id,
      isGameEnabled: r.is_game_enabled,
      introHeading: r.intro_heading,
      introSubtitle: r.intro_subtitle,
      introSpeech: r.intro_speech,
      startingJealousy: r.starting_jealousy,
      makeHappyMessage: r.make_happy_message,
      randomReactions: Array.isArray(r.random_reactions)
        ? r.random_reactions
        : defaults.randomReactions,
      secretTeaser: r.secret_teaser,
      secretQuestion: r.secret_question,
      secretOptions:
        Array.isArray(r.secret_options) && r.secret_options.length === 4
          ? r.secret_options
          : defaults.secretOptions,
      finalHeading: r.final_heading,
      finalSubtitle: r.final_subtitle,
      finalParagraphs: Array.isArray(r.final_paragraphs)
        ? r.final_paragraphs
        : defaults.finalParagraphs,
      finalClosingLine: r.final_closing_line,
      finalHugButton: r.final_hug_button,
      finalHugReply: r.final_hug_reply,
      finalFooter: r.final_footer,
      updatedAt: r.updated_at,
    },
  };
}

export async function saveGameSettings(
  settings: GameSettingsData
): Promise<GameSettingsData> {
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();

  const { error } = await supabase.from('love_game_settings').upsert(
    {
      id: 'default',
      is_game_enabled: settings.isGameEnabled,
      intro_heading: settings.introHeading.trim(),
      intro_subtitle: settings.introSubtitle.trim(),
      intro_speech: settings.introSpeech.trim(),
      starting_jealousy: Math.max(0, Math.min(100, settings.startingJealousy)),
      make_happy_message: settings.makeHappyMessage.trim(),
      random_reactions: settings.randomReactions,
      secret_teaser: settings.secretTeaser.trim(),
      secret_question: settings.secretQuestion.trim(),
      secret_options: settings.secretOptions,
      final_heading: settings.finalHeading.trim(),
      final_subtitle: settings.finalSubtitle.trim(),
      final_paragraphs: settings.finalParagraphs,
      final_closing_line: settings.finalClosingLine.trim(),
      final_hug_button: settings.finalHugButton.trim(),
      final_hug_reply: settings.finalHugReply.trim(),
      final_footer: settings.finalFooter.trim(),
      updated_at: nowIso,
    },
    { onConflict: 'id' }
  );

  if (error) {
    throw new Error(`Failed to save game settings: ${error.message}`);
  }
  return { ...settings, id: 'default', updatedAt: nowIso };
}

/* ============================================================================
 * CONSENTED SESSIONS & RESPONSES
 * ==========================================================================*/
interface SessionRow {
  id: string;
  consent_given: boolean;
  started_at: string;
  completed_at: string | null;
  is_completed: boolean;
  final_jealousy_level: number;
  final_secret_option_label: string | null;
  final_secret_option_text: string | null;
  final_secret_reaction: string | null;
}

interface ResponseRow {
  id: string;
  session_id: string;
  boy_id: string | null;
  question_id: string | null;
  boy_name: string;
  boy_image_url: string;
  question_text: string;
  available_options: { label: string; text: string }[];
  selected_label: string;
  selected_text: string;
  reaction_displayed: string;
  submitted_at: string;
}

export async function listGameSessionsWithResponses(): Promise<{
  configured: boolean;
  sessions: GameSessionWithResponses[];
}> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return { configured: false, sessions: [] };
  }

  const supabase = getSupabaseAdmin();
  const [{ data: sRows, error: sErr }, { data: rRows, error: rErr }] =
    await Promise.all([
      supabase
        .from('love_game_sessions')
        .select('*')
        .order('started_at', { ascending: false }),
      supabase
        .from('love_game_responses')
        .select('*')
        .order('submitted_at', { ascending: true }),
    ]);

  if (sErr) throw new Error(`Failed to load sessions: ${sErr.message}`);
  if (rErr) throw new Error(`Failed to load responses: ${rErr.message}`);

  const respBySession = new Map<string, GameResponseRecord[]>();
  for (const r of (rRows ?? []) as ResponseRow[]) {
    const arr = respBySession.get(r.session_id) ?? [];
    arr.push({
      id: r.id,
      sessionId: r.session_id,
      boyId: r.boy_id,
      questionId: r.question_id,
      boyName: r.boy_name,
      boyImageUrl: r.boy_image_url,
      questionText: r.question_text,
      availableOptions: Array.isArray(r.available_options)
        ? r.available_options
        : [],
      selectedLabel: r.selected_label,
      selectedText: r.selected_text,
      reactionDisplayed: r.reaction_displayed,
      submittedAt: r.submitted_at,
    });
    respBySession.set(r.session_id, arr);
  }

  const sessions: GameSessionWithResponses[] = ((sRows ?? []) as SessionRow[]).map(
    (s) => ({
      id: s.id,
      consentGiven: s.consent_given,
      startedAt: s.started_at,
      completedAt: s.completed_at,
      isCompleted: s.is_completed,
      finalJealousyLevel: s.final_jealousy_level,
      finalSecretOptionLabel: s.final_secret_option_label,
      finalSecretOptionText: s.final_secret_option_text,
      finalSecretReaction: s.final_secret_reaction,
      responses: respBySession.get(s.id) ?? [],
    })
  );

  return { configured: status.fullyConfigured, sessions };
}

export async function deleteGameSession(sessionId: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('love_game_sessions')
    .delete()
    .eq('id', sessionId);
  if (error) {
    throw new Error(`Failed to delete session: ${error.message}`);
  }
}

export async function getAdminOverviewStats(): Promise<{
  configured: boolean;
  missing: string[];
  stats: AdminOverviewStats;
}> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) {
    return {
      configured: false,
      missing: status.missing,
      stats: {
        totalSessions: 0,
        totalQuestionsAnswered: 0,
        totalPictureChallenges: 0,
        totalQuestions: 0,
        totalCompletedGames: 0,
        mostRecentSessionAt: null,
      },
    };
  }

  const supabase = getSupabaseAdmin();
  const [sessionsRes, responsesRes, boysRes, questionsRes] = await Promise.all([
    supabase
      .from('love_game_sessions')
      .select('id, is_completed, started_at')
      .order('started_at', { ascending: false }),
    supabase
      .from('love_game_responses')
      .select('id', { count: 'exact', head: true }),
    supabase
      .from('love_game_boys')
      .select('id', { count: 'exact', head: true }),
    supabase
      .from('love_game_questions')
      .select('id', { count: 'exact', head: true }),
  ]);

  const sessionRows = (sessionsRes.data ?? []) as {
    id: string;
    is_completed: boolean;
    started_at: string;
  }[];

  return {
    configured: status.fullyConfigured,
    missing: status.missing,
    stats: {
      totalSessions: sessionRows.length,
      totalQuestionsAnswered: responsesRes.count ?? 0,
      totalPictureChallenges: boysRes.count ?? 0,
      totalQuestions: questionsRes.count ?? 0,
      totalCompletedGames: sessionRows.filter((s) => s.is_completed).length,
      mostRecentSessionAt: sessionRows[0]?.started_at ?? null,
    },
  };
}

/* ============================================================================
 * GIRLFRIEND GAME RUNTIME HYDRATION & CONSENTED SUBMISSION
 * ==========================================================================*/
export async function getRuntimeGameData(): Promise<{
  configured: boolean;
  settings: GameSettingsData;
  cards: BoyChallengeCard[];
}> {
  const defaults = getDefaultGameSettings();
  const status = getCloudConfigStatus();

  if (!status.supabaseConfigured) {
    return {
      configured: false,
      settings: defaults,
      cards: [],
    };
  }

  try {
    const [{ configured, settings }, boysRes, questionsRes] = await Promise.all([
      getGameSettings(),
      listGameBoys(),
      listGameQuestions(),
    ]);

    const boysById = new Map(boysRes.items.map((b) => [b.id, b]));
    const enabledQuestions = questionsRes.items.filter((q) => q.isEnabled);

    if (enabledQuestions.length === 0) {
      return {
        configured,
        settings,
        cards: [],
      };
    }

    const cards: BoyChallengeCard[] = enabledQuestions.map((q) => {
      const boy = boysById.get(q.boyId);
      return {
        id: q.id,
        boyId: boy?.id,
        sortOrder: q.sortOrder,
        name: boy?.name ?? 'Mystery Boy',
        caption: boy?.caption,
        description: boy?.description ?? '',
        imageUrl: boy?.imageUrl ?? '',
        question: q.questionText,
        isRequired: q.isRequired,
        isEnabled: q.isEnabled,
        options: q.options.map((opt) => ({
          id: opt.id,
          label: opt.optionLabel,
          text: opt.optionText,
          reaction: opt.reactionText,
          expression: opt.expression,
          jealousyDelta: opt.jealousyDelta,
        })),
      };
    });

    return { configured, settings, cards };
  } catch (err) {
    console.warn('[game/state] Unable to load admin-created challenges:', err);
    return {
      configured: false,
      settings: defaults,
      cards: [],
    };
  }
}

export async function createConsentedGameSession(
  startingJealousy: number
): Promise<string | null> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('love_game_sessions')
    .insert({
      consent_given: true,
      final_jealousy_level: startingJealousy,
    })
    .select('id')
    .single();
  if (error || !data) {
    throw new Error(`Failed to start game session: ${error?.message}`);
  }
  return (data as { id: string }).id;
}

export async function saveConsentedGameResponse(payload: {
  sessionId: string;
  boyId?: string;
  questionId?: string;
  boyName: string;
  boyImageUrl: string;
  questionText: string;
  availableOptions: { label: string; text: string }[];
  selectedLabel: string;
  selectedText: string;
  reactionDisplayed: string;
  jealousyLevel: number;
}): Promise<void> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) return;
  const supabase = getSupabaseAdmin();

  const { data: session } = await supabase
    .from('love_game_sessions')
    .select('consent_given')
    .eq('id', payload.sessionId)
    .maybeSingle();

  if (!(session as { consent_given?: boolean } | null)?.consent_given) {
    return;
  }

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  await supabase.from('love_game_responses').insert({
    session_id: payload.sessionId,
    boy_id:
      payload.boyId && uuidPattern.test(payload.boyId) ? payload.boyId : null,
    question_id:
      payload.questionId && uuidPattern.test(payload.questionId)
        ? payload.questionId
        : null,
    boy_name: payload.boyName,
    boy_image_url: payload.boyImageUrl,
    question_text: payload.questionText,
    available_options: payload.availableOptions,
    selected_label: payload.selectedLabel,
    selected_text: payload.selectedText,
    reaction_displayed: payload.reactionDisplayed,
  });

  await supabase
    .from('love_game_sessions')
    .update({ final_jealousy_level: payload.jealousyLevel })
    .eq('id', payload.sessionId);
}

export async function completeConsentedGameSession(payload: {
  sessionId: string;
  finalJealousyLevel: number;
  finalSecretOptionLabel: string;
  finalSecretOptionText: string;
  finalSecretReaction: string;
}): Promise<void> {
  const status = getCloudConfigStatus();
  if (!status.supabaseConfigured) return;
  const supabase = getSupabaseAdmin();

  const { data: session } = await supabase
    .from('love_game_sessions')
    .select('consent_given')
    .eq('id', payload.sessionId)
    .maybeSingle();

  if (!(session as { consent_given?: boolean } | null)?.consent_given) {
    return;
  }

  await supabase
    .from('love_game_sessions')
    .update({
      is_completed: true,
      completed_at: new Date().toISOString(),
      final_jealousy_level: payload.finalJealousyLevel,
      final_secret_option_label: payload.finalSecretOptionLabel,
      final_secret_option_text: payload.finalSecretOptionText,
      final_secret_reaction: payload.finalSecretReaction,
    })
    .eq('id', payload.sessionId);
}
