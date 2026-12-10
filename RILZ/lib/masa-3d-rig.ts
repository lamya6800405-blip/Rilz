import * as THREE from 'three';
import type {
  AssistantAccessory,
  AssistantConfig,
  AssistantHairStyle,
  AssistantOutfit,
} from './types';
import type { MasaRigAnimState } from './masa-3d-state';
export {
  createDefaultMasaRigAnimState,
  type MasaRigAnimState,
} from './masa-3d-state';
import {
  createContactShadowTexture,
  createFaceSkinTexture,
  createHairStrandMaps,
  createIrisTexture,
  createSilkFabricMaps,
} from './masa-3d-textures';

interface MaterialBundle {
  skinFace: THREE.MeshPhysicalMaterial;
  skinBody: THREE.MeshPhysicalMaterial;
  eyeBallLeft: THREE.MeshPhysicalMaterial;
  eyeBallRight: THREE.MeshPhysicalMaterial;
  eyelid: THREE.MeshPhysicalMaterial;
  lash: THREE.MeshStandardMaterial;
  brow: THREE.MeshStandardMaterial;
  lip: THREE.MeshPhysicalMaterial;
  teeth: THREE.MeshBasicMaterial;
  mouthInterior: THREE.MeshBasicMaterial;
  hair: THREE.MeshPhysicalMaterial;
  outfitPrimary: THREE.MeshPhysicalMaterial;
  outfitTrim: THREE.MeshStandardMaterial;
  outfitContrast: THREE.MeshStandardMaterial;
  gold: THREE.MeshPhysicalMaterial;
  pearl: THREE.MeshPhysicalMaterial;
  glassLens: THREE.MeshPhysicalMaterial;
  shoe: THREE.MeshPhysicalMaterial;
  auraRibbon: THREE.MeshStandardMaterial;
  auraMote: THREE.MeshStandardMaterial;
  shadow: THREE.MeshBasicMaterial;
}

interface RigPartGroups {
  hairGroups: Record<AssistantHairStyle, THREE.Group>;
  outfitGroups: Record<AssistantOutfit, THREE.Group>;
  accessoryGroups: Record<AssistantAccessory, THREE.Group>;
  eveningSkirtStanding: THREE.Mesh;
  eveningSkirtSitting: THREE.Mesh;
}

export interface Masa3DRig {
  root: THREE.Group;
  spiralPivot: THREE.Group;
  characterRoot: THREE.Group;
  bodyPivot: THREE.Group;
  torsoGroup: THREE.Group;
  headPivot: THREE.Group;
  leftEyePivot: THREE.Group;
  rightEyePivot: THREE.Group;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftHappyArc: THREE.Mesh;
  rightHappyArc: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  upperLip: THREE.Mesh;
  lowerLip: THREE.Mesh;
  teethSmile: THREE.Mesh;
  mouthCavity: THREE.Mesh;
  leftShoulderPivot: THREE.Group;
  leftForearmPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  rightForearmPivot: THREE.Group;
  leftHipPivot: THREE.Group;
  leftKneePivot: THREE.Group;
  rightHipPivot: THREE.Group;
  rightKneePivot: THREE.Group;
  shadowMesh: THREE.Mesh;
  spiralAuraGroup: THREE.Group;
  spiralRibbon: THREE.Mesh;
  spiralMotes: THREE.InstancedMesh;
  materials: MaterialBundle;
  parts: RigPartGroups;
  geometriesToDispose: THREE.BufferGeometry[];
  texturesToDispose: THREE.Texture[];
  appliedConfigSignature: string;
  elapsed: number;
  blinkTimer: number;
  blinkProgress: number;
  smoothedFacingYaw: number;
  smoothedHeadYaw: number;
  smoothedHeadPitch: number;
  smoothedHeadRoll: number;
  smoothedEyeX: number;
  smoothedEyeY: number;
  smoothedSitBlend: number;
  smoothedRightArmPitch: number;
  smoothedRightArmRoll: number;
  smoothedRightForearmPitch: number;
}

// Reusable scratch objects at module scope (zero GC per frame)
const _moteDummy = new THREE.Object3D();

function registerGeom<T extends THREE.BufferGeometry>(
  list: THREE.BufferGeometry[],
  geom: T
): T {
  list.push(geom);
  return geom;
}

function setGroupVisible<T extends string>(
  map: Record<T, THREE.Group>,
  activeKey: T
): void {
  (Object.keys(map) as T[]).forEach((k) => {
    map[k].visible = k === activeKey;
  });
}

function createPleatedSkirtGeometry(
  topRadius: number,
  midRadius: number,
  bottomRadius: number,
  height: number,
  radialSegments = 52,
  heightSegments = 20,
  pleatAmplitude = 0.036,
  trainExtension = 0.14
): THREE.BufferGeometry {
  const geom = new THREE.CylinderGeometry(
    topRadius,
    bottomRadius,
    height,
    radialSegments,
    heightSegments,
    false
  );
  const pos = geom.attributes.position;
  const halfH = height * 0.5;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);

    const t = Math.max(0, Math.min(1, 1 - (vy + halfH) / height)); // 0 at top waist, 1 at bottom hem
    const angle = Math.atan2(vz, vx);
    const radius = Math.hypot(vx, vz);
    if (radius < 0.001) continue;

    // Smooth hourglass-to-A-line couture flare
    const easedFlare = Math.pow(t, 1.18);
    const targetR =
      topRadius * (1 - easedFlare) +
      midRadius * Math.sin(t * Math.PI) * 0.24 +
      bottomRadius * easedFlare;

    // Gentle vertical silk pleats increasing toward the hem
    const pleat =
      Math.cos(angle * 9) * pleatAmplitude * Math.pow(t, 1.35) +
      Math.sin(angle * 5) * (pleatAmplitude * 0.45) * Math.pow(t, 1.5);

    // Subtle back & side sweep train matching the reference gown silhouette
    const backFactor = Math.max(0, -Math.sin(angle)); // -Z is back
    const sideTrain = Math.pow(Math.abs(Math.cos(angle)), 1.6) * 0.48;
    const trainPush = (backFactor * 0.9 + sideTrain) * trainExtension * Math.pow(t, 1.75);

    const scale = (targetR + pleat + trainPush) / radius;
    // Slight front hem scallop lift so pointed heels peek cleanly under the hem
    const frontPeek = Math.max(0, Math.sin(angle)) * Math.pow(t, 3.0) * 0.048;

    pos.setXYZ(i, vx * scale, vy + frontPeek, vz * scale);
  }

  geom.computeVertexNormals();
  return geom;
}

function createSculptedBodiceGeometry(): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.118, 0.0),   // waist base
    new THREE.Vector2(0.112, 0.06),  // cinched waist
    new THREE.Vector2(0.128, 0.14),  // ribcage
    new THREE.Vector2(0.156, 0.23),  // sculpted bust line
    new THREE.Vector2(0.162, 0.30),  // upper bust
    new THREE.Vector2(0.146, 0.36),  // neckline top
    new THREE.Vector2(0.08, 0.375),  // closed inner cap
  ];
  const geom = new THREE.LatheGeometry(points, 36);
  // Subtle natural front-to-back oval shaping (torso narrower Z than X)
  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bustBoost = y > 0.14 && y < 0.32 && z > 0 ? 1.14 : 1.0;
    pos.setXYZ(i, x * 1.08, y, z * 0.78 * bustBoost);
  }
  geom.computeVertexNormals();
  return geom;
}

