import { CharacterProfile, LanguageCode } from '../types/app';

const SAVED_CHARACTERS_KEY = 'ptb_saved_characters_v1';
const LANGUAGE_KEY = 'ptb_language_v1';
const AGE_CONFIRMED_KEY = 'ptb_age_confirmed_v1';

export function loadSavedCharacters(): CharacterProfile[] {
  try {
    const raw = localStorage.getItem(SAVED_CHARACTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCharacterPrivately(profile: CharacterProfile): CharacterProfile[] {
  const existing = loadSavedCharacters();
  const filtered = existing.filter((c) => c.id !== profile.id);
  const updated = [profile, ...filtered].slice(0, 12);
  try {
    localStorage.setItem(SAVED_CHARACTERS_KEY, JSON.stringify(updated));
  } catch {
    // Handle storage quota cleanly by dropping photo dataUrl if needed
    const lightweight = updated.map((c) => ({ ...c, sourcePhotoDataUrl: undefined }));
    localStorage.setItem(SAVED_CHARACTERS_KEY, JSON.stringify(lightweight));
  }
  return updated;
}

export function deleteAllLocalData(): void {
  try {
    localStorage.removeItem(SAVED_CHARACTERS_KEY);
    localStorage.removeItem(LANGUAGE_KEY);
    localStorage.removeItem(AGE_CONFIRMED_KEY);
  } catch {
    // ignore
  }
}

export function loadLanguagePreference(): LanguageCode | null {
  try {
    const val = localStorage.getItem(LANGUAGE_KEY);
    if (!val) return null;
    return val as LanguageCode;
  } catch {
    return null;
  }
}

export function saveLanguagePreference(lang: LanguageCode): void {
  try {
    localStorage.setItem(LANGUAGE_KEY, lang);
  } catch {
    // ignore
  }
}

export function loadAgeConfirmed(): boolean {
  try {
    return localStorage.getItem(AGE_CONFIRMED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAgeConfirmed(confirmed: boolean): void {
  try {
    localStorage.setItem(AGE_CONFIRMED_KEY, confirmed ? 'true' : 'false');
  } catch {
    // ignore
  }
}
