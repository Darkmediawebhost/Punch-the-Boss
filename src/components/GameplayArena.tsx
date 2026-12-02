import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Hand,
  Sparkles,
  RotateCw,
  Sticker,
  Volume2,
  VolumeX,
  Wind,
  Tv,
  Box,
  RefreshCcw,
  Flame,
  Trophy,
  Zap,
  Upload,
  Camera,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  CategoryId,
  CharacterProfile,
  ComicBurst,
  HitActionType,
  LanguageCode,
  SceneId,
  StickerSpot,
  ToyPropId,
} from '../types/app';
import { TranslationPack, getSuggestedScene } from '../i18n/translations';
import { CaricatureCanvas, HitPose } from './CaricatureCanvas';
import { ThreeArenaStage, ThreeHitEvent } from './ThreeArenaStage';
import {
  playCharacterLine,
  playGamePropSfx,
  playVictoryFanfare,
} from '../utils/soundEngine';
import { analyzeAndCartoonizePhotoLocally } from '../utils/photoToCaricature';

interface GameplayArenaProps {
  t: TranslationPack;
  language: LanguageCode;
  profile: CharacterProfile;
  onUpdateProfile: (patch: Partial<CharacterProfile>) => void;
  onChangeScene: (scene: SceneId) => void;
  onGoCalm: () => void;
  onBackToStudio: () => void;
}

const SCENE_BACKGROUNDS: Record<SceneId, string> = {
  home: '/src/assets/images/scene_home_comic_1796090603638.jpg',
  workplace: '/src/assets/images/scene_workplace_comic_1796090603810.jpg',
  social: '/src/assets/images/scene_social_comic_1796090605873.jpg',
};

const BURST_COLORS = ['#FF4D2D', '#2563EB', '#D97706', '#059669', '#DB2777'];

const TOY_PROPS: Array<{ id: ToyPropId; label: string; badge: string }> = [
  { id: 'glove', label: 'Boxing Glove', badge: 'POW' },
  { id: 'foam_hand', label: 'Foam Hand', badge: 'SLAP' },
  { id: 'squeaky_hammer', label: 'Squeaky Hammer', badge: 'BONK' },
  { id: 'rubber_duck', label: 'Rubber Duck', badge: 'QUACK' },
  { id: 'feather', label: 'Tickle Feather', badge: 'HEHE' },
];

