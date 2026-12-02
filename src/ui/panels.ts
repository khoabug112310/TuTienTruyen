import { MATERIALS } from '../data/materials';
import { getRealm, REALMS } from '../data/realms';
import { SKILLS } from '../data/skills';
import { TRIAL_STAGES, ZONE_BY_ID, ZONES } from '../data/world';
import { getSprite } from '../engine/assetLoader';
import { getEffectivePlayerStats } from '../engine/combat';
import { getBreakthroughChance, getLocalQiMultiplier } from '../engine/cultivation';
import {
  getCarryWeight,
  getMarketBuyPrice,
  getMarketSellPrice,
} from '../engine/economy';
import {
  BUILDING_KIND_LABELS,
  ELEMENT_LABELS,
  previewPhysicsSimulation,
} from '../engine/physicsCraft';
import { getPlayerSpriteKey } from '../engine/renderer';
import { GamePanelTab, GameWorldState } from '../engine/worldState';
import { BuildingKind, CraftParams, CraftProcess, EquipSlot, Item, NPC, SaveData } from '../types/game';
import { getEquipSlotIconSrc, getItemIconSrc, getSkillIcon, uiIcon, UiIconName } from './icons';
import { escHtml } from './startScreen';

export class PanelsUI {
  private container: HTMLElement;
  public activeTab: GamePanelTab | null = null;
  private inventoryFilter: 'all' | 'material' | 'equip' | 'consumable' = 'all';
  private selectedCraftUids: string[] = [];
  private craftParams: CraftParams = {
    process: 'forge',
    temperature: 950,
    pressure: 45,
    duration: 20,
  };
  private selectedBuildingKind: BuildingKind = 'spirit_array';
  private selectedBuildUids: string[] = [];
  private marketCompareZone = 'bat_da_thanh';

  constructor(container: HTMLElement) {
    this.container = container;
  }

  public open(tab: GamePanelTab, world: GameWorldState): void {
    this.activeTab = tab;
    this.render(world);
    const closeBtn = this.container.querySelector('#panel-close-btn') as HTMLElement | null;
    closeBtn?.focus();
  }

  public close(): void {
    this.activeTab = null;
    this.container.innerHTML = '';
  }

