import { describe, expect, it } from 'vitest';
import { REALMS } from '../src/data/realms';
import { SoundEngine } from '../src/engine/audio';
import { attemptBreakthrough, stepMeditation } from '../src/engine/cultivation';
import { GameWorldState } from '../src/engine/worldState';

describe('Vo Luyen Dinh Phong realm & cultivation progression', () => {
  it('includes the full progression from Phàm Nhân through Khai Thiên Cảnh', () => {
    const names = REALMS.map((r) => r.majorName);
    expect(names[0]).toBe('Phàm Nhân');
    expect(names).toContain('Thối Thể Cảnh');
    expect(names).toContain('Khai Nguyên Cảnh');
    expect(names).toContain('Chân Nguyên Cảnh');
    expect(names).toContain('Thần Du Cảnh');
    expect(names).toContain('Đế Tôn Cảnh');
    expect(names[names.length - 1]).toBe('Khai Thiên Cảnh');
  });

  it('gains TuVi faster in high-Qi zones like Bí Cảnh Hậu Sơn and with Vô Tự Hắc Thư', () => {
    const w1 = new GameWorldState('commoner', 'A', () => {}, () => {}, new SoundEngine());
    w1.player.meditating = true;
    const gain1 = stepMeditation(w1.player, [], 5).tuViGained;

    w1.teleportToZone('bi_canh_hau_son');
    w1.player.hasBlackBook = true;
    w1.player.meditating = true;
    const gain2 = stepMeditation(w1.player, [], 5).tuViGained;

    expect(gain2).toBeGreaterThan(gain1 * 3);
  });

  it('breaks through to next realm, raises stats and carry weight when TuVi is sufficient', () => {
    const world = new GameWorldState('disciple', 'Dương Khai', () => {}, () => {}, new SoundEngine());
    const startRealm = world.player.realmIndex;
    const startWeight = world.player.maxCarryWeight;
    world.player.tuVi = REALMS[startRealm].tuViRequired + 10;

    const res = attemptBreakthrough(world.player, () => 0.01);
    expect(res.success).toBe(true);
    expect(world.player.realmIndex).toBe(startRealm + 1);
    expect(world.player.maxCarryWeight).toBeGreaterThan(startWeight);
  });
});
