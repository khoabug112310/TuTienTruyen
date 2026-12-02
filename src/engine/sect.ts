import { createMaterialItem } from '../data/materials';
import {
  BuildingKind,
  CharacterState,
  Item,
  NPC,
  SectState,
} from '../types/game';
import { constructBuildingFromMaterials } from './physicsCraft';

export function foundSect(
  sect: SectState,
  player: CharacterState,
  name: string,
  motto: string,
): { ok: boolean; message: string } {
  const cleanName = name.trim();
  if (!cleanName) return { ok: false, message: 'Tên tông môn không được để trống.' };
  if (sect.founded) return { ok: false, message: `Ngươi đã lập ${sect.name} rồi.` };

  sect.founded = true;
  sect.name = cleanName;
  sect.motto = motto.trim() || 'Võ Đạo Vô Chỉ Cảnh';
  sect.headquartersZone = player.zoneId;
  sect.reputation += 25;
  player.journalLogs.unshift(`Khai sơn lập phái: [${sect.name}] tại ${player.zoneId}!`);
  return { ok: true, message: `Chính thức khai sơn lập phái [${sect.name}]!` };
}

export function buildSectStructure(
  sect: SectState,
  player: CharacterState,
  kind: BuildingKind,
  selectedItemUids: string[],
): { ok: boolean; message: string } {
  if (!sect.founded) {
    return { ok: false, message: 'Hãy lập Tông Môn trước khi xây dựng công trình!' };
  }
  if (selectedItemUids.length === 0 || selectedItemUids.length > 4) {
    return { ok: false, message: 'Chọn từ 1–4 nguyên liệu để ghép thành công trình.' };
  }

  const materials: Item[] = [];
  for (const uid of selectedItemUids) {
    const it = player.inventory.find((i) => i.uid === uid);
    if (!it) return { ok: false, message: 'Không tìm thấy nguyên liệu đã chọn.' };
    materials.push(it);
  }

  // Consume 1 unit of each selected material
  for (const uid of selectedItemUids) {
    const idx = player.inventory.findIndex((i) => i.uid === uid);
    if (idx !== -1) {
      if (player.inventory[idx].quantity <= 1) {
        player.inventory.splice(idx, 1);
      } else {
        player.inventory[idx].quantity -= 1;
      }
    }
  }

  const offsetAngle = sect.buildings.length * 1.1;
  const bx = player.x + Math.cos(offsetAngle) * 70;
  const by = player.y + Math.sin(offsetAngle) * 70;
  const building = constructBuildingFromMaterials(kind, materials, player.zoneId, bx, by);
  sect.buildings.push(building);
  sect.reputation += 10;

  return {
    ok: true,
    message: `Đã dựng ${building.name} (Độ bền ${building.durability}, Tụ Linh +${Math.round(building.qiAmplifier * 100)}%)!`,
  };
}

export function recruitNpcToSect(
  sect: SectState,
  npc: NPC,
): { ok: boolean; message: string } {
  if (!sect.founded) {
    return { ok: false, message: 'Hãy thành lập Tông Môn trước khi chiêu mộ đệ tử.' };
  }
  if (npc.recruitedToSect) {
    return { ok: false, message: `${npc.name} đã là đệ tử của ${sect.name}.` };
  }
  if (npc.role === 'elder' || npc.role === 'bandit') {
    return { ok: false, message: `${npc.name} thuộc thế lực khác, khó lòng bái nhập sơn môn.` };
  }
  if (npc.affinity < 30) {
    return { ok: false, message: `Hảo cảm với ${npc.name} cần đạt ít nhất 30 để chiêu mộ (hiện tại: ${npc.affinity}).` };
  }

  npc.recruitedToSect = true;
  if (!sect.discipleIds.includes(npc.id)) {
    sect.discipleIds.push(npc.id);
  }
  sect.reputation += 15;
  return { ok: true, message: `${npc.name} đã chính thức gia nhập ${sect.name}!` };
}

export function tickSectDisciples(
  sect: SectState,
  npcs: NPC[],
  player: CharacterState,
  addItemFn: (item: Item) => boolean,
): string[] {
  if (!sect.founded || sect.discipleIds.length === 0) return [];
  const logs: string[] = [];
  const hallCount = sect.buildings.filter((b) => b.kind === 'disciple_hall').length;
  const gatherPool = ['linh_thao_nhat_diep', 'thiet_moc', 'huyen_thiet', 'thanh_linh_ngoc', 'bach_linh_sam'];

  for (const id of sect.discipleIds) {
    const npc = npcs.find((n) => n.id === id);
    if (!npc) continue;

    if (npc.sectTask === 'gather') {
      const matId = gatherPool[Math.floor(Math.random() * gatherPool.length)];
      const qty = 1 + (hallCount > 0 ? 1 : 0);
      const item = createMaterialItem(matId, qty);
      addItemFn(item);
      logs.push(`Đệ tử ${npc.name} thu thập được ${item.name} x${qty}.`);
    } else if (npc.sectTask === 'trade') {
      const profit = 25 + hallCount * 15 + Math.round(sect.reputation * 0.2);
      player.silver += profit;
      sect.treasurySilver += Math.round(profit * 0.4);
      logs.push(`Đệ tử ${npc.name} chạy thương buôn mang về +${profit} lượng.`);
    } else if (npc.sectTask === 'cultivate') {
      const tuVi = 12 + hallCount * 8;
      player.tuVi += tuVi;
      npc.realmIndex = Math.min(20, npc.realmIndex + (Math.random() < 0.2 ? 1 : 0));
      logs.push(`Đệ tử ${npc.name} hộ pháp tụ khí (+${tuVi} Tu Vi cho Chưởng Môn).`);
    } else {
      sect.reputation += 1;
    }
  }

  for (const l of logs) {
    sect.pendingLogs.unshift(l);
  }
  if (sect.pendingLogs.length > 30) {
    sect.pendingLogs.length = 30;
  }
  return logs;
}
