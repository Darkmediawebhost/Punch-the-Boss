import React from 'react';
import { Palette, Gamepad2, Wind } from 'lucide-react';
import { ScreenStep } from '../types/app';
import { TranslationPack } from '../i18n/translations';

interface MobileBottomNavProps {
  currentStep: ScreenStep;
  onNavigate: (step: ScreenStep) => void;
  t: TranslationPack;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentStep,
  onNavigate,
  t,
}) => {
  const studioActive =
    currentStep === 'splash' ||
    currentStep === 'category' ||
    currentStep === 'caricature' ||
    currentStep === 'voice';

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t-2 border-zinc-900 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="h-15 grid grid-cols-3 items-center px-2 gap-1">
        <button
          type="button"
          onClick={() => onNavigate('caricature')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer ${
            studioActive ? 'bg-[#FEF08A] text-zinc-900 font-bold' : 'text-zinc-600'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span className="text-[11px] mt-0.5 truncate max-w-[88px]">{t.nav.studio}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('arena')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentStep === 'arena' ? 'bg-[#FF4D2D] text-white font-bold' : 'text-zinc-600'
          }`}
        >
          <Gamepad2 className="w-4 h-4" />
          <span className="text-[11px] mt-0.5 truncate max-w-[88px]">{t.nav.arena}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('calm')}
          className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer ${
            currentStep === 'calm' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-600'
          }`}
        >
          <Wind className="w-4 h-4" />
          <span className="text-[11px] mt-0.5 truncate max-w-[88px]">{t.nav.calm}</span>
        </button>
      </div>
    </nav>
  );
};
