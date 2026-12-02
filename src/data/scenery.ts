import { ZoneId } from '../types/game';
import { SpriteKey } from '../engine/assetLoader';

export type SceneryKind =
  | 'ai_prop'
  | 'bamboo'
  | 'plum_tree'
  | 'dead_tree'
  | 'rock'
  | 'stele'
  | 'lantern'
  | 'banner'
  | 'rune_pillar'
  | 'well'
  | 'censer'
  | 'archway'
  | 'signpost'
  | 'fence'
  | 'dock';

export interface SceneryProp {
  id: string;
  zoneId: ZoneId;
  kind: SceneryKind;
  spriteKey?: SpriteKey;
  x: number;
  y: number;
  scale: number;
  label?: string;
  color?: string;
}

export interface GroundDecal {
  zoneId: ZoneId;
  kind: 'farmland' | 'taiji' | 'lava_crack' | 'spirit_pool' | 'stone_steps' | 'bridge';
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number;
}

export const RIVER_POINTS: Array<{ x: number; y: number }> = [
  { x: 1080, y: 0 },
  { x: 1130, y: 260 },
  { x: 1160, y: 580 },
  { x: 1110, y: 920 },
  { x: 1180, y: 1200 },
  { x: 1620, y: 1460 },
  { x: 1850, y: 1750 },
  { x: 2080, y: 2120 },
  { x: 2160, y: 2400 },
  { x: 2220, y: 2740 },
  { x: 2340, y: 3120 },
  { x: 2420, y: 3600 },
];

export const GROUND_DECALS: GroundDecal[] = [
  // Stone bridges crossing Thanh Long River
  { zoneId: 'thanh_son_thon', kind: 'bridge', x: 1155, y: 580, w: 150, h: 66 },
  { zoneId: 'hac_phong_coc', kind: 'bridge', x: 1620, y: 1460, w: 140, h: 62, rotation: 0.4 },

  // Thanh Sơn Thôn farmlands
  { zoneId: 'thanh_son_thon', kind: 'farmland', x: 260, y: 500, w: 180, h: 110 },
  { zoneId: 'thanh_son_thon', kind: 'farmland', x: 260, y: 650, w: 180, h: 110 },

  // Lăng Tiêu Các Taiji Plaza & Stone Steps
  { zoneId: 'lang_tieu_cac', kind: 'taiji', x: 1780, y: 490, w: 160, h: 160 },
  { zoneId: 'lang_tieu_cac', kind: 'stone_steps', x: 1780, y: 315, w: 140, h: 48 },

  // Hắc Phong Cốc lava fissures
  { zoneId: 'hac_phong_coc', kind: 'lava_crack', x: 460, y: 1780, w: 220, h: 90, rotation: 0.25 },
  { zoneId: 'hac_phong_coc', kind: 'lava_crack', x: 1060, y: 2040, w: 260, h: 100, rotation: -0.2 },
  { zoneId: 'hac_phong_coc', kind: 'lava_crack', x: 1450, y: 1680, w: 180, h: 80, rotation: 0.5 },

  // Bí Cảnh Hậu Sơn Spirit Pools
  { zoneId: 'bi_canh_hau_son', kind: 'spirit_pool', x: 2540, y: 1640, w: 240, h: 150 },
  { zoneId: 'bi_canh_hau_son', kind: 'spirit_pool', x: 3060, y: 1960, w: 200, h: 130 },

  // Thương Vân Tà Địa, Băng Phong Tuyết Vực & Cổ Chiến Trường
  { zoneId: 'thuong_van_ta_dia', kind: 'spirit_pool', x: 560, y: 2980, w: 210, h: 130 },
  { zoneId: 'bang_phong_tuyet_vuc', kind: 'spirit_pool', x: 1840, y: 2860, w: 240, h: 150 },
  { zoneId: 'bang_phong_tuyet_vuc', kind: 'bridge', x: 2320, y: 3020, w: 150, h: 64, rotation: 0.15 },
  { zoneId: 'co_chien_truong', kind: 'taiji', x: 2960, y: 2980, w: 190, h: 190 },
  { zoneId: 'co_chien_truong', kind: 'lava_crack', x: 2740, y: 3320, w: 220, h: 90, rotation: 0.3 },
  { zoneId: 'co_chien_truong', kind: 'lava_crack', x: 3260, y: 2780, w: 210, h: 85, rotation: -0.25 },
];

