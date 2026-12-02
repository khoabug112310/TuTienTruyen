import { createMaterialItem, MATERIALS } from '../data/materials';
import { ZONES } from '../data/world';
import {
  CharacterState,
  Item,
  NPC,
  PlayerStall,
  ZoneId,
  ZoneMarket,
} from '../types/game';

const ZONE_NATIVE_SUPPLY: Record<ZoneId, string[]> = {
  thanh_son_thon: ['linh_thao_nhat_diep', 'thiet_moc', 'tho_hoang_thach', 'huyen_thiet', 'bach_linh_sam', 'linh_van_moc'],
  lang_tieu_cac: ['thanh_linh_ngoc', 'tu_linh_thach', 'xich_dong_tinh', 'duong_tinh_thao'],
  bat_da_thanh: ['ngan_tinh_sa', 'chu_sa_phu', 'ha_pham_linh_thach'],
  hac_phong_coc: ['u_minh_doc_thao', 'hoa_diem_thach', 'huyet_linh_chi', 'huyet_tinh_thach', 'am_hon_thach'],
  bi_canh_hau_son: ['han_bang_tinh', 'tam_diep_bang_lien', 'duong_viem_qua', 'loi_kich_thach', 'thien_tin_sa', 'tu_dan_hoa', 'phuong_hoang_vu'],
  thuong_van_ta_dia: ['u_minh_doc_thao', 'am_hon_thach', 'huyet_linh_chi', 'huyet_tinh_thach'],
  bang_phong_tuyet_vuc: ['han_bang_tinh', 'tam_diep_bang_lien', 'ngan_tinh_sa', 'tu_linh_thach'],
  co_chien_truong: ['loi_kich_thach', 'thien_tin_sa', 'duong_viem_qua', 'phuong_hoang_vu', 'tu_dan_hoa'],
};

export function createInitialMarkets(): Record<ZoneId, ZoneMarket> {
  const markets = {} as Record<ZoneId, ZoneMarket>;
  for (const z of ZONES) {
    const stock: Record<string, number> = {};
    const demandRate: Record<string, number> = {};
    const priceMultiplier: Record<string, number> = {};
    const nativeIds = ZONE_NATIVE_SUPPLY[z.id];

    for (const mat of MATERIALS) {
      const isNative = nativeIds.includes(mat.id);
      const isTown = z.id === 'bat_da_thanh';
      stock[mat.id] = isNative ? 18 : isTown ? 7 : 3;
      demandRate[mat.id] = isTown ? 1.8 : isNative ? 0.6 : 1.1;
      priceMultiplier[mat.id] = computeScarcityMultiplier(stock[mat.id], isNative);
    }

    markets[z.id] = {
      zoneId: z.id,
      stock,
      demandRate,
      priceMultiplier,
      lastTickAt: 0,
    };
  }
  return markets;
}

export function computeScarcityMultiplier(stock: number, isNative: boolean): number {
  const target = isNative ? 16 : 8;
  const ratio = Math.max(0.15, stock / target);
  // Less stock => higher price; surplus => cheaper price
  const mult = Math.pow(1 / ratio, 0.52);
  return Number(Math.max(0.6, Math.min(2.65, mult)).toFixed(2));
}

export function getIntrinsicItemValue(item: Item): number {
  if (item.category === 'material') {
    return item.baseValue;
  }
  const purityFactor = 0.75 + item.props.purity / 120;
  const qiFactor = 1 + item.props.qiDensity / 180;
  return Math.max(12, Math.round(item.baseValue * purityFactor * qiFactor));
}

export function getMarketBuyPrice(market: ZoneMarket, materialId: string, baseValue: number): number {
  const mult = market.priceMultiplier[materialId] ?? 1;
  return Math.max(4, Math.round(baseValue * mult * 1.1));
}

export function getMarketSellPrice(
  market: ZoneMarket,
  item: Item,
  tradeBonus = 0,
): number {
  const intrinsic = getIntrinsicItemValue(item);
  if (item.templateId && market.priceMultiplier[item.templateId] !== undefined) {
    const mult = market.priceMultiplier[item.templateId];
    return Math.max(3, Math.round(intrinsic * mult * (0.9 + tradeBonus)));
  }

  // Crafted items: valued higher in Bất Dạ Thành or when matching local scarcity
  const zoneBonus =
    market.zoneId === 'bat_da_thanh'
      ? 1.28
      : market.zoneId === 'hac_phong_coc' && item.props.toxicity >= 35
        ? 1.35
        : market.zoneId === 'lang_tieu_cac' && item.category === 'weapon'
          ? 1.22
          : 1.05;

  return Math.max(8, Math.round(intrinsic * zoneBonus * (1 + tradeBonus)));
}

export function tickMarkets(markets: Record<ZoneId, ZoneMarket>): void {
  for (const z of ZONES) {
    const m = markets[z.id];
    const nativeIds = ZONE_NATIVE_SUPPLY[z.id];
    for (const mat of MATERIALS) {
      const isNative = nativeIds.includes(mat.id);
      const current = m.stock[mat.id] ?? 5;
      const produced = isNative ? 1.4 : 0.2;
      const consumed = m.demandRate[mat.id] ?? 0.8;
      const next = Math.max(1, Math.min(36, Math.round(current + produced - consumed * 0.6)));
      m.stock[mat.id] = next;
      m.priceMultiplier[mat.id] = computeScarcityMultiplier(next, isNative);
    }
  }
}

