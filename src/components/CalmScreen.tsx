import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, RotateCcw, BookmarkCheck, SkipForward } from 'lucide-react';
import { CalmSoundId } from '../types/app';
import { TranslationPack } from '../i18n/translations';
import { CalmSoundscapePlayer } from '../utils/soundEngine';

interface CalmScreenProps {
  t: TranslationPack;
  onReplay: () => void;
  onSavePrivately: () => void;
}

const SOUND_IDS: CalmSoundId[] = [
  'singing_bowl',
  'temple_bells',
  'ocean',
  'birdsong',
  'instrumental',
];

const DURATIONS = [
  { label: '1:00', seconds: 60 },
  { label: '3:00', seconds: 180 },
  { label: '5:00', seconds: 300 },
  { label: '10:00', seconds: 600 },
];

export const CalmScreen: React.FC<CalmScreenProps> = ({
  t,
  onReplay,
  onSavePrivately,
}) => {
  const playerRef = useRef<CalmSoundscapePlayer | null>(null);
  const [selectedSound, setSelectedSound] = useState<CalmSoundId>('ocean');
  const [durationSec, setDurationSec] = useState<number>(300);
  const [remainingSec, setRemainingSec] = useState<number>(300);
  const [volume, setVolume] = useState<number>(0.65);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  useEffect(() => {
    playerRef.current = new CalmSoundscapePlayer();
    return () => {
      playerRef.current?.stopImmediate();
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          playerRef.current?.fadeOutAndStop(2.4);
          setIsPlaying(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const togglePlayback = async () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      setIsPlaying(false);
      await playerRef.current.fadeOutAndStop(1.4);
    } else {
      if (remainingSec === 0) setRemainingSec(durationSec);
      playerRef.current.start(selectedSound, volume);
      setIsPlaying(true);
    }
  };

  const handleSelectSound = (id: CalmSoundId) => {
    setSelectedSound(id);
    if (isPlaying && playerRef.current) {
      playerRef.current.start(id, volume);
    }
  };

  const handleSelectDuration = (secs: number) => {
    setDurationSec(secs);
    setRemainingSec(secs);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    playerRef.current?.setVolume(val);
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}:${rem.toString().padStart(2, '0')}`;
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-[#EFF6FF] via-[#ECFDF5] to-[#F8FAFC] px-4 sm:px-6 py-10 sm:py-16">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Serene Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-sm font-medium text-emerald-800 tracking-wide">
            Optional Wellness Break
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 [text-wrap:balance]">
            {t.calm.headline}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            {t.calm.subtext}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Breathing Player Card */}
          <div className="lg:col-span-6 bg-white/85 backdrop-blur-md border border-slate-200 rounded-3xl p-7 sm:p-9 shadow-sm flex flex-col items-center text-center space-y-6">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <div
                className={`absolute inset-0 rounded-full bg-emerald-200/50 ${
                  isPlaying ? 'animate-breathe' : ''
                }`}
              />
              <div
                className={`absolute inset-4 rounded-full bg-sky-200/50 ${
                  isPlaying ? 'animate-breathe' : ''
                }`}
              />
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? t.calm.pauseBtn : t.calm.playBtn}
                className="relative z-10 w-24 h-24 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-md hover:bg-slate-800 transition-transform active:scale-95 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
              </button>
            </div>

            <div className="space-y-1">
              <div className="font-display text-xl font-bold text-slate-900">
                {t.calm.sounds[selectedSound].name}
              </div>
              <div className="text-sm text-slate-500 tabular-nums">
                {formatTimer(remainingSec)} · {t.calm.sounds[selectedSound].desc}
              </div>
            </div>

            <p className="text-sm text-emerald-800 font-medium">{t.calm.breathingCue}</p>

            {/* Volume & Duration Controls */}
            <div className="w-full space-y-4 pt-2 border-t border-slate-200">
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-slate-600 shrink-0" />
                <label htmlFor="calm-volume" className="text-xs font-medium text-slate-600 w-16 text-left">
                  {t.calm.volumeLabel}
                </label>
                <input
                  id="calm-volume"
                  type="range"
                  min="0.05"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                  className="flex-1 accent-emerald-700 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">{t.calm.durationLabel}</span>
                <div className="flex items-center gap-1.5">
                  {DURATIONS.map((d) => (
                    <button
                      key={d.label}
                      type="button"
                      onClick={() => handleSelectDuration(d.seconds)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums cursor-pointer min-h-[36px] ${
                        durationSec === d.seconds
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 5 Calming Sounds Selector + Replay/Save */}
          <div className="lg:col-span-6 space-y-3">
            {SOUND_IDS.map((id) => {
              const active = selectedSound === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectSound(id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-4 cursor-pointer min-h-[68px] ${
                    active
                      ? 'bg-white border-emerald-700 shadow-sm'
                      : 'bg-white/65 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-base text-slate-900">
                      {t.calm.sounds[id].name}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500">
                      {t.calm.sounds[id].desc}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700 shrink-0">
                    {active ? (isPlaying ? 'Playing' : 'Selected') : 'Select'}
                  </span>
                </button>
              );
            })}

            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={async () => {
                  await playerRef.current?.fadeOutAndStop(0.8);
                  onReplay();
                }}
                className="flex-1 px-5 py-3.5 rounded-xl bg-slate-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-800 min-h-[48px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.calm.replayBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSavePrivately();
                  setSavedToast(true);
                  window.setTimeout(() => setSavedToast(false), 2800);
                }}
                className="px-5 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 min-h-[48px]"
              >
                <BookmarkCheck className="w-4 h-4 text-emerald-700" />
                <span>{t.calm.savePrivateBtn}</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await playerRef.current?.fadeOutAndStop(0.6);
                  onReplay();
                }}
                className="px-4 py-3.5 rounded-xl text-slate-600 hover:text-slate-900 text-sm font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer min-h-[48px]"
              >
                <SkipForward className="w-4 h-4" />
                <span>{t.calm.skipBtn}</span>
              </button>
            </div>
            {savedToast && (
              <p className="text-xs font-medium text-emerald-800">
                Character saved privately on this device.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
