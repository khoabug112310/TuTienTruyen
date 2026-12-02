import { describe, expect, it } from 'vitest';
import { SoundEngine } from '../src/engine/audio';
import { GameWorldState } from '../src/engine/worldState';
import { checkPendingStoryEvent } from '../src/engine/storyEngine';
import { tickSectDisciples } from '../src/engine/sect';

describe('Multi-origin story paths and player sect creation', () => {
  it('triggers different initial story events for Commoner vs Disciple origins', () => {
    const commoner = new GameWorldState('commoner', 'Bình Dân', () => {}, () => {}, new SoundEngine());
    const disciple = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());

    const evC = checkPendingStoryEvent(commoner.player, commoner.triggeredEvents);
    const evD = checkPendingStoryEvent(disciple.player, disciple.triggeredEvents);

    expect(evC?.id).toBe('intro_commoner');
    expect(evD?.id).toBe('intro_disciple');
  });

  it('keeps Dương Khai alive as an autonomous NPC when player picks another origin', () => {
    const merchant = new GameWorldState('merchant', 'Chu Thương', () => {}, () => {}, new SoundEngine());
    const duongKhaiNpc = merchant.npcs.find((n) => n.id === 'duong_khai');
    expect(duongKhaiNpc).toBeDefined();
    expect(duongKhaiNpc?.zoneId).toBe('lang_tieu_cac');
  });

  it('allows founding a sect, recruiting an NPC with affinity >= 30, and collecting disciple ticks', () => {
    const world = new GameWorldState('commoner', 'Lâm Phong', () => {}, () => {}, new SoundEngine());
    world.foundPlayerSect('Thanh Vân Tông', 'Tự Do Cầu Đạo');
    expect(world.sect.founded).toBe(true);

    const npc = world.npcs.find((n) => n.id === 'tan_tu_ly')!;
    npc.affinity = 40;
    npc.sectTask = 'trade';
    world.recruitNpc(npc.id);
    expect(world.sect.discipleIds).toContain(npc.id);

    const silverBefore = world.player.silver;
    const logs = tickSectDisciples(world.sect, world.npcs, world.player, (it) => world.addItem(it, true));
    expect(logs.length).toBeGreaterThan(0);
    expect(world.player.silver).toBeGreaterThan(silverBefore);
  });
});
