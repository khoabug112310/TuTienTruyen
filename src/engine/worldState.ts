import { createMaterialItem } from '../data/materials';
import { getRealm, ORIGINS } from '../data/realms';
import { SKILL_BY_ID } from '../data/skills';
import {
  createInitialEnemies,
  createInitialNpcs,
  createInitialResourceNodes,
  ZONE_BY_ID,
} from '../data/world';
import {
  ActiveTrialState,
  Afterimage,
  BuildingKind,
  CharacterState,
  ClickRipple,
  CraftParams,
  Enemy,
  EquipSlot,
  FloatingText,
  GroundLoot,
  Item,
  NPC,
  OriginType,
  PendingClickAction,
  PlayerStall,
  Projectile,
  ResourceNode,
  SaveData,
  SectState,
  SelectedTarget,
  SkillVisualEffect,
  SlashEffect,
  StoryChoice,
  StoryEvent,
  VfxParticle,
  ZoneId,
  ZoneMarket,
} from '../types/game';
import { SoundEngine } from './audio';
import {
  applyDamageToEnemy,
  CombatCallbacks,
  CombatWorldContext,
  exitTrialStage,
  findNearestEnemy,
  getEffectivePlayerStats,
  performBasicAttack,
  spawnFloatingText,
  spawnParticles,
  spawnSkillEffect,
  startTrialStage,
  triggerDash,
  updateCombatStep,
  useSkill,
} from './combat';
import { attemptBreakthrough, BreakthroughResult, stepMeditation } from './cultivation';
import {
  buyFromMarket,
  createInitialMarkets,
  getCarryWeight,
  listOnStall,
  sellToMarket,
  tickMarkets,
} from './economy';
import { findNearestNpc, updateNpcs } from './npcSim';
import { executePhysicsCraft, PhysicsCraftResult } from './physicsCraft';
import { buildSectStructure, foundSect, recruitNpcToSect, tickSectDisciples } from './sect';
import { applyStoryChoice, checkPendingStoryEvent } from './storyEngine';
import { getTargetPosition, pickEntityAt } from './targeting';

const SAVE_STORAGE_KEY = 'tu_tien_truyen_save_v1';

export type GamePanelTab =
  | 'character'
  | 'inventory'
  | 'craft'
  | 'market'
  | 'sect'
  | 'trials'
  | 'story';

export class GameWorldState {
  public player: CharacterState;
  public resources: ResourceNode[];
  public enemies: Enemy[];
  public npcs: NPC[];
  public markets: Record<ZoneId, ZoneMarket>;
  public stall: PlayerStall;
  public sect: SectState;
  public projectiles: Projectile[] = [];
  public slashes: SlashEffect[] = [];
  public skillEffects: SkillVisualEffect[] = [];
  public afterimages: Afterimage[] = [];
  public clickRipples: ClickRipple[] = [];
  public particles: VfxParticle[] = [];
  public floatingTexts: FloatingText[] = [];
  public groundLoot: GroundLoot[] = [];
  public activeTrial: ActiveTrialState | null = null;
  public activeStoryEvent: StoryEvent | null = null;
  public activeNpcDialog: NPC | null = null;
  public selectedTarget: SelectedTarget | null = null;
  public hoveredTarget: SelectedTarget | null = null;
  public pendingAction: PendingClickAction | null = null;
  public screenShake = 0;
  public trauma = 0;
  public hitStopTimer = 0;
  public shakeEnabled = true;
  public cameraSnapRequested = true;
  public triggeredEvents: string[] = [];
  public worldTimeSec = 0;

  private marketTickAcc = 0;
  private sectTickAcc = 0;
  private autosaveAcc = 0;
  private onToast: (msg: string) => void;
  private onUiDirty: () => void;
  public sound: SoundEngine;

  constructor(
    originId: OriginType,
    playerName: string,
    onToast: (msg: string) => void,
    onUiDirty: () => void,
    sound: SoundEngine,
  ) {
    this.onToast = onToast;
    this.onUiDirty = onUiDirty;
    this.sound = sound;
    this.resources = createInitialResourceNodes();
    this.enemies = createInitialEnemies();
    this.npcs = createInitialNpcs().filter((n) => !(originId === 'disciple' && n.id === 'duong_khai'));
    this.markets = createInitialMarkets();
    this.player = this.createPlayerFromOrigin(originId, playerName);

    const origin = ORIGINS.find((o) => o.id === originId) ?? ORIGINS[0];
    this.stall = {
      active: false,
      zoneId: origin.startZone,
      x: this.player.x + 40,
      y: this.player.y,
      name: `Sạp ${this.player.name}`,
      listings: [],
      totalSalesSilver: 0,
      salesLog: [],
    };
    this.sect = {
      founded: origin.hasStarterSect,
      name: origin.hasStarterSect ? `${this.player.name} Tông` : '',
      motto: 'Võ Đạo Tự Do • Khai Phá Càn Khôn',
      headquartersZone: origin.startZone,
      reputation: origin.hasStarterSect ? 25 : 0,
      treasurySilver: 0,
      treasuryStones: 0,
      buildings: [],
      discipleIds: [],
      pendingLogs: [],
    };
  }

