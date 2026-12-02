import { nextItemUid } from '../data/materials';
import {
  Building,
  BuildingKind,
  CraftParams,
  CraftSimulationPreview,
  ElementKey,
  Elements,
  Item,
  ItemRarity,
  MaterialProps,
  ZoneId,
} from '../types/game';

const WUXING_GENERATE: Array<[ElementKey, ElementKey]> = [
  ['moc', 'hoa'],
  ['hoa', 'tho'],
  ['tho', 'kim'],
  ['kim', 'thuy'],
  ['thuy', 'moc'],
];

const WUXING_OVERCOME: Array<[ElementKey, ElementKey]> = [
  ['moc', 'tho'],
  ['tho', 'thuy'],
  ['thuy', 'hoa'],
  ['hoa', 'kim'],
  ['kim', 'moc'],
];

export const ELEMENT_LABELS: Record<ElementKey, string> = {
  kim: 'Kim',
  moc: 'Mộc',
  thuy: 'Thủy',
  hoa: 'Hỏa',
  tho: 'Thổ',
  am: 'Âm',
  duong: 'Dương',
};

const ELEMENT_COLORS: Record<ElementKey, string> = {
  kim: '#cfd9e6',
  moc: '#5ce0b5',
  thuy: '#69c9ff',
  hoa: '#ff6f3c',
  tho: '#d9a441',
  am: '#a477f5',
  duong: '#ffe066',
};

export function aggregateMaterialProps(items: Item[]): MaterialProps {
  const totalCount = Math.max(1, items.length);
  const sum: MaterialProps = {
    mass: 0,
    hardness: 0,
    conductivity: 0,
    qiDensity: 0,
    purity: 0,
    toxicity: 0,
    thermalPoint: 0,
    moisture: 0,
    elements: { kim: 0, moc: 0, thuy: 0, hoa: 0, tho: 0, am: 0, duong: 0 },
  };

  for (const item of items) {
    sum.mass += item.props.mass;
    sum.hardness += item.props.hardness;
    sum.conductivity += item.props.conductivity;
    sum.qiDensity += item.props.qiDensity;
    sum.purity += item.props.purity;
    sum.toxicity += item.props.toxicity;
    sum.thermalPoint += item.props.thermalPoint;
    sum.moisture += item.props.moisture;
    for (const k of Object.keys(sum.elements) as ElementKey[]) {
      sum.elements[k] += item.props.elements[k] ?? 0;
    }
  }

  for (const k of Object.keys(sum.elements) as ElementKey[]) {
    sum.elements[k] /= totalCount;
  }

  return {
    mass: Number(sum.mass.toFixed(2)),
    hardness: sum.hardness / totalCount,
    conductivity: sum.conductivity / totalCount,
    qiDensity: sum.qiDensity / totalCount,
    purity: sum.purity / totalCount,
    toxicity: sum.toxicity / totalCount,
    thermalPoint: sum.thermalPoint / totalCount,
    moisture: sum.moisture / totalCount,
    elements: sum.elements,
  };
}

export function computeElementHarmony(elements: Elements): {
  harmonyScore: number;
  dominant: ElementKey;
  label: string;
} {
  let dominant: ElementKey = 'kim';
  let maxVal = -1;
  for (const k of Object.keys(elements) as ElementKey[]) {
    if (elements[k] > maxVal) {
      maxVal = elements[k];
      dominant = k;
    }
  }

  let gen = 0;
  for (const [a, b] of WUXING_GENERATE) {
    gen += Math.min(elements[a], elements[b]) * 1.4;
  }

  let clash = 0;
  for (const [a, b] of WUXING_OVERCOME) {
    clash += Math.min(elements[a], elements[b]) * 1.35;
  }

  // Âm - Dương interaction: moderate balance helps, extreme collision destabilizes
  const yinYangMin = Math.min(elements.am, elements.duong);
  const yinYangMax = Math.max(elements.am, elements.duong);
  if (yinYangMin > 0.38 && yinYangMax > 0.55) {
    clash += (yinYangMin - 0.3) * 0.9;
  } else if (yinYangMin > 0.15) {
    gen += yinYangMin * 0.4;
  }

  const raw = Math.max(-1, Math.min(1, gen - clash));
  let label = 'Trung Hòa';
  if (raw >= 0.35) label = 'Ngũ Hành Đại Sinh';
  else if (raw >= 0.1) label = 'Tương Sinh Ổn Định';
  else if (raw <= -0.35) label = 'Ngũ Hành Xung Khắc Mạnh';
  else if (raw <= -0.1) label = 'Khí Tính Bài Xích';

  return { harmonyScore: Number(raw.toFixed(2)), dominant, label };
}

