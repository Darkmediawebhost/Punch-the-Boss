import React from 'react';
import { ScreenStep } from '../types/app';
import { TranslationPack } from '../i18n/translations';

interface HeaderBarProps {
  currentStep: ScreenStep;
  onNavigate: (step: ScreenStep) => void;
  onOpenPrivacy: () => void;
  t: TranslationPack;
  isCalmMode: boolean;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  currentStep,
  onNavigate,
  onOpenPrivacy,
  t,
  isCalmMode,
}) => {
  const studioActive =
    currentStep === 'splash' ||
    currentStep === 'category' ||
    currentStep === 'caricature' ||
    currentStep === 'voice';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        isCalmMode
          ? 'bg-slate-50/85 backdrop-blur-md border-b border-slate-200/80'
          : 'bg-[#FFFDF7]/95 backdrop-blur-md border-b-2 border-zinc-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('splash')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 hover:text-[#FF4D2D] transition-colors cursor-pointer"
        >
          {t.appName}
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-zinc-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('category')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              studioActive
                ? 'border-zinc-900 text-zinc-900'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            {t.nav.studio}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('arena')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentStep === 'arena'
                ? 'border-[#FF4D2D] text-zinc-900'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            {t.nav.arena}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('calm')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentStep === 'calm'
                ? 'border-emerald-600 text-zinc-900'
                : 'border-transparent hover:text-zinc-900'
            }`}
          >
            {t.nav.calm}
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className={`px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              isCalmMode
                ? 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-100'
                : 'comic-btn bg-white text-zinc-900 hover:bg-yellow-100'
            }`}
          >
            {t.nav.privacy}
          </button>
        </div>
      </div>
    </header>
  );
};
