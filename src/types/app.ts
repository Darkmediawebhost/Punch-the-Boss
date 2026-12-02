export type CategoryId = 'friends' | 'family' | 'colleagues' | 'relatives';

export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'es' | 'mr';

export type SceneId = 'home' | 'workplace' | 'social';

export type ExpressionId = 'angry' | 'goofy' | 'shocked' | 'sheepish';

export type AccessoryId = 'glasses' | 'mustache' | 'tie' | 'party_hat' | 'crown';

export type VoiceFilterId = 'normal' | 'chipmunk' | 'booming' | 'squeaky';

export type CalmSoundId =
  | 'singing_bowl'
  | 'temple_bells'
  | 'ocean'
  | 'birdsong'
  | 'instrumental';

export type ScreenStep =
  | 'splash'
  | 'category'
  | 'caricature'
  | 'voice'
  | 'arena'
  | 'calm';

export type HitActionType = 'slap' | 'punch' | 'squish' | 'spin' | 'sticker';

export type ToyPropId = 'glove' | 'foam_hand' | 'squeaky_hammer' | 'rubber_duck' | 'feather';

export type ArenaGameMode = 'arcade' | 'freeplay';

export interface CaricatureTraits {
  skinTone: string;
  hairStyle: 'spiky' | 'curly' | 'bald' | 'side_part' | 'bob' | 'pompadour' | 'bun';
  hairColor: string;
  facialHair: 'none' | 'stubble' | 'mustache' | 'beard';
  glassesSuggested: boolean;
  noseScale: number;
  jawWidth: number;
  outfitColor: string;
  suggestedExpression: ExpressionId;
}

export interface StickerSpot {
  id: string;
  x: number; // percentage 20..80
  y: number; // percentage 20..80
  kind: 'bandage' | 'star' | 'heart' | 'spiral';
  rotate: number;
}

export interface CharacterProfile {
  id: string;
  nickname: string;
  category: CategoryId;
  scene: SceneId;
  sourcePhotoDataUrl?: string; // stays private on device only
  traits: CaricatureTraits;
  expression: ExpressionId;
  exaggeration: number; // 1.0 .. 2.0
  accessories: AccessoryId[];
  voiceMode: 'recorded' | 'tts';
  recordedAudioDataUrl?: string;
  voiceLine: string;
  voiceFilter: VoiceFilterId;
  createdAt: number;
}

export interface ComicBurst {
  id: string;
  word: string;
  x: number;
  y: number;
  color: string;
}
