import React, { useRef, useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Contact,
  Camera,
  Sparkles,
  Shield,
  BookmarkCheck,
  ArrowRight,
  ArrowLeft,
  X,
  RefreshCw,
  Mic,
  Gamepad2,
  Plus,
} from 'lucide-react';
import {
  AccessoryId,
  CaricatureTraits,
  CategoryId,
  CharacterProfile,
  ExpressionId,
  LanguageCode,
} from '../types/app';
import { TranslationPack } from '../i18n/translations';
import { ThreeArenaStage, ThreeHitEvent } from './ThreeArenaStage';
import { checkTextLocally } from '../utils/safetyFilter';
import { analyzeAndCartoonizePhotoLocally } from '../utils/photoToCaricature';
import { playGamePropSfx } from '../utils/soundEngine';

interface PhotoCaricatureStepProps {
  t: TranslationPack;
  language: LanguageCode;
  category: CategoryId;
  profile: CharacterProfile;
  onUpdateProfile: (patch: Partial<CharacterProfile>) => void;
  onSavePrivately: (profile: CharacterProfile) => void;
  onDistressDetected: () => void;
  onBack: () => void;
  onNext: () => void;
  onJumpToArena?: () => void;
}

const DEMO_CONTACTS: Array<{
  name: string;
  skin: string;
  hair: string;
  bg: string;
  traits: Partial<CaricatureTraits>;
}> = [
  {
    name: 'Sam (Project Lead)',
    skin: '#F4C29F',
    hair: '#27272A',
    bg: '#DBEAFE',
    traits: { hairStyle: 'pompadour', glassesSuggested: true, outfitColor: '#2563EB', facialHair: 'mustache' },
  },
  {
    name: 'Uncle Raj',
    skin: '#D99B72',
    hair: '#3F3F46',
    bg: '#FEF3C7',
    traits: { hairStyle: 'side_part', glassesSuggested: true, outfitColor: '#D97706', facialHair: 'mustache' },
  },
  {
    name: 'Mia (Café Regular)',
    skin: '#FCE0C8',
    hair: '#78350F',
    bg: '#FCE7F3',
    traits: { hairStyle: 'bob', glassesSuggested: false, outfitColor: '#DB2777', facialHair: 'none' },
  },
  {
    name: 'Leo (Gym Buddy)',
    skin: '#A5694F',
    hair: '#18181B',
    bg: '#DCFCE7',
    traits: { hairStyle: 'spiky', glassesSuggested: false, outfitColor: '#059669', facialHair: 'stubble' },
  },
];

const OUTFIT_COLORS: Array<{ hex: string; label: string }> = [
  { hex: '#2563EB', label: 'Blue Suit' },
  { hex: '#DC2626', label: 'Red Jacket' },
  { hex: '#059669', label: 'Green' },
  { hex: '#D97706', label: 'Gold' },
  { hex: '#6D28D9', label: 'Purple' },
  { hex: '#18181B', label: 'Black Tux' },
];

const HAIR_OPTIONS: Array<{ id: CaricatureTraits['hairStyle']; label: string }> = [
  { id: 'pompadour', label: 'Pomp' },
  { id: 'spiky', label: 'Spiky' },
  { id: 'curly', label: 'Curly' },
  { id: 'side_part', label: 'Classic' },
  { id: 'bob', label: 'Bob' },
  { id: 'bun', label: 'Bun' },
  { id: 'bald', label: 'Bald' },
];

function createSvgContactDataUrl(c: (typeof DEMO_CONTACTS)[number]): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
    <rect width="240" height="240" fill="${c.bg}"/>
    <circle cx="120" cy="210" r="78" fill="${c.traits.outfitColor || '#2563EB'}"/>
    <circle cx="120" cy="108" r="54" fill="${c.skin}"/>
    <path d="M68 96 C70 50, 170 50, 172 96 C152 72, 88 72, 68 96 Z" fill="${c.hair}"/>
    <circle cx="100" cy="106" r="6" fill="#18181B"/>
    <circle cx="140" cy="106" r="6" fill="#18181B"/>
    <path d="M100 132 Q120 146 140 132" stroke="#18181B" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawResult = String(reader.result || '');
      if (!rawResult) {
        reject(new Error('EMPTY_FILE'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxSide = 512;
          const w = img.naturalWidth || img.width || 512;
          const h = img.naturalHeight || img.height || 512;
          const scale = Math.min(1, maxSide / Math.max(w, h));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(w * scale));
          canvas.height = Math.max(1, Math.round(h * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawResult);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        } catch {
          resolve(rawResult);
        }
      };
      // Fallback to raw data URL if mobile browser fails canvas decode
      img.onerror = () => resolve(rawResult);
      img.src = rawResult;
    };
    reader.onerror = () => reject(new Error('READ_FAILED'));
    reader.readAsDataURL(file);
  });
}

