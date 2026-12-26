import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import {
  INITIAL_BADGES,
  INITIAL_BUILDINGS,
  INITIAL_DISTRICTS,
  INITIAL_GHOSTS,
  INITIAL_LINES,
  PUBLIC_BUILDERS,
} from '../data/cityData';
import {
  BadgeItem,
  Building,
  BuildingTier,
  ConnectionLine,
  District,
  DistrictId,
  GhostPlot,
  JudgeResult,
  Language,
  PublicBuilder,
} from '../types/algocity';

export interface UserSettings {
  displayName: string;
  handle: string;
  initials: string;
  preferredLanguage: Language;
  goal: 'interview' | 'learning';
  publicCityEnabled: boolean;
  defaultCodeVisibility: boolean;
  dailyReminder: boolean;
}

interface PersistedState {
  darkMode: boolean;
  isSignedIn: boolean;
  settings: UserSettings;
  districts: District[];
  buildings: Building[];
  ghosts: GhostPlot[];
  lines: ConnectionLine[];
  badges: BadgeItem[];
  streakDays: number;
  upgradesCount: number;
  dailyCompleted: boolean;
  codeDrafts: Record<string, Partial<Record<Language, string>>>;
  cheeredHandles: Record<string, boolean>;
  builders: PublicBuilder[];
}

const STORAGE_KEY = 'algocity_state_v2';

const TIER_RANK: Record<BuildingTier, number> = { Hut: 1, House: 2, Tower: 3, Skyscraper: 4, Landmark: 5 };
const TIER_BY_RANK: BuildingTier[] = ['Hut', 'House', 'Tower', 'Skyscraper', 'Landmark'];

const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'Demo Builder',
  handle: 'demo',
  initials: 'DB',
  preferredLanguage: 'Python 3',
  goal: 'interview',
  publicCityEnabled: true,
  defaultCodeVisibility: true,
  dailyReminder: false,
};

function getInitialPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.buildings && parsed.districts) {
        return {
          darkMode: Boolean(parsed.darkMode),
          isSignedIn: parsed.isSignedIn ?? true,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
          districts: parsed.districts,
          buildings: parsed.buildings,
          ghosts: parsed.ghosts ?? INITIAL_GHOSTS,
          lines: parsed.lines ?? INITIAL_LINES,
          badges: parsed.badges ?? INITIAL_BADGES,
          streakDays: parsed.streakDays ?? 12,
          upgradesCount: parsed.upgradesCount ?? 9,
          dailyCompleted: Boolean(parsed.dailyCompleted),
          codeDrafts: parsed.codeDrafts ?? {},
          cheeredHandles: parsed.cheeredHandles ?? {},
          builders: parsed.builders ?? PUBLIC_BUILDERS,
        };
      }
    }
  } catch {
    // Fall back to defaults
  }

  return {
    darkMode: false,
    isSignedIn: true,
    settings: DEFAULT_SETTINGS,
    districts: INITIAL_DISTRICTS,
    buildings: INITIAL_BUILDINGS,
    ghosts: INITIAL_GHOSTS,
    lines: INITIAL_LINES,
    badges: INITIAL_BADGES,
    streakDays: 12,
    upgradesCount: 9,
    dailyCompleted: false,
    codeDrafts: {},
    cheeredHandles: {},
    builders: PUBLIC_BUILDERS,
  };
}

interface AlgoCityContextValue {
  route: string;
  navigate: (to: string) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
  settings: UserSettings;
  updateSettings: (patch: Partial<UserSettings>) => void;
  districts: District[];
  buildings: Building[];
  ghosts: GhostPlot[];
  lines: ConnectionLine[];
  badges: BadgeItem[];
  streakDays: number;
  totalBuildingsCount: number;
  upgradesCount: number;
  dailyCompleted: boolean;
  selectedBuildingId: string;
  setSelectedBuildingId: (id: string) => void;
  activeDistrictId: DistrictId | null;
  setActiveDistrictId: (id: DistrictId | null) => void;
  toggleBuildingVisibility: (buildingId: string) => void;
  getCodeDraft: (slug: string, lang: Language) => string;
  saveCodeDraft: (slug: string, lang: Language, code: string) => void;
  builders: PublicBuilder[];
  cheeredHandles: Record<string, boolean>;
  toggleCheer: (handle: string) => void;
  shareOpen: boolean;
  setShareOpen: (open: boolean) => void;
  replayOpen: boolean;
  setReplayOpen: (open: boolean) => void;
  resetAllData: () => void;
}

