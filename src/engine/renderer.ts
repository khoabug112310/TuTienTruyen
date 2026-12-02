import { getRealm } from '../data/realms';
import {
  GROUND_DECALS,
  RIVER_POINTS,
  SCENERY_PROPS,
  SceneryProp,
} from '../data/scenery';
import { WORLD_HEIGHT, WORLD_WIDTH, ZONES } from '../data/world';
import {
  ActiveTrialState,
  Afterimage,
  Building,
  CharacterState,
  ClickRipple,
  Enemy,
  FloatingText,
  GroundLoot,
  NPC,
  OriginType,
  PlayerPosture,
  PlayerStall,
  Projectile,
  ResourceNode,
  SelectedTarget,
  SkillVisualEffect,
  SlashEffect,
  VfxParticle,
} from '../types/game';
import {
  getGroundCanvas,
  getGroundKeyForZone,
  getSprite,
  GroundKey,
  SpriteKey,
} from './assetLoader';

export interface RenderState {
  player: CharacterState;
  resources: ResourceNode[];
  enemies: Enemy[];
  npcs: NPC[];
  buildings: Building[];
  stall: PlayerStall;
  projectiles: Projectile[];
  slashes: SlashEffect[];
  skillEffects: SkillVisualEffect[];
  afterimages: Afterimage[];
  clickRipples: ClickRipple[];
  particles: VfxParticle[];
  floatingTexts: FloatingText[];
  groundLoot: GroundLoot[];
  activeTrial: ActiveTrialState | null;
  selectedTarget: SelectedTarget | null;
  hoveredTarget: SelectedTarget | null;
  screenShake: number;
  trauma?: number;
  shakeEnabled?: boolean;
  cameraSnapRequested?: boolean;
  onCameraSnapped?: () => void;
  dt?: number;
  worldTimeSec: number;
}

export function getPlayerSpriteKey(
  origin: OriginType,
  posture: PlayerPosture = 'idle',
  walkFrame = 0,
): SpriteKey {
  switch (origin) {
    case 'merchant':
      return 'hero_merchant';
    case 'founder':
      return 'hero_founder';
    default:
      if (posture === 'sit') return 'hero_disciple_sit';
      if (posture === 'attack' || posture === 'cast') return 'hero_disciple_attack';
      if (posture === 'run' || posture === 'dash') {
        return walkFrame % 2 === 0 ? 'hero_disciple_run' : 'hero_disciple_walk2';
      }
      if (posture === 'walk') {
        const cycle: SpriteKey[] = [
          'hero_disciple_walk1',
          'hero_disciple',
          'hero_disciple_walk2',
          'hero_disciple',
        ];
        return cycle[Math.abs(walkFrame) % cycle.length];
      }
      return 'hero_disciple';
  }
}

export function getNpcSpriteKey(npc: NPC): SpriteKey {
  if (npc.id === 'to_nhan' || npc.id === 'lam_tieu_van') return 'npc_female';
  if (
    npc.id === 'lang_thai_hu' ||
    npc.id === 'mong_vo_nhai' ||
    npc.id === 'trieu_nhi_thon' ||
    npc.id === 'duoc_su_luu' ||
    npc.id === 'co_chien_tan_hon'
  ) {
    return 'npc_elder';
  }
  if (npc.id === 'thuong_nhan_chu') return 'hero_merchant';
  if (npc.id === 'huyet_chien_pho_bang') return 'enemy_demon';
  return 'hero_disciple';
}

export function getEnemySpriteKey(enemy: Enemy): SpriteKey {
  const name = enemy.name.toLowerCase();
  const tid = enemy.templateId.toLowerCase();
  if (
    tid.includes('thach_khoi') ||
    tid.includes('huyen_khoi') ||
    tid.includes('cu_vien') ||
    tid.includes('thach_ton') ||
    tid.includes('khoi_loi') ||
    name.includes('khôi') ||
    name.includes('thạch') ||
    name.includes('cự viên')
  ) {
    return 'enemy_golem';
  }
  if (
    tid.includes('ma') ||
    tid.includes('ta_tuong') ||
    tid.includes('truong_lao') ||
    tid.includes('doc_thi') ||
    tid.includes('huyet_tu') ||
    tid.includes('chien_ma') ||
    tid.includes('ho_phap') ||
    tid.includes('dao_ve') ||
    name.includes('ma ') ||
    name.includes('tà ') ||
    name.includes('độc thi') ||
    name.includes('chiến ma') ||
    name.includes('huyết sát') ||
    name.includes('ma vương')
  ) {
    return 'enemy_demon';
  }
  if (
    tid.includes('son_tac') ||
    tid.includes('de_tu') ||
    tid.includes('huyet_chien') ||
    tid.includes('hac_phong') ||
    tid.includes('dao_tac') ||
    tid.includes('am_tieu') ||
    tid.includes('bao_do') ||
    tid.includes('am_ve') ||
    tid.includes('tan_binh') ||
    name.includes('tặc') ||
    name.includes('đệ tử') ||
    name.includes('bang') ||
    name.includes('hộ pháp') ||
    name.includes('đường chủ') ||
    name.includes('độc sư') ||
    name.includes('đao thủ') ||
    name.includes('thiên kiêu') ||
    name.includes('ám vệ') ||
    name.includes('tướng quân')
  ) {
    return 'enemy_bandit';
  }
  return 'enemy_beast';
}