  private createPlayerFromOrigin(originId: OriginType, playerName: string): CharacterState {
    const origin = ORIGINS.find((o) => o.id === originId) ?? ORIGINS[0];
    const realm = getRealm(origin.startRealmIndex);
    const zone = ZONE_BY_ID[origin.startZone];
    const startX = zone.bounds.x + zone.bounds.w * 0.48;
    const startY = zone.bounds.y + zone.bounds.h * 0.48;

    const unlockedSkills = ['pha_bi_thu'];
    if (origin.startRealmIndex >= 3) unlockedSkills.push('tu_linh_ho_thuan');

    const inventory = origin.startItems.map((si) => createMaterialItem(si.materialId, si.qty));

    return {
      name: playerName.trim() || 'Vô Danh Đạo Hữu',
      origin: origin.id,
      realmIndex: realm.index,
      tuVi: 0,
      hp: realm.maxHp,
      maxHp: realm.maxHp,
      qi: realm.maxQi,
      maxQi: realm.maxQi,
      atk: realm.baseAtk,
      def: realm.baseDef,
      critChance: 0.08,
      moveSpeed: 195,
      maxCarryWeight: realm.maxCarryWeight,
      silver: origin.startSilver,
      spiritStones: origin.startStones,
      karma: 0,
      hasBlackBook: origin.hasBlackBook,
      zoneId: origin.startZone,
      x: startX,
      y: startY,
      facingX: 1,
      facingY: 0,
      dashCooldown: 0,
      dashTimer: 0,
      invulnTimer: 0,
      attackCooldown: 0,
      attackAnimTimer: 0,
      attackComboStep: 0,
      attackComboResetTimer: 0,
      castAnimTimer: 0,
      isMoving: false,
      isSprinting: false,
      sitting: false,
      meditating: false,
      posture: 'idle',
      squashX: 1,
      squashY: 1,
      autoCombat: false,
      unlockedSkills,
      equippedSkills: [...unlockedSkills],
      skillCooldowns: {},
      equipped: {},
      inventory,
      buffs: [],
      discoveredNotes: [],
      storyFlags: [],
      journalLogs: [`Khởi hành với thân phận: ${origin.title}`],
      enemiesDefeated: 0,
      itemsCrafted: 0,
      tradesCompleted: 0,
    };
  }

  public getCombatContext(): CombatWorldContext {
    return {
      player: this.player,
      enemies: this.enemies,
      npcs: this.npcs,
      buildings: this.sect.buildings,
      projectiles: this.projectiles,
      slashes: this.slashes,
      skillEffects: this.skillEffects,
      afterimages: this.afterimages,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      groundLoot: this.groundLoot,
      activeTrial: this.activeTrial,
      screenShake: this.screenShake,
      trauma: this.trauma,
      hitStopTimer: this.hitStopTimer,
    };
  }

  private getCombatCallbacks(): CombatCallbacks {
    return {
      onToast: (m) => this.onToast(m),
      onAudio: (k) => this.sound.play(k),
      onAddItem: (it) => {
        this.addItem(it, true);
      },
      onPlayerDefeated: () => {
        const z = ZONE_BY_ID[this.player.zoneId] ?? ZONE_BY_ID.thanh_son_thon;
        this.player.hp = Math.round(this.player.maxHp * 0.65);
        this.player.qi = Math.round(this.player.maxQi * 0.5);
        this.player.x = z.bounds.x + z.bounds.w * 0.45;
        this.player.y = z.bounds.y + z.bounds.h * 0.45;
        this.player.sitting = false;
        this.player.meditating = false;
        this.player.posture = 'idle';
        this.cameraSnapRequested = true;
        this.onToast('Trọng thương rút lui hồi phục linh khí!');
      },
    };
  }

  public update(dt: number, moveX: number, moveY: number): void {
    this.worldTimeSec += dt;

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
      this.trauma = Math.max(0, this.trauma - dt * 0.9);
      this.screenShake = this.trauma * 10;
      return;
    }

    // Resource respawns
    for (const node of this.resources) {
      if (node.amount < node.maxAmount) {
        node.respawnTimer -= dt;
        if (node.respawnTimer <= 0) {
          node.amount = node.maxAmount;
          node.respawnTimer = 0;
        }
      }
    }

