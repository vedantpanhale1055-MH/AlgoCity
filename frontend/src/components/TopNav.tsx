import React from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';

interface TopNavProps {
  active?: 'problems' | 'city' | 'daily' | 'leaderboard' | 'profile';
  showThemeToggle?: boolean;
}

export const TopNav: React.FC<TopNavProps> = ({ active, showThemeToggle = true }) => {
  const { navigate, darkMode, toggleDarkMode, settings } = useAlgoCity();
  const auth = useAuth();

  const navItems: { id: TopNavProps['active']; label: string; path: string }[] = [
    { id: 'problems', label: 'Problems', path: '/problems' },
    { id: 'city', label: 'My City', path: '/city' },
    { id: 'daily', label: 'Daily', path: '/daily' },
    { id: 'leaderboard', label: 'Leaderboard', path: '/leaderboard' },
    { id: 'profile', label: 'Profile', path: '/settings' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface dark:bg-dark-surface border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-[1600px] mx-auto px-4 xl:px-6 h-12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => navigate('/city')}
            className="flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent dark:focus-visible:ring-dark-accent whitespace-nowrap shrink-0"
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
            <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface tracking-tight">
              AlgoCity
            </span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showThemeToggle && (
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle day and night theme"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-accent dark:focus-visible:ring-dark-accent transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {darkMode ? 'light_mode' : 'dark_mode'}
              </span>
              <span className="text-[12px] font-medium hidden sm:inline">
                {darkMode ? 'Day view' : 'Night view'}
              </span>
            </button>
          )}

          {auth.user ? (
            <>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {auth.user.avatarUrl ? (
                  <img src={auth.user.avatarUrl} alt="" className="w-6 h-6 rounded-full" />
                ) : (
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium">
                    {auth.user.handle.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span className="text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hidden sm:inline">
                  @{auth.user.handle}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void auth.signOut()}
                className="px-3 py-1.5 rounded text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap shrink-0"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate('/settings')}
                className="inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium">
                  {settings.initials}
                </span>
                <span className="text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hidden sm:inline">
                  @{settings.handle}
                </span>
              </button>
              {auth.available && !auth.loading && (
                <button
                  type="button"
                  onClick={auth.signIn}
                  className="px-3 py-1.5 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[12px] font-medium whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
                >
                  Sign in with GitHub
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden flex items-center gap-1 px-4 pb-2 overflow-x-auto border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 pt-1.5"
      >
        {navItems.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`px-2.5 py-1 rounded text-[12px] font-medium whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};