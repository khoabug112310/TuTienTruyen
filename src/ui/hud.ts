import { getRealm } from '../data/realms';
import { SKILL_BY_ID } from '../data/skills';
import { TRIAL_STAGES, ZONE_BY_ID } from '../data/world';
import { getSprite } from '../engine/assetLoader';
import { getBreakthroughChance, getLocalQiMultiplier } from '../engine/cultivation';
import { getCarryWeight } from '../engine/economy';
import { getPlayerSpriteKey } from '../engine/renderer';
import { GamePanelTab, GameWorldState } from '../engine/worldState';
import { PlayerPosture } from '../types/game';
import { getSkillIconSrc, uiIcon } from './icons';
import { escHtml } from './startScreen';

export interface HudActions {
  onOpenTab: (tab: GamePanelTab) => void;
  onBreakthrough: () => void;
  onToggleMeditation: () => void;
  onToggleSit: () => void;
  onToggleSprint: () => void;
  onOpenWorldMap: () => void;
  onToggleAuto: () => void;
  onToggleMobileMode: () => void;
  onToggleBgm: () => void;
  onCastSkill: (slot: number) => void;
  onExitTrial: () => void;
  onInteract: () => void;
}

interface HudDomCache {
  container: HTMLElement;
  root: HTMLElement;
  avatarImg: HTMLImageElement;
  avatarFallback: HTMLElement;
  avatarFrame: HTMLElement;
  playerName: HTMLElement;
  realmBadge: HTMLElement;
  postureBadge: HTMLElement;
  sprintMode: HTMLElement;
  hpVal: HTMLElement;
  hpFill: HTMLElement;
  qiVal: HTMLElement;
  qiFill: HTMLElement;
  tuViVal: HTMLElement;
  tuViFill: HTMLElement;
  silverVal: HTMLElement;
  stonesVal: HTMLElement;
  weightVal: HTMLElement;
  btnBreak: HTMLButtonElement;
  btnBreakLabel: HTMLElement;
  btnMeditate: HTMLButtonElement;
  btnSit: HTMLButtonElement;
  zoneName: HTMLElement;
  qiDensity: HTMLElement;
  blackBookChip: HTMLElement;
  sectChip: HTMLElement;
  sectName: HTMLElement;
  stageBanner: HTMLElement;
  stageText: HTMLElement;
  targetCard: HTMLElement;
  targetTitle: HTMLElement;
  targetSub: HTMLElement;
  targetBarWrap: HTMLElement;
  targetHpFill: HTMLElement;
  targetHpText: HTMLElement;
  btnTalkTarget: HTMLButtonElement;
  minimapTitle: HTMLElement;
  btnAuto: HTMLButtonElement;
  btnAutoLabel: HTMLElement;
  btnSprint: HTMLButtonElement;
  btnSprintLabel: HTMLElement;
  btnMobile: HTMLButtonElement;
  btnBgm: HTMLButtonElement;
  bagCount: HTMLElement;
  skillSlots: Array<{
    el: HTMLElement;
    img: HTMLImageElement;
    emptyTxt: HTMLElement;
    cost: HTMLElement;
    cd: HTMLElement;
  }>;
  lastAvatarSrc: string;
  lastSkillsSig: string;
  lastPlayerName: string;
}

let cachedHud: HudDomCache | null = null;
let latestWorld: GameWorldState | null = null;
let latestMobileEnabled = false;
let latestActions: HudActions | null = null;

function getPostureLabel(posture: PlayerPosture, meditating: boolean): string {
  switch (posture) {
    case 'sit':
      return meditating ? 'Tọa Thiền' : 'Ngồi Nghỉ';
    case 'run':
      return 'Chạy Nhanh';
    case 'walk':
      return 'Đi Bộ';
    case 'dash':
      return 'Thân Pháp';
    case 'attack':
      return 'Xuất Chiêu';
    case 'cast':
      return 'Thi Pháp';
    default:
      return 'Đứng Tĩnh';
  }
}