function createArmMeshGroup(
  geoms: THREE.BufferGeometry[],
  skinMat: THREE.MeshPhysicalMaterial,
  side: 'left' | 'right'
): { shoulderPivot: THREE.Group; forearmPivot: THREE.Group } {
  const shoulderPivot = new THREE.Group();
  const sign = side === 'left' ? -1 : 1;

  // Smooth shoulder cap
  const shoulderCap = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.044, 18, 14)),
    skinMat
  );
  shoulderPivot.add(shoulderCap);

  // Upper arm
  const upperArm = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.036, 0.031, 0.22, 16)),
    skinMat
  );
  upperArm.position.set(sign * 0.012, -0.11, 0);
  upperArm.rotation.z = sign * 0.1;
  shoulderPivot.add(upperArm);

  // Elbow sphere for seamless bend
  const forearmPivot = new THREE.Group();
  forearmPivot.position.set(sign * 0.023, -0.215, 0.005);
  shoulderPivot.add(forearmPivot);

  const elbow = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.031, 14, 12)),
    skinMat
  );
  forearmPivot.add(elbow);

  // Tapered forearm
  const forearm = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.029, 0.021, 0.21, 16)),
    skinMat
  );
  forearm.position.set(0, -0.105, 0);
  forearmPivot.add(forearm);

  // Sculpted graceful hand + thumb + fingers silhouette
  const handGroup = new THREE.Group();
  handGroup.position.set(0, -0.22, 0.006);
  forearmPivot.add(handGroup);

  const palm = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.026, 14, 12)),
    skinMat
  );
  palm.scale.set(0.86, 1.25, 0.56);
  handGroup.add(palm);

  // Delicate fingers cluster
  for (let f = -1; f <= 1; f++) {
    const finger = new THREE.Mesh(
      registerGeom(geoms, new THREE.CapsuleGeometry(0.0065, 0.032, 4, 8)),
      skinMat
    );
    finger.position.set(f * 0.011, -0.036, 0.002);
    finger.rotation.z = -f * 0.08;
    handGroup.add(finger);
  }

  const thumb = new THREE.Mesh(
    registerGeom(geoms, new THREE.CapsuleGeometry(0.0065, 0.022, 4, 8)),
    skinMat
  );
  thumb.position.set(-sign * 0.02, -0.014, 0.01);
  thumb.rotation.z = sign * 0.55;
  handGroup.add(thumb);

  return { shoulderPivot, forearmPivot };
}

function createLegMeshGroup(
  geoms: THREE.BufferGeometry[],
  skinMat: THREE.MeshPhysicalMaterial,
  shoeMat: THREE.MeshPhysicalMaterial
): { hipPivot: THREE.Group; kneePivot: THREE.Group } {
  const hipPivot = new THREE.Group();

  const thigh = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.056, 0.044, 0.42, 16)),
    skinMat
  );
  thigh.position.set(0, -0.21, 0);
  hipPivot.add(thigh);

  const kneePivot = new THREE.Group();
  kneePivot.position.set(0, -0.42, 0);
  hipPivot.add(kneePivot);

  const knee = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.043, 14, 12)),
    skinMat
  );
  kneePivot.add(knee);

  const calf = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.042, 0.028, 0.41, 16)),
    skinMat
  );
  calf.position.set(0, -0.205, 0);
  kneePivot.add(calf);

  // Pointed couture stiletto heel matching the reference
  const shoeGroup = new THREE.Group();
  shoeGroup.position.set(0, -0.435, 0.024);
  kneePivot.add(shoeGroup);

  const shoeBody = new THREE.Mesh(
    registerGeom(geoms, new THREE.ConeGeometry(0.038, 0.135, 16)),
    shoeMat
  );
  shoeBody.rotation.x = Math.PI * 0.48;
  shoeBody.scale.set(0.86, 1.0, 0.65);
  shoeBody.position.set(0, -0.012, 0.036);
  shoeGroup.add(shoeBody);

  const heelCup = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.031, 14, 12)),
    shoeMat
  );
  heelCup.scale.set(0.92, 0.85, 1.1);
  heelCup.position.set(0, -0.008, -0.018);
  shoeGroup.add(heelCup);

  const stiletto = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.006, 0.0035, 0.048, 8)),
    shoeMat
  );
  stiletto.position.set(0, -0.032, -0.028);
  shoeGroup.add(stiletto);

  return { hipPivot, kneePivot };
}