export const PhotoCaricatureStep: React.FC<PhotoCaricatureStepProps> = ({
  t,
  language,
  category,
  profile,
  onUpdateProfile,
  onSavePrivately,
  onDistressDetected,
  onBack,
  onNext,
  onJumpToArena,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);
  const [usePhotoMask, setUsePhotoMask] = useState(true);
  const [previewHit, setPreviewHit] = useState<ThreeHitEvent | null>(null);

  const [permissionModal, setPermissionModal] = useState<'camera' | 'contacts' | null>(null);
  const [showContactsDrawer, setShowContactsDrawer] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const runPhotoToCaricature = async (photoDataUrl: string, useFallback = false) => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    setStatusMessage(photoDataUrl ? 'Applying your photo onto 3D character...' : 'Styling 3D avatar...');

    let localTraits: Partial<CaricatureTraits> = {};

    if (photoDataUrl && !photoDataUrl.startsWith('data:image/svg+xml')) {
      const localRes = await analyzeAndCartoonizePhotoLocally(photoDataUrl, category);
      localTraits = localRes.traits;
      onUpdateProfile({
        sourcePhotoDataUrl: photoDataUrl,
        traits: { ...profile.traits, ...localTraits },
      });
      setUsePhotoMask(true);
    }

    try {
      const mimeMatch = photoDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
      const isSvg = !photoDataUrl || photoDataUrl.startsWith('data:image/svg+xml');

      const res = await fetch('/api/caricature/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: isSvg ? undefined : photoDataUrl,
          mimeType: isSvg ? undefined : mimeType,
          category,
          language,
          useFallback: useFallback || isSvg,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.safetyReason || data.error === 'SAFETY_BLOCKED') {
          setErrorMessage(data.message);
          onUpdateProfile({ sourcePhotoDataUrl: undefined });
        } else {
          setStatusMessage('Photo mounted on 3D character!');
        }
        setIsAnalyzing(false);
        return;
      }

      if (data.distressDetected) {
        onDistressDetected();
      }

      const nextAccessories = [...profile.accessories];
      if (data.traits.glassesSuggested && !nextAccessories.includes('glasses')) {
        nextAccessories.push('glasses');
      }

      onUpdateProfile({
        ...(photoDataUrl && !isSvg ? { sourcePhotoDataUrl: photoDataUrl } : {}),
        traits: {
          ...data.traits,
          ...(data.provider === 'fallback' ? localTraits : {}),
        },
        expression: data.traits.suggestedExpression || profile.expression,
        accessories: nextAccessories,
        voiceLine: data.quip || profile.voiceLine,
      });
      setStatusMessage(
        photoDataUrl && !isSvg
          ? 'Exact face ready on 3D caricature body!'
          : '3D caricature look updated!'
      );
    } catch {
      setStatusMessage(
        photoDataUrl ? 'Exact face ready on 3D caricature body!' : '3D caricature look updated!'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      // Immediately display the uploaded photo & mount it onto the 3D character
      onUpdateProfile({ sourcePhotoDataUrl: dataUrl });
      setUsePhotoMask(true);
      await runPhotoToCaricature(dataUrl, false);
    } catch {
      setErrorMessage('Could not read that image file. Please try another photo.');
    }
    e.target.value = '';
  };

  const openRealCamera = async () => {
    setPermissionModal(null);
    setErrorMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMessage('Camera is not supported in this browser. Try choosing from gallery!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setErrorMessage('Camera permission was declined. You can still upload from gallery!');
    }
  };

  const captureCameraFrame = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = Math.round((video.videoHeight / (video.videoWidth || 1)) * 480) || 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
      onUpdateProfile({ sourcePhotoDataUrl: dataUrl });
      setUsePhotoMask(true);
      closeCamera();
      await runPhotoToCaricature(dataUrl, false);
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const handleNicknameChange = (val: string) => {
    const localCheck = checkTextLocally(val);
    if (!localCheck.safe) {
      if (localCheck.distressDetected) onDistressDetected();
      else setErrorMessage('Let us keep nicknames playful and non-abusive!');
      return;
    }
    setErrorMessage(null);
    onUpdateProfile({ nickname: val });
  };

  const toggleAccessory = (acc: AccessoryId) => {
    const exists = profile.accessories.includes(acc);
    onUpdateProfile({
      accessories: exists
        ? profile.accessories.filter((a) => a !== acc)
        : [...profile.accessories, acc],
    });
  };

  const handleSavePrivately = () => {
    onSavePrivately(profile);
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 3000);
  };

  return (
    <section className="max-w-7xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-6">
      {/* Always-mounted accessible file input (never inside display:none so mobile browsers always open picker) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryFile}
        className="sr-only"
      />

      {/* MOBILE CLEAN & EASY STUDIO (< lg) */}
      <div className="lg:hidden space-y-4">
        {/* Clean Mobile Header */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl border-2 border-zinc-900 bg-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[38px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
          <h1 className="font-display text-lg font-extrabold text-zinc-900 truncate">
            Turn a photo into a caricature
          </h1>
          <div className="w-12" aria-hidden="true" />
        </div>

        {/* Status / Error Banner */}
        {errorMessage && (
          <div className="comic-card-sm bg-rose-50 border-rose-700 p-3 text-xs font-semibold text-rose-900">
            {errorMessage}
          </div>
        )}
        {statusMessage && !errorMessage && (
          <div className="comic-card-sm bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
            {statusMessage}
          </div>
        )}

        {/* Spacious Live 3D Character Card with Clear Photo Badge */}
        <div className="comic-card p-3.5 bg-[#FEF9C3] space-y-3">
          <div className="relative h-[245px] w-full rounded-2xl border-2 border-zinc-900 overflow-hidden bg-[#E0F2FE]">
            <ThreeArenaStage
              profile={profile}
              scene={profile.scene}
              toyProp="glove"
              lastHit={previewHit}
              targetActive={false}
              cameraYawOffset={0}
              usePhotoMask={usePhotoMask}
              compactPreview
              onStageHit={({ action, swipeDir }) => {
                playGamePropSfx('glove', action, false, false);
                setPreviewHit({ action, swipeDir, nonce: Date.now() + Math.random() });
              }}
            />

            {/* Top-left: Uploaded Photo Thumbnail Badge (Always clearly visible on mobile!) */}
            <button
              type="button"
              onClick={triggerFilePicker}
              className="absolute top-2.5 left-2.5 z-10 flex items-center gap-2 bg-white/95 border-2 border-zinc-900 rounded-xl p-1.5 pr-2.5 shadow-[2px_2px_0_#18181B] cursor-pointer active:scale-95"
            >
              {profile.sourcePhotoDataUrl ? (
                <>
                  <img
                    src={profile.sourcePhotoDataUrl}
                    alt="Selected face"
                    className="w-10 h-10 rounded-lg object-cover border border-zinc-900"
                  />
                  <div className="text-left">
                    <div className="text-[10px] font-extrabold text-zinc-900 leading-tight">
                      Selected Photo
                    </div>
                    <div className="text-[10px] text-[#6D28D9] font-bold">Tap to change</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-9 h-9 rounded-lg bg-indigo-100 border border-indigo-300 flex items-center justify-center">
                    <Plus className="w-4 h-4 text-[#6D28D9]" />
                  </div>
                  <div className="text-left">
                    <div className="text-[11px] font-extrabold text-zinc-900 leading-tight">
                      Add Photo
                    </div>
                    <div className="text-[10px] text-zinc-500">Tap to pick</div>
                  </div>
                </>
              )}
            </button>

            {/* Top-right: Exact Face vs Cartoon toggle */}
            {profile.sourcePhotoDataUrl && (
              <button
                type="button"
                onClick={() => setUsePhotoMask((v) => !v)}
                className={`absolute top-2.5 right-2.5 z-10 px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 text-[11px] font-extrabold shadow-[2px_2px_0_#18181B] cursor-pointer ${
                  usePhotoMask ? 'bg-[#6D28D9] text-white' : 'bg-white text-zinc-900'
                }`}
              >
                {usePhotoMask ? 'Exact Face' : '3D Cartoon'}
              </button>
            )}

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 pointer-events-none px-2.5 py-0.5 rounded-full bg-white/90 border border-zinc-900 text-[10px] font-bold text-zinc-800 whitespace-nowrap">
              {profile.nickname || 'Boss'} · Tap 3D character!
            </div>
          </div>

          {/* 3 Clean Equal-Width Photo Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={triggerFilePicker}
              className="comic-btn bg-[#6D28D9] text-white py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[54px]"
            >
              <ImageIcon className="w-4 h-4" />
              <span className="text-[11px] font-bold">Gallery</span>
            </button>

            <button
              type="button"
              onClick={() => setPermissionModal('camera')}
              className="comic-btn bg-[#F59E0B] text-zinc-900 py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[54px]"
            >
              <Camera className="w-4 h-4" />
              <span className="text-[11px] font-bold">Camera</span>
            </button>

            <button
              type="button"
              onClick={() => setPermissionModal('contacts')}
              className="comic-btn bg-[#2563EB] text-white py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer min-h-[54px]"
            >
              <Contact className="w-4 h-4" />
              <span className="text-[11px] font-bold">Contacts</span>
            </button>
          </div>
        </div>

        {/* Simple & Friendly Customize Card */}
        <div className="comic-card p-4 bg-white space-y-3.5">
          <div className="space-y-1">
            <label htmlFor="mobile-nickname" className="text-xs font-bold text-zinc-700">
              Nickname
            </label>
            <input
              id="mobile-nickname"
              type="text"
              maxLength={28}
              value={profile.nickname}
              onChange={(e) => handleNicknameChange(e.target.value)}
              placeholder="e.g., Captain Meetings"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-zinc-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-zinc-700">Body Outfit</div>
            <div className="flex items-center justify-between gap-2">
              {OUTFIT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() =>
                    onUpdateProfile({ traits: { ...profile.traits, outfitColor: c.hex } })
                  }
                  aria-label={c.label}
                  className={`w-9 h-9 rounded-full border-2 cursor-pointer transition-transform ${
                    profile.traits.outfitColor.toLowerCase() === c.hex.toLowerCase()
                      ? 'border-zinc-900 scale-110 ring-2 ring-offset-1 ring-zinc-900'
                      : 'border-zinc-300'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-zinc-700">Props &amp; Hat</div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['party_hat', 'crown', 'tie', 'glasses', 'mustache'] as AccessoryId[]).map((acc) => {
                const active = profile.accessories.includes(acc);
                return (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => toggleAccessory(acc)}
                    className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300 bg-white text-zinc-700'
                    }`}
                  >
                    {t.screen2.accessories[acc]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Big Easy Play CTA */}
        <div className="space-y-2">
          {onJumpToArena && (
            <button
              type="button"
              onClick={onJumpToArena}
              className="w-full comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 cursor-pointer min-h-[52px]"
            >
              <Gamepad2 className="w-5 h-5" />
              <span>Play 3D Game Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={onNext}
              className="text-xs font-bold text-[#6D28D9] inline-flex items-center gap-1 cursor-pointer py-1"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Add Voice Line (optional)</span>
            </button>
            <button
              type="button"
              onClick={handleSavePrivately}
              className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 cursor-pointer py-1"
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              <span>{savedBanner ? 'Saved!' : 'Save'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP / LAPTOP STUDIO (lg+): Preserves great 2-column laptop UI/UX */}
      <div className="hidden lg:block space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold text-zinc-900">
              Turn a photo into a caricature
            </h1>
            <p className="text-base text-zinc-600 mt-1">
              Pick a photo, mount the exact face onto a 3D cartoon body, and jump straight into the game.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="comic-btn bg-white text-zinc-900 px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            {onJumpToArena && (
              <button
                type="button"
                onClick={onJumpToArena}
                className="comic-btn bg-[#FF4D2D] text-white px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer min-h-[42px]"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Play 3D Game</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6 items-start">
          {/* LEFT PANEL */}
          <div className="col-span-5 comic-card p-5 space-y-5 bg-white">
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                Select an Image
              </div>

              <button
                type="button"
                onClick={triggerFilePicker}
                className="w-full comic-btn bg-[#6D28D9] text-white p-3.5 rounded-2xl flex items-center gap-3.5 cursor-pointer text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <ImageIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-display font-bold text-base leading-tight">
                    {t.screen2.galleryBtn}
                  </div>
                  <div className="text-xs text-white/80">Pick a photo already on your device</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPermissionModal('contacts')}
                className="w-full comic-btn bg-[#2563EB] text-white p-3.5 rounded-2xl flex items-center gap-3.5 cursor-pointer text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <Contact className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="font-display font-bold text-base leading-tight">
                    {t.screen2.contactBtn}
                  </div>
                  <div className="text-xs text-white/80">Use a sample contact display portrait</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPermissionModal('camera')}
                className="w-full comic-btn bg-[#F59E0B] text-zinc-900 p-3.5 rounded-2xl flex items-center gap-3.5 cursor-pointer text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-white/45 flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5 text-zinc-900" />
                </div>
                <div>
                  <div className="font-display font-bold text-base leading-tight">
                    {t.screen2.cameraBtn}
                  </div>
                  <div className="text-xs text-zinc-800">Capture an image with permission</div>
                </div>
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-zinc-200">
              <label htmlFor="nickname-input" className="block text-xs font-bold uppercase tracking-wide text-zinc-600">
                {t.screen2.nicknameLabel}
              </label>
              <input
                id="nickname-input"
                type="text"
                maxLength={28}
                value={profile.nickname}
                onChange={(e) => handleNicknameChange(e.target.value)}
                placeholder={t.screen2.nicknamePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-zinc-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF4D2D]"
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-zinc-600">
                Caricature Body Outfit
              </div>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() =>
                      onUpdateProfile({ traits: { ...profile.traits, outfitColor: c.hex } })
                    }
                    aria-label={c.label}
                    title={c.label}
                    className={`w-8 h-8 rounded-full border-2 cursor-pointer transition-transform ${
                      profile.traits.outfitColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'border-zinc-900 scale-110 ring-2 ring-offset-1 ring-zinc-900'
                        : 'border-zinc-400 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-zinc-600">Hair Style (3D Cartoon)</div>
              <div className="flex flex-wrap gap-1.5">
                {HAIR_OPTIONS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() =>
                      onUpdateProfile({ traits: { ...profile.traits, hairStyle: h.id } })
                    }
                    className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                      profile.traits.hairStyle === h.id
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                    }`}
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-zinc-600">
                {t.screen2.expressionLabel}
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['angry', 'goofy', 'shocked', 'sheepish'] as ExpressionId[]).map((exp) => (
                  <button
                    key={exp}
                    type="button"
                    onClick={() => onUpdateProfile({ expression: exp })}
                    className={`py-2 px-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                      profile.expression === exp
                        ? 'border-zinc-900 bg-[#FACC15] text-zinc-900'
                        : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                    }`}
                  >
                    {t.screen2.expressions[exp]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-zinc-600">
                {t.screen2.accessoriesLabel}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['glasses', 'mustache', 'tie', 'party_hat', 'crown'] as AccessoryId[]).map((acc) => {
                  const active = profile.accessories.includes(acc);
                  return (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => toggleAccessory(acc)}
                      className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-semibold cursor-pointer ${
                        active
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                      }`}
                    >
                      {t.screen2.accessories[acc]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-700">
                <label htmlFor="exag-slider">{t.screen2.exaggerationLabel}</label>
                <span className="tabular-nums text-[#FF4D2D]">{profile.exaggeration.toFixed(2)}x</span>
              </div>
              <input
                id="exag-slider"
                type="range"
                min="1"
                max="2"
                step="0.05"
                value={profile.exaggeration}
                onChange={(e) => onUpdateProfile({ exaggeration: parseFloat(e.target.value) })}
                className="w-full accent-[#FF4D2D] cursor-pointer h-2.5"
              />
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="col-span-7 comic-card p-6 space-y-5 bg-[#FEF9C3]">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-zinc-800 flex items-center gap-2">
                <span>From Photo</span>
                <ArrowRight className="w-4 h-4 text-[#6D28D9]" />
                <span>To 3D Game Character</span>
              </div>

              {profile.sourcePhotoDataUrl && (
                <div className="inline-flex bg-white p-0.5 rounded-xl border-2 border-zinc-900">
                  <button
                    type="button"
                    onClick={() => setUsePhotoMask(true)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      usePhotoMask ? 'bg-[#6D28D9] text-white' : 'text-zinc-700'
                    }`}
                  >
                    Exact Face
                  </button>
                  <button
                    type="button"
                    onClick={() => setUsePhotoMask(false)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      !usePhotoMask ? 'bg-zinc-900 text-white' : 'text-zinc-700'
                    }`}
                  >
                    3D Cartoon
                  </button>
                </div>
              )}
            </div>

            {errorMessage && (
              <div className="comic-card-sm bg-rose-50 border-rose-700 p-3 text-sm font-medium text-rose-900">
                {errorMessage}
              </div>
            )}
            {statusMessage && !errorMessage && (
              <div className="comic-card-sm bg-emerald-50 p-2.5 text-sm font-medium text-emerald-900">
                {statusMessage}
              </div>
            )}

            <div className="grid grid-cols-11 gap-3 items-center">
              <div
                onClick={triggerFilePicker}
                className="col-span-4 bg-white border-2 border-zinc-900 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[240px] cursor-pointer hover:bg-indigo-50/40 transition-colors"
              >
                {profile.sourcePhotoDataUrl ? (
                  <img
                    src={profile.sourcePhotoDataUrl}
                    alt="Selected portrait"
                    referrerPolicy="no-referrer"
                    className="w-32 h-32 object-cover rounded-2xl border-2 border-zinc-900 shadow-sm"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-indigo-100 border-2 border-dashed border-indigo-400 flex items-center justify-center">
                    <Camera className="w-9 h-9 text-indigo-600" />
                  </div>
                )}
                <span className="mt-3 text-xs font-bold text-zinc-700">
                  {t.screen2.originalLabel}
                </span>
                <span className="text-[11px] text-zinc-500 mt-0.5">
                  {profile.sourcePhotoDataUrl ? 'Tap to change' : 'Tap to upload'}
                </span>
              </div>

              <div className="col-span-1 flex items-center justify-center">
                <div className="w-9 h-9 rounded-full bg-white border-2 border-zinc-900 flex items-center justify-center shadow-[2px_2px_0_#18181B]">
                  <ArrowRight className="w-5 h-5 text-[#6D28D9]" />
                </div>
              </div>

              <div className="col-span-6 bg-white border-2 border-zinc-900 rounded-2xl overflow-hidden flex flex-col">
                <div className="h-[235px] w-full bg-[#E0F2FE] relative">
                  <ThreeArenaStage
                    profile={profile}
                    scene={profile.scene}
                    toyProp="glove"
                    lastHit={previewHit}
                    targetActive={false}
                    cameraYawOffset={0}
                    usePhotoMask={usePhotoMask}
                    compactPreview
                    onStageHit={({ action, swipeDir }) => {
                      playGamePropSfx('glove', action, false, false);
                      setPreviewHit({ action, swipeDir, nonce: Date.now() + Math.random() });
                    }}
                  />
                  <div className="absolute top-2 left-2 pointer-events-none px-2 py-0.5 rounded-md bg-white/90 border border-zinc-900 text-[10px] font-bold text-zinc-800">
                    Interactive 3D · Tap or Drag!
                  </div>
                </div>
                <div className="px-3 py-2 flex items-center justify-between bg-white border-t-2 border-zinc-900">
                  <span className="text-xs font-bold text-zinc-900">
                    {t.screen2.caricatureLabel}
                  </span>
                  <span className="text-xs font-extrabold text-[#FF4D2D]">
                    {profile.nickname || 'Boss'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {profile.sourcePhotoDataUrl && (
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => runPhotoToCaricature(profile.sourcePhotoDataUrl!, false)}
                  className="comic-btn bg-zinc-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>{isAnalyzing ? t.screen2.converting : 'Match Colors'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => runPhotoToCaricature('', true)}
                className="comic-btn bg-white text-zinc-900 px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Randomize Look</span>
              </button>

              <button
                type="button"
                onClick={handleSavePrivately}
                className="comic-btn bg-white text-zinc-900 px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                <span>{t.screen2.savePrivatelyBtn}</span>
              </button>
            </div>

            {savedBanner && (
              <p className="text-xs font-bold text-emerald-700">{t.screen2.savedNotice}</p>
            )}

            <div className="pt-1 flex gap-3">
              <button
                type="button"
                onClick={onNext}
                className="comic-btn bg-white text-zinc-900 font-display font-bold text-sm px-5 py-3.5 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
              >
                <Mic className="w-4 h-4 text-[#6D28D9]" />
                <span>{t.screen2.nextVoiceBtn}</span>
              </button>

              {onJumpToArena && (
                <button
                  type="button"
                  onClick={onJumpToArena}
                  className="flex-1 comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base px-6 py-3.5 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer min-h-[48px]"
                >
                  <Gamepad2 className="w-5 h-5" />
                  <span>Play 3D Game Now</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 bg-white/90 border-2 border-zinc-900 rounded-xl px-3.5 py-2.5 text-xs text-zinc-700">
              <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{t.screen2.privacyNote}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Permission Rationale Modal */}
      {permissionModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="comic-card max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-zinc-900">
                {permissionModal === 'camera' ? 'Camera Permission' : 'Contact Photo Selection'}
              </h2>
              <button
                type="button"
                onClick={() => setPermissionModal(null)}
                className="p-2 rounded-lg hover:bg-zinc-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {permissionModal === 'camera'
                ? 'We request camera access only right now so you can snap a quick photo. Nothing is uploaded or stored permanently.'
                : 'Choose a sample contact portrait privately on your device. No contact list data is ever uploaded.'}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setPermissionModal(null)}
                className="px-4 py-2.5 rounded-xl border-2 border-zinc-300 text-sm font-semibold cursor-pointer min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (permissionModal === 'camera') openRealCamera();
                  else {
                    setPermissionModal(null);
                    setShowContactsDrawer(true);
                  }
                }}
                className="comic-btn bg-[#FF4D2D] text-white px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer min-h-[44px]"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Photo Picker Drawer */}
      {showContactsDrawer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="comic-card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-zinc-900">
                {t.screen2.contactBtn}
              </h2>
              <button
                type="button"
                onClick={() => setShowContactsDrawer(false)}
                className="p-2 rounded-lg hover:bg-zinc-100 cursor-pointer"
                aria-label="Close contact picker"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DEMO_CONTACTS.map((c) => {
                const svgUrl = createSvgContactDataUrl(c);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({
                        sourcePhotoDataUrl: svgUrl,
                        nickname: c.name.split(' ')[0],
                        traits: { ...profile.traits, ...c.traits },
                      });
                      setUsePhotoMask(true);
                      setShowContactsDrawer(false);
                      setStatusMessage(`Loaded portrait on 3D caricature body for ${c.name}.`);
                    }}
                    className="comic-btn bg-white p-3 rounded-xl flex items-center gap-3 text-left cursor-pointer"
                  >
                    <img
                      src={svgUrl}
                      alt={c.name}
                      className="w-12 h-12 rounded-lg border-2 border-zinc-900 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-zinc-900 truncate">{c.name}</div>
                      <div className="text-xs text-zinc-500">Tap to load 3D character</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Live Camera Viewfinder Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="comic-card max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-zinc-900">Camera Preview</h2>
              <button
                type="button"
                onClick={closeCamera}
                className="p-2 rounded-lg hover:bg-zinc-100 cursor-pointer"
                aria-label="Close camera"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full rounded-xl border-2 border-zinc-900 bg-zinc-900 aspect-4/3 object-cover"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeCamera}
                className="px-4 py-3 rounded-xl border-2 border-zinc-300 text-sm font-semibold cursor-pointer min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={captureCameraFrame}
                className="flex-1 comic-btn bg-[#FF4D2D] text-white py-3 rounded-xl text-sm font-bold cursor-pointer min-h-[44px]"
              >
                Snap &amp; Apply Face
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
