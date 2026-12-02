import { createMaterialItem, nextItemUid } from '../data/materials';
import { SKILL_BY_ID } from '../data/skills';
import { TRIAL_STAGES, WORLD_HEIGHT, WORLD_WIDTH, getZoneAt } from '../data/world';
import {
  ActiveTrialState,
  Afterimage,
  Building,
  CharacterState,
  Enemy,
  FloatingText,
  GroundLoot,
  NPC,
  Projectile,
  SkillVisualEffect,
  SlashEffect,
  VfxParticle,
} from '../types/game';

export interface CombatCallbacks {
  onToast: (msg: string) => void;
  onAudio: (kind: 'slash' | 'hit' | 'skill' | 'loot' | 'levelup') => void;
  onAddItem: (item: ReturnType<typeof createMaterialItem>) => void;
  onPlayerDefeated: () => void;
}

export interface CombatWorldContext {
  player: CharacterState;
  enemies: Enemy[];
  npcs: NPC[];
  buildings: Building[];
  projectiles: Projectile[];
  slashes: SlashEffect[];
  skillEffects: SkillVisualEffect[];
  afterimages: Afterimage[];
  particles: VfxParticle[];
  floatingTexts: FloatingText[];
  groundLoot: GroundLoot[];
  activeTrial: ActiveTrialState | null;
  screenShake: number;
  trauma?: number;
  hitStopTimer?: number;
}

export function addTrauma(ctx: CombatWorldContext, amount: number): void {
  ctx.trauma = Math.min(1, (ctx.trauma ?? 0) + amount);
  ctx.screenShake = ctx.trauma * 10;
}

let fxCounter = 1;
function nextFxId(prefix: string): string {
  fxCounter += 1;
  return `${prefix}_${fxCounter}`;
}

export function spawnFloatingText(
  ctx: CombatWorldContext,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
): void {
  ctx.floatingTexts.push({
    id: nextFxId('txt'),
    x: x + (Math.random() - 0.5) * 16,
    y,
    vy: -36,
    text,
    color,
    life: 0.95,
    maxLife: 0.95,
    scale,
  });
  if (ctx.floatingTexts.length > 60) {
    ctx.floatingTexts.shift();
  }
}

export function spawnParticles(
  ctx: CombatWorldContext,
  x: number,
  y: number,
  color: string,
  count: number,
  speed = 90,
): void {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = (0.35 + Math.random() * 0.65) * speed;
    ctx.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      radius: 2 + Math.random() * 3,
      color,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
    });
  }
  if (ctx.particles.length > 180) {
    ctx.particles.splice(0, ctx.particles.length - 180);
  }
}

export function spawnSkillEffect(
  ctx: CombatWorldContext,
  effect: Omit<SkillVisualEffect, 'id'>,
): void {
  ctx.skillEffects.push({
    ...effect,
    id: nextFxId('sfx'),
  });
  if (ctx.skillEffects.length > 40) {
    ctx.skillEffects.shift();
  }
}

export function spawnAfterimage(
  ctx: CombatWorldContext,
  x: number,
  y: number,
  facingX: number,
  color: string,
  origin: CharacterState['origin'],
  life = 0.28,
): void {
  ctx.afterimages.push({
    x,
    y,
    facingX,
    color,
    life,
    maxLife: life,
    origin,
  });
  if (ctx.afterimages.length > 24) {
    ctx.afterimages.shift();
  }
}

export function getEffectivePlayerStats(player: CharacterState): {
  atk: number;
  def: number;
  critChance: number;
  moveSpeed: number;
  poisonDps: number;
} {
  let atk = player.atk;
  let def = player.def;
  let critChance = player.critChance;
  let moveSpeed = player.moveSpeed;
  let poisonDps = 0;

  for (const slot of ['weapon', 'armor', 'artifact'] as const) {
    const eq = player.equipped[slot];
    if (!eq) continue;
    atk += eq.stats.atk ?? 0;
    def += eq.stats.def ?? 0;
    critChance += eq.stats.critChance ?? 0;
    moveSpeed += eq.stats.moveSpeedBonus ?? 0;
    poisonDps += eq.stats.poisonDamage ?? 0;
  }

  for (const buff of player.buffs) {
    atk += buff.atkBonus;
    def += buff.defBonus;
  }

  return {
    atk: Math.max(1, Math.round(atk)),
    def: Math.max(0, Math.round(def)),
    critChance: Math.min(0.65, critChance),
    moveSpeed: Math.max(110, moveSpeed),
    poisonDps,
  };
}

export function triggerDash(ctx: CombatWorldContext, cb: CombatCallbacks): boolean {
  const p = ctx.player;
  if (p.dashCooldown > 0) return false;
  p.meditating = false;
  p.sitting = false;
  p.dashTimer = 0.18;
  p.invulnTimer = 0.28;
  p.dashCooldown = 1.4;
  p.posture = 'dash';
  p.squashX = 1.28;
  p.squashY = 0.76;
  addTrauma(ctx, 0.14);
  for (let i = 0; i < 3; i++) {
    spawnAfterimage(
      ctx,
      p.x + p.facingX * i * 16,
      p.y + p.facingY * i * 16,
      p.facingX,
      '#91f2ff',
      p.origin,
      0.26 + i * 0.04,
    );
  }
  spawnParticles(ctx, p.x, p.y, '#91f2ff', 10, 110);
  cb.onAudio('slash');
  return true;
}

