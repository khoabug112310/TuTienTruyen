import { Enemy, NPC, ResourceNode, TrialStageDef, WorldZone, ZoneId } from '../types/game';

export const WORLD_WIDTH = 3600;
export const WORLD_HEIGHT = 3600;

export const ZONES: WorldZone[] = [
  {
    id: 'thanh_son_thon',
    name: 'Thanh Sơn Thôn',
    subtitle: 'Đại Hán Biên Cảnh • Linh Khí Nhạt',
    bounds: { x: 0, y: 0, w: 1200, h: 1200 },
    ambientQiDensity: 1.0,
    dangerLevel: 1,
    groundColor: '#1f3327',
    accentColor: '#4fa876',
    description:
      'Ngôi làng yên bình dưới chân dãy Thanh Sơn. Rừng Thiết Mộc, dược liệu sơ cấp và đất trống thích hợp để dân thường mưu sinh hoặc tán tu khởi dựng sơn môn.',
  },
  {
    id: 'lang_tieu_cac',
    name: 'Lăng Tiêu Các',
    subtitle: 'Võ Đạo Tông Môn • Trung Đô',
    bounds: { x: 1200, y: 0, w: 1200, h: 1200 },
    ambientQiDensity: 1.85,
    dangerLevel: 2,
    groundColor: '#232c35',
    accentColor: '#d9a441',
    description:
      'Tông môn nơi Dương Khai từng làm đệ tử thí luyện quét rác. Sân đá thanh u, có bia đá thí luyện và nhiều cơ duyên ẩn giấu trong hậu viện.',
  },
  {
    id: 'bat_da_thanh',
    name: 'Bất Dạ Thành',
    subtitle: 'Thương Hội Đại Hán Vương Triều',
    bounds: { x: 2400, y: 0, w: 1200, h: 1200 },
    ambientQiDensity: 1.45,
    dangerLevel: 1,
    groundColor: '#2d2520',
    accentColor: '#f3ca6d',
    description:
      'Đô thành phồn hoa bậc nhất Đại Hán Vương Triều. Phù hợp mở sạp giao thương, buôn chênh lệch hàng hóa giữa các vùng và thu mua dược liệu hiếm.',
  },
  {
    id: 'hac_phong_coc',
    name: 'Hắc Phong Cốc',
    subtitle: 'Địa Bàn Huyết Chiến Bang • Hiểm Địa',
    bounds: { x: 0, y: 1200, w: 1800, h: 1200 },
    ambientQiDensity: 2.4,
    dangerLevel: 4,
    groundColor: '#2b1e21',
    accentColor: '#d9534f',
    description:
      'Thung lũng gió đen mang sát khí và địa hỏa. Đầy rẫy đệ tử Huyết Chiến Bang, độc thảo và khoáng thạch hỏa tính giá trị cao.',
  },
  {
    id: 'bi_canh_hau_son',
    name: 'Bí Cảnh Hậu Sơn',
    subtitle: 'Cổ Địa Tụ Linh • Yêu Thú Hoành Hành',
    bounds: { x: 1800, y: 1200, w: 1800, h: 1200 },
    ambientQiDensity: 3.6,
    dangerLevel: 5,
    groundColor: '#1b2636',
    accentColor: '#72d5ff',
    description:
      'Bí cảnh thiên địa linh khí cực thịnh, ẩn chứa Hàn Băng Tinh, Lôi Kích Thạch, Thiên Tín Sa cùng yêu thú hung hãn.',
  },
  {
    id: 'thuong_van_ta_dia',
    name: 'Thương Vân Tà Địa',
    subtitle: 'Đầm Độc Tà Tu • Sát Khí Nặng Nề',
    bounds: { x: 0, y: 2400, w: 1200, h: 1200 },
    ambientQiDensity: 4.1,
    dangerLevel: 6,
    groundColor: '#1d2724',
    accentColor: '#9b6bff',
    description:
      'Vùng đầm lầy chướng khí phương Nam, tà tu và độc thú tụ tập quanh mạch Âm Hồn Thạch và U Minh Độc Thảo.',
  },
  {
    id: 'bang_phong_tuyet_vuc',
    name: 'Băng Phong Tuyết Vực',
    subtitle: 'Băng Sơn Cực Hàn • Cổ Thạch Thủ Vệ',
    bounds: { x: 1200, y: 2400, w: 1200, h: 1200 },
    ambientQiDensity: 4.8,
    dangerLevel: 7,
    groundColor: '#1e2c3a',
    accentColor: '#91f2ff',
    description:
      'Đỉnh tuyết vạn năm hàn khí thấu xương, nơi ngưng kết Hàn Băng Tinh và Tam Diệp Băng Liên thượng hạng.',
  },
  {
    id: 'co_chien_truong',
    name: 'Cổ Chiến Trường',
    subtitle: 'Di Tích Thượng Cổ • Chiến Ma Hoành Hành',
    bounds: { x: 2400, y: 2400, w: 1200, h: 1200 },
    ambientQiDensity: 5.8,
    dangerLevel: 8,
    groundColor: '#2a221d',
    accentColor: '#ff944d',
    description:
      'Chiến trường cổ đại vùi lấp tàn binh thánh phẩm. Linh khí cuồng bạo thích hợp cao thủ Chân Nguyên trở lên lịch luyện.',
  },
];

export const ZONE_BY_ID: Record<ZoneId, WorldZone> = Object.fromEntries(
  ZONES.map((z) => [z.id, z]),
) as Record<ZoneId, WorldZone>;

export function getZoneAt(x: number, y: number): WorldZone {
  for (const z of ZONES) {
    if (
      x >= z.bounds.x &&
      x < z.bounds.x + z.bounds.w &&
      y >= z.bounds.y &&
      y < z.bounds.y + z.bounds.h
    ) {
      return z;
    }
  }
  return ZONES[0];
}

