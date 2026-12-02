import { Enemy, NPC, ResourceNode, SelectedTarget } from '../types/game';

export interface PickableWorld {
  enemies: Enemy[];
  npcs: NPC[];
  resources: ResourceNode[];
}

/**
 * Picks the topmost interactive entity under world coordinates (wx, wy).
 * Uses standing human-height hitboxes [y - 90 .. y + 16] for characters & enemies
 * so clicking on a character's head or torso selects them accurately.
 */
export function pickEntityAt(
  world: PickableWorld,
  wx: number,
  wy: number,
): SelectedTarget | null {
  let bestEnemy: { id: string; dist: number } | null = null;
  for (const e of world.enemies) {
    if (e.state === 'dead') continue;
    const halfW = Math.max(26, e.radius + 10);
    const height = e.isBoss ? 108 : 88;
    if (Math.abs(wx - e.x) <= halfW && wy >= e.y - height && wy <= e.y + 18) {
      const centerDist = Math.hypot(wx - e.x, wy - (e.y - height * 0.45));
      if (!bestEnemy || centerDist < bestEnemy.dist) {
        bestEnemy = { id: e.id, dist: centerDist };
      }
    }
  }
  if (bestEnemy) return { kind: 'enemy', id: bestEnemy.id };

  let bestNpc: { id: string; dist: number } | null = null;
  for (const n of world.npcs) {
    if (Math.abs(wx - n.x) <= 28 && wy >= n.y - 90 && wy <= n.y + 16) {
      const centerDist = Math.hypot(wx - n.x, wy - (n.y - 42));
      if (!bestNpc || centerDist < bestNpc.dist) {
        bestNpc = { id: n.id, dist: centerDist };
      }
    }
  }
  if (bestNpc) return { kind: 'npc', id: bestNpc.id };

  let bestNode: { id: string; dist: number } | null = null;
  for (const r of world.resources) {
    if (r.amount <= 0) continue;
    const d = Math.hypot(wx - r.x, wy - (r.y - 8));
    if (d <= 34 && (!bestNode || d < bestNode.dist)) {
      bestNode = { id: r.id, dist: d };
    }
  }
  if (bestNode) return { kind: 'resource', id: bestNode.id };

  return null;
}

export function getTargetPosition(
  world: PickableWorld,
  target: SelectedTarget | null,
): { x: number; y: number; alive: boolean } | null {
  if (!target) return null;
  if (target.kind === 'enemy') {
    const e = world.enemies.find((it) => it.id === target.id);
    if (!e || e.state === 'dead') return null;
    return { x: e.x, y: e.y, alive: true };
  }
  if (target.kind === 'npc') {
    const n = world.npcs.find((it) => it.id === target.id);
    if (!n) return null;
    return { x: n.x, y: n.y, alive: true };
  }
  const r = world.resources.find((it) => it.id === target.id);
  if (!r || r.amount <= 0) return null;
  return { x: r.x, y: r.y, alive: true };
}