export function performBasicAttack(
  ctx: CombatWorldContext,
  aimX: number,
  aimY: number,
  cb: CombatCallbacks,
): boolean {
  const p = ctx.player;
  if (p.attackCooldown > 0) return false;
  p.meditating = false;
  p.sitting = false;

  const step = p.attackComboStep ?? 0;
  const isFinisher = step === 2;
  p.attackCooldown = isFinisher ? 0.42 : 0.3;
  p.attackAnimTimer = 0.26;
  p.attackComboResetTimer = 1.35;
  p.attackComboStep = (step + 1) % 3;
  p.posture = 'attack';
  p.squashX = isFinisher ? 1.32 : 1.18;
  p.squashY = isFinisher ? 0.72 : 0.85;

  const dx = aimX - p.x;
  const dy = aimY - p.y;
  const len = Math.hypot(dx, dy);
  if (len > 2) {
    p.facingX = dx / len;
    p.facingY = dy / len;
  }
  const angle = Math.atan2(p.facingY, p.facingX);
  const stats = getEffectivePlayerStats(p);
  const weaponColor = p.equipped.weapon?.color ?? (isFinisher ? '#ffe066' : '#f3ca6d');

  // Slight forward lunge on basic strike
  p.x = Math.max(24, Math.min(WORLD_WIDTH - 24, p.x + p.facingX * (isFinisher ? 12 : 6)));
  p.y = Math.max(24, Math.min(WORLD_HEIGHT - 24, p.y + p.facingY * (isFinisher ? 12 : 6)));

  ctx.slashes.push({
    x: p.x + p.facingX * 26,
    y: p.y + p.facingY * 26,
    angle,
    radius: isFinisher ? 76 : 56,
    color: weaponColor,
    life: isFinisher ? 0.24 : 0.18,
    maxLife: isFinisher ? 0.24 : 0.18,
    comboStep: step,
    sweepDir: step === 1 ? -1 : 1,
    style: 'sword',
  });

  if (isFinisher) {
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: p.x + p.facingX * 26,
      y: p.y + p.facingY * 26,
      radius: 74,
      color: weaponColor,
      life: 0.28,
      maxLife: 0.28,
    });
    addTrauma(ctx, 0.34);
  } else {
    addTrauma(ctx, 0.08);
  }
  cb.onAudio('slash');

  const hitRadius = isFinisher ? 88 : 74;
  const dmgMult = isFinisher ? 1.25 : 1.0;
  for (const e of ctx.enemies) {
    if (e.state === 'dead') continue;
    const ex = e.x - p.x;
    const ey = e.y - p.y;
    const dist = Math.hypot(ex, ey);
    if (dist <= hitRadius + e.radius) {
      const dot = dist > 1 ? (ex * p.facingX + ey * p.facingY) / dist : 1;
      if (dot >= -0.15 || dist < 38 || isFinisher) {
        applyDamageToEnemy(
          ctx,
          e,
          stats.atk * dmgMult,
          stats.critChance,
          stats.poisonDps,
          weaponColor,
          cb,
        );
      }
    }
  }

  return true;
}