export function buyFromMarket(
  player: CharacterState,
  market: ZoneMarket,
  materialId: string,
  qty: number,
  addItemFn: (item: Item) => boolean,
): { ok: boolean; message: string } {
  const available = market.stock[materialId] ?? 0;
  if (available < qty) {
    return { ok: false, message: 'Kho hàng khu vực không đủ số lượng!' };
  }
  const tplItem = createMaterialItem(materialId, qty);
  const unitPrice = getMarketBuyPrice(market, materialId, tplItem.baseValue);
  const totalCost = unitPrice * qty;
  if (player.silver < totalCost) {
    return { ok: false, message: `Không đủ ngân lượng (cần ${totalCost} lượng).` };
  }
  if (!addItemFn(tplItem)) {
    return { ok: false, message: 'Hành trang quá tải trọng lượng cho phép! Hãy đột phá hoặc bán bớt.' };
  }

  player.silver -= totalCost;
  player.tradesCompleted += 1;
  market.stock[materialId] = available - qty;
  market.priceMultiplier[materialId] = computeScarcityMultiplier(
    market.stock[materialId],
    ZONE_NATIVE_SUPPLY[market.zoneId].includes(materialId),
  );
  return { ok: true, message: `Đã mua ${tplItem.name} x${qty} với giá ${totalCost} lượng.` };
}

export function sellToMarket(
  player: CharacterState,
  market: ZoneMarket,
  itemUid: string,
  qty: number,
  tradeBonus = 0,
): { ok: boolean; message: string } {
  const idx = player.inventory.findIndex((i) => i.uid === itemUid);
  if (idx === -1) return { ok: false, message: 'Không tìm thấy vật phẩm trong túi.' };
  const item = player.inventory[idx];
  const sellQty = Math.min(item.quantity, qty);
  const unitPrice = getMarketSellPrice(market, item, tradeBonus);
  const totalGain = unitPrice * sellQty;

  player.silver += totalGain;
  player.tradesCompleted += 1;

  if (item.templateId && market.stock[item.templateId] !== undefined) {
    market.stock[item.templateId] += sellQty;
    market.priceMultiplier[item.templateId] = computeScarcityMultiplier(
      market.stock[item.templateId],
      ZONE_NATIVE_SUPPLY[market.zoneId].includes(item.templateId),
    );
  }

  if (item.quantity <= sellQty) {
    player.inventory.splice(idx, 1);
  } else {
    item.quantity -= sellQty;
  }

  return { ok: true, message: `Đã bán ${item.name} x${sellQty}, thu về +${totalGain} lượng.` };
}

export function listOnStall(
  player: CharacterState,
  stall: PlayerStall,
  itemUid: string,
  askingPriceSilver: number,
): { ok: boolean; message: string } {
  const idx = player.inventory.findIndex((i) => i.uid === itemUid);
  if (idx === -1) return { ok: false, message: 'Không có vật phẩm này trong hành trang.' };
  const source = player.inventory[idx];
  const single: Item = { ...source, quantity: 1, uid: `${source.uid}_s_${Date.now().toString(36)}` };
  if (source.quantity <= 1) {
    player.inventory.splice(idx, 1);
  } else {
    source.quantity -= 1;
  }

  stall.active = true;
  stall.zoneId = player.zoneId;
  stall.x = player.x + 36;
  stall.y = player.y + 12;
  stall.listings.push({
    itemUid: single.uid,
    item: single,
    askingPriceSilver: Math.max(1, Math.round(askingPriceSilver)),
    listedAt: Date.now(),
  });
  return { ok: true, message: `Đã bày bán ${single.name} với giá ${askingPriceSilver} lượng.` };
}

export function evaluateNpcPurchaseAtStall(
  npc: NPC,
  stall: PlayerStall,
  player: CharacterState,
  tradeBonus = 0,
): string | null {
  if (!stall.active || stall.listings.length === 0) return null;

  for (let i = 0; i < stall.listings.length; i++) {
    const listing = stall.listings[i];
    const intrinsic = getIntrinsicItemValue(listing.item);
    // NPC checks element preference & affinity
    let prefBonus = 1;
    for (const el of npc.preferredElements) {
      if ((listing.item.props.elements[el] ?? 0) >= 0.35) {
        prefBonus += 0.22;
      }
    }
    const maxWilling = Math.round(intrinsic * prefBonus * (1.15 + tradeBonus + Math.max(0, npc.affinity) / 300));
    if (listing.askingPriceSilver <= maxWilling && npc.silver >= listing.askingPriceSilver) {
      npc.silver -= listing.askingPriceSilver;
      npc.affinity = Math.min(100, npc.affinity + 4);
      player.silver += listing.askingPriceSilver;
      player.tradesCompleted += 1;
      stall.totalSalesSilver += listing.askingPriceSilver;
      const log = `${npc.name} đã mua ${listing.item.name} với giá ${listing.askingPriceSilver} lượng!`;
      stall.salesLog.unshift(log);
      if (stall.salesLog.length > 20) stall.salesLog.pop();
      stall.listings.splice(i, 1);
      return log;
    }
  }
  return null;
}

export function getCarryWeight(player: CharacterState): number {
  return Number(
    player.inventory
      .reduce((sum, item) => sum + item.props.mass * item.quantity, 0)
      .toFixed(1),
  );
}
