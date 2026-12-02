import { OriginDef, RealmDef } from '../types/game';

interface MajorRealmSpec {
  majorName: string;
  tiers: string[];
  baseTuVi: number;
  tuViGrowth: number;
  baseHp: number;
  baseQi: number;
  baseAtk: number;
  baseDef: number;
  baseCarry: number;
  difficulty: number;
  auraColor: string;
  unlockSkillAtFirstTier?: string;
}

const NINE_TIERS = [
  'Tầng 1',
  'Tầng 2',
  'Tầng 3',
  'Tầng 4',
  'Tầng 5',
  'Tầng 6',
  'Tầng 7',
  'Tầng 8',
  'Tầng 9',
];

const THREE_TIERS = ['Nhất Tầng', 'Nhị Tầng', 'Tam Tầng'];

const KAITIAN_TIERS = [
  'Nhất Phẩm',
  'Nhị Phẩm',
  'Tam Phẩm',
  'Tứ Phẩm',
  'Ngũ Phẩm',
  'Lục Phẩm',
  'Thất Phẩm',
  'Bát Phẩm',
  'Cửu Phẩm',
];

const MAJOR_SPECS: MajorRealmSpec[] = [
  {
    majorName: 'Thối Thể Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 100,
    tuViGrowth: 1.28,
    baseHp: 140,
    baseQi: 60,
    baseAtk: 14,
    baseDef: 6,
    baseCarry: 65,
    difficulty: 0.08,
    auraColor: '#c7b299',
    unlockSkillAtFirstTier: 'pha_bi_thu',
  },
  {
    majorName: 'Khai Nguyên Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 1200,
    tuViGrowth: 1.26,
    baseHp: 460,
    baseQi: 220,
    baseAtk: 38,
    baseDef: 18,
    baseCarry: 120,
    difficulty: 0.16,
    auraColor: '#5ce0b5',
    unlockSkillAtFirstTier: 'lang_tieu_kiem_quyet',
  },
  {
    majorName: 'Khí Động Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 11000,
    tuViGrowth: 1.24,
    baseHp: 1400,
    baseQi: 650,
    baseAtk: 95,
    baseDef: 44,
    baseCarry: 220,
    difficulty: 0.24,
    auraColor: '#4fa8f5',
    unlockSkillAtFirstTier: 'duong_viem_chuong',
  },
  {
    majorName: 'Ly Hợp Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 95000,
    tuViGrowth: 1.23,
    baseHp: 4200,
    baseQi: 1800,
    baseAtk: 240,
    baseDef: 110,
    baseCarry: 380,
    difficulty: 0.32,
    auraColor: '#a477f5',
    unlockSkillAtFirstTier: 'huyen_bang_tram',
  },
  {
    majorName: 'Chân Nguyên Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 750000,
    tuViGrowth: 1.22,
    baseHp: 13000,
    baseQi: 5200,
    baseAtk: 620,
    baseDef: 280,
    baseCarry: 650,
    difficulty: 0.4,
    auraColor: '#f3ca6d',
    unlockSkillAtFirstTier: 'loi_dinh_bo',
  },
  {
    majorName: 'Thần Du Cảnh',
    tiers: NINE_TIERS,
    baseTuVi: 5500000,
    tuViGrowth: 1.22,
    baseHp: 40000,
    baseQi: 16000,
    baseAtk: 1650,
    baseDef: 720,
    baseCarry: 1200,
    difficulty: 0.48,
    auraColor: '#ff7b54',
    unlockSkillAtFirstTier: 'than_thuc_xung_kich',
  },
  {
    majorName: 'Siêu Phàm Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 38000000,
    tuViGrowth: 1.65,
    baseHp: 125000,
    baseQi: 48000,
    baseAtk: 4500,
    baseDef: 1950,
    baseCarry: 2200,
    difficulty: 0.56,
    auraColor: '#e964ff',
    unlockSkillAtFirstTier: 'tu_linh_ho_thuan',
  },
  {
    majorName: 'Nhập Thánh Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 220000000,
    tuViGrowth: 1.65,
    baseHp: 380000,
    baseQi: 140000,
    baseAtk: 12000,
    baseDef: 5200,
    baseCarry: 4000,
    difficulty: 0.62,
    auraColor: '#ffd700',
  },
  {
    majorName: 'Thánh Vương Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 1100000000,
    tuViGrowth: 1.7,
    baseHp: 1150000,
    baseQi: 420000,
    baseAtk: 34000,
    baseDef: 14500,
    baseCarry: 7500,
    difficulty: 0.68,
    auraColor: '#ff5277',
  },
  {
    majorName: 'Phản Hư Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 5800000000,
    tuViGrowth: 1.7,
    baseHp: 3400000,
    baseQi: 1200000,
    baseAtk: 92000,
    baseDef: 38000,
    baseCarry: 14000,
    difficulty: 0.72,
    auraColor: '#52e3e1',
  },
  {
    majorName: 'Hư Vương Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 32000000000,
    tuViGrowth: 1.75,
    baseHp: 10000000,
    baseQi: 3600000,
    baseAtk: 260000,
    baseDef: 105000,
    baseCarry: 26000,
    difficulty: 0.76,
    auraColor: '#8d7bff',
  },
  {
    majorName: 'Đạo Nguyên Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 180000000000,
    tuViGrowth: 1.8,
    baseHp: 30000000,
    baseQi: 11000000,
    baseAtk: 740000,
    baseDef: 300000,
    baseCarry: 50000,
    difficulty: 0.8,
    auraColor: '#ffad42',
  },
  {
    majorName: 'Đế Tôn Cảnh',
    tiers: THREE_TIERS,
    baseTuVi: 1100000000000,
    tuViGrowth: 1.85,
    baseHp: 90000000,
    baseQi: 32000000,
    baseAtk: 2100000,
    baseDef: 860000,
    baseCarry: 95000,
    difficulty: 0.85,
    auraColor: '#ff3b3b',
  },
  {
    majorName: 'Khai Thiên Cảnh',
    tiers: KAITIAN_TIERS,
    baseTuVi: 8500000000000,
    tuViGrowth: 1.5,
    baseHp: 300000000,
    baseQi: 110000000,
    baseAtk: 6800000,
    baseDef: 2800000,
    baseCarry: 250000,
    difficulty: 0.9,
    auraColor: '#ffffff',
  },
];