  public render(world: GameWorldState): void {
    if (!this.activeTab) {
      this.container.innerHTML = '';
      return;
    }

    const tabs: Array<{ id: GamePanelTab; icon: UiIconName; label: string }> = [
      { id: 'character', icon: 'user', label: 'Nhân Vật & Võ Kỹ' },
      { id: 'inventory', icon: 'bag', label: 'Hành Trang' },
      { id: 'craft', icon: 'flame', label: 'Lò Vật Lý' },
      { id: 'market', icon: 'scale', label: 'Thương Phường' },
      { id: 'sect', icon: 'sect', label: 'Tông Môn' },
      { id: 'trials', icon: 'swords', label: 'Bí Cảnh Ải' },
      { id: 'story', icon: 'scroll', label: 'Cốt Truyện & Cài Đặt' },
    ];
    const currentTab = tabs.find((t) => t.id === this.activeTab) ?? tabs[0];
    const realm = getRealm(world.player.realmIndex);

    this.container.innerHTML = `
      <div class="panel-backdrop" id="panel-backdrop">
        <div class="panel-window">
          <aside class="panel-sidebar">
            <div class="panel-sidebar-head">
              <div class="panel-sidebar-brand">CÀN KHÔN CÁC</div>
              <div class="panel-sidebar-sub">${escHtml(world.player.name)} • ${escHtml(realm.fullName)}</div>
            </div>
            <nav class="panel-nav-list">
              ${tabs
                .map(
                  (t) => `
                <button class="panel-nav-btn ${this.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">
                  ${uiIcon(t.icon, 14)} <span>${t.label}</span>
                </button>
              `,
                )
                .join('')}
            </nav>
          </aside>
          <div class="panel-main">
            <div class="panel-topbar">
              <div style="display:flex; align-items:center; gap:8px;">
                <span style="color:var(--gold-bright); display:inline-flex;">${uiIcon(currentTab.icon, 16)}</span>
                <span style="font-size:14px; font-weight:700; color:var(--gold-bright);">${currentTab.label}</span>
              </div>
              <div style="display:flex; align-items:center; gap:12px; font-size:11.5px;">
                <span style="color:var(--gold-bright); display:inline-flex; align-items:center; gap:4px;">${uiIcon('coin', 12)} <b>${world.player.silver}</b></span>
                <span style="color:var(--jade-bright); display:inline-flex; align-items:center; gap:4px;">${uiIcon('crystal', 12)} <b>${world.player.spiritStones}</b></span>
                <button class="panel-close" id="panel-close-btn">${uiIcon('close', 13)} Đóng [ESC]</button>
              </div>
            </div>
            <div class="panel-body" id="panel-body-content">
              ${this.renderBody(world)}
            </div>
          </div>
        </div>
      </div>
    `;

    this.container.querySelector('#panel-close-btn')?.addEventListener('click', () => this.close());
    this.container.querySelector('#panel-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });
    this.container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.getAttribute('data-tab') as GamePanelTab;
        this.render(world);
      });
    });

    this.bindBodyEvents(world);
  }

  private renderBody(world: GameWorldState): string {
    switch (this.activeTab) {
      case 'character':
        return this.renderCharacterTab(world);
      case 'inventory':
        return this.renderInventoryTab(world);
      case 'craft':
        return this.renderCraftTab(world);
      case 'market':
        return this.renderMarketTab(world);
      case 'sect':
        return this.renderSectTab(world);
      case 'trials':
        return this.renderTrialsTab(world);
      case 'story':
        return this.renderStoryTab(world);
      default:
        return '';
    }
  }

  private renderCharacterTab(world: GameWorldState): string {
    const p = world.player;
    const realm = getRealm(p.realmIndex);
    const nextRealm = REALMS[p.realmIndex + 1];
    const eff = getEffectivePlayerStats(p);
    const qiMult = getLocalQiMultiplier(p, world.sect.buildings);
    const chance = Math.round(getBreakthroughChance(p) * 100);
    const tuViPct = Math.min(100, Math.round((p.tuVi / Math.max(1, realm.tuViRequired)) * 100));
    const sprite = getSprite(getPlayerSpriteKey(p.origin));

    const equipSlots: Array<{ slot: EquipSlot; label: string; icon: UiIconName }> = [
      { slot: 'weapon', label: 'Binh Khí', icon: 'swords' },
      { slot: 'armor', label: 'Hộ Giáp', icon: 'shield' },
      { slot: 'artifact', label: 'Pháp Bảo', icon: 'spark' },
    ];

    return `
      <div class="char-sheet-layout">
        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('user', 14)} ${escHtml(p.name)}</span>
            <span class="realm-badge" style="border-color:${realm.auraColor}; color:${realm.auraColor};">
              ${escHtml(realm.fullName)}
            </span>
          </div>

          <div class="char-showcase-stage">
            <div class="char-pedestal" style="border-color:${realm.auraColor};"></div>
            ${
              sprite
                ? `<img class="char-showcase-img" src="${sprite.fullDataUrl}" alt="${escHtml(p.name)}" />`
                : `<div style="color:var(--paper-dim);">Đang tải hình nhân vật...</div>`
            }
            ${
              p.hasBlackBook
                ? `<span class="prop-pill" style="position:absolute; top:8px; left:8px; color:var(--gold-bright); border-color:var(--gold); background:rgba(12,17,23,0.88);">
                    ${uiIcon('book', 11)} Vô Tự Hắc Thư
                  </span>`
                : ''
            }
          </div>

          <div style="font-size:10.5px; font-weight:700; color:var(--gold-bright); margin-bottom:6px;">
            Trang Bị Đang Mang
          </div>
          <div class="equip-rack-grid">
            ${equipSlots
              .map(({ slot, label }) => {
                const eq = p.equipped[slot];
                const statSummary = eq
                  ? [
                      eq.stats.atk ? `+${eq.stats.atk} Công` : '',
                      eq.stats.def ? `+${eq.stats.def} Thủ` : '',
                      eq.stats.maxHp ? `+${eq.stats.maxHp} HP` : '',
                      eq.stats.maxQi ? `+${eq.stats.maxQi} Khí` : '',
                      eq.stats.qiGainBonus ? `+${Math.round(eq.stats.qiGainBonus * 100)}% Tụ Linh` : '',
                      eq.stats.critChance ? `+${Math.round(eq.stats.critChance * 100)}% Bạo` : '',
                    ]
                      .filter(Boolean)
                  : [];
                const tip = eq
                  ? `${eq.name} (${eq.rarity})${statSummary.length ? ' • ' + statSummary.join(', ') : ''} — ${eq.description}`
                  : `${label}: Chưa trang bị (nhấp Trang Bị trong Hành Trang)`;
                const iconSrc = eq ? getItemIconSrc(eq) : getEquipSlotIconSrc(slot);
                return `
                  <div class="equip-visual-slot" style="${eq ? `border-color:${eq.color};` : ''}" title="${escHtml(tip)}">
                    <div class="equip-art-box ${eq ? '' : 'empty'}" style="${eq ? `border-color:${eq.color};` : ''}">
                      <img src="${iconSrc}" alt="${escHtml(eq?.name ?? label)}" />
                    </div>
                    <div style="font-size:9px; color:var(--paper-dim);">${label}</div>
                    ${
                      eq
                        ? `<div style="font-weight:700; color:${eq.color}; font-size:9.5px; max-width:74px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escHtml(eq.name)}</div>
                           <div style="font-size:9px; color:var(--jade-bright);">${escHtml(statSummary[0] ?? eq.rarity)}</div>
                           <button class="btn-ink crimson sm" data-unequip-slot="${slot}">Tháo</button>`
                        : `<div style="font-size:9px; color:var(--paper-dim);">Trống</div>`
                    }
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('spark', 14)} Thuộc Tính &amp; Tiến Độ Tu Vi</span>
            <span style="font-size:11px; color:var(--jade-bright);">Linh khí tại chỗ: ${qiMult}x</span>
          </div>

          <div class="stat-grid">
            <div class="stat-tile">
              <div class="stat-tile-label">Khí Huyết (HP)</div>
              <div class="stat-tile-val" style="color:#f07575;">${Math.ceil(p.hp)} / ${p.maxHp}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Nguyên Khí (MP)</div>
              <div class="stat-tile-val" style="color:#6bb4f5;">${Math.floor(p.qi)} / ${p.maxQi}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Công Kích</div>
              <div class="stat-tile-val" style="color:var(--gold-bright);">${eff.atk}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Phòng Thủ</div>
              <div class="stat-tile-val">${eff.def}</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Tỷ Lệ Bạo Kích</div>
              <div class="stat-tile-val">${Math.round(eff.critChance * 100)}%</div>
            </div>
            <div class="stat-tile">
              <div class="stat-tile-label">Thân Pháp (Tốc Độ)</div>
              <div class="stat-tile-val">${eff.moveSpeed}</div>
            </div>
          </div>

          <div style="padding:10px; border-radius:8px; background:rgba(8,12,16,0.58); border:1px solid rgba(255,255,255,0.07); margin-bottom:10px;">
            <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:5px;">
              <span>Tiến Độ Tu Vi (${escHtml(realm.fullName)} → <b>${nextRealm ? escHtml(nextRealm.fullName) : 'Đỉnh Phong'}</b>)</span>
              <b style="color:var(--jade-bright);">${Math.floor(p.tuVi)} / ${realm.tuViRequired} (${tuViPct}%)</b>
            </div>
            <div class="bar-track" style="height:9px; margin-bottom:8px;">
              <div class="bar-fill bar-tuvi" style="width:${tuViPct}%"></div>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
              <span style="font-size:11.5px; color:var(--paper-dim);">Tỷ lệ đột phá hiện tại: <b style="color:var(--gold-bright);">${chance}%</b></span>
              <div style="display:flex; gap:7px;">
                <button id="tab-btn-breakthrough" class="btn-ink primary">${uiIcon('bolt', 13)} Đột Phá Cảnh Giới</button>
                <button id="tab-btn-meditate" class="btn-ink jade">${uiIcon('lotus', 13)} ${p.meditating ? 'Dừng Tọa Thiền' : 'Tọa Thiền'}</button>
              </div>
            </div>
          </div>

          <div style="display:flex; gap:14px; font-size:11.5px; color:var(--paper-dim); margin-bottom:10px; flex-wrap:wrap;">
            <span>Địch đã hạ: <b style="color:var(--paper);">${p.enemiesDefeated}</b></span>
            <span>Vật phẩm đã luyện: <b style="color:var(--paper);">${p.itemsCrafted}</b></span>
            <span>Giao thương hoàn tất: <b style="color:var(--paper);">${p.tradesCompleted}</b></span>
          </div>

          <div>
            <div style="font-size:11.5px; color:var(--gold); font-weight:700; margin-bottom:4px;">Đan Hiệu &amp; Hộ Thuẫn Đang Hoạt Động</div>
            ${
              p.buffs.length === 0
                ? `<div style="font-size:11px; color:var(--paper-dim);">Không có hiệu ứng đang kích hoạt.</div>`
                : p.buffs
                    .map(
                      (b) =>
                        `<span class="prop-pill" style="color:var(--jade-bright);">${escHtml(b.name)} (${Math.ceil(b.remainingSec)}s)</span>`,
                    )
                    .join('')
            }
          </div>
        </div>
      </div>

      <div class="ink-box" style="margin-top:12px;">
        <div class="section-header">
          <span class="section-title-left">${uiIcon('swords', 14)} Hệ Thống Võ Kỹ (Gắn tối đa 4 ô phím 1–4)</span>
          <span style="font-size:11px; color:var(--paper-dim);">Đã gắn ${p.equippedSkills.length}/4 ô</span>
        </div>
        <div class="grid-2">
          ${SKILLS.map((sk) => {
            const unlocked = p.unlockedSkills.includes(sk.id);
            const equipped = p.equippedSkills.includes(sk.id);
            const reqRealm = getRealm(sk.requiredRealmIndex);
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:9px; border-radius:7px; background:rgba(8,12,16,0.58); border:1px solid ${equipped ? sk.color : 'rgba(255,255,255,0.08)'};">
                <div style="display:flex; align-items:center; gap:10px; min-width:0;">
                  <div style="width:36px; height:36px; border-radius:6px; border:1px solid ${sk.color}; background:#090e13; overflow:hidden; flex-shrink:0;">
                    ${getSkillIcon(sk.id, 34)}
                  </div>
                  <div style="min-width:0;">
                    <div style="font-weight:700; color:${sk.color};">${escHtml(sk.name)} (${ELEMENT_LABELS[sk.element]})</div>
                    <div style="font-size:11px; color:var(--paper-dim); line-height:1.35;">${escHtml(sk.description)}</div>
                    <div style="font-size:10.5px; color:var(--gold); margin-top:2px;">
                      Khí: ${sk.qiCost} • Hồi: ${sk.cooldown}s • Mở ở: ${escHtml(reqRealm.fullName)}
                    </div>
                  </div>
                </div>
                ${
                  unlocked
                    ? `<button class="btn-ink ${equipped ? 'active' : ''} sm" data-toggle-skill="${sk.id}">${equipped ? 'Đang Gắn' : 'Gắn Ô'}</button>`
                    : `<span style="font-size:11px; color:var(--paper-dim); white-space:nowrap;">Chưa mở</span>`
                }
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="ink-box" style="margin-top:10px;">
        <div class="section-header">
          <span class="section-title-left">${uiIcon('compass', 14)} Dịch Chuyển Nhanh ${ZONES.length} Khu Vực</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">
          ${ZONES.map(
            (z) => `
            <button class="btn-ink sm ${p.zoneId === z.id ? 'active' : ''}" data-tp-zone="${z.id}">
              ${uiIcon('pin', 12)} ${escHtml(z.name)} (${z.ambientQiDensity}x • Cấp ${z.dangerLevel})
            </button>
          `,
          ).join('')}
        </div>
      </div>
    `;
  }

  private renderInventoryTab(world: GameWorldState): string {
    const p = world.player;
    const weight = getCarryWeight(p);
    const warehouseBonus = world.sect.buildings.reduce((s, b) => s + b.storageBonus, 0);
    const filteredItems = p.inventory.filter((it) => {
      if (this.inventoryFilter === 'material') return it.category === 'material';
      if (this.inventoryFilter === 'equip') return Boolean(it.equipSlot);
      if (this.inventoryFilter === 'consumable') return Boolean(it.isConsumable);
      return true;
    });
    const filterButtons: Array<{ id: 'all' | 'material' | 'equip' | 'consumable'; label: string }> = [
      { id: 'all', label: `Tất cả (${p.inventory.length})` },
      { id: 'material', label: 'Nguyên liệu' },
      { id: 'equip', label: 'Trang bị' },
      { id: 'consumable', label: 'Đan & Phù' },
    ];

    return `
      <div class="ink-box" style="margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="display:inline-flex; align-items:center; gap:6px;">
          ${uiIcon('weight', 14)} Trọng lượng hành trang: <b>${weight} / ${p.maxCarryWeight + warehouseBonus} kg</b>
        </span>
        <span style="display:inline-flex; align-items:center; gap:14px;">
          <span style="color:var(--gold-bright); display:inline-flex; align-items:center; gap:4px;">${uiIcon('coin', 13)} <b>${p.silver} lượng</b></span>
          <span style="color:var(--jade-bright); display:inline-flex; align-items:center; gap:4px;">${uiIcon('crystal', 13)} <b>${p.spiritStones} linh thạch</b></span>
        </span>
      </div>

      <div class="filter-pills">
        ${filterButtons
          .map(
            (fb) =>
              `<button class="btn-ink sm ${this.inventoryFilter === fb.id ? 'active' : ''}" data-inv-filter="${fb.id}">${fb.label}</button>`,
          )
          .join('')}
      </div>

      <div class="inv-icon-grid">
        ${
          filteredItems.length === 0
            ? `<div class="ink-box">Không có vật phẩm nào trong nhóm này.</div>`
            : filteredItems
                .map((it) => {
                  const primaryStat = it.stats.atk
                    ? `Công +${it.stats.atk}`
                    : it.stats.def
                      ? `Thủ +${it.stats.def}`
                      : it.stats.tuViGain
                        ? `+${it.stats.tuViGain} Tu Vi`
                        : it.stats.healHp
                          ? `+${it.stats.healHp} HP`
                          : `Linh ${Math.round(it.props.qiDensity)} • Sạch ${Math.round(it.props.purity)}%`;
                  const fullTooltip = `${it.name} (${it.rarity}) — ${it.description} | Cứng ${Math.round(it.props.hardness)}, Dẫn ${Math.round(it.props.conductivity)}, Linh ${Math.round(it.props.qiDensity)}, Sạch ${Math.round(it.props.purity)}%, Độc ${Math.round(it.props.toxicity)}%, Nhiệt ${Math.round(it.props.thermalPoint)}°C`;
                  return `
          <div class="inv-visual-card" style="border-color:${it.color};" title="${escHtml(fullTooltip)}">
            <div class="inv-art-box" style="border-color:${it.color};">
              <img src="${getItemIconSrc(it)}" alt="${escHtml(it.name)}" />
              <span class="inv-qty-badge">×${it.quantity}</span>
            </div>
            <div style="min-width:0; flex:1;">
              <div style="font-weight:700; color:${it.color}; font-size:10.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${escHtml(it.name)}
              </div>
              <div style="font-size:9px; color:var(--paper-dim); margin:1px 0 4px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                ${escHtml(it.rarity)} • ${escHtml(primaryStat)}
              </div>
              <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
                <span style="font-size:9px; color:var(--gold);">${it.baseValue}đ</span>
                ${
                  it.equipSlot
                    ? `<button class="btn-ink jade sm" data-use-item="${it.uid}">Trang Bị</button>`
                    : it.isConsumable
                      ? `<button class="btn-ink primary sm" data-use-item="${it.uid}">Dùng</button>`
                      : ''
                }
              </div>
            </div>
          </div>`;
                })
                .join('')
        }
      </div>
    `;
  }

  private renderCraftTab(world: GameWorldState): string {
    const p = world.player;
    this.selectedCraftUids = this.selectedCraftUids.filter((uid) =>
      p.inventory.some((i) => i.uid === uid),
    );
    const selectedItems = this.selectedCraftUids
      .map((uid) => p.inventory.find((i) => i.uid === uid))
      .filter((i): i is Item => Boolean(i));

    const sim = previewPhysicsSimulation(selectedItems, this.craftParams);
    const craftables = p.inventory.filter((i) => i.category === 'material' || i.category === 'pill');

    return `
      <div class="ink-box" style="margin-bottom:10px; border-color:var(--gold);">
        <div style="font-weight:700; color:var(--gold-bright); margin-bottom:4px; display:flex; align-items:center; gap:6px;">
          ${uiIcon('flame', 14)} Lò Luyện Vật Lý Tự Do — Không Công Thức Cố Định
        </div>
        <div style="font-size:11.5px; color:var(--paper-dim);">
          Phối 1–4 vật liệu bất kỳ rồi điều chỉnh Nhiệt Độ, Áp Suất và Thời Gian. Kết quả sinh ra trực tiếp từ Nhiệt Điểm, Độ Cứng, Dẫn Khí, Độc Tính và Tương Sinh/Tương Khắc Ngũ Hành.
        </div>
      </div>

      <div class="grid-2">
        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('bag', 14)} Chọn Nguyên Liệu (${selectedItems.length}/4)</span>
          </div>
          <div style="max-height:290px; overflow-y:auto; display:flex; flex-direction:column; gap:5px;">
            ${
              craftables.length === 0
                ? `<div style="color:var(--paper-dim);">Chưa có nguyên liệu. Hãy ra bản đồ thu hoạch tài nguyên!</div>`
                : craftables
                    .map((it) => {
                      const chosen = this.selectedCraftUids.includes(it.uid);
                      return `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-radius:6px; background:${chosen ? 'rgba(217,164,65,0.2)' : 'rgba(8,12,16,0.55)'}; border:1px solid ${chosen ? 'var(--gold)' : 'rgba(255,255,255,0.07)'};">
                      <div>
                        <span style="font-weight:700; color:${it.color};">${escHtml(it.name)} (×${it.quantity})</span>
                        <div style="font-size:10.5px; color:var(--paper-dim);">
                          Nhiệt ${Math.round(it.props.thermalPoint)}°C • Cứng ${Math.round(it.props.hardness)} • Dẫn ${Math.round(it.props.conductivity)} • Độc ${Math.round(it.props.toxicity)}%
                        </div>
                      </div>
                      <button class="btn-ink ${chosen ? 'crimson' : 'jade'} sm" data-craft-toggle="${it.uid}">
                        ${chosen ? 'Bỏ Ra' : 'Nạp Lò'}
                      </button>
                    </div>`;
                    })
                    .join('')
            }
          </div>
        </div>

        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('flame', 14)} Thông Số Vật Lý &amp; Mô Phỏng</span>
          </div>

          <div style="display:flex; gap:6px; margin-bottom:10px;">
            ${(
              [
                ['forge', 'swords', 'Nung & Rèn'],
                ['alchemy', 'flame', 'Luyện Đan'],
                ['inscribe', 'scroll', 'Khắc Phù'],
              ] as Array<[CraftProcess, UiIconName, string]>
            )
              .map(
                ([proc, icon, label]) => `
              <button class="btn-ink ${this.craftParams.process === proc ? 'primary' : ''}" data-craft-proc="${proc}" style="flex:1;">
                ${uiIcon(icon, 13)} ${label}
              </button>
            `,
              )
              .join('')}
          </div>

          <div style="margin-bottom:8px;">
            <label style="display:flex; justify-content:space-between; font-size:11.5px;">
              <span>Nhiệt Độ Lò (Hỏa Hầu)</span>
              <b id="craft-temp-val">${this.craftParams.temperature}°C</b>
            </label>
            <input id="craft-temp-slider" type="range" min="150" max="1950" step="25" value="${this.craftParams.temperature}" style="width:100%;" />
          </div>

          <div style="margin-bottom:8px;">
            <label style="display:flex; justify-content:space-between; font-size:11.5px;">
              <span>Áp Suất Nguyên Khí</span>
              <b id="craft-press-val">${this.craftParams.pressure}%</b>
            </label>
            <input id="craft-press-slider" type="range" min="10" max="100" step="5" value="${this.craftParams.pressure}" style="width:100%;" />
          </div>

          <div style="margin-bottom:10px;">
            <label style="display:flex; justify-content:space-between; font-size:11.5px;">
              <span>Thời Gian Tụ Luyện</span>
              <b id="craft-dur-val">${this.craftParams.duration}s</b>
            </label>
            <input id="craft-dur-slider" type="range" min="5" max="60" step="5" value="${this.craftParams.duration}" style="width:100%;" />
          </div>

          <div id="craft-preview-box" style="padding:9px; border-radius:7px; background:rgba(8,12,16,0.65); border:1px solid rgba(217,164,65,0.3); font-size:12px; line-height:1.55;">
            <div><b>Dự báo:</b> <span style="color:var(--gold-bright);">${escHtml(sim.estimatedTitle)}</span></div>
            <div>Ngũ Hành: <b>${escHtml(sim.harmonyLabel)}</b> (${sim.harmonyScore >= 0 ? '+' : ''}${sim.harmonyScore}) • Chủ đạo: <b>${ELEMENT_LABELS[sim.dominantElement]}</b></div>
            <div>Khớp Nhiệt: <b>${Math.round(sim.thermalEfficiency * 100)}%</b> • Tinh Khiết: <b style="color:var(--jade-bright);">${sim.projectedPurity}%</b> • Độc Tính: <b style="color:${sim.projectedToxicity >= 45 ? '#d084ff' : 'var(--paper)'};">${sim.projectedToxicity}%</b></div>
            <div>Rủi Ro Nổ Lò: <b style="color:${sim.backlashRisk > 0.4 ? '#ff6b6b' : 'var(--jade-bright)'};">${Math.round(sim.backlashRisk * 100)}%</b></div>
            <div style="font-size:11px; color:var(--paper-dim); margin-top:3px;">${escHtml(sim.summary)}</div>
          </div>

          <button id="btn-execute-craft" class="btn-ink primary" style="width:100%; margin-top:10px; padding:9px;" ${selectedItems.length === 0 ? 'disabled' : ''}>
            ${uiIcon('flame', 14)} Khai Lò Luyện Chế
          </button>
        </div>
      </div>

      <div class="ink-box" style="margin-top:10px;">
        <div class="section-header">
          <span class="section-title-left">${uiIcon('book', 14)} Sổ Tay Tự Khám Phá (${p.discoveredNotes.length} ghi chép)</span>
        </div>
        ${
          p.discoveredNotes.length === 0
            ? `<div style="font-size:11.5px; color:var(--paper-dim);">Chưa có ghi chép nào. Mọi lần thử nghiệm thành công của bạn sẽ được lưu lại tại đây.</div>`
            : `<div class="grid-3">${p.discoveredNotes
                .slice(0, 9)
                .map(
                  (n) => `
              <div style="padding:7px; border-radius:6px; background:rgba(8,12,16,0.55); font-size:11px; border:1px solid rgba(255,255,255,0.06);">
                <div style="font-weight:700; color:var(--gold-bright);">${escHtml(n.outcomeName)}</div>
                <div style="color:var(--paper-dim);">${escHtml(n.inputNames.join(' + '))}</div>
                <div style="color:var(--jade-bright);">${n.temperature}°C • Áp ${n.pressure}% • Tinh khiết ${n.purity}%</div>
              </div>`,
                )
                .join('')}</div>`
        }
      </div>
    `;
  }

  private renderMarketTab(world: GameWorldState): string {
    const p = world.player;
    const localMarket = world.markets[p.zoneId];
    const compareMarket = world.markets[this.marketCompareZone as keyof typeof world.markets] ?? localMarket;
    const zone = ZONE_BY_ID[p.zoneId];
    const tradeBonus = world.sect.buildings.reduce((s, b) => s + b.tradeBonus, 0);

    return `
      <div class="ink-box" style="margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <span style="display:inline-flex; align-items:center; gap:6px;">
          ${uiIcon('scale', 14)} Thương Phường tại <b>${escHtml(zone.name)}</b> — Giá cả biến động theo lượng hàng tồn kho thực tế
        </span>
        <div style="display:flex; gap:6px; align-items:center;">
          <span style="font-size:11.5px;">So sánh giá với:</span>
          <select id="market-compare-select" style="background:#0f161c; color:var(--paper); border:1px solid var(--gold); padding:4px 8px; border-radius:5px;">
            ${ZONES.map((z) => `<option value="${z.id}" ${z.id === this.marketCompareZone ? 'selected' : ''}>${escHtml(z.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="grid-2">
        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('coin', 14)} Mua Nguyên Liệu Địa Phương</span>
          </div>
          <div style="max-height:330px; overflow-y:auto; display:flex; flex-direction:column; gap:5px;">
            ${MATERIALS.slice(0, 18)
              .map((m) => {
                const stock = localMarket.stock[m.id] ?? 0;
                const price = getMarketBuyPrice(localMarket, m.id, m.baseValue);
                const otherPrice = getMarketBuyPrice(compareMarket, m.id, m.baseValue);
                const mult = localMarket.priceMultiplier[m.id] ?? 1;
                return `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-radius:6px; background:rgba(8,12,16,0.55); border:1px solid rgba(255,255,255,0.06);">
                    <div>
                      <span style="font-weight:700; color:${m.color};">${escHtml(m.name)}</span>
                      <div style="font-size:10.5px; color:var(--paper-dim);">
                        Tồn: ${stock} • Hệ số: <b style="color:${mult > 1.25 ? '#ff7b7b' : mult < 0.85 ? '#5ce0b5' : 'var(--paper)'};">${mult}x</b> • Ở ${escHtml(ZONE_BY_ID[compareMarket.zoneId].name)}: ${otherPrice}đ
                      </div>
                    </div>
                    <button class="btn-ink primary sm" data-buy-mat="${m.id}" ${stock <= 0 || p.silver < price ? 'disabled' : ''}>
                      Mua ${price}đ
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>

        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('scale', 14)} Bán Hàng &amp; Bày Sạp Tự Động</span>
            <span style="font-size:11px; color:var(--gold-bright);">Thu từ sạp: ${world.stall.totalSalesSilver} lượng</span>
          </div>

          <div style="max-height:205px; overflow-y:auto; display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
            ${
              p.inventory.length === 0
                ? `<div style="color:var(--paper-dim);">Túi đồ trống.</div>`
                : p.inventory
                    .map((it) => {
                      const sellPrice = getMarketSellPrice(localMarket, it, tradeBonus);
                      const stallDefault = Math.round(sellPrice * 1.25);
                      return `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; padding:6px 8px; border-radius:6px; background:rgba(8,12,16,0.55); border:1px solid rgba(255,255,255,0.06);">
                      <div>
                        <span style="font-weight:700; color:${it.color};">${escHtml(it.name)} ×${it.quantity}</span>
                        <div style="font-size:10.5px; color:var(--paper-dim);">Thu mua: ${sellPrice}đ/món • Tinh khiết ${Math.round(it.props.purity)}%</div>
                      </div>
                      <div style="display:flex; gap:4px;">
                        <button class="btn-ink sm" data-sell-uid="${it.uid}">Bán ${sellPrice}đ</button>
                        <button class="btn-ink jade sm" data-stall-uid="${it.uid}" data-stall-price="${stallDefault}">Bày Sạp ${stallDefault}đ</button>
                      </div>
                    </div>`;
                    })
                    .join('')
            }
          </div>

          <div style="border-top:1px solid rgba(255,255,255,0.08); padding-top:8px;">
            <div style="font-weight:700; font-size:12px; color:var(--gold); margin-bottom:4px;">Hàng Đang Bày Trên Sạp (NPC đi ngang sẽ tự mua):</div>
            ${
              world.stall.listings.length === 0
                ? `<div style="font-size:11px; color:var(--paper-dim);">Chưa bày món nào.</div>`
                : world.stall.listings
                    .map(
                      (l) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; font-size:11.5px; margin-bottom:4px;">
                    <span>${escHtml(l.item.name)} — <b style="color:var(--gold-bright);">${l.askingPriceSilver} lượng</b></span>
                    <button class="btn-ink crimson sm" data-cancel-stall="${l.itemUid}">Thu Hồi</button>
                  </div>`,
                    )
                    .join('')
            }
          </div>
        </div>
      </div>
    `;
  }

  private renderSectTab(world: GameWorldState): string {
    const s = world.sect;
    const p = world.player;
    this.selectedBuildUids = this.selectedBuildUids.filter((u) => p.inventory.some((i) => i.uid === u));
    const materials = p.inventory.filter((i) => i.category === 'material');

    if (!s.founded) {
      return `
        <div class="ink-box" style="max-width:540px; margin:20px auto;">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('sect', 15)} Khai Sơn Lập Phái</span>
          </div>
          <p style="font-size:12.5px; color:var(--paper-dim); line-height:1.5; margin-bottom:12px;">
            Bạn có thể lập tông môn riêng tại vị trí hiện tại (${escHtml(ZONE_BY_ID[p.zoneId].name)}), dùng gỗ đá vật lý xây dựng Tụ Linh Trận, Lò Đan, Đệ Tử Xá và chiêu mộ các NPC tán tu về dưới trướng.
          </p>
          <div style="display:flex; flex-direction:column; gap:8px;">
            <input id="sect-name-input" type="text" maxlength="26" placeholder="Tên Tông Môn (vd: Thanh Vân Tông)" value="${escHtml(p.name)} Các"
              style="background:#0f161c; border:1px solid var(--gold); color:var(--paper); padding:8px 10px; border-radius:6px;" />
            <input id="sect-motto-input" type="text" maxlength="50" placeholder="Tông chỉ..." value="Tự Do Tu Đạo • Vạn Vật Tương Sinh"
              style="background:#0f161c; border:1px solid rgba(255,255,255,0.2); color:var(--paper); padding:8px 10px; border-radius:6px;" />
            <button id="btn-found-sect" class="btn-ink primary" style="padding:9px;">Khai Mở Sơn Môn Ngay</button>
          </div>
        </div>
      `;
    }

    return `
      <div class="ink-box" style="margin-bottom:10px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
        <div>
          <span style="font-size:15px; color:var(--gold-bright); font-weight:700; display:inline-flex; align-items:center; gap:6px;">
            ${uiIcon('sect', 15)} ${escHtml(s.name)}
          </span>
          <span style="font-size:11.5px; color:var(--paper-dim); margin-left:8px;">"${escHtml(s.motto)}"</span>
        </div>
        <div>Danh vọng: <b style="color:var(--jade-bright);">${s.reputation}</b> • Công trình: <b>${s.buildings.length}</b> • Đệ tử: <b>${s.discipleIds.length}</b></div>
      </div>

      <div class="grid-2">
        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('spark', 14)} Xây Công Trình Từ Vật Liệu Thật</span>
          </div>
          <select id="sect-build-kind" style="width:100%; background:#0f161c; color:var(--paper); border:1px solid var(--gold); padding:6px; border-radius:6px; margin-bottom:6px;">
            ${(Object.keys(BUILDING_KIND_LABELS) as BuildingKind[])
              .map(
                (k) => `<option value="${k}" ${this.selectedBuildingKind === k ? 'selected' : ''}>${BUILDING_KIND_LABELS[k].name}</option>`,
              )
              .join('')}
          </select>
          <div style="font-size:11px; color:var(--paper-dim); margin-bottom:8px;">
            ${BUILDING_KIND_LABELS[this.selectedBuildingKind].desc}
          </div>

          <div style="font-size:11.5px; color:var(--gold); margin-bottom:4px;">Chọn 1–4 nguyên liệu ghép dựng (${this.selectedBuildUids.length}/4):</div>
          <div style="max-height:175px; overflow-y:auto; display:flex; flex-direction:column; gap:4px; margin-bottom:8px;">
            ${materials
              .map((m) => {
                const picked = this.selectedBuildUids.includes(m.uid);
                return `
                  <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 7px; border-radius:5px; background:${picked ? 'rgba(92,224,181,0.16)' : 'rgba(8,12,16,0.55)'};">
                    <span style="font-size:11.5px; color:${m.color};">${escHtml(m.name)} (×${m.quantity}) — Cứng ${Math.round(m.props.hardness)}, Linh ${Math.round(m.props.qiDensity)}</span>
                    <button class="btn-ink ${picked ? 'crimson' : 'jade'} sm" data-build-pick="${m.uid}">${picked ? 'Bỏ' : 'Chọn'}</button>
                  </div>
                `;
              })
              .join('')}
          </div>
          <button id="btn-construct-building" class="btn-ink primary" style="width:100%;" ${this.selectedBuildUids.length === 0 ? 'disabled' : ''}>
            Dựng Công Trình Tại Vị Trí Hiện Tại
          </button>
        </div>

        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('user', 14)} Đệ Tử &amp; Công Trình Tông Môn</span>
          </div>
          <div style="max-height:150px; overflow-y:auto; margin-bottom:10px;">
            ${
              s.discipleIds.length === 0
                ? `<div style="font-size:11.5px; color:var(--paper-dim);">Chưa có đệ tử. Hãy nói chuyện với các Tán Tu (Lý Thanh Phong, Lâm Tiêu Vân...) và tặng quà đạt hảo cảm ≥ 30 để chiêu mộ.</div>`
                : s.discipleIds
                    .map((id) => {
                      const npc = world.npcs.find((n) => n.id === id);
                      if (!npc) return '';
                      return `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:5px; border-radius:5px; background:rgba(8,12,16,0.55); margin-bottom:4px;">
                      <span style="color:${npc.color}; font-weight:600;">${escHtml(npc.name)} (${escHtml(getRealm(npc.realmIndex).fullName)})</span>
                      <select data-npc-task="${npc.id}" style="background:#0f161c; color:var(--paper); border:1px solid var(--gold); border-radius:4px; padding:2px 6px; font-size:11px;">
                        <option value="gather" ${npc.sectTask === 'gather' ? 'selected' : ''}>Thu Hoạch Tài Nguyên</option>
                        <option value="cultivate" ${npc.sectTask === 'cultivate' ? 'selected' : ''}>Hộ Pháp Tụ Khí</option>
                        <option value="trade" ${npc.sectTask === 'trade' ? 'selected' : ''}>Chạy Thương Buôn</option>
                        <option value="guard" ${npc.sectTask === 'guard' ? 'selected' : ''}>Tuần Sơn Danh Vọng</option>
                      </select>
                    </div>`;
                    })
                    .join('')
            }
          </div>

          <div style="font-weight:700; font-size:12px; color:var(--gold); margin-bottom:4px;">Công trình đã dựng (${s.buildings.length}):</div>
          <div style="max-height:120px; overflow-y:auto; font-size:11px;">
            ${s.buildings
              .map(
                (b) => `
              <div style="padding:4px 6px; background:rgba(8,12,16,0.55); border-radius:4px; margin-bottom:3px;">
                <b style="color:${b.color};">${escHtml(b.name)}</b> tại ${escHtml(ZONE_BY_ID[b.zoneId].name)} • Độ bền ${b.durability} • Tụ Linh +${Math.round(b.qiAmplifier * 100)}%
              </div>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  private renderTrialsTab(world: GameWorldState): string {
    return `
      <div class="ink-box" style="margin-bottom:10px;">
        <div class="section-header">
          <span class="section-title-left">${uiIcon('swords', 14)} Bí Cảnh Thí Luyện &amp; Farm Ải (Wave Quái + Boss)</span>
        </div>
        <div style="font-size:12px; color:var(--paper-dim);">
          Vào ải để cày Tu Vi, Linh Thạch và nguyên liệu hiếm theo từng đợt quái. Có thể bật Auto-Combat [Q] khi farm ải.
        </div>
      </div>

      <div class="grid-2">
        ${TRIAL_STAGES.map((st) => {
          const reqRealm = getRealm(st.recommendedRealmIndex);
          const isHere = world.activeTrial?.stageId === st.id;
          return `
            <div class="ink-box">
              <div style="font-size:14.5px; color:var(--gold-bright); font-weight:700;">
                ${escHtml(st.name)}
              </div>
              <div style="font-size:11px; color:var(--jade-bright); margin:3px 0;">
                Đề xuất: ${escHtml(reqRealm.fullName)} • ${st.waves.length} Đợt Quái + Boss
              </div>
              <div style="font-size:12px; color:var(--paper-dim); margin-bottom:8px;">
                ${escHtml(st.description)}
              </div>
              <div style="font-size:11.5px; margin-bottom:8px;">
                Thưởng thông quan: <b style="color:var(--jade-bright);">+${st.clearTuViBonus} Tu Vi</b>, <b style="color:var(--gold-bright);">+${st.clearStonesBonus} Linh Thạch</b>
              </div>
              ${
                isHere
                  ? `<button class="btn-ink crimson" id="btn-leave-trial">Rời Bí Cảnh Hiện Tại</button>`
                  : `<button class="btn-ink primary" data-enter-trial="${st.id}" ${world.activeTrial ? 'disabled' : ''}>Vào Farm Ải Này</button>`
              }
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  private renderStoryTab(world: GameWorldState): string {
    const p = world.player;
    return `
      <div class="grid-2">
        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('user', 14)} Quan Hệ Nhân Vật Võ Luyện Đỉnh Phong</span>
          </div>
          <div style="max-height:290px; overflow-y:auto; display:flex; flex-direction:column; gap:6px;">
            ${world.npcs
              .map(
                (n: NPC) => `
              <div style="padding:7px; border-radius:6px; background:rgba(8,12,16,0.55); display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-weight:700; color:${n.color};">${escHtml(n.name)} <span style="font-size:11px; color:var(--paper-dim);">(${escHtml(n.title)})</span></div>
                  <div style="font-size:11px; color:var(--paper-dim);">Cảnh giới: ${escHtml(getRealm(n.realmIndex).fullName)} • Khu vực: ${escHtml(ZONE_BY_ID[n.zoneId].name)}</div>
                </div>
                <div style="text-align:right;">
                  <div style="font-size:11.5px; color:${n.affinity >= 30 ? 'var(--jade-bright)' : n.affinity < 0 ? '#ff7b7b' : 'var(--gold)'};">Hảo cảm: ${n.affinity}</div>
                </div>
              </div>`,
              )
              .join('')}
          </div>
        </div>

        <div class="ink-box">
          <div class="section-header">
            <span class="section-title-left">${uiIcon('scroll', 14)} Nhật Ký Cơ Duyên &amp; Cài Đặt</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
            <button id="btn-save-now" class="btn-ink jade">${uiIcon('save', 13)} Lưu Game Ngay</button>
            <button id="btn-export-save" class="btn-ink">${uiIcon('download', 13)} Xuất File Save JSON</button>
            <label class="btn-ink" style="cursor:pointer;">
              ${uiIcon('upload', 13)} Nhập File Save
              <input id="input-import-save" type="file" accept=".json" style="display:none;" />
            </label>
          </div>
          <div style="padding:8px 10px; border-radius:7px; background:rgba(8,12,16,0.58); border:1px solid rgba(255,255,255,0.08); margin-bottom:10px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
            <span style="font-size:11.5px; color:var(--paper-dim);">Cảm giác chiến đấu &amp; Âm thanh</span>
            <div style="display:flex; gap:6px;">
              <button id="btn-toggle-shake" class="btn-ink sm ${world.shakeEnabled ? 'active' : ''}">
                ${uiIcon('spark', 12)} Rung chấn: ${world.shakeEnabled ? 'Bật' : 'Tắt'}
              </button>
              <button id="btn-toggle-bgm-panel" class="btn-ink sm ${world.sound.bgmPlaying ? 'active' : ''}">
                ${uiIcon('music', 12)} Nhạc nền: ${world.sound.bgmPlaying ? 'Bật' : 'Tắt'}
              </button>
            </div>
          </div>
          <div style="max-height:200px; overflow-y:auto; font-size:11.5px; line-height:1.55;">
            ${p.journalLogs.map((l) => `<div style="margin-bottom:4px;">• ${escHtml(l)}</div>`).join('')}
          </div>
        </div>
      </div>
    `;
  }

  private bindBodyEvents(world: GameWorldState): void {
    this.container.querySelectorAll('[data-unequip-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.unequipItem(btn.getAttribute('data-unequip-slot') as EquipSlot);
        this.render(world);
      });
    });

    this.container.querySelector('#tab-btn-breakthrough')?.addEventListener('click', () => {
      world.breakthrough();
      this.render(world);
    });
    this.container.querySelector('#tab-btn-meditate')?.addEventListener('click', () => {
      world.toggleMeditation();
      this.render(world);
    });
    this.container.querySelectorAll('[data-toggle-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.toggleEquipSkill(btn.getAttribute('data-toggle-skill')!);
        this.render(world);
      });
    });
    this.container.querySelectorAll('[data-tp-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.teleportToZone(btn.getAttribute('data-tp-zone') as keyof typeof ZONE_BY_ID);
        this.close();
      });
    });

    this.container.querySelectorAll('[data-inv-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.inventoryFilter = btn.getAttribute('data-inv-filter') as 'all' | 'material' | 'equip' | 'consumable';
        this.render(world);
      });
    });

    this.container.querySelectorAll('[data-use-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.useOrEquipItem(btn.getAttribute('data-use-item')!);
        this.render(world);
      });
    });

    // Physics Craft bindings
    this.container.querySelectorAll('[data-craft-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-craft-toggle')!;
        const idx = this.selectedCraftUids.indexOf(uid);
        if (idx !== -1) {
          this.selectedCraftUids.splice(idx, 1);
        } else if (this.selectedCraftUids.length < 4) {
          this.selectedCraftUids.push(uid);
        }
        this.render(world);
      });
    });

    this.container.querySelectorAll('[data-craft-proc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.craftParams.process = btn.getAttribute('data-craft-proc') as CraftProcess;
        this.render(world);
      });
    });

    const updateSimLive = () => {
      const selectedItems = this.selectedCraftUids
        .map((uid) => world.player.inventory.find((i) => i.uid === uid))
        .filter((i): i is Item => Boolean(i));
      const sim = previewPhysicsSimulation(selectedItems, this.craftParams);
      const box = this.container.querySelector('#craft-preview-box');
      if (box) {
        box.innerHTML = `
          <div><b>Dự báo:</b> <span style="color:var(--gold-bright);">${escHtml(sim.estimatedTitle)}</span></div>
          <div>Ngũ Hành: <b>${escHtml(sim.harmonyLabel)}</b> (${sim.harmonyScore >= 0 ? '+' : ''}${sim.harmonyScore}) • Chủ đạo: <b>${ELEMENT_LABELS[sim.dominantElement]}</b></div>
          <div>Khớp Nhiệt: <b>${Math.round(sim.thermalEfficiency * 100)}%</b> • Tinh Khiết: <b style="color:var(--jade-bright);">${sim.projectedPurity}%</b> • Độc Tính: <b style="color:${sim.projectedToxicity >= 45 ? '#d084ff' : 'var(--paper)'};">${sim.projectedToxicity}%</b></div>
          <div>Rủi Ro Nổ Lò: <b style="color:${sim.backlashRisk > 0.4 ? '#ff6b6b' : 'var(--jade-bright)'};">${Math.round(sim.backlashRisk * 100)}%</b></div>
          <div style="font-size:11px; color:var(--paper-dim); margin-top:3px;">${escHtml(sim.summary)}</div>
        `;
      }
    };

    const tempSlider = this.container.querySelector('#craft-temp-slider') as HTMLInputElement | null;
    tempSlider?.addEventListener('input', () => {
      this.craftParams.temperature = Number(tempSlider.value);
      const valEl = this.container.querySelector('#craft-temp-val');
      if (valEl) valEl.textContent = `${this.craftParams.temperature}°C`;
      updateSimLive();
    });

    const pressSlider = this.container.querySelector('#craft-press-slider') as HTMLInputElement | null;
    pressSlider?.addEventListener('input', () => {
      this.craftParams.pressure = Number(pressSlider.value);
      const valEl = this.container.querySelector('#craft-press-val');
      if (valEl) valEl.textContent = `${this.craftParams.pressure}%`;
      updateSimLive();
    });

    const durSlider = this.container.querySelector('#craft-dur-slider') as HTMLInputElement | null;
    durSlider?.addEventListener('input', () => {
      this.craftParams.duration = Number(durSlider.value);
      const valEl = this.container.querySelector('#craft-dur-val');
      if (valEl) valEl.textContent = `${this.craftParams.duration}s`;
      updateSimLive();
    });

    this.container.querySelector('#btn-execute-craft')?.addEventListener('click', () => {
      world.craftWithPhysics(this.selectedCraftUids, { ...this.craftParams });
      this.render(world);
    });

    // Market bindings
    const cmpSel = this.container.querySelector('#market-compare-select') as HTMLSelectElement | null;
    cmpSel?.addEventListener('change', () => {
      this.marketCompareZone = cmpSel.value;
      this.render(world);
    });
    this.container.querySelectorAll('[data-buy-mat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.buyMaterial(btn.getAttribute('data-buy-mat')!, 1);
        this.render(world);
      });
    });
    this.container.querySelectorAll('[data-sell-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.sellInventoryItem(btn.getAttribute('data-sell-uid')!, 1);
        this.render(world);
      });
    });
    this.container.querySelectorAll('[data-stall-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-stall-uid')!;
        const price = Number(btn.getAttribute('data-stall-price'));
        world.listItemOnStall(uid, price);
        this.render(world);
      });
    });
    this.container.querySelectorAll('[data-cancel-stall]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.cancelStallListing(btn.getAttribute('data-cancel-stall')!);
        this.render(world);
      });
    });

    // Sect bindings
    this.container.querySelector('#btn-found-sect')?.addEventListener('click', () => {
      const name = (this.container.querySelector('#sect-name-input') as HTMLInputElement)?.value ?? '';
      const motto = (this.container.querySelector('#sect-motto-input') as HTMLInputElement)?.value ?? '';
      world.foundPlayerSect(name, motto);
      this.render(world);
    });
    const buildKindSel = this.container.querySelector('#sect-build-kind') as HTMLSelectElement | null;
    buildKindSel?.addEventListener('change', () => {
      this.selectedBuildingKind = buildKindSel.value as BuildingKind;
      this.render(world);
    });
    this.container.querySelectorAll('[data-build-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-build-pick')!;
        const idx = this.selectedBuildUids.indexOf(uid);
        if (idx !== -1) this.selectedBuildUids.splice(idx, 1);
        else if (this.selectedBuildUids.length < 4) this.selectedBuildUids.push(uid);
        this.render(world);
      });
    });
    this.container.querySelector('#btn-construct-building')?.addEventListener('click', () => {
      world.buildStructure(this.selectedBuildingKind, [...this.selectedBuildUids]);
      this.selectedBuildUids = [];
      this.render(world);
    });
    this.container.querySelectorAll('[data-npc-task]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const npcId = sel.getAttribute('data-npc-task')!;
        const task = (sel as HTMLSelectElement).value as NPC['sectTask'];
        world.setNpcSectTask(npcId, task);
      });
    });

    // Trials bindings
    this.container.querySelectorAll('[data-enter-trial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        world.enterTrial(btn.getAttribute('data-enter-trial')!);
        this.close();
      });
    });
    this.container.querySelector('#btn-leave-trial')?.addEventListener('click', () => {
      world.leaveTrial();
      this.render(world);
    });

    // Story / Save bindings
    this.container.querySelector('#btn-toggle-shake')?.addEventListener('click', () => {
      world.toggleShake();
      this.render(world);
    });
    this.container.querySelector('#btn-toggle-bgm-panel')?.addEventListener('click', () => {
      world.sound.toggleBgm();
      this.render(world);
    });
    this.container.querySelector('#btn-save-now')?.addEventListener('click', () => {
      world.saveToLocalStorage();
      world.sound.play('loot');
      this.render(world);
    });
    this.container.querySelector('#btn-export-save')?.addEventListener('click', () => {
      const data = JSON.stringify(world.exportSaveData(), null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vo_luyen_dinh_phong_save.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
    const fileIn = this.container.querySelector('#input-import-save') as HTMLInputElement | null;
    fileIn?.addEventListener('change', async () => {
      const file = fileIn.files?.[0];
      if (!file) return;
      try {
        const txt = await file.text();
        const parsed = JSON.parse(txt) as SaveData;
        world.importSaveData(parsed);
        this.render(world);
      } catch {
        // Invalid json ignored
      }
    });
  }
}