export function useSkill(
  ctx: CombatWorldContext,
  skillId: string,
  aimX: number,
  aimY: number,
  cb: CombatCallbacks,
): boolean {
  const p = ctx.player;
  const skill = SKILL_BY_ID[skillId];
  if (!skill) return false;
  if (!p.unlockedSkills.includes(skillId)) {
    cb.onToast(`Chưa lĩnh ngộ ${skill.name}`);
    return false;
  }
  const cd = p.skillCooldowns[skillId] ?? 0;
  if (cd > 0) return false;
  if (p.qi < skill.qiCost) {
    cb.onToast('Nguyên khí không đủ!');
    return false;
  }

  p.meditating = false;
  p.sitting = false;
  p.qi -= skill.qiCost;
  p.skillCooldowns[skillId] = skill.cooldown;
  p.castAnimTimer = 0.3;
  p.posture = 'cast';
  p.squashX = 1.24;
  p.squashY = 0.78;
  addTrauma(ctx, skill.kind === 'buff_shield' ? 0.14 : 0.36);

  const dx = aimX - p.x;
  const dy = aimY - p.y;
  const len = Math.hypot(dx, dy);
  if (len > 2) {
    p.facingX = dx / len;
    p.facingY = dy / len;
  }

  const stats = getEffectivePlayerStats(p);
  const rawDmg = stats.atk * skill.damageMult;
  cb.onAudio('skill');

  if (skill.kind === 'buff_shield') {
    p.buffs = p.buffs.filter((b) => b.id !== 'skill_shield');
    p.buffs.push({
      id: 'skill_shield',
      name: skill.name,
      atkBonus: 0,
      defBonus: Math.round(stats.def * 0.8 + 12),
      breakthroughBonus: 0,
      qiRegenBonus: 4,
      remainingSec: 8,
    });
    const heal = Math.round(p.maxHp * 0.14);
    p.hp = Math.min(p.maxHp, p.hp + heal);
    spawnSkillEffect(ctx, {
      kind: 'sigil',
      x: p.x,
      y: p.y,
      radius: 56,
      color: skill.color,
      life: 0.6,
      maxLife: 0.6,
    });
    spawnFloatingText(ctx, p.x, p.y - 26, `+${heal} HP & Hộ Thuẫn`, skill.color, 1.05);
    spawnParticles(ctx, p.x, p.y, skill.color, 18, 95);
    return true;
  }

  if (skill.kind === 'projectile') {
    const speed = 470;
    const shape = skillId === 'huyen_bang_tram' ? 'ice_wave' : 'crescent';
    ctx.projectiles.push({
      id: nextFxId('proj'),
      fromPlayer: true,
      x: p.x + p.facingX * 24,
      y: p.y + p.facingY * 24,
      vx: p.facingX * speed,
      vy: p.facingY * speed,
      radius: skill.radius,
      damage: rawDmg,
      color: skill.color,
      life: skill.range / speed,
      pierce: 3,
      element: skill.element,
      poisonDps: stats.poisonDps,
      shape,
    });
    ctx.slashes.push({
      x: p.x + p.facingX * 22,
      y: p.y + p.facingY * 22,
      angle: Math.atan2(p.facingY, p.facingX),
      radius: 62,
      color: skill.color,
      life: 0.22,
      maxLife: 0.22,
      style: skillId === 'huyen_bang_tram' ? 'ice' : 'sword',
    });
    spawnParticles(ctx, p.x, p.y, skill.color, 10, 80);
    return true;
  }

  if (skill.kind === 'dash_strike') {
    p.invulnTimer = 0.35;
    const startX = p.x;
    const startY = p.y;
    const endX = Math.max(30, Math.min(WORLD_WIDTH - 30, p.x + p.facingX * 155));
    const endY = Math.max(30, Math.min(WORLD_HEIGHT - 30, p.y + p.facingY * 155));
    for (let i = 0; i < 5; i++) {
      const t = i / 5;
      spawnAfterimage(
        ctx,
        startX + (endX - startX) * t,
        startY + (endY - startY) * t,
        p.facingX,
        skill.color,
        p.origin,
        0.38,
      );
    }
    p.x = endX;
    p.y = endY;
    spawnSkillEffect(ctx, {
      kind: 'lightning',
      x: startX,
      y: startY,
      endX,
      endY,
      radius: 20,
      color: skill.color,
      secondaryColor: '#ffffff',
      life: 0.32,
      maxLife: 0.32,
    });
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: endX,
      y: endY,
      radius: skill.radius,
      color: skill.color,
      life: 0.36,
      maxLife: 0.36,
    });
    ctx.screenShake = Math.min(8, ctx.screenShake + 4);
    spawnParticles(ctx, p.x, p.y, skill.color, 24, 165);
    for (const e of ctx.enemies) {
      if (e.state === 'dead') continue;
      if (Math.hypot(e.x - p.x, e.y - p.y) <= skill.radius + e.radius) {
        applyDamageToEnemy(ctx, e, rawDmg, stats.critChance + 0.12, stats.poisonDps, skill.color, cb);
      }
    }
    return true;
  }

  // aoe or drain
  const centerX = skill.kind === 'drain' ? p.x : p.x + p.facingX * Math.min(skill.range, 56);
  const centerY = skill.kind === 'drain' ? p.y : p.y + p.facingY * Math.min(skill.range, 56);
  spawnParticles(ctx, centerX, centerY, skill.color, 24, 145);

  const slashStyle =
    skillId === 'duong_viem_chuong'
      ? 'flame'
      : skillId === 'than_thuc_xung_kich' || skillId === 'hac_thu_phe_khi'
        ? 'soul'
        : 'palm';

  ctx.slashes.push({
    x: centerX,
    y: centerY,
    angle: Math.atan2(p.facingY, p.facingX),
    radius: skill.radius,
    color: skill.color,
    life: 0.28,
    maxLife: 0.28,
    style: slashStyle,
  });

  if (skillId === 'pha_bi_thu') {
    spawnSkillEffect(ctx, {
      kind: 'crack',
      x: centerX,
      y: centerY,
      radius: skill.radius * 0.95,
      color: skill.color,
      life: 0.55,
      maxLife: 0.55,
    });
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: centerX,
      y: centerY,
      radius: skill.radius,
      color: skill.color,
      life: 0.32,
      maxLife: 0.32,
    });
    ctx.screenShake = Math.min(8, ctx.screenShake + 3);
  } else if (skillId === 'duong_viem_chuong') {
    spawnSkillEffect(ctx, {
      kind: 'sigil',
      x: centerX,
      y: centerY,
      radius: skill.radius,
      color: '#ff6f3c',
      secondaryColor: '#ffd15c',
      life: 0.45,
      maxLife: 0.45,
    });
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: centerX,
      y: centerY,
      radius: skill.radius * 1.05,
      color: '#ff9642',
      life: 0.36,
      maxLife: 0.36,
    });
    ctx.screenShake = Math.min(8, ctx.screenShake + 3.5);
  } else if (skillId === 'than_thuc_xung_kich') {
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: centerX,
      y: centerY,
      radius: skill.radius,
      color: '#b47aea',
      life: 0.42,
      maxLife: 0.42,
    });
    spawnSkillEffect(ctx, {
      kind: 'sigil',
      x: centerX,
      y: centerY,
      radius: skill.radius * 0.72,
      color: '#e5b8ff',
      life: 0.45,
      maxLife: 0.45,
    });
    ctx.screenShake = Math.min(8, ctx.screenShake + 4.5);
  } else if (skillId === 'hac_thu_phe_khi') {
    spawnSkillEffect(ctx, {
      kind: 'ring',
      x: p.x,
      y: p.y,
      radius: skill.radius,
      color: '#ffd15c',
      life: 0.4,
      maxLife: 0.4,
    });
  }

  let totalDrained = 0;
  for (const e of ctx.enemies) {
    if (e.state === 'dead') continue;
    if (Math.hypot(e.x - centerX, e.y - centerY) <= skill.radius + e.radius) {
      const dealt = applyDamageToEnemy(ctx, e, rawDmg, stats.critChance, stats.poisonDps, skill.color, cb);
      if (skill.kind === 'drain') {
        totalDrained += dealt;
        spawnSkillEffect(ctx, {
          kind: 'beam',
          x: e.x,
          y: e.y - 24,
          endX: p.x,
          endY: p.y - 24,
          radius: 6,
          color: '#ffd15c',
          secondaryColor: '#5ce0b5',
          life: 0.36,
          maxLife: 0.36,
        });
      }
    }
  }
  if (skill.kind === 'drain' && totalDrained > 0) {
    const healHp = Math.max(4, Math.round(totalDrained * 0.25));
    const healQi = Math.max(3, Math.round(totalDrained * 0.12));
    p.hp = Math.min(p.maxHp, p.hp + healHp);
    p.qi = Math.min(p.maxQi, p.qi + healQi);
    spawnFloatingText(ctx, p.x, p.y - 28, `+${healHp} HP`, '#5ce0b5', 1);
  }
  return true;
}

