// Enums for strong typing
export enum RaceType {
  HUMAN = 'Human',
  ELF = 'Elf',
  DWARF = 'Dwarf',
  ORC = 'Orc',
  GOBLIN = 'Goblin',
}

export enum ClassType {
  WARRIOR = 'Warrior',
  MAGE = 'Mage',
  ROGUE = 'Rogue',
  BOUNTY_HUNTER = 'Bounty Hunter',
  IMPERIAL_AGENT = 'Imperial Agent',
  SITH_INQUISITOR = 'Sith Inquisitor',
  SITH_WARRIOR = 'Sith Warrior',
  TROOPER = 'Trooper',
  SMUGGLER = 'Smuggler',
  JEDI_CONSULAR = 'Jedi Consular',
  JEDI_KNIGHT = 'Jedi Knight',
}

export enum AdvancedClassType {
  KNIGHT = 'Knight',
  BERSERKER = 'Berserker',
  ARCHMAGE = 'Archmage',
  ASSASSIN = 'Assassin',
}

export enum StatType {
  HP = 'HP',
  MP = 'MP',
  STR = 'Strength',
  DEX = 'Dexterity',
  INT = 'Intelligence',
  VIT = 'Vitality',
  ATK = 'ATK',
  DEF = 'DEF',
  EVA = 'EVA',
  CRIT_CHANCE = 'CRIT_CHANCE',
  CRIT_DAMAGE = 'CRIT_DAMAGE',
}

// ---------- MODIFIERS ----------
export enum ModifierType {
  FLAT = 'FLAT',
  PERCENT = 'PERCENT',
}

export enum EquipmentSlot {
  WEAPON = 'Weapon',
  ARMOR = 'Armor',
  ACCESSORY = 'Accessory',
}

export type StatId = string;
export type StatBlock = Record<StatId, number>;

export interface StatModifier {
  add?: StatBlock;
  mult?: StatBlock;
}

export interface DiceLike {
  roll(): number;
}

export interface DropDefinition {
  xp?: number;
  gold?: [number, number];
  always?: LootItem[];
  chance?: OddmentEntry<LootItem>[];
}

export interface LootItem {
  id: number;
  count?: number;
}

export interface OddmentEntry<T> {
  oddment: number;
  item: T;
}

export interface TargetDefinition {
  selector: string;
  switchSides?: boolean;
  type: 'One' | 'Side' | string;
  hint?: string;
}

export interface ActionGrowthDefinition {
  [action: string]: string[];
}

export interface ActorDefinition {
  id: string;
  name: string;
  stats: StatBlock;
  actions: string[];
  statGrowth?: Record<string, DiceLike>;
  actionGrowth?: Record<number, ActionGrowthDefinition>;
  xp?: number;
  level?: number;
  portrait?: string;
  weapon?: number;
  armor?: number;
  acces1?: number;
  acces2?: number;
  equipslots?: number[];
  magic?: string[];
  special?: string[];
  stealItem?: number;
  drop?: DropDefinition;
}

export interface ItemDefinition {
  id: number;
  name: string;
  type: string;
  icon?: string;
  restriction?: string[];
  description?: string;
  stats?: StatModifier;
  use?: unknown;
  useRestriction?: unknown;
  price?: number;
}

export interface EntityDefinition {
  texture: string;
  width: number;
  height: number;
  startFrame: number;
  tileX?: number;
  tileY?: number;
  layer?: number;
  x?: number;
  y?: number;
  openFrame?: number;
  frames?: Record<string, number[]>;
}

export interface RendererLike {
  drawSprite?(sprite: unknown): void;
  alignText?(horizontal: string, vertical: string): void;
  scaleText?(x: number, y: number): void;
  drawText2d?(x: number, y: number, text: string | number): void;
}

export interface GameMapLike {
  id?: string;
  npcs?: unknown[];
  npcById?: Record<string, unknown>;
  containerCount?: number;
  getEntity?(x?: number, y?: number, layer?: number): unknown;
  addEntity?(entity: unknown): void;
  removeEntity?(entity: unknown): void;
  removeNPC?(x: number, y: number, layer: number): void;
  addFullTrigger?(trigger: unknown, x: number, y: number, layer: number): void;
  removeTrigger?(x: number, y: number, layer: number): void;
  tileToScreen?(x: number, y: number): { x: number; y: number };
  getTileFoot?(x?: number, y?: number): { x: number; y: number };
}

export interface Action<TContext> {
    execute(context: TContext): void | Promise<void>;
}
