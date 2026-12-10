'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { AssistantConfig, AssistantExpression, AssistantPosture } from '@/lib/types';
import {
  createDefaultMasaRigAnimState,
  type MasaRigAnimState,
} from '@/lib/masa-3d-state';

const DynamicAssistantCharacter3D = dynamic(
  () => import('./AssistantCharacter3D').then((m) => m.AssistantCharacter3D),
  { ssr: false }
);

export interface AssistantTrackingRefs {
  torsoRef?: React.RefObject<SVGGElement | null>;
  headRef?: React.RefObject<SVGGElement | null>;
  eyesRef?: React.RefObject<SVGGElement | null>;
  shadowRef?: React.RefObject<SVGEllipseElement | null>;
}

interface AssistantCharacterProps {
  config: AssistantConfig;
  expression?: AssistantExpression;
  posture?: AssistantPosture;
  size?: number;
  facing?: 'left' | 'right';
  pointAngleDeg?: number;
  reducedMotion?: boolean;
  trackingRefs?: AssistantTrackingRefs;
  renderMode?: '3d' | '2d';
  paused?: boolean;
  spiralActive?: boolean;
  animStateRef?: React.RefObject<MasaRigAnimState>;
  onRendererReady?: (kind: 'three-webgl' | 'svg-fallback') => void;
  className?: string;
}

export function AssistantCharacter(props: AssistantCharacterProps) {
  const {
    config,
    expression = 'idle',
    posture = 'standing',
    size = 86,
    facing = 'right',
    pointAngleDeg = 0,
    reducedMotion = false,
    renderMode = '3d',
    paused = false,
    spiralActive = false,
    animStateRef,
    onRendererReady,
    className = '',
  } = props;

  const [webglFailed, setWebglFailed] = useState(false);
  const internalAnimRef = useRef<MasaRigAnimState>(createDefaultMasaRigAnimState());
  const effectiveAnimRef = animStateRef ?? internalAnimRef;

  useEffect(() => {
    if (!animStateRef) {
      const s = internalAnimRef.current;
      s.expression = expression;
      s.posture = posture;
      s.facing = facing;
      s.pointAngleDeg = pointAngleDeg;
      s.reducedMotion = reducedMotion;
    }
  }, [animStateRef, expression, posture, facing, pointAngleDeg, reducedMotion]);

  const handleRendererReady = useCallback(
    (kind: 'three-webgl' | 'svg-fallback') => {
      if (kind === 'svg-fallback') {
        setWebglFailed(true);
      }
      onRendererReady?.(kind);
    },
    [onRendererReady]
  );

  useEffect(() => {
    if (renderMode === '2d') {
      onRendererReady?.('svg-fallback');
    }
  }, [renderMode, onRendererReady]);

  if (renderMode === '2d' || webglFailed) {
    return <AssistantCharacterFallback {...props} />;
  }

  return (
    <DynamicAssistantCharacter3D
      config={config}
      size={size}
      paused={paused}
      expression={expression}
      posture={posture}
      facing={facing}
      spiralActive={spiralActive}
      reducedMotion={reducedMotion}
      animStateRef={effectiveAnimRef}
      onRendererReady={handleRendererReady}
      className={className}
    />
  );
}

