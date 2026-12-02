import { RIVER_POINTS, SCENERY_PROPS } from '../data/scenery';
import { WORLD_HEIGHT, WORLD_WIDTH, ZONES } from '../data/world';
import { GameWorldState } from '../engine/worldState';
import { ZoneId } from '../types/game';
import { uiIcon } from './icons';
import { escHtml } from './startScreen';

export class WorldMapUI {
  private container: HTMLElement;
  public isOpen = false;

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public open(world: GameWorldState): void {
    this.isOpen = true;
    this.render(world);
    const closeBtn = this.container.querySelector('#worldmap-close-btn') as HTMLElement | null;
    closeBtn?.focus();
  }

  public close(): void {
    this.isOpen = false;
    this.container.innerHTML = '';
  }

  public toggle(world: GameWorldState): void {
    if (this.isOpen) this.close();
    else this.open(world);
  }

  public render(world: GameWorldState): void {
    if (!this.isOpen) {
      this.container.innerHTML = '';
      return;
    }

    const p = world.player;
    this.container.innerHTML = `
      <div class="panel-backdrop" id="worldmap-backdrop">
        <div class="panel-window worldmap-window">
          <div class="panel-topbar">
            <div style="display:flex; align-items:center; gap:8px;">
              <span style="color:var(--gold-bright); display:inline-flex;">${uiIcon('map', 16)}</span>
              <span style="font-size:14px; font-weight:700; color:var(--gold-bright);">
                Bản Đồ Đại Hán Vương Triều
              </span>
              <span style="font-size:11.5px; color:var(--paper-dim);">
                Nhấp lên bản đồ để chạy tới tọa độ hoặc chọn khu vực bên dưới để dịch chuyển
              </span>
            </div>
            <button class="panel-close" id="worldmap-close-btn">${uiIcon('close', 13)} Đóng [M / ESC]</button>
          </div>
          <div class="worldmap-body">
            <canvas id="worldmap-full-canvas" width="720" height="720"></canvas>
            <div class="worldmap-legend-row">
              <span><i class="legend-dot" style="background:#ffffff;"></i>Vị trí của bạn (${Math.round(p.x)}, ${Math.round(p.y)})</span>
              <span><i class="legend-dot" style="background:#6ec6ff;"></i>Nhân vật (NPC)</span>
              <span><i class="legend-dot" style="background:#ff5252;"></i>Yêu thú &amp; Địch</span>
              <span><i class="legend-dot" style="background:#ffd15c;"></i>Thủ Lĩnh / Địa Danh</span>
              <span><i class="legend-dot" style="background:#5ce0b5;"></i>Công trình Tông Môn</span>
            </div>
            <div class="worldmap-zone-bar">
              ${ZONES.map(
                (z) => `
                <button class="btn-ink ${p.zoneId === z.id ? 'active' : ''} sm" data-wm-tp="${z.id}">
                  ${uiIcon('pin', 12)} ${escHtml(z.name)} (Cấp ${z.dangerLevel} • ${z.ambientQiDensity}x khí)
                </button>`,
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const mapCanvas = this.container.querySelector('#worldmap-full-canvas') as HTMLCanvasElement | null;
    if (mapCanvas) {
      this.drawFullMap(mapCanvas, world);
      mapCanvas.addEventListener('click', (e) => {
        const rect = mapCanvas.getBoundingClientRect();
        const wx = Math.max(40, Math.min(WORLD_WIDTH - 40, ((e.clientX - rect.left) / rect.width) * WORLD_WIDTH));
        const wy = Math.max(40, Math.min(WORLD_HEIGHT - 40, ((e.clientY - rect.top) / rect.height) * WORLD_HEIGHT));
        world.handleWorldClick(wx, wy, 'right');
        this.close();
      });
    }

    this.container.querySelector('#worldmap-close-btn')?.addEventListener('click', () => this.close());
    this.container.querySelector('#worldmap-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });
    this.container.querySelectorAll('[data-wm-tp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.teleportToZone(btn.getAttribute('data-wm-tp') as ZoneId);
        this.close();
      });
    });
  }

  private drawFullMap(canvas: HTMLCanvasElement, world: GameWorldState): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const sx = w / WORLD_WIDTH;
    const sy = h / WORLD_HEIGHT;

    ctx.fillStyle = '#090e13';
    ctx.fillRect(0, 0, w, h);

    for (const z of ZONES) {
      ctx.fillStyle = z.groundColor;
      ctx.fillRect(z.bounds.x * sx, z.bounds.y * sy, z.bounds.w * sx, z.bounds.h * sy);
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(z.bounds.x * sx, z.bounds.y * sy, z.bounds.w * sx, z.bounds.h * sy);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(z.name, (z.bounds.x + z.bounds.w / 2) * sx, (z.bounds.y + 38) * sy);
    }

    // River
    ctx.strokeStyle = '#3b8db8';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(RIVER_POINTS[0].x * sx, RIVER_POINTS[0].y * sy);
    for (let i = 1; i < RIVER_POINTS.length; i++) {
      ctx.lineTo(RIVER_POINTS[i].x * sx, RIVER_POINTS[i].y * sy);
    }
    ctx.stroke();

    // Landmarks with labels
    for (const prop of SCENERY_PROPS) {
      if (!prop.label) continue;
      ctx.fillStyle = '#f3ca6d';
      ctx.beginPath();
      ctx.arc(prop.x * sx, prop.y * sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '600 10px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(prop.label, prop.x * sx, prop.y * sy - 7);
    }

    // Buildings
    for (const b of world.sect.buildings) {
      ctx.fillStyle = '#5ce0b5';
      ctx.fillRect(b.x * sx - 4, b.y * sy - 4, 8, 8);
    }

    // Enemies
    for (const e of world.enemies) {
      if (e.state === 'dead') continue;
      ctx.fillStyle = e.isBoss ? '#ffd15c' : '#ff5252';
      ctx.beginPath();
      ctx.arc(e.x * sx, e.y * sy, e.isBoss ? 5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // NPCs
    for (const n of world.npcs) {
      ctx.fillStyle = '#6ec6ff';
      ctx.beginPath();
      ctx.arc(n.x * sx, n.y * sy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cfe7ff';
      ctx.font = '600 9.5px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.name, n.x * sx, n.y * sy - 6);
    }

    // Player pulse ring & directional arrow
    const px = world.player.x * sx;
    const py = world.player.y * sy;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.stroke();

    const ang = Math.atan2(world.player.facingY, world.player.facingX);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -5);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