export function createInitialResourceNodes(): ResourceNode[] {
  const specs: Array<Omit<ResourceNode, 'id' | 'respawnTimer'>> = [
    // Thanh Sơn Thôn
    { zoneId: 'thanh_son_thon', x: 240, y: 260, materialId: 'linh_thao_nhat_diep', label: 'Bụi Nhất Diệp Thảo', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 22, color: '#52d681' },
    { zoneId: 'thanh_son_thon', x: 430, y: 420, materialId: 'thiet_moc', label: 'Rừng Thiết Mộc', kind: 'wood', amount: 4, maxAmount: 4, respawnDuration: 24, color: '#8b5e3c' },
    { zoneId: 'thanh_son_thon', x: 760, y: 310, materialId: 'huyen_thiet', label: 'Mỏ Huyền Thiết Nông', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 28, color: '#6b7a8c' },
    { zoneId: 'thanh_son_thon', x: 920, y: 780, materialId: 'bach_linh_sam', label: 'Gốc Bách Linh Sâm', kind: 'herb', amount: 2, maxAmount: 2, respawnDuration: 32, color: '#88e89e' },
    { zoneId: 'thanh_son_thon', x: 350, y: 920, materialId: 'tho_hoang_thach', label: 'Mỏ Thổ Hoàng Thạch', kind: 'ore', amount: 4, maxAmount: 4, respawnDuration: 25, color: '#c29d53' },
    { zoneId: 'thanh_son_thon', x: 640, y: 690, materialId: 'linh_van_moc', label: 'Cổ Thụ Linh Văn', kind: 'wood', amount: 2, maxAmount: 2, respawnDuration: 35, color: '#3e8c68' },

    // Lăng Tiêu Các
    { zoneId: 'lang_tieu_cac', x: 1420, y: 270, materialId: 'thanh_linh_ngoc', label: 'Mạch Thanh Linh Ngọc', kind: 'crystal', amount: 3, maxAmount: 3, respawnDuration: 30, color: '#4de1c1' },
    { zoneId: 'lang_tieu_cac', x: 2050, y: 320, materialId: 'tu_linh_thach', label: 'Khoáng Tụ Linh Thạch', kind: 'crystal', amount: 2, maxAmount: 2, respawnDuration: 35, color: '#5ca4f2' },
    { zoneId: 'lang_tieu_cac', x: 1510, y: 920, materialId: 'linh_thao_nhat_diep', label: 'Vườn Dược Ngoại Viện', kind: 'herb', amount: 4, maxAmount: 4, respawnDuration: 20, color: '#52d681' },
    { zoneId: 'lang_tieu_cac', x: 2140, y: 880, materialId: 'xich_dong_tinh', label: 'Mỏ Xích Đồng Tinh', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 30, color: '#d97848' },
    { zoneId: 'lang_tieu_cac', x: 1840, y: 990, materialId: 'duong_tinh_thao', label: 'Khóm Dương Tinh Thảo', kind: 'herb', amount: 2, maxAmount: 2, respawnDuration: 38, color: '#ffe066' },

    // Bất Dạ Thành (ngoại vi)
    { zoneId: 'bat_da_thanh', x: 2580, y: 260, materialId: 'ngan_tinh_sa', label: 'Bãi Ngân Tinh Sa', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 28, color: '#cfd9e6' },
    { zoneId: 'bat_da_thanh', x: 3340, y: 350, materialId: 'chu_sa_phu', label: 'Mỏ Chu Sa Nguyên Khoáng', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 26, color: '#e8523f' },
    { zoneId: 'bat_da_thanh', x: 3260, y: 950, materialId: 'thiet_moc', label: 'Kho Gỗ Ngoại Thành', kind: 'wood', amount: 4, maxAmount: 4, respawnDuration: 22, color: '#8b5e3c' },

    // Hắc Phong Cốc
    { zoneId: 'hac_phong_coc', x: 320, y: 1480, materialId: 'u_minh_doc_thao', label: 'Đầm U Minh Độc Thảo', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 26, color: '#6e40c9' },
    { zoneId: 'hac_phong_coc', x: 640, y: 1860, materialId: 'hoa_diem_thach', label: 'Khe Hỏa Diễm Thạch', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 30, color: '#ff5238' },
    { zoneId: 'hac_phong_coc', x: 1120, y: 1520, materialId: 'huyet_linh_chi', label: 'Bãi Huyết Linh Chi', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 30, color: '#d94854' },
    { zoneId: 'hac_phong_coc', x: 1420, y: 2040, materialId: 'huyet_tinh_thach', label: 'Mạch Huyết Tinh Thạch', kind: 'crystal', amount: 2, maxAmount: 2, respawnDuration: 36, color: '#b01e2b' },
    { zoneId: 'hac_phong_coc', x: 880, y: 2150, materialId: 'am_hon_thach', label: 'Tảng Âm Hồn Thạch', kind: 'crystal', amount: 2, maxAmount: 2, respawnDuration: 40, color: '#7e69b8' },

    // Bí Cảnh Hậu Sơn
    { zoneId: 'bi_canh_hau_son', x: 2120, y: 1460, materialId: 'han_bang_tinh', label: 'Động Hàn Băng Tinh', kind: 'crystal', amount: 3, maxAmount: 3, respawnDuration: 32, color: '#72d5ff' },
    { zoneId: 'bi_canh_hau_son', x: 2560, y: 1620, materialId: 'tam_diep_bang_lien', label: 'Hồ Tam Diệp Băng Liên', kind: 'herb', amount: 2, maxAmount: 2, respawnDuration: 42, color: '#7ee8fa' },
    { zoneId: 'bi_canh_hau_son', x: 3020, y: 1440, materialId: 'duong_viem_qua', label: 'Cổ Thụ Dương Viêm', kind: 'herb', amount: 2, maxAmount: 2, respawnDuration: 40, color: '#ff7a33' },
    { zoneId: 'bi_canh_hau_son', x: 3320, y: 1920, materialId: 'loi_kich_thach', label: 'Đỉnh Lôi Kích Thạch', kind: 'ore', amount: 2, maxAmount: 2, respawnDuration: 42, color: '#d48cff' },
    { zoneId: 'bi_canh_hau_son', x: 2820, y: 2140, materialId: 'thien_tin_sa', label: 'Mỏ Thiên Tín Sa Hiếm', kind: 'ore', amount: 2, maxAmount: 2, respawnDuration: 48, color: '#91f2ff' },
    { zoneId: 'bi_canh_hau_son', x: 2240, y: 2040, materialId: 'tu_dan_hoa', label: 'Vườn Tử Đan Hoa', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 34, color: '#b47aea' },
    { zoneId: 'bi_canh_hau_son', x: 3380, y: 1520, materialId: 'phuong_hoang_vu', label: 'Tổ Xích Vũ Linh Điểu', kind: 'herb', amount: 2, maxAmount: 2, respawnDuration: 44, color: '#ff9966' },

    // Thương Vân Tà Địa
    { zoneId: 'thuong_van_ta_dia', x: 240, y: 2620, materialId: 'u_minh_doc_thao', label: 'Bãi U Minh Cổ Thảo', kind: 'herb', amount: 4, maxAmount: 4, respawnDuration: 24, color: '#8f5cf5' },
    { zoneId: 'thuong_van_ta_dia', x: 520, y: 2940, materialId: 'am_hon_thach', label: 'Mạch Âm Hồn Thạch', kind: 'crystal', amount: 3, maxAmount: 3, respawnDuration: 34, color: '#9b74e8' },
    { zoneId: 'thuong_van_ta_dia', x: 910, y: 2710, materialId: 'huyet_linh_chi', label: 'Đầm Huyết Linh Chi', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 28, color: '#e04f62' },
    { zoneId: 'thuong_van_ta_dia', x: 780, y: 3310, materialId: 'huyet_tinh_thach', label: 'Huyết Tinh Cổ Quáng', kind: 'crystal', amount: 3, maxAmount: 3, respawnDuration: 32, color: '#c42738' },
    { zoneId: 'thuong_van_ta_dia', x: 310, y: 3380, materialId: 'linh_van_moc', label: 'Âm Mộc Rừng Sương', kind: 'wood', amount: 3, maxAmount: 3, respawnDuration: 30, color: '#458f74' },

    // Băng Phong Tuyết Vực
    { zoneId: 'bang_phong_tuyet_vuc', x: 1440, y: 2640, materialId: 'han_bang_tinh', label: 'Mỏ Hàn Băng Vạn Năm', kind: 'crystal', amount: 4, maxAmount: 4, respawnDuration: 28, color: '#7ee8fa' },
    { zoneId: 'bang_phong_tuyet_vuc', x: 1860, y: 2820, materialId: 'tam_diep_bang_lien', label: 'Tuyết Liên Hồ Hàn', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 36, color: '#a8f3ff' },
    { zoneId: 'bang_phong_tuyet_vuc', x: 2140, y: 2560, materialId: 'ngan_tinh_sa', label: 'Bãi Băng Ngân Sa', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 28, color: '#dce8f5' },
    { zoneId: 'bang_phong_tuyet_vuc', x: 1580, y: 3280, materialId: 'tu_linh_thach', label: 'Băng Linh Tinh Mạch', kind: 'crystal', amount: 3, maxAmount: 3, respawnDuration: 34, color: '#64b5f6' },
    { zoneId: 'bang_phong_tuyet_vuc', x: 2180, y: 3360, materialId: 'thien_tin_sa', label: 'Khoáng Thiên Tín Tuyết', kind: 'ore', amount: 2, maxAmount: 2, respawnDuration: 42, color: '#91f2ff' },

    // Cổ Chiến Trường
    { zoneId: 'co_chien_truong', x: 2620, y: 2660, materialId: 'loi_kich_thach', label: 'Lôi Cốc Thần Thạch', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 36, color: '#d48cff' },
    { zoneId: 'co_chien_truong', x: 3120, y: 2620, materialId: 'thien_tin_sa', label: 'Tàn Mạch Thiên Tín Sa', kind: 'ore', amount: 3, maxAmount: 3, respawnDuration: 38, color: '#91f2ff' },
    { zoneId: 'co_chien_truong', x: 3340, y: 3040, materialId: 'duong_viem_qua', label: 'Hỏa Diệm Cổ Thụ', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 36, color: '#ff7a33' },
    { zoneId: 'co_chien_truong', x: 2680, y: 3340, materialId: 'phuong_hoang_vu', label: 'Di Tích Xích Vũ', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 40, color: '#ff9966' },
    { zoneId: 'co_chien_truong', x: 3220, y: 3420, materialId: 'tu_dan_hoa', label: 'Cổ Trận Tử Đan', kind: 'herb', amount: 3, maxAmount: 3, respawnDuration: 32, color: '#c48aff' },
  ];

  return specs.map((s, idx) => ({
    ...s,
    id: `node_${idx + 1}`,
    respawnTimer: 0,
  }));
}