export function buildMasa3DRig(maxAnisotropy = 4): Masa3DRig {
  const geoms: THREE.BufferGeometry[] = [];
  const textures: THREE.Texture[] = [];

  const root = new THREE.Group();
  const spiralPivot = new THREE.Group();
  root.add(spiralPivot);

  const characterRoot = new THREE.Group();
  spiralPivot.add(characterRoot);

  // Soft elliptical contact shadow disc anchored on y = 0
  const shadowTex = createContactShadowTexture();
  if (shadowTex) textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(
    registerGeom(geoms, new THREE.PlaneGeometry(0.96, 0.72)),
    shadowMat
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.004;
  root.add(shadowMesh);

  // Core Material Library
  const materials: MaterialBundle = {
    skinFace: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.52,
      metalness: 0.0,
      sheen: 0.35,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#FFDCD0'),
      clearcoat: 0.08,
      clearcoatRoughness: 0.6,
    }),
    skinBody: new THREE.MeshPhysicalMaterial({
      color: '#F5D0B5',
      roughness: 0.5,
      metalness: 0.0,
      sheen: 0.32,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#FFDCD0'),
      clearcoat: 0.08,
      clearcoatRoughness: 0.6,
    }),
    eyeBallLeft: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.1,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    eyeBallRight: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.1,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    eyelid: new THREE.MeshPhysicalMaterial({
      color: '#E9BEAA',
      roughness: 0.56,
      metalness: 0.0,
    }),
    lash: new THREE.MeshStandardMaterial({
      color: '#1E1418',
      roughness: 0.42,
      metalness: 0.05,
    }),
    brow: new THREE.MeshStandardMaterial({
      color: '#3D262B',
      roughness: 0.58,
      metalness: 0.02,
    }),
    lip: new THREE.MeshPhysicalMaterial({
      color: '#C75870',
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
    }),
    teeth: new THREE.MeshBasicMaterial({
      color: '#FFF9F6',
    }),
    mouthInterior: new THREE.MeshBasicMaterial({
      color: '#73263C',
    }),
    hair: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.44,
      metalness: 0.04,
      sheen: 0.38,
      sheenRoughness: 0.46,
      sheenColor: new THREE.Color('#75534A'),
      clearcoat: 0.14,
      clearcoatRoughness: 0.48,
      bumpScale: 0.014,
    }),
    outfitPrimary: new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.30,
      metalness: 0.06,
      sheen: 0.62,
      sheenRoughness: 0.32,
      sheenColor: new THREE.Color('#EBAFC0'),
      clearcoat: 0.16,
      clearcoatRoughness: 0.38,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
    }),
    outfitTrim: new THREE.MeshStandardMaterial({
      color: '#F3E5D8',
      roughness: 0.38,
      metalness: 0.08,
    }),
    outfitContrast: new THREE.MeshStandardMaterial({
      color: '#2A1D21',
      roughness: 0.52,
      metalness: 0.05,
    }),
    gold: new THREE.MeshPhysicalMaterial({
      color: '#E5BD67',
      roughness: 0.18,
      metalness: 0.9,
      clearcoat: 0.5,
    }),
    pearl: new THREE.MeshPhysicalMaterial({
      color: '#FDF8F5',
      roughness: 0.16,
      metalness: 0.08,
      iridescence: 0.65,
      iridescenceIOR: 1.35,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    }),
    glassLens: new THREE.MeshPhysicalMaterial({
      color: '#FFF9FB',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    }),
    shoe: new THREE.MeshPhysicalMaterial({
      color: '#A55B6E',
      roughness: 0.28,
      metalness: 0.12,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    }),
    auraRibbon: new THREE.MeshStandardMaterial({
      color: '#FFEBF2',
      emissive: '#F2B8CB',
      emissiveIntensity: 1.45,
      roughness: 0.2,
      metalness: 0.2,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    auraMote: new THREE.MeshStandardMaterial({
      color: '#FFF8EE',
      emissive: '#F7D2DE',
      emissiveIntensity: 1.3,
      roughness: 0.18,
      metalness: 0.15,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
    shadow: shadowMat,
  };

  // Body pivot centered at bottom-ground y = 0
  const bodyPivot = new THREE.Group();
  characterRoot.add(bodyPivot);

  // Legs (hips at y = 0.89)
  const leftLeg = createLegMeshGroup(geoms, materials.skinBody, materials.shoe);
  leftLeg.hipPivot.position.set(-0.078, 0.89, 0.01);
  bodyPivot.add(leftLeg.hipPivot);

  const rightLeg = createLegMeshGroup(geoms, materials.skinBody, materials.shoe);
  rightLeg.hipPivot.position.set(0.078, 0.89, 0.01);
  bodyPivot.add(rightLeg.hipPivot);

  // Torso group pivoted at pelvis/waist base y = 0.92
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.92, 0);
  bodyPivot.add(torsoGroup);

  // Neck + smooth clavicle blend (relative to torsoGroup y=0 -> world y=0.92)
  const neck = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.052, 0.064, 0.19, 20)),
    materials.skinBody
  );
  neck.position.set(0, 0.43, 0);
  torsoGroup.add(neck);

  const clavicleCollar = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.142, 24, 16)),
    materials.skinBody
  );
  clavicleCollar.scale.set(1.22, 0.52, 0.72);
  clavicleCollar.position.set(0, 0.355, 0);
  torsoGroup.add(clavicleCollar);

  // === Outfits ===
  const eveningGownGroup = new THREE.Group();
  const chicAbayaGroup = new THREE.Group();
  const parisianBlazerGroup = new THREE.Group();
  const casualSilkGroup = new THREE.Group();

  // 1) Evening Gown (matches attached couture satin reference)
  const bodiceGeom = registerGeom(geoms, createSculptedBodiceGeometry());
  const bodiceMesh = new THREE.Mesh(bodiceGeom, materials.outfitPrimary);
  eveningGownGroup.add(bodiceMesh);

  // Signature off-shoulder draped satin cowl hugging upper arms & décolletage cleanly
  const cowlCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.212, 0.305, -0.018),
    new THREE.Vector3(-0.135, 0.268, 0.118),
    new THREE.Vector3(0, 0.238, 0.148),
    new THREE.Vector3(0.135, 0.268, 0.118),
    new THREE.Vector3(0.212, 0.305, -0.018),
    new THREE.Vector3(0.108, 0.322, -0.104),
    new THREE.Vector3(-0.108, 0.322, -0.104),
  ], true);
  const cowlMesh = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(cowlCurve, 48, 0.036, 14, true)),
    materials.outfitPrimary
  );
  cowlMesh.scale.set(1, 0.56, 0.96);
  eveningGownGroup.add(cowlMesh);

  // Subtle diagonal bodice pleat wrap
  const bodicePleatCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.115, 0.145, 0.088),
    new THREE.Vector3(0.01, 0.175, 0.128),
    new THREE.Vector3(0.12, 0.215, 0.082),
  ]);
  const bodicePleatMesh = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(bodicePleatCurve, 22, 0.016, 10, false)),
    materials.outfitPrimary
  );
  bodicePleatMesh.scale.set(1, 0.72, 0.75);
  eveningGownGroup.add(bodicePleatMesh);

  // Sleek tailored waist seam wrap (no outward hip bumps)
  const waistSash = new THREE.Mesh(
    registerGeom(geoms, new THREE.TorusGeometry(0.112, 0.013, 10, 32)),
    materials.outfitPrimary
  );
  waistSash.rotation.x = Math.PI / 2;
  waistSash.scale.set(1.08, 0.80, 1);
  waistSash.position.set(0, 0.014, 0);
  eveningGownGroup.add(waistSash);

  // Asymmetric hip-drape fold sweeping down toward left side-train
  const hipDrapeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.118, 0.015, 0.04),
    new THREE.Vector3(0.155, -0.14, 0.078),
    new THREE.Vector3(0.24, -0.48, 0.025),
    new THREE.Vector3(0.32, -0.84, -0.06),
  ]);
  const hipDrapeMesh = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(hipDrapeCurve, 24, 0.028, 12, false)),
    materials.outfitPrimary
  );
  hipDrapeMesh.scale.set(0.85, 1, 1.1);
  eveningGownGroup.add(hipDrapeMesh);

  // Floor-length pleated satin gown skirt (standing version)
  const eveningSkirtStanding = new THREE.Mesh(
    registerGeom(
      geoms,
      createPleatedSkirtGeometry(0.132, 0.23, 0.45, 0.90, 56, 22, 0.034, 0.15)
    ),
    materials.outfitPrimary
  );
  eveningSkirtStanding.position.set(0, -0.445, -0.015);
  eveningSkirtStanding.scale.set(1.06, 1, 0.92);
  eveningGownGroup.add(eveningSkirtStanding);

  // Shorter tucked draped skirt for natural sitting posture on product cards
  const eveningSkirtSitting = new THREE.Mesh(
    registerGeom(
      geoms,
      createPleatedSkirtGeometry(0.132, 0.21, 0.32, 0.36, 42, 14, 0.022, 0.04)
    ),
    materials.outfitPrimary
  );
  eveningSkirtSitting.position.set(0, -0.17, 0.04);
  eveningSkirtSitting.rotation.x = -0.35;
  eveningSkirtSitting.visible = false;
  eveningGownGroup.add(eveningSkirtSitting);

  torsoGroup.add(eveningGownGroup);

  // 2) Chic Abaya
  const abayaUpper = new THREE.Mesh(bodiceGeom, materials.outfitPrimary);
  abayaUpper.scale.set(1.12, 1.04, 1.12);
  chicAbayaGroup.add(abayaUpper);

  const abayaSkirt = new THREE.Mesh(
    registerGeom(
      geoms,
      createPleatedSkirtGeometry(0.148, 0.25, 0.40, 0.89, 44, 18, 0.024, 0.06)
    ),
    materials.outfitPrimary
  );
  abayaSkirt.position.set(0, -0.44, 0);
  chicAbayaGroup.add(abayaSkirt);

  const abayaTrimL = new THREE.Mesh(
    registerGeom(geoms, new THREE.BoxGeometry(0.024, 1.18, 0.02)),
    materials.outfitTrim
  );
  abayaTrimL.position.set(-0.045, -0.25, 0.145);
  abayaTrimL.rotation.x = -0.14;
  chicAbayaGroup.add(abayaTrimL);

  const abayaTrimR = abayaTrimL.clone();
  abayaTrimR.position.x = 0.045;
  chicAbayaGroup.add(abayaTrimR);

  const abayaBelt = new THREE.Mesh(
    registerGeom(geoms, new THREE.TorusGeometry(0.132, 0.018, 10, 28)),
    materials.outfitTrim
  );
  abayaBelt.rotation.x = Math.PI / 2;
  abayaBelt.position.set(0, 0.02, 0);
  chicAbayaGroup.add(abayaBelt);
  torsoGroup.add(chicAbayaGroup);

  // 3) Parisian Blazer + Tailored Skirt
  const blazerBody = new THREE.Mesh(bodiceGeom, materials.outfitPrimary);
  blazerBody.scale.set(1.08, 1.02, 1.06);
  parisianBlazerGroup.add(blazerBody);

  const lapelL = new THREE.Mesh(
    registerGeom(geoms, new THREE.BoxGeometry(0.052, 0.24, 0.024)),
    materials.outfitTrim
  );
  lapelL.position.set(-0.056, 0.25, 0.128);
  lapelL.rotation.z = -0.22;
  lapelL.rotation.x = -0.1;
  parisianBlazerGroup.add(lapelL);

  const lapelR = lapelL.clone();
  lapelR.position.x = 0.056;
  lapelR.rotation.z = 0.22;
  parisianBlazerGroup.add(lapelR);

  const blazerSkirt = new THREE.Mesh(
    registerGeom(
      geoms,
      createPleatedSkirtGeometry(0.132, 0.18, 0.25, 0.42, 36, 12, 0.014, 0.0)
    ),
    materials.outfitContrast
  );
  blazerSkirt.position.set(0, -0.21, 0);
  parisianBlazerGroup.add(blazerSkirt);
  torsoGroup.add(parisianBlazerGroup);

  // 4) Casual Silk Set
  const casualTop = new THREE.Mesh(bodiceGeom, materials.outfitPrimary);
  casualTop.scale.set(1.05, 1.0, 1.04);
  casualSilkGroup.add(casualTop);

  const casualSkirt = new THREE.Mesh(
    registerGeom(
      geoms,
      createPleatedSkirtGeometry(0.132, 0.21, 0.34, 0.58, 40, 14, 0.022, 0.02)
    ),
    materials.outfitTrim
  );
  casualSkirt.position.set(0, -0.28, 0);
  casualSilkGroup.add(casualSkirt);
  torsoGroup.add(casualSilkGroup);

  // Arms attached to torso shoulders
  const leftArm = createArmMeshGroup(geoms, materials.skinBody, 'left');
  leftArm.shoulderPivot.position.set(-0.186, 0.325, -0.006);
  torsoGroup.add(leftArm.shoulderPivot);

  const rightArm = createArmMeshGroup(geoms, materials.skinBody, 'right');
  rightArm.shoulderPivot.position.set(0.186, 0.325, -0.006);
  torsoGroup.add(rightArm.shoulderPivot);

  // === Head Pivot === (world y ≈ 1.43)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.51, 0);
  torsoGroup.add(headPivot);

  // Sculpted Head Base: phiStart = -PI/2 maps u=0.5 front-center directly to +Z!
  const headGeom = registerGeom(
    geoms,
    new THREE.SphereGeometry(0.242, 38, 28, -Math.PI / 2, Math.PI * 2)
  );
  const headMesh = new THREE.Mesh(headGeom, materials.skinFace);
  headMesh.position.set(0, 0.245, 0);
  headMesh.scale.set(1.02, 1.06, 0.94);
  headPivot.add(headMesh);

  // Soft sculpted nose
  const nose = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.022, 14, 12)),
    materials.skinBody
  );
  nose.scale.set(0.92, 1.16, 1.05);
  nose.position.set(0, 0.184, 0.228);
  headPivot.add(nose);

  // Ears
  const leftEar = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.036, 12, 10)),
    materials.skinBody
  );
  leftEar.scale.set(0.55, 1.15, 0.72);
  leftEar.position.set(-0.245, 0.21, -0.01);
  headPivot.add(leftEar);

  const rightEar = leftEar.clone();
  rightEar.position.x = 0.245;
  headPivot.add(rightEar);

  // === Expressive 3D Eyes (large warm Pixar-couture eyes matching reference) ===
  const createEyeRig = (side: 'left' | 'right') => {
    const sign = side === 'left' ? -1 : 1;
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(sign * 0.084, 0.23, 0.194);
    eyeGroup.rotation.y = sign * 0.11;
    headPivot.add(eyeGroup);

    const eyePivot = new THREE.Group();
    eyeGroup.add(eyePivot);

    const eyeSphereGeom = registerGeom(
      geoms,
      new THREE.SphereGeometry(0.063, 28, 24, -Math.PI / 2, Math.PI * 2)
    );
    const eyeMat = side === 'left' ? materials.eyeBallLeft : materials.eyeBallRight;
    const eyeball = new THREE.Mesh(eyeSphereGeom, eyeMat);
    eyeball.scale.set(1.06, 1.14, 0.72);
    eyePivot.add(eyeball);

    // Lush curved upper lash & orbital frame
    const lashArc = new THREE.Mesh(
      registerGeom(geoms, new THREE.TorusGeometry(0.065, 0.0105, 8, 24, Math.PI * 0.88)),
      materials.lash
    );
    lashArc.rotation.z = Math.PI * 0.06;
    lashArc.rotation.x = -0.18;
    lashArc.position.set(0, 0.014, 0.015);
    eyeGroup.add(lashArc);

    // Outer wing lash accent
    const lashWing = new THREE.Mesh(
      registerGeom(geoms, new THREE.ConeGeometry(0.010, 0.032, 8)),
      materials.lash
    );
    lashWing.position.set(sign * 0.064, 0.028, 0.013);
    lashWing.rotation.z = -sign * 0.94;
    eyeGroup.add(lashWing);

    // Soft eyelid dome for blinking / resting
    const eyelid = new THREE.Mesh(
      registerGeom(geoms, new THREE.SphereGeometry(0.067, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56)),
      materials.eyelid
    );
    eyelid.scale.set(1.06, 1.12, 0.78);
    eyelid.rotation.x = -Math.PI * 0.48;
    eyelid.visible = false;
    eyeGroup.add(eyelid);

    // Warm crescent happy-smile eye arc
    const happyArc = new THREE.Mesh(
      registerGeom(geoms, new THREE.TorusGeometry(0.046, 0.0085, 8, 18, Math.PI * 0.76)),
      materials.lash
    );
    happyArc.rotation.z = Math.PI * 0.12;
    happyArc.position.set(0, 0.004, 0.039);
    happyArc.visible = false;
    eyeGroup.add(happyArc);

    return { eyePivot, eyelid, happyArc };
  };

  const leftEye = createEyeRig('left');
  const rightEye = createEyeRig('right');

  // Arched Brows
  const browCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, 0.0, 0),
    new THREE.Vector3(0, 0.018, 0.008),
    new THREE.Vector3(0.048, -0.003, -0.006),
  ]);
  const browGeom = registerGeom(geoms, new THREE.TubeGeometry(browCurveL, 14, 0.0115, 8, false));

  const leftBrow = new THREE.Mesh(browGeom, materials.brow);
  leftBrow.position.set(-0.086, 0.304, 0.215);
  leftBrow.rotation.y = -0.18;
  headPivot.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeom, materials.brow);
  rightBrow.position.set(0.086, 0.304, 0.215);
  rightBrow.scale.x = -1;
  rightBrow.rotation.y = 0.18;
  headPivot.add(rightBrow);

  // Expressive Sculpted Smiling Mouth + Subtle Teeth Highlight
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, 0.126, 0.219);
  headPivot.add(mouthGroup);

  const upperLipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.048, 0.006, -0.012),
    new THREE.Vector3(-0.016, 0.002, 0.007),
    new THREE.Vector3(0, 0.007, 0.009),
    new THREE.Vector3(0.016, 0.002, 0.007),
    new THREE.Vector3(0.048, 0.006, -0.012),
  ]);
  const upperLip = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(upperLipCurve, 18, 0.0095, 8, false)),
    materials.lip
  );
  mouthGroup.add(upperLip);

  const lowerLipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.042, 0.003, -0.01),
    new THREE.Vector3(0, -0.015, 0.009),
    new THREE.Vector3(0.042, 0.003, -0.01),
  ]);
  const lowerLip = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(lowerLipCurve, 16, 0.0115, 8, false)),
    materials.lip
  );
  mouthGroup.add(lowerLip);

  const teethSmile = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.028, 14, 10)),
    materials.teeth
  );
  teethSmile.scale.set(1.22, 0.34, 0.36);
  teethSmile.position.set(0, -0.001, 0.001);
  mouthGroup.add(teethSmile);

  const mouthCavity = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.026, 14, 10)),
    materials.mouthInterior
  );
  mouthCavity.scale.set(1.28, 0.45, 0.35);
  mouthCavity.position.set(0, -0.004, -0.002);
  mouthCavity.visible = false;
  mouthGroup.add(mouthCavity);

  // === Sculpted Hairstyles ===
  const flowingHairGroup = new THREE.Group();
  const bobHairGroup = new THREE.Group();
  const updoHairGroup = new THREE.Group();
  const hijabHairGroup = new THREE.Group();

  // Shared inner crown cap lifted & tilted back cleanly above the forehead hairline
  const crownCapGeom = registerGeom(
    geoms,
    new THREE.SphereGeometry(0.258, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.38)
  );
  const crownCap = new THREE.Mesh(crownCapGeom, materials.hair);
  crownCap.position.set(0, 0.278, -0.026);
  crownCap.rotation.x = -0.34;
  crownCap.scale.set(1.04, 1.07, 1.0);
  flowingHairGroup.add(crownCap);

  // Voluminous tapered S-wave hair locks framing forehead, cheeks & shoulders naturally
  const buildHairWaveStrand = (
    pts: Array<[number, number, number]>,
    radius = 0.056,
    taperTip = true
  ): THREE.Mesh => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const tubularSegments = 30;
    const radialSegments = 12;
    const geom = registerGeom(
      geoms,
      new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false)
    );
    if (taperTip) {
      const pos = geom.attributes.position;
      const centerScratch = new THREE.Vector3();
      const vertScratch = new THREE.Vector3();
      const ringSize = radialSegments + 1;
      for (let s = 0; s <= tubularSegments; s++) {
        const u = s / tubularSegments;
        curve.getPointAt(u, centerScratch);
        // Gentle root blend & smooth tapered S-wave curl tips
        const rootScale = u < 0.14 ? 0.62 + (u / 0.14) * 0.38 : 1.0;
        const tipScale = u > 0.72 ? 1.0 - Math.pow((u - 0.72) / 0.28, 1.45) * 0.72 : 1.0;
        const scale = rootScale * tipScale;
        for (let r = 0; r < ringSize; r++) {
          const idx = s * ringSize + r;
          if (idx >= pos.count) break;
          vertScratch.fromBufferAttribute(pos, idx);
          vertScratch.sub(centerScratch).multiplyScalar(scale).add(centerScratch);
          pos.setXYZ(idx, vertScratch.x, vertScratch.y, vertScratch.z);
        }
      }
      geom.computeVertexNormals();
    }
    return new THREE.Mesh(geom, materials.hair);
  };

  // Asymmetric side-part bang sweep across upper forehead framing face cleanly (matches reference!)
  const partSwoopL = buildHairWaveStrand(
    [
      [0.06, 0.505, 0.06],
      [-0.04, 0.485, 0.15],
      [-0.165, 0.415, 0.16],
      [-0.255, 0.28, 0.10],
      [-0.292, 0.12, 0.02],
      [-0.258, -0.05, -0.03],
      [-0.215, -0.20, -0.06],
    ],
    0.068,
    true
  );
  flowingHairGroup.add(partSwoopL);

  // Secondary shoulder curl depth on left side
  const sideCurlL = buildHairWaveStrand(
    [
      [-0.20, 0.30, 0.02],
      [-0.275, 0.14, 0.05],
      [-0.245, -0.02, -0.01],
      [-0.275, -0.17, -0.05],
    ],
    0.056,
    true
  );
  flowingHairGroup.add(sideCurlL);

  // Right elegant side-part wave tucked gracefully behind crystal earring
  const partSwoopR = buildHairWaveStrand(
    [
      [0.04, 0.505, 0.06],
      [0.145, 0.465, 0.13],
      [0.238, 0.355, 0.08],
      [0.275, 0.17, -0.035],
      [0.252, -0.02, -0.075],
      [0.218, -0.19, -0.09],
    ],
    0.062,
    true
  );
  flowingHairGroup.add(partSwoopR);

  // Sculpted full back wave mantle (matches back reference silhouette, covers -Z back and sides while leaving +Z face open)
  const backHairPoints: THREE.Vector2[] = [
    new THREE.Vector2(0.02, 0.53),
    new THREE.Vector2(0.24, 0.49),
    new THREE.Vector2(0.285, 0.32),
    new THREE.Vector2(0.27, 0.14),
    new THREE.Vector2(0.31, -0.06),
    new THREE.Vector2(0.295, -0.22),
    new THREE.Vector2(0.21, -0.26),
    new THREE.Vector2(0.05, -0.24),
  ];
  const backMantleGeom = registerGeom(
    geoms,
    new THREE.LatheGeometry(backHairPoints, 32, Math.PI * 0.36, Math.PI * 1.28)
  );
  // Subtle wave contour on back mantle
  const bmPos = backMantleGeom.attributes.position;
  for (let i = 0; i < bmPos.count; i++) {
    const x = bmPos.getX(i);
    const y = bmPos.getY(i);
    const z = bmPos.getZ(i);
    const wave = Math.sin(y * 12) * 0.015;
    bmPos.setXYZ(i, x * (1.04 + wave), y, z - 0.032 + wave * 0.4);
  }
  backMantleGeom.computeVertexNormals();
  const backMantle = new THREE.Mesh(backMantleGeom, materials.hair);
  flowingHairGroup.add(backMantle);
  headPivot.add(flowingHairGroup);

  // Bob Hairstyle
  const bobCap = crownCap.clone();
  bobHairGroup.add(bobCap);
  const bobSweepL = buildHairWaveStrand(
    [
      [0.04, 0.48, 0.14],
      [-0.1, 0.47, 0.17],
      [-0.23, 0.33, 0.13],
      [-0.26, 0.14, 0.03],
      [-0.19, 0.04, -0.05],
    ],
    0.064
  );
  const bobSweepR = buildHairWaveStrand(
    [
      [0.03, 0.48, 0.14],
      [0.14, 0.45, 0.15],
      [0.24, 0.32, 0.09],
      [0.255, 0.14, 0.0],
      [0.19, 0.04, -0.06],
    ],
    0.06
  );
  const bobBack = new THREE.Mesh(
    registerGeom(
      geoms,
      new THREE.SphereGeometry(0.275, 24, 18, Math.PI * 0.84, Math.PI * 1.32, 0.25, Math.PI * 0.65)
    ),
    materials.hair
  );
  bobBack.position.set(0, 0.22, -0.03);
  bobHairGroup.add(bobSweepL, bobSweepR, bobBack);
  headPivot.add(bobHairGroup);

  // Updo Hairstyle
  const updoCap = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.254, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.46)),
    materials.hair
  );
  updoCap.position.set(0, 0.25, -0.01);
  updoCap.rotation.x = -0.3;
  updoCap.scale.set(1.03, 1.06, 0.98);
  const chignon = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.115, 20, 16)),
    materials.hair
  );
  chignon.position.set(0, 0.51, -0.14);
  chignon.scale.set(1.05, 0.92, 1.05);
  const tendrilL = buildHairWaveStrand(
    [
      [-0.12, 0.45, 0.16],
      [-0.22, 0.32, 0.14],
      [-0.22, 0.16, 0.08],
    ],
    0.028
  );
  const tendrilR = buildHairWaveStrand(
    [
      [0.12, 0.45, 0.16],
      [0.22, 0.32, 0.14],
      [0.22, 0.16, 0.08],
    ],
    0.028
  );
  updoHairGroup.add(updoCap, chignon, tendrilL, tendrilR);
  headPivot.add(updoHairGroup);

  // Silk Hijab
  const hijabWrap = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.268, 30, 22, Math.PI * 0.72, Math.PI * 1.56)),
    materials.outfitPrimary
  );
  hijabWrap.position.set(0, 0.24, -0.018);
  hijabWrap.scale.set(1.04, 1.08, 1.02);

  const hijabInnerTrim = new THREE.Mesh(
    registerGeom(geoms, new THREE.TorusGeometry(0.225, 0.022, 10, 32)),
    materials.outfitTrim
  );
  hijabInnerTrim.position.set(0, 0.23, 0.082);
  hijabInnerTrim.scale.set(1.03, 1.06, 0.7);

  const hijabNeckDrape = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.20, 0.27, 0.26, 26)),
    materials.outfitPrimary
  );
  hijabNeckDrape.position.set(0, -0.01, -0.01);
  hijabNeckDrape.scale.set(1.08, 1, 0.88);
  hijabHairGroup.add(hijabWrap, hijabInnerTrim, hijabNeckDrape);
  headPivot.add(hijabHairGroup);

  // === Accessories ===
  const noneAccGroup = new THREE.Group();
  const pearlClipGroup = new THREE.Group();
  const beretGroup = new THREE.Group();
  const goldHoopsGroup = new THREE.Group();
  const glassesGroup = new THREE.Group();

  // Pearl clip + signature crystal teardrop earring on left ear (matches front reference!)
  const dropEarringL = new THREE.Mesh(
    registerGeom(geoms, new THREE.OctahedronGeometry(0.024, 1)),
    materials.pearl
  );
  dropEarringL.scale.set(0.68, 1.55, 0.55);
  dropEarringL.position.set(-0.254, 0.145, 0.0);
  const dropEarringR = dropEarringL.clone();
  dropEarringR.position.set(0.254, 0.145, 0.0);
  const hairPearl1 = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.022, 12, 10)),
    materials.pearl
  );
  hairPearl1.position.set(0.185, 0.39, 0.165);
  const hairPearl2 = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.016, 12, 10)),
    materials.pearl
  );
  hairPearl2.position.set(0.215, 0.365, 0.145);
  pearlClipGroup.add(dropEarringL, dropEarringR, hairPearl1, hairPearl2);

  // Parisian Beret
  const beretDome = new THREE.Mesh(
    registerGeom(geoms, new THREE.SphereGeometry(0.255, 24, 16)),
    materials.outfitPrimary
  );
  beretDome.scale.set(1.16, 0.42, 1.16);
  beretDome.position.set(0.06, 0.49, -0.02);
  beretDome.rotation.z = -0.26;
  const beretStem = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.008, 0.01, 0.045, 8)),
    materials.outfitContrast
  );
  beretStem.position.set(0.09, 0.59, -0.02);
  beretStem.rotation.z = -0.22;
  beretGroup.add(beretDome, beretStem);

  // Gold Hoops
  const hoopGeom = registerGeom(geoms, new THREE.TorusGeometry(0.036, 0.006, 10, 24));
  const hoopL = new THREE.Mesh(hoopGeom, materials.gold);
  hoopL.rotation.y = Math.PI * 0.42;
  hoopL.position.set(-0.252, 0.162, 0.0);
  const hoopR = new THREE.Mesh(hoopGeom, materials.gold);
  hoopR.rotation.y = -Math.PI * 0.42;
  hoopR.position.set(0.252, 0.162, 0.0);
  goldHoopsGroup.add(hoopL, hoopR);

  // Couture Glasses
  const frameGeom = registerGeom(geoms, new THREE.TorusGeometry(0.066, 0.0055, 10, 28));
  const lensGeom = registerGeom(geoms, new THREE.CircleGeometry(0.063, 24));
  const glassFrameL = new THREE.Mesh(frameGeom, materials.gold);
  glassFrameL.position.set(-0.084, 0.244, 0.252);
  glassFrameL.rotation.y = -0.12;
  const glassLensL = new THREE.Mesh(lensGeom, materials.glassLens);
  glassLensL.position.copy(glassFrameL.position);
  glassLensL.rotation.copy(glassFrameL.rotation);

  const glassFrameR = new THREE.Mesh(frameGeom, materials.gold);
  glassFrameR.position.set(0.084, 0.244, 0.252);
  glassFrameR.rotation.y = 0.12;
  const glassLensR = new THREE.Mesh(lensGeom, materials.glassLens);
  glassLensR.position.copy(glassFrameR.position);
  glassLensR.rotation.copy(glassFrameR.rotation);

  const glassBridge = new THREE.Mesh(
    registerGeom(geoms, new THREE.CylinderGeometry(0.004, 0.004, 0.044, 8)),
    materials.gold
  );
  glassBridge.rotation.z = Math.PI / 2;
  glassBridge.position.set(0, 0.248, 0.258);
  glassesGroup.add(glassFrameL, glassLensL, glassFrameR, glassLensR, glassBridge);

  headPivot.add(noneAccGroup, pearlClipGroup, beretGroup, goldHoopsGroup, glassesGroup);

  // === Subtle 3D Spiral Activation Ribbon & Sparkle Motes (tight radius, zero clipping) ===
  const spiralAuraGroup = new THREE.Group();
  spiralAuraGroup.visible = false;
  root.add(spiralAuraGroup);

  const helixPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const ang = t * Math.PI * 3.5;
    const rad = 0.42 - t * 0.14;
    helixPoints.push(
      new THREE.Vector3(Math.cos(ang) * rad, 0.14 + t * 1.56, Math.sin(ang) * rad)
    );
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
  const spiralRibbon = new THREE.Mesh(
    registerGeom(geoms, new THREE.TubeGeometry(helixCurve, 56, 0.011, 8, false)),
    materials.auraRibbon
  );
  spiralAuraGroup.add(spiralRibbon);

  const moteGeom = registerGeom(geoms, new THREE.OctahedronGeometry(0.02, 0));
  const spiralMotes = new THREE.InstancedMesh(moteGeom, materials.auraMote, 14);
  spiralMotes.frustumCulled = false;
  spiralAuraGroup.add(spiralMotes);

  const rig: Masa3DRig = {
    root,
    spiralPivot,
    characterRoot,
    bodyPivot,
    torsoGroup,
    headPivot,
    leftEyePivot: leftEye.eyePivot,
    rightEyePivot: rightEye.eyePivot,
    leftEyelid: leftEye.eyelid,
    rightEyelid: rightEye.eyelid,
    leftHappyArc: leftEye.happyArc,
    rightHappyArc: rightEye.happyArc,
    leftBrow,
    rightBrow,
    upperLip,
    lowerLip,
    teethSmile,
    mouthCavity,
    leftShoulderPivot: leftArm.shoulderPivot,
    leftForearmPivot: leftArm.forearmPivot,
    rightShoulderPivot: rightArm.shoulderPivot,
    rightForearmPivot: rightArm.forearmPivot,
    leftHipPivot: leftLeg.hipPivot,
    leftKneePivot: leftLeg.kneePivot,
    rightHipPivot: rightLeg.hipPivot,
    rightKneePivot: rightLeg.kneePivot,
    shadowMesh,
    spiralAuraGroup,
    spiralRibbon,
    spiralMotes,
    materials,
    parts: {
      hairGroups: {
        flowing: flowingHairGroup,
        bob: bobHairGroup,
        updo: updoHairGroup,
        silk_hijab: hijabHairGroup,
      },
      outfitGroups: {
        evening_gown: eveningGownGroup,
        chic_abaya: chicAbayaGroup,
        parisian_blazer: parisianBlazerGroup,
        casual_silk: casualSilkGroup,
      },
      accessoryGroups: {
        none: noneAccGroup,
        pearl_clip: pearlClipGroup,
        beret: beretGroup,
        gold_hoops: goldHoopsGroup,
        glasses: glassesGroup,
      },
      eveningSkirtStanding,
      eveningSkirtSitting,
    },
    geometriesToDispose: geoms,
    texturesToDispose: textures,
    appliedConfigSignature: '',
    elapsed: 0,
    blinkTimer: 0,
    blinkProgress: 0,
    smoothedFacingYaw: 0,
    smoothedHeadYaw: 0,
    smoothedHeadPitch: 0,
    smoothedHeadRoll: 0,
    smoothedEyeX: 0,
    smoothedEyeY: 0,
    smoothedSitBlend: 0,
    smoothedRightArmPitch: -0.35,
    smoothedRightArmRoll: -0.45,
    smoothedRightForearmPitch: -1.15,
  };

  return rig;
}

