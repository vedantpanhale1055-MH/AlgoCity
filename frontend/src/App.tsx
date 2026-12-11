/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShareDialogModal } from './components/ShareDialogModal';
import { TimelapseReplayOverlay } from './components/TimelapseReplayOverlay';
import { AlgoCityProvider, useAlgoCity } from './context/AlgoCityContext';
import { AuthProvider } from './context/AuthContext';
import { BadgesPage } from './pages/BadgesPage';
import { DailyChallengePage } from './pages/DailyChallengePage';
import { LandingPage } from './pages/LandingPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { MyCityPage } from './pages/MyCityPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProblemListPage } from './pages/ProblemListPage';
import { ProblemWorkspacePage } from './pages/ProblemWorkspacePage';
import { PublicCityPage } from './pages/PublicCityPage';
import { SettingsPage } from './pages/SettingsPage';
import { SystemPages } from './pages/SystemPages';

const RouteView: React.FC = () => {
  const { route } = useAlgoCity();
  const normalized = route.replace(/\/+$/, '') || '/';

  if (normalized === '/') return <LandingPage />;
  if (normalized === '/onboarding') return <OnboardingPage />;
  if (normalized === '/city') return <MyCityPage />;
  if (normalized === '/problems') return <ProblemListPage />;
  if (normalized.startsWith('/problems/')) {
    const slug = normalized.slice('/problems/'.length);
    return <ProblemWorkspacePage slug={slug} />;
  }
  if (normalized === '/daily') return <DailyChallengePage />;
  if (normalized === '/leaderboard') return <LeaderboardPage />;
  if (normalized === '/badges') return <BadgesPage />;
  if (normalized === '/settings') return <SettingsPage />;
  if (normalized.startsWith('/u/')) {
    const handle = normalized.slice('/u/'.length);
    return <PublicCityPage handle={handle} />;
  }

  return <SystemPages />;
};

export default function App() {
  return (
    <AuthProvider>
      <AlgoCityProvider>
        <RouteView />
        <ShareDialogModal />
        <TimelapseReplayOverlay />
      </AlgoCityProvider>
    </AuthProvider>
  );
}