function buildRealms(): RealmDef[] {
  const list: RealmDef[] = [
    {
      index: 0,
      majorName: 'Phàm Nhân',
      subName: 'Bách Tính',
      fullName: 'Phàm Nhân',
      tuViRequired: 60,
      maxHp: 100,
      maxQi: 35,
      baseAtk: 10,
      baseDef: 4,
      maxCarryWeight: 45,
      breakthroughDifficulty: 0.02,
      isMajorBreakthrough: false,
      auraColor: '#9aa4ad',
    },
  ];

  let idx = 1;
  for (const spec of MAJOR_SPECS) {
    for (let t = 0; t < spec.tiers.length; t++) {
      const sub = spec.tiers[t];
      const mult = Math.pow(spec.tuViGrowth, t);
      const statScale = Math.pow(1.13, t);
      list.push({
        index: idx,
        majorName: spec.majorName,
        subName: sub,
        fullName: `${spec.majorName} ${sub}`,
        tuViRequired: Math.round(spec.baseTuVi * mult),
        maxHp: Math.round(spec.baseHp * statScale),
        maxQi: Math.round(spec.baseQi * statScale),
        baseAtk: Math.round(spec.baseAtk * statScale),
        baseDef: Math.round(spec.baseDef * statScale),
        maxCarryWeight: Math.round(spec.baseCarry * Math.pow(1.06, t)),
        breakthroughDifficulty:
          t === spec.tiers.length - 1 ? spec.difficulty : spec.difficulty * 0.4,
        isMajorBreakthrough: t === 0,
        auraColor: spec.auraColor,
        unlockSkillId: t === 0 ? spec.unlockSkillAtFirstTier : undefined,
      });
      idx++;
    }
  }

  return list;
}