function replaceMaterialTextures(
  mat: THREE.MeshPhysicalMaterial,
  newMap: THREE.Texture | null,
  newBump: THREE.Texture | null,
  pool: THREE.Texture[]
) {
  const prevMap = mat.map;
  const prevBump = mat.bumpMap;
  mat.map = newMap;
  mat.bumpMap = newBump;
  mat.needsUpdate = true;

  if (newMap) pool.push(newMap);
  if (newBump) pool.push(newBump);

  if (prevMap && prevMap !== newMap) {
    prevMap.dispose();
    const idx = pool.indexOf(prevMap);
    if (idx >= 0) pool.splice(idx, 1);
  }
  if (prevBump && prevBump !== newBump) {
    prevBump.dispose();
    const idx = pool.indexOf(prevBump);
    if (idx >= 0) pool.splice(idx, 1);
  }
}

export function updateMasaRigCustomization(
  rig: Masa3DRig,
  config: AssistantConfig,
  maxAnisotropy = 4
): void {
  const signature = [
    config.skinTone,
    config.height,
    config.eyeColor,
    config.hairStyle,
    config.hairColor,
    config.outfit,
    config.outfitColor,
    config.accessory,
  ].join('|');

  if (rig.appliedConfigSignature === signature) return;
  rig.appliedConfigSignature = signature;

  // Height scaling (uniform across axes so proportions stay natural)
  const heightScale =
    config.height === 'petite' ? 0.92 : config.height === 'tall' ? 1.07 : 1.0;
  rig.characterRoot.scale.setScalar(heightScale);

  // Switch active hairstyle, outfit, and accessory groups
  setGroupVisible(rig.parts.hairGroups, config.hairStyle || 'flowing');
  setGroupVisible(rig.parts.outfitGroups, config.outfit || 'evening_gown');
  setGroupVisible(rig.parts.accessoryGroups, config.accessory || 'pearl_clip');

  // Skin colors & procedural blush map
  const skinColor = config.skinTone || '#F5D0B5';
  rig.materials.skinBody.color.set(skinColor).lerp(new THREE.Color('#F7C5A8'), 0.16);
  rig.materials.eyelid.color.set(skinColor).multiplyScalar(0.94);

  const faceTex = createFaceSkinTexture(skinColor, maxAnisotropy);
  replaceMaterialTextures(rig.materials.skinFace, faceTex, null, rig.texturesToDispose);

  // Eye iris procedural texture
  const eyeColor = config.eyeColor || '#5A3825';
  const irisTex = createIrisTexture(eyeColor, maxAnisotropy);
  if (irisTex) {
    const prevL = rig.materials.eyeBallLeft.map;
    rig.materials.eyeBallLeft.map = irisTex;
    rig.materials.eyeBallLeft.needsUpdate = true;
    rig.materials.eyeBallRight.map = irisTex;
    rig.materials.eyeBallRight.needsUpdate = true;
    rig.texturesToDispose.push(irisTex);
    if (prevL && prevL !== irisTex) {
      prevL.dispose();
      const idx = rig.texturesToDispose.indexOf(prevL);
      if (idx >= 0) rig.texturesToDispose.splice(idx, 1);
    }
  }

  // Hair texture & brow match
  const hairColor = config.hairColor || '#3D262B';
  rig.materials.brow.color.set(hairColor);
  const hairMaps = createHairStrandMaps(hairColor, maxAnisotropy);
  if (hairMaps) {
    replaceMaterialTextures(
      rig.materials.hair,
      hairMaps.map,
      hairMaps.bumpMap,
      rig.texturesToDispose
    );
  } else {
    rig.materials.hair.color.set(hairColor);
  }

  // Outfit silk texture & matching couture shoes
  const outfitColor = config.outfitColor || '#E8B9C8';
  rig.materials.outfitPrimary.sheenColor.set(outfitColor).lerp(new THREE.Color('#FFE0EA'), 0.28);
  const silkMaps = createSilkFabricMaps(outfitColor, maxAnisotropy);
  if (silkMaps) {
    replaceMaterialTextures(
      rig.materials.outfitPrimary,
      silkMaps.map,
      silkMaps.bumpMap,
      rig.texturesToDispose
    );
  } else {
    rig.materials.outfitPrimary.color.set(outfitColor);
  }
  rig.materials.shoe.color.set(outfitColor).multiplyScalar(0.72);
}

