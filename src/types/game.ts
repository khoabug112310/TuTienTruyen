export type ElementKey = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho' | 'am' | 'duong';

export type Elements = Record<ElementKey, number>;

export interface MaterialProps {
  /** Trọng lượng đơn vị (kg) */
  mass: number;
  /** Độ cứng vật lý (1 - 100) */
  hardness: number;
  /** Độ dẫn truyền Nguyên Khí (1 - 100) */
  conductivity: number;
  /** Mật độ Linh Khí / Nguyên Khí tích tụ (0 - 100) */
  qiDensity: number;
  /** Độ tinh khiết (0 - 100) */
  purity: number;
  /** Độc tính / Tạp chất âm sát (0 - 100) */
  toxicity: number;
  /** Nhiệt độ phản ứng tối ưu (°C, 100 - 2000) */
  thermalPoint: number;
  /** Độ ẩm / Thủy khí tự nhiên (0 - 100) */
  moisture: number;
  /** Tỷ trọng Ngũ Hành + Âm/Dương (tổng ~ 1.0 hoặc trọng số tự do) */
  elements: Elements;
}

export type ItemCategory =
  | 'material'
  | 'weapon'
  | 'armor'
  | 'pill'
  | 'talisman'
  | 'artifact'
  | 'story';

export type EquipSlot = 'weapon' | 'armor' | 'artifact';

export type ItemRarity = 'Phàm Phẩm' | 'Linh Phẩm' | 'Địa Phẩm' | 'Thiên Phẩm' | 'Thánh Phẩm';

export interface ItemStats {
  atk?: number;
  def?: number;
  maxHp?: number;
  maxQi?: number;
  critChance?: number;
  moveSpeedBonus?: number;
  qiGainBonus?: number;
  healHp?: number;
  healQi?: number;
  tuViGain?: number;
  breakthroughBonus?: number;
  poisonDamage?: number;
  aoeRadius?: number;
  durationSec?: number;
}

export interface Item {
  uid: string;
  templateId?: string;
  name: string;
  category: ItemCategory;
  equipSlot?: EquipSlot;
  rarity: ItemRarity;
  quantity: number;
  description: string;
  color: string;
  props: MaterialProps;
  stats: ItemStats;
  /** Nguồn gốc vật lý (tên các nguyên liệu đã cấu thành) */
  craftedFrom?: string[];
  baseValue: number;
  isConsumable?: boolean;
}

export type OriginType = 'commoner' | 'disciple' | 'merchant' | 'founder';

export interface OriginDef {
  id: OriginType;
  title: string;
  subtitle: string;
  tag: string;
  description: string;
  startZone: ZoneId;
  startSilver: number;
  startStones: number;
  startRealmIndex: number;
  startItems: Array<{ materialId: string; qty: number }>;
  hasBlackBook: boolean;
  hasStarterSect: boolean;
}

export interface RealmDef {
  index: number;
  majorName: string;
  subName: string;
  fullName: string;
  tuViRequired: number;
  maxHp: number;
  maxQi: number;
  baseAtk: number;
  baseDef: number;
  maxCarryWeight: number;
  breakthroughDifficulty: number; // 0..1
  isMajorBreakthrough: boolean;
  auraColor: string;
  unlockSkillId?: string;
}

export interface SkillDef {
  id: string;
  name: string;
  description: string;
  element: ElementKey;
  qiCost: number;
  cooldown: number;
  damageMult: number;
  range: number;
  radius: number;
  kind: 'projectile' | 'aoe' | 'dash_strike' | 'buff_shield' | 'drain';
  color: string;
  requiredRealmIndex: number;
}

export type ZoneId =
  | 'thanh_son_thon'
  | 'lang_tieu_cac'
  | 'bat_da_thanh'
  | 'hac_phong_coc'
  | 'bi_canh_hau_son'
  | 'thuong_van_ta_dia'
  | 'bang_phong_tuyet_vuc'
  | 'co_chien_truong';

