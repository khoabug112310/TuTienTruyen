import { ZoneId } from '../types/game';

export type SpriteKey =
  | 'hero_disciple'
  | 'hero_disciple_walk1'
  | 'hero_disciple_walk2'
  | 'hero_disciple_sit'
  | 'hero_disciple_run'
  | 'hero_disciple_attack'
  | 'hero_merchant'
  | 'hero_founder'
  | 'npc_female'
  | 'npc_elder'
  | 'enemy_bandit'
  | 'enemy_beast'
  | 'enemy_demon'
  | 'enemy_golem'
  | 'prop_pavilion'
  | 'prop_house'
  | 'prop_pine_tree';

export type GroundKey =
  | 'bg_thanh_son'
  | 'bg_lang_tieu'
  | 'bg_bat_da'
  | 'bg_hac_phong'
  | 'bg_bi_canh'
  | 'bg_thuong_van'
  | 'bg_bang_phong'
  | 'bg_co_chien';

export const SPRITE_PATHS: Record<SpriteKey, string> = {
  hero_disciple: './assets/hero_disciple.jpg',
  hero_disciple_walk1: './assets/hero_disciple_walk1.jpg',
  hero_disciple_walk2: './assets/hero_disciple_walk2.jpg',
  hero_disciple_sit: './assets/hero_disciple_sit.jpg',
  hero_disciple_run: './assets/hero_disciple_run.jpg',
  hero_disciple_attack: './assets/hero_disciple_attack.jpg',
  hero_merchant: './assets/hero_merchant.jpg',
  hero_founder: './assets/hero_founder.jpg',
  npc_female: './assets/npc_female.jpg',
  npc_elder: './assets/npc_elder.jpg',
  enemy_bandit: './assets/enemy_bandit.jpg',
  enemy_beast: './assets/enemy_beast.jpg',
  enemy_demon: './assets/enemy_demon.jpg',
  enemy_golem: './assets/enemy_golem.jpg',
  prop_pavilion: './assets/prop_pavilion.jpg',
  prop_house: './assets/prop_house.jpg',
  prop_pine_tree: './assets/prop_pine_tree.jpg',
};

export const GROUND_PATHS: Record<GroundKey, string> = {
  bg_thanh_son: './assets/bg_thanh_son.jpg',
  bg_lang_tieu: './assets/bg_lang_tieu.jpg',
  bg_bat_da: './assets/bg_bat_da.jpg',
  bg_hac_phong: './assets/bg_hac_phong.jpg',
  bg_bi_canh: './assets/bg_bi_canh.jpg',
  bg_thuong_van: './assets/bg_thuong_van.jpg',
  bg_bang_phong: './assets/bg_bang_phong.jpg',
  bg_co_chien: './assets/bg_co_chien.jpg',
};

export function getGroundKeyForZone(zoneId: ZoneId): GroundKey {
  switch (zoneId) {
    case 'thanh_son_thon':
      return 'bg_thanh_son';
    case 'lang_tieu_cac':
      return 'bg_lang_tieu';
    case 'bat_da_thanh':
      return 'bg_bat_da';
    case 'hac_phong_coc':
      return 'bg_hac_phong';
    case 'bi_canh_hau_son':
      return 'bg_bi_canh';
    case 'thuong_van_ta_dia':
      return 'bg_thuong_van';
    case 'bang_phong_tuyet_vuc':
      return 'bg_bang_phong';
    case 'co_chien_truong':
      return 'bg_co_chien';
  }
}

export interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  portraitDataUrl: string;
  fullDataUrl: string;
}

export interface ChromaKeyResult {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  removedPixels: number;
}

function colorDistSq(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return dr * dr + dg * dg + db * db;
}

/**
 * Pure flood-fill chroma-keying from image borders + edge magenta de-spill.
 * Preserves interior colors (e.g. white robes, green jade) that aren't connected to the outer border.
 */
export function chromaKeyImageData(
  data: Uint8ClampedArray,
  width: number,
  height: number,
): ChromaKeyResult {
  const total = width * height;
  if (total === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, removedPixels: 0 };
  }

  // Sample 4 corners to determine background color
  const corners = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    ((height - 1) * width + (width - 1)) * 4,
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const idx of corners) {
    bgR += data[idx];
    bgG += data[idx + 1];
    bgB += data[idx + 2];
  }
  bgR = Math.round(bgR / 4);
  bgG = Math.round(bgG / 4);
  bgB = Math.round(bgB / 4);

  const isMagentaBg = bgR > 150 && bgB > 150 && bgG < 120;
  const thresholdSq = isMagentaBg ? 125 * 125 : 68 * 68;

  const isBgPixel = (pixelIdx: number): boolean => {
    const o = pixelIdx * 4;
    if (data[o + 3] < 20) return true;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    if (colorDistSq(r, g, b, bgR, bgG, bgB) <= thresholdSq) return true;
    if (isMagentaBg && r - g > 48 && b - g > 48 && r > 120 && b > 120) return true;
    return false;
  };

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryPush = (pIdx: number) => {
    if (visited[pIdx]) return;
    if (!isBgPixel(pIdx)) return;
    visited[pIdx] = 1;
    queue[tail++] = pIdx;
  };

  // Seed all 4 border edges
  for (let x = 0; x < width; x++) {
    tryPush(x);
    tryPush((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    tryPush(y * width);
    tryPush(y * width + (width - 1));
  }

  // Also seed enclosed neon-magenta pockets (e.g. gaps between arms/waist, foliage holes, railings)
  if (isMagentaBg) {
    for (let i = 0; i < total; i++) {
      if (visited[i]) continue;
      const o = i * 4;
      const r = data[o];
      const g = data[o + 1];
      const b = data[o + 2];
      if (r > 180 && b > 180 && g < 105 && r - g > 85 && b - g > 85) {
        visited[i] = 1;
        queue[tail++] = i;
      }
    }
  }

  let removedPixels = 0;
  while (head < tail) {
    const cur = queue[head++];
    data[cur * 4 + 3] = 0;
    removedPixels++;

    const cx = cur % width;
    const cy = (cur - cx) / width;

    if (cx > 0) tryPush(cur - 1);
    if (cx < width - 1) tryPush(cur + 1);
    if (cy > 0) tryPush(cur - width);
    if (cy < height - 1) tryPush(cur + width);
  }

  // De-spill border pixels adjacent to transparent background & compute tight crop bounds
  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const o = idx * 4;
      if (data[o + 3] === 0) continue;

      const nearTransparent =
        (x > 0 && visited[idx - 1]) ||
        (x < width - 1 && visited[idx + 1]) ||
        (y > 0 && visited[idx - width]) ||
        (y < height - 1 && visited[idx + width]);

      if (nearTransparent && isMagentaBg) {
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        if (r > g + 22 && b > g + 22) {
          // Suppress magenta cast on silhouette edges
          data[o] = Math.min(r, g + 16);
          data[o + 2] = Math.min(b, g + 16);
          if (colorDistSq(r, g, b, bgR, bgG, bgB) < 155 * 155) {
            data[o + 3] = Math.min(data[o + 3], 150);
          }
        }
      }

      if (data[o + 3] > 20) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX > maxX || minY > maxY) {
    return { minX: 0, minY: 0, maxX: width - 1, maxY: height - 1, removedPixels };
  }

  return { minX, minY, maxX, maxY, removedPixels };
}

