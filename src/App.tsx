import React, { useState } from 'react';
import {
  CategoryId,
  CharacterProfile,
  LanguageCode,
  SceneId,
  ScreenStep,
} from './types/app';
import { TRANSLATIONS, getSuggestedScene } from './i18n/translations';
import {
  deleteAllLocalData,
  loadAgeConfirmed,
  loadLanguagePreference,
  loadSavedCharacters,
  saveAgeConfirmed,
  saveCharacterPrivately,
  saveLanguagePreference,
} from './utils/storage';
import { HeaderBar } from './components/HeaderBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SplashAndGate } from './components/SplashAndGate';
import { CategoryLanguageStep } from './components/CategoryLanguageStep';
import { PhotoCaricatureStep } from './components/PhotoCaricatureStep';
import { VoiceStep } from './components/VoiceStep';
import { GameplayArena } from './components/GameplayArena';
import { CalmScreen } from './components/CalmScreen';
import { PrivacyModal, WellbeingModal } from './components/PrivacyAndWellbeingModal';

function createDefaultProfile(category: CategoryId = 'colleagues'): CharacterProfile {
  return {
    id: `char_${Date.now()}`,
    nickname: 'Captain Meetings',
    category,
    scene: getSuggestedScene(category),
    traits: {
      skinTone: '#F4C29F',
      hairStyle: 'pompadour',
      hairColor: '#27272A',
      facialHair: 'mustache',
      glassesSuggested: true,
      noseScale: 1.2,
      jawWidth: 1.12,
      outfitColor: '#2563EB',
      suggestedExpression: 'goofy',
    },
    expression: 'goofy',
    exaggeration: 1.35,
    accessories: ['glasses', 'tie'],
    voiceMode: 'tts',
    voiceLine: 'Sorry! I won’t do that again!',
    voiceFilter: 'chipmunk',
    createdAt: Date.now(),
  };
}

export default function App() {
  const [step, setStep] = useState<ScreenStep>('splash');
  const [language, setLanguage] = useState<LanguageCode>(
    () => loadLanguagePreference() || 'en'
  );
  const [ageConfirmed, setAgeConfirmed] = useState<boolean>(() => loadAgeConfirmed());
  const [profile, setProfile] = useState<CharacterProfile>(() =>
    createDefaultProfile('colleagues')
  );
  const [savedCharacters, setSavedCharacters] = useState<CharacterProfile[]>(() =>
    loadSavedCharacters()
  );
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [wellbeingOpen, setWellbeingOpen] = useState(false);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    saveLanguagePreference(nextLang);
    const nextPack = TRANSLATIONS[nextLang] || TRANSLATIONS.en;
    setProfile((prev) => ({
      ...prev,
      voiceLine: nextPack.screen3.presetLines[0] || prev.voiceLine,
    }));
  };

  const handleConfirmAge = (val: boolean) => {
    setAgeConfirmed(val);
    saveAgeConfirmed(val);
  };

  const handleUpdateProfile = (patch: Partial<CharacterProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectCategory = (cat: CategoryId) => {
    setProfile((prev) => ({
      ...prev,
      category: cat,
      scene: getSuggestedScene(cat),
    }));
  };

  const handleSelectScene = (scene: SceneId) => {
    setProfile((prev) => ({ ...prev, scene }));
  };

  const handleSavePrivately = (charToSave: CharacterProfile = profile) => {
    const updated = saveCharacterPrivately({ ...charToSave, createdAt: Date.now() });
    setSavedCharacters(updated);
  };

  const handleDeleteAll = () => {
    deleteAllLocalData();
    setSavedCharacters([]);
    setAgeConfirmed(false);
    setProfile(createDefaultProfile('colleagues'));
  };

  const isCalmMode = step === 'calm';

  return (
    <div
      className={`min-h-screen flex flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-0 ${
        isCalmMode ? 'bg-[#F8FAFC]' : 'bg-[#FFFDF7] comic-halftone'
      }`}
    >
      <HeaderBar
        currentStep={step}
        onNavigate={setStep}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        t={t}
        isCalmMode={isCalmMode}
      />

      <main className="flex-1">
        {step === 'splash' && (
          <SplashAndGate
            t={t}
            language={language}
            onChangeLanguage={handleLanguageChange}
            selectedCategory={profile.category}
            onSelectCategory={handleSelectCategory}
            ageConfirmed={ageConfirmed}
            onConfirmAge={handleConfirmAge}
            onStart={() => setStep('category')}
            onOpenCaricature={() => setStep('caricature')}
            onQuickDemo={(presetPatch) => {
              if (presetPatch) {
                setProfile((prev) => ({ ...prev, ...presetPatch }));
              }
              setStep('arena');
            }}
            demoProfile={profile}
          />
        )}

        {step === 'category' && (
          <CategoryLanguageStep
            t={t}
            language={language}
            onChangeLanguage={handleLanguageChange}
            selectedCategory={profile.category}
            onSelectCategory={handleSelectCategory}
            selectedScene={profile.scene}
            onSelectScene={handleSelectScene}
            onNext={() => setStep('caricature')}
          />
        )}

        {step === 'caricature' && (
          <PhotoCaricatureStep
            t={t}
            language={language}
            category={profile.category}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onSavePrivately={handleSavePrivately}
            onDistressDetected={() => setWellbeingOpen(true)}
            onBack={() => setStep('category')}
            onNext={() => setStep('voice')}
            onJumpToArena={() => setStep('arena')}
          />
        )}

        {step === 'voice' && (
          <VoiceStep
            t={t}
            language={language}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onDistressDetected={() => setWellbeingOpen(true)}
            onBack={() => setStep('caricature')}
            onNext={() => setStep('arena')}
          />
        )}

        {step === 'arena' && (
          <GameplayArena
            t={t}
            language={language}
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onChangeScene={handleSelectScene}
            onGoCalm={() => setStep('calm')}
            onBackToStudio={() => setStep('caricature')}
          />
        )}

        {step === 'calm' && (
          <CalmScreen
            t={t}
            onReplay={() => setStep('arena')}
            onSavePrivately={() => handleSavePrivately(profile)}
          />
        )}
      </main>

      <MobileBottomNav currentStep={step} onNavigate={setStep} t={t} />

      <PrivacyModal
        t={t}
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        savedCharacters={savedCharacters}
        onLoadCharacter={(c) => {
          setProfile(c);
          setStep('arena');
        }}
        onDeleteAll={handleDeleteAll}
      />

      <WellbeingModal
        t={t}
        isOpen={wellbeingOpen}
        onClose={() => setWellbeingOpen(false)}
      />
    </div>
  );
}