export function applyDamageToEnemy(
  ctx: CombatWorldContext,
  enemy: Enemy,
  rawDamage: number,
  critChance: number,
  poisonDps: number,
  vfxColor: string,
  cb: CombatCallbacks,
): number {
  if (enemy.state === 'dead') return 0;
  const isCrit = Math.random() < critChance;
  const mitigated = Math.max(1, rawDamage - enemy.def * 0.45);
  const finalDmg = Math.round(mitigated * (isCrit ? 1.65 : 1) * (0.94 + Math.random() * 0.12));

  enemy.hp = Math.max(0, enemy.hp - finalDmg);
  enemy.hitFlash = 0.14;
  enemy.state = 'chase';
  const kbDx = enemy.x - ctx.player.x;
  const kbDy = enemy.y - ctx.player.y;
  const kbDist = Math.max(1, Math.hypot(kbDx, kbDy));
  const kbForce = enemy.isBoss ? 55 : 130;
  enemy.knockbackVx = (kbDx / kbDist) * kbForce;
  enemy.knockbackVy = (kbDy / kbDist) * kbForce;
  if (isCrit) {
    addTrauma(ctx, 0.32);
    ctx.hitStopTimer = Math.max(ctx.hitStopTimer ?? 0, 0.065);
  } else {
    addTrauma(ctx, 0.11);
    ctx.hitStopTimer = Math.max(ctx.hitStopTimer ?? 0, 0.032);
  }
  if (poisonDps > 0) {
    enemy.poisonTimer = 4;
    enemy.poisonDps = poisonDps;
  }

  cb.onAudio('hit');
  spawnParticles(ctx, enemy.x, enemy.y, vfxColor, isCrit ? 12 : 6, 110);
  spawnFloatingText(
    ctx,
    enemy.x,
    enemy.y - enemy.radius - 6,
    isCrit ? `Bạo -${finalDmg}!` : `-${finalDmg}`,
    isCrit ? '#ffd15c' : '#ff8a80',
    isCrit ? 1.2 : 1,
  );

  if (enemy.hp <= 0) {
    handleEnemyDefeated(ctx, enemy, cb);
  }
  return finalDmg;
}