export class WorldRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private patternCache = new Map<GroundKey, CanvasPattern>();
  public camX = 0;
  public camY = 0;
  private lookAheadX = 0;
  private lookAheadY = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Không thể khởi tạo Canvas 2D context');
    this.ctx = ctx;
  }

  public resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left + this.camX,
      y: clientY - rect.top + this.camY,
    };
  }

  public render(state: RenderState): void {
    this.resize();
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const ctx = this.ctx;
    const dt = Math.min(0.05, Math.max(0.001, state.dt ?? 0.016));
    const maxCamX = Math.max(0, WORLD_WIDTH - w);
    const maxCamY = Math.max(0, WORLD_HEIGHT - h);

    if (state.cameraSnapRequested) {
      this.lookAheadX = 0;
      this.lookAheadY = 0;
      this.camX = Math.max(0, Math.min(maxCamX, state.player.x - w / 2));
      this.camY = Math.max(0, Math.min(maxCamY, state.player.y - h / 2));
      state.onCameraSnapped?.();
    } else {
      // Smooth normalized look-ahead + soft deadzone
      const lookMag = state.player.isMoving ? (state.player.isSprinting ? 58 : 34) : 10;
      const laLerp = 1 - Math.exp(-5.0 * dt);
      this.lookAheadX += (state.player.facingX * lookMag - this.lookAheadX) * laLerp;
      this.lookAheadY += (state.player.facingY * lookMag - this.lookAheadY) * laLerp;

      const camCenterX = this.camX + w / 2;
      const camCenterY = this.camY + h / 2;
      const focusX = state.player.x + this.lookAheadX;
      const focusY = state.player.y + this.lookAheadY;
      const deadX = 20;
      const deadY = 14;

      let goalCenterX = camCenterX;
      let goalCenterY = camCenterY;
      if (Math.abs(focusX - camCenterX) > deadX) {
        goalCenterX = focusX - Math.sign(focusX - camCenterX) * deadX;
      }
      if (Math.abs(focusY - camCenterY) > deadY) {
        goalCenterY = focusY - Math.sign(focusY - camCenterY) * deadY;
      }

      const targetCamX = Math.max(0, Math.min(maxCamX, goalCenterX - w / 2));
      const targetCamY = Math.max(0, Math.min(maxCamY, goalCenterY - h / 2));
      const camLerp = 1 - Math.exp(-8.5 * dt);
      this.camX += (targetCamX - this.camX) * camLerp;
      this.camY += (targetCamY - this.camY) * camLerp;
    }

    // Quadratic trauma screen shake with summed sines (no raw random jitter)
    const trauma = Math.max(0, Math.min(1, state.trauma ?? state.screenShake / 10));
    const shakeStrength = state.shakeEnabled === false ? 0 : trauma * trauma * 11;
    const tShake = state.worldTimeSec * 44;
    const shakeX = shakeStrength * (Math.sin(tShake * 1.7) * 0.6 + Math.cos(tShake * 2.3) * 0.4);
    const shakeY = shakeStrength * (Math.cos(tShake * 1.9) * 0.6 + Math.sin(tShake * 2.7) * 0.4);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(-this.camX + shakeX, -this.camY + shakeY);

    this.drawZones(ctx, w, h);
    this.drawRiver(ctx, state.worldTimeSec);
    this.drawLandmarksAndDecals(ctx, state.worldTimeSec);
    this.drawClickRipples(ctx, state.clickRipples);
    this.drawTargetIndicators(ctx, state);
    this.drawGroundLoot(ctx, state.groundLoot);
    this.drawAfterimages(ctx, state.afterimages);

    // Y-Sorted standing objects for natural 2.5D depth
    const drawables: Array<{ sortY: number; draw: () => void }> = [];

    for (const prop of SCENERY_PROPS) {
      if (
        prop.x < this.camX - 280 ||
        prop.x > this.camX + w + 280 ||
        prop.y < this.camY - 280 ||
        prop.y > this.camY + h + 280
      ) {
        continue;
      }
      drawables.push({
        sortY: prop.y,
        draw: () => this.drawSceneryProp(ctx, prop, state.worldTimeSec),
      });
    }

    for (const b of state.buildings) {
      drawables.push({
        sortY: b.y,
        draw: () => this.drawBuilding(ctx, b, state.worldTimeSec),
      });
    }

    if (state.stall.active) {
      drawables.push({
        sortY: state.stall.y,
        draw: () => this.drawPlayerStall(ctx, state.stall),
      });
    }

    for (const n of state.resources) {
      if (n.amount <= 0) continue;
      if (
        n.x < this.camX - 100 ||
        n.x > this.camX + w + 100 ||
        n.y < this.camY - 100 ||
        n.y > this.camY + h + 100
      ) {
        continue;
      }
      drawables.push({
        sortY: n.y,
        draw: () => this.drawResource(ctx, n),
      });
    }

    for (const npc of state.npcs) {
      if (
        npc.x < this.camX - 140 ||
        npc.x > this.camX + w + 140 ||
        npc.y < this.camY - 140 ||
        npc.y > this.camY + h + 140
      ) {
        continue;
      }
      drawables.push({
        sortY: npc.y,
        draw: () => this.drawNpc(ctx, npc, state.worldTimeSec),
      });
    }

    for (const enemy of state.enemies) {
      if (enemy.state === 'dead') continue;
      if (
        enemy.x < this.camX - 140 ||
        enemy.x > this.camX + w + 140 ||
        enemy.y < this.camY - 140 ||
        enemy.y > this.camY + h + 140
      ) {
        continue;
      }
      drawables.push({
        sortY: enemy.y,
        draw: () => this.drawEnemy(ctx, enemy, state.worldTimeSec),
      });
    }

    drawables.push({
      sortY: state.player.y,
      draw: () => this.drawPlayer(ctx, state.player, state.worldTimeSec),
    });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (const item of drawables) {
      item.draw();
    }

    this.drawEffects(
      ctx,
      state.projectiles,
      state.slashes,
      state.skillEffects,
      state.particles,
      state.floatingTexts,
    );
    this.drawAmbientZoneParticles(ctx, w, h, state.worldTimeSec, state.player.zoneId);

    ctx.restore();

    // Subtle day/night wash
    const cycle = Math.sin((state.worldTimeSec / 180) * Math.PI * 2);
    if (cycle < -0.18) {
      ctx.fillStyle = `rgba(8, 12, 26, ${Math.min(0.2, Math.abs(cycle) * 0.18)})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (state.activeTrial) {
      ctx.strokeStyle = 'rgba(220, 70, 70, 0.55)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, w - 6, h - 6);
    }
  }

  private getGroundPattern(ctx: CanvasRenderingContext2D, key: GroundKey): CanvasPattern | null {
    const cached = this.patternCache.get(key);
    if (cached) return cached;
    const canvas = getGroundCanvas(key);
    if (!canvas) return null;
    const pat = ctx.createPattern(canvas, 'repeat');
    if (pat) {
      this.patternCache.set(key, pat);
    }
    return pat;
  }

  private drawZones(ctx: CanvasRenderingContext2D, viewW: number, viewH: number): void {
    for (const z of ZONES) {
      if (
        z.bounds.x + z.bounds.w < this.camX ||
        z.bounds.x > this.camX + viewW ||
        z.bounds.y + z.bounds.h < this.camY ||
        z.bounds.y > this.camY + viewH
      ) {
        continue;
      }

      const groundKey = getGroundKeyForZone(z.id);
      const pattern = this.getGroundPattern(ctx, groundKey);
      ctx.fillStyle = pattern ?? z.groundColor;
      ctx.fillRect(z.bounds.x, z.bounds.y, z.bounds.w, z.bounds.h);

      // Ink-wash distant mountain silhouettes along the northern edge of each northern zone
      if (z.bounds.y === 0) {
        const mtGrad = ctx.createLinearGradient(0, 0, 0, 120);
        mtGrad.addColorStop(0, 'rgba(8, 13, 19, 0.85)');
        mtGrad.addColorStop(1, 'rgba(8, 13, 19, 0)');
        ctx.fillStyle = mtGrad;
        ctx.fillRect(z.bounds.x, 0, z.bounds.w, 120);

        ctx.fillStyle = 'rgba(10, 16, 22, 0.56)';
        ctx.beginPath();
        ctx.moveTo(z.bounds.x, 96);
        for (let mx = z.bounds.x; mx <= z.bounds.x + z.bounds.w; mx += 110) {
          const peak = 22 + ((mx * 17) % 52);
          ctx.lineTo(mx + 55, peak);
          ctx.lineTo(mx + 110, 96);
        }
        ctx.lineTo(z.bounds.x + z.bounds.w, 0);
        ctx.lineTo(z.bounds.x, 0);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(243, 232, 206, 0.34)';
      ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
      ctx.fillText(z.name, z.bounds.x + 24, z.bounds.y + 40);
    }

    // Soft gradient transitions along zone seams so boundaries look organic
    const drawVBlend = (bx: number, y1: number, y2: number) => {
      if (bx + 90 < this.camX || bx - 90 > this.camX + viewW) return;
      const g = ctx.createLinearGradient(bx - 65, 0, bx + 65, 0);
      g.addColorStop(0, 'rgba(14, 18, 22, 0)');
      g.addColorStop(0.5, 'rgba(14, 18, 22, 0.42)');
      g.addColorStop(1, 'rgba(14, 18, 22, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(bx - 65, y1, 130, y2 - y1);
    };
    drawVBlend(1200, 0, 1200);
    drawVBlend(2400, 0, 1200);
    drawVBlend(1800, 1200, WORLD_HEIGHT);

    if (1200 + 90 >= this.camY && 1200 - 90 <= this.camY + viewH) {
      const hg = ctx.createLinearGradient(0, 1200 - 65, 0, 1200 + 65);
      hg.addColorStop(0, 'rgba(14, 18, 22, 0)');
      hg.addColorStop(0.5, 'rgba(14, 18, 22, 0.44)');
      hg.addColorStop(1, 'rgba(14, 18, 22, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 1200 - 65, WORLD_WIDTH, 130);
    }
  }

  private drawRiver(ctx: CanvasRenderingContext2D, t: number): void {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const traceRiver = () => {
      ctx.beginPath();
      ctx.moveTo(RIVER_POINTS[0].x, RIVER_POINTS[0].y);
      for (let i = 1; i < RIVER_POINTS.length; i++) {
        ctx.lineTo(RIVER_POINTS[i].x, RIVER_POINTS[i].y);
      }
    };

    // Soft mossy earth riverbank
    ctx.strokeStyle = 'rgba(54, 72, 54, 0.85)';
    ctx.lineWidth = 86;
    traceRiver();
    ctx.stroke();

    // Shallow turquoise water
    ctx.strokeStyle = '#26617d';
    ctx.lineWidth = 66;
    traceRiver();
    ctx.stroke();

    // Deep azure channel
    ctx.strokeStyle = '#184259';
    ctx.lineWidth = 42;
    traceRiver();
    ctx.stroke();

    // Flowing water ripples
    ctx.strokeStyle = 'rgba(145, 232, 250, 0.34)';
    ctx.lineWidth = 14;
    ctx.setLineDash([26, 34]);
    ctx.lineDashOffset = -t * 28;
    traceRiver();
    ctx.stroke();
    ctx.setLineDash([]);

    // Decorative lotus pads & blossoms along Thanh Sơn / Lăng Tiêu river bend
    const lotuses = [
      { x: 1126, y: 290 },
      { x: 1142, y: 318 },
      { x: 1125, y: 840 },
      { x: 1148, y: 880 },
      { x: 1835, y: 1730 },
    ];
    for (const lt of lotuses) {
      ctx.fillStyle = '#3f8f5c';
      ctx.beginPath();
      ctx.arc(lt.x, lt.y, 10, 0.2, Math.PI * 1.9);
      ctx.lineTo(lt.x, lt.y);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f598b6';
      ctx.beginPath();
      ctx.arc(lt.x + 2, lt.y - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawLandmarksAndDecals(ctx: CanvasRenderingContext2D, t: number): void {
    // Bordered stone/earth main roads
    const traceRoads = () => {
      ctx.beginPath();
      ctx.moveTo(420, 580);
      ctx.lineTo(1780, 580);
      ctx.lineTo(2940, 580);
      ctx.moveTo(1780, 580);
      ctx.lineTo(1780, 1460);
      ctx.lineTo(950, 1680);
      ctx.moveTo(1780, 1460);
      ctx.lineTo(2550, 1660);
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(42, 34, 24, 0.45)';
    ctx.lineWidth = 48;
    traceRoads();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(184, 158, 120, 0.34)';
    ctx.lineWidth = 36;
    traceRoads();
    ctx.stroke();
    ctx.restore();

    // Lăng Tiêu Các Courtyard Plaza
    ctx.save();
    ctx.fillStyle = 'rgba(210, 185, 140, 0.1)';
    ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
    ctx.lineWidth = 2;
    ctx.fillRect(1540, 320, 480, 330);
    ctx.strokeRect(1540, 320, 480, 330);

    // Bất Dạ Thành Market Plaza
    ctx.fillStyle = 'rgba(243, 202, 109, 0.1)';
    ctx.fillRect(2700, 450, 480, 320);
    ctx.strokeRect(2700, 450, 480, 320);
    ctx.restore();

    for (const d of GROUND_DECALS) {
      ctx.save();
      ctx.translate(d.x, d.y);
      if (d.rotation) ctx.rotate(d.rotation);

      if (d.kind === 'bridge') {
        ctx.fillStyle = '#8b7b66';
        ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
        ctx.strokeStyle = '#d9c6a3';
        ctx.lineWidth = 3;
        ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
        for (let bx = -d.w / 2 + 18; bx < d.w / 2; bx += 22) {
          ctx.beginPath();
          ctx.moveTo(bx, -d.h / 2);
          ctx.lineTo(bx, d.h / 2);
          ctx.strokeStyle = 'rgba(0,0,0,0.22)';
          ctx.stroke();
        }
      } else if (d.kind === 'farmland') {
        ctx.fillStyle = '#3b2b1d';
        ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
        ctx.strokeStyle = '#5c432c';
        ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
        for (let row = -d.h / 2 + 16; row < d.h / 2; row += 20) {
          ctx.fillStyle = '#4f9e5a';
          for (let col = -d.w / 2 + 16; col < d.w / 2 - 10; col += 24) {
            ctx.beginPath();
            ctx.arc(col, row, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (d.kind === 'taiji') {
        const r = d.w / 2;
        const innerR = r - 10;
        // Carved octagonal outer stone border
        ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const ox = Math.cos(a) * (r + 4);
          const oy = Math.sin(a) * (r + 4);
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.stroke();

        // Yang & Yin halves with classic S-curve
        ctx.fillStyle = 'rgba(236, 228, 205, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, innerR, -Math.PI / 2, Math.PI / 2);
        ctx.arc(0, innerR / 2, innerR / 2, Math.PI / 2, -Math.PI / 2, false);
        ctx.arc(0, -innerR / 2, innerR / 2, Math.PI / 2, -Math.PI / 2, true);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(12, 18, 24, 0.42)';
        ctx.beginPath();
        ctx.arc(0, 0, innerR, Math.PI / 2, (Math.PI * 3) / 2);
        ctx.arc(0, -innerR / 2, innerR / 2, -Math.PI / 2, Math.PI / 2, false);
        ctx.arc(0, innerR / 2, innerR / 2, -Math.PI / 2, Math.PI / 2, true);
        ctx.closePath();
        ctx.fill();

        // Inner eyes
        ctx.fillStyle = 'rgba(12, 18, 24, 0.55)';
        ctx.beginPath();
        ctx.arc(0, -innerR / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(236, 228, 205, 0.45)';
        ctx.beginPath();
        ctx.arc(0, innerR / 2, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(243, 202, 109, 0.45)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, innerR, 0, Math.PI * 2);
        ctx.stroke();
      } else if (d.kind === 'stone_steps') {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = `rgba(210, 200, 180, ${0.22 + i * 0.05})`;
          ctx.fillRect(-d.w / 2, -d.h / 2 + i * 11, d.w, 9);
        }
      } else if (d.kind === 'lava_crack') {
        const glow = 0.55 + Math.sin(t * 2.5 + d.x) * 0.2;
        ctx.strokeStyle = `rgba(255, 86, 36, ${glow})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(-d.w / 2, 0);
        ctx.lineTo(-d.w / 6, -16);
        ctx.lineTo(d.w / 6, 14);
        ctx.lineTo(d.w / 2, -4);
        ctx.stroke();
        ctx.strokeStyle = '#ffd066';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (d.kind === 'spirit_pool') {
        const pulse = 0.22 + Math.sin(t * 2) * 0.06;
        ctx.fillStyle = `rgba(72, 214, 232, ${pulse})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, d.w / 2, d.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 245, 255, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private drawSceneryProp(ctx: CanvasRenderingContext2D, prop: SceneryProp, t: number): void {
    ctx.save();
    ctx.translate(prop.x, prop.y);

    if (prop.kind === 'ai_prop' && prop.spriteKey) {
      const sprite = getSprite(prop.spriteKey);
      if (sprite) {
        const baseH =
          prop.spriteKey === 'prop_pavilion'
            ? 195
            : prop.spriteKey === 'prop_house'
              ? 135
              : 130;
        const drawH = baseH * prop.scale;
        const drawW = (sprite.width / sprite.height) * drawH;
        // Ground contact shadow
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(0, 2, drawW * 0.42, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.drawImage(sprite.canvas, -drawW / 2, -drawH + 10, drawW, drawH);

        if (prop.label) {
          ctx.fillStyle = 'rgba(10, 14, 18, 0.72)';
          ctx.fillRect(-62, -drawH - 12, 124, 16);
          ctx.fillStyle = '#f3ca6d';
          ctx.font = '600 10.5px "Be Vietnam Pro", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(prop.label, 0, -drawH);
        }
        ctx.restore();
        return;
      }
      // Simple fallback if AI prop hasn't finished loading yet
      ctx.fillStyle = '#4e3929';
      ctx.fillRect(-34, -48, 68, 48);
      ctx.restore();
      return;
    }

    if (prop.kind === 'bamboo') {
      ctx.strokeStyle = '#48a868';
      ctx.lineWidth = 4;
      for (const ox of [-10, 0, 11]) {
        const sway = Math.sin(t * 1.8 + ox) * 2.5;
        ctx.beginPath();
        ctx.moveTo(ox, 0);
        ctx.quadraticCurveTo(ox + sway, -32, ox + sway * 1.6, -64 * prop.scale);
        ctx.stroke();
      }
      ctx.fillStyle = '#6be08e';
      ctx.beginPath();
      ctx.ellipse(0, -64 * prop.scale, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'plum_tree') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c3c2a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-4, -36);
      ctx.stroke();
      ctx.fillStyle = '#f28bb2';
      for (const [cx, cy, cr] of [
        [-14, -44, 15],
        [10, -48, 16],
        [0, -58, 17],
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (prop.kind === 'dead_tree') {
      ctx.strokeStyle = '#3b2b28';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -46);
      ctx.lineTo(-18, -68);
      ctx.moveTo(0, -34);
      ctx.lineTo(20, -56);
      ctx.stroke();
    } else if (prop.kind === 'rock') {
      ctx.fillStyle = prop.color ?? '#5a636e';
      ctx.beginPath();
      ctx.moveTo(-22 * prop.scale, 4);
      ctx.lineTo(-14 * prop.scale, -24 * prop.scale);
      ctx.lineTo(8 * prop.scale, -28 * prop.scale);
      ctx.lineTo(24 * prop.scale, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (prop.kind === 'stele') {
      const isPhaBi = (prop.label ?? '').includes('Phá Bi');
      // Ground shadow & 2-tier carved stone pedestal
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#47505a';
      ctx.fillRect(-20, -8, 40, 10);
      ctx.fillStyle = '#5c6672';
      ctx.fillRect(-16, -15, 32, 8);

      // Arched ancient stele body
      ctx.fillStyle = '#6c7785';
      ctx.beginPath();
      ctx.moveTo(-13, -14);
      ctx.lineTo(-12, -56);
      ctx.quadraticCurveTo(0, -68, 12, -56);
      ctx.lineTo(13, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Recessed inner tablet
      ctx.fillStyle = '#3c4550';
      ctx.fillRect(-8, -50, 16, 30);

      const pulse = 0.55 + Math.sin(t * 2.5 + prop.x) * 0.25;
      if (isPhaBi) {
        // Golden fractured fist/palm imprint on Bia Phá Bi
        ctx.strokeStyle = `rgba(243, 202, 109, ${pulse})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -35);
        ctx.lineTo(-6, -42);
        ctx.moveTo(0, -35);
        ctx.lineTo(6, -44);
        ctx.moveTo(0, -35);
        ctx.lineTo(-5, -26);
        ctx.moveTo(0, -35);
        ctx.lineTo(5, -25);
        ctx.stroke();
      } else {
        // Glowing golden scripture lines on Bia Thí Luyện
        ctx.fillStyle = `rgba(114, 213, 255, ${pulse})`;
        for (let gy = -45; gy <= -27; gy += 6) {
          ctx.fillRect(-5, gy, 10, 2.2);
        }
      }

      if (prop.label) {
        ctx.fillStyle = 'rgba(10, 14, 19, 0.78)';
        ctx.fillRect(-36, -80, 72, 15);
        ctx.fillStyle = '#f3ca6d';
        ctx.font = '600 9.5px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(prop.label, 0, -69);
      }
    } else if (prop.kind === 'lantern') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4c3424';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -52);
      ctx.quadraticCurveTo(6, -56, 13, -50);
      ctx.stroke();
      const glow = 0.26 + Math.sin(t * 3 + prop.x) * 0.06;
      const rad = ctx.createRadialGradient(13, -38, 2, 13, -38, 34);
      rad.addColorStop(0, `rgba(255, 195, 86, ${glow + 0.16})`);
      rad.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(13, -38, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d93636';
      ctx.beginPath();
      ctx.ellipse(13, -38, 7.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f3ca6d';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Tassel
      ctx.strokeStyle = '#f3ca6d';
      ctx.beginPath();
      ctx.moveTo(13, -28);
      ctx.lineTo(13, -21);
      ctx.stroke();
    } else if (prop.kind === 'banner') {
      ctx.strokeStyle = '#3b2d26';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -64);
      ctx.stroke();
      ctx.fillStyle = prop.color ?? '#c9404a';
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.lineTo(26, -54);
      ctx.lineTo(0, -30);
      ctx.closePath();
      ctx.fill();
    } else if (prop.kind === 'rune_pillar') {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Base glow ring
      ctx.strokeStyle = 'rgba(114, 213, 255, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Pillar body
      ctx.fillStyle = '#31465c';
      ctx.fillRect(-12, -60, 24, 60);
      ctx.strokeStyle = '#72d5ff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-12, -60, 24, 60);
      // Glowing carved runes
      const rp = 0.55 + Math.sin(t * 2.8 + prop.x) * 0.3;
      ctx.fillStyle = `rgba(114, 213, 255, ${rp})`;
      ctx.fillRect(-3, -48, 6, 32);
      // Floating crystal above pillar
      const bobC = Math.sin(t * 3 + prop.y) * 3;
      ctx.fillStyle = '#91f2ff';
      ctx.beginPath();
      ctx.moveTo(0, -82 + bobC);
      ctx.lineTo(8, -72 + bobC);
      ctx.lineTo(0, -62 + bobC);
      ctx.lineTo(-8, -72 + bobC);
      ctx.closePath();
      ctx.fill();
    } else if (prop.kind === 'well') {
      ctx.fillStyle = '#6c757d';
      ctx.beginPath();
      ctx.ellipse(0, -4, 18, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#255c78';
      ctx.beginPath();
      ctx.ellipse(0, -6, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'censer') {
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Tripod legs
      ctx.strokeStyle = '#694e24';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-9, -10);
      ctx.lineTo(-12, 2);
      ctx.moveTo(9, -10);
      ctx.lineTo(12, 2);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 4);
      ctx.stroke();
      // Bronze bowl
      ctx.fillStyle = '#8b6a35';
      ctx.beginPath();
      ctx.ellipse(0, -16, 15, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f3ca6d';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Handles
      ctx.beginPath();
      ctx.arc(-16, -20, 4, 0, Math.PI * 2);
      ctx.arc(16, -20, 4, 0, Math.PI * 2);
      ctx.stroke();
      // Incense sticks & rising smoke
      ctx.strokeStyle = '#d94854';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, -24);
      ctx.lineTo(-4, -34);
      ctx.moveTo(3, -24);
      ctx.lineTo(4, -34);
      ctx.stroke();
      const smokeY = -36 - ((t * 16) % 24);
      ctx.fillStyle = 'rgba(225, 232, 238, 0.34)';
      ctx.beginPath();
      ctx.arc(Math.sin(t * 2) * 3, smokeY, 5, 0, Math.PI * 2);
      ctx.arc(Math.cos(t * 2.2) * 2, smokeY - 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.kind === 'archway') {
      // Mountain Gate (Sơn Môn) twin red columns + green-tiled upturned eaves
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 62, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4e5864';
      ctx.fillRect(-52, -10, 18, 12);
      ctx.fillRect(34, -10, 18, 12);
      ctx.fillStyle = '#7e2525';
      ctx.fillRect(-48, -74, 10, 66);
      ctx.fillRect(38, -74, 10, 66);
      ctx.fillStyle = '#5c3c22';
      ctx.fillRect(-54, -76, 108, 10);
      ctx.fillStyle = '#254a42';
      ctx.beginPath();
      ctx.moveTo(-66, -74);
      ctx.quadraticCurveTo(0, -98, 66, -74);
      ctx.lineTo(54, -88);
      ctx.quadraticCurveTo(0, -108, -54, -88);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (prop.label) {
        ctx.fillStyle = '#1b130d';
        ctx.fillRect(-38, -78, 76, 15);
        ctx.strokeStyle = '#f3ca6d';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(-38, -78, 76, 15);
        ctx.fillStyle = '#f3ca6d';
        ctx.font = '700 9.5px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(prop.label, 0, -67);
      }
    } else if (prop.kind === 'signpost') {
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c3d24';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, -40);
      ctx.stroke();
      ctx.fillStyle = '#7b5332';
      ctx.beginPath();
      ctx.moveTo(-26, -38);
      ctx.lineTo(22, -38);
      ctx.lineTo(30, -31);
      ctx.lineTo(22, -24);
      ctx.lineTo(-26, -24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (prop.label) {
        ctx.fillStyle = '#fff3d6';
        ctx.font = '600 8.5px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(prop.label, -1, -28);
      }
    } else if (prop.kind === 'fence') {
      ctx.strokeStyle = '#6d492b';
      ctx.lineWidth = 4;
      for (const fx of [-24, 0, 24]) {
        ctx.beginPath();
        ctx.moveTo(fx, 4);
        ctx.lineTo(fx, -18);
        ctx.stroke();
      }
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -13);
      ctx.lineTo(28, -13);
      ctx.moveTo(-28, -5);
      ctx.lineTo(28, -5);
      ctx.stroke();
    } else if (prop.kind === 'dock') {
      ctx.fillStyle = '#5c3c22';
      ctx.fillRect(-10, -24, 58, 46);
      ctx.strokeStyle = '#3c2514';
      ctx.lineWidth = 1.6;
      for (let py = -16; py <= 16; py += 8) {
        ctx.beginPath();
        ctx.moveTo(-10, py);
        ctx.lineTo(48, py);
        ctx.stroke();
      }
      ctx.fillStyle = '#7a5232';
      ctx.fillRect(-10, -26, 6, 10);
      ctx.fillRect(42, -26, 6, 10);
      ctx.fillRect(-10, 16, 6, 10);
      ctx.fillRect(42, 16, 6, 10);
    }

    ctx.restore();
  }

  private drawBuilding(ctx: CanvasRenderingContext2D, b: Building, t: number): void {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (b.kind === 'spirit_array') {
      // Multi-layered rotating Bagua Spirit Gathering Array
      const pulse = 0.2 + Math.sin(t * 2.6) * 0.08;
      ctx.fillStyle = `rgba(92, 224, 181, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(0, -4, 44, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(0, -4);
      ctx.scale(1, 0.56);
      ctx.rotate(t * 0.55);
      ctx.strokeStyle = '#5ce0b5';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const ox = Math.cos(a) * 42;
        const oy = Math.sin(a) * 42;
        ctx.moveTo(ox * 0.84, oy * 0.84);
        ctx.lineTo(ox, oy);
      }
      ctx.stroke();

      // Inner counter-rotating hexagram
      ctx.rotate(-t * 1.25);
      ctx.strokeStyle = '#f3ca6d';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x1 = Math.cos(a) * 26;
        const y1 = Math.sin(a) * 26;
        const x2 = Math.cos(a + (Math.PI * 2) / 3) * 26;
        const y2 = Math.sin(a + (Math.PI * 2) / 3) * 26;
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.stroke();
      ctx.restore();

      // 4 glowing spirit stones around the array
      for (const [sx, sy] of [
        [-32, -8],
        [32, -8],
        [0, -22],
        [0, 12],
      ]) {
        ctx.fillStyle = '#72d5ff';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 7);
        ctx.lineTo(sx + 4, sy);
        ctx.lineTo(sx, sy + 4);
        ctx.lineTo(sx - 4, sy);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      const sprite = getSprite('prop_house');
      if (sprite && (b.kind === 'warehouse' || b.kind === 'disciple_hall' || b.kind === 'trade_pavilion')) {
        const dh = 96;
        const dw = (sprite.width / sprite.height) * dh;
        ctx.drawImage(sprite.canvas, -dw / 2, -dh + 8, dw, dh);
      } else {
        ctx.fillStyle = b.color;
        ctx.fillRect(-20, -38, 40, 36);
        ctx.strokeStyle = '#f3ca6d';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-20, -38, 40, 36);
        ctx.fillStyle = '#3c291e';
        ctx.beginPath();
        ctx.moveTo(-26, -36);
        ctx.lineTo(0, -52);
        ctx.lineTo(26, -36);
        ctx.closePath();
        ctx.fill();
      }
    }

    ctx.fillStyle = '#f5e7c4';
    ctx.font = '600 11px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, 0, 20);
    ctx.restore();
  }

  private drawPlayerStall(ctx: CanvasRenderingContext2D, stall: PlayerStall): void {
    ctx.save();
    ctx.translate(stall.x, stall.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 28, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(-26, -22, 52, 22);
    ctx.fillStyle = '#d94854';
    ctx.fillRect(-30, -38, 60, 14);
    ctx.strokeStyle = '#f3ca6d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-30, -38, 60, 14);
    ctx.fillStyle = '#fff5d6';
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${stall.name} (${stall.listings.length} món)`, 0, -44);
    ctx.restore();
  }

  private drawResource(ctx: CanvasRenderingContext2D, n: ResourceNode): void {
    ctx.save();
    ctx.translate(n.x, n.y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = n.color;
    if (n.kind === 'ore' || n.kind === 'crystal') {
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(13, -10);
      ctx.lineTo(9, 4);
      ctx.lineTo(-11, 3);
      ctx.lineTo(-14, -10);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else if (n.kind === 'wood') {
      ctx.fillStyle = '#5e3d28';
      ctx.fillRect(-6, -14, 12, 16);
      ctx.fillStyle = n.color;
      ctx.beginPath();
      ctx.arc(0, -24, 15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(-5, -6, 7, 0, Math.PI * 2);
      ctx.arc(5, -8, 7, 0, Math.PI * 2);
      ctx.arc(0, -15, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#e9e2d0';
    ctx.font = '500 10px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${n.label} [${n.amount}]`, 0, 16);
    ctx.restore();
  }

  private drawGroundLoot(ctx: CanvasRenderingContext2D, lootList: GroundLoot[]): void {
    for (const l of lootList) {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.fillStyle = l.item.color;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawHumanFallback(
    ctx: CanvasRenderingContext2D,
    robeColor: string,
    hairColor: string,
    facingRight: boolean,
    walkPhase: number,
  ): void {
    ctx.save();
    if (!facingRight) ctx.scale(-1, 1);
    const legSwing = Math.sin(walkPhase) * 4;

    // Legs & boots
    ctx.fillStyle = '#1f262e';
    ctx.fillRect(-6, -18 + legSwing, 5, 18);
    ctx.fillRect(2, -18 - legSwing, 5, 18);

    // Flowing Hanfu robe
    ctx.fillStyle = robeColor;
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.lineTo(10, -44);
    ctx.lineTo(14, -14);
    ctx.lineTo(-14, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f3ca6d';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cross collar
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-5, -44);
    ctx.lineTo(5, -34);
    ctx.stroke();

    // Sword
    ctx.strokeStyle = '#cfd9e6';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(8, -28);
    ctx.lineTo(24, -40);
    ctx.stroke();

    // Head & topknot
    ctx.fillStyle = '#f5d6b8';
    ctx.beginPath();
    ctx.arc(0, -52, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.arc(0, -55, 8.5, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-1, -64, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawCharacterSprite(
    ctx: CanvasRenderingContext2D,
    spriteKey: SpriteKey,
    targetHeight: number,
    facingRight: boolean,
    bobY: number,
    hitFlash: boolean,
    fallbackColor: string,
    walkPhase: number,
  ): void {
    const sprite = getSprite(spriteKey);
    if (!sprite) {
      this.drawHumanFallback(ctx, fallbackColor, '#1f1b18', facingRight, walkPhase);
      return;
    }

    const drawH = targetHeight;
    const drawW = (sprite.width / sprite.height) * drawH;

    ctx.save();
    ctx.translate(0, bobY);
    if (!facingRight) {
      ctx.scale(-1, 1);
    }
    if (hitFlash) {
      ctx.filter = 'brightness(2.2) contrast(1.2)';
    }
    ctx.drawImage(sprite.canvas, -drawW / 2, -drawH, drawW, drawH);
    ctx.restore();
  }

  private drawNpc(ctx: CanvasRenderingContext2D, npc: NPC, t: number): void {
    ctx.save();
    ctx.translate(npc.x, npc.y);

    const realm = getRealm(npc.realmIndex);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = realm.auraColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, 22, 9, 0, 0, Math.PI * 2);
    ctx.stroke();

    const moving = Math.hypot(npc.targetX - npc.x, npc.targetY - npc.y) > 8;
    const walkPhase = t * 8;
    const bob = moving ? Math.abs(Math.sin(walkPhase)) * -3.5 : Math.sin(t * 2 + npc.x) * 1.2;
    const facingRight = npc.targetX >= npc.x - 2;

    this.drawCharacterSprite(
      ctx,
      getNpcSpriteKey(npc),
      84,
      facingRight,
      bob,
      npc.hitFlash > 0,
      npc.color,
      walkPhase,
    );

    ctx.textAlign = 'center';
    ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = npc.recruitedToSect ? '#5ce0b5' : '#f3ca6d';
    ctx.fillText(npc.recruitedToSect ? `[Đệ Tử] ${npc.name}` : npc.name, 0, -90);

    ctx.font = '500 9.5px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = 'rgba(233, 226, 208, 0.78)';
    ctx.fillText(realm.fullName, 0, 16);

    ctx.restore();
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
    ctx.save();
    ctx.translate(e.x, e.y);

    const spriteKey = getEnemySpriteKey(e);
    const targetH = e.isBoss ? 104 : spriteKey === 'enemy_beast' ? 70 : 84;

    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 2, e.radius * 1.05, e.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.isBoss) {
      ctx.strokeStyle = 'rgba(255, 70, 70, 0.75)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 2, e.radius * 1.3, e.radius * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const walkPhase = t * 9 + e.x * 0.05;
    const isMoving = Math.hypot(e.vx, e.vy) > 4;
    const bob = isMoving ? Math.abs(Math.sin(walkPhase)) * -3.5 : Math.sin(t * 2.2 + e.x) * 1;
    const facingRight = e.state === 'chase' ? e.vx >= -0.05 : e.patrolTargetX >= e.x;
    const atkAnim = e.attackAnimTimer ?? 0;
    const lungeX = atkAnim > 0 ? (facingRight ? 10 : -10) * (atkAnim / 0.22) : 0;

    ctx.save();
    ctx.translate(lungeX, 0);
    this.drawCharacterSprite(
      ctx,
      spriteKey,
      targetH,
      facingRight,
      bob,
      e.hitFlash > 0,
      e.color,
      walkPhase,
    );
    ctx.restore();

    // HP bar above head
    const bw = Math.max(42, e.radius * 2.1);
    const pct = Math.max(0, e.hp / e.maxHp);
    const barY = -targetH - 12;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(-bw / 2, barY, bw, 5);
    ctx.fillStyle = e.isBoss ? '#ff4757' : '#e85d5d';
    ctx.fillRect(-bw / 2, barY, bw * pct, 5);

    ctx.textAlign = 'center';
    ctx.font = '600 9.5px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = e.isBoss ? '#ffd15c' : '#ffd5d5';
    ctx.fillText(`${e.name}`, 0, barY - 4);

    ctx.restore();
  }

  private drawPlayer(ctx: CanvasRenderingContext2D, p: CharacterState, t: number): void {
    const realm = getRealm(p.realmIndex);
    ctx.save();
    ctx.translate(p.x, p.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const posture =
      p.posture ??
      (p.dashTimer > 0
        ? 'dash'
        : (p.castAnimTimer ?? 0) > 0
          ? 'cast'
          : (p.attackAnimTimer ?? 0) > 0
            ? 'attack'
            : p.meditating || p.sitting
              ? 'sit'
              : p.isMoving
                ? p.isSprinting
                  ? 'run'
                  : 'walk'
                : 'idle');

    // Braided meditation/rest cushion when sitting
    if (posture === 'sit') {
      ctx.fillStyle = '#7b592c';
      ctx.beginPath();
      ctx.ellipse(0, 1, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38b28b';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Meditation lotus ring
    if (p.meditating) {
      const pulse = 36 + Math.sin(t * 4) * 4;
      ctx.strokeStyle = '#5ce0b5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pulse, pulse * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(92, 224, 181, 0.14)';
      ctx.fill();
    }

    // Realm aura
    ctx.strokeStyle = realm.auraColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    const walkPhase = t * (posture === 'run' ? 16 : 10);
    const bob =
      posture === 'sit'
        ? p.meditating
          ? Math.sin(t * 3) * 2 - 2
          : Math.sin(t * 1.8) * 0.6
        : posture === 'run'
          ? Math.abs(Math.sin(walkPhase)) * -6.5
          : posture === 'walk'
            ? Math.abs(Math.sin(walkPhase)) * -4.2
            : Math.sin(t * 2.4) * 1.1;
    const facingRight = p.facingX >= -0.05;
    const atkPct = (p.attackAnimTimer ?? 0) / 0.26;
    const lungeX = atkPct > 0 ? p.facingX * 14 * atkPct : 0;
    const lungeY = atkPct > 0 ? p.facingY * 8 * atkPct : 0;
    const comboLeanDir = p.attackComboStep === 2 ? -1 : 1;
    const leanRad =
      atkPct > 0
        ? (facingRight ? 0.15 : -0.15) * atkPct * comboLeanDir
        : posture === 'run' || posture === 'dash'
          ? (facingRight ? 0.1 : -0.1)
          : posture === 'walk'
            ? (facingRight ? 0.04 : -0.04)
            : 0;
    const breathScaleY = posture === 'idle' || posture === 'sit' ? 1 + Math.sin(t * 2.6) * 0.015 : 1;
    const sqX = p.squashX ?? 1;
    const sqY = p.squashY ?? 1;
    const walkFrame = Math.floor(t * (posture === 'run' || posture === 'dash' ? 10 : 7)) % 4;
    const spriteKey = getPlayerSpriteKey(p.origin, posture, walkFrame);
    const usesPoseSprite =
      p.origin !== 'merchant' &&
      p.origin !== 'founder' &&
      spriteKey !== 'hero_disciple';
    const targetH =
      posture === 'sit'
        ? spriteKey === 'hero_disciple_sit'
          ? 76
          : 72
        : posture === 'attack' || posture === 'cast'
          ? 92
          : 88;
    const nonDiscipleSitSquash = !usesPoseSprite && posture === 'sit' ? 0.82 : 1;

    // Armor visual: protective aura ring & shoulder light plates matching equipped armor color
    const armor = p.equipped.armor;
    if (armor) {
      ctx.save();
      ctx.strokeStyle = armor.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = t * 14;
      ctx.beginPath();
      ctx.ellipse(0, 2, 28, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = armor.color;
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.ellipse(0, -34, 24, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Artifact 3D orbit position (behind player when sin < 0)
    const artifact = p.equipped.artifact;
    const artAngle = t * 2.5;
    const artX = Math.cos(artAngle) * 32;
    const artY = -44 + Math.sin(artAngle) * 10;
    const drawArtifactOrb = () => {
      if (!artifact) return;
      ctx.save();
      ctx.translate(artX, artY);
      ctx.fillStyle = artifact.color;
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    };
    if (artifact && Math.sin(artAngle) < 0) {
      drawArtifactOrb();
    }

    // Rotating emerald shield barrier when Tụ Linh Hộ Thuẫn is active
    if (p.buffs.some((b) => b.id === 'skill_shield')) {
      ctx.save();
      ctx.translate(0, -40);
      ctx.rotate(t * 1.4);
      ctx.strokeStyle = 'rgba(92, 224, 181, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const rx = Math.cos(a) * 34;
        const ry = Math.sin(a) * 44;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Cast aura glow
    if ((p.castAnimTimer ?? 0) > 0) {
      const glowA = Math.min(0.55, (p.castAnimTimer / 0.28) * 0.55);
      ctx.fillStyle = `rgba(243, 202, 109, ${glowA})`;
      ctx.beginPath();
      ctx.ellipse(0, -34, 28, 46, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (p.invulnTimer > 0) {
      ctx.globalAlpha = 0.72;
    }

    ctx.save();
    ctx.translate(lungeX, lungeY);
    ctx.rotate(leanRad);
    ctx.scale(sqX, sqY * breathScaleY * nonDiscipleSitSquash);
    this.drawCharacterSprite(
      ctx,
      spriteKey,
      targetH,
      facingRight,
      bob,
      false,
      armor?.color ?? '#2f8f6b',
      walkPhase,
    );
    ctx.restore();

    // Equipped Weapon visual: floating/swinging spirit blade beside player
    const weapon = p.equipped.weapon;
    if (weapon) {
      ctx.save();
      const baseAngle = Math.atan2(p.facingY, p.facingX);
      const swingOffset = atkPct > 0 ? (1 - atkPct) * 2.1 - 1.05 : Math.sin(t * 2.8) * 0.12;
      const wx = facingRight ? 22 : -22;
      const wy = -40 + Math.sin(t * 3.2) * 3;
      ctx.translate(lungeX + wx, lungeY + wy);
      ctx.rotate(atkPct > 0 ? baseAngle + swingOffset : facingRight ? -0.65 + swingOffset : -2.49 - swingOffset);

      // Blade glow + steel edge
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(24, 0);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(23, 0);
      ctx.stroke();

      // Hilt crossguard
      ctx.strokeStyle = '#f3ca6d';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-2, -5);
      ctx.lineTo(-2, 5);
      ctx.stroke();
      ctx.restore();
    }

    if (artifact && Math.sin(artAngle) >= 0) {
      drawArtifactOrb();
    }

    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.font = '700 10.5px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(p.name, 0, -90);

    ctx.restore();
  }

  private drawClickRipples(ctx: CanvasRenderingContext2D, ripples: ClickRipple[]): void {
    for (const rp of ripples) {
      const p = 1 - rp.life / rp.maxLife;
      ctx.save();
      ctx.strokeStyle = rp.color;
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, 10 + p * 26, 5 + p * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private drawAfterimages(ctx: CanvasRenderingContext2D, list: Afterimage[]): void {
    for (const ai of list) {
      const sprite = getSprite(getPlayerSpriteKey(ai.origin));
      if (!sprite) continue;
      const alpha = Math.max(0, (ai.life / ai.maxLife) * 0.48);
      const drawH = 88;
      const drawW = (sprite.width / sprite.height) * drawH;
      ctx.save();
      ctx.translate(ai.x, ai.y);
      if (ai.facingX < -0.05) ctx.scale(-1, 1);
      ctx.globalAlpha = alpha;
      ctx.filter = 'hue-rotate(150deg) brightness(1.5)';
      ctx.drawImage(sprite.canvas, -drawW / 2, -drawH, drawW, drawH);
      ctx.restore();
    }
  }

  private drawTargetIndicators(ctx: CanvasRenderingContext2D, state: RenderState): void {
    const drawMarker = (
      target: SelectedTarget | null,
      isSelected: boolean,
    ) => {
      if (!target) return;
      let tx = 0;
      let ty = 0;
      let radius = 24;
      let color = '#f3ca6d';
      let hint = '';

      if (target.kind === 'enemy') {
        const e = state.enemies.find((it) => it.id === target.id && it.state !== 'dead');
        if (!e) return;
        tx = e.x;
        ty = e.y;
        radius = Math.max(24, e.radius + 8);
        color = '#ff5252';
        hint = isSelected ? 'Mục tiêu' : 'Nhấn để đánh';
      } else if (target.kind === 'npc') {
        const n = state.npcs.find((it) => it.id === target.id);
        if (!n) return;
        tx = n.x;
        ty = n.y;
        radius = 26;
        color = '#f3ca6d';
        hint = isSelected ? '' : 'Nhấn để nói chuyện';
      } else {
        const r = state.resources.find((it) => it.id === target.id && it.amount > 0);
        if (!r) return;
        tx = r.x;
        ty = r.y;
        radius = 22;
        color = '#52d681';
        hint = isSelected ? '' : 'Nhấn để thu hoạch';
      }

      ctx.save();
      ctx.translate(tx, ty + 2);
      ctx.strokeStyle = color;
      ctx.lineWidth = isSelected ? 2.6 : 1.8;
      if (isSelected) {
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -state.worldTimeSec * 24;
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, radius, radius * 0.44, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!isSelected && hint) {
        ctx.fillStyle = 'rgba(10, 14, 18, 0.85)';
        ctx.fillRect(-54, 14, 108, 17);
        ctx.fillStyle = color;
        ctx.font = '600 10px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hint, 0, 26);
      }
      ctx.restore();
    };

    if (
      state.hoveredTarget &&
      (state.hoveredTarget.id !== state.selectedTarget?.id ||
        state.hoveredTarget.kind !== state.selectedTarget?.kind)
    ) {
      drawMarker(state.hoveredTarget, false);
    }
    drawMarker(state.selectedTarget, true);
  }

  private drawEffects(
    ctx: CanvasRenderingContext2D,
    projectiles: Projectile[],
    slashes: SlashEffect[],
    skillEffects: SkillVisualEffect[],
    particles: VfxParticle[],
    floatingTexts: FloatingText[],
  ): void {
    for (const fx of skillEffects) {
      const prog = 1 - fx.life / fx.maxLife;
      const alpha = Math.max(0, fx.life / fx.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (fx.kind === 'ring') {
        const r = fx.radius * (0.35 + prog * 0.75);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4 * alpha + 1;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y - 18, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y - 18, r * 0.82, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.kind === 'sigil') {
        ctx.translate(fx.x, fx.y - 16);
        ctx.rotate(prog * 2.6);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, fx.radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const x1 = Math.cos(a) * fx.radius * 0.72;
          const y1 = Math.sin(a) * fx.radius * 0.72;
          const x2 = Math.cos(a + (Math.PI * 2) / 3) * fx.radius * 0.72;
          const y2 = Math.sin(a + (Math.PI * 2) / 3) * fx.radius * 0.72;
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
        ctx.stroke();
      } else if (fx.kind === 'crack') {
        ctx.translate(fx.x, fx.y);
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * fx.radius * 0.5, Math.sin(a) * fx.radius * 0.28);
          ctx.lineTo(
            Math.cos(a + 0.18) * fx.radius * 0.85,
            Math.sin(a + 0.18) * fx.radius * 0.48,
          );
          ctx.stroke();
        }
      } else if (fx.kind === 'lightning' && fx.endX !== undefined && fx.endY !== undefined) {
        const sx = fx.x;
        const sy = fx.y - 24;
        const ex = fx.endX;
        const ey = fx.endY - 24;
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 6 * alpha + 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        for (let i = 1; i <= 5; i++) {
          const t = i / 6;
          const jx = (Math.random() - 0.5) * 26;
          const jy = (Math.random() - 0.5) * 26;
          ctx.lineTo(sx + (ex - sx) * t + jx, sy + (ey - sy) * t + jy);
        }
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = fx.secondaryColor ?? '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (fx.kind === 'beam' && fx.endX !== undefined && fx.endY !== undefined) {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(fx.x, fx.y);
        const mx = (fx.x + fx.endX) / 2;
        const my = (fx.y + fx.endY) / 2 - 28;
        ctx.quadraticCurveTo(mx, my, fx.endX, fx.endY);
        ctx.stroke();
        ctx.strokeStyle = fx.secondaryColor ?? '#5ce0b5';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.restore();
    }

    for (const s of slashes) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const sweep = s.sweepDir ?? 1;
      ctx.save();
      ctx.translate(s.x, s.y - 28);
      ctx.rotate(s.angle);
      ctx.globalAlpha = alpha;

      // Outer energetic blade trail
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.comboStep === 2 ? 9 : 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const span = s.comboStep === 2 ? 1.55 : 1.0;
      ctx.arc(0, 0, s.radius * 0.78, -span * sweep, span * sweep, sweep < 0);
      ctx.stroke();

      // Inner razor-white core arc
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * 0.82, -span * 0.85 * sweep, span * 0.85 * sweep, sweep < 0);
      ctx.stroke();
      ctx.restore();
    }

    for (const pr of projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y - 26);
      const angle = Math.atan2(pr.vy, pr.vx);
      ctx.rotate(angle);

      if (pr.shape === 'crescent' || pr.shape === 'ice_wave') {
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = pr.shape === 'ice_wave' ? 7 : 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-6, 0, pr.radius + 6, -1.05, 1.05);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(-4, 0, pr.radius + 6, -0.8, 0.8);
        ctx.stroke();
      } else {
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y - 18, pt.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.font = `700 ${Math.round(11 * ft.scale)}px "Be Vietnam Pro", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(ft.text, ft.x, ft.y - 36);
      ctx.restore();
    }
  }

  private drawAmbientZoneParticles(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    t: number,
    zoneId: string,
  ): void {
    const color =
      zoneId === 'thanh_son_thon'
        ? 'rgba(130, 230, 150, 0.45)'
        : zoneId === 'lang_tieu_cac'
          ? 'rgba(243, 202, 109, 0.45)'
          : zoneId === 'bat_da_thanh'
            ? 'rgba(255, 168, 76, 0.5)'
            : zoneId === 'hac_phong_coc'
              ? 'rgba(255, 90, 60, 0.5)'
              : zoneId === 'thuong_van_ta_dia'
                ? 'rgba(165, 110, 255, 0.48)'
                : zoneId === 'bang_phong_tuyet_vuc'
                  ? 'rgba(215, 245, 255, 0.62)'
                  : zoneId === 'co_chien_truong'
                    ? 'rgba(255, 148, 77, 0.52)'
                    : 'rgba(126, 232, 250, 0.55)';

    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < 18; i++) {
      const px = this.camX + (((i * 211 + t * (16 + (i % 5) * 4)) % (viewW + 80)) - 40);
      const py = this.camY + (((i * 157 + Math.sin(t + i) * 35 + t * 10) % (viewH + 80)) - 40);
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  public renderMinimapCanvas(miniCanvas: HTMLCanvasElement, state: RenderState): void {
    const mctx = miniCanvas.getContext('2d');
    if (!mctx) return;
    const mw = miniCanvas.width;
    const mh = miniCanvas.height;

    mctx.clearRect(0, 0, mw, mh);
    mctx.fillStyle = '#090e13';
    mctx.fillRect(0, 0, mw, mh);

    const sx = mw / WORLD_WIDTH;
    const sy = mh / WORLD_HEIGHT;

    for (const z of ZONES) {
      mctx.fillStyle = z.groundColor;
      mctx.fillRect(z.bounds.x * sx, z.bounds.y * sy, z.bounds.w * sx, z.bounds.h * sy);
      mctx.strokeStyle = 'rgba(217, 164, 65, 0.24)';
      mctx.lineWidth = 1;
      mctx.strokeRect(z.bounds.x * sx, z.bounds.y * sy, z.bounds.w * sx, z.bounds.h * sy);
    }

    // River on minimap
    mctx.strokeStyle = '#3b8db8';
    mctx.lineWidth = 2.4;
    mctx.beginPath();
    mctx.moveTo(RIVER_POINTS[0].x * sx, RIVER_POINTS[0].y * sy);
    for (let i = 1; i < RIVER_POINTS.length; i++) {
      mctx.lineTo(RIVER_POINTS[i].x * sx, RIVER_POINTS[i].y * sy);
    }
    mctx.stroke();

    for (const b of state.buildings) {
      mctx.fillStyle = '#5ce0b5';
      mctx.fillRect(b.x * sx - 2, b.y * sy - 2, 4, 4);
    }

    for (const e of state.enemies) {
      if (e.state === 'dead') continue;
      mctx.fillStyle = e.isBoss ? '#ffd15c' : '#ff5252';
      mctx.fillRect(e.x * sx - 1.5, e.y * sy - 1.5, e.isBoss ? 4.5 : 3, e.isBoss ? 4.5 : 3);
    }

    for (const n of state.npcs) {
      mctx.fillStyle = '#6ec6ff';
      mctx.fillRect(n.x * sx - 1.5, n.y * sy - 1.5, 3, 3);
    }

    // Active camera viewport rectangle
    const viewW = (this.canvas.clientWidth || window.innerWidth) * sx;
    const viewH = (this.canvas.clientHeight || window.innerHeight) * sy;
    mctx.strokeStyle = 'rgba(243, 202, 109, 0.65)';
    mctx.lineWidth = 1;
    mctx.strokeRect(this.camX * sx, this.camY * sy, viewW, viewH);

    // Directional player arrow
    const px = state.player.x * sx;
    const py = state.player.y * sy;
    const ang = Math.atan2(state.player.facingY, state.player.facingX);
    mctx.save();
    mctx.translate(px, py);
    mctx.rotate(ang);
    mctx.fillStyle = '#ffffff';
    mctx.beginPath();
    mctx.moveTo(5.5, 0);
    mctx.lineTo(-3.5, -3.5);
    mctx.lineTo(-1.8, 0);
    mctx.lineTo(-3.5, 3.5);
    mctx.closePath();
    mctx.fill();
    mctx.strokeStyle = '#090e13';
    mctx.lineWidth = 1;
    mctx.stroke();
    mctx.restore();
  }
}
