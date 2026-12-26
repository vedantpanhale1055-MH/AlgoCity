import React, { useEffect } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';

// Only redirect on the first visit of a page load, so the logo and Back still reach this page.
let autoRedirected = false;

export const LandingPage: React.FC = () => {
  const { navigate, signIn, darkMode, toggleDarkMode } = useAlgoCity();

  const auth = useAuth();

  useEffect(() => {
    if (auth.loading || autoRedirected) return;
    autoRedirected = true;
    if (auth.user) navigate('/city');
  }, [auth.loading, auth.user, navigate]);

  const signInLabel = auth.user ? 'Go to my city' : 'Sign in with GitHub';

  const handleGitHubSignIn = () => {
    if (auth.user) {
      navigate('/city');
      return;
    }
    // Real GitHub login when a backend is configured; demo onboarding otherwise.
    if (auth.available) {
      auth.signIn();
      return;
    }
    signIn();
    navigate('/onboarding');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      {/* Landing Top Nav */}
      <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-4 xl:px-6 h-12 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                location_city
              </span>
            </span>
            <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              AlgoCity
            </span>
          </button>

          <nav aria-label="Landing" className="hidden md:flex items-center gap-6">
            <a
              href="#how-it-works"
              className="text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#skyline"
              className="text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap shrink-0"
            >
              The skyline
            </a>
            <a
              href="#live-city"
              className="text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap shrink-0"
            >
              Live city
            </a>
            <button
              type="button"
              onClick={() => navigate('/city')}
              className="text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap shrink-0"
            >
              My City
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleGitHubSignIn}
              className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <span>{signInLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 xl:px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col gap-4">
            <h1 className="text-[32px] md:text-[40px] leading-[1.2] tracking-[-0.5px] font-semibold text-light-on-background dark:text-dark-on-background text-balance">
              Build a city from your code.
            </h1>
            <p className="text-[16px] leading-6 text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              Every algorithm you solve constructs a building in its district. Optimize your complexity to upgrade huts into skyscrapers, unlock golden landmarks, and watch your skyline grow.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleGitHubSignIn}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  code
                </span>
                <span>{signInLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/u/maya_codes')}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap shrink-0"
              >
                <span>See an example city</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
            <p className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Supports Python &amp; JavaScript · No streaks lost when you rest
            </p>
          </div>

          {/* Hero Visual: Looping Miniature City */}
          <div className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-sm">
            <svg viewBox="0 0 480 340" className="w-full h-auto" role="img" aria-label="Miniature animated AlgoCity skyline">
              <polygon
                points="40,220 240,120 440,220 240,320"
                className="fill-light-background dark:fill-dark-background stroke-light-outline dark:stroke-dark-outline"
                strokeWidth="1.5"
              />
              {/* Pulsing Gold & Green Lines */}
              <path
                d="M 160,220 L 240,190 L 320,225"
                className="stroke-light-gold-line dark:stroke-dark-gold-line line-pulse"
                strokeWidth="3"
                fill="none"
              />
              <path
                d="M 240,190 L 250,255"
                className="stroke-light-green-line dark:stroke-dark-green-line line-pulse"
                strokeWidth="2.5"
                fill="none"
              />
              {/* Building Left: House */}
              <g>
                <polygon
                  points="140,220 160,230 160,180 140,170"
                  className="fill-light-surface-container-high dark:fill-dark-surface-container-high stroke-light-outline dark:stroke-dark-outline"
                  strokeWidth="1"
                />
                <polygon
                  points="160,230 180,220 180,170 160,180"
                  className="fill-light-surface-container dark:fill-dark-surface-container stroke-light-outline dark:stroke-dark-outline"
                  strokeWidth="1"
                />
                <polygon
                  points="138,170 160,154 182,170 160,180"
                  className="fill-light-warning dark:fill-dark-warning opacity-85"
                />
              </g>
              {/* Building Center: Landmark Spire */}
              <g className="building-rise">
                <polygon
                  points="216,192 240,204 240,94 216,82"
                  className="fill-light-primary dark:fill-dark-primary"
                />
                <polygon
                  points="240,204 264,192 264,82 240,94"
                  className="fill-light-accent dark:fill-dark-accent opacity-85"
                />
                <polygon
                  points="216,82 240,70 264,82 240,94"
                  className="fill-light-gold-line dark:fill-dark-gold-line"
                />
                <polygon
                  points="233,76 240,48 247,76"
                  className="fill-light-gold-line dark:fill-dark-gold-line"
                />
                <rect x="224" y="110" width="6" height="8" rx="1" className="fill-window-lit" />
                <rect x="224" y="130" width="6" height="8" rx="1" className="fill-window-lit" />
                <rect x="248" y="110" width="6" height="8" rx="1" className="fill-window-lit" />
              </g>
              {/* Building Right: Tower */}
              <g>
                <polygon
                  points="300,225 320,235 320,145 300,135"
                  className="fill-light-green-line dark:fill-dark-green-line"
                />
                <polygon
                  points="320,235 340,225 340,135 320,145"
                  className="fill-light-success dark:fill-dark-success opacity-85"
                />
                <polygon
                  points="300,135 320,125 340,135 320,145"
                  className="fill-light-surface dark:fill-dark-surface stroke-light-green-line dark:stroke-dark-green-line"
                  strokeWidth="1"
                />
                <rect x="307" y="154" width="5" height="7" rx="1" className="fill-window-lit" />
                <rect x="307" y="172" width="5" height="7" rx="1" className="fill-window-lit" />
              </g>
              {/* Ghost Plot */}
              <polygon
                points="232,255 250,246 268,255 250,264"
                className="fill-light-fog dark:fill-dark-fog opacity-70 stroke-light-grey-line dark:stroke-dark-grey-line"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </svg>
          </div>
        </section>

        {/* Section: How it works */}
        <section
          id="how-it-works"
          className="bg-light-surface dark:bg-dark-surface border-y border-light-outline-variant dark:border-dark-outline-variant py-12"
        >
          <div className="max-w-6xl mx-auto px-4 xl:px-6 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
                How it works
              </h2>
              <p className="text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Turn practice into a living map of what you know.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              <article className="h-full rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    terminal
                  </span>
                </span>
                <h3 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  1. Solve
                </h3>
                <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Write Python or JavaScript in a clean workspace with instant test cases and complexity benchmarks.
                </p>
              </article>

              <article className="h-full rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    domain_add
                  </span>
                </span>
                <h3 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  2. Build
                </h3>
                <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Each accepted solution spawns a building in its district. Faster solutions upgrade huts into landmarks connected by gold lines.
                </p>
              </article>

              <article className="h-full rounded-xl bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    share
                  </span>
                </span>
                <h3 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  3. Share
                </h3>
                <p className="text-[14px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Publish your interactive city URL to showcase your optimization stories and problem-solving depth.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Section: Not a checklist. A skyline. */}
        <section id="skyline" className="max-w-6xl mx-auto px-4 xl:px-6 py-12 flex flex-col gap-6">
          <div className="flex flex-col gap-1 max-w-2xl">
            <h2 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Not a checklist. A skyline.
            </h2>
            <p className="text-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Flat counters forget how you grew. AlgoCity highlights your breakthroughs and connects related ideas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-3">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-wider">
                Before · Static list
              </span>
              <div className="p-4 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                <span className="font-mono text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  312 / 1500 solved
                </span>
                <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  20.8%
                </span>
              </div>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Every problem looks identical, optimizations are invisible, and missed days reset your motivation.
              </p>
            </div>

            <div className="rounded-xl bg-light-surface dark:bg-dark-surface border border-light-primary dark:border-dark-primary p-6 flex flex-col gap-3">
              <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary tracking-wider">
                After · Living city
              </span>
              <div className="p-4 rounded bg-light-primary-container dark:bg-dark-primary-container flex flex-wrap items-center justify-between gap-2">
                <span className="text-[16px] font-semibold text-light-on-primary-container dark:text-dark-on-primary-container">
                  4 Districts · 3 Landmarks · 19 Upgrades
                </span>
                <span className="font-mono text-[12px] text-light-on-primary-container dark:text-dark-on-primary-container tabular-nums">
                  O(n²) → O(n)
                </span>
              </div>
              <p className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
                Built districts stay forever. Unsolved topics wait gently under fog until you are ready to explore them.
              </p>
            </div>
          </div>
        </section>

        {/* Sample Public City Embed */}
        <section id="live-city" className="max-w-6xl mx-auto px-4 xl:px-6 pb-12">
          <div className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-lg">
              <span className="text-[12px] font-medium text-light-primary dark:text-dark-primary">
                Example city
              </span>
              <h2 className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                @maya_codes · 19 of 30 buildings
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                See how your city could look after solving problems in Array, String and Hash Map.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/u/maya_codes')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium hover:opacity-90 shrink-0"
            >
              <span>See an example city</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                open_in_new
              </span>
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-light-surface dark:bg-dark-surface border-t border-light-outline-variant dark:border-dark-outline-variant py-6">
        <div className="max-w-6xl mx-auto px-4 xl:px-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
            AlgoCity · Reward, not report.
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/problems')}
              className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Problems
            </button>
            <button
              type="button"
              onClick={() => navigate('/leaderboard')}
              className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Leaderboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};