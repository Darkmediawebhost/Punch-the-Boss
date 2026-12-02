import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Volume2, Gamepad2, Sparkles } from 'lucide-react';
import { TranslationPack, getSuggestedScene } from '../i18n/translations';
import { ThreeArenaStage, ThreeHitEvent } from './ThreeArenaStage';
import { CategoryId, CharacterProfile } from '../types/app';
import { playGamePropSfx } from '../utils/soundEngine';

interface SplashAndGateProps {
  t: TranslationPack;
  ageConfirmed: boolean;
  onConfirmAge: (val: boolean) => void;
  onStart: () => void;
  onOpenCaricature: () => void;
  onQuickDemo: (presetPatch?: Partial<CharacterProfile>) => void;
  demoProfile: CharacterProfile;
}

const INSTANT_PICKS: Array<{
  label: string;
  sub: string;
  category: CategoryId;
  color: string;
  patch: Partial<CharacterProfile>;
}> = [
  {
    label: 'The Boss',
    sub: '5pm Friday meetings',
    category: 'colleagues',
    color: 'bg-[#DBEAFE]',
    patch: {
      nickname: 'Captain Meetings',
      category: 'colleagues',
      scene: 'workplace',
      expression: 'angry',
      accessories: ['glasses', 'tie'],
      traits: {
        skinTone: '#F4C29F',
        hairStyle: 'pompadour',
        hairColor: '#27272A',
        facialHair: 'mustache',
        glassesSuggested: true,
        noseScale: 1.2,
        jawWidth: 1.15,
        outfitColor: '#2563EB',
        suggestedExpression: 'angry',
      },
    },
  },
  {
    label: 'Late Friend',
    sub: '"I\'m 5 mins away!"',
    category: 'friends',
    color: 'bg-[#DCFCE7]',
    patch: {
      nickname: '5-More-Mins',
      category: 'friends',
      scene: 'social',
      expression: 'goofy',
      accessories: ['party_hat'],
      traits: {
        skinTone: '#FCE0C8',
        hairStyle: 'spiky',
        hairColor: '#78350F',
        facialHair: 'none',
        glassesSuggested: false,
        noseScale: 1.1,
        jawWidth: 1.0,
        outfitColor: '#059669',
        suggestedExpression: 'goofy',
      },
    },
  },
  {
    label: 'Nosy Uncle',
    sub: 'Unsolicited advice',
    category: 'relatives',
    color: 'bg-[#FEF3C7]',
    patch: {
      nickname: 'Advice Uncle',
      category: 'relatives',
      scene: 'home',
      expression: 'sheepish',
      accessories: ['glasses', 'mustache'],
      traits: {
        skinTone: '#D99B72',
        hairStyle: 'side_part',
        hairColor: '#3F3F46',
        facialHair: 'mustache',
        glassesSuggested: true,
        noseScale: 1.25,
        jawWidth: 1.18,
        outfitColor: '#D97706',
        suggestedExpression: 'sheepish',
      },
    },
  },
];