export function createInitialEnemies(): Enemy[] {
  const specs: Array<{
    templateId: string;
    name: string;
    zoneId: ZoneId;
    x: number;
    y: number;
    hp: number;
    atk: number;
    def: number;
    speed: number;
    radius: number;
    realmLabel: string;
    tuViReward: number;
    silverReward: number;
    lootMaterialIds: string[];
    color: string;
    isBoss: boolean;
  }> = [
    // Thanh Sơn Thôn (4)
    { templateId: 'da_lang', name: 'Dã Lang Hung Hãn', zoneId: 'thanh_son_thon', x: 840, y: 520, hp: 165, atk: 18, def: 5, speed: 108, radius: 18, realmLabel: 'Phàm Thú', tuViReward: 26, silverReward: 16, lootMaterialIds: ['yeu_thu_cot', 'thiet_moc'], color: '#8f7d6e', isBoss: false },
    { templateId: 'hac_bi_da_tru', name: 'Hắc Bì Dã Trư', zoneId: 'thanh_son_thon', x: 260, y: 820, hp: 210, atk: 22, def: 8, speed: 104, radius: 20, realmLabel: 'Thối Thể Tầng 1', tuViReward: 32, silverReward: 20, lootMaterialIds: ['yeu_thu_cot', 'tho_hoang_thach'], color: '#6b5344', isBoss: false },
    { templateId: 'son_tac', name: 'Sơn Tặc Quấy Phá', zoneId: 'thanh_son_thon', x: 960, y: 980, hp: 245, atk: 25, def: 8, speed: 105, radius: 19, realmLabel: 'Thối Thể Tầng 2', tuViReward: 40, silverReward: 32, lootMaterialIds: ['huyen_thiet', 'linh_thao_nhat_diep'], color: '#a85a4a', isBoss: false },
    { templateId: 'bach_ho_yeu', name: 'Thiết Bì Yêu Hổ', zoneId: 'thanh_son_thon', x: 460, y: 1040, hp: 490, atk: 36, def: 13, speed: 112, radius: 26, realmLabel: 'Thối Thể Tầng 4', tuViReward: 95, silverReward: 65, lootMaterialIds: ['yeu_thu_cot', 'yeu_dan_cap_thap'], color: '#d48d46', isBoss: true },

    // Lăng Tiêu Các (4)
    { templateId: 'khi_thu_con', name: 'Huyễn Khí Thú', zoneId: 'lang_tieu_cac', x: 2220, y: 610, hp: 390, atk: 38, def: 13, speed: 114, radius: 19, realmLabel: 'Thối Thể Tầng 5', tuViReward: 78, silverReward: 42, lootMaterialIds: ['yeu_thu_cot', 'thanh_linh_ngoc'], color: '#61c2a2', isBoss: false },
    { templateId: 'de_tu_phan_boi', name: 'Lục Lâm Thí Luyện Giả', zoneId: 'lang_tieu_cac', x: 1460, y: 1030, hp: 540, atk: 46, def: 16, speed: 110, radius: 20, realmLabel: 'Thối Thể Tầng 7', tuViReward: 105, silverReward: 65, lootMaterialIds: ['xich_dong_tinh', 'bach_linh_sam'], color: '#cf7448', isBoss: false },
    { templateId: 'thi_luyen_huyen_khoi', name: 'Thí Luyện Huyền Khôi', zoneId: 'lang_tieu_cac', x: 2140, y: 960, hp: 620, atk: 44, def: 22, speed: 98, radius: 22, realmLabel: 'Thối Thể Tầng 8', tuViReward: 120, silverReward: 72, lootMaterialIds: ['tu_linh_thach', 'huyen_thiet'], color: '#84b8d9', isBoss: false },
    { templateId: 'ngoai_vien_thiet_vien', name: 'Ngoại Viện Thiết Viên', zoneId: 'lang_tieu_cac', x: 1360, y: 290, hp: 980, atk: 62, def: 24, speed: 116, radius: 26, realmLabel: 'Thối Thể Tầng 9', tuViReward: 220, silverReward: 120, lootMaterialIds: ['thanh_linh_ngoc', 'yeu_dan_cap_thap'], color: '#d9a441', isBoss: true },

    // Bất Dạ Thành — ngoại thành (3)
    { templateId: 'dao_tac_da_thanh', name: 'Đạo Tặc Dạ Thành', zoneId: 'bat_da_thanh', x: 2560, y: 240, hp: 320, atk: 32, def: 10, speed: 114, radius: 19, realmLabel: 'Thối Thể Tầng 4', tuViReward: 62, silverReward: 55, lootMaterialIds: ['ngan_tinh_sa'], color: '#b56e52', isBoss: false },
    { templateId: 'hac_thi_am_tieu', name: 'Hắc Thị Ám Tiêu', zoneId: 'bat_da_thanh', x: 3390, y: 310, hp: 410, atk: 40, def: 12, speed: 118, radius: 19, realmLabel: 'Thối Thể Tầng 6', tuViReward: 82, silverReward: 75, lootMaterialIds: ['chu_sa_phu'], color: '#9c527a', isBoss: false },
    { templateId: 'bao_do_ngoai_thanh', name: 'Bạo Đồ Ngoại Thành', zoneId: 'bat_da_thanh', x: 3320, y: 990, hp: 480, atk: 44, def: 16, speed: 108, radius: 21, realmLabel: 'Thối Thể Tầng 7', tuViReward: 96, silverReward: 88, lootMaterialIds: ['thiet_moc', 'huyen_thiet'], color: '#a85a4a', isBoss: false },

    // Hắc Phong Cốc (6)
    { templateId: 'huyet_chien_mon_do', name: 'Huyết Chiến Bang Môn Đồ', zoneId: 'hac_phong_coc', x: 540, y: 1580, hp: 880, atk: 64, def: 22, speed: 118, radius: 20, realmLabel: 'Khai Nguyên Tầng 2', tuViReward: 185, silverReward: 105, lootMaterialIds: ['huyet_tinh_thach', 'huyet_linh_chi'], color: '#c9404a', isBoss: false },
    { templateId: 'doc_su_hac_phong', name: 'Độc Sư Hắc Phong', zoneId: 'hac_phong_coc', x: 340, y: 1860, hp: 960, atk: 74, def: 24, speed: 116, radius: 20, realmLabel: 'Khai Nguyên Tầng 3', tuViReward: 210, silverReward: 120, lootMaterialIds: ['u_minh_doc_thao', 'huyet_linh_chi'], color: '#7e48c9', isBoss: false },
    { templateId: 'xich_diem_khuyen', name: 'Xích Diễm Yêu Khuyển', zoneId: 'hac_phong_coc', x: 760, y: 2020, hp: 1080, atk: 72, def: 26, speed: 128, radius: 20, realmLabel: 'Khai Nguyên Tầng 4', tuViReward: 230, silverReward: 115, lootMaterialIds: ['hoa_diem_thach', 'yeu_thu_cot'], color: '#ff5238', isBoss: false },
    { templateId: 'huyet_chien_ho_phap', name: 'Huyết Chiến Hộ Pháp', zoneId: 'hac_phong_coc', x: 1180, y: 1860, hp: 1450, atk: 88, def: 32, speed: 122, radius: 22, realmLabel: 'Khai Nguyên Tầng 5', tuViReward: 290, silverReward: 165, lootMaterialIds: ['huyet_tinh_thach', 'hoa_diem_thach', 'yeu_dan_cap_thap'], color: '#9e212b', isBoss: false },
    { templateId: 'huyet_chien_dao_ve', name: 'Huyết Chiến Đao Vệ', zoneId: 'hac_phong_coc', x: 1440, y: 1480, hp: 1580, atk: 94, def: 36, speed: 120, radius: 22, realmLabel: 'Khai Nguyên Tầng 6', tuViReward: 320, silverReward: 180, lootMaterialIds: ['huyet_tinh_thach', 'am_hon_thach'], color: '#b82532', isBoss: false },
    { templateId: 'hac_phong_truong_lao', name: 'Huyết Sát Đường Chủ', zoneId: 'hac_phong_coc', x: 1520, y: 2150, hp: 2900, atk: 132, def: 46, speed: 122, radius: 28, realmLabel: 'Khí Động Tầng 1', tuViReward: 720, silverReward: 420, lootMaterialIds: ['huyet_tinh_thach', 'am_hon_thach', 'yeu_dan_cap_trung'], color: '#e62e3d', isBoss: true },

    // Bí Cảnh Hậu Sơn (6)
    { templateId: 'han_bang_yeu_lang', name: 'Hàn Băng Yêu Lang', zoneId: 'bi_canh_hau_son', x: 2250, y: 1680, hp: 1850, atk: 108, def: 40, speed: 134, radius: 21, realmLabel: 'Khai Nguyên Tầng 8', tuViReward: 460, silverReward: 195, lootMaterialIds: ['han_bang_tinh', 'yeu_dan_cap_thap'], color: '#69c9ff', isBoss: false },
    { templateId: 'tu_linh_thach_khoi', name: 'Tụ Linh Thạch Khôi', zoneId: 'bi_canh_hau_son', x: 2560, y: 1450, hp: 2250, atk: 114, def: 52, speed: 104, radius: 24, realmLabel: 'Khí Động Tầng 1', tuViReward: 520, silverReward: 215, lootMaterialIds: ['han_bang_tinh', 'loi_kich_thach'], color: '#72d5ff', isBoss: false },
    { templateId: 'tu_dan_doc_phong', name: 'Tử Đan Độc Phong', zoneId: 'bi_canh_hau_son', x: 2120, y: 2120, hp: 1950, atk: 126, def: 38, speed: 138, radius: 20, realmLabel: 'Khí Động Tầng 2', tuViReward: 540, silverReward: 225, lootMaterialIds: ['tu_dan_hoa', 'phuong_hoang_vu'], color: '#b47aea', isBoss: false },
    { templateId: 'hoa_linh_vien', name: 'Xích Viêm Ma Viên', zoneId: 'bi_canh_hau_son', x: 2920, y: 1740, hp: 2900, atk: 148, def: 54, speed: 124, radius: 24, realmLabel: 'Khí Động Tầng 4', tuViReward: 820, silverReward: 310, lootMaterialIds: ['duong_viem_qua', 'phuong_hoang_vu', 'yeu_dan_cap_trung'], color: '#ff6f3c', isBoss: false },
    { templateId: 'co_dia_kiem_linh', name: 'Cổ Địa Kiếm Linh', zoneId: 'bi_canh_hau_son', x: 3320, y: 1580, hp: 3200, atk: 162, def: 58, speed: 128, radius: 23, realmLabel: 'Khí Động Tầng 6', tuViReward: 940, silverReward: 360, lootMaterialIds: ['thien_tin_sa', 'tam_diep_bang_lien'], color: '#91f2ff', isBoss: false },
    { templateId: 'loi_dinh_yeu_vuong', name: 'Lôi Minh Yêu Tướng', zoneId: 'bi_canh_hau_son', x: 3320, y: 2120, hp: 6200, atk: 225, def: 78, speed: 126, radius: 32, realmLabel: 'Ly Hợp Tầng 2', tuViReward: 2200, silverReward: 850, lootMaterialIds: ['loi_kich_thach', 'thien_tin_sa', 'yeu_dan_cap_trung'], color: '#c46bff', isBoss: true },

    // Thương Vân Tà Địa (5)
    { templateId: 'ta_vuc_doc_thi', name: 'Tà Vực Độc Thi', zoneId: 'thuong_van_ta_dia', x: 280, y: 2740, hp: 4200, atk: 185, def: 64, speed: 122, radius: 22, realmLabel: 'Khí Động Tầng 8', tuViReward: 1250, silverReward: 420, lootMaterialIds: ['u_minh_doc_thao', 'am_hon_thach'], color: '#7e69b8', isBoss: false },
    { templateId: 'thuong_van_am_ve', name: 'Thương Vân Ám Vệ', zoneId: 'thuong_van_ta_dia', x: 760, y: 2660, hp: 4600, atk: 210, def: 68, speed: 132, radius: 22, realmLabel: 'Ly Hợp Tầng 1', tuViReward: 1450, silverReward: 490, lootMaterialIds: ['am_hon_thach', 'huyet_tinh_thach'], color: '#9b6bff', isBoss: false },
    { templateId: 'dam_lay_doc_mang', name: 'Đầm Lầy Độc Mãng', zoneId: 'thuong_van_ta_dia', x: 420, y: 3180, hp: 5100, atk: 225, def: 72, speed: 130, radius: 24, realmLabel: 'Ly Hợp Tầng 2', tuViReward: 1620, silverReward: 510, lootMaterialIds: ['u_minh_doc_thao', 'yeu_dan_cap_trung'], color: '#5ce0b5', isBoss: false },
    { templateId: 'ta_tong_huyet_tu', name: 'Tà Tông Huyết Tu', zoneId: 'thuong_van_ta_dia', x: 960, y: 3120, hp: 5800, atk: 245, def: 78, speed: 126, radius: 23, realmLabel: 'Ly Hợp Tầng 4', tuViReward: 1850, silverReward: 620, lootMaterialIds: ['huyet_tinh_thach', 'huyet_linh_chi'], color: '#d94854', isBoss: false },
    { templateId: 'thuong_van_ta_tuong', name: 'Thương Vân Tà Tướng', zoneId: 'thuong_van_ta_dia', x: 640, y: 3440, hp: 10500, atk: 320, def: 105, speed: 128, radius: 32, realmLabel: 'Ly Hợp Tầng 7', tuViReward: 3800, silverReward: 1250, lootMaterialIds: ['am_hon_thach', 'huyet_tinh_thach', 'yeu_dan_cap_trung'], color: '#c45cff', isBoss: true },

    // Băng Phong Tuyết Vực (5)
    { templateId: 'bang_tuyet_yeu_ho', name: 'Băng Tuyết Yêu Hồ', zoneId: 'bang_phong_tuyet_vuc', x: 1480, y: 2740, hp: 6400, atk: 255, def: 82, speed: 142, radius: 21, realmLabel: 'Ly Hợp Tầng 5', tuViReward: 2100, silverReward: 680, lootMaterialIds: ['han_bang_tinh', 'tam_diep_bang_lien'], color: '#7ee8fa', isBoss: false },
    { templateId: 'tuyet_vuc_thach_khoi', name: 'Tuyết Vực Thạch Khôi', zoneId: 'bang_phong_tuyet_vuc', x: 2040, y: 2720, hp: 7800, atk: 270, def: 112, speed: 112, radius: 25, realmLabel: 'Ly Hợp Tầng 6', tuViReward: 2400, silverReward: 740, lootMaterialIds: ['han_bang_tinh', 'tu_linh_thach'], color: '#64b5f6', isBoss: false },
    { templateId: 'han_suong_ma_su', name: 'Hàn Sương Ma Sứ', zoneId: 'bang_phong_tuyet_vuc', x: 1520, y: 3180, hp: 7400, atk: 290, def: 90, speed: 132, radius: 23, realmLabel: 'Ly Hợp Tầng 7', tuViReward: 2550, silverReward: 790, lootMaterialIds: ['thien_tin_sa', 'han_bang_tinh'], color: '#91f2ff', isBoss: false },
    { templateId: 'cuc_bang_cu_vien', name: 'Cực Băng Cự Viên', zoneId: 'bang_phong_tuyet_vuc', x: 2120, y: 3180, hp: 8800, atk: 315, def: 108, speed: 124, radius: 26, realmLabel: 'Ly Hợp Tầng 8', tuViReward: 2900, silverReward: 860, lootMaterialIds: ['tam_diep_bang_lien', 'yeu_dan_cap_trung'], color: '#5ad1f5', isBoss: false },
    { templateId: 'bang_hoang_thach_ton', name: 'Băng Hoàng Thạch Tôn', zoneId: 'bang_phong_tuyet_vuc', x: 1840, y: 3440, hp: 15500, atk: 410, def: 140, speed: 124, radius: 34, realmLabel: 'Chân Nguyên Tầng 2', tuViReward: 5600, silverReward: 1800, lootMaterialIds: ['thien_tin_sa', 'tam_diep_bang_lien', 'yeu_dan_cap_trung'], color: '#91f2ff', isBoss: true },

    // Cổ Chiến Trường (5)
    { templateId: 'co_chien_tan_binh', name: 'Cổ Chiến Tàn Binh', zoneId: 'co_chien_truong', x: 2640, y: 2740, hp: 9600, atk: 335, def: 115, speed: 130, radius: 23, realmLabel: 'Chân Nguyên Tầng 1', tuViReward: 3400, silverReward: 950, lootMaterialIds: ['loi_kich_thach', 'thien_tin_sa'], color: '#ff944d', isBoss: false },
    { templateId: 'huyet_giap_ma_binh', name: 'Huyết Giáp Ma Binh', zoneId: 'co_chien_truong', x: 3220, y: 2760, hp: 10800, atk: 365, def: 126, speed: 134, radius: 24, realmLabel: 'Chân Nguyên Tầng 3', tuViReward: 3900, silverReward: 1080, lootMaterialIds: ['duong_viem_qua', 'phuong_hoang_vu'], color: '#e64949', isBoss: false },
    { templateId: 'chien_hon_khoi_loi', name: 'Chiến Hồn Khôi Lỗi', zoneId: 'co_chien_truong', x: 2660, y: 3200, hp: 12400, atk: 390, def: 148, speed: 120, radius: 26, realmLabel: 'Chân Nguyên Tầng 5', tuViReward: 4400, silverReward: 1200, lootMaterialIds: ['thien_tin_sa', 'tu_dan_hoa'], color: '#f3ca6d', isBoss: false },
    { templateId: 'dia_viem_chien_ma', name: 'Địa Viêm Chiến Ma', zoneId: 'co_chien_truong', x: 3260, y: 3180, hp: 13600, atk: 420, def: 138, speed: 136, radius: 26, realmLabel: 'Chân Nguyên Tầng 7', tuViReward: 4900, silverReward: 1350, lootMaterialIds: ['duong_viem_qua', 'loi_kich_thach'], color: '#ff5238', isBoss: false },
    { templateId: 'thuong_co_chien_ma', name: 'Thượng Cổ Chiến Ma', zoneId: 'co_chien_truong', x: 2980, y: 3460, hp: 24000, atk: 520, def: 175, speed: 132, radius: 36, realmLabel: 'Thần Du Tầng 1', tuViReward: 9500, silverReward: 3200, lootMaterialIds: ['thien_tin_sa', 'loi_kich_thach', 'phuong_hoang_vu'], color: '#ff3b4f', isBoss: true },
  ];

  return specs.map((s, idx) => ({
    ...s,
    id: `enemy_${idx + 1}`,
    spawnX: s.x,
    spawnY: s.y,
    vx: 0,
    vy: 0,
    maxHp: s.hp,
    hostile: true,
    attackCooldown: 0,
    state: 'patrol',
    respawnTimer: 0,
    patrolTargetX: s.x,
    patrolTargetY: s.y,
    hitFlash: 0,
    poisonTimer: 0,
    poisonDps: 0,
    specialTimer: 3,
    attackAnimTimer: 0,
    knockbackVx: 0,
    knockbackVy: 0,
  }));
}

