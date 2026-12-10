import * as THREE from 'three';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: Number.isNaN(num) ? 245 : (num >> 16) & 255,
    g: Number.isNaN(num) ? 208 : (num >> 8) & 255,
    b: Number.isNaN(num) ? 181 : num & 255,
  };
}

function rgbCss(r: number, g: number, b: number, a = 1): string {
  return `rgba(${Math.round(Math.min(255, Math.max(0, r)))}, ${Math.round(
    Math.min(255, Math.max(0, g))
  )}, ${Math.round(Math.min(255, Math.max(0, b)))}, ${a})`;
}

/**
 * Creates a soft skin face albedo texture with natural cheek blush and subtle contour warmth.
 */
export function createFaceSkinTexture(
  skinHex: string,
  maxAnisotropy = 4
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { r, g, b } = hexToRgb(skinHex);
  // Subtle warm-peach infusion so ivory skin reads soft & porcelain-warm under ACES Filmic lighting
  const wr = Math.min(255, r * 0.96 + 10);
  const wg = Math.min(255, g * 0.90 + 10);
  const wb = Math.min(255, b * 0.85 + 8);
  ctx.fillStyle = rgbCss(wr, wg, wb, 1);
  ctx.fillRect(0, 0, 256, 256);

  // Forehead & orbital warmth
  const crownGrad = ctx.createRadialGradient(128, 86, 18, 128, 128, 128);
  crownGrad.addColorStop(0, rgbCss(wr + 10, wg + 6, wb + 4, 0.24));
  crownGrad.addColorStop(1, rgbCss(wr - 16, wg - 20, wb - 18, 0.26));
  ctx.fillStyle = crownGrad;
  ctx.fillRect(0, 0, 256, 256);

  // Warm rosy-peach cheek blush + gentle nose tip tint (u=0.5 centered at +Z front)
  const drawBlush = (cx: number, cy: number, rx: number, ry: number, alpha = 0.52) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    grad.addColorStop(0, `rgba(232, 118, 134, ${alpha})`);
    grad.addColorStop(0.62, `rgba(236, 146, 158, ${alpha * 0.44})`);
    grad.addColorStop(1, 'rgba(236, 146, 158, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawBlush(101, 141, 24, 15, 0.56);
  drawBlush(155, 141, 24, 15, 0.56);
  drawBlush(128, 136, 11, 8, 0.28);

  // Subtle chin warmth
  const chinGrad = ctx.createRadialGradient(128, 174, 2, 128, 174, 24);
  chinGrad.addColorStop(0, 'rgba(224, 122, 134, 0.26)');
  chinGrad.addColorStop(1, 'rgba(224, 122, 134, 0)');
  ctx.fillStyle = chinGrad;
  ctx.fillRect(96, 148, 64, 52);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a stylized couture iris & pupil CanvasTexture matching the expressive reference eyes.
 */
export function createIrisTexture(
  eyeHex: string,
  maxAnisotropy = 4
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const { r, g, b } = hexToRgb(eyeHex);

  // Clean warm-ivory sclera surround
  ctx.fillStyle = '#FDFBF7';
  ctx.fillRect(0, 0, 256, 256);

  // Soft upper sclera shadow for natural orbital depth
  const scleraShadow = ctx.createLinearGradient(0, 0, 0, 256);
  scleraShadow.addColorStop(0, 'rgba(182, 160, 168, 0.42)');
  scleraShadow.addColorStop(0.28, 'rgba(253, 251, 247, 0)');
  scleraShadow.addColorStop(1, 'rgba(220, 206, 210, 0.16)');
  ctx.fillStyle = scleraShadow;
  ctx.fillRect(0, 0, 256, 256);

  // Sphere UV with +Z centered at u=0.5, v=0.5 maps iris cleanly around (128, 128)
  const cx = 128;
  const cy = 128;
  const irisR = 86;

  // Rich warm-amber iris gradient with crisp limbal ring
  const irisGrad = ctx.createRadialGradient(cx, cy, 24, cx, cy, irisR);
  irisGrad.addColorStop(0, rgbCss(r + 56, g + 38, b + 20, 1));
  irisGrad.addColorStop(0.52, rgbCss(r + 10, g + 4, b, 1));
  irisGrad.addColorStop(0.84, rgbCss(r * 0.54, g * 0.5, b * 0.48, 1));
  irisGrad.addColorStop(1, rgbCss(r * 0.22, g * 0.2, b * 0.2, 1));

  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fillStyle = irisGrad;
  ctx.fill();

  // Radial iris fibers for rich editorial depth
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2;
    const inner = 34 + (i % 3) * 4;
    const outer = irisR - 7 - (i % 2) * 6;
    ctx.strokeStyle =
      i % 2 === 0
        ? rgbCss(r + 64, g + 44, b + 24, 0.34)
        : rgbCss(r * 0.38, g * 0.36, b * 0.34, 0.26);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();

  // Deep obsidian pupil
  ctx.beginPath();
  ctx.arc(cx, cy, 37, 0, Math.PI * 2);
  ctx.fillStyle = '#120C0E';
  ctx.fill();

  // Crisp studio catchlights baked cleanly for software & hardware WebGL clarity
  ctx.beginPath();
  ctx.arc(cx - 24, cy - 23, 14.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx + 22, cy + 20, 7.0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a lustrous silk/satin weave & vertical couture fold bump map + subtle albedo variation.
 */
export function createSilkFabricMaps(
  outfitHex: string,
  maxAnisotropy = 4
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null {
  if (typeof document === 'undefined') return null;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  if (!cCtx || !bCtx) return null;

  const { r, g, b } = hexToRgb(outfitHex);

  // Rich couture satin tonal gradient (warmer rose-mauve saturation, avoids chalky lavender wash)
  const sr = r * 0.90;
  const sg = g * 0.78;
  const sb = b * 0.80;
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, 256);
  baseGrad.addColorStop(0, rgbCss(sr * 0.96 + 10, sg * 0.94 + 4, sb * 0.94 + 4, 1));
  baseGrad.addColorStop(0.45, rgbCss(sr * 0.88, sg * 0.84, sb * 0.86, 1));
  baseGrad.addColorStop(1, rgbCss(sr * 0.64, sg * 0.58, sb * 0.62, 1));
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, 256, 256);

  // Soft vertical drapery highlights & deep satin fold contrast
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * 256 + 10;
    const foldGrad = cCtx.createLinearGradient(x - 12, 0, x + 12, 0);
    foldGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    foldGrad.addColorStop(0.5, i % 2 === 0 ? 'rgba(255, 232, 238, 0.24)' : 'rgba(64, 18, 32, 0.22)');
    foldGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    cCtx.fillStyle = foldGrad;
    cCtx.fillRect(x - 12, 0, 24, 256);
  }

  // Fine silk weave bump texture (linear)
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  bCtx.strokeStyle = 'rgba(176, 176, 176, 0.24)';
  bCtx.lineWidth = 1;
  for (let y = 0; y < 256; y += 4) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(256, y);
    bCtx.stroke();
  }
  bCtx.strokeStyle = 'rgba(104, 104, 104, 0.2)';
  for (let x = 0; x < 256; x += 6) {
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, 256);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Creates a silky longitudinal hair strand albedo & bump map.
 */
export function createHairStrandMaps(
  hairHex: string,
  maxAnisotropy = 4
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null {
  if (typeof document === 'undefined') return null;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bCtx = bumpCanvas.getContext('2d');

  if (!cCtx || !bCtx) return null;

  const { r, g, b } = hexToRgb(hairHex);
  cCtx.fillStyle = rgbCss(r, g, b, 1);
  cCtx.fillRect(0, 0, 256, 256);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // Silky longitudinal hair strands
  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * 256;
    const isHighlight = i % 3 === 0;
    cCtx.strokeStyle = isHighlight
      ? rgbCss(r + 28, g + 22, b + 20, 0.28)
      : rgbCss(r * 0.72, g * 0.72, b * 0.72, 0.28);
    cCtx.lineWidth = 2.2;
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.bezierCurveTo(x + 4, 85, x - 4, 170, x + 2, 256);
    cCtx.stroke();

    bCtx.strokeStyle = isHighlight ? 'rgba(182,182,182,0.34)' : 'rgba(92,92,92,0.34)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, 256);
    bCtx.stroke();
  }

  // Soft crown sheen band
  const crownSheen = cCtx.createLinearGradient(0, 0, 0, 256);
  crownSheen.addColorStop(0.15, 'rgba(255, 240, 232, 0.14)');
  crownSheen.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
  crownSheen.addColorStop(0.95, 'rgba(12, 6, 8, 0.18)');
  cCtx.fillStyle = crownSheen;
  cCtx.fillRect(0, 0, 256, 256);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = maxAnisotropy;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Soft elliptical ground contact shadow texture.
 */
export function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(30, 18, 22, 0.55)');
  grad.addColorStop(0.55, 'rgba(30, 18, 22, 0.22)');
  grad.addColorStop(1, 'rgba(30, 18, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