export function animateMasaRigFrame(
  rig: Masa3DRig,
  state: MasaRigAnimState,
  deltaSec: number
): void {
  const dt = Math.min(Math.max(deltaSec, 0.001), 0.05);
  rig.elapsed += state.reducedMotion ? 0 : dt;

  // Natural blinking
  let isBlinking = false;
  if (!state.reducedMotion && state.expression !== 'resting') {
    rig.blinkTimer += dt;
    if (rig.blinkTimer > 3.85) {
      rig.blinkProgress += dt / 0.14;
      isBlinking = rig.blinkProgress < 1;
      if (rig.blinkProgress >= 1) {
        rig.blinkTimer = 0;
        rig.blinkProgress = 0;
      }
    }
  }

  const isClosedEyes = isBlinking || state.expression === 'resting';
  const isHappyEyes = state.expression === 'happy' || state.expression === 'excited';

  rig.leftEyelid.visible = isClosedEyes;
  rig.rightEyelid.visible = isClosedEyes;
  rig.leftHappyArc.visible = !isClosedEyes && isHappyEyes;
  rig.rightHappyArc.visible = !isClosedEyes && isHappyEyes;
  rig.leftEyePivot.visible = !isClosedEyes && !isHappyEyes;
  rig.rightEyePivot.visible = !isClosedEyes && !isHappyEyes;

  // Lip & expression articulation
  const speakWave =
    state.expression === 'speaking' && !state.reducedMotion
      ? 0.5 + 0.5 * Math.sin(rig.elapsed * 13.5)
      : 0;
  if (state.expression === 'happy' || state.expression === 'excited') {
    rig.lowerLip.position.y = -0.008;
    rig.teethSmile.visible = true;
    rig.mouthCavity.visible = true;
    rig.mouthCavity.scale.set(1.2, 0.42, 0.35);
  } else if (state.expression === 'speaking') {
    rig.lowerLip.position.y = -0.004 - speakWave * 0.011;
    rig.teethSmile.visible = speakWave > 0.2;
    rig.mouthCavity.visible = speakWave > 0.25;
    rig.mouthCavity.scale.set(1.0, 0.25 + speakWave * 0.45, 0.35);
  } else if (state.expression === 'surprised') {
    rig.lowerLip.position.y = -0.014;
    rig.teethSmile.visible = false;
    rig.mouthCavity.visible = true;
    rig.mouthCavity.scale.set(0.75, 0.72, 0.35);
  } else {
    rig.lowerLip.position.y = -0.004;
    rig.teethSmile.visible = true;
    rig.mouthCavity.visible = false;
  }

  // Eyebrow subtlety
  const browLift =
    state.expression === 'curious' || state.expression === 'surprised'
      ? 0.016
      : state.expression === 'thinking'
      ? 0.008
      : 0;
  rig.leftBrow.position.y = 0.304 + browLift;
  rig.rightBrow.position.y = 0.304 + (state.expression === 'thinking' ? -0.004 : browLift);

  // Smooth 3D facing turn (natural gentle 3/4 charisma vs flat 2D flip)
  const targetFacingYaw = state.facing === 'left' ? -0.28 : 0.14;
  rig.smoothedFacingYaw = THREE.MathUtils.damp(
    rig.smoothedFacingYaw,
    targetFacingYaw,
    7.5,
    dt
  );

  // Eye & Head cursor / gaze tracking
  const eyeFactor = state.reducedMotion ? 0 : 1;
  rig.smoothedEyeX = THREE.MathUtils.damp(rig.smoothedEyeX, state.gazeX * 0.26 * eyeFactor, 12, dt);
  rig.smoothedEyeY = THREE.MathUtils.damp(rig.smoothedEyeY, state.gazeY * 0.20 * eyeFactor, 12, dt);
  rig.leftEyePivot.rotation.y = rig.smoothedEyeX;
  rig.leftEyePivot.rotation.x = rig.smoothedEyeY;
  rig.rightEyePivot.rotation.y = rig.smoothedEyeX;
  rig.rightEyePivot.rotation.x = rig.smoothedEyeY;

  const targetHeadYaw = state.headYawOffset + state.gazeX * 0.22 * eyeFactor;
  const targetHeadPitch =
    state.headPitchOffset +
    state.gazeY * 0.14 * eyeFactor +
    (state.expression === 'lookingAtProduct' ? 0.18 : 0) +
    (state.expression === 'resting' ? 0.08 : 0);
  const targetHeadRoll =
    state.headRollOffset +
    (state.expression === 'curious' ? 0.1 : 0) +
    (state.expression === 'thinking' ? -0.09 : 0);

  rig.smoothedHeadYaw = THREE.MathUtils.damp(rig.smoothedHeadYaw, targetHeadYaw, 8.5, dt);
  rig.smoothedHeadPitch = THREE.MathUtils.damp(rig.smoothedHeadPitch, targetHeadPitch, 8.5, dt);
  rig.smoothedHeadRoll = THREE.MathUtils.damp(rig.smoothedHeadRoll, targetHeadRoll, 8.5, dt);

  rig.headPivot.rotation.set(
    rig.smoothedHeadPitch,
    rig.smoothedHeadYaw,
    rig.smoothedHeadRoll
  );

  // Gentle breathing & ambient poise
  const breathe =
    state.reducedMotion || state.posture === 'jumping'
      ? 0
      : Math.sin(rig.elapsed * 2.15) * 0.014;
  rig.torsoGroup.position.y = 0.92 + breathe * 0.55;
  rig.torsoGroup.rotation.x = state.torsoPitchOffset + breathe * 0.45;
  rig.torsoGroup.rotation.y = state.torsoSwayX;

  // Posture kinematics (standing vs sitting on product cards vs jumping)
  const targetSit = state.posture === 'sitting' ? 1 : 0;
  rig.smoothedSitBlend = THREE.MathUtils.damp(rig.smoothedSitBlend, targetSit, 9.5, dt);
  const sit = rig.smoothedSitBlend;

  const isSittingGown = sit > 0.35;
  rig.parts.eveningSkirtStanding.visible = !isSittingGown;
  rig.parts.eveningSkirtSitting.visible = isSittingGown;

  if (state.posture === 'jumping') {
    const tuck = state.jumpPhase === 'jumping' ? 0.55 : 0.26;
    rig.leftHipPivot.rotation.x = -tuck;
    rig.leftKneePivot.rotation.x = tuck * 1.45;
    rig.rightHipPivot.rotation.x = -tuck * 0.85;
    rig.rightKneePivot.rotation.x = tuck * 1.3;
    rig.bodyPivot.position.y = 0;
  } else {
    const legSwing =
      sit > 0.25 && !state.reducedMotion ? Math.sin(rig.elapsed * 2.55) * 0.16 * sit : 0;
    rig.leftHipPivot.rotation.x = -1.24 * sit;
    rig.rightHipPivot.rotation.x = -1.24 * sit;
    rig.leftKneePivot.rotation.x = 1.28 * sit + legSwing;
    rig.rightKneePivot.rotation.x = 1.28 * sit - legSwing;
    // Lower pelvis cleanly when sitting so gown hem sits right at bottom baseline y = 0.06
    rig.bodyPivot.position.y = -0.34 * sit;
  }

  // Left arm natural couture drape
  const idleArmFloat = state.reducedMotion ? 0 : Math.sin(rig.elapsed * 1.9) * 0.035;
  rig.leftShoulderPivot.rotation.set(0.06, 0.08, -0.22 - idleArmFloat);
  rig.leftForearmPivot.rotation.set(-0.24, 0, -0.08);

  // Right arm (Reference welcoming open-palm pose by default + wave / guiding / thinking)
  let targetRPitch = -0.18;
  let targetRRoll = 0.72;
  let targetRForearm = -0.84;

  if (state.expression === 'waving' || state.expression === 'excited' || state.spiralActive) {
    const wave = state.reducedMotion ? 0 : Math.sin(rig.elapsed * 7.2) * 0.22;
    targetRPitch = -0.32;
    targetRRoll = 0.84 + wave;
    targetRForearm = -1.05 + wave * 0.45;
  } else if (state.expression === 'guiding') {
    const rad = THREE.MathUtils.degToRad(
      Math.max(-48, Math.min(48, state.pointAngleDeg))
    );
    targetRPitch = -0.22 + rad * 0.45;
    targetRRoll = 0.92;
    targetRForearm = -0.32;
  } else if (state.expression === 'thinking') {
    targetRPitch = -0.82;
    targetRRoll = 0.18;
    targetRForearm = -1.65;
  } else {
    // Graceful welcoming hand from user's reference image
    targetRPitch = -0.18 + idleArmFloat * 0.5;
    targetRRoll = 0.72 + idleArmFloat;
    targetRForearm = -0.84;
  }

  rig.smoothedRightArmPitch = THREE.MathUtils.damp(
    rig.smoothedRightArmPitch,
    targetRPitch,
    9,
    dt
  );
  rig.smoothedRightArmRoll = THREE.MathUtils.damp(
    rig.smoothedRightArmRoll,
    targetRRoll,
    9,
    dt
  );
  rig.smoothedRightForearmPitch = THREE.MathUtils.damp(
    rig.smoothedRightForearmPitch,
    targetRForearm,
    9,
    dt
  );

  rig.rightShoulderPivot.rotation.set(
    rig.smoothedRightArmPitch,
    -0.12,
    rig.smoothedRightArmRoll
  );
  rig.rightForearmPivot.rotation.set(rig.smoothedRightForearmPitch, 0, 0.26);

  // Spiral activation 3D rotation & orbital aura (distortion-free)
  if (state.spiralActive) {
    rig.spiralPivot.rotation.set(0, rig.smoothedFacingYaw + state.spiralYawRad, state.spiralBankZRad);
    rig.spiralPivot.position.y = state.spiralElevationY;
  } else {
    rig.spiralPivot.rotation.set(0, rig.smoothedFacingYaw, state.jumpTiltRad);
    rig.spiralPivot.position.y = 0;
  }

  // Mild squash/stretch ONLY on non-spiral autonomous card jumps
  if (state.spiralActive) {
    rig.bodyPivot.scale.set(1, 1, 1);
  } else {
    rig.bodyPivot.scale.set(state.jumpStretchXZ, state.jumpStretchY, state.jumpStretchXZ);
  }

  // Contact shadow response
  const shadowScale =
    state.spiralActive
      ? Math.max(0.45, 1 - state.spiralElevationY * 1.8)
      : state.posture === 'jumping'
      ? 0.62
      : state.posture === 'sitting'
      ? 0.88
      : 1;
  rig.shadowMesh.scale.setScalar(shadowScale);
  rig.materials.shadow.opacity =
    state.spiralActive
      ? 0.25 * shadowScale
      : state.posture === 'jumping'
      ? 0.18
      : 0.46;

  // Orbital spiral ribbon & sparkle motes
  if (state.spiralAuraOpacity > 0.01) {
    rig.spiralAuraGroup.visible = true;
    rig.materials.auraRibbon.opacity = state.spiralAuraOpacity * 0.72;
    rig.materials.auraMote.opacity = state.spiralAuraOpacity * 0.95;
    rig.spiralRibbon.rotation.y = state.spiralSwirlProgress * Math.PI * 3.0;
    rig.spiralRibbon.scale.setScalar(0.86 + state.spiralAuraOpacity * 0.22);

    const moteCount = rig.spiralMotes.count;
    for (let i = 0; i < moteCount; i++) {
      const ratio = i / moteCount;
      const angle = ratio * Math.PI * 2 + state.spiralSwirlProgress * Math.PI * 4.2;
      const radius = 0.44 + Math.sin(ratio * Math.PI) * 0.26;
      const y = 0.18 + ((ratio + state.spiralSwirlProgress * 0.65) % 1) * 1.75;
      _moteDummy.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      _moteDummy.rotation.set(angle * 0.7, angle, 0);
      const s = (0.65 + 0.55 * Math.sin(angle * 2)) * state.spiralAuraOpacity;
      _moteDummy.scale.setScalar(Math.max(0.05, s));
      _moteDummy.updateMatrix();
      rig.spiralMotes.setMatrixAt(i, _moteDummy.matrix);
    }
    rig.spiralMotes.instanceMatrix.needsUpdate = true;
  } else if (rig.spiralAuraGroup.visible) {
    rig.spiralAuraGroup.visible = false;
  }
}

export function disposeMasa3DRig(rig: Masa3DRig): void {
  rig.geometriesToDispose.forEach((g) => g.dispose());
  rig.geometriesToDispose.length = 0;

  rig.texturesToDispose.forEach((t) => t.dispose());
  rig.texturesToDispose.length = 0;

  Object.values(rig.materials).forEach((m) => {
    (m as THREE.Material).dispose();
  });
}