export function createInitialNpcs(): NPC[] {
  const npcs: Array<Omit<NPC, 'vx' | 'vy' | 'aiTimer' | 'targetX' | 'targetY' | 'hitFlash' | 'inCombatWithPlayer'>> = [
    {
      id: 'duong_khai',
      name: 'Dương Khai',
      title: 'Đệ Tử Quét Rác Lăng Tiêu Các',
      role: 'main_cast',
      zoneId: 'lang_tieu_cac',
      x: 1620,
      y: 520,
      homeX: 1620,
      homeY: 520,
      realmIndex: 3,
      affinity: 15,
      silver: 180,
      color: '#f3ca6d',
      bio: 'Thiếu niên mang thân phận Đệ tử thí luyện Lăng Tiêu Các, kiên nghị bất khuất. Nếu bạn đi hướng khác, hắn vẫn âm thầm tu luyện và trưởng thành.',
      dialogueGreeting: 'Đạo hữu dừng bước! Chỉ cần chưa ngã xuống, con đường võ đạo vẫn còn ở phía trước.',
      preferredElements: ['duong', 'hoa', 'kim'],
      recruitedToSect: false,
      sectTask: 'cultivate',
      hp: 360,
      maxHp: 360,
      atk: 26,
    },
    {
      id: 'to_nhan',
      name: 'Tô Nhan',
      title: 'Thiên Chi Kiêu Nữ Lăng Tiêu Các',
      role: 'main_cast',
      zoneId: 'lang_tieu_cac',
      x: 1920,
      y: 460,
      homeX: 1920,
      homeY: 460,
      realmIndex: 14,
      affinity: 10,
      silver: 650,
      color: '#7ee8fa',
      bio: 'Đệ tử nội môn có băng linh căn xuất chúng, tính tình thanh lãnh nhưng trọng tình nghĩa.',
      dialogueGreeting: 'Hàn khí trong núi gần đây bạo động, đạo hữu chớ tùy tiện tiến sâu nếu chưa ổn định căn cơ.',
      preferredElements: ['thuy', 'am'],
      recruitedToSect: false,
      sectTask: 'guard',
      hp: 950,
      maxHp: 950,
      atk: 62,
    },
    {
      id: 'lang_thai_hu',
      name: 'Lăng Thái Hư',
      title: 'Chưởng Môn Lăng Tiêu Các',
      role: 'elder',
      zoneId: 'lang_tieu_cac',
      x: 1780,
      y: 260,
      homeX: 1780,
      homeY: 260,
      realmIndex: 48,
      affinity: 5,
      silver: 2400,
      color: '#e5d4a8',
      bio: 'Cường giả Thần Du Cảnh tọa trấn Lăng Tiêu Các, nhìn thấu tâm tính người trẻ tuổi.',
      dialogueGreeting: 'Võ đạo lấy bản tâm làm gốc. Tông môn hay tán tu đều cần một chữ "Kiên".',
      preferredElements: ['kim', 'duong'],
      recruitedToSect: false,
      sectTask: 'guard',
      hp: 4500,
      maxHp: 4500,
      atk: 260,
    },
    {
      id: 'mong_vo_nhai',
      name: 'Mộng Vô Nhai',
      title: 'Mộng Chưởng Quỹ (Đan Sư Ẩn Thế)',
      role: 'elder',
      zoneId: 'lang_tieu_cac',
      x: 1490,
      y: 740,
      homeX: 1490,
      homeY: 740,
      realmIndex: 47,
      affinity: 12,
      silver: 1900,
      color: '#b47aea',
      bio: 'Chưởng quỹ kho báu bí ẩn ở Lăng Tiêu Các, tinh thông luyện đan và am hiểu vật tính vạn vật.',
      dialogueGreeting: 'Khà khà, luyện đan rèn khí nào có công thức chết? Nắm được hỏa hầu và ngũ hành sinh khắc mới là chân lý!',
      preferredElements: ['moc', 'hoa'],
      recruitedToSect: false,
      sectTask: 'cultivate',
      hp: 3800,
      maxHp: 3800,
      atk: 210,
    },
    {
      id: 'thuong_nhan_chu',
      name: 'Chu Phú Quý',
      title: 'Đại Chưởng Quỹ Bất Dạ Thành',
      role: 'merchant',
      zoneId: 'bat_da_thanh',
      x: 2820,
      y: 520,
      homeX: 2820,
      homeY: 520,
      realmIndex: 6,
      affinity: 20,
      silver: 5200,
      color: '#f5b841',
      bio: 'Thương nhân nhạy bén bậc nhất Đại Hán Vương Triều. Rất thích mua vũ khí/đan dược độ tinh khiết cao.',
      dialogueGreeting: 'Hoan nghênh đến Bất Dạ Thành! Hàng hiếm từ Hắc Phong Cốc hay Bí Cảnh đem tới đây giá luôn gấp bội!',
      preferredElements: ['kim', 'tho'],
      recruitedToSect: false,
      sectTask: 'trade',
      hp: 420,
      maxHp: 420,
      atk: 22,
    },
    {
      id: 'duoc_su_luu',
      name: 'Lưu Dược Sư',
      title: 'Dược Đường Bất Dạ Thành',
      role: 'merchant',
      zoneId: 'bat_da_thanh',
      x: 3060,
      y: 670,
      homeX: 3060,
      homeY: 670,
      realmIndex: 11,
      affinity: 18,
      silver: 3400,
      color: '#52d681',
      bio: 'Thu mua linh thảo và đan dược tự luyện, sẵn sàng trả giá cao cho đan dược ít độc tính.',
      dialogueGreeting: 'Đan dược mà độc tính cao quá thì hại căn cơ lắm. Đạo hữu thử khống chế nhiệt độ khi luyện xem!',
      preferredElements: ['moc', 'thuy'],
      recruitedToSect: false,
      sectTask: 'trade',
      hp: 650,
      maxHp: 650,
      atk: 34,
    },
    {
      id: 'tan_tu_ly',
      name: 'Lý Thanh Phong',
      title: 'Tán Tu Kiếm Khách',
      role: 'rogue',
      zoneId: 'thanh_son_thon',
      x: 780,
      y: 620,
      homeX: 780,
      homeY: 620,
      realmIndex: 5,
      affinity: 25,
      silver: 320,
      color: '#73b3ff',
      bio: 'Tán tu phiêu bạt quanh Thanh Sơn Thôn, dễ chiêu mộ nếu bạn lập Tông Môn hoặc kết giao bằng rượu/đan dược.',
      dialogueGreeting: 'Nếu đạo hữu lập sơn môn, ta nguyện đầu quân góp một phần sức mọn!',
      preferredElements: ['kim', 'moc'],
      recruitedToSect: false,
      sectTask: 'gather',
      hp: 400,
      maxHp: 400,
      atk: 32,
    },
    {
      id: 'trieu_nhi_thon',
      name: 'Triệu Lão Hán',
      title: 'Thôn Trưởng Thanh Sơn',
      role: 'villager',
      zoneId: 'thanh_son_thon',
      x: 420,
      y: 580,
      homeX: 420,
      homeY: 580,
      realmIndex: 0,
      affinity: 35,
      silver: 240,
      color: '#c9b38c',
      bio: 'Người đứng đầu Thanh Sơn Thôn, nắm rõ các bãi gỗ Thiết Mộc và mối nguy sơn tặc quanh vùng.',
      dialogueGreeting: 'Thôn ta tuy nhỏ nhưng đất lành chim đậu. Đạo hữu muốn định cư hay mở sạp cứ tự nhiên!',
      preferredElements: ['tho', 'moc'],
      recruitedToSect: false,
      sectTask: 'gather',
      hp: 150,
      maxHp: 150,
      atk: 10,
    },
    {
      id: 'lam_tieu_van',
      name: 'Lâm Tiêu Vân',
      title: 'Nữ Tán Tu Hái Thuốc',
      role: 'rogue',
      zoneId: 'bat_da_thanh',
      x: 2660,
      y: 840,
      homeX: 2660,
      homeY: 840,
      realmIndex: 8,
      affinity: 22,
      silver: 510,
      color: '#e598c4',
      bio: 'Chuyên thu thập thảo dược và giao dịch với các sạp hàng tự do. Có thể chiêu mộ vào tông môn.',
      dialogueGreeting: 'Giá dược liệu ở Bất Dạ Thành lên xuống thất thường lắm, có sạp riêng bán đan mới lời to!',
      preferredElements: ['moc', 'thuy'],
      recruitedToSect: false,
      sectTask: 'gather',
      hp: 520,
      maxHp: 520,
      atk: 38,
    },
    {
      id: 'huyet_chien_pho_bang',
      name: 'Mã Hùng',
      title: 'Phó Bang Chủ Huyết Chiến Bang',
      role: 'bandit',
      zoneId: 'hac_phong_coc',
      x: 920,
      y: 1680,
      homeX: 920,
      homeY: 1680,
      realmIndex: 18,
      affinity: -30,
      silver: 1400,
      color: '#d94854',
      bio: 'Kẻ thống lĩnh thế lực Huyết Chiến Bang đối đầu Lăng Tiêu Các. Coi trọng thực lực và sát phạt.',
      dialogueGreeting: 'Kẻ yếu không có tư cách bước vào Hắc Phong Cốc. Hoặc nộp linh thạch, hoặc để mạng lại!',
      preferredElements: ['hoa', 'am'],
      recruitedToSect: false,
      sectTask: 'guard',
      hp: 1400,
      maxHp: 1400,
      atk: 82,
    },
    {
      id: 'han_suong_kiem_khach',
      name: 'Hàn Sương Kiếm Khách',
      title: 'Ẩn Tu Tuyết Vực',
      role: 'rogue',
      zoneId: 'bang_phong_tuyet_vuc',
      x: 1760,
      y: 2560,
      homeX: 1760,
      homeY: 2560,
      realmIndex: 28,
      affinity: 10,
      silver: 1800,
      color: '#91f2ff',
      bio: 'Kiếm tu khổ luyện tại Băng Phong Tuyết Vực, am hiểu thủy linh và hàn băng kiếm ý.',
      dialogueGreeting: 'Gió tuyết nơi đây rất bén, đạo hữu cần giữ vững nguyên khí mới chống nổi Thạch Khôi.',
      preferredElements: ['thuy', 'kim'],
      recruitedToSect: false,
      sectTask: 'guard',
      hp: 3400,
      maxHp: 3400,
      atk: 185,
    },
    {
      id: 'co_chien_tan_hon',
      name: 'Cố Lão Tướng',
      title: 'Người Gác Cổ Chiến Trường',
      role: 'elder',
      zoneId: 'co_chien_truong',
      x: 2540,
      y: 2520,
      homeX: 2540,
      homeY: 2520,
      realmIndex: 38,
      affinity: 8,
      silver: 3200,
      color: '#ff944d',
      bio: 'Lão tu sĩ canh giữ lối vào Cổ Chiến Trường, chuyên thu thập tàn binh và lôi thạch.',
      dialogueGreeting: 'Phía sâu bên trong là Chiến Ma thượng cổ. Nếu chưa đủ Chân Nguyên Cảnh chớ liều mình!',
      preferredElements: ['hoa', 'tho'],
      recruitedToSect: false,
      sectTask: 'cultivate',
      hp: 5800,
      maxHp: 5800,
      atk: 290,
    },
  ];

  return npcs.map((n) => ({
    ...n,
    vx: 0,
    vy: 0,
    aiTimer: 1.5,
    targetX: n.x,
    targetY: n.y,
    hitFlash: 0,
    inCombatWithPlayer: false,
  }));
}

