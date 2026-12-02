import { describe, expect, it } from 'vitest';
import { createMaterialItem } from '../src/data/materials';
import { SoundEngine } from '../src/engine/audio';
import { executePhysicsCraft } from '../src/engine/physicsCraft';
import { pickEntityAt } from '../src/engine/targeting';
import { getEnemySpriteKey, getPlayerSpriteKey } from '../src/engine/renderer';
import { GameWorldState } from '../src/engine/worldState';
import { getItemIconSrc, getSkillIcon, uiIcon } from '../src/ui/icons';

describe('Click targeting, 3-hit attack combos, and skill VFX', () => {
  it('picks NPCs, enemies, and resources by human-height hitbox and returns null on empty ground', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    const npc = world.npcs.find((n) => n.id === 'to_nhan')!;
    const enemy = world.enemies.find((e) => e.zoneId === 'lang_tieu_cac' && e.state !== 'dead')!;
    const res = world.resources.find((r) => r.zoneId === 'lang_tieu_cac')!;

    // Clicking on NPC's upper body/head (y - 50) still selects the NPC
    expect(pickEntityAt(world, npc.x, npc.y - 50)).toEqual({ kind: 'npc', id: npc.id });
    expect(pickEntityAt(world, enemy.x, enemy.y - 30)).toEqual({ kind: 'enemy', id: enemy.id });
    expect(pickEntityAt(world, res.x, res.y - 5)).toEqual({ kind: 'resource', id: res.id });
    expect(pickEntityAt(world, 10, 10)).toBeNull();
  });

  it('cycles 3-hit basic attack combo and creates stronger finisher slash + ring VFX', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    expect(world.player.attackComboStep).toBe(0);

    world.basicAttack(world.player.x + 60, world.player.y);
    expect(world.player.attackComboStep).toBe(1);
    expect(world.slashes.length).toBe(1);
    expect(world.player.attackAnimTimer).toBeGreaterThan(0);

    world.player.attackCooldown = 0;
    world.basicAttack(world.player.x + 60, world.player.y);
    expect(world.player.attackComboStep).toBe(2);

    world.player.attackCooldown = 0;
    world.basicAttack(world.player.x + 60, world.player.y);
    expect(world.player.attackComboStep).toBe(0);
    // Finisher spawns a shockwave ring
    expect(world.skillEffects.some((fx) => fx.kind === 'ring')).toBe(true);
  });

  it('spawns distinct skill visual effects and afterimages for martial skills', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    world.player.unlockedSkills.push('loi_dinh_bo', 'duong_viem_chuong', 'lang_tieu_kiem_quyet');
    world.player.equippedSkills = ['pha_bi_thu', 'loi_dinh_bo', 'duong_viem_chuong', 'lang_tieu_kiem_quyet'];
    world.player.qi = 300;
    world.player.maxQi = 300;

    world.castSkillSlot(0, world.player.x + 50, world.player.y);
    expect(world.skillEffects.some((fx) => fx.kind === 'crack')).toBe(true);

    world.castSkillSlot(1, world.player.x + 120, world.player.y);
    expect(world.afterimages.length).toBeGreaterThanOrEqual(3);
    expect(world.skillEffects.some((fx) => fx.kind === 'lightning')).toBe(true);

    world.castSkillSlot(3, world.player.x + 100, world.player.y);
    expect(world.projectiles.some((pr) => pr.shape === 'crescent')).toBe(true);
  });

  it('opens NPC dialogue immediately when clicked nearby, or walks toward distant NPC/right-click point', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    const npc = world.npcs.find((n) => n.id === 'mong_vo_nhai')!;

    // Distant click sets pendingAction talk_npc
    world.handleWorldClick(npc.x, npc.y - 30, 'left');
    expect(world.selectedTarget).toEqual({ kind: 'npc', id: npc.id });
    expect(world.pendingAction?.kind).toBe('talk_npc');

    // Move player close and update -> automatically opens NPC dialogue
    world.player.x = npc.x - 40;
    world.player.y = npc.y;
    world.update(0.016, 0, 0);
    expect(world.activeNpcDialog?.id).toBe(npc.id);
    expect(world.pendingAction).toBeNull();

    // Right click sets ground move destination + ripple
    world.activeNpcDialog = null;
    world.handleWorldClick(world.player.x + 150, world.player.y + 80, 'right');
    expect(world.pendingAction?.kind).toBe('move');
    expect(world.clickRipples.length).toBeGreaterThan(0);
  });

  it('equips and unequips crafted weapon cleanly and renders SVG icons without emojis', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    const iron = createMaterialItem('huyen_thiet', 1);
    const sand = createMaterialItem('ngan_tinh_sa', 1);
    const crafted = executePhysicsCraft([iron, sand], { process: 'forge', temperature: 1230, pressure: 50, duration: 25 }, 0, () => 0.99);
    expect(crafted.item).toBeDefined();

    world.addItem(crafted.item!, true);
    world.useOrEquipItem(crafted.item!.uid);
    expect(world.player.equipped.weapon?.uid).toBe(crafted.item!.uid);

    world.unequipItem('weapon');
    expect(world.player.equipped.weapon).toBeUndefined();
    expect(world.player.inventory.some((i) => i.uid === crafted.item!.uid)).toBe(true);

    expect(uiIcon('swords')).toContain('./assets/icons/icon_weapon.jpg');
    expect(getSkillIcon('pha_bi_thu')).toContain('./assets/icons/icon_skill_palm.jpg');
    expect(getItemIconSrc(crafted.item!)).toBe('./assets/icons/icon_weapon.jpg');
    expect(world.enemies.length).toBeGreaterThanOrEqual(35);
    expect(world.enemies.some((e) => getEnemySpriteKey(e) === 'enemy_demon')).toBe(true);
    expect(world.enemies.some((e) => getEnemySpriteKey(e) === 'enemy_golem')).toBe(true);
  });

  it('cycles multi-frame walking sprites and distinct postures with sprint speed, trauma decay, and teleport camera snap', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    expect(world.player.posture).toBe('idle');
    expect(getPlayerSpriteKey('disciple', 'idle')).toBe('hero_disciple');
    expect(getPlayerSpriteKey('disciple', 'walk', 0)).toBe('hero_disciple_walk1');
    expect(getPlayerSpriteKey('disciple', 'walk', 1)).toBe('hero_disciple');
    expect(getPlayerSpriteKey('disciple', 'walk', 2)).toBe('hero_disciple_walk2');

    const startX = world.player.x;
    world.update(0.05, 1, 0);
    const walkDx = world.player.x - startX;
    expect(world.player.posture).toBe('walk');

    const beforeSprintX = world.player.x;
    world.setSprinting(true);
    world.update(0.05, 1, 0);
    const runDx = world.player.x - beforeSprintX;
    expect(world.player.posture).toBe('run');
    expect(runDx).toBeGreaterThan(walkDx * 1.45);
    expect(getPlayerSpriteKey('disciple', 'run')).toBe('hero_disciple_run');

    world.toggleSit();
    world.update(0.05, 0, 0);
    expect(world.player.sitting).toBe(true);
    expect(world.player.posture).toBe('sit');
    expect(getPlayerSpriteKey('disciple', 'sit')).toBe('hero_disciple_sit');

    // Moving stands the character back up automatically
    world.update(0.05, 1, 0);
    expect(world.player.sitting).toBe(false);
    expect(world.player.posture).toBe('run');

    world.setSprinting(false);
    world.basicAttack(world.player.x + 60, world.player.y);
    expect(world.player.posture).toBe('attack');
    expect(world.trauma).toBeGreaterThan(0);
    expect(getPlayerSpriteKey('disciple', 'attack')).toBe('hero_disciple_attack');

    for (let i = 0; i < 40; i++) {
      world.update(0.05, 0, 0);
    }
    expect(world.trauma).toBe(0);
    expect(world.hitStopTimer).toBe(0);

    world.cameraSnapRequested = false;
    world.teleportToZone('bat_da_thanh');
    expect(world.cameraSnapRequested).toBe(true);
  });
});