const AlgoCityContext = createContext<AlgoCityContextValue | null>(null);

export const AlgoCityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  const [state, setState] = useState<PersistedState>(getInitialPersistedState);
  const [route, setRoute] = useState<string>(() => {
    const path = window.location.pathname || '/';
    return path === '' ? '/' : path;
  });
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>('bfs-tower');
  const [activeDistrictId, setActiveDistrictId] = useState<DistrictId | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);

  const stateRef = useRef(state);
  stateRef.current = state;

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Handle browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('#')) {
      const id = to.slice(1);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const targetPath = to.startsWith('/') ? to : `/${to}`;
    window.history.pushState({}, '', targetPath);
    setRoute(targetPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const signIn = useCallback(() => {
    setState((prev) => ({ ...prev, isSignedIn: true }));
  }, []);

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, isSignedIn: false }));
    navigate('/');
  }, [navigate]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const toggleBuildingVisibility = useCallback((buildingId: string) => {
    setState((prev) => ({
      ...prev,
      buildings: prev.buildings.map((b) =>
        b.id === buildingId ? { ...b, isPublic: !b.isPublic } : b
      ),
    }));
  }, []);

  const getCodeDraft = useCallback(
    (slug: string, lang: Language) => {
      return state.codeDrafts[slug]?.[lang] ?? '';
    },
    [state.codeDrafts]
  );

  const saveCodeDraft = useCallback((slug: string, lang: Language, code: string) => {
    setState((prev) => ({
      ...prev,
      codeDrafts: {
        ...prev.codeDrafts,
        [slug]: {
          ...(prev.codeDrafts[slug] ?? {}),
          [lang]: code,
        },
      },
    }));
  }, []);

  const toggleCheer = useCallback((handle: string) => {
    setState((prev) => {
      const currentlyCheered = Boolean(prev.cheeredHandles[handle]);
      const nextBuilders = prev.builders.map((b) =>
        b.handle === handle
          ? { ...b, cheers: b.cheers + (currentlyCheered ? -1 : 1) }
          : b
      );
      return {
        ...prev,
        cheeredHandles: {
          ...prev.cheeredHandles,
          [handle]: !currentlyCheered,
        },
        builders: nextBuilders,
      };
    });
  }, []);

  const resetAllData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      darkMode: false,
      isSignedIn: false,
      settings: DEFAULT_SETTINGS,
      districts: INITIAL_DISTRICTS,
      buildings: INITIAL_BUILDINGS,
      ghosts: INITIAL_GHOSTS,
      lines: INITIAL_LINES,
      badges: INITIAL_BADGES,
      streakDays: 12,
      upgradesCount: 9,
      dailyCompleted: false,
      codeDrafts: {},
      cheeredHandles: {},
      builders: PUBLIC_BUILDERS,
    });
    navigate('/');
  }, [navigate]);

  // Sum of base 24 buildings plus any newly spawned ones beyond initial 5
  const totalBuildingsCount = 24 + Math.max(0, state.buildings.length - INITIAL_BUILDINGS.length);

  return (
    <AlgoCityContext.Provider
      value={{
        route,
        navigate,
        darkMode: state.darkMode,
        toggleDarkMode,
        isSignedIn: state.isSignedIn,
        signIn,
        signOut,
        settings: state.settings,
        updateSettings,
        districts: state.districts,
        buildings: state.buildings,
        ghosts: state.ghosts,
        lines: state.lines,
        badges: state.badges,
        streakDays: state.streakDays,
        totalBuildingsCount,
        upgradesCount: state.upgradesCount,
        dailyCompleted: state.dailyCompleted,
        selectedBuildingId,
        setSelectedBuildingId,
        activeDistrictId,
        setActiveDistrictId,
        toggleBuildingVisibility,
        getCodeDraft,
        saveCodeDraft,
        builders: state.builders,
        cheeredHandles: state.cheeredHandles,
        toggleCheer,
        shareOpen,
        setShareOpen,
        replayOpen,
        setReplayOpen,
        resetAllData,
      }}
    >
      {children}
    </AlgoCityContext.Provider>
  );
};

export function useAlgoCity(): AlgoCityContextValue {
  const ctx = useContext(AlgoCityContext);
  if (!ctx) {
    throw new Error('useAlgoCity must be used inside AlgoCityProvider');
  }
  return ctx;
}