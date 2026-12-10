import React, { useState } from 'react';
import { useAlgoCity } from '../context/AlgoCityContext';

export const ShareDialogModal: React.FC = () => {
  const {
    shareOpen,
    setShareOpen,
    settings,
    updateSettings,
    totalBuildingsCount,
    streakDays,
    navigate,
  } = useAlgoCity();
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  if (!shareOpen) return null;

  const shareUrl = `${window.location.origin}/u/${settings.handle}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleSocialShare = (network: 'LinkedIn' | 'X') => {
    const text = `Check out my @${settings.handle} AlgoCity skyline: ${totalBuildingsCount} buildings, 2 landmarks, and a ${streakDays}-day streak! ${shareUrl}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setShareNote(`Copied ${network} post & link to clipboard.`);
    setTimeout(() => setShareNote(null), 2500);
  };

  const handleDownloadImage = () => {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0E1220"/>
  <polygon points="300,420 600,270 900,420 600,560" fill="#171C2E" stroke="#2C3450" stroke-width="2"/>
  <path d="M 460,400 L 600,360 L 740,410" stroke="#FFC947" stroke-width="4" fill="none"/>
  <polygon points="440,400 460,410 460,290 440,280" fill="#7B88FF"/>
  <polygon points="460,410 480,400 480,280 460,290" fill="#5B6CFF"/>
  <polygon points="580,360 600,370 600,230 580,220" fill="#7B88FF"/>
  <polygon points="600,370 620,360 620,220 600,230" fill="#5B6CFF"/>
  <polygon points="580,220 600,210 620,220 600,230" fill="#FFC947"/>
  <polygon points="720,410 740,420 740,300 720,290" fill="#3DD68C"/>
  <polygon points="740,420 760,410 760,290 740,300" fill="#1F8A52"/>
  <text x="64" y="88" fill="#E8EAF3" font-family="sans-serif" font-size="36" font-weight="600">@${settings.handle}'s AlgoCity</text>
  <text x="64" y="132" fill="#8E97B3" font-family="monospace" font-size="22">${totalBuildingsCount} Buildings · 2 Landmarks · ${streakDays}d Streak</text>
</svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `algocity-${settings.handle}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    setShareNote('Downloaded skyline snapshot SVG.');
    setTimeout(() => setShareNote(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/70 backdrop-blur-[2px]">
      <div
        className="fixed inset-0"
        onClick={() => setShareOpen(false)}
        aria-hidden="true"
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-title"
        className="relative z-10 w-full max-w-lg rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant p-6 sm:p-8 shadow-xl flex flex-col gap-5"
      >
        <div className="flex items-center justify-between">
          <h2 id="share-title" className="text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Share your city
          </h2>
          <button
            type="button"
            onClick={() => setShareOpen(false)}
            aria-label="Close share dialog"
            className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* OG Card Preview */}
        <button
          type="button"
          onClick={() => {
            setShareOpen(false);
            navigate(`/u/${settings.handle}`);
          }}
          className="text-left rounded-xl bg-dark-background text-dark-on-background border border-dark-outline p-4 flex items-center justify-between gap-4 hover:border-dark-primary transition-colors"
        >
          <div className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-dark-accent">
              algocity.dev/u/{settings.handle}
            </span>
            <span className="text-[16px] font-semibold text-dark-on-surface">
              @{settings.handle}'s AlgoCity
            </span>
            <span className="font-mono text-[12px] text-dark-on-surface-variant tabular-nums">
              {totalBuildingsCount} Buildings · 2 Landmarks · {streakDays}d Streak
            </span>
          </div>
          <span
            className="material-symbols-outlined text-[40px] text-dark-gold-line shrink-0"
            style={{ fontVariationSettings: "'FILL' 1" }}
            aria-hidden="true"
          >
            location_city
          </span>
        </button>

        {/* Copy Link Row */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={`https://algocity.dev/u/${settings.handle}`}
            aria-label="Public city link"
            className="flex-1 rounded bg-light-background dark:bg-dark-background border border-light-outline dark:border-dark-outline font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface px-3 py-2"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="px-4 py-2 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[14px] font-medium shrink-0 hover:opacity-90"
          >
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>

        {/* Include Code Toggle */}
        <label className="flex items-center justify-between gap-3 p-3 rounded bg-light-background dark:bg-dark-background border border-light-outline-variant dark:border-dark-outline-variant cursor-pointer">
          <span className="text-[14px] text-light-on-surface dark:text-dark-on-surface">
            Include public code snippets
          </span>
          <input
            type="checkbox"
            checked={settings.defaultCodeVisibility}
            onChange={(e) => updateSettings({ defaultCodeVisibility: e.target.checked })}
            className="h-4 w-4 rounded border-light-outline text-light-primary focus:ring-light-accent"
          />
        </label>

        {/* Social & Image Actions */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => handleSocialShare('LinkedIn')}
            className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            Share to LinkedIn
          </button>
          <button
            type="button"
            onClick={() => handleSocialShare('X')}
            className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            Share to X
          </button>
          <button
            type="button"
            onClick={handleDownloadImage}
            className="px-3 py-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            City image
          </button>
        </div>

        {shareNote && (
          <p className="text-[12px] font-medium text-light-success dark:text-dark-success text-center">
            {shareNote}
          </p>
        )}
      </section>
    </div>
  );
};
