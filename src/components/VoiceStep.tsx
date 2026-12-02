import React, { useRef, useState } from 'react';
import {
  Mic,
  Square,
  Play,
  Trash2,
  BookmarkCheck,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { CharacterProfile, LanguageCode, VoiceFilterId } from '../types/app';
import { TranslationPack } from '../i18n/translations';
import { CaricatureCanvas } from './CaricatureCanvas';
import { playCharacterLine } from '../utils/soundEngine';
import { checkTextLocally } from '../utils/safetyFilter';

interface VoiceStepProps {
  t: TranslationPack;
  language: LanguageCode;
  profile: CharacterProfile;
  onUpdateProfile: (patch: Partial<CharacterProfile>) => void;
  onDistressDetected: () => void;
  onBack: () => void;
  onNext: () => void;
}

export const VoiceStep: React.FC<VoiceStepProps> = ({
  t,
  language,
  profile,
  onUpdateProfile,
  onDistressDetected,
  onBack,
  onNext,
}) => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [consentChecked, setConsentChecked] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [tempRecordingUrl, setTempRecordingUrl] = useState<string | undefined>(
    profile.recordedAudioDataUrl
  );
  const [micError, setMicError] = useState<string | null>(null);
  const [textError, setTextError] = useState<string | null>(null);

  const startRecording = async () => {
    if (!consentChecked) {
      setMicError('Please tick the voice permission checkbox first.');
      return;
    }
    setMicError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser. Try the funny preset lines!');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = String(reader.result);
          setTempRecordingUrl(dataUrl);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((tr) => tr.stop());
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone permission denied. You can still use funny text-to-speech lines!');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSaveClip = () => {
    if (!tempRecordingUrl) return;
    onUpdateProfile({
      voiceMode: 'recorded',
      recordedAudioDataUrl: tempRecordingUrl,
    });
  };

  const handleDeleteClip = () => {
    setTempRecordingUrl(undefined);
    onUpdateProfile({
      voiceMode: 'tts',
      recordedAudioDataUrl: undefined,
    });
  };

  const handleCustomLineChange = (val: string) => {
    const localCheck = checkTextLocally(val);
    if (!localCheck.safe) {
      if (localCheck.distressDetected) {
        onDistressDetected();
      } else {
        setTextError('Please keep custom lines lighthearted and non-abusive!');
      }
      return;
    }
    setTextError(null);
    onUpdateProfile({
      voiceMode: 'tts',
      voiceLine: val,
    });
  };

  const handlePreview = () => {
    playCharacterLine({
      text: profile.voiceLine || t.screen3.presetLines[0],
      language,
      filter: profile.voiceFilter,
      recordedAudioDataUrl: tempRecordingUrl,
      voiceMode: tempRecordingUrl && profile.voiceMode === 'recorded' ? 'recorded' : 'tts',
    });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-zinc-500">
            Step 3 of 4 · Character Voice
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-zinc-900">
            {t.screen3.headline}
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 mt-1">{t.screen3.subtext}</p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="comic-btn bg-white text-zinc-900 px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 self-start cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Character Preview & Voice Consent + Recorder */}
        <div className="lg:col-span-5 space-y-5">
          <div className="comic-card p-6 bg-[#DBEAFE] flex flex-col items-center gap-4">
            <div className="bg-white border-2 border-zinc-900 rounded-2xl px-4 py-2.5 text-sm font-bold text-zinc-900 text-center shadow-[2px_2px_0_#18181B]">
              &ldquo;{profile.voiceLine || t.screen3.presetLines[0]}&rdquo;
            </div>

            <CaricatureCanvas
              traits={profile.traits}
              expression={profile.expression}
              exaggeration={profile.exaggeration}
              accessories={profile.accessories}
              photoOverlayUrl={profile.sourcePhotoDataUrl}
              size={170}
            />

            <button
              type="button"
              onClick={handlePreview}
              className="comic-btn bg-white text-zinc-900 px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
            >
              <Volume2 className="w-4 h-4 text-[#2563EB]" />
              <span>{t.screen3.previewBtn} Voice</span>
            </button>
          </div>

          {/* Authorised Voice Recording Box */}
          <div className="comic-card p-5 space-y-4">
            <div className="flex items-start gap-2.5 text-sm">
              <ShieldAlert className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-zinc-900">{t.screen3.consentTitle}</div>
                <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                  {t.screen3.consentBody}
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => {
                  setConsentChecked(e.target.checked);
                  if (e.target.checked) setMicError(null);
                }}
                className="mt-0.5 w-4 h-4 accent-[#FF4D2D] cursor-pointer"
              />
              <span className="text-xs sm:text-sm font-semibold text-zinc-800">
                {t.screen3.consentCheck}
              </span>
            </label>

            {micError && (
              <p className="text-xs font-semibold text-[#DC2626]">{micError}</p>
            )}

            <div className="flex flex-wrap gap-2.5">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="comic-btn bg-[#DC2626] text-white px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Mic className="w-4 h-4" />
                  <span>{t.screen3.recordStart}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="comic-btn bg-zinc-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>{t.screen3.recordStop}</span>
                </button>
              )}

              {tempRecordingUrl && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const audio = new Audio(tempRecordingUrl);
                      audio.play().catch(() => undefined);
                    }}
                    className="comic-btn bg-white text-zinc-900 px-3.5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <Play className="w-4 h-4" />
                    <span>{t.screen3.previewBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveClip}
                    className="comic-btn bg-[#FACC15] text-zinc-900 px-3.5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                  >
                    <BookmarkCheck className="w-4 h-4" />
                    <span>{t.screen3.saveClipBtn}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteClip}
                    className="comic-btn bg-white text-[#DC2626] px-3 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1 cursor-pointer min-h-[44px]"
                    aria-label={t.screen3.deleteClipBtn}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Funny Preset Lines + Custom Line + Voice Filter */}
        <div className="lg:col-span-7 comic-card p-5 sm:p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              {t.screen3.presetTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {t.screen3.presetLines.map((line) => {
                const active = profile.voiceMode === 'tts' && profile.voiceLine === line;
                return (
                  <button
                    key={line}
                    type="button"
                    onClick={() => {
                      onUpdateProfile({ voiceMode: 'tts', voiceLine: line });
                      playCharacterLine({
                        text: line,
                        language,
                        filter: profile.voiceFilter,
                        voiceMode: 'tts',
                      });
                    }}
                    className={`p-3.5 rounded-xl border-2 text-left text-sm font-semibold cursor-pointer transition-colors min-h-[52px] ${
                      active
                        ? 'border-zinc-900 bg-[#FEF08A] text-zinc-900'
                        : 'border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900'
                    }`}
                  >
                    &ldquo;{line}&rdquo;
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Line */}
          <div className="space-y-1.5">
            <label htmlFor="custom-voice-line" className="block text-sm font-bold text-zinc-900">
              {t.screen3.customLineLabel}
            </label>
            <input
              id="custom-voice-line"
              type="text"
              maxLength={90}
              value={profile.voiceLine}
              onChange={(e) => handleCustomLineChange(e.target.value)}
              placeholder={t.screen3.customLinePlaceholder}
              className="w-full px-3.5 py-3 rounded-xl border-2 border-zinc-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#FF4D2D] min-h-[44px]"
            />
            {textError && <p className="text-xs font-semibold text-[#DC2626]">{textError}</p>}
          </div>

          {/* Cartoon Voice Filters */}
          <div className="space-y-2">
            <div className="text-sm font-bold text-zinc-900">{t.screen3.voiceFilterLabel}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['normal', 'chipmunk', 'booming', 'squeaky'] as VoiceFilterId[]).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => onUpdateProfile({ voiceFilter: filter })}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs sm:text-sm font-semibold cursor-pointer min-h-[44px] ${
                    profile.voiceFilter === filter
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
                  }`}
                >
                  {t.screen3.filters[filter]}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onNext}
            className="w-full comic-btn bg-[#FF4D2D] text-white font-display font-bold text-base py-4 px-6 rounded-xl flex items-center justify-center gap-2 cursor-pointer min-h-[52px]"
          >
            <span>{t.screen3.enterArenaBtn}</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};