export const SplashAndGate: React.FC<SplashAndGateProps> = ({
  t,
  ageConfirmed,
  onConfirmAge,
  onStart,
  onOpenCaricature,
  onQuickDemo,
  demoProfile,
}) => {
  const [heroHit, setHeroHit] = useState<ThreeHitEvent | null>(null);
  const [heroLine, setHeroLine] = useState<string>(
    'Tap me in 3D!'
  );

  const launchPlay = (presetPatch?: Partial<CharacterProfile>) => {
    if (!ageConfirmed) onConfirmAge(true);
    onQuickDemo(presetPatch);
  };

  const launchCaricature = () => {
    if (!ageConfirmed) onConfirmAge(true);
    onOpenCaricature();
  };

  return (
    <section className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 lg:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left Hero Column */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          <p className="text-xs sm:text-sm font-semibold text-zinc-600 tracking-wide">
            {t.splash.kicker} · Three.js 3D
          </p>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-zinc-900 leading-[1.08] [text-wrap:balance]">
            {t.splash.headline}
          </h1>

          <p className="text-sm sm:text-base text-zinc-700 max-w-xl leading-relaxed">
            Turn any photo into a silly 3D cartoon caricature, play with comic props &amp; combos, then unwind with calming sounds.
          </p>

          {/* 1-Click Instant Play + Photo -> Caricature */}
          <div className="comic-card p-4 sm:p-5 space-y-3.5 sm:space-y-4 bg-[#FFFBEB]">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={() => launchPlay()}
                className="flex-1 comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base px-6 py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-h-[50px]"
              >
                <Gamepad2 className="w-5 h-5" />
                <span>Play 3D Game Now</span>
              </button>

              <button
                type="button"
                onClick={launchCaricature}
                className="comic-btn bg-white text-zinc-900 font-bold text-sm px-5 py-3.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap min-h-[50px] hover:bg-yellow-50"
              >
                <Sparkles className="w-4 h-4 text-[#6D28D9]" />
                <span>Photo → Caricature</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Instant 1-Tap Presets */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-600 uppercase tracking-wide">
                  Quick Pick &amp; Play:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (!ageConfirmed) onConfirmAge(true);
                    onStart();
                  }}
                  className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Choose Category &amp; Language →
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {INSTANT_PICKS.map((pick) => (
                  <button
                    key={pick.label}
                    type="button"
                    onClick={() =>
                      launchPlay({
                        ...pick.patch,
                        scene: getSuggestedScene(pick.category),
                      })
                    }
                    className={`comic-btn ${pick.color} p-2.5 rounded-xl text-left cursor-pointer`}
                  >
                    <div className="font-display font-extrabold text-xs sm:text-sm text-zinc-900">
                      {pick.label}
                    </div>
                    <div className="text-[11px] text-zinc-700 truncate">{pick.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none pt-1 border-t border-amber-200/80">
              <input
                type="checkbox"
                checked={ageConfirmed}
                onChange={(e) => onConfirmAge(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#FF4D2D] rounded cursor-pointer shrink-0"
              />
              <span className="text-xs text-zinc-700 leading-snug">
                {t.splash.ageConfirm}
              </span>
            </label>
          </div>

          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-zinc-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{t.splash.privateBadge}</span>
          </div>
        </div>

        {/* Right Showcase: Interactive Three.js 3D Preview Stage */}
        <div className="lg:col-span-6">
          <div className="comic-card p-4 sm:p-5 bg-[#FEF9C3] relative overflow-hidden space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-800">
              <span>Live 3D Three.js Stage · Tap or Swipe!</span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-zinc-900">
                {heroLine}
              </span>
            </div>

            <div className="border-2 border-zinc-900 rounded-2xl overflow-hidden h-[250px] sm:h-[350px] bg-[#E0F2FE]">
              <ThreeArenaStage
                profile={demoProfile}
                scene="workplace"
                toyProp="glove"
                lastHit={heroHit}
                targetActive={false}
                cameraYawOffset={0}
                usePhotoMask={false}
                onStageHit={({ action, swipeDir }) => {
                  playGamePropSfx('glove', action, false, false);
                  setHeroHit({ action, swipeDir, nonce: Date.now() + Math.random() });
                  setHeroLine(
                    action === 'slap'
                      ? 'WHOOSH! Nice 3D slap!'
                      : 'BOING! Ready for Round 1!'
                  );
                }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center text-xs font-semibold text-zinc-800">
              <div className="bg-white border-2 border-zinc-900 rounded-xl p-2">
                <div className="font-display font-bold text-sm">3D Physics</div>
                <div className="text-zinc-500 font-normal">Three.js WebGL</div>
              </div>
              <div className="bg-white border-2 border-zinc-900 rounded-xl p-2">
                <div className="font-display font-bold text-sm">5 Toy Props</div>
                <div className="text-zinc-500 font-normal">Glove · Duck · Hammer</div>
              </div>
              <div className="bg-white border-2 border-zinc-900 rounded-xl p-2 flex flex-col items-center justify-center">
                <div className="font-display font-bold text-sm flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" /> 7 Languages
                </div>
                <div className="text-zinc-500 font-normal">Private &amp; Calm</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
