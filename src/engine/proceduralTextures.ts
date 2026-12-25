import * as THREE from 'three';
import type { TextureKind } from '../data/systems';

export interface PlanetTextureBundle {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  cloudMap?: THREE.CanvasTexture;
  emissiveMap?: THREE.CanvasTexture;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix: number, iy: number, periodX: number, seed: number): number {
  const x = ((ix % periodX) + periodX) % periodX;
  let n = x * 374761393 + iy * 668265263 + seed * 1442695041;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Periodically tileable 2D value noise along X so spheres have zero UV seam */
function tileNoise(u: number, v: number, freqX: number, freqY: number, seed: number): number {
  const x = u * freqX;
  const y = v * freqY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);

  const a = hash2(ix, iy, freqX, seed);
  const b = hash2(ix + 1, iy, freqX, seed);
  const c = hash2(ix, iy + 1, freqX, seed);
  const d = hash2(ix + 1, iy + 1, freqX, seed);

  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

function fbmTile(u: number, v: number, baseFX: number, baseFY: number, octaves: number, seed: number): number {
  let val = 0;
  let amp = 0.52;
  let fx = baseFX;
  let fy = baseFY;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    val += tileNoise(u, v, fx, fy, seed + i * 31) * amp;
    norm += amp;
    fx *= 2;
    fy *= 2;
    amp *= 0.5;
  }
  return val / norm;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(t: number): number {
  return t < 0 ? 0 : t > 1 ? 1 : t;
}

function mixRGB(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number,
): [number, number, number] {
  const k = clamp01(t);
  return [lerp(c1[0], c2[0], k), lerp(c1[1], c2[1], k), lerp(c1[2], c2[2], k)];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  maxAnisotropy: number,
  wrapX = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = wrapX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

const bundleCache = new Map<string, PlanetTextureBundle>();

export function getPlanetTextures(
  kind: TextureKind,
  seed: number,
  maxAnisotropy: number,
  hasClouds?: boolean,
  emissiveKind?: 'cities' | 'lava',
): PlanetTextureBundle {
  const key = `${kind}_${seed}_${hasClouds ? 1 : 0}_${emissiveKind ?? 'n'}`;
  const cached = bundleCache.get(key);
  if (cached) return cached;

  const w = 512;
  const h = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const colorCtx = colorCanvas.getContext('2d')!;
  const colorImg = colorCtx.createImageData(w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(w, h);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(w, h);

  let emissiveCanvas: HTMLCanvasElement | undefined;
  let emissiveCtx: CanvasRenderingContext2D | undefined;
  let emissiveImg: ImageData | undefined;
  if (emissiveKind) {
    emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = w;
    emissiveCanvas.height = h;
    emissiveCtx = emissiveCanvas.getContext('2d')!;
    emissiveImg = emissiveCtx.createImageData(w, h);
  }

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const lat = Math.abs(v - 0.5) * 2; // 0 equator, 1 poles
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const idx = (y * w + x) * 4;

      const n1 = fbmTile(u, v, 6, 4, 5, seed);
      const n2 = fbmTile(u + 0.13, v * 0.92, 12, 8, 4, seed + 17);
      const detail = tileNoise(u, v, 24, 16, seed + 73);

      let rgb: [number, number, number] = [140, 140, 140];
      let bump = 128;
      let rough = 210;
      let eR = 0;
      let eG = 0;
      let eB = 0;

      if (kind === 'earth') {
        const cont = n1 * 0.78 + n2 * 0.22 - lat * 0.08;
        const ice = smooth((lat - 0.8 + (n2 - 0.5) * 0.16) * 8);
        if (ice > 0.55) {
          rgb = mixRGB([212, 224, 234], [242, 246, 250], (ice - 0.55) * 2.2);
          bump = 165;
          rough = 155;
        } else if (cont < 0.51) {
          // Ocean gradient
          const depth = clamp01((0.51 - cont) / 0.22);
          rgb = mixRGB([34, 118, 174], [14, 48, 102], depth);
          bump = 80;
          rough = 68;
        } else {
          // Land biomes
          const elev = clamp01((cont - 0.51) / 0.34);
          const arid = clamp01(1 - Math.abs(lat - 0.28) * 3.4) * clamp01(n2 * 1.4 - 0.25);
          let land = mixRGB([46, 106, 62], [164, 144, 98], arid * 0.82);
          land = mixRGB(land, [118, 108, 96], smooth(elev * 1.4 - 0.25));
          land = mixRGB(land, [222, 226, 230], smooth(elev * 1.8 - 1.1));
          rgb = land;
          bump = 140 + Math.floor(elev * 110);
          rough = 215;

          if (emissiveKind === 'cities' && elev < 0.38 && lat < 0.72) {
            const coast = clamp01(1 - (cont - 0.51) * 9.5);
            const cluster = fbmTile(u, v, 18, 10, 3, seed + 211);
            if (cluster > 0.59 && detail > 0.58) {
              const s = clamp01((cluster - 0.59) * 5.0) * (0.35 + coast * 0.65);
              eR = Math.floor(255 * s);
              eG = Math.floor(196 * s);
              eB = Math.floor(110 * s);
            }
          }
        }
      } else if (kind === 'ocean_world') {
        const cont = n1 * 0.72 + n2 * 0.28;
        const ice = clamp01((lat - 0.76 + (n2 - 0.5) * 0.14) * 7.5);
        if (ice > 0.5) {
          rgb = mixRGB([176, 206, 224], [234, 242, 248], ice);
          bump = 160;
          rough = 140;
        } else if (cont < 0.59) {
          const depth = clamp01((0.59 - cont) / 0.28);
          rgb = mixRGB([44, 126, 170], [16, 48, 86], depth);
          bump = 85;
          rough = 64;
        } else {
          const elev = clamp01((cont - 0.59) / 0.28);
          rgb = mixRGB([62, 102, 86], [122, 124, 118], elev);
          bump = 145 + Math.floor(elev * 95);
          rough = 205;
        }
      } else if (kind === 'super_earth') {
        const band = Math.sin(v * Math.PI * 5 + n1 * 3.5) * 0.5 + 0.5;
        const mixT = clamp01(n1 * 0.68 + band * 0.22 + n2 * 0.1);
        rgb = mixRGB([48, 86, 116], [156, 168, 152], mixT);
        const ice = clamp01((lat - 0.74 + n2 * 0.12) * 5.0);
        rgb = mixRGB(rgb, [224, 232, 238], ice * 0.8);
        bump = Math.floor(110 + mixT * 80);
        rough = Math.floor(lerp(88, 195, mixT));
      } else if (kind === 'mars') {
        const dark = clamp01((0.46 - n1) * 3.1 + (0.5 - n2) * 0.6);
        rgb = mixRGB([188, 98, 62], [116, 56, 38], dark);
        rgb = mixRGB(rgb, [212, 138, 96], clamp01((n2 - 0.58) * 2.4));
        const polar = clamp01((lat - 0.86 + (n2 - 0.5) * 0.09) * 14);
        rgb = mixRGB(rgb, [236, 228, 220], polar);
        bump = Math.floor(90 + n1 * 120 + detail * 40);
        rough = 232;
      } else if (kind === 'mercury' || kind === 'rocky_cool') {
        const base =
          kind === 'mercury'
            ? mixRGB([96, 92, 88], [176, 170, 162], n1)
            : mixRGB([72, 92, 108], [148, 166, 180], n1);
        const crater = clamp01((0.36 - n2) * 4.5);
        rgb = mixRGB(base, [64, 60, 58], crater * 0.52);
        bump = Math.floor(130 + (n1 - 0.5) * 90 - crater * 75 + (detail - 0.5) * 36);
        rough = 238;
      } else if (kind === 'rocky_warm') {
        rgb = mixRGB([112, 68, 52], [202, 136, 92], n1 * 0.8 + n2 * 0.2);
        const ridge = Math.abs(n2 - 0.5) * 2;
        bump = Math.floor(100 + ridge * 110 + detail * 35);
        rough = 228;
        if (emissiveKind === 'lava' && n1 < 0.36) {
          const glow = clamp01((0.36 - n1) * 6.5);
          eR = Math.floor(255 * glow);
          eG = Math.floor(110 * glow * glow);
          eB = Math.floor(25 * glow * glow);
        }
      } else if (kind === 'lava') {
        const crack = Math.abs(n1 * 0.65 + n2 * 0.35 - 0.48);
        const magma = clamp01(1 - crack * 11.5);
        const basalt = mixRGB([42, 34, 34], [84, 52, 42], n2);
        const molten = mixRGB([230, 82, 24], [255, 224, 96], magma * magma);
        rgb = mixRGB(basalt, molten, magma);
        bump = Math.floor(lerp(185, 65, magma));
        rough = Math.floor(lerp(225, 85, magma));
        if (emissiveKind === 'lava') {
          eR = Math.floor(255 * magma);
          eG = Math.floor((140 + 95 * magma) * magma);
          eB = Math.floor(38 * magma * magma);
        }
      } else if (kind === 'ice_world') {
        rgb = mixRGB([132, 160, 186], [228, 238, 248], n1 * 0.72 + n2 * 0.28);
        const fissure = clamp01(1 - Math.abs(n2 - 0.5) * 14);
        rgb = mixRGB(rgb, [94, 128, 160], fissure * 0.55);
        bump = Math.floor(155 - fissure * 85 + detail * 28);
        rough = Math.floor(lerp(120, 185, n1));
      } else if (kind === 'venus') {
        const swirl = n1 * 0.55 + Math.sin(v * Math.PI * 6 + n2 * 4.2) * 0.25 + 0.2;
        rgb = mixRGB([188, 134, 72], [236, 206, 152], clamp01(swirl));
        bump = Math.floor(116 + swirl * 32);
        rough = 188;
      } else if (kind === 'jupiter' || kind === 'gas_warm') {
        const wave = (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.05;
        const yB = (v + wave) * (kind === 'jupiter' ? 14 : 10);
        const s1 = Math.sin(yB * Math.PI) * 0.5 + 0.5;
        const s2 = Math.cos(yB * Math.PI * 0.52 + n1 * 3.0) * 0.5 + 0.5;
        if (kind === 'jupiter') {
          rgb = mixRGB([154, 108, 76], [228, 206, 178], s1);
          rgb = mixRGB(rgb, [196, 132, 92], s2 * 0.42);
          rgb = mixRGB(rgb, [112, 96, 86], clamp01((lat - 0.72) * 3.2) * 0.6);
          // Great Red Spot
          const dx = (u - 0.62) / 0.072;
          const dy = (v - 0.63) / 0.048;
          const spotDist = dx * dx + dy * dy;
          if (spotDist < 1.25) {
            const spotT = clamp01(1 - spotDist / 1.25);
            const swirlSpot = Math.sin(Math.sqrt(spotDist) * 14 + n2 * 3) * 0.5 + 0.5;
            rgb = mixRGB(rgb, mixRGB([178, 76, 52], [224, 128, 92], swirlSpot), spotT * 0.85);
          }
        } else {
          rgb = mixRGB([148, 86, 48], [234, 176, 114], s1);
          rgb = mixRGB(rgb, [188, 120, 74], s2 * 0.45);
        }
        bump = Math.floor(124 + s1 * 14);
        rough = 178;
      } else if (kind === 'saturn') {
        const wave = (n1 - 0.5) * 0.06;
        const s1 = Math.sin((v + wave) * Math.PI * 12) * 0.5 + 0.5;
        const s2 = Math.cos((v + wave) * Math.PI * 5.2) * 0.5 + 0.5;
        rgb = mixRGB([188, 162, 118], [234, 218, 178], s1 * 0.7 + s2 * 0.3);
        rgb = mixRGB(rgb, [154, 138, 110], clamp01((lat - 0.76) * 3.8) * 0.55);
        bump = Math.floor(126 + s1 * 10);
        rough = 180;
      } else if (kind === 'uranus') {
        const s1 = Math.sin((v + n1 * 0.03) * Math.PI * 4) * 0.5 + 0.5;
        rgb = mixRGB([112, 186, 200], [166, 224, 232], s1 * 0.75 + n2 * 0.15);
        bump = 128;
        rough = 165;
      } else {
        // neptune / gas_deep
        const wave = (n1 - 0.5) * 0.08;
        const s1 = Math.sin((v + wave) * Math.PI * 9) * 0.5 + 0.5;
        rgb =
          kind === 'neptune'
            ? mixRGB([36, 72, 176], [88, 146, 232], s1 * 0.7 + n2 * 0.25)
            : mixRGB([76, 94, 122], [156, 174, 198], s1 * 0.72 + n2 * 0.28);
        // Subtle dark oval storm
        if (kind === 'neptune') {
          const dx = (u - 0.34) / 0.06;
          const dy = (v - 0.58) / 0.038;
          const sd = dx * dx + dy * dy;
          if (sd < 1.1) {
            rgb = mixRGB(rgb, [20, 40, 120], clamp01(1 - sd / 1.1) * 0.7);
          }
        }
        bump = Math.floor(124 + s1 * 10);
        rough = 168;
      }

      colorImg.data[idx] = rgb[0];
      colorImg.data[idx + 1] = rgb[1];
      colorImg.data[idx + 2] = rgb[2];
      colorImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bump;
      bumpImg.data[idx + 1] = bump;
      bumpImg.data[idx + 2] = bump;
      bumpImg.data[idx + 3] = 255;

      roughImg.data[idx] = rough;
      roughImg.data[idx + 1] = rough;
      roughImg.data[idx + 2] = rough;
      roughImg.data[idx + 3] = 255;

      if (emissiveImg) {
        emissiveImg.data[idx] = eR;
        emissiveImg.data[idx + 1] = eG;
        emissiveImg.data[idx + 2] = eB;
        emissiveImg.data[idx + 3] = 255;
      }
    }
  }

  colorCtx.putImageData(colorImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const bundle: PlanetTextureBundle = {
    colorMap: configureTexture(colorCanvas, true, maxAnisotropy),
    bumpMap: configureTexture(bumpCanvas, false, maxAnisotropy),
    roughnessMap: configureTexture(roughCanvas, false, maxAnisotropy),
  };

  if (emissiveCanvas && emissiveCtx && emissiveImg) {
    emissiveCtx.putImageData(emissiveImg, 0, 0);
    bundle.emissiveMap = configureTexture(emissiveCanvas, true, maxAnisotropy);
  }

  if (hasClouds) {
    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = w;
    cloudCanvas.height = h;
    const cCtx = cloudCanvas.getContext('2d')!;
    const cImg = cCtx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = y / (h - 1);
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;
        const warp = fbmTile(u, v, 5, 3, 3, seed + 409) * 0.14;
        const c = fbmTile(u + warp, v, 8, 5, 4, seed + 521);
        const alpha = clamp01((c - 0.46) * 3.1) * 235;
        cImg.data[idx] = 245;
        cImg.data[idx + 1] = 248;
        cImg.data[idx + 2] = 252;
        cImg.data[idx + 3] = Math.floor(alpha);
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    bundle.cloudMap = configureTexture(cloudCanvas, true, maxAnisotropy);
  }

  bundleCache.set(key, bundle);
  return bundle;
}

const ringCache = new Map<string, THREE.CanvasTexture>();

export function getRingTexture(
  palette: 'saturn' | 'uranus' | 'dust',
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const cached = ringCache.get(palette);
  if (cached) return cached;

  const w = 512;
  const h = 8;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rng = mulberry32(palette === 'saturn' ? 1977 : palette === 'uranus' ? 1986 : 2024);

  for (let x = 0; x < w; x++) {
    const t = x / (w - 1); // 0 = inner, 1 = outer
    let alpha = 0;
    let r = 215;
    let g = 198;
    let b = 162;

    if (palette === 'saturn') {
      const fine = Math.sin(t * 210) * 0.12 + Math.sin(t * 82) * 0.14 + (rng() - 0.5) * 0.08;
      if (t < 0.08) {
        alpha = t / 0.08 * 0.25;
        r = 148; g = 136; b = 114;
      } else if (t < 0.26) {
        alpha = 0.28 + t * 0.8 + fine * 0.4;
        r = 178; g = 158; b = 128;
      } else if (t < 0.58) {
        alpha = 0.82 + fine * 0.35;
        r = 224 + fine * 45;
        g = 205 + fine * 40;
        b = 168 + fine * 35;
      } else if (t < 0.65) {
        // Cassini Division
        alpha = 0.06;
        r = 90; g = 84; b = 78;
      } else if (t < 0.88) {
        alpha = 0.68 + fine * 0.3;
        r = 200 + fine * 35;
        g = 186 + fine * 30;
        b = 156 + fine * 28;
      } else if (t < 0.905) {
        // Encke gap
        alpha = 0.08;
      } else if (t < 0.97) {
        alpha = 0.36 * (1 - (t - 0.905) / 0.065) + 0.1;
        r = 188; g = 176; b = 152;
      } else {
        alpha = 0;
      }
    } else if (palette === 'uranus') {
      const ringBand = Math.sin(t * 140) * 0.35 + Math.sin(t * 48) * 0.35;
      const envelope = Math.sin(t * Math.PI);
      alpha = clamp01(envelope * (0.28 + ringBand * 0.28));
      r = 162; g = 202; b = 216;
    } else {
      const band = Math.sin(t * 95) * 0.25 + (rng() - 0.5) * 0.18;
      alpha = clamp01(Math.sin(t * Math.PI) * (0.35 + band * 0.35));
      r = 186; g = 154; b = 122;
    }

    ctx.fillStyle = `rgba(${Math.round(clamp01(r / 255) * 255)}, ${Math.round(
      clamp01(g / 255) * 255,
    )}, ${Math.round(clamp01(b / 255) * 255)}, ${clamp01(alpha).toFixed(3)})`;
    ctx.fillRect(x, 0, 1, h);
  }

  const tex = configureTexture(canvas, true, maxAnisotropy, false);
  ringCache.set(palette, tex);
  return tex;
}

let dialTextureCache: THREE.CanvasTexture | null = null;

/** Engraved brushed-brass azimuth degree ring texture for the mechanical orrery frame */
export function getOrreryDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  if (dialTextureCache) return dialTextureCache;

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Subtle dark anodized backing band
  ctx.beginPath();
  ctx.arc(cx, cy, 488, 0, Math.PI * 2);
  ctx.arc(cx, cy, 412, 0, Math.PI * 2, true);
  ctx.fillStyle = 'rgba(18, 22, 32, 0.96)';
  ctx.fill();

  // Brushed brass trim rings
  const ringRadii = [486, 476, 424, 414];
  ringRadii.forEach((rad, i) => {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.strokeStyle = i === 0 || i === 3 ? 'rgba(218, 178, 108, 0.9)' : 'rgba(178, 144, 86, 0.45)';
    ctx.lineWidth = i === 0 || i === 3 ? 2.5 : 1.2;
    ctx.stroke();
  });

  // Engraved degree ticks & cardinal numerals
  ctx.save();
  ctx.translate(cx, cy);
  for (let deg = 0; deg < 360; deg++) {
    const a = (deg * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 10 === 0;
    const isFive = deg % 5 === 0;
    const outer = 474;
    const inner = isMajor ? 452 : isMid ? 460 : isFive ? 465 : 469;

    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
    ctx.strokeStyle = isMajor
      ? 'rgba(244, 211, 138, 0.95)'
      : isMid
        ? 'rgba(205, 170, 106, 0.65)'
        : 'rgba(168, 142, 92, 0.35)';
    ctx.lineWidth = isMajor ? 2.4 : isMid ? 1.5 : 0.85;
    ctx.stroke();

    if (isMajor) {
      ctx.save();
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgba(242, 212, 144, 0.92)';
      ctx.font = '600 17px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${deg}°`, 0, -438);
      ctx.restore();
    }
  }
  ctx.restore();

  const tex = configureTexture(canvas, true, maxAnisotropy, false);
  dialTextureCache = tex;
  return tex;
}

let contactShadowCache: THREE.CanvasTexture | null = null;

export function getContactShadowTexture(): THREE.CanvasTexture {
  if (contactShadowCache) return contactShadowCache;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  contactShadowCache = tex;
  return tex;
}