const QUICK_PRESETS: Array<{
  id: string;
  label: string;
  category: CategoryId;
  patch: Partial<CharacterProfile>;
}> = [
  {
    id: 'boss',
    label: 'The Boss',
    category: 'colleagues',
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
    id: 'friend',
    label: 'Late Friend',
    category: 'friends',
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
    id: 'relative',
    label: 'Nosy Uncle',
    category: 'relatives',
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
  {
    id: 'family',
    label: 'Drama Sibling',
    category: 'family',
    patch: {
      nickname: 'Remote Hogger',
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
];

export const GameplayArena: React.FC<GameplayArenaProps> = ({
  t,
  language,
  profile,
  onUpdateProfile,
  onChangeScene,
  onGoCalm,
  onBackToStudio,
}) => {
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  // Default to Three.js 3D Game Mode!
  const [arenaMode, setArenaMode] = useState<'3d' | '2d'>('3d');
  const [toyProp, setToyProp] = useState<ToyPropId>('glove');
  const [usePhotoMask, setUsePhotoMask] = useState<boolean>(true);
  const [cameraYawOffset, setCameraYawOffset] = useState<number>(0);

  // Arcade Game State
  const [round, setRound] = useState<number>(1);
  const [stressLevel, setStressLevel] = useState<number>(100);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [bestCombo, setBestCombo] = useState<number>(0);
  const [megaCharge, setMegaCharge] = useState<number>(0);
  const [hitCount, setHitCount] = useState<number>(0);
  const [targetActive, setTargetActive] = useState<boolean>(true);

  const [hitPose, setHitPose] = useState<HitPose>('idle');
  const [lastThreeHit, setLastThreeHit] = useState<ThreeHitEvent | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bursts, setBursts] = useState<ComicBurst[]>([]);
  const [stickers, setStickers] = useState<StickerSpot[]>([]);
  const [speechText, setSpeechText] = useState<string>(
    profile.voiceLine || t.arena.oneLiners[0]
  );
  const [captionText, setCaptionText] = useState<string>('');
  const [muted, setMuted] = useState<boolean>(false);
  const hapticsEnabled = true;
  const showCaptions = true;

  // Optional Webcam Air-Slap Gesture Mode (Slide 7)
  const [gestureActive, setGestureActive] = useState<boolean>(false);
  const [gestureStatus, setGestureStatus] = useState<string>('');
  const gestureVideoRef = useRef<HTMLVideoElement | null>(null);
  const gestureStreamRef = useRef<MediaStream | null>(null);

  const resetPoseTimerRef = useRef<number | null>(null);
  const comboTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetPoseTimerRef.current) window.clearTimeout(resetPoseTimerRef.current);
      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
      if (gestureStreamRef.current) {
        gestureStreamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  // Toggle Target Ring periodically so players get fun critical windows
  useEffect(() => {
    if (stressLevel <= 0) return;
    const id = window.setInterval(() => {
      setTargetActive((prev) => !prev);
    }, 3200);
    return () => window.clearInterval(id);
  }, [stressLevel]);

  const triggerReaction = useCallback(
    (
      action: HitActionType,
      clientX?: number,
      clientY?: number,
      swipeDir?: 'left' | 'right',
      isCritical = false,
      isMega = false
    ) => {
      if (stressLevel <= 0) return;

      // 1. Play prop & comic SFX
      playGamePropSfx(toyProp, action, isCritical || isMega, muted);

      // 2. Haptics if supported
      if (hapticsEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(isMega ? [40, 25, 50] : action === 'punch' ? [25, 20, 35] : 20);
      }

      // 3. Send hit to Three.js 3D Stage
      setLastThreeHit({
        action,
        swipeDir,
        nonce: Date.now() + Math.random(),
        isCritical: isCritical || isMega,
      });

      // 4. Update 2D Pose
      let nextPose: HitPose = 'slap-right';
      if (action === 'slap') {
        nextPose =
          swipeDir === 'left'
            ? 'slap-left'
            : swipeDir === 'right'
            ? 'slap-right'
            : Math.random() > 0.5
            ? 'slap-left'
            : 'slap-right';
      } else if (action === 'punch') {
        nextPose = 'punch';
      } else if (action === 'squish') {
        nextPose = 'squish';
      } else if (action === 'spin') {
        nextPose = 'spin';
      } else {
        nextPose = 'dizzy';
      }
      setHitPose(nextPose);

      if (resetPoseTimerRef.current) window.clearTimeout(resetPoseTimerRef.current);
      resetPoseTimerRef.current = window.setTimeout(() => {
        setHitPose('idle');
      }, action === 'spin' ? 480 : 280);

      // 5. Playful 2D dodge
      setPos((prev) => ({
        x: Math.max(-55, Math.min(55, prev.x + (Math.random() - 0.5) * 34)),
        y: Math.max(-22, Math.min(22, prev.y + (Math.random() - 0.5) * 18)),
      }));

      // 6. Combo & Score calculation
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));

      if (comboTimerRef.current) window.clearTimeout(comboTimerRef.current);
      comboTimerRef.current = window.setTimeout(() => {
        setCombo(0);
      }, 2400);

      const multiplier = Math.min(5, 1 + Math.floor(nextCombo / 3));
      const basePoints = isMega ? 350 : isCritical ? 200 : 100;
      const gained = basePoints * multiplier;
      setScore((s) => s + gained);

      if (!isMega) {
        setMegaCharge((m) => Math.min(100, m + (isCritical ? 28 : 16)));
      }

      // 7. Burst text at tap location or stage center
      let bx = 50;
      let by = 36;
      if (stageBoxRef.current && clientX !== undefined && clientY !== undefined) {
        const rect = stageBoxRef.current.getBoundingClientRect();
        bx = Math.max(15, Math.min(85, ((clientX - rect.left) / rect.width) * 100));
        by = Math.max(15, Math.min(78, ((clientY - rect.top) / rect.height) * 100));
      }

      const rawWord = t.arena.burstWords[Math.floor(Math.random() * t.arena.burstWords.length)];
      const burstWord = isMega
        ? `MEGA BOING! +${gained}`
        : isCritical
        ? `CRIT ${rawWord} +${gained}`
        : nextCombo >= 3
        ? `${rawWord} x${multiplier}!`
        : rawWord;

      const burstId = `${Date.now()}_${Math.random()}`;
      setBursts((prev) => [
        ...prev.slice(-5),
        {
          id: burstId,
          word: burstWord,
          x: bx,
          y: by,
          color: BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)],
        },
      ]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== burstId));
      }, 780);

      // 8. Stickers for 2D mode
      if (action === 'sticker' || Math.random() > 0.6) {
        const kinds: StickerSpot['kind'][] = ['bandage', 'star', 'spiral', 'heart'];
        const chosenKind =
          action === 'sticker' ? kinds[Math.floor(Math.random() * kinds.length)] : 'bandage';
        setStickers((prev) => [
          ...prev.slice(-6),
          {
            id: `stk_${Date.now()}_${Math.random()}`,
            x: Math.max(26, Math.min(74, bx)),
            y: Math.max(24, Math.min(72, by)),
            kind: chosenKind,
            rotate: Math.round((Math.random() - 0.5) * 36),
          },
        ]);
      }

      // 9. Funny one-liner + voice every 3rd hit
      const allLines = [
        ...(profile.voiceLine ? [profile.voiceLine] : []),
        ...t.arena.oneLiners,
      ];
      const nextLine = allLines[Math.floor(Math.random() * allLines.length)];
      setSpeechText(nextLine);
      setCaptionText(`[${rawWord}] "${nextLine}"`);

      if (hitCount % 3 === 0) {
        playCharacterLine({
          text: nextLine,
          language,
          filter: profile.voiceFilter,
          recordedAudioDataUrl: profile.recordedAudioDataUrl,
          voiceMode: profile.voiceMode,
          muted,
        });
      }

      // 10. Stress Meter reduction scaled by round
      const baseDrop = isMega ? 32 : isCritical ? 16 : 9;
      const roundAdjustedDrop = Math.max(5, Math.round(baseDrop / (1 + (round - 1) * 0.2)));
      setHitCount((c) => c + 1);
      setStressLevel((prevStress) => {
        const next = Math.max(0, prevStress - roundAdjustedDrop);
        if (next === 0 && prevStress > 0) {
          playVictoryFanfare(muted);
        }
        return next;
      });
    },
    [
      combo,
      hapticsEnabled,
      hitCount,
      language,
      muted,
      profile,
      round,
      stressLevel,
      t.arena.burstWords,
      t.arena.oneLiners,
      toyProp,
    ]
  );

  const triggerMegaBoing = useCallback(() => {
    if (megaCharge < 100 || stressLevel <= 0) return;
    setMegaCharge(0);
    triggerReaction('spin', undefined, undefined, 'right', true, true);
  }, [megaCharge, stressLevel, triggerReaction]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        if (arenaMode === '3d') setCameraYawOffset((y) => Math.max(-1.2, y - 0.25));
        else setPos((p) => ({ ...p, x: Math.max(-70, p.x - 16) }));
      }
      if (e.key === 'ArrowRight') {
        if (arenaMode === '3d') setCameraYawOffset((y) => Math.min(1.2, y + 0.25));
        else setPos((p) => ({ ...p, x: Math.min(70, p.x + 16) }));
      }
      if (e.key === '1' || e.key === ' ') {
        e.preventDefault();
        triggerReaction('slap');
      }
      if (e.key === '2') triggerReaction('punch');
      if (e.key === '3') triggerReaction('squish');
      if (e.key === '4') triggerReaction('spin');
      if (e.key === '5') triggerReaction('sticker');
      if (e.key.toLowerCase() === 'm') triggerMegaBoing();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [arenaMode, triggerMegaBoing, triggerReaction]);

  // Optional Webcam Air-Slap Gesture Loop
  useEffect(() => {
    if (!gestureActive) return;
    let raf = 0;
    let lastTrigger = 0;
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 48;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    let prevData: Uint8ClampedArray | null = null;

    const tick = () => {
      raf = window.requestAnimationFrame(tick);
      const vid = gestureVideoRef.current;
      if (!vid || !ctx || vid.readyState < 2) return;
      ctx.drawImage(vid, 0, 0, 64, 48);
      const frame = ctx.getImageData(0, 0, 64, 48).data;
      if (prevData) {
        let diffSum = 0;
        let leftMotion = 0;
        let rightMotion = 0;
        for (let y = 0; y < 48; y += 2) {
          for (let x = 0; x < 64; x += 2) {
            const idx = (y * 64 + x) * 4;
            const d =
              Math.abs(frame[idx] - prevData[idx]) +
              Math.abs(frame[idx + 1] - prevData[idx + 1]) +
              Math.abs(frame[idx + 2] - prevData[idx + 2]);
            if (d > 95) {
              diffSum++;
              if (x < 32) leftMotion++;
              else rightMotion++;
            }
          }
        }
        const now = Date.now();
        if (diffSum > 115 && now - lastTrigger > 550) {
          lastTrigger = now;
          const dir = leftMotion > rightMotion ? 'right' : 'left';
          triggerReaction('slap', undefined, undefined, dir);
        }
      }
      prevData = new Uint8ClampedArray(frame);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [gestureActive, triggerReaction]);

  const toggleAirSlapCamera = async () => {
    if (gestureActive) {
      if (gestureStreamRef.current) {
        gestureStreamRef.current.getTracks().forEach((tr) => tr.stop());
        gestureStreamRef.current = null;
      }
      setGestureActive(false);
      setGestureStatus('');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setGestureStatus('Camera not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      gestureStreamRef.current = stream;
      setGestureActive(true);
      setGestureStatus('Wave your hand in front of camera to Air-Slap!');
      window.setTimeout(() => {
        if (gestureVideoRef.current) {
          gestureVideoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      setGestureStatus('Camera permission declined. Use mouse/touch/keys instead!');
    }
  };

  const handleStage2DPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleStage2DPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current) {
      triggerReaction('slap', e.clientX, e.clientY);
      return;
    }
    const dx = e.clientX - swipeStartRef.current.x;
    swipeStartRef.current = null;
    if (Math.abs(dx) > 36) {
      triggerReaction('slap', e.clientX, e.clientY, dx > 0 ? 'right' : 'left');
    } else {
      triggerReaction('punch', e.clientX, e.clientY);
    }
  };

  const resetSession = (nextRound = round) => {
    setRound(nextRound);
    setStressLevel(100);
    setStickers([]);
    setCombo(0);
    setPos({ x: 0, y: 0 });
    setCaptionText('');
  };

  const handleQuickPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const rawUrl = reader.result;
        onUpdateProfile({ sourcePhotoDataUrl: rawUrl });
        setUsePhotoMask(true);
        const res = await analyzeAndCartoonizePhotoLocally(rawUrl, profile.category);
        onUpdateProfile({
          sourcePhotoDataUrl: rawUrl,
          traits: { ...profile.traits, ...res.traits },
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleFetchFreshLine = async () => {
    try {
      const res = await fetch('/api/comic/one-liner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: profile.category,
          language,
          nickname: profile.nickname,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.line) {
          setSpeechText(data.line);
          setCaptionText(data.line);
          playCharacterLine({
            text: data.line,
            language,
            filter: profile.voiceFilter,
            voiceMode: 'tts',
            muted,
          });
        }
      }
    } catch {
      // Fallback silently
    }
  };

  const multiplier = Math.min(5, 1 + Math.floor(combo / 3));

  const cycleScene = () => {
    const order: SceneId[] = ['workplace', 'home', 'social'];
    const idx = order.indexOf(profile.scene);
    onChangeScene(order[(idx + 1) % order.length]);
  };

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-5 space-y-2.5 sm:space-y-4">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        onChange={handleQuickPhotoUpload}
        className="sr-only"
      />

      {/* MOBILE CLEAN TOP BAR (< lg): Everything fits cleanly on one screen with zero overflow */}
      <div className="flex lg:hidden items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <select
            aria-label="Choose character preset"
            value={QUICK_PRESETS.find((p) => p.patch.nickname === profile.nickname)?.id || 'custom'}
            onChange={(e) => {
              const found = QUICK_PRESETS.find((p) => p.id === e.target.value);
              if (found) {
                onUpdateProfile({
                  ...found.patch,
                  scene: getSuggestedScene(found.category),
                });
              }
            }}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-white text-xs font-bold cursor-pointer min-h-[38px] max-w-[125px] truncate"
          >
            <option value="custom">{profile.nickname || 'Boss'}</option>
            {QUICK_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-[#FEF08A] text-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[38px] shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cycleScene}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-[#FACC15] text-zinc-900 text-xs font-bold cursor-pointer min-h-[38px]"
            title="Tap to change scene"
          >
            {t.scenes[profile.scene].name.replace(' Scene', '')}
          </button>

          <button
            type="button"
            onClick={() => setArenaMode((m) => (m === '3d' ? '2d' : '3d'))}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-zinc-900 text-white text-xs font-bold cursor-pointer min-h-[38px]"
          >
            {arenaMode.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="p-2 rounded-xl border-2 border-zinc-900 bg-white cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-zinc-900" />}
          </button>
        </div>
      </div>

      {/* DESKTOP / LAPTOP TOP BAR (lg+): Preserves full controls */}
      <div className="hidden lg:flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex bg-zinc-200 p-0.5 rounded-xl border-2 border-zinc-900 shrink-0">
            <button
              type="button"
              onClick={() => setArenaMode('3d')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer inline-flex items-center gap-1 ${
                arenaMode === '3d' ? 'bg-[#FF4D2D] text-white' : 'text-zinc-800 hover:bg-white/60'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D</span>
            </button>
            <button
              type="button"
              onClick={() => setArenaMode('2d')}
              className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                arenaMode === '2d' ? 'bg-zinc-900 text-white' : 'text-zinc-800 hover:bg-white/60'
              }`}
            >
              2D
            </button>
          </div>

          <select
            aria-label="Choose character preset"
            value={QUICK_PRESETS.find((p) => p.patch.nickname === profile.nickname)?.id || 'custom'}
            onChange={(e) => {
              const found = QUICK_PRESETS.find((p) => p.id === e.target.value);
              if (found) {
                onUpdateProfile({
                  ...found.patch,
                  scene: getSuggestedScene(found.category),
                });
              }
            }}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-white text-xs font-bold cursor-pointer min-h-[36px]"
          >
            <option value="custom">Custom: {profile.nickname || 'Boss'}</option>
            {QUICK_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                Preset: {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-[#FEF08A] text-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[36px] shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
          </button>

          <button
            type="button"
            onClick={onBackToStudio}
            className="px-2.5 py-1.5 rounded-xl border-2 border-zinc-900 bg-white text-xs font-semibold cursor-pointer min-h-[36px] hover:bg-zinc-50 shrink-0"
          >
            Customize
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {(['workplace', 'home', 'social'] as SceneId[]).map((scene) => (
            <button
              key={scene}
              type="button"
              onClick={() => onChangeScene(scene)}
              className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer min-h-[36px] shrink-0 ${
                profile.scene === scene
                  ? 'border-zinc-900 bg-[#FACC15] text-zinc-900'
                  : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
              }`}
            >
              {t.scenes[scene].name.replace(' Scene', '')}
            </button>
          ))}

          <button
            type="button"
            onClick={toggleAirSlapCamera}
            className={`px-2.5 py-1.5 rounded-lg border-2 text-xs font-bold cursor-pointer min-h-[36px] inline-flex items-center gap-1 shrink-0 ${
              gestureActive
                ? 'border-zinc-900 bg-emerald-500 text-white'
                : 'border-zinc-900 bg-white text-zinc-800 hover:bg-emerald-50'
            }`}
            title="Optional Webcam Hand Air-Slap"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{gestureActive ? 'Air-Slap ON' : 'Air-Slap'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="p-2 rounded-lg border-2 border-zinc-900 bg-white cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4 text-zinc-900" />}
          </button>
        </div>
      </div>

      {/* Compact Mobile-Friendly Arcade HUD */}
      <div className="comic-card-sm p-2.5 sm:p-3.5 bg-white grid grid-cols-1 lg:grid-cols-12 gap-2.5 sm:gap-3 items-center">
        <div className="lg:col-span-5 space-y-1">
          <div className="flex items-center justify-between text-xs font-bold text-zinc-900 gap-2">
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="px-2 py-0.5 rounded-md bg-zinc-900 text-white text-[10px] shrink-0">
                R{round}
              </span>
              <span className="truncate">{profile.nickname || 'Boss'}</span>
            </span>
            <span className="tabular-nums text-[11px] shrink-0">
              {stressLevel}% · {hitCount} Hits
            </span>
          </div>
          <div className="w-full h-3 sm:h-3.5 bg-zinc-100 border-2 border-zinc-900 rounded-full overflow-hidden">
            <div
              className="h-full transition-all duration-200"
              style={{
                width: `${stressLevel}%`,
                backgroundColor:
                  stressLevel > 60 ? '#FF4D2D' : stressLevel > 25 ? '#FACC15' : '#10B981',
              }}
            />
          </div>
        </div>

        {/* Score + Combo + Mega + Calm Actions */}
        <div className="lg:col-span-7 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 sm:gap-4 bg-zinc-50 border-2 border-zinc-900 rounded-xl px-2.5 sm:px-3 py-1.5 flex-1">
            <div>
              <div className="text-[9px] font-bold uppercase text-zinc-500">Score</div>
              <div className="font-display text-sm sm:text-base font-extrabold text-zinc-900 tabular-nums leading-none">
                {score.toLocaleString()}
              </div>
            </div>

            <div>
              <div className="text-[9px] font-bold uppercase text-zinc-500">Combo</div>
              <div
                className={`font-display text-sm sm:text-base font-extrabold tabular-nums leading-none flex items-center gap-0.5 ${
                  combo >= 3 ? 'text-[#FF4D2D]' : 'text-zinc-800'
                }`}
              >
                {combo >= 3 && <Flame className="w-3.5 h-3.5" />}
                <span>{combo}x</span>
              </div>
            </div>

            <button
              type="button"
              disabled={megaCharge < 100}
              onClick={triggerMegaBoing}
              className={`ml-auto px-2.5 py-1 rounded-lg border-2 border-zinc-900 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-all ${
                megaCharge >= 100
                  ? 'bg-[#FACC15] text-zinc-900 animate-bounce shadow-[2px_2px_0_#18181B]'
                  : 'bg-white text-zinc-400 cursor-not-allowed'
              }`}
            >
              <Zap className="w-3 h-3" />
              <span>{megaCharge >= 100 ? 'MEGA!' : `${megaCharge}%`}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => resetSession(round)}
            aria-label="Reset round"
            className="p-2 sm:px-3 sm:py-2 rounded-xl border-2 border-zinc-900 bg-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[38px] hover:bg-zinc-50 shrink-0"
          >
            <RefreshCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={onGoCalm}
            className="comic-btn bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[38px] shrink-0"
          >
            <Wind className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.arena.windDownBtn}</span>
            <span className="sm:hidden">Calm</span>
          </button>
        </div>
      </div>

      {/* Main Game Arena + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
        {/* Stage Column */}
        <div className="lg:col-span-8 space-y-2.5 sm:space-y-3">
          <div
            ref={stageBoxRef}
            className="comic-card relative overflow-hidden h-[43svh] min-h-[285px] max-h-[420px] sm:max-h-none sm:h-[460px] lg:h-[500px] select-none"
          >
            {arenaMode === '3d' ? (
              <ThreeArenaStage
                profile={profile}
                scene={profile.scene}
                toyProp={toyProp}
                lastHit={lastThreeHit}
                targetActive={targetActive && stressLevel > 0}
                cameraYawOffset={cameraYawOffset}
                usePhotoMask={usePhotoMask}
                onStageHit={({ action, swipeDir, screenX, screenY, hitCritical }) => {
                  triggerReaction(action, screenX, screenY, swipeDir, hitCritical);
                }}
              />
            ) : (
              <div
                onPointerDown={handleStage2DPointerDown}
                onPointerUp={handleStage2DPointerUp}
                role="application"
                aria-label="2D Cartoon Comic Arena Stage"
                className="relative w-full h-full touch-none cursor-pointer flex flex-col items-center justify-end pb-8"
              >
                <img
                  src={SCENE_BACKGROUNDS[profile.scene]}
                  alt={t.scenes[profile.scene].name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/10 pointer-events-none" />
                <div
                  className="relative z-10 transition-transform duration-150"
                  style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
                >
                  <CaricatureCanvas
                    traits={profile.traits}
                    expression={profile.expression}
                    exaggeration={profile.exaggeration}
                    accessories={profile.accessories}
                    hitPose={hitPose}
                    stickers={stickers}
                    photoOverlayUrl={usePhotoMask ? profile.sourcePhotoDataUrl : undefined}
                    size={235}
                  />
                </div>
              </div>
            )}

            {/* Speech Bubble Overlay */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none max-w-[88%] sm:max-w-md">
              <div className="bg-white/95 border-2 border-zinc-900 rounded-2xl px-4 py-1.5 text-center text-xs sm:text-sm font-bold text-zinc-900 shadow-[3px_3px_0_#18181B]">
                &ldquo;{speechText}&rdquo;
              </div>
            </div>

            {/* 3D Camera & Photo Mask Quick Overlay Controls */}
            {arenaMode === '3d' && (
              <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCameraYawOffset((y) => Math.max(-1.2, y - 0.35))}
                  aria-label="Rotate camera left"
                  className="hidden sm:flex p-2 rounded-lg border-2 border-zinc-900 bg-white/90 hover:bg-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCameraYawOffset(0)}
                  aria-label="Reset camera angle"
                  className="hidden sm:flex p-2 rounded-lg border-2 border-zinc-900 bg-white/90 hover:bg-white cursor-pointer"
                  title="Center Camera"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCameraYawOffset((y) => Math.min(1.2, y + 0.35))}
                  aria-label="Rotate camera right"
                  className="hidden sm:flex p-2 rounded-lg border-2 border-zinc-900 bg-white/90 hover:bg-white cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {profile.sourcePhotoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setUsePhotoMask((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border-2 border-zinc-900 text-[11px] font-bold cursor-pointer ${
                      usePhotoMask ? 'bg-[#FACC15] text-zinc-900' : 'bg-white/90 text-zinc-700'
                    }`}
                  >
                    {usePhotoMask ? 'Exact Face ON' : 'Exact Face OFF'}
                  </button>
                )}
              </div>
            )}

            {/* Critical Ring Indicator Pill */}
            {arenaMode === '3d' && targetActive && stressLevel > 0 && (
              <div className="hidden sm:block absolute bottom-3 right-3 z-10 pointer-events-none bg-[#FACC15] border-2 border-zinc-900 rounded-xl px-2.5 py-1 text-[11px] font-extrabold text-zinc-900 shadow-[2px_2px_0_#18181B]">
                Hit Gold Ring for 2x CRIT!
              </div>
            )}

            {/* Optional Mini Webcam Preview when Air-Slap is ON */}
            {gestureActive && (
              <div className="absolute top-14 right-3 z-20 rounded-xl overflow-hidden border-2 border-zinc-900 bg-black w-24 h-18 shadow-md">
                <video
                  ref={gestureVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              </div>
            )}

            {/* Floating Comic Bursts */}
            {bursts.map((b) => (
              <div
                key={b.id}
                className="absolute z-20 pointer-events-none animate-comic-pop font-display font-extrabold text-lg sm:text-2xl tracking-tight px-3 py-1 rounded-xl border-2 border-zinc-900 bg-[#FACC15] shadow-[3px_3px_0_#18181B] whitespace-nowrap"
                style={{
                  left: `${b.x}%`,
                  top: `${b.y}%`,
                  color: b.color,
                }}
              >
                {b.word}
              </div>
            ))}

            {/* Round Cleared Celebration Modal */}
            {stressLevel === 0 && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                className="absolute inset-0 z-30 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
              >
                <div className="comic-card bg-[#FFFBEB] max-w-md w-full p-6 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#FACC15] border-2 border-zinc-900 flex items-center justify-center mx-auto">
                    <Trophy className="w-6 h-6 text-zinc-900" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-extrabold text-zinc-900">
                      Round {round} Cleared!
                    </h3>
                    <p className="text-sm text-zinc-600 mt-1">
                      Stress meter emptied! Ready for a faster round or a calm reset?
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white border-2 border-zinc-900 rounded-xl p-2">
                      <div className="text-[10px] font-bold text-zinc-500">SCORE</div>
                      <div className="font-display font-extrabold text-base">{score}</div>
                    </div>
                    <div className="bg-white border-2 border-zinc-900 rounded-xl p-2">
                      <div className="text-[10px] font-bold text-zinc-500">BEST COMBO</div>
                      <div className="font-display font-extrabold text-base">{bestCombo}x</div>
                    </div>
                    <div className="bg-white border-2 border-zinc-900 rounded-xl p-2">
                      <div className="text-[10px] font-bold text-zinc-500">HITS</div>
                      <div className="font-display font-extrabold text-base">{hitCount}</div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => resetSession(round + 1)}
                      className="flex-1 comic-btn bg-[#FF4D2D] text-white py-2.5 px-4 rounded-xl text-sm font-bold cursor-pointer"
                    >
                      Next Round ({round + 1})
                    </button>
                    <button
                      type="button"
                      onClick={onGoCalm}
                      className="flex-1 comic-btn bg-emerald-600 text-white py-2.5 px-4 rounded-xl text-sm font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Wind className="w-4 h-4" />
                      <span>{t.arena.windDownBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile-First Thumb Controls Dock (visible directly below stage on phones/tablets) */}
          <div className="lg:hidden space-y-2">
            {/* Scrollable Toy Props Row */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {TOY_PROPS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setToyProp(p.id)}
                  className={`px-3 py-1.5 rounded-xl border-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-transform active:scale-95 ${
                    toyProp === p.id
                      ? 'border-zinc-900 bg-[#FEF08A] text-zinc-900 shadow-[2px_2px_0_#18181B]'
                      : 'border-zinc-300 bg-white text-zinc-700'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* 5-Button Instant Thumb Action Bar */}
            <div className="grid grid-cols-5 gap-1.5">
              <button
                type="button"
                onClick={() => triggerReaction('slap')}
                className="comic-btn bg-[#FF4D2D] text-white py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[54px]"
              >
                <Hand className="w-4 h-4" />
                <span className="text-[11px] font-extrabold">Slap</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('punch')}
                className="comic-btn bg-[#FACC15] text-zinc-900 py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[54px]"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-[11px] font-extrabold">Punch</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('squish')}
                className="comic-btn bg-[#DBEAFE] text-zinc-900 py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[54px]"
              >
                <Sparkles className="w-4 h-4 text-[#2563EB]" />
                <span className="text-[11px] font-extrabold">Squish</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('spin')}
                className="comic-btn bg-white text-zinc-900 py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[54px]"
              >
                <RotateCw className="w-4 h-4" />
                <span className="text-[11px] font-extrabold">Spin</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('sticker')}
                className="comic-btn bg-white text-zinc-900 py-2.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 cursor-pointer min-h-[54px]"
              >
                <Sticker className="w-4 h-4 text-rose-600" />
                <span className="text-[11px] font-extrabold">Pop</span>
              </button>
            </div>
          </div>

          {/* Captions & Hint Bar */}
          {showCaptions && (
            <div className="comic-card-sm bg-white px-3 sm:px-4 py-2 text-xs font-medium text-zinc-800 flex items-center justify-between gap-2">
              <span className="truncate">
                {gestureStatus ||
                  captionText ||
                  'Tap character to punch, swipe to slap, drag background to rotate!'}
              </span>
              <button
                type="button"
                onClick={handleFetchFreshLine}
                className="text-xs font-bold text-[#2563EB] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Line
              </button>
            </div>
          )}
        </div>

        {/* Desktop Right Arcade Controls: 3D Toy Props + Comic Action Buttons */}
        <div className="hidden lg:block lg:col-span-4 space-y-4">
          {/* 3D Toy Prop Selector */}
          <div className="comic-card p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-extrabold text-zinc-900">
                Choose 3D Toy Prop
              </h2>
              <span className="text-[11px] font-bold text-zinc-500">Keys 1-5 · M Mega</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {TOY_PROPS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setToyProp(p.id)}
                  className={`px-2.5 py-2 rounded-xl border-2 text-xs font-bold flex items-center justify-between cursor-pointer ${
                    toyProp === p.id
                      ? 'border-zinc-900 bg-[#FEF08A] text-zinc-900 shadow-[2px_2px_0_#18181B]'
                      : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                  }`}
                >
                  <span className="truncate">{p.label}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-white ml-1">
                    {p.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="comic-card p-4 space-y-2.5">
            <h2 className="font-display text-base font-extrabold text-zinc-900">
              Comic Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => triggerReaction('slap')}
                className="comic-btn bg-[#FF4D2D] text-white font-display font-bold py-2.5 px-4 rounded-xl flex items-center justify-between cursor-pointer min-h-[44px]"
              >
                <span className="flex items-center gap-2">
                  <Hand className="w-4 h-4" />
                  <span>{t.arena.actions.slap}</span>
                </span>
                <span className="text-xs opacity-90">[1] SLAP!</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('punch')}
                className="comic-btn bg-[#FACC15] text-zinc-900 font-display font-bold py-2.5 px-4 rounded-xl flex items-center justify-between cursor-pointer min-h-[44px]"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>{t.arena.actions.punch}</span>
                </span>
                <span className="text-xs opacity-80">[2] POW!</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('squish')}
                className="comic-btn bg-[#DBEAFE] text-zinc-900 font-display font-bold py-2.5 px-4 rounded-xl flex items-center justify-between cursor-pointer min-h-[44px]"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#2563EB]" />
                  <span>{t.arena.actions.squish}</span>
                </span>
                <span className="text-xs opacity-80">[3] BOING!</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('spin')}
                className="comic-btn bg-white text-zinc-900 font-display font-bold py-2.5 px-4 rounded-xl flex items-center justify-between cursor-pointer min-h-[44px]"
              >
                <span className="flex items-center gap-2">
                  <RotateCw className="w-4 h-4" />
                  <span>{t.arena.actions.spin}</span>
                </span>
                <span className="text-xs opacity-80">[4] WHOOSH!</span>
              </button>

              <button
                type="button"
                onClick={() => triggerReaction('sticker')}
                className="comic-btn bg-white text-zinc-900 font-display font-bold py-2.5 px-4 rounded-xl flex items-center justify-between cursor-pointer min-h-[44px]"
              >
                <span className="flex items-center gap-2">
                  <Sticker className="w-4 h-4 text-rose-600" />
                  <span>{t.arena.actions.sticker}</span>
                </span>
                <span className="text-xs opacity-80">[5] POP!</span>
              </button>
            </div>
          </div>

          <div className="comic-card-sm p-3.5 bg-indigo-50/70 flex items-start gap-2.5 text-xs text-zinc-700">
            <Tv className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <span>
              <strong>3D &amp; Air-Slap Ready:</strong> Drag background to orbit 360°, swipe to slap, or turn on <strong>Air-Slap</strong> for hands-free TV/camera gestures!
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