function handleEnemyDefeated(ctx: CombatWorldContext, enemy: Enemy, cb: CombatCallbacks): void {
  enemy.state = 'dead';
  enemy.respawnTimer = enemy.trialWaveEntity ? 999999 : enemy.isBoss ? 40 : 18;
  const p = ctx.player;
  p.enemiesDefeated += 1;

  const bookMult = p.hasBlackBook ? 1.3 : 1;
  const tuViGain = Math.round(enemy.tuViReward * bookMult);
  p.tuVi += tuViGain;
  p.silver += enemy.silverReward;

  spawnFloatingText(ctx, enemy.x, enemy.y - 24, `+${tuViGain} Tu Vi`, '#5ce0b5', 1.05);
  spawnParticles(ctx, enemy.x, enemy.y, enemy.color, 18, 130);

  if (ctx.activeTrial) {
    ctx.activeTrial.totalTuViEarned += tuViGain;
  }

  for (const matId of enemy.lootMaterialIds) {
    if (Math.random() < (enemy.isBoss ? 0.95 : 0.62)) {
      const item = createMaterialItem(matId, enemy.isBoss ? 2 : 1);
      if (ctx.activeTrial) {
        ctx.activeTrial.totalLootNames.push(`${item.name} x${item.quantity}`);
        cb.onAddItem(item);
      } else {
        ctx.groundLoot.push({
          id: nextFxId('loot'),
          x: enemy.x + (Math.random() - 0.5) * 32,
          y: enemy.y + (Math.random() - 0.5) * 32,
          item,
          life: 45,
        });
      }
    }
  }
}

export function startTrialStage(
  ctx: CombatWorldContext,
  stageId: string,
  cb: CombatCallbacks,
): boolean {
  const stage = TRIAL_STAGES.find((s) => s.id === stageId);
  if (!stage) return false;
  if (ctx.activeTrial) {
    cb.onToast('Đang ở trong Bí Cảnh Thí Luyện!');
    return false;
  }

  // Remove any leftover trial enemies
  ctx.enemies = ctx.enemies.filter((e) => !e.trialWaveEntity);
  ctx.activeTrial = {
    stageId: stage.id,
    currentWave: 0,
    totalWaves: stage.waves.length,
    returnX: ctx.player.x,
    returnY: ctx.player.y,
    completed: false,
    totalTuViEarned: 0,
    totalLootNames: [],
  };
  ctx.player.meditating = false;
  spawnTrialWave(ctx, 0);
  cb.onToast(`Tiến vào ${stage.name}! Đợt 1/${stage.waves.length}`);
  return true;
}

export function exitTrialStage(ctx: CombatWorldContext, cb: CombatCallbacks): void {
  if (!ctx.activeTrial) return;
  ctx.enemies = ctx.enemies.filter((e) => !e.trialWaveEntity);
  ctx.player.x = ctx.activeTrial.returnX;
  ctx.player.y = ctx.activeTrial.returnY;
  ctx.activeTrial = null;
  cb.onToast('Đã rời khỏi Bí Cảnh Thí Luyện.');
}

function spawnTrialWave(ctx: CombatWorldContext, waveIndex: number): void {
  if (!ctx.activeTrial) return;
  const stage = TRIAL_STAGES.find((s) => s.id === ctx.activeTrial!.stageId);
  if (!stage) return;
  const wave = stage.waves[waveIndex];
  if (!wave) return;

  const p = ctx.player;
  wave.enemies.forEach((spec, idx) => {
    const angle = (idx / Math.max(1, wave.enemies.length)) * Math.PI * 2 + 0.4;
    const dist = 175 + (idx % 2) * 35;
    const ex = Math.max(60, Math.min(WORLD_WIDTH - 60, p.x + Math.cos(angle) * dist));
    const ey = Math.max(60, Math.min(WORLD_HEIGHT - 60, p.y + Math.sin(angle) * dist));
    ctx.enemies.push({
      id: nextItemUid('trial_enemy'),
      templateId: `trial_${stage.id}_${waveIndex}_${idx}`,
      name: spec.name,
      zoneId: p.zoneId,
      x: ex,
      y: ey,
      spawnX: ex,
      spawnY: ey,
      vx: 0,
      vy: 0,
      hp: spec.hp,
      maxHp: spec.hp,
      atk: spec.atk,
      def: spec.def,
      speed: spec.speed,
      radius: spec.isBoss ? 28 : 19,
      realmLabel: spec.realmLabel,
      tuViReward: spec.tuViReward,
      silverReward: spec.isBoss ? 120 : 35,
      lootMaterialIds: spec.lootIds,
      color: spec.color,
      isBoss: Boolean(spec.isBoss),
      hostile: true,
      attackCooldown: 0.6,
      state: 'chase',
      respawnTimer: 999999,
      patrolTargetX: ex,
      patrolTargetY: ey,
      hitFlash: 0,
      poisonTimer: 0,
      poisonDps: 0,
      specialTimer: 3.5,
      attackAnimTimer: 0,
      knockbackVx: 0,
      knockbackVy: 0,
      trialWaveEntity: true,
    });
  });
}