    // Keyboard input overrides pending click movement/action
    let mx = moveX;
    let my = moveY;
    if (Math.hypot(mx, my) > 0.05) {
      this.pendingAction = null;
    } else if (this.pendingAction) {
      const act = this.pendingAction;
      let tx = act.x;
      let ty = act.y;
      if (act.targetId && act.kind !== 'move') {
        const tKind =
          act.kind === 'talk_npc' ? 'npc' : act.kind === 'harvest_node' ? 'resource' : 'enemy';
        const pos = getTargetPosition(this, { kind: tKind, id: act.targetId });
        if (!pos || !pos.alive) {
          this.pendingAction = null;
        } else {
          tx = pos.x;
          ty = pos.y;
        }
      }

      if (this.pendingAction) {
        const dx = tx - this.player.x;
        const dy = ty - this.player.y;
        const dist = Math.hypot(dx, dy);
        const stopDist =
          act.kind === 'move' ? 14 : act.kind === 'attack_enemy' ? 62 : 66;
        if (dist > stopDist) {
          mx = dx / dist;
          my = dy / dist;
        } else {
          if (act.kind === 'talk_npc' && act.targetId) {
            const npc = this.npcs.find((n) => n.id === act.targetId);
            if (npc) {
              this.activeNpcDialog = npc;
              this.onUiDirty();
            }
            this.pendingAction = null;
          } else if (act.kind === 'harvest_node' && act.targetId) {
            this.harvestResourceById(act.targetId);
            this.pendingAction = null;
          } else if (act.kind === 'attack_enemy' && act.targetId) {
            const enemy = this.enemies.find((e) => e.id === act.targetId && e.state !== 'dead');
            if (!enemy) {
              this.pendingAction = null;
            } else if (this.player.attackCooldown <= 0) {
              this.basicAttack(enemy.x, enemy.y);
            }
          } else {
            this.pendingAction = null;
          }
        }
      }
    }

    // Clear dead selected target automatically
    if (this.selectedTarget && !getTargetPosition(this, this.selectedTarget)) {
      this.selectedTarget = null;
    }

    // Click ripples decay
    for (let i = this.clickRipples.length - 1; i >= 0; i--) {
      this.clickRipples[i].life -= dt;
      if (this.clickRipples[i].life <= 0) {
        this.clickRipples.splice(i, 1);
      }
    }

    // Combat & movement
    const ctx = this.getCombatContext();
    const cb = this.getCombatCallbacks();
    updateCombatStep(ctx, dt, mx, my, cb);
    this.screenShake = ctx.screenShake;
    this.trauma = ctx.trauma ?? 0;
    this.hitStopTimer = ctx.hitStopTimer ?? 0;

    // Meditation
    if (this.player.meditating) {
      stepMeditation(this.player, this.sect.buildings, dt);
    }

    // NPC simulation
    updateNpcs(this.npcs, this.player, this.stall, this.sect, dt, (m) => this.onToast(m));

    // Periodic economy supply-demand tick
    this.marketTickAcc += dt;
    if (this.marketTickAcc >= 18) {
      this.marketTickAcc = 0;
      tickMarkets(this.markets);
    }

    // Periodic sect disciple tick
    this.sectTickAcc += dt;
    if (this.sectTickAcc >= 14) {
      this.sectTickAcc = 0;
      const logs = tickSectDisciples(this.sect, this.npcs, this.player, (it) =>
        this.addItem(it, true),
      );
      if (logs.length > 0) {
        this.onToast(logs[0]);
      }
    }

    // Story event check when idle (no open dialogue)
    if (!this.activeStoryEvent && !this.activeNpcDialog && !this.activeTrial) {
      const pending = checkPendingStoryEvent(this.player, this.triggeredEvents);
      if (pending) {
        this.activeStoryEvent = pending;
        this.onUiDirty();
      }
    }