function AssistantCharacterFallback({
  config,
  expression = 'idle',
  posture = 'standing',
  size = 86,
  facing = 'right',
  pointAngleDeg = 0,
  reducedMotion = false,
  trackingRefs,
  className = '',
}: AssistantCharacterProps) {
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle natural blinking loop (no excessive distraction)
  useEffect(() => {
    if (reducedMotion || expression === 'resting') return;

    let blinkResetId: number | undefined;
    const intervalId = window.setInterval(() => {
      setIsBlinking(true);
      blinkResetId = window.setTimeout(() => {
        setIsBlinking(false);
      }, 130);
    }, 3900);

    return () => {
      window.clearInterval(intervalId);
      if (blinkResetId !== undefined) window.clearTimeout(blinkResetId);
    };
  }, [reducedMotion, expression]);

  const heightScale =
    config.height === 'petite' ? 0.91 : config.height === 'tall' ? 1.07 : 1.0;

  const skinColor = config.skinTone || '#F5D0B5';
  const outfitColor = config.outfitColor || '#E8B9C8';
  const eyeColor = config.eyeColor || '#5A3825';
  const hairColor = config.hairColor || '#3D262B';
  const hairStyle = config.hairStyle || 'flowing';
  const accessory = config.accessory || 'pearl_clip';

  const isSmilingEyes = expression === 'happy' || expression === 'excited';
  const isClosedEyes = isBlinking || expression === 'resting';
  const isWaving = expression === 'waving' || expression === 'excited';
  const isGuiding = expression === 'guiding';
  const isThinking = expression === 'thinking';

  // Adjust guiding arm rotation relative to character facing
  const normalizedGuideAngle =
    facing === 'left' ? 180 - pointAngleDeg : pointAngleDeg;
  const clampedArmDeg = Math.max(-55, Math.min(55, normalizedGuideAngle));

  const renderedWidth = Math.round(size * heightScale);
  const renderedHeight = Math.round(size * 1.22 * heightScale);

  const renderMouth = () => {
    switch (expression) {
      case 'happy':
      case 'excited':
        return (
          <path
            d="M54 61.5C56.8 65.5 63.2 65.5 66 61.5Z"
            fill="#9D3B59"
            stroke="#5D2F38"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        );
      case 'speaking':
        return (
          <ellipse
            cx="60"
            cy="62.2"
            rx="4.2"
            ry="2.6"
            fill="#9D3B59"
            stroke="#5D2F38"
            strokeWidth="1.4"
          />
        );
      case 'surprised':
        return (
          <circle
            cx="60"
            cy="62.5"
            r="2.6"
            fill="#9D3B59"
            stroke="#5D2F38"
            strokeWidth="1.4"
          />
        );
      case 'thinking':
        return (
          <path
            d="M56.5 62.5C58.5 61.5 61.5 61.8 63.5 62.5"
            stroke="#5D2F38"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        );
      case 'curious':
      case 'lookingAtElement':
      case 'lookingAtProduct':
        return (
          <path
            d="M55.5 61.8C58 63.8 62 63.6 64.5 61.5"
            stroke="#5D2F38"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        );
      case 'resting':
        return (
          <path
            d="M56.5 62C58.8 63 61.2 63 63.5 62"
            stroke="#5D2F38"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.8"
          />
        );
      default:
        return (
          <path
            d="M55 61.5C57.5 64.2 62.5 64.2 65 61.5"
            stroke="#5D2F38"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        );
    }
  };

  const renderEyes = () => {
    if (isClosedEyes) {
      return (
        <g>
          <path
            d="M46 50.5C48.2 52.8 51.8 52.8 54 50.5"
            stroke="#2D1D21"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M66 50.5C68.2 52.8 71.8 52.8 74 50.5"
            stroke="#2D1D21"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </g>
      );
    }

    if (isSmilingEyes) {
      return (
        <g>
          <path
            d="M46 51C48.2 48.2 51.8 48.2 54 51"
            stroke="#2D1D21"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M66 51C68.2 48.2 71.8 48.2 74 51"
            stroke="#2D1D21"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      );
    }

    return (
      <g>
        {/* Sclera soft ovals */}
        <ellipse cx="50" cy="50" rx="4.4" ry="4.9" fill="#FFFDF9" />
        <ellipse cx="70" cy="50" rx="4.4" ry="4.9" fill="#FFFDF9" />
        {/* Trackable Iris & Pupils */}
        <g ref={trackingRefs?.eyesRef}>
          <circle cx="50.2" cy="50.2" r="3.1" fill={eyeColor} />
          <circle cx="70.2" cy="50.2" r="3.1" fill={eyeColor} />
          <circle cx="50.2" cy="50.4" r="1.5" fill="#1C1417" />
          <circle cx="70.2" cy="50.4" r="1.5" fill="#1C1417" />
          {/* Specular catchlights */}
          <circle cx="51.4" cy="48.8" r="1.05" fill="#FFFFFF" />
          <circle cx="71.4" cy="48.8" r="1.05" fill="#FFFFFF" />
        </g>
        {/* Upper Lash Line */}
        <path
          d="M45.4 48C47.5 45.4 52.5 45.4 54.6 48"
          stroke="#2D1D21"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M65.4 48C67.5 45.4 72.5 45.4 74.6 48"
          stroke="#2D1D21"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    );
  };

  return (
    <svg
      width={renderedWidth}
      height={renderedHeight}
      viewBox="0 0 120 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        transform: facing === 'left' ? 'scaleX(-1)' : undefined,
      }}
      className={`select-none overflow-visible drop-shadow-[0_10px_18px_rgba(36,25,28,0.16)] ${className}`}
    >
      {/* Subtle Couture Glow Backdrop on active/expressive moments */}
      {(isGuiding || expression === 'excited' || expression === 'speaking') && (
        <ellipse
          cx="60"
          cy="76"
          rx="42"
          ry="52"
          fill={outfitColor}
          opacity="0.16"
        />
      )}

      {/* Grounded Shadow */}
      <ellipse
        ref={trackingRefs?.shadowRef}
        cx="60"
        cy={posture === 'sitting' ? 127 : 141}
        rx={posture === 'jumping' ? 14 : posture === 'sitting' ? 20 : 22}
        ry={posture === 'sitting' ? 3.8 : 4.5}
        fill="#24191C"
        opacity={posture === 'jumping' ? 0.08 : 0.16}
      />

      {/* Torso / Lower Body Layer */}
      <g
        ref={trackingRefs?.torsoRef}
        className={reducedMotion || posture === 'jumping' ? '' : 'animate-companion-breathe'}
      >
        {/* Back Hair Layer (behind shoulders & neck) */}
        {hairStyle === 'flowing' && (
          <path
            d="M31 46C31 24 44 13 60 13C76 13 89 24 89 46V84C89 90 83 94 78 90L74 84H46L42 90C37 94 31 90 31 84V46Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'bob' && (
          <path
            d="M32 45C32 24 44 14 60 14C76 14 88 24 88 45V66C88 71 82 73 78 70H42C38 73 32 71 32 66V45Z"
            fill={hairColor}
          />
        )}
        {hairStyle === 'updo' && (
          <g>
            <circle cx="60" cy="14" r="11" fill={hairColor} />
            <ellipse cx="60" cy="40" rx="26" ry="25" fill={hairColor} />
          </g>
        )}
        {hairStyle === 'silk_hijab' && (
          <path
            d="M31 46C31 23 44 13 60 13C76 13 89 23 89 46V86C79 92 41 92 31 86V46Z"
            fill={outfitColor}
            stroke="#FAF4EC"
            strokeOpacity="0.38"
            strokeWidth="1.2"
          />
        )}

        {/* Legs & Couture Heels (Sitting Dangle, Jumping Tuck, or Standing) */}
        {posture === 'sitting' ? (
          <g>
            <g
              className={reducedMotion ? '' : 'animate-leg-swing'}
              style={{ transformOrigin: '52px 116px' }}
            >
              <path
                d="M48 115C48 122 46 128 45 133"
                stroke={skinColor}
                strokeWidth="8.2"
                strokeLinecap="round"
              />
              <path d="M40.5 133C40.5 131 43 130 46.5 130C49.5 130 51 132 51 135H40.5V133Z" fill="#24191C" />
            </g>
            <g
              className={reducedMotion ? '' : 'animate-leg-swing'}
              style={{ transformOrigin: '68px 116px', animationDelay: '-1.3s' }}
            >
              <path
                d="M68 115C68 122 70 128 71 133"
                stroke={skinColor}
                strokeWidth="8.2"
                strokeLinecap="round"
              />
              <path d="M66 133C66 131 68.5 130 72 130C75 130 76.5 132 76.5 135H66V133Z" fill="#24191C" />
            </g>
          </g>
        ) : posture === 'jumping' ? (
          <g>
            <path
              d="M49 114C46 121 43 125 40 128"
              stroke={skinColor}
              strokeWidth="8.2"
              strokeLinecap="round"
            />
            <path d="M35 128C35 126 38 125 41 125C44 125 46 127 46 130H35V128Z" fill="#24191C" />
            <path
              d="M69 114C72 121 75 125 78 128"
              stroke={skinColor}
              strokeWidth="8.2"
              strokeLinecap="round"
            />
            <path d="M73 128C73 126 76 125 79 125C82 125 84 127 84 130H73V128Z" fill="#24191C" />
          </g>
        ) : (
          <g>
            <rect x="48" y="114" width="8.5" height="22" rx="4.2" fill={skinColor} />
            <rect x="63.5" y="114" width="8.5" height="22" rx="4.2" fill={skinColor} />
            <path d="M46 134C46 132 49 131 53 131C56.5 131 58.5 133 58.5 136.5H46V134Z" fill="#24191C" />
            <path d="M61.5 134C61.5 132 64.5 131 68.5 131C72 131 74 133 74 136.5H61.5V134Z" fill="#24191C" />
          </g>
        )}

        {/* Neck */}
        <rect x="54.5" y="68" width="11" height="12" rx="5" fill={skinColor} />

        {/* Outfit Silhouette */}
        {config.outfit === 'evening_gown' && (
          <g>
            <path
              d="M41 83C41 77 49 74 60 74C71 74 79 77 79 83L88 122C74 126 46 126 32 122L41 83Z"
              fill={outfitColor}
            />
            <path
              d="M49 75C53 81 67 81 71 75"
              stroke="#FAF4EC"
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.82"
            />
            <path
              d="M44 96C54 99 66 99 76 96"
              stroke="#24191C"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
          </g>
        )}

        {config.outfit === 'chic_abaya' && (
          <g>
            <path
              d="M39 81C39 76 48 73 60 73C72 73 81 76 81 81L86 125C72 128 48 128 34 125L39 81Z"
              fill={outfitColor}
            />
            <path
              d="M52 74L60 124L68 74"
              stroke="#E8D5C0"
              strokeWidth="2"
              opacity="0.9"
            />
          </g>
        )}

        {config.outfit === 'parisian_blazer' && (
          <g>
            <path
              d="M40 82C40 76 48 73 60 73C72 73 80 76 80 82L84 118H36L40 82Z"
              fill={outfitColor}
            />
            {/* Crisp Ivory Lapels */}
            <path d="M51 74L60 95L69 74" fill="#FAF4EC" />
            <path d="M50 74L58 93M70 74L62 93" stroke="#24191C" strokeOpacity="0.22" strokeWidth="1.4" />
            {/* Tailored Skirt */}
            <path d="M40 105H80L83 121H37L40 105Z" fill="#24191C" opacity="0.86" />
          </g>
        )}

        {config.outfit === 'casual_silk' && (
          <g>
            <path
              d="M42 82C42 76 49 74 60 74C71 74 78 76 78 82L81 104H39L42 82Z"
              fill={outfitColor}
            />
            <path
              d="M41 103H79L82 122C68 124 52 124 38 122L41 103Z"
              fill="#E8D5C0"
              stroke="#24191C"
              strokeOpacity="0.14"
            />
          </g>
        )}

        {/* Left Arm (gentle resting or hand on hip) */}
        <path
          d="M41 81C34 86 33 96 38 103"
          stroke={skinColor}
          strokeWidth="6.4"
          strokeLinecap="round"
        />

        {/* Right Arm (Waving, Guiding/Pointing, Thinking, or Resting) */}
        {isWaving ? (
          <g className={reducedMotion ? '' : 'animate-companion-wave'}>
            <path
              d="M79 81C88 73 94 63 95 52"
              stroke={skinColor}
              strokeWidth="6.4"
              strokeLinecap="round"
            />
            <circle cx="95.5" cy="50.5" r="4" fill={skinColor} />
          </g>
        ) : isGuiding ? (
          <g
            style={{
              transform: `rotate(${clampedArmDeg}deg)`,
              transformOrigin: '79px 81px',
              transition: 'transform 260ms ease',
            }}
          >
            <path
              d="M79 81C89 80 97 78 104 76"
              stroke={skinColor}
              strokeWidth="6.2"
              strokeLinecap="round"
            />
            {/* Delicate pointing fingertip */}
            <circle cx="105" cy="75.8" r="3.6" fill={skinColor} />
          </g>
        ) : isThinking ? (
          <path
            d="M79 81C85 75 78 65 69 65"
            stroke={skinColor}
            strokeWidth="6.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M79 81C86 86 87 96 82 103"
            stroke={skinColor}
            strokeWidth="6.4"
            strokeLinecap="round"
          />
        )}
      </g>

      {/* Head Group (smooth 60fps cursor tilt & look) */}
      <g ref={trackingRefs?.headRef}>
        {/* Ears & Gold Hoops if selected */}
        <circle cx="38" cy="51" r="4.2" fill={skinColor} />
        <circle cx="82" cy="51" r="4.2" fill={skinColor} />
        {accessory === 'gold_hoops' && (
          <g>
            <circle cx="37.5" cy="56" r="3.6" stroke="#E0B65B" strokeWidth="1.6" />
            <circle cx="82.5" cy="56" r="3.6" stroke="#E0B65B" strokeWidth="1.6" />
          </g>
        )}

        {/* Face Base */}
        <ellipse cx="60" cy="48" rx="22" ry="23" fill={skinColor} />

        {/* Soft Blush Cheeks */}
        <ellipse cx="45" cy="56" rx="4.4" ry="2.2" fill="#E8B9C8" opacity="0.56" />
        <ellipse cx="75" cy="56" rx="4.4" ry="2.2" fill="#E8B9C8" opacity="0.56" />

        {/* Eyebrows */}
        <path
          d={
            expression === 'curious' || expression === 'surprised'
              ? 'M45 41.5C47.5 39.2 51.5 39.2 54 41.2'
              : 'M45.5 43C48 41.2 51.5 41.2 54 42.6'
          }
          stroke={hairColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d={
            expression === 'thinking'
              ? 'M66 43.2C68.5 41.8 72 41.8 74.5 43.5'
              : expression === 'curious' || expression === 'surprised'
              ? 'M66 40.8C68.5 38.8 72.5 38.8 75 41'
              : 'M66 42.6C68.5 41.2 72 41.2 74.5 43'
          }
          stroke={hairColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {renderEyes()}

        {/* Editorial Glasses Accessory */}
        {accessory === 'glasses' && (
          <g stroke="#C89F4C" strokeWidth="1.5" fill="rgba(255,255,255,0.12)">
            <circle cx="50" cy="50" r="7.2" />
            <circle cx="70" cy="50" r="7.2" />
            <path d="M57.2 50H62.8" />
          </g>
        )}

        {/* Delicate Nose Accent */}
        <path
          d="M59.5 53.5C60.5 55.2 60.5 56.2 59.2 56.8"
          stroke="#24191C"
          strokeOpacity="0.24"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Expressive Mouth */}
        {renderMouth()}

        {/* Front Hair Bangs or Silk Hijab Crown Drape */}
        {hairStyle === 'silk_hijab' ? (
          <path
            d="M37 46C37 30 47 22 60 22C73 22 83 30 83 46C78 36 69 32 60 32C51 32 42 36 37 46Z"
            fill={outfitColor}
          />
        ) : (
          <path
            d="M37 44C38 29 48 22 60 22C72 22 82 29 83 44C77 35 69 32 60 34C51 32 43 35 37 44Z"
            fill={hairColor}
          />
        )}

        {/* Hair Pearl Clip or Atelier Beret */}
        {accessory === 'pearl_clip' && (
          <g>
            <circle cx="74" cy="31" r="2.6" fill="#FFFDF9" stroke="#E8D5C0" strokeWidth="0.8" />
            <circle cx="79" cy="33.5" r="2" fill="#FFFDF9" stroke="#E8D5C0" strokeWidth="0.8" />
          </g>
        )}

        {accessory === 'beret' && (
          <g>
            <path
              d="M36 31C39 18 55 14 73 18C84 20.5 89 27 84 32C72 29 49 28 36 31Z"
              fill={outfitColor}
              stroke="#FAF4EC"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path d="M62 15L63.5 11.5" stroke="#24191C" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
}