export const TRIAL_STAGES: TrialStageDef[] = [
  {
    id: 'stage_thanh_son',
    name: 'Ải 1: Rừng Sương Thanh Sơn',
    zoneId: 'thanh_son_thon',
    recommendedRealmIndex: 1,
    description: 'Bí cảnh sơ cấp luyện tay, đối đầu dã thú và sơn tặc quanh Thanh Sơn Thôn.',
    clearTuViBonus: 95,
    clearStonesBonus: 3,
    waves: [
      {
        enemies: [
          { name: 'Lang Thảo Hung Thú', hp: 65, atk: 9, def: 2, speed: 95, color: '#9c8b78', tuViReward: 20, lootIds: ['yeu_thu_cot'], realmLabel: 'Phàm Thú' },
          { name: 'Lang Thảo Hung Thú', hp: 65, atk: 9, def: 2, speed: 95, color: '#9c8b78', tuViReward: 20, lootIds: ['linh_thao_nhat_diep'], realmLabel: 'Phàm Thú' },
        ],
      },
      {
        enemies: [
          { name: 'Sơn Tặc Lục Lâm', hp: 95, atk: 12, def: 4, speed: 92, color: '#a85a4a', tuViReward: 32, lootIds: ['thiet_moc', 'huyen_thiet'], realmLabel: 'Thối Thể Tầng 2' },
          { name: 'Sơn Tặc Cung Thủ', hp: 80, atk: 14, def: 3, speed: 100, color: '#c46c56', tuViReward: 32, lootIds: ['huyen_thiet'], realmLabel: 'Thối Thể Tầng 2' },
        ],
      },
      {
        enemies: [
          { name: 'Đầu Lĩnh Thiết Hổ (Boss)', hp: 220, atk: 20, def: 7, speed: 104, color: '#e69845', tuViReward: 85, lootIds: ['yeu_dan_cap_thap', 'bach_linh_sam'], isBoss: true, realmLabel: 'Thối Thể Tầng 4' },
        ],
      },
    ],
  },
  {
    id: 'stage_thi_luyen_lang_tieu',
    name: 'Ải 2: Thí Luyện Đài Lăng Tiêu Các',
    zoneId: 'lang_tieu_cac',
    recommendedRealmIndex: 5,
    description: 'Bài khảo hạch đệ tử thí luyện Lăng Tiêu Các — nơi Dương Khai từng vượt qua muôn vàn khinh miệt.',
    clearTuViBonus: 260,
    clearStonesBonus: 6,
    waves: [
      {
        enemies: [
          { name: 'Khôi Lỗi Mộc Nhân', hp: 160, atk: 18, def: 7, speed: 92, color: '#789c6b', tuViReward: 48, lootIds: ['linh_van_moc'], realmLabel: 'Thối Thể Tầng 5' },
          { name: 'Khôi Lỗi Mộc Nhân', hp: 160, atk: 18, def: 7, speed: 92, color: '#789c6b', tuViReward: 48, lootIds: ['thanh_linh_ngoc'], realmLabel: 'Thối Thể Tầng 5' },
        ],
      },
      {
        enemies: [
          { name: 'Đệ Tử Thách Đấu (Tô gia)', hp: 230, atk: 24, def: 9, speed: 102, color: '#6ba8d9', tuViReward: 75, lootIds: ['xich_dong_tinh', 'ngan_tinh_sa'], realmLabel: 'Thối Thể Tầng 7' },
          { name: 'Đệ Tử Thách Đấu (Triệu gia)', hp: 230, atk: 24, def: 9, speed: 102, color: '#d9986b', tuViReward: 75, lootIds: ['chu_sa_phu'], realmLabel: 'Thối Thể Tầng 7' },
        ],
      },
      {
        enemies: [
          { name: 'Trấn Thủ Huyền Thiết Khôi Lỗi (Boss)', hp: 460, atk: 34, def: 14, speed: 96, color: '#d9a441', tuViReward: 180, lootIds: ['tu_linh_thach', 'yeu_dan_cap_thap'], isBoss: true, realmLabel: 'Thối Thể Tầng 9' },
        ],
      },
    ],
  },
  {
    id: 'stage_huyet_chien_phuc_kich',
    name: 'Ải 3: Huyết Chiến Đồn Trú',
    zoneId: 'hac_phong_coc',
    recommendedRealmIndex: 12,
    description: 'Đột kích tiền đồn của Huyết Chiến Bang để thu thập Huyết Tinh Thạch và giải cứu thương nhân.',
    clearTuViBonus: 650,
    clearStonesBonus: 12,
    waves: [
      {
        enemies: [
          { name: 'Huyết Chiến Đao Thủ', hp: 380, atk: 36, def: 13, speed: 105, color: '#c9404a', tuViReward: 120, lootIds: ['huyet_linh_chi'], realmLabel: 'Khai Nguyên Tầng 2' },
          { name: 'Huyết Chiến Đao Thủ', hp: 380, atk: 36, def: 13, speed: 105, color: '#c9404a', tuViReward: 120, lootIds: ['huyet_tinh_thach'], realmLabel: 'Khai Nguyên Tầng 2' },
        ],
      },
      {
        enemies: [
          { name: 'Độc Sư Hắc Phong', hp: 460, atk: 44, def: 14, speed: 102, color: '#7e48c9', tuViReward: 170, lootIds: ['u_minh_doc_thao'], realmLabel: 'Khai Nguyên Tầng 4' },
          { name: 'Tinh Anh Huyết Sát', hp: 520, atk: 46, def: 18, speed: 112, color: '#a8222e', tuViReward: 180, lootIds: ['hoa_diem_thach'], realmLabel: 'Khai Nguyên Tầng 5' },
        ],
      },
      {
        enemies: [
          { name: 'Phó Đường Chủ Huyết Lang (Boss)', hp: 980, atk: 62, def: 24, speed: 114, color: '#ff3b4f', tuViReward: 420, lootIds: ['huyet_tinh_thach', 'am_hon_thach', 'yeu_dan_cap_trung'], isBoss: true, realmLabel: 'Khai Nguyên Tầng 8' },
        ],
      },
    ],
  },
  {
    id: 'stage_han_bang_dong',
    name: 'Ải 4: Băng Hỏa Giao Trì',
    zoneId: 'bi_canh_hau_son',
    recommendedRealmIndex: 20,
    description: 'Nơi âm hàn và địa hỏa giao thoa trong Bí Cảnh Hậu Sơn, rớt cực nhiều nguyên liệu luyện chế cấp cao.',
    clearTuViBonus: 1600,
    clearStonesBonus: 22,
    waves: [
      {
        enemies: [
          { name: 'Băng Linh Yêu Xà', hp: 780, atk: 58, def: 24, speed: 120, color: '#72d5ff', tuViReward: 290, lootIds: ['han_bang_tinh'], realmLabel: 'Khí Động Tầng 1' },
          { name: 'Dung Nham Thạch Thú', hp: 920, atk: 62, def: 30, speed: 95, color: '#ff6a33', tuViReward: 320, lootIds: ['hoa_diem_thach'], realmLabel: 'Khí Động Tầng 2' },
        ],
      },
      {
        enemies: [
          { name: 'Liệt Diễm Linh Điểu', hp: 960, atk: 74, def: 26, speed: 126, color: '#ff9966', tuViReward: 420, lootIds: ['phuong_hoang_vu', 'duong_viem_qua'], realmLabel: 'Khí Động Tầng 4' },
          { name: 'Huyền Băng Cự Tượng', hp: 1220, atk: 70, def: 38, speed: 92, color: '#7ee8fa', tuViReward: 440, lootIds: ['tam_diep_bang_lien'], realmLabel: 'Khí Động Tầng 5' },
        ],
      },
      {
        enemies: [
          { name: 'Băng Hỏa Song Đầu Giao (Boss)', hp: 2200, atk: 105, def: 42, speed: 112, color: '#c87cff', tuViReward: 1100, lootIds: ['thien_tin_sa', 'loi_kich_thach', 'yeu_dan_cap_trung'], isBoss: true, realmLabel: 'Khí Động Tầng 9' },
        ],
      },
    ],
  },
  {
    id: 'stage_trung_do_hon_chien',
    name: 'Ải 5: Bí Cảnh Đoạt Đích (Trung Đô)',
    zoneId: 'bi_canh_hau_son',
    recommendedRealmIndex: 32,
    description: 'Thử thách đỉnh cao mô phỏng cuộc tranh đoạt giữa các thiên kiêu Đại Hán Vương Triều.',
    clearTuViBonus: 4200,
    clearStonesBonus: 45,
    waves: [
      {
        enemies: [
          { name: 'Thiên Kiêu Dương Gia', hp: 1650, atk: 96, def: 38, speed: 118, color: '#f3ca6d', tuViReward: 680, lootIds: ['duong_tinh_thao', 'ngan_tinh_sa'], realmLabel: 'Ly Hợp Tầng 3' },
          { name: 'Ám Vệ Vương Triều', hp: 1550, atk: 110, def: 34, speed: 128, color: '#9174d9', tuViReward: 680, lootIds: ['am_hon_thach'], realmLabel: 'Ly Hợp Tầng 4' },
        ],
      },
      {
        enemies: [
          { name: 'Hộ Vệ Lôi Kích Cổ Trận', hp: 2150, atk: 118, def: 48, speed: 108, color: '#d48cff', tuViReward: 950, lootIds: ['loi_kich_thach', 'tu_linh_thach'], realmLabel: 'Ly Hợp Tầng 6' },
          { name: 'Huyết Ma Tướng Quân', hp: 2350, atk: 124, def: 46, speed: 115, color: '#ff425b', tuViReward: 980, lootIds: ['huyet_tinh_thach'], realmLabel: 'Ly Hợp Tầng 7' },
        ],
      },
      {
        enemies: [
          { name: 'Thượng Cổ Thạch Hồn Chi Chủ (Boss)', hp: 8200, atk: 245, def: 86, speed: 120, color: '#91f2ff', tuViReward: 3400, lootIds: ['thien_tin_sa', 'ha_pham_linh_thach', 'yeu_dan_cap_trung'], isBoss: true, realmLabel: 'Chân Nguyên Tầng 2' },
        ],
      },
    ],
  },
  {
    id: 'stage_thuong_van_doc_tran',
    name: 'Ải 6: Thương Vân Huyết Trận',
    zoneId: 'thuong_van_ta_dia',
    recommendedRealmIndex: 36,
    description: 'Đột phá cổ trận độc khí của Thương Vân Tà Tông, săn Tà Tướng và Huyết Tinh cao cấp.',
    clearTuViBonus: 8200,
    clearStonesBonus: 65,
    waves: [
      {
        enemies: [
          { name: 'Độc Thi Tà Vệ', hp: 4600, atk: 210, def: 72, speed: 124, color: '#8f5cf5', tuViReward: 1500, lootIds: ['u_minh_doc_thao'], realmLabel: 'Ly Hợp Tầng 6' },
          { name: 'Độc Thi Tà Vệ', hp: 4600, atk: 210, def: 72, speed: 124, color: '#8f5cf5', tuViReward: 1500, lootIds: ['am_hon_thach'], realmLabel: 'Ly Hợp Tầng 6' },
        ],
      },
      {
        enemies: [
          { name: 'Thương Vân Huyết Tế (Boss)', hp: 11800, atk: 340, def: 112, speed: 126, color: '#d94854', tuViReward: 4600, lootIds: ['huyet_tinh_thach', 'am_hon_thach', 'yeu_dan_cap_trung'], isBoss: true, realmLabel: 'Chân Nguyên Tầng 4' },
        ],
      },
    ],
  },
  {
    id: 'stage_co_chien_ma_quat',
    name: 'Ải 7: Cổ Chiến Ma Quật (Tuyệt Địa)',
    zoneId: 'co_chien_truong',
    recommendedRealmIndex: 44,
    description: 'Thí luyện tối thượng trước Thần Du Cảnh: đối mặt quân đoàn Cổ Chiến Ma và Thượng Cổ Ma Tôn.',
    clearTuViBonus: 18500,
    clearStonesBonus: 120,
    waves: [
      {
        enemies: [
          { name: 'Huyết Giáp Ma Binh', hp: 9800, atk: 345, def: 125, speed: 132, color: '#e64949', tuViReward: 3200, lootIds: ['duong_viem_qua'], realmLabel: 'Chân Nguyên Tầng 6' },
          { name: 'Chiến Hồn Thạch Khôi', hp: 11200, atk: 360, def: 145, speed: 120, color: '#f3ca6d', tuViReward: 3500, lootIds: ['loi_kich_thach'], realmLabel: 'Chân Nguyên Tầng 7' },
        ],
      },
      {
        enemies: [
          { name: 'Thượng Cổ Chiến Ma Vương (Boss)', hp: 26000, atk: 540, def: 180, speed: 130, color: '#ff3b4f', tuViReward: 12000, lootIds: ['thien_tin_sa', 'loi_kich_thach', 'phuong_hoang_vu'], isBoss: true, realmLabel: 'Thần Du Cảnh' },
        ],
      },
    ],
  },
];
