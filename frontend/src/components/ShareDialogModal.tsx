import React, { useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';
import { useAuth } from '../context/AuthContext';
import { usePrivacy } from '../lib/usePrivacy';

export const ShareDialogModal: React.FC = () => {
  const { shareOpen, setShareOpen, navigate } = useAlgoCity();
  const { user } = useAuth();
  const { publicCity } = usePrivacy(shareOpen);
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  if (!shareOpen || !user) return null;

  const path = `/u/${user.handle}`;
  const url = `${window.location.origin}${path}`;
  const close = () => {
    setStatus('idle');
    setShareOpen(false);
  };
  const copy = () => {
    Promise.resolve(navigator.clipboard?.writeText(url))
      .then(() => setStatus('copied'))
      .catch(() => setStatus('failed'));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-dark-background/70" onClick={close} aria-hidden="true" />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        onKeyDown={(e) => e.key === 'Escape' && close()}
        className="relative z-10 w-full max-w-lg rounded-2xl bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between">
          <h2 id="share-title" className="text-[20px] font-semibold">Share your city</h2>
          <button type="button" onClick={close} aria-label="Close" className="w-8 h-8">✕</button>
        </div>
        <p className="text-[14px]">
          {publicCity === false
            ? 'Your city is private, so only you can open this link. Change this in Settings.'
            : 'Anyone with this link can see your buildings. Your code stays private.'}
        </p>
        <div className="flex items-center gap-2">
          <input
            readOnly
            autoFocus
            value={url}
            aria-label="Public city link"
            onFocus={(e) => e.target.select()}
            className="flex-1 min-w-0 rounded bg-light-background dark:bg-dark-background border border-light-outline dark:border-dark-outline font-mono text-[12px] px-3 py-2"
          />
          <button
            type="button"
            onClick={copy}
            className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium shrink-0"
          >
            {status === 'copied' ? 'Copied' : 'Copy link'}
          </button>
        </div>
        {status === 'failed' && <p role="alert" className="text-[12px]">Copy failed. Select the link and copy it.</p>}
        <button
          type="button"
          onClick={() => {
            close();
            navigate(path);
          }}
          className="self-start text-[14px] font-medium text-light-primary dark:text-dark-primary hover:underline"
        >
          View public page
        </button>
      </section>
    </div>
  );
};