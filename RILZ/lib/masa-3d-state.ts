import type {
  AssistantExpression,
  AssistantPosture,
  JumpPhase,
} from './types';

export interface MasaRigAnimState {
  expression: AssistantExpression;
  posture: AssistantPosture;
  facing: 'left' | 'right';
  pointAngleDeg: number;
  jumpPhase: JumpPhase;
  jumpStretchY: number;
  jumpStretchXZ: number;
  jumpTiltRad: number;
  gazeX: number; // normalized -1..1
  gazeY: number; // normalized -1..1
  headYawOffset: number;
  headPitchOffset: number;
  headRollOffset: number;
  torsoSwayX: number;
  torsoPitchOffset: number;
  spiralActive: boolean;
  spiralYawRad: number;
  spiralBankZRad: number;
  spiralElevationY: number;
  spiralAuraOpacity: number;
  spiralSwirlProgress: number;
  reducedMotion: boolean;
}

export function createDefaultMasaRigAnimState(): MasaRigAnimState {
  return {
    expression: 'idle',
    posture: 'standing',
    facing: 'right',
    pointAngleDeg: 0,
    jumpPhase: 'none',
    jumpStretchY: 1,
    jumpStretchXZ: 1,
    jumpTiltRad: 0,
    gazeX: 0,
    gazeY: 0,
    headYawOffset: 0,
    headPitchOffset: 0,
    headRollOffset: 0,
    torsoSwayX: 0,
    torsoPitchOffset: 0,
    spiralActive: false,
    spiralYawRad: 0,
    spiralBankZRad: 0,
    spiralElevationY: 0,
    spiralAuraOpacity: 0,
    spiralSwirlProgress: 0,
    reducedMotion: false,
  };
}