export function previewPhysicsSimulation(
  inputs: Item[],
  params: CraftParams,
): CraftSimulationPreview {
  if (inputs.length === 0) {
    return {
      harmonyScore: 0,
      harmonyLabel: 'Chưa có vật liệu',
      dominantElement: 'kim',
      thermalEfficiency: 0,
      projectedPurity: 0,
      projectedToxicity: 0,
      backlashRisk: 0,
      resultCategory: 'material',
      estimatedTitle: 'Chờ nạp vật liệu',
      summary: 'Chọn 1–4 nguyên liệu bất kỳ để mô phỏng phản ứng vật lý.',
    };
  }

  const agg = aggregateMaterialProps(inputs);
  const harmony = computeElementHarmony(agg.elements);

  // Thermal match bell curve
  const tempDiff = Math.abs(params.temperature - agg.thermalPoint);
  const tempTolerance = Math.max(240, agg.thermalPoint * 0.48);
  const thermalEfficiency = Number(
    Math.exp(-(tempDiff * tempDiff) / (2 * tempTolerance * tempTolerance)).toFixed(2),
  );

  const pressureFactor = params.pressure / 100;
  const durationFactor = Math.min(1.25, 0.55 + params.duration / 40);

  // Purity rises when temperature matches well, harmony is positive, and duration is sufficient
  let projectedPurity =
    agg.purity * 0.68 +
    thermalEfficiency * 26 * durationFactor +
    harmony.harmonyScore * 16 -
    Math.max(0, (pressureFactor - 0.78) * 28);
  projectedPurity = Math.max(5, Math.min(100, Math.round(projectedPurity)));

  // Alchemy & heating evaporate moisture and burn off part of toxicity when well-regulated
  let projectedToxicity = agg.toxicity;
  if (params.process === 'alchemy') {
    projectedToxicity =
      agg.toxicity * (1 - thermalEfficiency * 0.55) +
      Math.max(0, -harmony.harmonyScore) * 22;
  } else {
    projectedToxicity = agg.toxicity * (1 - thermalEfficiency * 0.25);
  }
  projectedToxicity = Math.max(0, Math.min(100, Math.round(projectedToxicity)));

  // Overheating + clashing elements + excessive pressure = risk of backlash / explosion
  const overheat = Math.max(0, (params.temperature - agg.thermalPoint * 1.35) / 800);
  const clashRisk = Math.max(0, -harmony.harmonyScore * 0.42);
  const pressureRisk = Math.max(0, (params.pressure - 75) / 90);
  const backlashRisk = Number(
    Math.max(0, Math.min(0.92, overheat + clashRisk + pressureRisk - thermalEfficiency * 0.18)).toFixed(2),
  );

  let resultCategory: ItemRarity | string = '';
  let cat: CraftSimulationPreview['resultCategory'] = 'artifact';
  let estimatedTitle = '';

  if (params.process === 'construct') {
    cat = 'building';
    estimatedTitle = 'Công Trình Tông Môn Tự Thiết Kế';
  } else if (params.process === 'forge') {
    if (agg.hardness >= 45 && agg.conductivity >= 45 && agg.mass <= 11) {
      cat = 'weapon';
      estimatedTitle = `Binh Khí Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
    } else if (agg.hardness >= 48 || agg.mass > 9) {
      cat = 'armor';
      estimatedTitle = `Hộ Giáp Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
    } else {
      cat = 'artifact';
      estimatedTitle = `Pháp Bảo Tụ Khí Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
    }
  } else if (params.process === 'alchemy') {
    if (projectedToxicity >= 45) {
      cat = 'pill';
      estimatedTitle = `Độc Đan / Tán Khí Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
    } else {
      cat = 'pill';
      estimatedTitle = `Linh Đan Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
    }
  } else {
    cat = 'talisman';
    estimatedTitle = `Phù Chú Hệ ${ELEMENT_LABELS[harmony.dominant]}`;
  }

  void resultCategory;

  return {
    harmonyScore: harmony.harmonyScore,
    harmonyLabel: harmony.label,
    dominantElement: harmony.dominant,
    thermalEfficiency,
    projectedPurity,
    projectedToxicity,
    backlashRisk,
    resultCategory: cat,
    estimatedTitle,
    summary: `Hợp tính ${ELEMENT_LABELS[harmony.dominant]} | Nhiệt tối ưu ~${Math.round(agg.thermalPoint)}°C | Khớp nhiệt ${Math.round(thermalEfficiency * 100)}% | Tinh khiết dự kiến ${projectedPurity}%`,
  };
}

function resolveRarity(score: number): ItemRarity {
  if (score >= 90) return 'Thánh Phẩm';
  if (score >= 76) return 'Thiên Phẩm';
  if (score >= 58) return 'Địa Phẩm';
  if (score >= 38) return 'Linh Phẩm';
  return 'Phàm Phẩm';
}

export interface PhysicsCraftResult {
  success: boolean;
  backlashExplosion: boolean;
  backlashDamage: number;
  item?: Item;
  message: string;
}

/**
 * Pure physical & Five-Element synthesis.
 * NEVER checks hardcoded item IDs or fixed recipe combinations.
 */
export function executePhysicsCraft(
  inputs: Item[],
  params: CraftParams,
  craftStationBonus = 0,
  rng: () => number = Math.random,
): PhysicsCraftResult {
  if (inputs.length === 0) {
    return {
      success: false,
      backlashExplosion: false,
      backlashDamage: 0,
      message: 'Cần ít nhất 1 vật liệu để tiến hành luyện chế.',
    };
  }

  const agg = aggregateMaterialProps(inputs);
  const sim = previewPhysicsSimulation(inputs, params);
  const elLabel = ELEMENT_LABELS[sim.dominantElement];
  const color = ELEMENT_COLORS[sim.dominantElement];
  const inputNames = inputs.map((i) => i.name);

  // Backlash explosion check (overheated / extreme element clash)
  if (sim.backlashRisk > 0.42 && rng() < sim.backlashRisk * 0.65) {
    // High-energy clash in alchemy/inscribe can accidentally crystallize an unstable Thunder/Chaos Pearl instead of total waste
    const dmg = Math.round(14 + params.pressure * 0.35 + agg.qiDensity * 0.25);
    if (agg.qiDensity >= 50 && rng() < 0.5) {
      const pearl: Item = {
        uid: nextItemUid('unstable'),
        name: `Lôi Bạo Châu (${elLabel})`,
        category: 'talisman',
        rarity: 'Địa Phẩm',
        quantity: 1,
        description:
          'Sản phẩm dị biến do nguyên khí xung khắc mạnh trong lò luyện. Ném vào địch gây sát thương nổ lớn.',
        color: '#ff6b57',
        props: {
          ...agg,
          purity: Math.max(15, sim.projectedPurity - 20),
          toxicity: sim.projectedToxicity,
        },
        stats: {
          atk: Math.round(45 + agg.qiDensity * 1.4 + params.pressure * 0.6),
          aoeRadius: 110,
        },
        craftedFrom: inputNames,
        baseValue: Math.round(65 + agg.qiDensity * 1.8),
        isConsumable: true,
      };
      return {
        success: true,
        backlashExplosion: true,
        backlashDamage: dmg,
        item: pearl,
        message: `Lò luyện nổ tung (-${dmg} HP) nhưng áp suất ngưng tụ bất ngờ tạo thành ${pearl.name}!`,
      };
    }

    return {
      success: false,
      backlashExplosion: true,
      backlashDamage: dmg,
      message: `Phản ứng mất kiểm soát (rủi ro ${Math.round(sim.backlashRisk * 100)}%)! Lò bị nổ nhẹ gây -${dmg} HP, vật liệu hóa thành phế tro.`,
    };
  }

  const qualityScore =
    sim.projectedPurity * 0.55 +
    agg.qiDensity * 0.35 +
    sim.thermalEfficiency * 18 +
    craftStationBonus * 100;
  const rarity = resolveRarity(qualityScore);
  const rarityMult =
    rarity === 'Thánh Phẩm'
      ? 2.1
      : rarity === 'Thiên Phẩm'
        ? 1.65
        : rarity === 'Địa Phẩm'
          ? 1.32
          : rarity === 'Linh Phẩm'
            ? 1.12
            : 0.9;

  const pressureBonus = 1 + (params.pressure / 100) * 0.25;
  const totalInputValue = inputs.reduce((s, it) => s + it.baseValue, 0);

  if (params.process === 'forge') {
    const category = sim.resultCategory as 'weapon' | 'armor' | 'artifact';
    const prefix =
      sim.projectedPurity >= 82
        ? 'Tinh Thuần'
        : sim.harmonyScore >= 0.25
          ? 'Hòa Hợp'
          : agg.mass >= 8
            ? 'Trọng'
            : 'Linh';

    if (category === 'weapon') {
      const atk = Math.max(
        6,
        Math.round(
          ((agg.hardness * 0.42 + agg.conductivity * 0.35 + agg.qiDensity * 0.38) *
            sim.thermalEfficiency *
            rarityMult *
            pressureBonus) /
            2.2,
        ),
      );
      const critChance = Number(Math.min(0.32, (agg.conductivity + sim.projectedPurity) / 720).toFixed(3));
      const poisonDamage = sim.projectedToxicity > 25 ? Math.round(sim.projectedToxicity * 0.35) : 0;

      const weapon: Item = {
        uid: nextItemUid('wpn'),
        name: `${prefix} ${elLabel} Binh (${rarity})`,
        category: 'weapon',
        equipSlot: 'weapon',
        rarity,
        quantity: 1,
        description: `Rèn từ [${inputNames.join(' + ')}] ở ${params.temperature}°C. Độ cứng ${Math.round(agg.hardness)}, dẫn khí ${Math.round(agg.conductivity)}.`,
        color,
        props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
        stats: {
          atk,
          critChance,
          poisonDamage,
          moveSpeedBonus: agg.mass > 10 ? -12 : agg.mass < 3 ? 14 : 0,
        },
        craftedFrom: inputNames,
        baseValue: Math.round((totalInputValue * 1.35 + atk * 3.5) * rarityMult),
      };
      return {
        success: true,
        backlashExplosion: false,
        backlashDamage: 0,
        item: weapon,
        message: `Rèn thành công ${weapon.name} (+${atk} Công)!`,
      };
    }

    if (category === 'armor') {
      const def = Math.max(
        4,
        Math.round(((agg.hardness * 0.5 + agg.mass * 2.4 + sim.projectedPurity * 0.25) * rarityMult) / 2.6),
      );
      const maxHp = Math.round((agg.qiDensity * 1.6 + agg.hardness * 1.2) * rarityMult);
      const armor: Item = {
        uid: nextItemUid('arm'),
        name: `${prefix} ${elLabel} Giáp (${rarity})`,
        category: 'armor',
        equipSlot: 'armor',
        rarity,
        quantity: 1,
        description: `Đúc giáp từ [${inputNames.join(' + ')}] ở ${params.temperature}°C.`,
        color,
        props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
        stats: {
          def,
          maxHp,
          moveSpeedBonus: agg.mass > 12 ? -10 : 4,
        },
        craftedFrom: inputNames,
        baseValue: Math.round((totalInputValue * 1.3 + def * 4.5) * rarityMult),
      };
      return {
        success: true,
        backlashExplosion: false,
        backlashDamage: 0,
        item: armor,
        message: `Chế tác thành công ${armor.name} (+${def} Thủ, +${maxHp} HP)!`,
      };
    }

    // Artifact
    const qiGainBonus = Number(
      Math.min(0.8, ((agg.qiDensity * 0.6 + agg.conductivity * 0.4) / 220) * rarityMult).toFixed(2),
    );
    const maxQi = Math.round((agg.qiDensity * 1.4 + agg.conductivity) * rarityMult);
    const artifact: Item = {
      uid: nextItemUid('art'),
      name: `${elLabel} Linh Bảo (${rarity})`,
      category: 'artifact',
      equipSlot: 'artifact',
      rarity,
      quantity: 1,
      description: `Pháp bảo dẫn khí chế từ [${inputNames.join(' + ')}]. Tăng tốc độ hấp thụ linh khí.`,
      color,
      props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
      stats: {
        maxQi,
        qiGainBonus,
        atk: Math.round(agg.qiDensity * 0.18 * rarityMult),
      },
      craftedFrom: inputNames,
      baseValue: Math.round((totalInputValue * 1.45 + maxQi * 1.4) * rarityMult),
    };
    return {
      success: true,
      backlashExplosion: false,
      backlashDamage: 0,
      item: artifact,
      message: `Luyện thành pháp bảo ${artifact.name} (+${Math.round(qiGainBonus * 100)}% Tụ Linh)!`,
    };
  }

  if (params.process === 'alchemy') {
    const isToxic = sim.projectedToxicity >= 45;
    if (isToxic) {
      const poisonDmg = Math.round((sim.projectedToxicity * 0.9 + agg.qiDensity * 0.5) * rarityMult);
      const toxicPill: Item = {
        uid: nextItemUid('pill'),
        name: `U Minh Độc Đan (${elLabel})`,
        category: 'pill',
        rarity,
        quantity: 1,
        description: `Đan dược mang độc tính cao (${sim.projectedToxicity}%). Dùng khi giao chiến để phóng độc hoặc bán cho Hắc Phong Cốc.`,
        color: '#8f52e8',
        props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
        stats: {
          poisonDamage: poisonDmg,
          aoeRadius: 115,
        },
        craftedFrom: inputNames,
        baseValue: Math.round((totalInputValue * 1.25 + poisonDmg * 1.4) * rarityMult),
        isConsumable: true,
      };
      return {
        success: true,
        backlashExplosion: false,
        backlashDamage: 0,
        item: toxicPill,
        message: `Do độc tính cao (${sim.projectedToxicity}%), ngưng tụ thành ${toxicPill.name}!`,
      };
    }

    const moistureFactor = 0.65 + (agg.moisture / 100) * 0.5;
    const healHp = Math.round((25 + sim.projectedPurity * 0.95) * moistureFactor * rarityMult);
    const healQi = Math.round((18 + agg.conductivity * 0.55) * rarityMult);
    const tuViGain = Math.round((20 + agg.qiDensity * 1.75) * sim.thermalEfficiency * rarityMult);
    const breakthroughBonus = Number(
      Math.min(0.32, (sim.projectedPurity / 360) * (1 + Math.max(0, sim.harmonyScore))).toFixed(3),
    );

    const pill: Item = {
      uid: nextItemUid('pill'),
      name: `${elLabel} Nguyên Đan (${rarity})`,
      category: 'pill',
      rarity,
      quantity: 1,
      description: `Luyện từ [${inputNames.join(' + ')}] ở ${params.temperature}°C. Độ tinh khiết ${sim.projectedPurity}%.`,
      color,
      props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
      stats: {
        healHp,
        healQi,
        tuViGain,
        breakthroughBonus,
        durationSec: 45,
      },
      craftedFrom: inputNames,
      baseValue: Math.round((totalInputValue * 1.4 + tuViGain * 1.2) * rarityMult),
      isConsumable: true,
    };
    return {
      success: true,
      backlashExplosion: false,
      backlashDamage: 0,
      item: pill,
      message: `Thành đan ${pill.name}! (+${tuViGain} Tu Vi, +${Math.round(breakthroughBonus * 100)}% Đột Phá)`,
    };
  }

  // Inscribe process -> Talisman
  const talismanAtk = Math.round((agg.conductivity * 0.65 + agg.qiDensity * 0.85) * sim.thermalEfficiency * rarityMult);
  const talisman: Item = {
    uid: nextItemUid('tal'),
    name: `${elLabel} Linh Phù (${rarity})`,
    category: 'talisman',
    rarity,
    quantity: 1,
    description: `Khắc từ [${inputNames.join(' + ')}] với áp suất ${params.pressure}. Kích hoạt gây sát thương diện rộng hệ ${elLabel}.`,
    color,
    props: { ...agg, purity: sim.projectedPurity, toxicity: sim.projectedToxicity },
    stats: {
      atk: talismanAtk,
      aoeRadius: Math.round(95 + agg.conductivity * 0.65),
    },
    craftedFrom: inputNames,
    baseValue: Math.round((totalInputValue * 1.3 + talismanAtk * 1.5) * rarityMult),
    isConsumable: true,
  };
  return {
    success: true,
    backlashExplosion: false,
    backlashDamage: 0,
    item: talisman,
    message: `Khắc thành công ${talisman.name} (Uy lực ${talismanAtk})!`,
  };
}

export const BUILDING_KIND_LABELS: Record<BuildingKind, { name: string; desc: string; color: string }> = {
  spirit_array: {
    name: 'Tụ Linh Trận',
    desc: 'Khuếch đại mật độ linh khí xung quanh khi tọa thiền, tỷ lệ thuận với Mật độ Linh Khí & Độ dẫn truyền vật liệu.',
    color: '#5ce0b5',
  },
  alchemy_furnace: {
    name: 'Luyện Đan / Rèn Lô',
    desc: 'Tăng phẩm chất khi chế tác gần công trình, tỷ lệ thuận với Nhiệt điểm & Độ tinh khiết vật liệu.',
    color: '#ff7a33',
  },
  warehouse: {
    name: 'Tàng Bảo Khố',
    desc: 'Mở rộng sức chứa tài nguyên và bảo quản hàng hóa cho tông môn.',
    color: '#d9a441',
  },
  trade_pavilion: {
    name: 'Thương Hội Các',
    desc: 'Tăng lượng khách NPC tới giao dịch và lợi nhuận bán hàng tại chỗ.',
    color: '#f3ca6d',
  },
  disciple_hall: {
    name: 'Đệ Tử Xá',
    desc: 'Tăng sản lượng thu hoạch và tốc độ tu luyện của các đệ tử tông môn.',
    color: '#69c9ff',
  },
  defense_wall: {
    name: 'Hộ Sơn Trận Tường',
    desc: 'Giảm sát thương nhận vào khi chiến đấu quanh tông môn, độ bền phụ thuộc Độ cứng & Khối lượng vật liệu.',
    color: '#8e9aa8',
  },
};

export function constructBuildingFromMaterials(
  kind: BuildingKind,
  inputs: Item[],
  zoneId: ZoneId,
  x: number,
  y: number,
): Building {
  const agg = aggregateMaterialProps(inputs);
  const meta = BUILDING_KIND_LABELS[kind];
  const durability = Math.round(120 + agg.hardness * 4.5 + agg.mass * 18);

  return {
    id: nextItemUid('bld'),
    kind,
    name: `${meta.name}`,
    zoneId,
    x,
    y,
    durability,
    maxDurability: durability,
    qiAmplifier:
      kind === 'spirit_array'
        ? Number((0.45 + (agg.qiDensity * 0.6 + agg.conductivity * 0.4) / 65).toFixed(2))
        : 0.08,
    craftBonus:
      kind === 'alchemy_furnace'
        ? Number((0.08 + (agg.purity + agg.conductivity) / 900).toFixed(2))
        : 0,
    storageBonus: kind === 'warehouse' ? Math.round(40 + agg.mass * 8 + agg.hardness * 0.8) : 0,
    tradeBonus: kind === 'trade_pavilion' ? Number((0.12 + agg.purity / 450).toFixed(2)) : 0,
    materialsUsed: inputs.map((i) => i.name),
    color: meta.color,
  };
}