function mountPersistentHud(container: HTMLElement): HudDomCache {
  container.innerHTML = `
    <div id="hud-persistent-root">
      <div class="hud-top-left">
        <div class="hud-player-head">
          <div class="hud-avatar-frame" id="hud-avatar-frame" title="Tư thế hiện tại">
            <img id="hud-avatar-img" alt="" draggable="false" style="display:none;" />
            <span id="hud-avatar-fallback">${uiIcon('user', 18)}</span>
          </div>
          <div style="min-width:0; flex:1;">
            <div class="hud-header-row">
              <span id="hud-player-name" style="font-weight:700; color:#fff; font-size:11.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"></span>
              <span id="hud-realm-badge" class="realm-badge"></span>
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:5px;">
              <span id="hud-posture-badge" class="posture-badge"></span>
              <span id="hud-sprint-mode" style="font-size:9.5px; color:var(--paper-dim);"></span>
            </div>
          </div>
        </div>

        <div class="bar-wrap">
          <div class="bar-label"><span>Khí Huyết</span><span id="hud-hp-val"></span></div>
          <div class="bar-track"><div id="hud-hp-fill" class="bar-fill bar-hp"></div></div>
        </div>
        <div class="bar-wrap">
          <div class="bar-label"><span>Nguyên Khí</span><span id="hud-qi-val"></span></div>
          <div class="bar-track"><div id="hud-qi-fill" class="bar-fill bar-qi"></div></div>
        </div>
        <div class="bar-wrap">
          <div class="bar-label"><span>Tu Vi</span><span id="hud-tuvi-val"></span></div>
          <div class="bar-track"><div id="hud-tuvi-fill" class="bar-fill bar-tuvi"></div></div>
        </div>

        <div class="hud-stats-line">
          <span class="hud-stat-chip" style="color:var(--gold-bright);" title="Ngân lượng">${uiIcon('coin', 12)} <span id="hud-silver-val">0</span></span>
          <span class="hud-stat-chip" style="color:var(--jade-bright);" title="Linh thạch">${uiIcon('crystal', 12)} <span id="hud-stones-val">0</span></span>
          <span class="hud-stat-chip" title="Trọng lượng">${uiIcon('weight', 12)} <span id="hud-weight-val">0kg</span></span>
        </div>

        <div style="display:flex; gap:4px; margin-top:5px;">
          <button type="button" id="hud-btn-break" class="btn-ink sm" style="flex:1;" title="Đột phá cảnh giới [B]">
            ${uiIcon('bolt', 12)} <span id="hud-btn-break-label">[B] Đột Phá</span>
          </button>
          <button type="button" id="hud-btn-meditate" class="btn-ink sm" title="Tọa Thiền [F]">
            ${uiIcon('lotus', 12)} <span>[F]</span>
          </button>
          <button type="button" id="hud-btn-sit" class="btn-ink sm" title="Ngồi nghỉ tại chỗ [C]">
            <span>[C] Ngồi</span>
          </button>
        </div>
      </div>

      <div class="hud-top-center">
        <span class="hud-zone-item" style="font-weight:700;">
          ${uiIcon('pin', 13)} <span id="hud-zone-name"></span>
        </span>
        <span style="color:var(--paper-dim);">Linh khí <b id="hud-qi-density" style="color:var(--jade-bright);">1x</b></span>
        <span id="hud-blackbook-chip" class="hud-zone-item" style="color:var(--gold-bright); font-weight:600; display:none;">${uiIcon('book', 13)} Hắc Thư</span>
        <span id="hud-sect-chip" class="hud-zone-item" style="color:var(--jade-bright); font-weight:600; display:none;">${uiIcon('sect', 13)} <span id="hud-sect-name"></span></span>
      </div>

      <div id="hud-stage-banner" class="hud-stage-banner" style="display:none;">
        <span style="display:inline-flex; align-items:center; gap:6px;">
          ${uiIcon('swords', 14)}
          <span id="hud-stage-text"></span>
        </span>
        <button type="button" id="hud-exit-trial" class="btn-ink crimson sm">Rời Bí Cảnh</button>
      </div>

      <div id="hud-target-card" style="display:none; position:absolute; top:48px; left:50%; transform:translateX(-50%); min-width:248px; background:var(--ink-panel); border:1px solid var(--gold); border-radius:8px; padding:6px 10px; pointer-events:auto; box-shadow:var(--shadow-deep);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <div style="min-width:0;">
            <div id="hud-target-title" style="font-weight:700; font-size:11.5px; color:#fff;"></div>
            <div id="hud-target-sub" style="font-size:10px; color:var(--paper-dim);"></div>
          </div>
          <div style="display:flex; gap:4px; align-items:center;">
            <button type="button" id="hud-talk-target" class="btn-ink primary sm" style="display:none;">Nói Chuyện</button>
            <button type="button" id="hud-clear-target" style="background:none; border:none; color:var(--paper-dim); cursor:pointer; display:inline-flex; padding:2px;" title="Bỏ chọn">${uiIcon('close', 13)}</button>
          </div>
        </div>
        <div id="hud-target-bar-wrap" style="margin-top:4px; display:none;">
          <div class="bar-track"><div id="hud-target-hp-fill" class="bar-fill bar-hp" style="width:100%;"></div></div>
          <div id="hud-target-hp-text" style="font-size:9.5px; color:var(--paper-dim); margin-top:2px; text-align:right;"></div>
        </div>
      </div>

      <div class="hud-top-right-wrap">
        <div class="hud-minimap-frame">
          <div class="hud-minimap-header">
            <span id="hud-minimap-title" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis; min-width:0;"></span>
            <button type="button" id="hud-btn-worldmap" class="btn-ink sm" style="padding:2px 5px; font-size:9px; flex-shrink:0;" title="Mở Bản Đồ Toàn Thế Giới [M]">[M]</button>
          </div>
          <div id="hud-minimap-slot" class="hud-minimap-viewport"></div>
          <div class="hud-minimap-legend">
            <span><i class="legend-dot" style="background:#fff;"></i>Bạn</span>
            <span><i class="legend-dot" style="background:#6ec6ff;"></i>NPC</span>
            <span><i class="legend-dot" style="background:#ff5252;"></i>Quái</span>
            <span><i class="legend-dot" style="background:#5ce0b5;"></i>Tông</span>
          </div>
        </div>

        <div class="hud-action-grid">
          <button type="button" id="hud-btn-auto" class="btn-ink" title="Tự động chiến đấu [Q]">
            ${uiIcon('auto', 13)} <span id="hud-btn-auto-label">[Q] Auto</span>
          </button>
          <button type="button" id="hud-btn-interact" class="btn-ink" title="Tương tác NPC / Tài nguyên [E]">
            ${uiIcon('hand', 13)} <span>[E] Dùng</span>
          </button>
          <button type="button" id="hud-btn-sprint" class="btn-ink" title="Giữ Shift hoặc bấm để chuyển Đi/Chạy">
            ${uiIcon('bolt', 13)} <span id="hud-btn-sprint-label">Đi Bộ</span>
          </button>
          <button type="button" id="hud-btn-map" class="btn-ink" title="Mở Bản Đồ Thế Giới [M]">
            ${uiIcon('map', 13)} <span>[M] Bản Đồ</span>
          </button>
          <button type="button" id="hud-btn-mobile" class="btn-ink">
            ${uiIcon('phone', 13)} <span>Phím Ảo</span>
          </button>
          <button type="button" id="hud-btn-bgm" class="btn-ink">
            ${uiIcon('music', 13)} <span>Nhạc</span>
          </button>
        </div>
      </div>

      <div class="hud-bottom-center">
        ${[0, 1, 2, 3]
          .map(
            (slot) => `
          <div class="skill-slot" data-skill-slot="${slot}" title="Ô võ kỹ trống">
            <span class="skill-key">${slot + 1}</span>
            <img class="art-icon skill-art-icon" alt="" draggable="false" style="width:46px; height:46px; display:none;" />
            <span class="skill-empty-txt" style="font-size:9px; color:var(--paper-dim);">Trống</span>
            <span class="skill-cost-badge" style="display:none;">0</span>
            <div class="skill-cd" style="display:none;"></div>
          </div>
        `,
          )
          .join('')}
      </div>

      <div class="hud-menu-bar">
        <button type="button" class="btn-ink" data-open-tab="character">${uiIcon('user', 14)} <span>Nhân Vật</span></button>
        <button type="button" class="btn-ink" data-open-tab="inventory">${uiIcon('bag', 14)} <span>Túi (<span id="hud-bag-count">0</span>)</span></button>
        <button type="button" class="btn-ink primary" data-open-tab="craft">${uiIcon('flame', 14)} <span>Lò Luyện</span></button>
        <button type="button" class="btn-ink" data-open-tab="market">${uiIcon('scale', 14)} <span>Chợ</span></button>
        <button type="button" class="btn-ink" data-open-tab="sect">${uiIcon('sect', 14)} <span>Tông Môn</span></button>
        <button type="button" class="btn-ink crimson" data-open-tab="trials">${uiIcon('swords', 14)} <span>Bí Cảnh</span></button>
        <button type="button" class="btn-ink" data-open-tab="story">${uiIcon('scroll', 14)} <span>Cốt Truyện</span></button>
      </div>
    </div>
  `;

  const q = <T extends HTMLElement>(sel: string) => container.querySelector(sel) as T;

  const cache: HudDomCache = {
    container,
    root: q('#hud-persistent-root'),
    avatarImg: q<HTMLImageElement>('#hud-avatar-img'),
    avatarFallback: q('#hud-avatar-fallback'),
    avatarFrame: q('#hud-avatar-frame'),
    playerName: q('#hud-player-name'),
    realmBadge: q('#hud-realm-badge'),
    postureBadge: q('#hud-posture-badge'),
    sprintMode: q('#hud-sprint-mode'),
    hpVal: q('#hud-hp-val'),
    hpFill: q('#hud-hp-fill'),
    qiVal: q('#hud-qi-val'),
    qiFill: q('#hud-qi-fill'),
    tuViVal: q('#hud-tuvi-val'),
    tuViFill: q('#hud-tuvi-fill'),
    silverVal: q('#hud-silver-val'),
    stonesVal: q('#hud-stones-val'),
    weightVal: q('#hud-weight-val'),
    btnBreak: q<HTMLButtonElement>('#hud-btn-break'),
    btnBreakLabel: q('#hud-btn-break-label'),
    btnMeditate: q<HTMLButtonElement>('#hud-btn-meditate'),
    btnSit: q<HTMLButtonElement>('#hud-btn-sit'),
    zoneName: q('#hud-zone-name'),
    qiDensity: q('#hud-qi-density'),
    blackBookChip: q('#hud-blackbook-chip'),
    sectChip: q('#hud-sect-chip'),
    sectName: q('#hud-sect-name'),
    stageBanner: q('#hud-stage-banner'),
    stageText: q('#hud-stage-text'),
    targetCard: q('#hud-target-card'),
    targetTitle: q('#hud-target-title'),
    targetSub: q('#hud-target-sub'),
    targetBarWrap: q('#hud-target-bar-wrap'),
    targetHpFill: q('#hud-target-hp-fill'),
    targetHpText: q('#hud-target-hp-text'),
    btnTalkTarget: q<HTMLButtonElement>('#hud-talk-target'),
    minimapTitle: q('#hud-minimap-title'),
    btnAuto: q<HTMLButtonElement>('#hud-btn-auto'),
    btnAutoLabel: q('#hud-btn-auto-label'),
    btnSprint: q<HTMLButtonElement>('#hud-btn-sprint'),
    btnSprintLabel: q('#hud-btn-sprint-label'),
    btnMobile: q<HTMLButtonElement>('#hud-btn-mobile'),
    btnBgm: q<HTMLButtonElement>('#hud-btn-bgm'),
    bagCount: q('#hud-bag-count'),
    skillSlots: Array.from(container.querySelectorAll('.skill-slot')).map((slotEl) => ({
      el: slotEl as HTMLElement,
      img: slotEl.querySelector('.skill-art-icon') as HTMLImageElement,
      emptyTxt: slotEl.querySelector('.skill-empty-txt') as HTMLElement,
      cost: slotEl.querySelector('.skill-cost-badge') as HTMLElement,
      cd: slotEl.querySelector('.skill-cd') as HTMLElement,
    })),
    lastAvatarSrc: '',
    lastSkillsSig: '',
    lastPlayerName: '',
  };

  // Bind every listener ONCE onto persistent elements using latestActions/latestWorld
  cache.btnBreak.addEventListener('click', () => latestActions?.onBreakthrough());
  cache.btnMeditate.addEventListener('click', () => latestActions?.onToggleMeditation());
  cache.btnSit.addEventListener('click', () => latestActions?.onToggleSit());
  cache.btnAuto.addEventListener('click', () => latestActions?.onToggleAuto());
  q('#hud-btn-interact').addEventListener('click', () => latestActions?.onInteract());
  cache.btnSprint.addEventListener('click', () => latestActions?.onToggleSprint());
  q('#hud-btn-worldmap').addEventListener('click', () => latestActions?.onOpenWorldMap());
  q('#hud-btn-map').addEventListener('click', () => latestActions?.onOpenWorldMap());
  cache.btnMobile.addEventListener('click', () => latestActions?.onToggleMobileMode());
  cache.btnBgm.addEventListener('click', () => latestActions?.onToggleBgm());
  q('#hud-exit-trial').addEventListener('click', () => latestActions?.onExitTrial());

  q('#hud-clear-target').addEventListener('click', () => {
    if (!latestWorld || !latestActions) return;
    latestWorld.selectedTarget = null;
    latestWorld.pendingAction = null;
    renderHud(cache.container, latestWorld, latestMobileEnabled, latestActions);
  });

  cache.btnTalkTarget.addEventListener('click', () => {
    if (!latestWorld?.selectedTarget || latestWorld.selectedTarget.kind !== 'npc') return;
    const npc = latestWorld.npcs.find((n) => n.id === latestWorld!.selectedTarget!.id);
    if (npc) {
      latestWorld.handleWorldClick(npc.x, npc.y - 25, 'left');
    }
  });

  container.querySelectorAll('[data-open-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-open-tab') as GamePanelTab;
      latestActions?.onOpenTab(tab);
    });
  });

  cache.skillSlots.forEach((slotObj, idx) => {
    slotObj.el.addEventListener('click', () => {
      latestActions?.onCastSkill(idx);
    });
  });

  return cache;
}

