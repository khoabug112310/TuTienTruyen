import { ZONE_BY_ID } from '../data/world';
import { CharacterState, NPC, PlayerStall, SectState } from '../types/game';
import { evaluateNpcPurchaseAtStall } from './economy';

export function updateNpcs(
  npcs: NPC[],
  player: CharacterState,
  stall: PlayerStall,
  sect: SectState,
  dt: number,
  onToast: (msg: string) => void,
): void {
  const tradeBonus = sect.buildings.reduce((sum, b) => sum + b.tradeBonus, 0);

  for (const npc of npcs) {
    npc.hitFlash = Math.max(0, npc.hitFlash - dt);
    npc.aiTimer -= dt;

    // NPC visits player's active stall if in the same zone
    if (stall.active && stall.listings.length > 0 && npc.zoneId === stall.zoneId) {
      const distToStall = Math.hypot(npc.x - stall.x, npc.y - stall.y);
      if (distToStall < 380 && distToStall > 42 && Math.random() < 0.04) {
        npc.targetX = stall.x + (Math.random() - 0.5) * 44;
        npc.targetY = stall.y + (Math.random() - 0.5) * 44;
      }
      if (distToStall <= 54 && npc.aiTimer <= 0) {
        const bought = evaluateNpcPurchaseAtStall(npc, stall, player, tradeBonus);
        if (bought) {
          onToast(bought);
        }
      }
    }

    if (npc.aiTimer <= 0) {
      npc.aiTimer = 2.6 + Math.random() * 3.5;

      // If recruited to sect, stay near sect HQ
      const anchorX = npc.recruitedToSect
        ? (ZONE_BY_ID[sect.headquartersZone]?.bounds.x ?? 400) + 420
        : npc.homeX;
      const anchorY = npc.recruitedToSect
        ? (ZONE_BY_ID[sect.headquartersZone]?.bounds.y ?? 400) + 460
        : npc.homeY;

      const angle = Math.random() * Math.PI * 2;
      const radius = 35 + Math.random() * 140;
      const zBounds = ZONE_BY_ID[npc.zoneId]?.bounds;
      if (zBounds) {
        npc.targetX = Math.max(
          zBounds.x + 40,
          Math.min(zBounds.x + zBounds.w - 40, anchorX + Math.cos(angle) * radius),
        );
        npc.targetY = Math.max(
          zBounds.y + 40,
          Math.min(zBounds.y + zBounds.h - 40, anchorY + Math.sin(angle) * radius),
        );
      }

      // Autonomous growth for Dương Khai when player is NOT playing as him
      if (npc.id === 'duong_khai' && player.origin !== 'disciple' && Math.random() < 0.08) {
        npc.realmIndex = Math.min(25, npc.realmIndex + 1);
      }
    }

    const dx = npc.targetX - npc.x;
    const dy = npc.targetY - npc.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) {
      const spd = 48;
      npc.x += (dx / dist) * spd * dt;
      npc.y += (dy / dist) * spd * dt;
    }
  }
}

export function findNearestNpc(npcs: NPC[], x: number, y: number, maxDist = 72): NPC | null {
  let best: NPC | null = null;
  let bestDist = maxDist;
  for (const npc of npcs) {
    const d = Math.hypot(npc.x - x, npc.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = npc;
    }
  }
  return best;
}