export interface ZoneBounds {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldZone {
  id: ZoneId;
  name: string;
  subtitle: string;
  bounds: ZoneBounds;
  ambientQiDensity: number; // 1.0 .. 5.0
  dangerLevel: number; // 1 .. 5
  groundColor: string;
  accentColor: string;
  description: string;
}

export interface ResourceNode {
  id: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  materialId: string;
  label: string;
  kind: 'herb' | 'ore' | 'wood' | 'crystal' | 'corpse';
  amount: number;
  maxAmount: number;
  respawnTimer: number;
  respawnDuration: number;
  color: string;
}

export interface Enemy {
  id: string;
  templateId: string;
  name: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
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
  hostile: boolean;
  attackCooldown: number;
  state: 'patrol' | 'chase' | 'attack' | 'dead';
  respawnTimer: number;
  patrolTargetX: number;
  patrolTargetY: number;
  hitFlash: number;
  poisonTimer: number;
  poisonDps: number;
  specialTimer: number;
  attackAnimTimer: number;
  knockbackVx: number;
  knockbackVy: number;
  trialWaveEntity?: boolean;
}

export interface TrialStageDef {
  id: string;
  name: string;
  zoneId: ZoneId;
  recommendedRealmIndex: number;
  description: string;
  waves: Array<{
    enemies: Array<{
      name: string;
      hp: number;
      atk: number;
      def: number;
      speed: number;
      color: string;
      tuViReward: number;
      lootIds: string[];
      isBoss?: boolean;
      realmLabel: string;
    }>;
  }>;
  clearTuViBonus: number;
  clearStonesBonus: number;
}

export interface ActiveTrialState {
  stageId: string;
  currentWave: number;
  totalWaves: number;
  returnX: number;
  returnY: number;
  completed: boolean;
  totalTuViEarned: number;
  totalLootNames: string[];
}

export type NpcRole = 'main_cast' | 'elder' | 'merchant' | 'rogue' | 'villager' | 'bandit';

export interface NPC {
  id: string;
  name: string;
  title: string;
  role: NpcRole;
  zoneId: ZoneId;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  realmIndex: number;
  affinity: number; // -100 .. 100
  silver: number;
  color: string;
  bio: string;
  dialogueGreeting: string;
  preferredElements: ElementKey[];
  recruitedToSect: boolean;
  sectTask: 'gather' | 'cultivate' | 'trade' | 'guard';
  aiTimer: number;
  targetX: number;
  targetY: number;
  hitFlash: number;
  hp: number;
  maxHp: number;
  atk: number;
  inCombatWithPlayer: boolean;
}

export interface ZoneMarket {
  zoneId: ZoneId;
  /** Số lượng hàng tồn thực tế trong kho vùng */
  stock: Record<string, number>;
  /** Mức tiêu thụ trung bình mỗi chu kỳ (tạo khan hiếm tự nhiên) */
  demandRate: Record<string, number>;
  /** Lịch sử biến động giá gần nhất */
  priceMultiplier: Record<string, number>;
  lastTickAt: number;
}

export interface StallListing {
  itemUid: string;
  item: Item;
  askingPriceSilver: number;
  listedAt: number;
}

export interface PlayerStall {
  active: boolean;
  zoneId: ZoneId;
  x: number;
  y: number;
  name: string;
  listings: StallListing[];
  totalSalesSilver: number;
  salesLog: string[];
}

export type BuildingKind =
  | 'spirit_array'
  | 'alchemy_furnace'
  | 'warehouse'
  | 'trade_pavilion'
  | 'disciple_hall'
  | 'defense_wall';

export interface Building {
  id: string;
  kind: BuildingKind;
  name: string;
  zoneId: ZoneId;
  x: number;
  y: number;
  /** Chỉ số sinh ra từ vật lý nguyên liệu xây dựng */
  durability: number;
  maxDurability: number;
  qiAmplifier: number;
  craftBonus: number;
  storageBonus: number;
  tradeBonus: number;
  materialsUsed: string[];
  color: string;
}

export interface SectState {
  founded: boolean;
  name: string;
  motto: string;
  headquartersZone: ZoneId;
  reputation: number;
  treasurySilver: number;
  treasuryStones: number;
  buildings: Building[];
  discipleIds: string[];
  /** Sản lượng tích lũy từ đệ tử tự động làm việc */
  pendingLogs: string[];
}

export type CraftProcess = 'forge' | 'alchemy' | 'inscribe' | 'construct';

export interface CraftParams {
  process: CraftProcess;
  temperature: number; // 100 .. 2000
  pressure: number; // 1 .. 100
  duration: number; // 1 .. 60
  targetBuildingKind?: BuildingKind;
}

export interface CraftSimulationPreview {
  harmonyScore: number; // -1 .. +1 (Tương khắc âm, Tương sinh dương)
  harmonyLabel: string;
  dominantElement: ElementKey;
  thermalEfficiency: number; // 0 .. 1
  projectedPurity: number; // 0 .. 100
  projectedToxicity: number; // 0 .. 100
  backlashRisk: number; // 0 .. 1
  resultCategory: ItemCategory | 'building';
  estimatedTitle: string;
  summary: string;
}

export interface DiscoveredNote {
  id: string;
  title: string;
  process: CraftProcess;
  inputNames: string[];
  temperature: number;
  pressure: number;
  outcomeName: string;
  purity: number;
  timestamp: number;
}

export interface StoryChoice {
  id: string;
  label: string;
  hint: string;
  setFlags?: string[];
  affinityChanges?: Record<string, number>;
  tuViReward?: number;
  silverReward?: number;
  stonesReward?: number;
  giveMaterial?: { id: string; qty: number };
  grantBlackBook?: boolean;
  nextEventId?: string;
  logText: string;
}

export interface StoryEvent {
  id: string;
  title: string;
  speakerName: string;
  speakerTitle: string;
  triggerZone?: ZoneId;
  triggerOrigin?: OriginType;
  minRealmIndex?: number;
  requiredFlags?: string[];
  forbiddenFlags?: string[];
  autoTrigger?: boolean;
  lines: string[];
  choices: StoryChoice[];
}

export interface ActiveBuff {
  id: string;
  name: string;
  atkBonus: number;
  defBonus: number;
  breakthroughBonus: number;
  qiRegenBonus: number;
  remainingSec: number;
}

export type PlayerPosture =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
  | 'attack'
  | 'cast'
  | 'dash';

export interface CharacterState {
  name: string;
  origin: OriginType;
  realmIndex: number;
  tuVi: number;
  hp: number;
  maxHp: number;
  qi: number;
  maxQi: number;
  atk: number;
  def: number;
  critChance: number;
  moveSpeed: number;
  maxCarryWeight: number;
  silver: number; // Ngân lượng thế tục
  spiritStones: number; // Hạ phẩm Linh thạch
  karma: number; // Nghiệp lực / Danh vọng thiện-ác
  hasBlackBook: boolean;
  zoneId: ZoneId;
  x: number;
  y: number;
  facingX: number;
  facingY: number;
  dashCooldown: number;
  dashTimer: number;
  invulnTimer: number;
  attackCooldown: number;
  attackAnimTimer: number;
  attackComboStep: number;
  attackComboResetTimer: number;
  castAnimTimer: number;
  isMoving: boolean;
  isSprinting: boolean;
  sitting: boolean;
  meditating: boolean;
  posture: PlayerPosture;
  squashX: number;
  squashY: number;
  autoCombat: boolean;
  unlockedSkills: string[];
  equippedSkills: string[]; // tối đa 4 ô
  skillCooldowns: Record<string, number>;
  equipped: Partial<Record<EquipSlot, Item>>;
  inventory: Item[];
  buffs: ActiveBuff[];
  discoveredNotes: DiscoveredNote[];
  storyFlags: string[];
  journalLogs: string[];
  enemiesDefeated: number;
  itemsCrafted: number;
  tradesCompleted: number;
}

export interface Projectile {
  id: string;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  life: number;
  pierce: number;
  element: ElementKey;
  poisonDps?: number;
  shape?: 'orb' | 'crescent' | 'ice_wave' | 'fireball';
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface GroundLoot {
  id: string;
  x: number;
  y: number;
  item: Item;
  life: number;
}

export interface VfxParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SlashEffect {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  comboStep?: number;
  sweepDir?: number;
  style?: 'sword' | 'palm' | 'flame' | 'ice' | 'thunder' | 'soul';
}

export interface SkillVisualEffect {
  id: string;
  kind: 'ring' | 'lightning' | 'beam' | 'sigil' | 'crack';
  x: number;
  y: number;
  endX?: number;
  endY?: number;
  radius: number;
  color: string;
  secondaryColor?: string;
  life: number;
  maxLife: number;
  rotation?: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facingX: number;
  color: string;
  life: number;
  maxLife: number;
  origin: OriginType;
}

export interface ClickRipple {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SelectedTarget {
  kind: 'enemy' | 'npc' | 'resource';
  id: string;
}

export interface PendingClickAction {
  kind: 'move' | 'talk_npc' | 'harvest_node' | 'attack_enemy';
  targetId?: string;
  x: number;
  y: number;
}

export interface SaveData {
  version: number;
  savedAt: number;
  worldTimeSec: number;
  player: CharacterState;
  markets: Record<ZoneId, ZoneMarket>;
  stall: PlayerStall;
  sect: SectState;
  npcStates: Array<{
    id: string;
    zoneId: ZoneId;
    x: number;
    y: number;
    affinity: number;
    silver: number;
    realmIndex: number;
    recruitedToSect: boolean;
    sectTask: 'gather' | 'cultivate' | 'trade' | 'guard';
  }>;
  triggeredEvents: string[];
}