export function updateCombatStep(
  ctx: CombatWorldContext,
  dt: number,
  moveX: number,
  moveY: number,
  cb: CombatCallbacks,
): void {
  const p = ctx.player;
  const stats = getEffectivePlayerStats(p);

  // Cooldowns, animation timers & buffs
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.dashTimer = Math.max(0, p.dashTimer - dt);
  p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.attackAnimTimer = Math.max(0, (p.attackAnimTimer ?? 0) - dt);
  p.castAnimTimer = Math.max(0, (p.castAnimTimer ?? 0) - dt);
  if ((p.attackComboResetTimer ?? 0) > 0) {
    p.attackComboResetTimer -= dt;
    if (p.attackComboResetTimer <= 0) {
      p.attackComboStep = 0;
    }
  }
  ctx.trauma = Math.max(0, (ctx.trauma ?? 0) - dt * 1.45);
  ctx.screenShake = ctx.trauma * 10;

  const sqLerp = 1 - Math.exp(-16 * dt);
  p.squashX = (p.squashX ?? 1) + (1 - (p.squashX ?? 1)) * sqLerp;
  p.squashY = (p.squashY ?? 1) + (1 - (p.squashY ?? 1)) * sqLerp;

  for (const key of Object.keys(p.skillCooldowns)) {
    if (p.skillCooldowns[key] > 0) {
      p.skillCooldowns[key] = Math.max(0, p.skillCooldowns[key] - dt);
    }
  }

  for (let i = p.buffs.length - 1; i >= 0; i--) {
    p.buffs[i].remainingSec -= dt;
    if (p.buffs[i].remainingSec <= 0) {
      p.buffs.splice(i, 1);
    }
  }

  // Passive HP/Qi regen (sitting gives a mild rest bonus even without formal meditation)
  const qiRegenBuff = p.buffs.reduce((s, b) => s + b.qiRegenBonus, 0);
  const sitQiBonus = p.sitting && !p.meditating ? 3.5 : 0;
  p.qi = Math.min(p.maxQi, p.qi + (2.5 + p.realmIndex * 0.45 + qiRegenBuff + sitQiBonus) * dt);
  if (!p.meditating && p.hp < p.maxHp) {
    const hpRate = p.sitting ? Math.max(2.0, p.maxHp * 0.022) : Math.max(0.8, p.maxHp * 0.008);
    p.hp = Math.min(p.maxHp, p.hp + hpRate * dt);
  }

  // Movement
  let mx = moveX;
  let my = moveY;
  const mLen = Math.hypot(mx, my);
  if (mLen > 0.05) {
    mx /= mLen;
    my /= mLen;
    p.meditating = false;
    p.sitting = false;
    p.facingX = mx;
    p.facingY = my;
  } else if (p.autoCombat) {
    p.sitting = false;
    // Auto-combat targets nearest living enemy
    const target = findNearestEnemy(ctx, p.x, p.y, 460);
    if (target) {
      const dx = target.x - p.x;
      const dy = target.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 52) {
        mx = dx / dist;
        my = dy / dist;
        p.facingX = mx;
        p.facingY = my;
      } else {
        p.facingX = dx / Math.max(1, dist);
        p.facingY = dy / Math.max(1, dist);
        if (p.attackCooldown <= 0) {
          performBasicAttack(ctx, target.x, target.y, cb);
        } else {
          for (const sid of p.equippedSkills) {
            if ((p.skillCooldowns[sid] ?? 0) <= 0) {
              if (useSkill(ctx, sid, target.x, target.y, cb)) break;
            }
          }
        }
      }
    }
  }

  const speed =
    p.dashTimer > 0
      ? stats.moveSpeed * 2.7
      : p.isSprinting
        ? stats.moveSpeed * 1.55
        : stats.moveSpeed;
  p.isMoving = p.dashTimer > 0 || mLen > 0.05 || (p.autoCombat && Math.hypot(mx, my) > 0.05);
  if (p.isMoving) {
    p.sitting = false;
    p.meditating = false;
    const stepX = (p.dashTimer > 0 && mLen <= 0.05 ? p.facingX : mx) * speed * dt;
    const stepY = (p.dashTimer > 0 && mLen <= 0.05 ? p.facingY : my) * speed * dt;
    p.x = Math.max(24, Math.min(WORLD_WIDTH - 24, p.x + stepX));
    p.y = Math.max(24, Math.min(WORLD_HEIGHT - 24, p.y + stepY));
    p.zoneId = getZoneAt(p.x, p.y).id;

    // Subtle foot dust & sprint wind streaks
    if (p.dashTimer <= 0 && Math.random() < (p.isSprinting ? 0.55 : 0.22)) {
      ctx.particles.push({
        x: p.x - p.facingX * 8 + (Math.random() - 0.5) * 10,
        y: p.y + 14,
        vx: -p.facingX * (p.isSprinting ? 42 : 18) + (Math.random() - 0.5) * 14,
        vy: -8 - Math.random() * 12,
        radius: p.isSprinting ? 2.4 : 1.7,
        color: p.isSprinting ? 'rgba(206, 232, 224, 0.72)' : 'rgba(217, 205, 184, 0.6)',
        life: p.isSprinting ? 0.34 : 0.26,
        maxLife: 0.34,
      });
      if (ctx.particles.length > 180) ctx.particles.shift();
    }
  }

  // Derive unambiguous character posture every frame
  if (p.dashTimer > 0) {
    p.posture = 'dash';
  } else if ((p.castAnimTimer ?? 0) > 0) {
    p.posture = 'cast';
  } else if ((p.attackAnimTimer ?? 0) > 0) {
    p.posture = 'attack';
  } else if (p.meditating || p.sitting) {
    p.posture = 'sit';
  } else if (p.isMoving) {
    p.posture = p.isSprinting ? 'run' : 'walk';
  } else {
    p.posture = 'idle';
  }

  // Pickup ground loot automatically when close
  for (let i = ctx.groundLoot.length - 1; i >= 0; i--) {
    const loot = ctx.groundLoot[i];
    loot.life -= dt;
    if (loot.life <= 0) {
      ctx.groundLoot.splice(i, 1);
      continue;
    }
    if (Math.hypot(loot.x - p.x, loot.y - p.y) < 38) {
      cb.onAddItem(loot.item);
      cb.onAudio('loot');
      spawnFloatingText(ctx, p.x, p.y - 24, `+${loot.item.name} x${loot.item.quantity}`, loot.item.color, 0.95);
      ctx.groundLoot.splice(i, 1);
    }
  }

  // Update projectiles
  for (let i = ctx.projectiles.length - 1; i >= 0; i--) {
    const proj = ctx.projectiles[i];
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
    proj.life -= dt;

    if (proj.fromPlayer) {
      for (const e of ctx.enemies) {
        if (e.state === 'dead') continue;
        if (Math.hypot(e.x - proj.x, e.y - proj.y) <= proj.radius + e.radius) {
          applyDamageToEnemy(ctx, e, proj.damage, stats.critChance, proj.poisonDps ?? 0, proj.color, cb);
          proj.pierce -= 1;
          if (proj.pierce <= 0) {
            proj.life = 0;
            break;
          }
        }
      }
    } else if (p.invulnTimer <= 0) {
      if (Math.hypot(p.x - proj.x, p.y - proj.y) <= proj.radius + 16) {
        damagePlayer(ctx, proj.damage, stats.def, cb);
        proj.life = 0;
      }
    }

    if (proj.life <= 0) {
      ctx.projectiles.splice(i, 1);
    }
  }

  // Update enemies
  for (let i = ctx.enemies.length - 1; i >= 0; i--) {
    const e = ctx.enemies[i];
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.attackCooldown = Math.max(0, e.attackCooldown - dt);
    e.attackAnimTimer = Math.max(0, (e.attackAnimTimer ?? 0) - dt);

    if (Math.abs(e.knockbackVx ?? 0) > 2 || Math.abs(e.knockbackVy ?? 0) > 2) {
      e.x = Math.max(24, Math.min(WORLD_WIDTH - 24, e.x + e.knockbackVx * dt));
      e.y = Math.max(24, Math.min(WORLD_HEIGHT - 24, e.y + e.knockbackVy * dt));
      e.knockbackVx *= 0.82;
      e.knockbackVy *= 0.82;
    }

    if (e.state === 'dead') {
      if (e.trialWaveEntity) {
        ctx.enemies.splice(i, 1);
        continue;
      }
      e.respawnTimer -= dt;
      if (e.respawnTimer <= 0) {
        e.state = 'patrol';
        e.hp = e.maxHp;
        e.x = e.spawnX;
        e.y = e.spawnY;
        e.poisonTimer = 0;
        e.knockbackVx = 0;
        e.knockbackVy = 0;
      }
      continue;
    }

    // Poison DoT
    if (e.poisonTimer > 0) {
      e.poisonTimer -= dt;
      e.hp -= e.poisonDps * dt;
      if (e.hp <= 0) {
        handleEnemyDefeated(ctx, e, cb);
        continue;
      }
    }

    const distToPlayer = Math.hypot(p.x - e.x, p.y - e.y);
    const aggroRange = e.trialWaveEntity ? 900 : e.isBoss ? 290 : 230;

    if (distToPlayer < aggroRange) {
      e.state = 'chase';
    } else if (!e.trialWaveEntity && Math.hypot(e.x - e.spawnX, e.y - e.spawnY) > 420) {
      e.state = 'patrol';
    }

    if (e.state === 'chase') {
      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.max(1, distToPlayer);
      if (dist > e.radius + 20) {
        e.vx = (dx / dist) * e.speed;
        e.vy = (dy / dist) * e.speed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      } else {
        e.vx = dx > 0 ? 0.1 : -0.1;
        e.vy = 0;
        if (e.attackCooldown <= 0 && p.invulnTimer <= 0) {
          e.attackCooldown = e.isBoss ? 0.9 : 1.05;
          e.attackAnimTimer = 0.22;
          damagePlayer(ctx, e.atk, stats.def, cb);
        }
      }

      if (e.isBoss || e.maxHp >= 650) {
        e.specialTimer -= dt;
        const canBossVolley = e.isBoss && dist < 290;
        const canEliteShot = !e.isBoss && dist >= 95 && dist < 250;
        if (e.specialTimer <= 0 && (canBossVolley || canEliteShot)) {
          e.specialTimer = e.isBoss ? 3.2 : 3.8;
          e.attackAnimTimer = 0.28;
          const baseAng = Math.atan2(dy, dx);
          const offsets = e.isBoss ? [-0.26, 0, 0.26] : [0];
          const spd = e.isBoss ? 290 : 255;
          for (const off of offsets) {
            const a = baseAng + off;
            ctx.projectiles.push({
              id: nextFxId('eproj'),
              fromPlayer: false,
              x: e.x,
              y: e.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: e.isBoss ? 10 : 8,
              damage: e.isBoss ? e.atk * 1.15 : e.atk * 0.95,
              color: e.color,
              life: 1.4,
              pierce: 1,
              element: 'hoa',
              shape: 'fireball',
            });
          }
        }
      }
    } else {
      // Patrol
      const dx = e.patrolTargetX - e.x;
      const dy = e.patrolTargetY - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) {
        e.vx = 0;
        e.vy = 0;
        const a = Math.random() * Math.PI * 2;
        const r = 40 + Math.random() * 80;
        e.patrolTargetX = Math.max(30, Math.min(WORLD_WIDTH - 30, e.spawnX + Math.cos(a) * r));
        e.patrolTargetY = Math.max(30, Math.min(WORLD_HEIGHT - 30, e.spawnY + Math.sin(a) * r));
      } else {
        e.vx = (dx / dist) * (e.speed * 0.45);
        e.vy = (dy / dist) * (e.speed * 0.45);
        e.x += e.vx * dt;
        e.y += e.vy * dt;
      }
    }
  }

  // Check active trial progression
  if (ctx.activeTrial && !ctx.activeTrial.completed) {
    const aliveTrial = ctx.enemies.some((e) => e.trialWaveEntity && e.state !== 'dead');
    if (!aliveTrial) {
      if (ctx.activeTrial.currentWave + 1 < ctx.activeTrial.totalWaves) {
        ctx.activeTrial.currentWave += 1;
        spawnTrialWave(ctx, ctx.activeTrial.currentWave);
        cb.onToast(`Đợt ${ctx.activeTrial.currentWave + 1}/${ctx.activeTrial.totalWaves}!`);
      } else {
        ctx.activeTrial.completed = true;
        const stage = TRIAL_STAGES.find((s) => s.id === ctx.activeTrial!.stageId);
        if (stage) {
          p.tuVi += stage.clearTuViBonus;
          p.spiritStones += stage.clearStonesBonus;
          ctx.activeTrial.totalTuViEarned += stage.clearTuViBonus;
          cb.onAudio('levelup');
          cb.onToast(
            `Thông quan ${stage.name}! +${stage.clearTuViBonus} Tu Vi, +${stage.clearStonesBonus} Linh Thạch`,
          );
        }
      }
    }
  }

  // Update VFX
  for (let i = ctx.slashes.length - 1; i >= 0; i--) {
    ctx.slashes[i].life -= dt;
    if (ctx.slashes[i].life <= 0) ctx.slashes.splice(i, 1);
  }
  for (let i = ctx.skillEffects.length - 1; i >= 0; i--) {
    ctx.skillEffects[i].life -= dt;
    if (ctx.skillEffects[i].life <= 0) ctx.skillEffects.splice(i, 1);
  }
  for (let i = ctx.afterimages.length - 1; i >= 0; i--) {
    ctx.afterimages[i].life -= dt;
    if (ctx.afterimages[i].life <= 0) ctx.afterimages.splice(i, 1);
  }
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const pt = ctx.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.life -= dt;
    if (pt.life <= 0) ctx.particles.splice(i, 1);
  }
  for (let i = ctx.floatingTexts.length - 1; i >= 0; i--) {
    const ft = ctx.floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) ctx.floatingTexts.splice(i, 1);
  }
}