export function renderHud(
  container: HTMLElement,
  world: GameWorldState,
  mobileEnabled: boolean,
  actions: HudActions,
): void {
  latestWorld = world;
  latestMobileEnabled = mobileEnabled;
  latestActions = actions;

  if (!cachedHud || cachedHud.container !== container || !container.contains(cachedHud.root)) {
    cachedHud = mountPersistentHud(container);
  }
  const h = cachedHud;
  const p = world.player;
  const realm = getRealm(p.realmIndex);
  const zone = ZONE_BY_ID[p.zoneId];
  const hpPct = Math.min(100, Math.round((p.hp / Math.max(1, p.maxHp)) * 100));
  const qiPct = Math.min(100, Math.round((p.qi / Math.max(1, p.maxQi)) * 100));
  const tuViPct = Math.min(100, Math.round((p.tuVi / Math.max(1, realm.tuViRequired)) * 100));
  const canBreak = p.tuVi >= realm.tuViRequired;
  const chancePct = Math.round(getBreakthroughChance(p) * 100);
  const weight = getCarryWeight(p);
  const warehouseBonus = world.sect.buildings.reduce((s, b) => s + b.storageBonus, 0);
  const qiDensity = getLocalQiMultiplier(p, world.sect.buildings);

  // Avatar & Posture
  const sprite = getSprite(getPlayerSpriteKey(p.origin, p.posture ?? 'idle'));
  const postureLabel = getPostureLabel(p.posture ?? 'idle', p.meditating);
  h.avatarFrame.title = `Tư thế hiện tại: ${postureLabel}`;
  const avatarSrc = sprite?.portraitDataUrl ?? '';
  if (avatarSrc !== h.lastAvatarSrc) {
    h.lastAvatarSrc = avatarSrc;
    if (avatarSrc) {
      h.avatarImg.src = avatarSrc;
      h.avatarImg.style.display = 'block';
      h.avatarFallback.style.display = 'none';
    } else {
      h.avatarImg.style.display = 'none';
      h.avatarFallback.style.display = 'inline-flex';
    }
  }
  if (p.name !== h.lastPlayerName) {
    h.lastPlayerName = p.name;
    h.playerName.textContent = p.name;
    h.avatarImg.alt = p.name;
  }

  h.realmBadge.textContent = realm.fullName;
  h.realmBadge.style.borderColor = realm.auraColor;
  h.realmBadge.style.color = realm.auraColor;
  h.postureBadge.textContent = postureLabel;
  h.sprintMode.textContent = p.isSprinting ? 'Chạy nhanh' : 'Đi bộ';

  // Bars & Resources
  h.hpVal.textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
  h.hpFill.style.width = `${hpPct}%`;
  h.qiVal.textContent = `${Math.floor(p.qi)}/${p.maxQi}`;
  h.qiFill.style.width = `${qiPct}%`;
  h.tuViVal.textContent = `${Math.floor(p.tuVi)}/${realm.tuViRequired}`;
  h.tuViFill.style.width = `${tuViPct}%`;

  h.silverVal.textContent = String(p.silver);
  h.stonesVal.textContent = String(p.spiritStones);
  h.weightVal.textContent = `${weight}/${p.maxCarryWeight + warehouseBonus}kg`;

  // Quick action buttons (toggle classes & labels in-place)
  h.btnBreak.classList.toggle('primary', canBreak);
  h.btnBreakLabel.textContent = canBreak ? `Đột Phá ${chancePct}%` : '[B] Đột Phá';
  h.btnMeditate.classList.toggle('active', p.meditating);
  h.btnSit.classList.toggle('active', p.sitting && !p.meditating);

  // Top-center zone chip
  h.zoneName.textContent = zone.name;
  h.zoneName.style.color = zone.accentColor;
  h.qiDensity.textContent = `${qiDensity}x`;
  h.blackBookChip.style.display = p.hasBlackBook ? 'inline-flex' : 'none';
  if (world.sect.founded) {
    h.sectChip.style.display = 'inline-flex';
    h.sectName.textContent = world.sect.name;
  } else {
    h.sectChip.style.display = 'none';
  }

  // Trial stage banner
  const stageObj = world.activeTrial
    ? TRIAL_STAGES.find((s) => s.id === world.activeTrial!.stageId)
    : null;
  if (world.activeTrial && stageObj) {
    h.stageBanner.style.display = 'flex';
    h.stageText.innerHTML = `<b>${escHtml(stageObj.name)}</b> — Đợt ${world.activeTrial.currentWave + 1}/${world.activeTrial.totalWaves}${world.activeTrial.completed ? ' (ĐÃ THÔNG QUAN)' : ''}`;
  } else {
    h.stageBanner.style.display = 'none';
  }

  // Target info card (persistent DOM, updated in-place)
  let showTarget = false;
  if (world.selectedTarget) {
    h.targetCard.style.top = world.activeTrial ? '88px' : '48px';
    if (world.selectedTarget.kind === 'enemy') {
      const e = world.enemies.find((it) => it.id === world.selectedTarget!.id && it.state !== 'dead');
      if (e) {
        showTarget = true;
        const ePct = Math.max(0, Math.round((e.hp / Math.max(1, e.maxHp)) * 100));
        h.targetCard.style.borderColor = '#ff6b6b';
        h.targetTitle.style.color = '#ffd5d5';
        h.targetTitle.textContent = e.name;
        h.targetSub.textContent = e.realmLabel;
        h.btnTalkTarget.style.display = 'none';
        h.targetBarWrap.style.display = 'block';
        h.targetHpFill.style.width = `${ePct}%`;
        h.targetHpText.textContent = `${Math.ceil(e.hp)} / ${e.maxHp} HP`;
      }
    } else if (world.selectedTarget.kind === 'npc') {
      const n = world.npcs.find((it) => it.id === world.selectedTarget!.id);
      if (n) {
        showTarget = true;
        h.targetCard.style.borderColor = 'var(--gold)';
        h.targetTitle.style.color = n.color;
        h.targetTitle.textContent = n.name;
        h.targetSub.textContent = `${getRealm(n.realmIndex).fullName} • Hảo cảm ${n.affinity}`;
        h.btnTalkTarget.style.display = 'inline-flex';
        h.targetBarWrap.style.display = 'none';
      }
    } else {
      const r = world.resources.find((it) => it.id === world.selectedTarget!.id && it.amount > 0);
      if (r) {
        showTarget = true;
        h.targetCard.style.borderColor = 'var(--jade)';
        h.targetTitle.style.color = r.color;
        h.targetTitle.textContent = r.label;
        h.targetSub.textContent = `Trữ lượng: ${r.amount}/${r.maxAmount}`;
        h.btnTalkTarget.style.display = 'none';
        h.targetBarWrap.style.display = 'none';
      }
    }
  }
  h.targetCard.style.display = showTarget ? 'block' : 'none';

  // Top-right minimap header & action grid
  const coordStr = `${Math.round(p.x)},${Math.round(p.y)}`;
  h.minimapTitle.textContent = `${zone.name} (${coordStr})`;
  h.minimapTitle.title = `${zone.name} (${coordStr})`;

  h.btnAuto.classList.toggle('active', p.autoCombat);
  h.btnAutoLabel.textContent = p.autoCombat ? 'Auto: Bật' : '[Q] Auto';
  h.btnSprint.classList.toggle('active', p.isSprinting);
  h.btnSprintLabel.textContent = p.isSprinting ? 'Chạy [Shift]' : 'Đi Bộ';
  h.btnMobile.classList.toggle('active', mobileEnabled);
  h.btnBgm.classList.toggle('active', world.sound.bgmPlaying);

  // Skill slots (rebuild slot artwork only if equippedSkills changed; cooldowns patched smoothly)
  const skillsSig = p.equippedSkills.join('|');
  const skillsChanged = skillsSig !== h.lastSkillsSig;
  if (skillsChanged) {
    h.lastSkillsSig = skillsSig;
  }

  for (let slot = 0; slot < 4; slot++) {
    const slotUi = h.skillSlots[slot];
    const sid = p.equippedSkills[slot];
    const sk = sid ? SKILL_BY_ID[sid] : null;
    const cd = sid ? p.skillCooldowns[sid] ?? 0 : 0;

    if (skillsChanged) {
      if (sk) {
        slotUi.el.style.borderColor = sk.color;
        slotUi.el.title = `${sk.name} (${sk.qiCost} khí, hồi ${sk.cooldown}s): ${sk.description}`;
        slotUi.img.src = getSkillIconSrc(sk.id);
        slotUi.img.style.display = 'block';
        slotUi.emptyTxt.style.display = 'none';
        slotUi.cost.textContent = String(sk.qiCost);
        slotUi.cost.style.display = 'block';
      } else {
        slotUi.el.style.borderColor = '';
        slotUi.el.title = 'Ô võ kỹ trống';
        slotUi.img.style.display = 'none';
        slotUi.emptyTxt.style.display = 'block';
        slotUi.cost.style.display = 'none';
      }
    }

    if (cd > 0.05) {
      slotUi.cd.style.display = 'flex';
      slotUi.cd.textContent = cd.toFixed(1);
    } else {
      slotUi.cd.style.display = 'none';
    }
  }

  // Bag count badge inside static Menu button
  h.bagCount.textContent = String(p.inventory.length);
}