    // Autosave every 15s
    this.autosaveAcc += dt;
    if (this.autosaveAcc >= 15) {
      this.autosaveAcc = 0;
      this.saveToLocalStorage();
    }
  }

  public addItem(newItem: Item, ignoreWeightCap = false): boolean {
    const currentWeight = getCarryWeight(this.player);
    const addedWeight = newItem.props.mass * newItem.quantity;
    const warehouseBonus = this.sect.buildings.reduce((s, b) => s + b.storageBonus, 0);
    if (!ignoreWeightCap && currentWeight + addedWeight > this.player.maxCarryWeight + warehouseBonus) {
      return false;
    }

    // Stack materials by templateId
    if (newItem.category === 'material' && newItem.templateId) {
      const existing = this.player.inventory.find(
        (i) => i.category === 'material' && i.templateId === newItem.templateId,
      );
      if (existing) {
        existing.quantity += newItem.quantity;
        return true;
      }
    }

    this.player.inventory.push(newItem);
    return true;
  }

  public interactNearby(): void {
    const p = this.player;
    // Priority 1: nearest NPC
    const npc = findNearestNpc(this.npcs, p.x, p.y, 72);
    if (npc) {
      this.activeNpcDialog = npc;
      this.onUiDirty();
      return;
    }

    // Priority 2: nearest resource node
    let bestNode: ResourceNode | null = null;
    let bestDist = 78;
    for (const node of this.resources) {
      if (node.amount <= 0) continue;
      const d = Math.hypot(node.x - p.x, node.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        bestNode = node;
      }
    }

    if (bestNode) {
      this.harvestResourceById(bestNode.id);
      return;
    }

    this.onToast('Không có tài nguyên hay nhân vật nào gần đây.');
  }

  public harvestResourceById(nodeId: string): boolean {
    const node = this.resources.find((n) => n.id === nodeId);
    if (!node || node.amount <= 0) return false;
    const item = createMaterialItem(node.materialId, 1);
    if (!this.addItem(item, false)) {
      this.onToast('Hành trang đã đầy trọng tải! Hãy đột phá hoặc bán bớt.');
      return false;
    }
    node.amount -= 1;
    if (node.amount <= 0) {
      node.respawnTimer = node.respawnDuration;
    }
    this.sound.play('loot');
    spawnFloatingText(this.getCombatContext(), node.x, node.y - 20, `+1 ${item.name}`, item.color);
    this.onToast(`Thu thập: ${item.name}`);
    this.onUiDirty();
    return true;
  }

  public handleWorldHover(wx: number, wy: number): SelectedTarget | null {
    this.hoveredTarget = pickEntityAt(this, wx, wy);
    return this.hoveredTarget;
  }

  public handleWorldClick(wx: number, wy: number, button: 'left' | 'right'): void {
    const p = this.player;
    if (button === 'right') {
      this.pendingAction = { kind: 'move', x: wx, y: wy };
      this.clickRipples.push({ x: wx, y: wy, color: '#5ce0b5', life: 0.45, maxLife: 0.45 });
      return;
    }

    const hit = pickEntityAt(this, wx, wy);
    if (!hit) {
      this.pendingAction = null;
      this.basicAttack(wx, wy);
      return;
    }

    this.selectedTarget = hit;
    this.onUiDirty();

    if (hit.kind === 'npc') {
      const npc = this.npcs.find((n) => n.id === hit.id);
      if (!npc) return;
      this.clickRipples.push({ x: npc.x, y: npc.y, color: '#f3ca6d', life: 0.45, maxLife: 0.45 });
      if (Math.hypot(npc.x - p.x, npc.y - p.y) <= 78) {
        this.pendingAction = null;
        this.activeNpcDialog = npc;
        this.onUiDirty();
      } else {
        this.pendingAction = { kind: 'talk_npc', targetId: npc.id, x: npc.x, y: npc.y };
        this.onToast(`Đang đi tới chỗ ${npc.name}...`);
      }
      return;
    }

    if (hit.kind === 'resource') {
      const node = this.resources.find((r) => r.id === hit.id);
      if (!node || node.amount <= 0) return;
      this.clickRipples.push({ x: node.x, y: node.y, color: '#52d681', life: 0.45, maxLife: 0.45 });
      if (Math.hypot(node.x - p.x, node.y - p.y) <= 78) {
        this.pendingAction = null;
        this.harvestResourceById(node.id);
      } else {
        this.pendingAction = { kind: 'harvest_node', targetId: node.id, x: node.x, y: node.y };
        this.onToast(`Đang tới thu thập ${node.label}...`);
      }
      return;
    }

    // Enemy clicked: lock target & attack (or approach then attack)
    const enemy = this.enemies.find((e) => e.id === hit.id && e.state !== 'dead');
    if (!enemy) return;
    this.clickRipples.push({ x: enemy.x, y: enemy.y, color: '#ff5252', life: 0.45, maxLife: 0.45 });
    if (Math.hypot(enemy.x - p.x, enemy.y - p.y) <= 84 + enemy.radius) {
      this.pendingAction = null;
      this.basicAttack(enemy.x, enemy.y);
    } else {
      this.pendingAction = { kind: 'attack_enemy', targetId: enemy.id, x: enemy.x, y: enemy.y };
    }
  }

  public basicAttack(aimX: number, aimY: number): void {
    const ctx = this.getCombatContext();
    performBasicAttack(ctx, aimX, aimY, this.getCombatCallbacks());
    this.screenShake = ctx.screenShake;
    this.trauma = ctx.trauma ?? 0;
    this.hitStopTimer = ctx.hitStopTimer ?? 0;
  }

  public castSkillSlot(slotIndex: number, aimX: number, aimY: number): void {
    const skillId = this.player.equippedSkills[slotIndex];
    if (!skillId) return;
    let tx = aimX;
    let ty = aimY;
    if (this.selectedTarget?.kind === 'enemy') {
      const pos = getTargetPosition(this, this.selectedTarget);
      if (pos) {
        tx = pos.x;
        ty = pos.y;
      }
    }
    const ctx = this.getCombatContext();
    useSkill(ctx, skillId, tx, ty, this.getCombatCallbacks());
    this.screenShake = ctx.screenShake;
    this.trauma = ctx.trauma ?? 0;
    this.hitStopTimer = ctx.hitStopTimer ?? 0;
  }

  public dash(): void {
    const ctx = this.getCombatContext();
    triggerDash(ctx, this.getCombatCallbacks());
    this.screenShake = ctx.screenShake;
    this.trauma = ctx.trauma ?? 0;
  }

  public setSprinting(sprinting: boolean): void {
    if (this.player.isSprinting !== sprinting) {
      this.player.isSprinting = sprinting;
      this.onUiDirty();
    }
  }

  public toggleSprint(): void {
    this.player.isSprinting = !this.player.isSprinting;
    this.onToast(this.player.isSprinting ? 'Chuyển sang Chạy Nhanh (Khinh Công Bộ)' : 'Chuyển sang Đi Bộ');
    this.onUiDirty();
  }

  public toggleSit(): void {
    if (this.player.meditating) {
      this.player.meditating = false;
      this.player.sitting = false;
      this.player.posture = 'idle';
      this.onUiDirty();
      return;
    }
    this.player.sitting = !this.player.sitting;
    if (this.player.sitting) {
      this.pendingAction = null;
      this.player.autoCombat = false;
      this.player.posture = 'sit';
      this.onToast('Ngồi nghỉ điều tức khôi phục khí huyết...');
    } else {
      this.player.posture = 'idle';
    }
    this.onUiDirty();
  }

  public toggleShake(): void {
    this.shakeEnabled = !this.shakeEnabled;
    this.onToast(this.shakeEnabled ? 'Đã bật Rung Chấn Đòn Đánh' : 'Đã tắt Rung Chấn (Chế độ Êm Mắt)');
    this.onUiDirty();
  }

  public toggleMeditation(): void {
    this.player.meditating = !this.player.meditating;
    if (this.player.meditating) {
      this.pendingAction = null;
      this.player.sitting = true;
      this.player.autoCombat = false;
      this.player.posture = 'sit';
      this.onToast('Bắt đầu tọa thiền hấp thụ thiên địa linh khí...');
    } else {
      this.player.sitting = false;
      this.player.posture = 'idle';
    }
    this.onUiDirty();
  }

  public toggleAutoCombat(): void {
    this.player.autoCombat = !this.player.autoCombat;
    if (this.player.autoCombat) {
      this.player.meditating = false;
      this.onToast('Đã bật Tự Động Chiến Đấu');
    } else {
      this.onToast('Đã tắt Tự Động Chiến Đấu');
    }
    this.onUiDirty();
  }

  public breakthrough(): BreakthroughResult {
    const res = attemptBreakthrough(this.player);
    if (res.success) {
      this.sound.play('levelup');
      const ctx = this.getCombatContext();
      spawnParticles(ctx, this.player.x, this.player.y, '#ffd15c', 36, 170);
      spawnSkillEffect(ctx, {
        kind: 'lightning',
        x: this.player.x,
        y: this.player.y - 260,
        endX: this.player.x,
        endY: this.player.y,
        radius: 24,
        color: '#ffe066',
        secondaryColor: '#ffffff',
        life: 0.45,
        maxLife: 0.45,
      });
      spawnSkillEffect(ctx, {
        kind: 'ring',
        x: this.player.x,
        y: this.player.y,
        radius: 120,
        color: '#ffd15c',
        life: 0.5,
        maxLife: 0.5,
      });
      this.screenShake = 5;
    } else if (res.backlashDamage > 0) {
      this.sound.play('hit');
    }
    this.onToast(res.message);
    this.onUiDirty();
    return res;
  }

  public craftWithPhysics(selectedUids: string[], params: CraftParams): PhysicsCraftResult {
    const inputs: Item[] = [];
    for (const uid of selectedUids) {
      const it = this.player.inventory.find((i) => i.uid === uid);
      if (it) inputs.push(it);
    }
    if (inputs.length === 0) {
      return { success: false, backlashExplosion: false, backlashDamage: 0, message: 'Chưa chọn vật liệu.' };
    }

    const furnaceBonus = this.sect.buildings
      .filter((b) => b.zoneId === this.player.zoneId && Math.hypot(b.x - this.player.x, b.y - this.player.y) < 300)
      .reduce((s, b) => s + b.craftBonus, 0);

    // Consume 1 unit of each selected material
    for (const uid of selectedUids) {
      const idx = this.player.inventory.findIndex((i) => i.uid === uid);
      if (idx !== -1) {
        if (this.player.inventory[idx].quantity <= 1) {
          this.player.inventory.splice(idx, 1);
        } else {
          this.player.inventory[idx].quantity -= 1;
        }
      }
    }

    const res = executePhysicsCraft(inputs, params, furnaceBonus);
    if (res.backlashDamage > 0) {
      this.player.hp = Math.max(1, this.player.hp - res.backlashDamage);
      this.sound.play('hit');
    }
    if (res.item) {
      this.addItem(res.item, true);
      this.player.itemsCrafted += 1;
      this.sound.play('craft');
      this.player.discoveredNotes.unshift({
        id: `note_${Date.now()}`,
        title: `${res.item.name}`,
        process: params.process,
        inputNames: inputs.map((i) => i.name),
        temperature: params.temperature,
        pressure: params.pressure,
        outcomeName: res.item.name,
        purity: res.item.props.purity,
        timestamp: Date.now(),
      });
      if (this.player.discoveredNotes.length > 25) {
        this.player.discoveredNotes.pop();
      }
    }

    this.onToast(res.message);
    this.onUiDirty();
    return res;
  }

  public useOrEquipItem(itemUid: string): void {
    const idx = this.player.inventory.findIndex((i) => i.uid === itemUid);
    if (idx === -1) return;
    const item = this.player.inventory[idx];

    if (item.equipSlot) {
      const slot: EquipSlot = item.equipSlot;
      const prev = this.player.equipped[slot];
      this.player.equipped[slot] = { ...item, quantity: 1 };
      if (item.quantity <= 1) {
        this.player.inventory.splice(idx, 1);
      } else {
        item.quantity -= 1;
      }
      if (prev) {
        this.addItem(prev, true);
      }
      this.sound.play('loot');
      const ctx = this.getCombatContext();
      spawnParticles(ctx, this.player.x, this.player.y - 20, item.color, 14, 95);
      spawnSkillEffect(ctx, {
        kind: 'ring',
        x: this.player.x,
        y: this.player.y,
        radius: 48,
        color: item.color,
        life: 0.35,
        maxLife: 0.35,
      });
      this.onToast(`Đã trang bị ${item.name}`);
      this.onUiDirty();
      return;
    }

    if (item.isConsumable) {
      // Offensive talisman / poison pill
      if ((item.stats.atk && item.stats.aoeRadius) || item.stats.poisonDamage) {
        const ctx = this.getCombatContext();
        const cb = this.getCombatCallbacks();
        const target = findNearestEnemy(ctx, this.player.x, this.player.y, 260);
        const cx = target ? target.x : this.player.x + this.player.facingX * 90;
        const cy = target ? target.y : this.player.y + this.player.facingY * 90;
        const radius = item.stats.aoeRadius ?? 110;
        const dmg = (item.stats.atk ?? 20) + (item.stats.poisonDamage ?? 0);
        spawnParticles(ctx, cx, cy, item.color, 28, 160);
        for (const e of this.enemies) {
          if (e.state === 'dead') continue;
          if (Math.hypot(e.x - cx, e.y - cy) <= radius + e.radius) {
            applyDamageToEnemy(
              ctx,
              e,
              dmg,
              getEffectivePlayerStats(this.player).critChance,
              item.stats.poisonDamage ?? 0,
              item.color,
              cb,
            );
          }
        }
        this.consumeOne(idx);
        this.onToast(`Kích hoạt ${item.name}!`);
        this.onUiDirty();
        return;
      }

      // Beneficial cultivation / healing pill
      const healHp = item.stats.healHp ?? 0;
      const healQi = item.stats.healQi ?? 0;
      const tuVi = item.stats.tuViGain ?? 0;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + healHp);
      this.player.qi = Math.min(this.player.maxQi, this.player.qi + healQi);
      this.player.tuVi += tuVi;

      if (item.stats.breakthroughBonus) {
        this.player.buffs.push({
          id: `pill_${Date.now()}`,
          name: item.name,
          atkBonus: 0,
          defBonus: 0,
          breakthroughBonus: item.stats.breakthroughBonus,
          qiRegenBonus: 2,
          remainingSec: item.stats.durationSec ?? 45,
        });
      }
      this.consumeOne(idx);
      this.sound.play('skill');
      this.onToast(
        `Phục dụng ${item.name}: +${healHp} HP, +${tuVi} Tu Vi${item.stats.breakthroughBonus ? `, +${Math.round(item.stats.breakthroughBonus * 100)}% Đột Phá` : ''}`,
      );
      this.onUiDirty();
    }
  }

  public unequipItem(slot: EquipSlot): void {
    const prev = this.player.equipped[slot];
    if (!prev) return;
    delete this.player.equipped[slot];
    this.addItem(prev, true);
    this.sound.play('loot');
    const ctx = this.getCombatContext();
    spawnParticles(ctx, this.player.x, this.player.y - 20, '#9aa4ad', 8, 70);
    this.onToast(`Đã tháo ${prev.name}`);
    this.onUiDirty();
  }

  private consumeOne(inventoryIdx: number): void {
    const it = this.player.inventory[inventoryIdx];
    if (!it) return;
    if (it.quantity <= 1) {
      this.player.inventory.splice(inventoryIdx, 1);
    } else {
      it.quantity -= 1;
    }
  }

  public buyMaterial(materialId: string, qty: number): void {
    const market = this.markets[this.player.zoneId];
    const res = buyFromMarket(this.player, market, materialId, qty, (it) => this.addItem(it, false));
    if (res.ok) this.sound.play('coin');
    this.onToast(res.message);
    this.onUiDirty();
  }

  public sellInventoryItem(itemUid: string, qty: number): void {
    const market = this.markets[this.player.zoneId];
    const tradeBonus = this.sect.buildings.reduce((s, b) => s + b.tradeBonus, 0);
    const res = sellToMarket(this.player, market, itemUid, qty, tradeBonus);
    if (res.ok) this.sound.play('coin');
    this.onToast(res.message);
    this.onUiDirty();
  }

  public listItemOnStall(itemUid: string, price: number): void {
    const res = listOnStall(this.player, this.stall, itemUid, price);
    this.onToast(res.message);
    this.onUiDirty();
  }

  public cancelStallListing(itemUid: string): void {
    const idx = this.stall.listings.findIndex((l) => l.itemUid === itemUid);
    if (idx === -1) return;
    const [removed] = this.stall.listings.splice(idx, 1);
    this.addItem(removed.item, true);
    if (this.stall.listings.length === 0) {
      this.stall.active = false;
    }
    this.onToast(`Thu hồi ${removed.item.name} về hành trang.`);
    this.onUiDirty();
  }

  public foundPlayerSect(name: string, motto: string): void {
    const res = foundSect(this.sect, this.player, name, motto);
    if (res.ok) this.sound.play('levelup');
    this.onToast(res.message);
    this.onUiDirty();
  }

  public buildStructure(kind: BuildingKind, selectedUids: string[]): void {
    const res = buildSectStructure(this.sect, this.player, kind, selectedUids);
    if (res.ok) this.sound.play('craft');
    this.onToast(res.message);
    this.onUiDirty();
  }

  public recruitNpc(npcId: string): void {
    const npc = this.npcs.find((n) => n.id === npcId);
    if (!npc) return;
    const res = recruitNpcToSect(this.sect, npc);
    if (res.ok) this.sound.play('levelup');
    this.onToast(res.message);
    this.onUiDirty();
  }

  public setNpcSectTask(npcId: string, task: NPC['sectTask']): void {
    const npc = this.npcs.find((n) => n.id === npcId);
    if (!npc) return;
    npc.sectTask = task;
    this.onToast(`Đã phân công ${npc.name} nhiệm vụ mới.`);
    this.onUiDirty();
  }

  public enterTrial(stageId: string): void {
    startTrialStage(this.getCombatContext(), stageId, this.getCombatCallbacks());
    this.onUiDirty();
  }

  public leaveTrial(): void {
    exitTrialStage(this.getCombatContext(), this.getCombatCallbacks());
    this.cameraSnapRequested = true;
    this.onUiDirty();
  }

  public resolveStoryChoice(choice: StoryChoice): void {
    if (!this.activeStoryEvent) return;
    const ev = this.activeStoryEvent;
    const res = applyStoryChoice(
      ev,
      choice,
      this.player,
      this.npcs,
      this.triggeredEvents,
      (it) => this.addItem(it, true),
    );
    if (res.unlockedBlackBook) {
      this.sound.play('levelup');
      this.onToast('Lĩnh ngộ Vô Tự Hắc Thư & võ kỹ Hắc Thư Phệ Khí!');
    } else {
      this.onToast(res.message);
    }
    this.activeStoryEvent = res.nextEvent;
    this.onUiDirty();
  }

  public giftNpcItem(npcId: string, itemUid: string): void {
    const npc = this.npcs.find((n) => n.id === npcId);
    const idx = this.player.inventory.findIndex((i) => i.uid === itemUid);
    if (!npc || idx === -1) return;
    const item = this.player.inventory[idx];
    let gain = 6;
    for (const el of npc.preferredElements) {
      if ((item.props.elements[el] ?? 0) >= 0.35) gain += 10;
    }
    gain += Math.round(item.props.purity / 25);
    npc.affinity = Math.min(100, npc.affinity + gain);
    this.consumeOne(idx);
    this.sound.play('loot');
    this.onToast(`Tặng ${item.name} cho ${npc.name} (+${gain} hảo cảm).`);
    this.onUiDirty();
  }

  public toggleEquipSkill(skillId: string): void {
    if (!this.player.unlockedSkills.includes(skillId)) return;
    const idx = this.player.equippedSkills.indexOf(skillId);
    if (idx !== -1) {
      this.player.equippedSkills.splice(idx, 1);
    } else if (this.player.equippedSkills.length < 4) {
      this.player.equippedSkills.push(skillId);
    } else {
      this.onToast('Đã đủ 4 ô võ kỹ! Hãy gỡ bớt 1 ô trước.');
    }
    this.onUiDirty();
  }

  public teleportToZone(zoneId: ZoneId): void {
    if (this.activeTrial) {
      this.onToast('Không thể dịch chuyển khi đang trong Bí Cảnh Thí Luyện!');
      return;
    }
    const z = ZONE_BY_ID[zoneId];
    if (!z) return;
    this.player.x = z.bounds.x + z.bounds.w * 0.45;
    this.player.y = z.bounds.y + z.bounds.h * 0.45;
    this.player.zoneId = zoneId;
    this.player.sitting = false;
    this.player.meditating = false;
    this.player.posture = 'idle';
    this.cameraSnapRequested = true;
    this.onToast(`Đã tới ${z.name}`);
    this.onUiDirty();
  }

  public exportSaveData(): SaveData {
    return {
      version: 1,
      savedAt: Date.now(),
      worldTimeSec: this.worldTimeSec,
      player: this.player,
      markets: this.markets,
      stall: this.stall,
      sect: this.sect,
      npcStates: this.npcs.map((n) => ({
        id: n.id,
        zoneId: n.zoneId,
        x: n.x,
        y: n.y,
        affinity: n.affinity,
        silver: n.silver,
        realmIndex: n.realmIndex,
        recruitedToSect: n.recruitedToSect,
        sectTask: n.sectTask,
      })),
      triggeredEvents: this.triggeredEvents,
    };
  }

  public importSaveData(save: SaveData): void {
    this.worldTimeSec = save.worldTimeSec ?? 0;
    this.player = {
      ...save.player,
      attackAnimTimer: save.player.attackAnimTimer ?? 0,
      attackComboStep: save.player.attackComboStep ?? 0,
      attackComboResetTimer: save.player.attackComboResetTimer ?? 0,
      castAnimTimer: save.player.castAnimTimer ?? 0,
      isMoving: false,
      isSprinting: false,
      sitting: Boolean(save.player.sitting),
      posture: save.player.meditating ? 'sit' : 'idle',
      squashX: 1,
      squashY: 1,
    };
    this.cameraSnapRequested = true;
    this.markets = { ...createInitialMarkets(), ...save.markets };
    this.stall = save.stall;
    this.sect = save.sect;
    this.triggeredEvents = save.triggeredEvents ?? [];
    if (this.player.origin === 'disciple') {
      this.npcs = this.npcs.filter((n) => n.id !== 'duong_khai');
    }
    for (const ns of save.npcStates ?? []) {
      const npc = this.npcs.find((n) => n.id === ns.id);
      if (npc) {
        npc.zoneId = ns.zoneId;
        npc.x = ns.x;
        npc.y = ns.y;
        npc.affinity = ns.affinity;
        npc.silver = ns.silver;
        npc.realmIndex = ns.realmIndex;
        npc.recruitedToSect = ns.recruitedToSect;
        npc.sectTask = ns.sectTask;
      }
    }
    // Ensure equipped skills valid
    this.player.equippedSkills = this.player.equippedSkills.filter((id) => Boolean(SKILL_BY_ID[id]));
    this.onUiDirty();
  }

  public saveToLocalStorage(): void {
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.exportSaveData()));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }

  public static loadFromLocalStorage(): SaveData | null {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SaveData;
    } catch {
      return null;
    }
  }

  public static hasLocalSave(): boolean {
    try {
      return Boolean(localStorage.getItem(SAVE_STORAGE_KEY));
    } catch {
      return false;
    }
  }
}
