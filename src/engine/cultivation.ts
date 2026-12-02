import { getRealm, REALMS } from '../data/realms';
import { SKILL_BY_ID } from '../data/skills';
import { ZONE_BY_ID } from '../data/world';
import { Building, CharacterState } from '../types/game';

export function getLocalQiMultiplier(player: CharacterState, buildings: Building[]): number {
  const zone = ZONE_BY_ID[player.zoneId];
  let mult = zone ? zone.ambientQiDensity : 1.0;

  for (const b of buildings) {
    if (b.zoneId === player.zoneId && b.qiAmplifier > 0) {
      const dist = Math.hypot(b.x - player.x, b.y - player.y);
      if (dist < 280) {
        mult += b.qiAmplifier;
      }
    }
  }

  if (player.hasBlackBook) {
    mult *= 1.35;
  }

  if (player.equipped.artifact?.stats.qiGainBonus) {
    mult *= 1 + player.equipped.artifact.stats.qiGainBonus;
  }

  return Number(mult.toFixed(2));
}

export function stepMeditation(
  player: CharacterState,
  buildings: Building[],
  dt: number,
): { tuViGained: number; qiGained: number } {
  if (!player.meditating) return { tuViGained: 0, qiGained: 0 };

  const realm = getRealm(player.realmIndex);
  const mult = getLocalQiMultiplier(player, buildings);
  const baseRate = 6 + realm.index * 2.2;
  const tuViGained = baseRate * mult * dt;
  const qiGained = (8 + realm.index * 1.4) * mult * dt;
  const hpGained = Math.max(2, player.maxHp * 0.03) * dt;

  player.tuVi += tuViGained;
  player.qi = Math.min(player.maxQi, player.qi + qiGained);
  player.hp = Math.min(player.maxHp, player.hp + hpGained);

  return { tuViGained, qiGained };
}

export interface BreakthroughResult {
  success: boolean;
  backlashDamage: number;
  newRealmName: string;
  unlockedSkillName?: string;
  message: string;
}

export function getBreakthroughChance(player: CharacterState): number {
  const current = getRealm(player.realmIndex);
  const next = REALMS[player.realmIndex + 1];
  if (!next) return 0;

  const buffBonus = player.buffs.reduce((sum, b) => sum + b.breakthroughBonus, 0);
  const blackBookBonus = player.hasBlackBook ? 0.14 : 0;
  const overflowRatio = Math.min(0.18, Math.max(0, (player.tuVi / current.tuViRequired - 1) * 0.1));
  const raw = 1 - next.breakthroughDifficulty * 0.72 + buffBonus + blackBookBonus + overflowRatio;
  return Math.max(0.25, Math.min(0.99, raw));
}

export function attemptBreakthrough(
  player: CharacterState,
  rng: () => number = Math.random,
): BreakthroughResult {
  const current = getRealm(player.realmIndex);
  const next = REALMS[player.realmIndex + 1];
  if (!next) {
    return {
      success: false,
      backlashDamage: 0,
      newRealmName: current.fullName,
      message: 'Ngươi đã đạt tới đỉnh phong Võ Đạo hiện tại!',
    };
  }

  if (player.tuVi < current.tuViRequired) {
    return {
      success: false,
      backlashDamage: 0,
      newRealmName: current.fullName,
      message: `Cần ${Math.ceil(current.tuViRequired - player.tuVi)} Tu Vi nữa mới có thể xung kích ${next.fullName}.`,
    };
  }

  const chance = getBreakthroughChance(player);
  const roll = rng();

  if (roll <= chance) {
    player.tuVi = Math.max(0, player.tuVi - current.tuViRequired);
    player.realmIndex = next.index;
    player.maxHp = next.maxHp;
    player.maxQi = next.maxQi;
    player.atk = next.baseAtk;
    player.def = next.baseDef;
    player.maxCarryWeight = next.maxCarryWeight;
    player.hp = player.maxHp;
    player.qi = player.maxQi;

    let unlockedSkillName: string | undefined;
    if (next.unlockSkillId && !player.unlockedSkills.includes(next.unlockSkillId)) {
      player.unlockedSkills.push(next.unlockSkillId);
      if (player.equippedSkills.length < 4) {
        player.equippedSkills.push(next.unlockSkillId);
      }
      unlockedSkillName = SKILL_BY_ID[next.unlockSkillId]?.name;
    }

    const msg = unlockedSkillName
      ? `Đột phá thành công lên ${next.fullName}! Lĩnh ngộ võ kỹ mới: ${unlockedSkillName}.`
      : `Đột phá thành công lên ${next.fullName}!`;

    player.journalLogs.unshift(msg);
    if (player.journalLogs.length > 40) player.journalLogs.pop();

    return {
      success: true,
      backlashDamage: 0,
      newRealmName: next.fullName,
      unlockedSkillName,
      message: msg,
    };
  }

  // Failed breakthrough: lose partial TuVi and suffer mild Qi backlash
  const lostTuVi = Math.round(current.tuViRequired * 0.22);
  player.tuVi = Math.max(0, player.tuVi - lostTuVi);
  const dmg = Math.max(5, Math.round(player.maxHp * 0.16));
  player.hp = Math.max(1, player.hp - dmg);

  return {
    success: false,
    backlashDamage: dmg,
    newRealmName: current.fullName,
    message: `Đột phá thất bại! Khí huyết chấn động (-${dmg} HP, hao tổn ${lostTuVi} Tu Vi). Hãy dùng đan dược bổ trợ rồi thử lại.`,
  };
}
