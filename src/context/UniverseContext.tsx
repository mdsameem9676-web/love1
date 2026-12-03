import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  checkAuthSession,
  fetchProtectedUniverse,
  logoutSession,
} from '../services/api';
import {
  fetchMemoriesFromCloud,
  persistMemoryInSupabase,
  removeMemoryFromCloud,
  uploadMediaToVercelBlob,
} from '../services/memoryService';
import type {
  LoveUniverseConfig,
  MemoryItem,
  MemoryMediaType,
} from '../types/universe';

export type UniverseStage =
  | 'checking'
  | 'locked'
  | 'welcome'
  | 'love-question'
  | 'universe';

export type UniverseSectionId =
  | 'home'
  | 'memories'
  | 'reasons'
  | 'jealousy'
  | 'locker'
  | 'final-letter';

const VALID_SECTIONS: Set<string> = new Set<UniverseSectionId>([
  'home',
  'memories',
  'reasons',
  'jealousy',
  'locker',
  'final-letter',
]);

interface ProgressState {
  revealedReasonIds: string[];
  unlockedSecretIds: string[];
  exploredJealousyIds: string[];
  hugsSent: number;
  lastSection: UniverseSectionId;
  completedIntro: boolean;
}

const PROGRESS_STORAGE_KEY = 'my_love_universe_progress_v2';

const DEFAULT_PROGRESS: ProgressState = {
  revealedReasonIds: [],
  unlockedSecretIds: [],
  exploredJealousyIds: [],
  hugsSent: 0,
  lastSection: 'home',
  completedIntro: false,
};

function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const lastSection =
      parsed.lastSection && VALID_SECTIONS.has(parsed.lastSection)
        ? (parsed.lastSection as UniverseSectionId)
        : 'home';
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      lastSection,
      revealedReasonIds: Array.isArray(parsed.revealedReasonIds)
        ? parsed.revealedReasonIds
        : [],
      unlockedSecretIds: Array.isArray(parsed.unlockedSecretIds)
        ? parsed.unlockedSecretIds
        : [],
      exploredJealousyIds: Array.isArray(parsed.exploredJealousyIds)
        ? parsed.exploredJealousyIds
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

interface UniverseContextValue {
  stage: UniverseStage;
  setStage: (stage: UniverseStage) => void;
  activeSection: UniverseSectionId;
  navigateToSection: (section: UniverseSectionId) => void;
  config: LoveUniverseConfig | null;
  loadingConfig: boolean;
  configError: string | null;
  loadAuthenticatedUniverse: (initialStage?: UniverseStage) => Promise<void>;
  lockUniverse: () => Promise<void>;
  memories: MemoryItem[];
  memoriesLoading: boolean;
  memoriesLoadError: string | null;
  cloudConfigured: boolean;
  missingCloudVars: string[];
  saveMemoryWithOptionalUpload: (
    draft: Omit<MemoryItem, 'mediaUrl' | 'mediaType'> & {
      mediaUrl?: string;
      mediaType?: MemoryMediaType;
    },
    pendingFile?: { file: File; mediaType: MemoryMediaType } | null,
    isEdit?: boolean,
    onProgress?: (percent: number) => void
  ) => Promise<MemoryItem>;
  deleteMemoryItem: (memory: MemoryItem) => Promise<void>;
  refreshMemories: () => Promise<void>;
  progress: ProgressState;
  markReasonRevealed: (id: string) => void;
  markSecretUnlocked: (id: string) => void;
  markJealousyExplored: (id: string) => void;
  incrementHugs: () => void;
  completeIntroFlow: (targetSection?: UniverseSectionId) => void;
  ambientEffectsEnabled: boolean;
  setAmbientEffectsEnabled: (enabled: boolean) => void;
}

const UniverseContext = createContext<UniverseContextValue | null>(null);
export { UniverseContext };

