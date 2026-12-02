import React from 'react';
import { AccessoryId, CaricatureTraits, ExpressionId, StickerSpot } from '../types/app';

export type HitPose = 'idle' | 'slap-left' | 'slap-right' | 'punch' | 'squish' | 'spin' | 'dizzy';

interface CaricatureCanvasProps {
  traits: CaricatureTraits;
  expression: ExpressionId;
  exaggeration: number;
  accessories: AccessoryId[];
  hitPose?: HitPose;
  stickers?: StickerSpot[];
  photoOverlayUrl?: string;
  size?: number;
  className?: string;
}

export const CaricatureCanvas: React.FC<CaricatureCanvasProps> = ({
  traits,
  expression,
  exaggeration,
  accessories,
  hitPose = 'idle',
  stickers = [],
  photoOverlayUrl,
  size = 240,
  className = '',
}) => {
  const headScale = 0.88 + (exaggeration - 1) * 0.22; // 0.88..1.10
  const noseScale = traits.noseScale * (0.92 + (exaggeration - 1) * 0.35);
  const jawRx = 52 * traits.jawWidth;

  const isShocked = hitPose === 'slap-left' || hitPose === 'slap-right' || hitPose === 'punch' || expression === 'shocked';
  const isDizzy = hitPose === 'dizzy' || hitPose === 'spin';
  const isAngry = !isShocked && !isDizzy && expression === 'angry';
  const isSheepish = !isShocked && !isDizzy && expression === 'sheepish';

  const getPoseTransform = () => {
    switch (hitPose) {
      case 'slap-left':
        return 'translate(-12px, 4px) rotate(-14deg) scale(0.95, 1.05)';
      case 'slap-right':
        return 'translate(12px, 4px) rotate(14deg) scale(0.95, 1.05)';
      case 'punch':
        return 'translate(0px, -10px) scale(1.16, 0.82)';
      case 'squish':
        return 'translate(0px, 14px) scale(1.22, 0.72)';
      case 'spin':
        return 'rotate(360deg) scale(0.92)';
      case 'dizzy':
        return 'rotate(-6deg) translate(0px, 2px)';
      default:
        return 'translate(0px, 0px) scale(1)';
    }
  };

  const renderHairBack = () => {
    if (traits.hairStyle === 'bob') {
      return (
        <path
          d="M52 105 C42 60, 158 60, 148 105 L154 152 C142 162, 134 156, 134 140 L66 140 C66 156, 58 162, 46 152 Z"
          fill={traits.hairColor}
          stroke="#18181B"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      );
    }
    if (traits.hairStyle === 'bun') {
      return (
        <circle
          cx="100"
          cy="34"
          r="20"
          fill={traits.hairColor}
          stroke="#18181B"
          strokeWidth="4"
        />
      );
    }
    return null;
  };

  const renderHairTop = () => {
    switch (traits.hairStyle) {
      case 'bald':
        return (
          <path
            d="M78 55 Q92 48 106 54"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.85"
          />
        );
      case 'spiky':
        return (
          <path
            d="M54 84 L48 56 L70 64 L82 32 L100 54 L118 28 L130 60 L152 52 L146 84 C132 66, 68 66, 54 84 Z"
            fill={traits.hairColor}
            stroke="#18181B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        );
      case 'curly':
        return (
          <g fill={traits.hairColor} stroke="#18181B" strokeWidth="3.5">
            <circle cx="62" cy="70" r="16" />
            <circle cx="82" cy="54" r="18" />
            <circle cx="106" cy="50" r="18" />
            <circle cx="128" cy="58" r="17" />
            <circle cx="142" cy="74" r="14" />
          </g>
        );
      case 'pompadour':
        return (
          <path
            d="M54 84 C46 44, 118 22, 148 48 C160 58, 152 82, 144 82 C126 66, 74 68, 54 84 Z"
            fill={traits.hairColor}
            stroke="#18181B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        );
      case 'bob':
      case 'bun':
      case 'side_part':
      default:
        return (
          <path
            d="M52 86 C52 46, 148 44, 148 86 C132 68, 92 66, 52 86 Z"
            fill={traits.hairColor}
            stroke="#18181B"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{
        width: size,
        height: size,
        transform: getPoseTransform(),
        transition: hitPose === 'spin'
          ? 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)'
          : 'transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <svg
        viewBox="0 0 200 220"
        className="w-full h-full overflow-visible drop-shadow-[0_6px_0_rgba(24,24,27,0.18)]"
        role="img"
        aria-label="Cartoon caricature character"
      >
        {/* Shoulders / Suit Body */}
        <path
          d="M42 212 C42 170, 158 170, 158 212 Z"
          fill={traits.outfitColor}
          stroke="#18181B"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Collar */}
        <path
          d="M78 176 L100 198 L122 176 Z"
          fill="#FFFFFF"
          stroke="#18181B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Boss Tie */}
        {accessories.includes('tie') && (
          <path
            d="M94 186 L106 186 L109 212 L100 218 L91 212 Z"
            fill="#FF4D2D"
            stroke="#18181B"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        )}

        {/* Neck */}
        <rect
          x="86"
          y="152"
          width="28"
          height="28"
          rx="8"
          fill={traits.skinTone}
          stroke="#18181B"
          strokeWidth="4"
        />

        {/* Scalable Oversized Cartoon Head */}
        <g transform={`translate(100, 110) scale(${headScale}) translate(-100, -110)`}>
          {renderHairBack()}

          {/* Big Cartoon Ears */}
          <ellipse
            cx={100 - jawRx + 2}
            cy="112"
            rx="11"
            ry="15"
            fill={traits.skinTone}
            stroke="#18181B"
            strokeWidth="4"
          />
          <ellipse
            cx={100 + jawRx - 2}
            cy="112"
            rx="11"
            ry="15"
            fill={traits.skinTone}
            stroke="#18181B"
            strokeWidth="4"
          />

          {/* Head */}
          <rect
            x={100 - jawRx}
            y="52"
            width={jawRx * 2}
            height="112"
            rx="46"
            fill={traits.skinTone}
            stroke="#18181B"
            strokeWidth="4.5"
          />

          {/* Exact Photo Face clipped cleanly onto the Cartoon Caricature Body */}
          {photoOverlayUrl ? (
            <>
              <defs>
                <clipPath id="facePhotoClip">
                  <rect x={100 - jawRx + 2} y="54" width={jawRx * 2 - 4} height="108" rx="44" />
                </clipPath>
              </defs>
              <image
                href={photoOverlayUrl}
                x={100 - jawRx}
                y="52"
                width={jawRx * 2}
                height="112"
                clipPath="url(#facePhotoClip)"
                opacity="1"
                preserveAspectRatio="xMidYMid slice"
              />
              <rect
                x={100 - jawRx}
                y="52"
                width={jawRx * 2}
                height="112"
                rx="46"
                fill="none"
                stroke="#18181B"
                strokeWidth="4.5"
              />
            </>
          ) : (
            <>
              {/* Rosy Comic Cheeks */}
              <ellipse
                cx="70"
                cy="126"
                rx="10"
                ry="6"
                fill={isShocked || isSheepish ? '#FB7185' : '#F43F5E'}
                opacity={isShocked || isSheepish ? 0.55 : 0.28}
              />
              <ellipse
                cx="130"
                cy="126"
                rx="10"
                ry="6"
                fill={isShocked || isSheepish ? '#FB7185' : '#F43F5E'}
                opacity={isShocked || isSheepish ? 0.55 : 0.28}
              />

              {/* Beard / Stubble */}
              {traits.facialHair === 'beard' && (
                <path
                  d={`M${100 - jawRx + 4} 122 C${100 - jawRx + 6} 166, ${100 + jawRx - 6} 166, ${100 + jawRx - 4} 122 C132 138, 68 138, ${100 - jawRx + 4} 122 Z`}
                  fill={traits.hairColor}
                  stroke="#18181B"
                  strokeWidth="3.5"
                  opacity="0.92"
                />
              )}

              {/* Hair Top */}
              {renderHairTop()}

              {/* Eyes */}
              {isDizzy ? (
                <g stroke="#18181B" strokeWidth="3.5" fill="none" strokeLinecap="round">
                  <circle cx="78" cy="102" r="13" fill="#FFFFFF" />
                  <path d="M74 102 c2 -4 8 -4 8 2 c0 5 -9 5 -9 -2" />
                  <circle cx="122" cy="102" r="13" fill="#FFFFFF" />
                  <path d="M118 102 c2 -4 8 -4 8 2 c0 5 -9 5 -9 -2" />
                </g>
              ) : (
                <g>
                  <ellipse
                    cx="78"
                    cy="102"
                    rx={isShocked ? 15 : 12}
                    ry={isShocked ? 17 : 13}
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="3.5"
                  />
                  <ellipse
                    cx="122"
                    cy="102"
                    rx={isShocked ? 15 : 12}
                    ry={isShocked ? 17 : 13}
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="3.5"
                  />
                  <circle
                    cx={expression === 'goofy' ? 82 : isSheepish ? 74 : 78}
                    cy={isShocked ? 100 : 103}
                    r={isShocked ? 4.5 : 5.5}
                    fill="#18181B"
                  />
                  <circle
                    cx={expression === 'goofy' ? 118 : isSheepish ? 118 : 122}
                    cy={isShocked ? 100 : 103}
                    r={isShocked ? 4.5 : 5.5}
                    fill="#18181B"
                  />
                  <circle cx={expression === 'goofy' ? 84 : 80} cy="100" r="1.8" fill="#FFFFFF" />
                  <circle cx={expression === 'goofy' ? 120 : 124} cy="100" r="1.8" fill="#FFFFFF" />
                </g>
              )}

              {/* Expressive Eyebrows */}
              {isAngry ? (
                <g stroke="#18181B" strokeWidth="4.5" strokeLinecap="round">
                  <line x1="64" y1="82" x2="90" y2="90" />
                  <line x1="136" y1="82" x2="110" y2="90" />
                </g>
              ) : isShocked ? (
                <g stroke="#18181B" strokeWidth="4" strokeLinecap="round" fill="none">
                  <path d="M64 80 Q78 70 90 80" />
                  <path d="M110 80 Q122 70 136 80" />
                </g>
              ) : (
                <g stroke="#18181B" strokeWidth="4" strokeLinecap="round" fill="none">
                  <path d="M65 86 Q78 80 90 85" />
                  <path d="M110 85 Q122 80 135 86" />
                </g>
              )}

              {/* Big Glasses Accessory */}
              {accessories.includes('glasses') && (
                <g stroke="#18181B" strokeWidth="3.5" fill="rgba(255,255,255,0.22)">
                  <rect x="60" y="88" width="36" height="28" rx="8" />
                  <rect x="104" y="88" width="36" height="28" rx="8" />
                  <line x1="96" y1="100" x2="104" y2="100" />
                </g>
              )}

              {/* Oversized Cartoon Nose */}
              <ellipse
                cx="100"
                cy="118"
                rx={11 * noseScale}
                ry={8.5 * noseScale}
                fill="#F97316"
                opacity="0.28"
              />
              <path
                d={`M${100 - 8 * noseScale} 118 Q100 ${128 + 3 * noseScale} ${100 + 8 * noseScale} 118`}
                fill={traits.skinTone}
                stroke="#18181B"
                strokeWidth="3.8"
                strokeLinecap="round"
              />

              {/* Mustache */}
              {(traits.facialHair === 'mustache' || accessories.includes('mustache')) && (
                <path
                  d="M100 129 C86 122, 70 132, 68 140 C80 142, 92 138, 100 134 C108 138, 120 142, 132 140 C130 132, 114 122, 100 129 Z"
                  fill={traits.hairColor}
                  stroke="#18181B"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
              )}

              {/* Expressive Mouth */}
              {isShocked ? (
                <ellipse
                  cx="100"
                  cy="144"
                  rx="13"
                  ry="15"
                  fill="#7F1D1D"
                  stroke="#18181B"
                  strokeWidth="3.5"
                />
              ) : isDizzy ? (
                <path
                  d="M82 144 Q91 138 100 144 T118 144"
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ) : isAngry ? (
                <path
                  d="M80 148 Q100 136 120 148"
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              ) : isSheepish ? (
                <path
                  d="M84 143 Q100 149 116 141"
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              ) : (
                <g>
                  <path
                    d="M78 138 Q100 158 122 138 Z"
                    fill="#FFFFFF"
                    stroke="#18181B"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                </g>
              )}
            </>
          )}

          {/* Party Hat */}
          {accessories.includes('party_hat') && (
            <g transform="translate(0, -6)">
              <path
                d="M74 60 L100 12 L126 60 Z"
                fill="#FACC15"
                stroke="#18181B"
                strokeWidth="3.8"
                strokeLinejoin="round"
              />
              <circle cx="100" cy="12" r="7" fill="#FF4D2D" stroke="#18181B" strokeWidth="3" />
            </g>
          )}

          {/* Paper Crown */}
          {accessories.includes('crown') && (
            <path
              d="M66 58 L72 28 L88 44 L100 22 L112 44 L128 28 L134 58 Z"
              fill="#FACC15"
              stroke="#18181B"
              strokeWidth="3.8"
              strokeLinejoin="round"
            />
          )}
        </g>

        {/* Orbiting Dizzy Stars on Hit / Spin */}
        {(isDizzy || hitPose === 'punch' || hitPose === 'slap-left' || hitPose === 'slap-right') && (
          <g fill="#FACC15" stroke="#18181B" strokeWidth="2.5">
            <polygon points="48,38 52,46 61,47 54,53 56,62 48,57 40,62 42,53 35,47 44,46" />
            <polygon points="154,32 157,38 164,39 159,44 160,51 154,47 148,51 149,44 144,39 151,38" />
          </g>
        )}

        {/* Comic Sweat Drop */}
        {(isShocked || isSheepish) && (
          <path
            d="M158 76 C158 76, 166 90, 162 96 C158 100, 152 98, 152 92 C152 86, 158 76, 158 76 Z"
            fill="#38BDF8"
            stroke="#18181B"
            strokeWidth="2.8"
          />
        )}
      </svg>

      {/* Interactive Stickers stuck onto the character */}
      {stickers.map((s) => (
        <div
          key={s.id}
          className="absolute pointer-events-none"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            transform: `translate(-50%, -50%) rotate(${s.rotate}deg)`,
          }}
        >
          {s.kind === 'bandage' && (
            <div className="w-10 h-4 bg-[#FDE68A] border-2 border-zinc-900 rounded-md flex items-center justify-center shadow-sm">
              <div className="w-4 h-2 border-x border-zinc-900/40" />
            </div>
          )}
          {s.kind === 'star' && (
            <span className="text-xl drop-shadow-[0_2px_0_#18181B] text-yellow-400 font-black">★</span>
          )}
          {s.kind === 'spiral' && (
            <span className="text-lg font-black text-blue-600 bg-white border-2 border-zinc-900 rounded-full w-6 h-6 flex items-center justify-center">
              @
            </span>
          )}
          {s.kind === 'heart' && (
            <span className="text-lg text-rose-500 font-black drop-shadow-[0_1px_0_#18181B]">♥</span>
          )}
        </div>
      ))}
    </div>
  );
};
