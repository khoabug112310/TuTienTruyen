import { EquipSlot, Item } from '../types/game';

export type UiIconName =
  | 'user'
  | 'bag'
  | 'flame'
  | 'scale'
  | 'sect'
  | 'swords'
  | 'scroll'
  | 'compass'
  | 'bolt'
  | 'lotus'
  | 'hand'
  | 'auto'
  | 'phone'
  | 'music'
  | 'coin'
  | 'crystal'
  | 'weight'
  | 'book'
  | 'close'
  | 'shield'
  | 'spark'
  | 'save'
  | 'upload'
  | 'download'
  | 'gift'
  | 'target'
  | 'pin'
  | 'map';

const UI_ICON_IMAGES: Partial<Record<UiIconName, string>> = {
  user: './assets/icons/icon_armor.jpg',
  bag: './assets/icons/icon_ui_bag.jpg',
  flame: './assets/icons/icon_ui_furnace.jpg',
  scale: './assets/icons/icon_pill.jpg',
  sect: './assets/icons/icon_ui_scroll.jpg',
  swords: './assets/icons/icon_weapon.jpg',
  scroll: './assets/icons/icon_ui_scroll.jpg',
  compass: './assets/icons/icon_ui_map.jpg',
  bolt: './assets/icons/icon_skill_thunder.jpg',
  lotus: './assets/icons/icon_skill_lotus.jpg',
  hand: './assets/icons/icon_skill_palm.jpg',
  auto: './assets/icons/icon_artifact.jpg',
  phone: './assets/icons/icon_artifact.jpg',
  music: './assets/icons/icon_skill_lotus.jpg',
  coin: './assets/icons/icon_pill.jpg',
  crystal: './assets/icons/icon_ore.jpg',
  weight: './assets/icons/icon_ui_bag.jpg',
  book: './assets/icons/icon_ui_scroll.jpg',
  shield: './assets/icons/icon_armor.jpg',
  spark: './assets/icons/icon_artifact.jpg',
  save: './assets/icons/icon_ui_scroll.jpg',
  upload: './assets/icons/icon_ui_bag.jpg',
  download: './assets/icons/icon_ui_bag.jpg',
  gift: './assets/icons/icon_herb.jpg',
  target: './assets/icons/icon_skill_sword.jpg',
  pin: './assets/icons/icon_ui_map.jpg',
  map: './assets/icons/icon_ui_map.jpg',
};

export function uiIcon(name: UiIconName, size = 14): string {
  if (name === 'close') {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="display:inline-block; vertical-align:middle; flex-shrink:0; pointer-events:none;" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
  }
  const src = UI_ICON_IMAGES[name] ?? './assets/icons/icon_artifact.jpg';
  return `<img class="art-icon" src="${src}" width="${size}" height="${size}" alt="" draggable="false" style="width:${size}px; height:${size}px;" />`;
}

export function getSkillIconSrc(skillId: string): string {
  switch (skillId) {
    case 'pha_bi_thu':
    case 'duong_viem_chuong':
      return './assets/icons/icon_skill_palm.jpg';
    case 'lang_tieu_kiem_quyet':
    case 'huyen_bang_tram':
      return './assets/icons/icon_skill_sword.jpg';
    case 'tu_linh_ho_thuan':
      return './assets/icons/icon_skill_lotus.jpg';
    case 'loi_dinh_bo':
    case 'than_thuc_xung_kich':
    case 'hac_thu_phe_khi':
      return './assets/icons/icon_skill_thunder.jpg';
    default:
      return './assets/icons/icon_skill_palm.jpg';
  }
}

export function getSkillIcon(skillId: string, size = 24): string {
  const src = getSkillIconSrc(skillId);
  return `<img class="art-icon skill-art-icon" src="${src}" width="${size}" height="${size}" alt="" draggable="false" style="width:${size}px; height:${size}px;" />`;
}

export function getEquipSlotIconSrc(slot: EquipSlot): string {
  switch (slot) {
    case 'weapon':
      return './assets/icons/icon_weapon.jpg';
    case 'armor':
      return './assets/icons/icon_armor.jpg';
    case 'artifact':
      return './assets/icons/icon_artifact.jpg';
  }
}

export function getItemIconSrc(item: Item): string {
  if (item.equipSlot) {
    return getEquipSlotIconSrc(item.equipSlot);
  }
  if (item.category === 'weapon') return './assets/icons/icon_weapon.jpg';
  if (item.category === 'armor') return './assets/icons/icon_armor.jpg';
  if (item.category === 'artifact') return './assets/icons/icon_artifact.jpg';
  if (item.category === 'pill' || item.category === 'talisman') {
    return './assets/icons/icon_pill.jpg';
  }
  if (item.category === 'story') return './assets/icons/icon_ui_scroll.jpg';

  const id = (item.templateId ?? item.name).toLowerCase();
  if (
    id.includes('thao') ||
    id.includes('sam') ||
    id.includes('chi') ||
    id.includes('lien') ||
    id.includes('qua') ||
    id.includes('hoa') ||
    id.includes('moc') ||
    id.includes('vu') ||
    id.includes('cot')
  ) {
    return './assets/icons/icon_herb.jpg';
  }
  return './assets/icons/icon_ore.jpg';
}