function damagePlayer(
  ctx: CombatWorldContext,
  rawAtk: number,
  playerDef: number,
  cb: CombatCallbacks,
): void {
  const p = ctx.player;
  // Sect defense wall nearby lowers incoming damage
  const hasWall = ctx.buildings.some(
    (b) => b.kind === 'defense_wall' && Math.hypot(b.x - p.x, b.y - p.y) < 260,
  );
  const effectiveDef = playerDef + (hasWall ? 10 : 0);
  const dmg = Math.max(1, Math.round(rawAtk - effectiveDef * 0.5));
  p.hp = Math.max(0, p.hp - dmg);
  p.meditating = false;
  p.sitting = false;
  p.squashX = 0.78;
  p.squashY = 1.24;
  addTrauma(ctx, 0.28);
  spawnFloatingText(ctx, p.x, p.y - 24, `-${dmg}`, '#ff5252', 1.05);
  spawnParticles(ctx, p.x, p.y, '#ff5252', 6, 80);

  if (p.hp <= 0) {
    if (ctx.activeTrial) {
      exitTrialStage(ctx, cb);
    }
    cb.onPlayerDefeated();
  }
}

export function findNearestEnemy(
  ctx: CombatWorldContext,
  x: number,
  y: number,
  maxDist: number,
): Enemy | null {
  let best: Enemy | null = null;
  let bestDist = maxDist;
  for (const e of ctx.enemies) {
    if (e.state === 'dead') continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = e;
    }
  }
  return best;
}