export const UniverseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [stage, setStage] = useState<UniverseStage>('checking');
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<UniverseSectionId>(
    () => loadProgress().lastSection
  );
  const [config, setConfig] = useState<LoveUniverseConfig | null>(null);
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memoriesLoading, setMemoriesLoading] = useState(false);
  const [memoriesLoadError, setMemoriesLoadError] = useState<string | null>(
    null
  );
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [missingCloudVars, setMissingCloudVars] = useState<string[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);
  const [ambientEffectsEnabled, setAmbientEffectsEnabled] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const loadMemoriesState = useCallback(async (defaults: MemoryItem[]) => {
    setMemoriesLoading(true);
    setMemoriesLoadError(null);
    try {
      const res = await fetchMemoriesFromCloud();
      setCloudConfigured(res.configured);
      setMissingCloudVars(res.missing);
      setMemories(res.items.length > 0 || res.configured ? res.items : defaults);
    } catch (err) {
      setMemoriesLoadError(
        err instanceof Error
          ? err.message
          : 'Failed to load memories from Supabase.'
      );
      setMemories(defaults);
    } finally {
      setMemoriesLoading(false);
    }
  }, []);

  const loadAuthenticatedUniverse = useCallback(
    async (nextStage?: UniverseStage) => {
      setLoadingConfig(true);
      setConfigError(null);
      try {
        const fetched = await fetchProtectedUniverse();
        setConfig(fetched);
        await loadMemoriesState(fetched.memories);
        if (nextStage) {
          setStage(nextStage);
        } else {
          setStage(progress.completedIntro ? 'universe' : 'welcome');
        }
      } catch (err) {
        setConfigError(
          err instanceof Error ? err.message : 'Unable to load universe'
        );
        setStage('locked');
      } finally {
        setLoadingConfig(false);
      }
    },
    [loadMemoriesState, progress.completedIntro]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await checkAuthSession();
        if (!mounted) return;
        if (session.authenticated) {
          await loadAuthenticatedUniverse();
        } else {
          setStage('locked');
        }
      } catch {
        if (mounted) {
          setStage('locked');
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadAuthenticatedUniverse]);

  const refreshMemories = useCallback(async () => {
    if (!config) return;
    await loadMemoriesState(config.memories);
  }, [config, loadMemoriesState]);

  const saveMemoryWithOptionalUpload = useCallback(
    async (
      draft: Omit<MemoryItem, 'mediaUrl' | 'mediaType'> & {
        mediaUrl?: string;
        mediaType?: MemoryMediaType;
      },
      pendingFile?: { file: File; mediaType: MemoryMediaType } | null,
      isEdit = false,
      onProgress?: (percent: number) => void
    ): Promise<MemoryItem> => {
      let mediaUrl = draft.mediaUrl ?? '';
      let mediaType: MemoryMediaType = draft.mediaType ?? 'image';
      let blobPathname = draft.blobPathname;

      if (pendingFile) {
        const uploaded = await uploadMediaToVercelBlob(
          pendingFile.file,
          pendingFile.mediaType,
          onProgress
        );
        mediaUrl = uploaded.mediaUrl;
        mediaType = uploaded.mediaType;
        blobPathname = uploaded.blobPathname;
      }

      const fullMemory: MemoryItem = {
        ...draft,
        mediaUrl,
        mediaType,
        blobPathname,
      };

      const saved = await persistMemoryInSupabase(fullMemory, isEdit);
      setMemories((prev) => {
        const exists = prev.some((m) => m.id === saved.id);
        if (exists) {
          return prev.map((m) => (m.id === saved.id ? saved : m));
        }
        return [saved, ...prev];
      });
      return saved;
    },
    []
  );

  const deleteMemoryItem = useCallback(async (memory: MemoryItem) => {
    await removeMemoryFromCloud(memory.id);
    setMemories((prev) => prev.filter((m) => m.id !== memory.id));
  }, []);

  const navigateToSection = useCallback((section: UniverseSectionId) => {
    setActiveSection(section);
    setProgress((prev) => ({ ...prev, lastSection: section }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const completeIntroFlow = useCallback(
    (targetSection: UniverseSectionId = 'home') => {
      setProgress((prev) => ({
        ...prev,
        completedIntro: true,
        lastSection: targetSection,
      }));
      setActiveSection(targetSection);
      setStage('universe');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const lockUniverse = useCallback(async () => {
    await logoutSession();
    setConfig(null);
    setMemories([]);
    setStage('locked');
  }, []);

  const markReasonRevealed = useCallback((id: string) => {
    setProgress((prev) =>
      prev.revealedReasonIds.includes(id)
        ? prev
        : { ...prev, revealedReasonIds: [...prev.revealedReasonIds, id] }
    );
  }, []);

  const markSecretUnlocked = useCallback((id: string) => {
    setProgress((prev) =>
      prev.unlockedSecretIds.includes(id)
        ? prev
        : { ...prev, unlockedSecretIds: [...prev.unlockedSecretIds, id] }
    );
  }, []);

  const markJealousyExplored = useCallback((id: string) => {
    setProgress((prev) =>
      prev.exploredJealousyIds.includes(id)
        ? prev
        : {
            ...prev,
            exploredJealousyIds: [...prev.exploredJealousyIds, id],
          }
    );
  }, []);

  const incrementHugs = useCallback(() => {
    setProgress((prev) => ({ ...prev, hugsSent: prev.hugsSent + 1 }));
  }, []);

  return (
    <UniverseContext.Provider
      value={{
        stage,
        setStage,
        activeSection,
        navigateToSection,
        config,
        loadingConfig,
        configError,
        loadAuthenticatedUniverse,
        lockUniverse,
        memories,
        memoriesLoading,
        memoriesLoadError,
        cloudConfigured,
        missingCloudVars,
        saveMemoryWithOptionalUpload,
        deleteMemoryItem,
        refreshMemories,
        progress,
        markReasonRevealed,
        markSecretUnlocked,
        markJealousyExplored,
        incrementHugs,
        completeIntroFlow,
        ambientEffectsEnabled,
        setAmbientEffectsEnabled,
      }}
    >
      {children}
    </UniverseContext.Provider>
  );
};

export function useUniverse(): UniverseContextValue {
  const ctx = useContext(UniverseContext);
  if (!ctx) {
    throw new Error('useUniverse must be used inside UniverseProvider');
  }
  return ctx;
}
