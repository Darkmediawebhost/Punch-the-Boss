import React, { useState } from 'react';
import {
  ShieldCheck,
  ArrowRight,
  Volume2,
  Gamepad2,
  Sparkles,
  Smile,
  Home,
  Briefcase,
  Users,
  Camera,
} from 'lucide-react';
import { LANGUAGES, TranslationPack, getSuggestedScene } from '../i18n/translations';
import { ThreeArenaStage, ThreeHitEvent } from './ThreeArenaStage';
import { CategoryId, CharacterProfile, LanguageCode } from '../types/app';
import { playGamePropSfx } from '../utils/soundEngine';

interface SplashAndGateProps {
  t: TranslationPack;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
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

const MOBILE_CATEGORY_TILES: Array<{
  id: CategoryId;
  cardBg: string;
  iconBg: string;
  icon: React.ReactNode;
  presetPatch: Partial<CharacterProfile>;
}> = [
  {
    id: 'friends',
    cardBg: 'bg-[#EDE9FE]',
    iconBg: 'bg-[#6D28D9] text-white',
    icon: <Smile className="w-5 h-5" />,
    presetPatch: INSTANT_PICKS[1].patch,
  },
  {
    id: 'family',
    cardBg: 'bg-[#FCE7F3]',
    iconBg: 'bg-[#DB2777] text-white',
    icon: <Home className="w-5 h-5" />,
    presetPatch: {
      nickname: 'Drama Sibling',
      category: 'family',
      scene: 'home',
      expression: 'shocked',
      accessories: ['crown'],
      traits: {
        skinTone: '#E8B490',
        hairStyle: 'curly',
        hairColor: '#18181B',
        facialHair: 'none',
        glassesSuggested: false,
        noseScale: 1.05,
        jawWidth: 0.96,
        outfitColor: '#DB2777',
        suggestedExpression: 'shocked',
      },
    },
  },
  {
    id: 'colleagues',
    cardBg: 'bg-[#DBEAFE]',
    iconBg: 'bg-[#2563EB] text-white',
    icon: <Briefcase className="w-5 h-5" />,
    presetPatch: INSTANT_PICKS[0].patch,
  },
  {
    id: 'relatives',
    cardBg: 'bg-[#FEF3C7]',
    iconBg: 'bg-[#D97706] text-white',
    icon: <Users className="w-5 h-5" />,
    presetPatch: INSTANT_PICKS[2].patch,
  },
];

export const SplashAndGate: React.FC<SplashAndGateProps> = ({
  t,
  language,
  onChangeLanguage,
  selectedCategory,
  onSelectCategory,
  ageConfirmed,
  onConfirmAge,
  onStart,
  onOpenCaricature,
  onQuickDemo,
  demoProfile,
}) => {
  const [heroHit, setHeroHit] = useState<ThreeHitEvent | null>(null);
  const [heroLine, setHeroLine] = useState<string>('Tap me in 3D!');
  const [showMoreLangs, setShowMoreLangs] = useState(false);

  const launchPlay = (presetPatch?: Partial<CharacterProfile>) => {
    if (!ageConfirmed) onConfirmAge(true);
    onQuickDemo(presetPatch);
  };

  const launchCaricature = () => {
    if (!ageConfirmed) onConfirmAge(true);
    onOpenCaricature();
  };

  const visibleLangs = showMoreLangs ? LANGUAGES : LANGUAGES.filter((l) => l.primary);

  return (
    <section className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 lg:py-10">
      {/* MOBILE-FIRST EASY HOME VIEW (< md): "Who do you want to vent about?" + 1-Tap Play */}
      <div className="md:hidden space-y-4">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF4D2D]">
            Playful · Private · 3D Cartoon
          </div>
          <h1 className="font-display text-2xl font-extrabold text-zinc-900 leading-tight">
            {t.screen1.headline}
          </h1>
          <p className="text-xs text-zinc-600 leading-relaxed">
            {t.screen1.subtext}
          </p>
        </div>

        {/* Clean 2x2 Category Tiles */}
        <div className="grid grid-cols-2 gap-2.5">
          {MOBILE_CATEGORY_TILES.map((tile) => {
            const info = t.screen1.categories[tile.id];
            const active = selectedCategory === tile.id;
            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => {
                  onSelectCategory(tile.id);
                  if (!ageConfirmed) onConfirmAge(true);
                }}
                className={`comic-btn ${tile.cardBg} p-3.5 rounded-2xl text-left flex flex-col justify-between gap-2.5 min-h-[110px] cursor-pointer ${
                  active ? 'ring-2 ring-zinc-900' : 'opacity-90'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-9 h-9 rounded-xl border-2 border-zinc-900 flex items-center justify-center ${tile.iconBg}`}>
                    {tile.icon}
                  </div>
                  {active && (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-zinc-900 text-white">
                      Selected
                    </span>
                  )}
                </div>
                <div>
                  <div className="font-display text-sm font-extrabold text-zinc-900">
                    {info.title}
                  </div>
                  <div className="text-[11px] text-zinc-700 leading-snug line-clamp-2">
                    {info.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Primary Mobile Actions */}
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => {
              const chosen = MOBILE_CATEGORY_TILES.find((c) => c.id === selectedCategory);
              launchPlay(chosen?.presetPatch);
            }}
            className="w-full comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 cursor-pointer min-h-[52px]"
          >
            <Gamepad2 className="w-5 h-5" />
            <span>Play 3D Game Now</span>
          </button>

          <button
            type="button"
            onClick={launchCaricature}
            className="w-full comic-btn bg-white text-zinc-900 font-bold text-sm py-3 px-4 rounded-2xl flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            <Camera className="w-4 h-4 text-[#6D28D9]" />
            <span>Upload Photo → Exact Face Caricature</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Compact Mobile Language Selector */}
        <div className="comic-card-sm bg-white p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wide text-zinc-500">
              Select Language
            </span>
            <button
              type="button"
              onClick={() => setShowMoreLangs((v) => !v)}
              className="text-xs font-bold text-[#2563EB] cursor-pointer"
            >
              {showMoreLangs ? t.screen1.fewerLanguages : `+ ${t.screen1.moreLanguages}`}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {visibleLangs.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  language === lang.code
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-800'
                }`}
              >
                {lang.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-zinc-600 px-1">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>13+ playful cartoon experience · Stays private on your device.</span>
        </div>
      </div>

      {/* DESKTOP / LAPTOP LAYOUT (md+): Preserves great 2-column laptop UI/UX */}
      <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Hero Column */}
        <div className="lg:col-span-6 space-y-5">
          <p className="text-sm font-semibold text-zinc-600 tracking-wide">
            {t.splash.kicker} · Three.js 3D
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-zinc-900 leading-[1.08] [text-wrap:balance]">
            {t.splash.headline}
          </h1>

          <p className="text-base text-zinc-700 max-w-xl leading-relaxed">
            Turn any photo into a silly 3D cartoon caricature, play with comic props &amp; combos, then unwind with calming sounds.
          </p>

          {/* 1-Click Instant Play + Photo -> Caricature */}
          <div className="comic-card p-5 space-y-4 bg-[#FFFBEB]">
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

            <div className="border-2 border-zinc-900 rounded-2xl overflow-hidden h-[340px] bg-[#E0F2FE]">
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
