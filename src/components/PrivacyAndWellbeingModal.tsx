import React, { useState } from 'react';
import { Trash2, ShieldCheck, X, HeartHandshake, Play } from 'lucide-react';
import { CharacterProfile } from '../types/app';
import { TranslationPack } from '../i18n/translations';
import { CaricatureCanvas } from './CaricatureCanvas';

interface PrivacyModalProps {
  t: TranslationPack;
  isOpen: boolean;
  onClose: () => void;
  savedCharacters: CharacterProfile[];
  onLoadCharacter: (char: CharacterProfile) => void;
  onDeleteAll: () => void;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({
  t,
  isOpen,
  onClose,
  savedCharacters,
  onLoadCharacter,
  onDeleteAll,
}) => {
  const [confirming, setConfirming] = useState(false);
  const [deletedMsg, setDeletedMsg] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="comic-card max-w-lg w-full p-6 space-y-5 max-h-[88vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h2 className="font-display text-xl font-extrabold text-zinc-900">
              {t.privacy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-100 cursor-pointer"
            aria-label="Close privacy panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-zinc-700 leading-relaxed">{t.privacy.summary}</p>

        {/* Saved Characters on Device */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-zinc-900">{t.privacy.savedListTitle}</h3>
          {savedCharacters.length === 0 ? (
            <p className="text-xs text-zinc-500 py-2">{t.privacy.noSaved}</p>
          ) : (
            <div className="space-y-2">
              {savedCharacters.map((c) => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl border-2 border-zinc-900 bg-zinc-50 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CaricatureCanvas
                      traits={c.traits}
                      expression={c.expression}
                      exaggeration={c.exaggeration}
                      accessories={c.accessories}
                      size={48}
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-zinc-900 truncate">
                        {c.nickname || 'Boss'}
                      </div>
                      <div className="text-xs text-zinc-500 capitalize">
                        {c.category} · {c.scene}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadCharacter(c);
                      onClose();
                    }}
                    className="comic-btn bg-[#FACC15] text-zinc-900 px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{t.privacy.loadCharacter}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete All My Data */}
        <div className="pt-3 border-t border-zinc-200 space-y-3">
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="w-full comic-btn bg-rose-50 text-[#DC2626] border-[#DC2626] py-3 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t.privacy.deleteAllBtn}</span>
            </button>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50 border-2 border-rose-700 space-y-3">
              <p className="text-xs font-semibold text-rose-900">{t.privacy.deleteConfirm}</p>
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="px-3 py-2 rounded-lg border border-zinc-300 bg-white text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAll();
                    setConfirming(false);
                    setDeletedMsg(true);
                    window.setTimeout(() => setDeletedMsg(false), 3000);
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-bold cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}

          {deletedMsg && (
            <p className="text-xs font-semibold text-emerald-700">{t.privacy.deletedToast}</p>
          )}
        </div>
      </div>
    </div>
  );
};

interface WellbeingModalProps {
  t: TranslationPack;
  isOpen: boolean;
  onClose: () => void;
}

export const WellbeingModal: React.FC<WellbeingModalProps> = ({ t, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-800">
          <HeartHandshake className="w-6 h-6" />
          <h2 className="font-display text-xl font-bold text-slate-900">{t.wellbeing.title}</h2>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">{t.wellbeing.body}</p>

        <div className="bg-emerald-50 rounded-2xl p-4 space-y-2 text-xs sm:text-sm text-slate-800">
          <div className="font-bold text-emerald-950">{t.wellbeing.helplinesTitle}</div>
          <div>India (Tele-MANAS): 14416 or 1800-891-4416 (24/7)</div>
          <div>India (Kiran Mental Health): 1800-599-0019</div>
          <div>US / Canada: Call or text 988</div>
          <div>Global Directory: findahelpline.com</div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer hover:bg-slate-800 min-h-[44px]"
        >
          {t.wellbeing.closeBtn}
        </button>
      </div>
    </div>
  );
};