export const REALMS: RealmDef[] = buildRealms();

export function getRealm(index: number): RealmDef {
  const clamped = Math.max(0, Math.min(index, REALMS.length - 1));
  return REALMS[clamped];
}

export const ORIGINS: OriginDef[] = [
  {
    id: 'commoner',
    title: 'Dân Thường Thanh Sơn',
    subtitle: 'Tự Do Sinh Tồn',
    tag: 'Khởi đầu Phàm Nhân',
    description:
      'Sinh ra tại Thanh Sơn Thôn thuộc Đại Hán Vương Triều. Không gia thế, không tông môn ràng buộc — tự do đốn củi, hái thuốc, buôn bán hay tìm cơ duyên nghịch thiên cải mệnh.',
    startZone: 'thanh_son_thon',
    startSilver: 120,
    startStones: 0,
    startRealmIndex: 0,
    startItems: [
      { materialId: 'thiet_moc', qty: 4 },
      { materialId: 'linh_thao_nhat_diep', qty: 3 },
      { materialId: 'huyen_thiet', qty: 2 },
    ],
    hasBlackBook: false,
    hasStarterSect: false,
  },
  {
    id: 'disciple',
    title: 'Đệ Tử Thí Luyện',
    subtitle: 'Hướng Main — Lăng Tiêu Các',
    tag: 'Thân phận Dương Khai',
    description:
      'Khởi đầu làm đệ tử quét rác thí luyện ở Lăng Tiêu Các (Thối Thể Tầng 2). Dễ chạm trán Tô Nhan, Mộng Vô Nhai, tìm Vô Tự Hắc Thư và bước vào chuỗi thí luyện chính truyện.',
    startZone: 'lang_tieu_cac',
    startSilver: 60,
    startStones: 2,
    startRealmIndex: 2,
    startItems: [
      { materialId: 'linh_thao_nhat_diep', qty: 3 },
      { materialId: 'huyen_thiet', qty: 2 },
      { materialId: 'thanh_linh_ngoc', qty: 1 },
    ],
    hasBlackBook: false,
    hasStarterSect: false,
  },
  {
    id: 'merchant',
    title: 'Hành Thương Bất Dạ Thành',
    subtitle: 'Hướng NPC / Kinh Doanh',
    tag: 'Khởi đầu Giàu Tài Nguyên',
    description:
      'Thương nhân tự do tại Bất Dạ Thành. Sẵn vốn ngân lượng, hàng hóa đa vùng và khả năng bày sạp giao thương, thu mua nguyên liệu hiếm để đầu cơ và luyện chế.',
    startZone: 'bat_da_thanh',
    startSilver: 620,
    startStones: 8,
    startRealmIndex: 1,
    startItems: [
      { materialId: 'hoa_diem_thach', qty: 2 },
      { materialId: 'han_bang_tinh', qty: 2 },
      { materialId: 'ngan_tinh_sa', qty: 3 },
      { materialId: 'bach_linh_sam', qty: 3 },
    ],
    hasBlackBook: false,
    hasStarterSect: false,
  },
  {
    id: 'founder',
    title: 'Tán Tu Lập Phái',
    subtitle: 'Hướng Khai Phá Tông Môn',
    tag: 'Khởi đầu Khai Sơn',
    description:
      'Cao thủ Thối Thể Tầng 5 rời khỏi vòng tranh đoạt vương triều, mang theo vật liệu xây dựng để lập tông môn riêng, dựng Tụ Linh Trận, chiêu mộ đệ tử và cạnh tranh cùng Lăng Tiêu Các.',
    startZone: 'thanh_son_thon',
    startSilver: 280,
    startStones: 12,
    startRealmIndex: 5,
    startItems: [
      { materialId: 'thiet_moc', qty: 6 },
      { materialId: 'huyen_thiet', qty: 5 },
      { materialId: 'thanh_linh_ngoc', qty: 4 },
      { materialId: 'tu_linh_thach', qty: 3 },
    ],
    hasBlackBook: false,
    hasStarterSect: true,
  },
];