export const SCENERY_PROPS: SceneryProp[] = [
  // === THANH SƠN THÔN ===
  { id: 'ts_house_1', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_house', x: 360, y: 390, scale: 0.95 },
  { id: 'ts_house_2', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_house', x: 560, y: 430, scale: 0.9 },
  { id: 'ts_house_3', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_house', x: 520, y: 690, scale: 0.88 },
  { id: 'ts_well', zoneId: 'thanh_son_thon', kind: 'well', x: 455, y: 545, scale: 1 },
  { id: 'ts_pine_1', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 140, y: 180, scale: 1.05 },
  { id: 'ts_pine_2', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 320, y: 160, scale: 0.95 },
  { id: 'ts_pine_3', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 680, y: 210, scale: 1.1 },
  { id: 'ts_pine_4', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 890, y: 250, scale: 1.0 },
  { id: 'ts_pine_5', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 190, y: 840, scale: 1.05 },
  { id: 'ts_pine_6', zoneId: 'thanh_son_thon', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 760, y: 880, scale: 1.0 },
  { id: 'ts_bamboo_1', zoneId: 'thanh_son_thon', kind: 'bamboo', x: 640, y: 470, scale: 1.1 },
  { id: 'ts_bamboo_2', zoneId: 'thanh_son_thon', kind: 'bamboo', x: 930, y: 650, scale: 1.2 },
  { id: 'ts_rock_1', zoneId: 'thanh_son_thon', kind: 'rock', x: 990, y: 420, scale: 1.1 },
  { id: 'ts_arch', zoneId: 'thanh_son_thon', kind: 'archway', x: 630, y: 330, scale: 1.0, label: 'Thanh Sơn Thôn' },
  { id: 'ts_fence_1', zoneId: 'thanh_son_thon', kind: 'fence', x: 165, y: 580, scale: 1.0 },
  { id: 'ts_fence_2', zoneId: 'thanh_son_thon', kind: 'fence', x: 355, y: 580, scale: 1.0 },
  { id: 'ts_sign', zoneId: 'thanh_son_thon', kind: 'signpost', x: 995, y: 550, scale: 1.0, label: 'Lăng Tiêu Các' },
  { id: 'ts_dock', zoneId: 'thanh_son_thon', kind: 'dock', x: 1095, y: 585, scale: 1.0 },

  // === LĂNG TIÊU CÁC ===
  { id: 'lt_pavilion_main', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_pavilion', x: 1780, y: 215, scale: 1.28, label: 'Chính Điện Lăng Tiêu' },
  { id: 'lt_pavilion_west', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_house', x: 1450, y: 410, scale: 0.95, label: 'Đan Phòng' },
  { id: 'lt_pavilion_east', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_house', x: 2120, y: 410, scale: 0.95, label: 'Tàng Kinh Các' },
  { id: 'lt_censer', zoneId: 'lang_tieu_cac', kind: 'censer', x: 1780, y: 370, scale: 1.1 },
  { id: 'lt_stele_1', zoneId: 'lang_tieu_cac', kind: 'stele', x: 1600, y: 420, scale: 1.0, label: 'Bia Phá Bi' },
  { id: 'lt_stele_2', zoneId: 'lang_tieu_cac', kind: 'stele', x: 1960, y: 420, scale: 1.0, label: 'Bia Thí Luyện' },
  { id: 'lt_plum_1', zoneId: 'lang_tieu_cac', kind: 'plum_tree', x: 1520, y: 280, scale: 1.1 },
  { id: 'lt_plum_2', zoneId: 'lang_tieu_cac', kind: 'plum_tree', x: 2040, y: 280, scale: 1.1 },
  { id: 'lt_pine_1', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 1320, y: 180, scale: 1.1 },
  { id: 'lt_pine_2', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 2260, y: 200, scale: 1.1 },
  { id: 'lt_pine_3', zoneId: 'lang_tieu_cac', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 1350, y: 820, scale: 1.0 },
  { id: 'lt_lantern_1', zoneId: 'lang_tieu_cac', kind: 'lantern', x: 1620, y: 630, scale: 1 },
  { id: 'lt_lantern_2', zoneId: 'lang_tieu_cac', kind: 'lantern', x: 1940, y: 630, scale: 1 },
  { id: 'lt_arch', zoneId: 'lang_tieu_cac', kind: 'archway', x: 1780, y: 745, scale: 1.12, label: 'Sơn Môn Lăng Tiêu' },
  { id: 'lt_sign', zoneId: 'lang_tieu_cac', kind: 'signpost', x: 2235, y: 560, scale: 1.0, label: 'Bất Dạ Thành' },

  // === BẤT DẠ THÀNH ===
  { id: 'bd_pavilion', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_pavilion', x: 2940, y: 340, scale: 1.12, label: 'Vạn Bảo Thương Hội' },
  { id: 'bd_house_1', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_house', x: 2660, y: 430, scale: 0.96 },
  { id: 'bd_house_2', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_house', x: 3240, y: 440, scale: 0.96 },
  { id: 'bd_house_3', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_house', x: 2680, y: 740, scale: 0.92 },
  { id: 'bd_house_4', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_house', x: 3220, y: 740, scale: 0.92 },
  { id: 'bd_lantern_1', zoneId: 'bat_da_thanh', kind: 'lantern', x: 2740, y: 520, scale: 1.15 },
  { id: 'bd_lantern_2', zoneId: 'bat_da_thanh', kind: 'lantern', x: 3140, y: 520, scale: 1.15 },
  { id: 'bd_lantern_3', zoneId: 'bat_da_thanh', kind: 'lantern', x: 2740, y: 690, scale: 1.15 },
  { id: 'bd_lantern_4', zoneId: 'bat_da_thanh', kind: 'lantern', x: 3140, y: 690, scale: 1.15 },
  { id: 'bd_plum_1', zoneId: 'bat_da_thanh', kind: 'plum_tree', x: 2520, y: 610, scale: 1.0 },
  { id: 'bd_pine_1', zoneId: 'bat_da_thanh', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 3440, y: 200, scale: 1.05 },
  { id: 'bd_arch', zoneId: 'bat_da_thanh', kind: 'archway', x: 2940, y: 635, scale: 1.08, label: 'Bất Dạ Thương Môn' },
  { id: 'bd_sign', zoneId: 'bat_da_thanh', kind: 'signpost', x: 2940, y: 940, scale: 1.0, label: 'Bí Cảnh Hậu Sơn' },

  // === HẮC PHONG CỐC ===
  { id: 'hp_banner_1', zoneId: 'hac_phong_coc', kind: 'banner', x: 820, y: 1620, scale: 1.1, color: '#d94854' },
  { id: 'hp_banner_2', zoneId: 'hac_phong_coc', kind: 'banner', x: 1030, y: 1620, scale: 1.1, color: '#d94854' },
  { id: 'hp_dead_1', zoneId: 'hac_phong_coc', kind: 'dead_tree', x: 240, y: 1360, scale: 1.2 },
  { id: 'hp_dead_2', zoneId: 'hac_phong_coc', kind: 'dead_tree', x: 740, y: 1440, scale: 1.15 },
  { id: 'hp_dead_3', zoneId: 'hac_phong_coc', kind: 'dead_tree', x: 1320, y: 1840, scale: 1.25 },
  { id: 'hp_rock_1', zoneId: 'hac_phong_coc', kind: 'rock', x: 460, y: 1650, scale: 1.35, color: '#3b2d30' },
  { id: 'hp_rock_2', zoneId: 'hac_phong_coc', kind: 'rock', x: 1280, y: 1520, scale: 1.3, color: '#3b2d30' },
  { id: 'hp_rock_3', zoneId: 'hac_phong_coc', kind: 'rock', x: 640, y: 2120, scale: 1.4, color: '#3b2d30' },
  { id: 'hp_sign', zoneId: 'hac_phong_coc', kind: 'signpost', x: 850, y: 1440, scale: 1.0, label: 'Địa Phận Hắc Phong' },

  // === BÍ CẢNH HẬU SƠN ===
  { id: 'bc_pillar_1', zoneId: 'bi_canh_hau_son', kind: 'rune_pillar', x: 2380, y: 1530, scale: 1.15 },
  { id: 'bc_pillar_2', zoneId: 'bi_canh_hau_son', kind: 'rune_pillar', x: 2700, y: 1530, scale: 1.15 },
  { id: 'bc_pillar_3', zoneId: 'bi_canh_hau_son', kind: 'rune_pillar', x: 2920, y: 1890, scale: 1.2 },
  { id: 'bc_pillar_4', zoneId: 'bi_canh_hau_son', kind: 'rune_pillar', x: 3200, y: 1890, scale: 1.2 },
  { id: 'bc_pine_1', zoneId: 'bi_canh_hau_son', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 2020, y: 1350, scale: 1.15 },
  { id: 'bc_pine_2', zoneId: 'bi_canh_hau_son', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 3440, y: 1360, scale: 1.1 },
  { id: 'bc_pine_3', zoneId: 'bi_canh_hau_son', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 2140, y: 2220, scale: 1.1 },
  { id: 'bc_rock_1', zoneId: 'bi_canh_hau_son', kind: 'rock', x: 2680, y: 2050, scale: 1.3, color: '#2b4059' },
  { id: 'bc_rock_2', zoneId: 'bi_canh_hau_son', kind: 'rock', x: 3180, y: 1620, scale: 1.25, color: '#2b4059' },

  // === THƯƠNG VÂN TÀ ĐỊA ===
  { id: 'tv_arch', zoneId: 'thuong_van_ta_dia', kind: 'archway', x: 580, y: 2480, scale: 1.05, label: 'Thương Vân Tà Địa' },
  { id: 'tv_sign', zoneId: 'thuong_van_ta_dia', kind: 'signpost', x: 1020, y: 2760, scale: 1.0, label: 'Băng Phong Tuyết Vực' },
  { id: 'tv_dead_1', zoneId: 'thuong_van_ta_dia', kind: 'dead_tree', x: 220, y: 2520, scale: 1.2 },
  { id: 'tv_dead_2', zoneId: 'thuong_van_ta_dia', kind: 'dead_tree', x: 840, y: 2940, scale: 1.25 },
  { id: 'tv_dead_3', zoneId: 'thuong_van_ta_dia', kind: 'dead_tree', x: 310, y: 3260, scale: 1.15 },
  { id: 'tv_banner_1', zoneId: 'thuong_van_ta_dia', kind: 'banner', x: 460, y: 2820, scale: 1.15, color: '#8f5cf5' },
  { id: 'tv_banner_2', zoneId: 'thuong_van_ta_dia', kind: 'banner', x: 740, y: 2820, scale: 1.15, color: '#8f5cf5' },
  { id: 'tv_pillar_1', zoneId: 'thuong_van_ta_dia', kind: 'rune_pillar', x: 500, y: 3320, scale: 1.1 },
  { id: 'tv_pillar_2', zoneId: 'thuong_van_ta_dia', kind: 'rune_pillar', x: 780, y: 3320, scale: 1.1 },
  { id: 'tv_rock_1', zoneId: 'thuong_van_ta_dia', kind: 'rock', x: 980, y: 3390, scale: 1.3, color: '#39324a' },

  // === BĂNG PHONG TUYẾT VỰC ===
  { id: 'bp_arch', zoneId: 'bang_phong_tuyet_vuc', kind: 'archway', x: 1780, y: 2490, scale: 1.1, label: 'Băng Phong Tuyết Vực' },
  { id: 'bp_sign', zoneId: 'bang_phong_tuyet_vuc', kind: 'signpost', x: 2230, y: 2960, scale: 1.0, label: 'Cổ Chiến Trường' },
  { id: 'bp_pine_1', zoneId: 'bang_phong_tuyet_vuc', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 1340, y: 2560, scale: 1.1 },
  { id: 'bp_pine_2', zoneId: 'bang_phong_tuyet_vuc', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 2180, y: 2560, scale: 1.1 },
  { id: 'bp_pine_3', zoneId: 'bang_phong_tuyet_vuc', kind: 'ai_prop', spriteKey: 'prop_pine_tree', x: 1380, y: 3360, scale: 1.15 },
  { id: 'bp_pillar_1', zoneId: 'bang_phong_tuyet_vuc', kind: 'rune_pillar', x: 1620, y: 2860, scale: 1.2 },
  { id: 'bp_pillar_2', zoneId: 'bang_phong_tuyet_vuc', kind: 'rune_pillar', x: 2040, y: 2860, scale: 1.2 },
  { id: 'bp_stele_1', zoneId: 'bang_phong_tuyet_vuc', kind: 'stele', x: 1840, y: 3220, scale: 1.1, label: 'Hàn Băng Cổ Bi' },
  { id: 'bp_rock_1', zoneId: 'bang_phong_tuyet_vuc', kind: 'rock', x: 1460, y: 3020, scale: 1.35, color: '#5c7c99' },
  { id: 'bp_rock_2', zoneId: 'bang_phong_tuyet_vuc', kind: 'rock', x: 2140, y: 3280, scale: 1.35, color: '#5c7c99' },

  // === CỔ CHIẾN TRƯỜNG ===
  { id: 'cc_arch', zoneId: 'co_chien_truong', kind: 'archway', x: 2960, y: 2520, scale: 1.2, label: 'Cổ Chiến Trường' },
  { id: 'cc_censer', zoneId: 'co_chien_truong', kind: 'censer', x: 2960, y: 2920, scale: 1.25 },
  { id: 'cc_stele_1', zoneId: 'co_chien_truong', kind: 'stele', x: 2740, y: 2920, scale: 1.15, label: 'Chiến Hồn Bi' },
  { id: 'cc_stele_2', zoneId: 'co_chien_truong', kind: 'stele', x: 3180, y: 2920, scale: 1.15, label: 'Thượng Cổ Bi' },
  { id: 'cc_banner_1', zoneId: 'co_chien_truong', kind: 'banner', x: 2660, y: 2620, scale: 1.2, color: '#ff7a33' },
  { id: 'cc_banner_2', zoneId: 'co_chien_truong', kind: 'banner', x: 3260, y: 2620, scale: 1.2, color: '#ff7a33' },
  { id: 'cc_banner_3', zoneId: 'co_chien_truong', kind: 'banner', x: 2680, y: 3320, scale: 1.2, color: '#ff3b4f' },
  { id: 'cc_banner_4', zoneId: 'co_chien_truong', kind: 'banner', x: 3240, y: 3320, scale: 1.2, color: '#ff3b4f' },
  { id: 'cc_dead_1', zoneId: 'co_chien_truong', kind: 'dead_tree', x: 2500, y: 3120, scale: 1.25 },
  { id: 'cc_rock_1', zoneId: 'co_chien_truong', kind: 'rock', x: 3420, y: 3180, scale: 1.45, color: '#4d3a32' },
];
