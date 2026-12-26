import React, { useState } from 'react';
import { TopNav } from '../components/TopNav';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';
import { usePrivacy } from '../lib/usePrivacy';
import { Language } from '../types/algocity';

export const SettingsPage: React.FC = () => {
  const { navigate, settings, updateSettings, resetAllData } = useAlgoCity();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { user, deleteAccount, signOut } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const privacy = usePrivacy();
  const handle = user?.handle ?? settings.handle;

  const handleSignOut = async () => {
    try {
      await signOut();
    } finally {
      navigate('/');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      if (user) await deleteAccount();
      resetAllData();
    } catch {
      setDeleteError('Could not delete your account. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
      <TopNav active="profile" />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 xl:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[28px] leading-9 font-semibold text-light-on-surface dark:text-dark-on-surface">
              Profile &amp; Settings
            </h1>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Manage your GitHub identity, coding defaults, and public city privacy.
            </p>
          </div>

          <div className="inline-flex p-1 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant gap-1">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="px-3 py-1 rounded-sm text-[14px] font-medium bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => navigate('/badges')}
              className="px-3 py-1 rounded-sm text-[14px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              Trophy Hall
            </button>
          </div>
        </div>

        {/* Account (GitHub) */}
        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[16px] font-semibold">
              {user ? user.handle.slice(0, 2).toUpperCase() : settings.initials}
            </span>
            <div className="flex flex-col">
              <span className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {user?.displayName ?? settings.displayName} (@{handle})
              </span>
              <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Connected via GitHub
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/u/${handle}`)}
              className="px-3 py-2 rounded bg-light-surface-container dark:bg-dark-surface-container text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high"
            >
              View public city
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Sign out
            </button>
          </div>
        </section>

        {/* Preferred Language */}
        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Preferred language
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pre-selected when you open a new problem.
            </p>
          </div>
          <select
            aria-label="Preferred language"
            value={settings.preferredLanguage}
            onChange={(e) => updateSettings({ preferredLanguage: e.target.value as Language })}
            className="rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface py-2 pl-3 pr-8"
          >
            <option value="Python 3">Python 3</option>
            <option value="JavaScript">JavaScript</option>
          </select>
        </section>

        {/* Privacy */}
        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4">
          <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Privacy
          </h2>

          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div className="flex flex-col">
              <span className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Public city page (/u/{handle})
              </span>
              <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {privacy.error ??
                  (user ? 'Allow recruiters and friends to explore your skyline.' : 'Sign in to change this.')}
              </span>
            </div>
            <input
              type="checkbox"
              checked={privacy.publicCity ?? false}
              disabled={privacy.publicCity === null || privacy.saving}
              onChange={(e) => privacy.setPublicCity(e.target.checked)}
              aria-label="Public city page"
              className="h-4 w-4 rounded border-light-outline text-light-primary focus:ring-light-accent"
            />
          </label>

          <label className="flex items-center justify-between gap-4 pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
            <div className="flex flex-col">
              <span className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                Default code visibility
              </span>
              <span className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Show accepted solutions on your public city by default.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.defaultCodeVisibility}
              onChange={(e) => updateSettings({ defaultCodeVisibility: e.target.checked })}
              aria-label="Default code visibility"
              className="h-4 w-4 rounded border-light-outline text-light-primary focus:ring-light-accent"
            />
          </label>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Daily reminder
            </h2>
            <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Gentle nudge when a new Daily Challenge opens.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.dailyReminder}
            onChange={(e) => updateSettings({ dailyReminder: e.target.checked })}
            aria-label="Daily reminder"
            className="h-4 w-4 rounded border-light-outline text-light-primary focus:ring-light-accent"
          />
        </section>

        {/* Delete Account */}
        <section className="rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-error dark:border-dark-error p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col">
              <h2 className="text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Delete account
              </h2>
              <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Permanently remove your city, buildings, and submissions.
              </p>
            </div>
            {!confirmDelete && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="px-4 py-2 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[14px] font-medium shrink-0"
              >
                Delete account
              </button>
            )}
          </div>

          {confirmDelete && (
            <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
              <span className="text-[14px] text-light-error dark:text-dark-error font-medium">
                {deleteError ??
                  (user
                    ? 'Delete your account and all saved progress? This cannot be undone.'
                    : 'Reset all local city progress?')}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-1.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-[13px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-3 py-1.5 rounded bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error text-[13px] font-medium"
                >
                  {deleting ? 'Deleting…' : user ? 'Confirm delete' : 'Confirm reset'}
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};