import { describe, expect, it } from 'vitest';
import { SoundEngine } from '../src/engine/audio';
import {
  computeScarcityMultiplier,
  createInitialMarkets,
  evaluateNpcPurchaseAtStall,
  getMarketBuyPrice,
  listOnStall,
} from '../src/engine/economy';
import { GameWorldState } from '../src/engine/worldState';
import { createMaterialItem } from '../src/data/materials';

describe('Physical supply-demand economy and NPC stall trading', () => {
  it('increases price multiplier when regional stock is scarce vs abundant', () => {
    const abundant = computeScarcityMultiplier(24, true);
    const scarce = computeScarcityMultiplier(2, true);
    expect(scarce).toBeGreaterThan(abundant);
  });

  it('reflects regional price differences between native source and distant market', () => {
    const markets = createInitialMarkets();
    const nativePrice = getMarketBuyPrice(markets.thanh_son_thon, 'thiet_moc', 15);
    const distantPrice = getMarketBuyPrice(markets.bi_canh_hau_son, 'thiet_moc', 15);
    expect(distantPrice).toBeGreaterThan(nativePrice);
  });

  it('allows player to list item on stall and NPC to buy it when price is fair', () => {
    const world = new GameWorldState('merchant', 'Chu Thương', () => {}, () => {}, new SoundEngine());
    const jade = createMaterialItem('thanh_linh_ngoc', 1);
    world.addItem(jade, true);

    const listed = listOnStall(world.player, world.stall, jade.uid, 70);
    expect(listed.ok).toBe(true);
    expect(world.stall.active).toBe(true);
    expect(world.stall.listings.length).toBe(1);

    const silverBefore = world.player.silver;
    const npc = world.npcs.find((n) => n.id === 'thuong_nhan_chu')!;
    const log = evaluateNpcPurchaseAtStall(npc, world.stall, world.player, 0.1);

    expect(log).not.toBeNull();
    expect(world.player.silver).toBe(silverBefore + 70);
    expect(world.stall.listings.length).toBe(0);
  });
});
