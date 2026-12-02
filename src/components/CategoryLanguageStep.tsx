import React, { useState } from 'react';
import { ArrowRight, Globe, Users, Home, Briefcase, Smile } from 'lucide-react';
import { CategoryId, LanguageCode, SceneId } from '../types/app';
import { LANGUAGES, TranslationPack, getSuggestedScene } from '../i18n/translations';

interface CategoryLanguageStepProps {
  t: TranslationPack;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  selectedCategory: CategoryId;
  onSelectCategory: (cat: CategoryId) => void;
  selectedScene: SceneId;
  onSelectScene: (scene: SceneId) => void;
  onNext: () => void;
}

const CATEGORY_META: Array<{
  id: CategoryId;
  accentBg: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'friends',
    accentBg: 'bg-[#DBEAFE]',
    icon: <Smile className="w-7 h-7 text-[#2563EB]" />,
  },
  {
    id: 'family',
    accentBg: 'bg-[#FEF3C7]',
    icon: <Home className="w-7 h-7 text-[#D97706]" />,
  },
  {
    id: 'colleagues',
    accentBg: 'bg-[#FEE2E2]',
    icon: <Briefcase className="w-7 h-7 text-[#DC2626]" />,
  },
  {
    id: 'relatives',
    accentBg: 'bg-[#DCFCE7]',
    icon: <Users className="w-7 h-7 text-[#059669]" />,
  },
];

const SCENE_IMAGES: Record<SceneId, string> = {
  home: '/src/assets/images/scene_home_comic_1796090603638.jpg',
  workplace: '/src/assets/images/scene_workplace_comic_1796090603810.jpg',
  social: '/src/assets/images/scene_social_comic_1796090605873.jpg',
};

export const CategoryLanguageStep: React.FC<CategoryLanguageStepProps> = ({
  t,
  language,
  onChangeLanguage,
  selectedCategory,
  onSelectCategory,
  selectedScene,
  onSelectScene,
  onNext,
}) => {
  const [showMoreLangs, setShowMoreLangs] = useState(false);

  const visibleLanguages = showMoreLangs
    ? LANGUAGES
    : LANGUAGES.filter((l) => l.primary);

  const handleCategoryClick = (cat: CategoryId) => {
    onSelectCategory(cat);
    onSelectScene(getSuggestedScene(cat));
  };

  return (
    <section className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-10 space-y-5 sm:space-y-8">
      {/* Step Header + Language Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
          <div className="text-[11px] sm:text-xs font-semibold text-zinc-500">
            Step 1 · Category &amp; Language
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-zinc-900 [text-wrap:balance]">
            {t.screen1.headline}
          </h1>
          <p className="text-xs sm:text-base text-zinc-600">{t.screen1.subtext}</p>
        </div>

        {/* Language Selector Bar */}
        <div className="comic-card-sm p-2.5 sm:p-3 bg-white flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Globe className="w-4 h-4 text-zinc-600 ml-1 shrink-0" aria-hidden="true" />
          {visibleLanguages.map((lang) => {
            const active = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[38px] transition-colors ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
                }`}
              >
                {lang.nativeLabel}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowMoreLangs((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-[#2563EB] hover:bg-blue-50 whitespace-nowrap cursor-pointer min-h-[38px]"
          >
            {showMoreLangs ? t.screen1.fewerLanguages : `+ ${t.screen1.moreLanguages}`}
          </button>
        </div>
      </div>

      {/* Main 2-column layout: 4 Category Cards + Auto-suggested Scene Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
          {CATEGORY_META.map((cat) => {
            const info = t.screen1.categories[cat.id];
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`comic-btn text-left p-3.5 sm:p-5 rounded-2xl flex flex-col justify-between gap-2.5 sm:gap-4 min-h-[122px] sm:min-h-[152px] cursor-pointer ${
                  isSelected
                    ? 'bg-[#FEF08A] ring-2 ring-zinc-900'
                    : 'bg-white hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl border-2 border-zinc-900 flex items-center justify-center ${cat.accentBg}`}>
                    {cat.icon}
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-zinc-600">
                    {isSelected ? 'Selected' : 'Choose'}
                  </span>
                </div>
                <div>
                  <div className="font-display text-sm sm:text-lg font-extrabold text-zinc-900">
                    {info.title}
                  </div>
                  <div className="text-xs sm:text-sm text-zinc-600 mt-0.5 line-clamp-2">{info.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Auto-Suggested Scene Preview (Screen 8 preview) */}
        <div className="lg:col-span-5 comic-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">
              {t.screen1.suggestedSceneLabel}
            </span>
            <span className="text-xs font-bold text-zinc-900">
              {t.scenes[selectedScene].name}
            </span>
          </div>

          <div className="rounded-xl overflow-hidden border-2 border-zinc-900 aspect-video bg-zinc-100">
            <img
              src={SCENE_IMAGES[selectedScene]}
              alt={t.scenes[selectedScene].name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <p className="text-sm text-zinc-600">
            {t.scenes[selectedScene].desc}
          </p>

          <div className="grid grid-cols-3 gap-2">
            {(['home', 'workplace', 'social'] as SceneId[]).map((scene) => (
              <button
                key={scene}
                type="button"
                onClick={() => onSelectScene(scene)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border-2 cursor-pointer whitespace-nowrap truncate min-h-[40px] ${
                  selectedScene === scene
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                }`}
              >
                {t.scenes[scene].name.replace(' Scene', '')}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onNext}
            className="w-full comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
          >
            <span>{t.screen1.continueBtn}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Footer working title note */}
      <div className="pt-2 text-center text-xs text-zinc-500">
        {t.workingTag}
      </div>
    </section>
  );
};
