import { describe, expect, it } from 'vitest';
import { createMaterialItem } from '../src/data/materials';
import {
  constructBuildingFromMaterials,
  executePhysicsCraft,
  previewPhysicsSimulation,
} from '../src/engine/physicsCraft';

describe('Physics-based recipe-free crafting', () => {
  it('forges a weapon from arbitrary metal + conductive materials based on physical props', () => {
    const iron = createMaterialItem('huyen_thiet', 1);
    const silverSand = createMaterialItem('ngan_tinh_sa', 1);

    const result = executePhysicsCraft(
      [iron, silverSand],
      { process: 'forge', temperature: 1250, pressure: 55, duration: 25 },
      0,
      () => 0.99,
    );

    expect(result.success).toBe(true);
    expect(result.item).toBeDefined();
    expect(result.item?.category).toBe('weapon');
    expect((result.item?.stats.atk ?? 0) > 0).toBe(true);
    expect(result.item?.craftedFrom).toEqual([iron.name, silverSand.name]);
  });

  it('produces higher purity pill at optimal temperature vs cold under-heated temperature', () => {
    const herb1 = createMaterialItem('bach_linh_sam', 1);
    const herb2 = createMaterialItem('tu_dan_hoa', 1);

    const optimal = previewPhysicsSimulation([herb1, herb2], {
      process: 'alchemy',
      temperature: 475,
      pressure: 45,
      duration: 25,
    });

    const tooCold = previewPhysicsSimulation([herb1, herb2], {
      process: 'alchemy',
      temperature: 120,
      pressure: 45,
      duration: 25,
    });

    expect(optimal.thermalEfficiency).toBeGreaterThan(tooCold.thermalEfficiency);
    expect(optimal.projectedPurity).toBeGreaterThan(tooCold.projectedPurity);
  });

  it('produces a toxic pill when high-toxicity materials are refined without purification', () => {
    const poisonHerb = createMaterialItem('u_minh_doc_thao', 1);
    const result = executePhysicsCraft(
      [poisonHerb],
      { process: 'alchemy', temperature: 950, pressure: 60, duration: 15 },
      0,
      () => 0.99,
    );

    expect(result.success).toBe(true);
    expect(result.item?.category).toBe('pill');
    expect((result.item?.stats.poisonDamage ?? 0) > 0).toBe(true);
  });

  it('triggers backlash risk when clashing elements are overheated at extreme pressure', () => {
    const fireStone = createMaterialItem('hoa_diem_thach', 1);
    const iceCrystal = createMaterialItem('han_bang_tinh', 1);

    const sim = previewPhysicsSimulation([fireStone, iceCrystal], {
      process: 'alchemy',
      temperature: 1850,
      pressure: 95,
      duration: 15,
    });

    expect(sim.harmonyScore).toBeLessThan(0);
    expect(sim.backlashRisk).toBeGreaterThan(0.45);

    const res = executePhysicsCraft(
      [fireStone, iceCrystal],
      { process: 'alchemy', temperature: 1850, pressure: 95, duration: 15 },
      0,
      () => 0.05,
    );
    expect(res.backlashExplosion).toBe(true);
    expect(res.backlashDamage).toBeGreaterThan(0);
  });

  it('constructs a sect Spirit Array whose qiAmplifier scales from physical material density', () => {
    const lowQi = [createMaterialItem('thiet_moc', 1)];
    const highQi = [createMaterialItem('tu_linh_thach', 1), createMaterialItem('thanh_linh_ngoc', 1)];

    const b1 = constructBuildingFromMaterials('spirit_array', lowQi, 'thanh_son_thon', 100, 100);
    const b2 = constructBuildingFromMaterials('spirit_array', highQi, 'thanh_son_thon', 200, 200);

    expect(b2.qiAmplifier).toBeGreaterThan(b1.qiAmplifier);
    expect(b1.durability).toBeGreaterThan(100);
  });
});
