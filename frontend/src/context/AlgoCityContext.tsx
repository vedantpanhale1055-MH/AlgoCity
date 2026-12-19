import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { getMyCity, submit as submitToServer } from '../lib/cityApi';
import { runProblemJudge } from '../utils/judge';
import {
  INITIAL_BADGES,
  INITIAL_BUILDINGS,
  INITIAL_DISTRICTS,
  INITIAL_GHOSTS,
  INITIAL_LINES,
  PROBLEMS,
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
  recordSubmission: (slug: string, result: JudgeResult, code: string, language: Language) => void;
  builders: PublicBuilder[];
  cheeredHandles: Record<string, boolean>;
  toggleCheer: (handle: string) => void;
  shareOpen: boolean;
  setShareOpen: (open: boolean) => void;
  replayOpen: boolean;
  setReplayOpen: (open: boolean) => void;
  judgeOfflineDemo: boolean;
  setJudgeOfflineDemo: (offline: boolean) => void;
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
  const [activeDistrictId, setActiveDistrictId] = useState<DistrictId | null>('graph');
  const [shareOpen, setShareOpen] = useState(false);
  const [replayOpen, setReplayOpen] = useState(false);
  const [judgeOfflineDemo, setJudgeOfflineDemo] = useState(false);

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
      const saved = state.codeDrafts[slug]?.[lang];
      if (saved !== undefined) return saved;
      const problem = PROBLEMS.find((p) => p.slug === slug);
      if (!problem) return '';
      return lang === 'Python 3' ? problem.starterPython : problem.starterJs;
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

  // Applies a passing result to local city state. fromServer = hydrating saved progress (no upgrade count).
  const applyResult = useCallback(
    (slug: string, result: JudgeResult, code: string, language: Language, fromServer = false) => {
      if (!result.passed) return;
      const problem = PROBLEMS.find((p) => p.slug === slug);
      if (!problem) return;

      setState((prev) => {
        const existingIdx = prev.buildings.findIndex(
          (b) => b.slug === slug || b.id === problem.buildingId
        );
        let nextBuildings = [...prev.buildings];
        let nextGhosts = [...prev.ghosts];
        let nextLines = [...prev.lines];
        let nextDistricts = [...prev.districts];
        let nextBadges = [...prev.badges];
        let nextUpgrades = prev.upgradesCount;
        let nextDailyCompleted = prev.dailyCompleted;
        let newlySelectedId = problem.buildingId;

        if (slug === 'course-schedule-ii') {
          nextDailyCompleted = true;
        }

        if (existingIdx >= 0) {
          const prevB = nextBuildings[existingIdx];
          const upgraded = prevB.tier !== result.tierAchieved;
          if (upgraded && !fromServer) nextUpgrades += 1;

          nextBuildings[existingIdx] = {
            ...prevB,
            tier: result.tierAchieved,
            runtime: `${result.runtimeMs} ms`,
            memory: result.memoryMb,
            complexity: result.complexity,
            date: 'Dec 10',
            story: upgraded
              ? `Upgraded to ${result.tierAchieved} tier with ${result.complexity} complexity.`
              : `Verified ${result.complexity} solution passing all ${result.totalCount} cases.`,
            codeAfter: language === 'Python 3' ? code : prevB.codeAfter,
            codeJs: language === 'JavaScript' ? code : prevB.codeJs,
            height:
              result.tierAchieved === 'Landmark'
                ? 135
                : result.tierAchieved === 'Skyscraper'
                  ? 150
                  : result.tierAchieved === 'Tower'
                    ? 110
                    : 52,
          };
          newlySelectedId = prevB.id;
        } else {
          // Promote ghost plot or place new building in its district!
          const ghostIdx = nextGhosts.findIndex((g) => g.slug === slug);
          const ghost = ghostIdx >= 0 ? nextGhosts[ghostIdx] : null;
          if (ghostIdx >= 0) {
            nextGhosts.splice(ghostIdx, 1);
          }

          const coordsBySlug: Record<string, { cx: number; cy: number }> = {
            'course-schedule-ii': { cx: 555, cy: 425 },
            'word-ladder': { cx: 675, cy: 380 },
            'merge-intervals': { cx: 790, cy: 325 },
          };
          const coords = ghost
            ? { cx: ghost.cx, cy: ghost.cy }
            : coordsBySlug[slug] ?? { cx: 495, cy: 405 };

          const newBuilding: Building = {
            id: problem.buildingId,
            slug: problem.slug,
            name: problem.buildsName,
            tier: result.tierAchieved,
            districtId: problem.districtId,
            problemTitle: problem.title,
            runtime: `${result.runtimeMs} ms`,
            memory: result.memoryMb,
            complexity: result.complexity,
            date: 'Dec 10',
            story: `Constructed ${problem.buildsName} with an optimal ${result.complexity} solution.`,
            codeAfter: language === 'Python 3' ? code : problem.optimalPython,
            codeBefore: '# Initial submission',
            codeJs: language === 'JavaScript' ? code : problem.optimalJs,
            isPublic: prev.settings.defaultCodeVisibility,
            builtOn: slug === 'word-ladder' ? ['dijkstra'] : slug === 'course-schedule-ii' ? ['bfs-tower'] : [],
            ledTo: [],
            isNewlyBuilt: true,
            cx: coords.cx,
            cy: coords.cy,
            height:
              result.tierAchieved === 'Landmark'
                ? 130
                : result.tierAchieved === 'Skyscraper'
                  ? 145
                  : 100,
            colorScheme: problem.districtId === 'greedy' ? 'green' : 'primary',
          };

          nextBuildings.push(newBuilding);
          newlySelectedId = newBuilding.id;

          if (slug === 'course-schedule-ii') {
            nextLines.push({
              id: 'topo-link',
              fromId: 'bfs-tower',
              toId: newBuilding.id,
              x1: 535,
              y1: 365,
              x2: coords.cx,
              y2: coords.cy,
              kind: 'optimal',
              badge: 'Optimal path',
              title: 'BFS Tower → Topological Tower',
              desc: "Kahn's in-degree BFS extends unweighted traversal into DAG dependency scheduling.",
              label: 'O(V + E)',
              labelX: 500,
              labelY: 392,
            });
          } else if (slug === 'word-ladder') {
            nextLines.push({
              id: 'ladder-link',
              fromId: 'dijkstra',
              toId: newBuilding.id,
              x1: 620,
              y1: 330,
              x2: coords.cx,
              y2: coords.cy,
              kind: 'optimal',
              badge: 'Optimal path',
              title: 'Dijkstra Skyscraper → Bidirectional Spire',
              desc: 'Two-ended frontier search shrinks exponential branching in unweighted word graphs.',
            });
          }

          nextDistricts = nextDistricts.map((d) => {
            if (d.id !== problem.districtId) return d;
            const nextSolved = Math.min(d.totalPlots, d.solvedCount + 1);
            const remaining = d.totalPlots - nextSolved;
            return {
              ...d,
              solvedCount: nextSolved,
              isFogged: false,
              subtitle:
                remaining === 0
                  ? `Complete · ${problem.buildsName}`
                  : d.id === 'greedy'
                    ? 'Fog cleared · Growing'
                    : `${remaining} empty plots left`,
            };
          });

          if (slug === 'merge-intervals') {
            nextBadges = nextBadges.map((b) =>
              b.id === 'fog-clearer'
                ? { ...b, icon: 'cloud_done', earnedDate: 'Dec 10', lockedHint: undefined }
                : b
            );
          }
        }

        setSelectedBuildingId(newlySelectedId);
        return {
          ...prev,
          buildings: nextBuildings,
          ghosts: nextGhosts,
          lines: nextLines,
          districts: nextDistricts,
          badges: nextBadges,
          upgradesCount: nextUpgrades,
          dailyCompleted: nextDailyCompleted,
        };
      });
    },
    []
  );

  // Local update, then save to the server when signed in.
  const recordSubmission = useCallback(
    (slug: string, result: JudgeResult, code: string, language: Language) => {
      if (!result.passed) return;
      applyResult(slug, result, code, language);
      if (!auth.user) return;
      const problem = PROBLEMS.find((p) => p.slug === slug);
      if (!problem) return;
      submitToServer({
        problemId: slug,
        technique: problem.buildsName,
        language,
        code,
        tier: TIER_RANK[result.tierAchieved],
      }).catch(() => {
        // Offline / API down: local city still updated.
      });
    },
    [applyResult, auth.user]
  );

  // Load saved progress once per signed-in user.
  const hydratedFor = useRef<string | null>(null);
  useEffect(() => {
    const uid = auth.user?.id;
    if (!uid || hydratedFor.current === uid) return;
    hydratedFor.current = uid;
    getMyCity()
      .then(({ buildings: saved }) => {
        saved.forEach((row) => {
          const problem = PROBLEMS.find((p) => p.slug === row.problemId);
          if (!problem) return;
          const serverTier = TIER_BY_RANK[row.bestTier - 1];
          if (!serverTier) return;
          const local = stateRef.current.buildings.find((b) => b.slug === problem.slug);
          if (local && TIER_RANK[local.tier] >= row.bestTier) return;
          const base = runProblemJudge(problem, problem.optimalPython, 'Python 3');
          applyResult(problem.slug, { ...base, passed: true, tierAchieved: serverTier }, problem.optimalPython, 'Python 3', true);
        });
      })
      .catch(() => {
        hydratedFor.current = null;
      });
  }, [auth.user?.id, applyResult]);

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
        recordSubmission,
        builders: state.builders,
        cheeredHandles: state.cheeredHandles,
        toggleCheer,
        shareOpen,
        setShareOpen,
        replayOpen,
        setReplayOpen,
        judgeOfflineDemo,
        setJudgeOfflineDemo,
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