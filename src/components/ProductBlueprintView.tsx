import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

type SpecTab = 'brief' | 'flow' | 'design_tech' | 'qa' | 'roadmap_store';

export const ProductBlueprintView: React.FC<{ onLaunchApp: () => void }> = ({
  onLaunchApp,
}) => {
  const [tab, setTab] = useState<SpecTab>('brief');

  const tabs: Array<{ id: SpecTab; label: string }> = [
    { id: 'brief', label: '1. Brief & Stories' },
    { id: 'flow', label: '2. IA & User Flow' },
    { id: 'design_tech', label: '3–4. Design & Tech' },
    { id: 'qa', label: '7. QA Checklist' },
    { id: 'roadmap_store', label: '8–9. Roadmap & Store' },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500">
            Deliverables 1–4 &amp; 7–9 · Architecture &amp; Product Spec
          </p>
          <h1 className="font-display text-3xl font-extrabold text-zinc-900">
            Punch the Boss — Product Blueprint
          </h1>
        </div>
        <button
          type="button"
          onClick={onLaunchApp}
          className="comic-btn bg-[#FF4D2D] text-white px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 self-start cursor-pointer min-h-[44px]"
        >
          <span>Open Interactive MVP</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer min-h-[40px] ${
              tab === item.id
                ? 'border-zinc-900 bg-[#FACC15] text-zinc-900'
                : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'brief' && (
        <div className="comic-card p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            1. Product Brief &amp; User Stories
          </h2>
          <p className="text-sm text-zinc-700 leading-relaxed">
            <strong>Punch the Boss</strong> (working title) is a private-by-default, comic-book stress-relief application designed to transform everyday frustrations (work, friends, family, relatives) into harmless, exaggerated cartoon slapstick followed by an optional calming audio reset.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
              <div className="font-bold text-zinc-900">US-01 · Localized Onboarding</div>
              <p className="text-zinc-600">
                As a user, I can pick a relationship category and switch between English, हिन्दी, ಕನ್ನಡ, தமிழ், తెలుగు, and more so every caption and one-liner feels culturally natural.
              </p>
              <div className="text-xs text-zinc-500">AC: Immediate UI &amp; voice-line localization; category auto-suggests matching scene.</div>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
              <div className="font-bold text-zinc-900">US-02 · Private Photo Caricature</div>
              <p className="text-zinc-600">
                As a user, I can upload, pick a contact photo, or snap a picture to generate an exaggerated cartoon caricature without my original photo ever being stored on a server.
              </p>
              <div className="text-xs text-zinc-500">AC: Just-in-time camera permission, safety check, exaggeration slider, and instant fallback avatar.</div>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
              <div className="font-bold text-zinc-900">US-03 · Ethical Voice &amp; Comic Arena</div>
              <p className="text-zinc-600">
                As a user, I can record an authorised voice clip (with consent check) or pick cartoon-filtered TTS lines, then vent via tap/swipe slapstick until my Stress-o-Meter clears.
              </p>
              <div className="text-xs text-zinc-500">AC: No secret recording or cloning; 4 humour layers on every hit; sound-off captions.</div>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1.5">
              <div className="font-bold text-zinc-900">US-04 · Calm Reset &amp; Data Wipe</div>
              <p className="text-zinc-600">
                As a user, I can transition to a serene soundscape player (singing bowl, bells, ocean, birdsong, instrumental) with fade-out, and wipe all local data in one tap.
              </p>
              <div className="text-xs text-zinc-500">AC: Contrasting calm palette, volume/duration timer, one-tap Delete All My Data.</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'flow' && (
        <div className="comic-card p-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            2. Information Architecture &amp; User Flow
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold">
            {[
              'Splash (13+ Gate)',
              '1. Category & Language',
              '2. Photo → Caricature',
              '3. Voice & Filters',
              'Scene Auto-Suggest',
              '2D Comic Arena (MVP)',
              '4. Calm Sound Break',
              'Replay / Save Privately',
            ].map((node, i, arr) => (
              <React.Fragment key={node}>
                <span className="px-3 py-2 rounded-xl border-2 border-zinc-900 bg-[#FEF9C3]">
                  {node}
                </span>
                {i < arr.length - 1 && <span className="text-zinc-500">→</span>}
              </React.Fragment>
            ))}
          </div>
          <p className="text-sm text-zinc-700 leading-relaxed">
            Global controls accessible throughout: <strong>Privacy &amp; Data</strong> modal (saved on-device roster + Delete All My Data), <strong>Scene Switcher</strong> (Home, Workplace, Social), and non-judgmental <strong>Wellbeing Nudge</strong> triggered automatically if input expresses real distress.
          </p>
        </div>
      )}

      {tab === 'design_tech' && (
        <div className="comic-card p-6 space-y-6">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            3–4. Design System &amp; Technical Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="space-y-3">
              <h3 className="font-bold text-zinc-900">Color &amp; Typography Tokens</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-lg border border-zinc-300 bg-[#FFFDF7]">Canvas · #FFFDF7</div>
                <div className="p-2.5 rounded-lg border border-zinc-300 bg-[#FF4D2D] text-white">Punch Red · #FF4D2D</div>
                <div className="p-2.5 rounded-lg border border-zinc-300 bg-[#FACC15]">Burst Yellow · #FACC15</div>
                <div className="p-2.5 rounded-lg border border-zinc-300 bg-[#ECFDF5]">Calm Mist · #ECFDF5</div>
              </div>
              <p className="text-zinc-600">
                Display: <strong>Bricolage Grotesque</strong> · Body &amp; Indic Scripts: <strong>Plus Jakarta Sans</strong> paired with Noto Sans Devanagari, Kannada, Tamil, and Telugu.
              </p>
            </div>
            <div className="space-y-2 text-zinc-700">
              <h3 className="font-bold text-zinc-900">Full-Stack Pipeline</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Client:</strong> React 19, Tailwind CSS v4, SVG Caricature Engine, Web Audio API SFX &amp; Ambient Engine, LocalStorage persistence.</li>
                <li><strong>Backend Proxy:</strong> Express server (`server.ts`) exposing swappable `CaricatureProvider` (`GeminiCaricatureProvider` + `FallbackAvatarProvider`).</li>
                <li><strong>Zero Retention:</strong> Images sent to `/api/caricature/analyze` stay strictly in request RAM and are discarded immediately after returning trait JSON.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'qa' && (
        <div className="comic-card p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            7. QA Checklist &amp; Safety Test Plan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-zinc-700">
            <div className="p-4 rounded-xl border border-zinc-200 space-y-1">
              <div className="font-bold text-zinc-900">Safety &amp; Wellbeing</div>
              <p>Verify profanity/hate inputs are blocked, minor/explicit image uploads fail closed (HTTP 422), and distress phrases trigger the helpline modal gently.</p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 space-y-1">
              <div className="font-bold text-zinc-900">Privacy &amp; Permissions</div>
              <p>Verify camera/mic permissions only prompt when tapped, server never persists image files, and Delete All My Data clears localStorage completely.</p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 space-y-1">
              <div className="font-bold text-zinc-900">Accessibility &amp; i18n</div>
              <p>Verify ≥44px touch targets, keyboard navigation in 2D arena, sound-off captions, reduced-motion respect, and Indic script rendering across EN/HI/KN/TA/TE.</p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-200 space-y-1">
              <div className="font-bold text-zinc-900">Low-End &amp; Offline Resilience</div>
              <p>Verify Web Audio SFX/Calm tracks work with zero external MP3 dependencies and Fallback Cartoon Avatar works if AI provider is offline.</p>
            </div>
          </div>
        </div>
      )}

      {tab === 'roadmap_store' && (
        <div className="comic-card p-6 space-y-6">
          <h2 className="font-display text-xl font-bold text-zinc-900">
            8–9. Roadmap &amp; Store Listing Draft
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl border-2 border-zinc-900 bg-[#FEF9C3]">
              <div className="font-bold">MVP · 2D Release</div>
              <div className="text-zinc-600 mt-1">6–8 wks · $18k–$30k. 5 languages, 3 scenes, 2D slap/punch, voice clips, 5 calm tracks.</div>
            </div>
            <div className="p-3.5 rounded-xl border border-zinc-300 bg-white">
              <div className="font-bold">v1.1 · Content Pack</div>
              <div className="text-zinc-600 mt-1">3–4 wks · $8k–$14k. +10 regional languages, extra accessories &amp; holiday scenes.</div>
            </div>
            <div className="p-3.5 rounded-xl border border-zinc-300 bg-white">
              <div className="font-bold">v2.0 · 3D Mode</div>
              <div className="text-zinc-600 mt-1">8–12 wks · $35k–$55k. Three.js/Unity 3D caricature rig, ragdoll squish physics.</div>
            </div>
            <div className="p-3.5 rounded-xl border border-zinc-300 bg-white">
              <div className="font-bold">v2.5 · TV Gesture</div>
              <div className="text-zinc-600 mt-1">6–8 wks · $25k–$40k. MediaPipe / depth-camera air-slap tracking for smart TVs.</div>
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4 space-y-2 text-sm text-zinc-700">
            <div className="font-bold text-zinc-900">Store Listing Copy (Draft)</div>
            <p>
              <strong>Punch the Boss — Cartoon Stress Relief:</strong> Turn frustrating days into harmless comic slapstick! Create a goofy cartoon caricature, add silly sound effects, vent in playful 2D scenes, and reset with calming ocean and singing-bowl audio. 100% private, on-device storage, zero social sharing.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