const spriteCache = new Map<SpriteKey, ProcessedSprite>();
const groundCache = new Map<GroundKey, HTMLCanvasElement>();
let loadingPromise: Promise<void> | null = null;

function createSeamlessTileCanvas(img: HTMLImageElement, key: GroundKey): HTMLCanvasElement {
  const half = 256;
  const size = half * 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // 2x2 mirrored tile eliminates all border seams
  ctx.drawImage(img, 0, 0, half, half);

  ctx.save();
  ctx.translate(size, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0, half, half);
  ctx.restore();

  ctx.save();
  ctx.translate(0, size);
  ctx.scale(1, -1);
  ctx.drawImage(img, 0, 0, half, half);
  ctx.restore();

  ctx.save();
  ctx.translate(size, size);
  ctx.scale(-1, -1);
  ctx.drawImage(img, 0, 0, half, half);
  ctx.restore();

  // Subtle darkening veil so characters, HP bars, loot, and VFX stay crisp and high-contrast
  const veilAlpha = key === 'bg_hac_phong' || key === 'bg_bi_canh' ? 0.16 : 0.28;
  ctx.fillStyle = `rgba(8, 12, 18, ${veilAlpha})`;
  ctx.fillRect(0, 0, size, size);

  return c;
}

function processLoadedImage(img: HTMLImageElement): ProcessedSprite {
  const work = document.createElement('canvas');
  const maxDim = 512;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  work.width = w;
  work.height = h;
  const wCtx = work.getContext('2d')!;
  wCtx.drawImage(img, 0, 0, w, h);

  const imgData = wCtx.getImageData(0, 0, w, h);
  const bounds = chromaKeyImageData(imgData.data, w, h);
  wCtx.putImageData(imgData, 0, 0);

  const cropW = Math.max(1, bounds.maxX - bounds.minX + 1);
  const cropH = Math.max(1, bounds.maxY - bounds.minY + 1);
  const out = document.createElement('canvas');
  out.width = cropW;
  out.height = cropH;
  const oCtx = out.getContext('2d')!;
  oCtx.drawImage(work, bounds.minX, bounds.minY, cropW, cropH, 0, 0, cropW, cropH);

  // Create upper-body portrait thumbnail for dialogue boxes
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 96;
  pCanvas.height = 96;
  const pCtx = pCanvas.getContext('2d')!;
  const headCropH = Math.min(cropH, Math.round(cropW * 1.15));
  pCtx.drawImage(out, 0, 0, cropW, headCropH, 0, 0, 96, 96);

  return {
    canvas: out,
    width: cropW,
    height: cropH,
    portraitDataUrl: pCanvas.toDataURL('image/png'),
    fullDataUrl: out.toDataURL('image/png'),
  };
}

export function loadAllGameAssets(onLoaded?: () => void): Promise<void> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve();
  }
  if (loadingPromise) return loadingPromise;

  const spriteEntries = Object.entries(SPRITE_PATHS) as Array<[SpriteKey, string]>;
  const groundEntries = Object.entries(GROUND_PATHS) as Array<[GroundKey, string]>;

  const spriteTasks = spriteEntries.map(
    ([key, url]) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            spriteCache.set(key, processLoadedImage(img));
          } catch {
            // Keep graceful fallback if canvas security restricts getImageData
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      }),
  );

  const groundTasks = groundEntries.map(
    ([key, url]) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            groundCache.set(key, createSeamlessTileCanvas(img, key));
          } catch {
            // Fallback to solid zone color
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      }),
  );

  loadingPromise = Promise.all([...spriteTasks, ...groundTasks]).then(() => {
    onLoaded?.();
  });

  return loadingPromise;
}

export function getSprite(key: SpriteKey): ProcessedSprite | undefined {
  return spriteCache.get(key);
}

export function getGroundCanvas(key: GroundKey): HTMLCanvasElement | undefined {
  return groundCache.get(key);
}
