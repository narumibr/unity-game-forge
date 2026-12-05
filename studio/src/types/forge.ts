export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Epic' | 'Legendary';

export type ItemSlot = 'Weapon' | 'Armor' | 'Relic' | 'Consumable';

export type SkillType = 'Active' | 'Passive' | 'Ultimate';

export type StatusEffectType = 'None' | 'Burn' | 'Poison' | 'Stun' | 'Shield' | 'Lifesteal';

export type EnemyTier = 'Minion' | 'Elite' | 'Boss';

export interface StatBlock {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  critChance: number;     // 0.0 to 1.0 (e.g. 0.15 = 15%)
  critMultiplier: number; // e.g. 1.75 = 175% damage
}

export interface ForgeItem {
  id: string;
  name: string;
  rarity: Rarity;
  slot: ItemSlot;
  cost: number;
  description: string;
  tags: string[];
  stats: Partial<StatBlock>;
}

export interface ForgeSkill {
  id: string;
  name: string;
  type: SkillType;
  damageMultiplier: number; // e.g. 1.4 = 140% of Attack
  cooldown: number;         // turns
  manaCost: number;
  statusEffect: StatusEffectType;
  statusPower: number;      // e.g. burn dmg/turn, shield amount, or lifesteal %
  statusDuration: number;   // turns
  tags: string[];
  description: string;
}

export interface LootDrop {
  itemId: string;
  dropChance: number; // 0.0 to 1.0
}

export interface ForgeEnemy {
  id: string;
  name: string;
  tier: EnemyTier;
  level: number;
  xpReward: number;
  goldReward: number;
  stats: StatBlock;
  skillIds: string[];
  lootTable: LootDrop[];
  tags: string[];
}

export interface ForgeSynergy {
  id: string;
  name: string;
  requiredTags: string[]; // all tags needed on equipped items/skills
  minCount?: number;      // optional minimum tag count
  bonusStats: Partial<StatBlock>;
  bonusDamagePercent: number; // extra % damage when triggered
  description: string;
}

export interface HeroPreset {
  name: string;
  level: number;
  baseStats: StatBlock;
  equippedItemIds: string[];
  skillIds: string[];
}

export interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string; // empty string = end conversation
  requiredItemId?: string;
  grantItemId?: string;
  grantXp?: number;
  startQuestId?: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  choices: DialogueChoice[];
}

export interface ForgeDialogue {
  id: string;
  title: string;
  npcName: string;
  startNodeId: string;
  nodes: DialogueNode[];
}

export interface ForgeQuest {
  id: string;
  title: string;
  giverNpc: string;
  description: string;
  targetEnemyId?: string;
  targetCount: number;
  rewardXp: number;
  rewardGold: number;
  rewardItemId?: string;
}

export type UiAnchor =
  | 'top-left'
  | 'top-right'
  | 'bottom-center'
  | 'bottom-left'
  | 'bottom-right'
  | 'center';

export interface UiPanelLayout {
  anchor: UiAnchor;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
}

export interface ForgeUiLayout {
  presetName: string;
  accentColor: string;
  panelOpacity: number;
  hudPanel: UiPanelLayout;
  combatBar: UiPanelLayout;
  dialogueBox: UiPanelLayout;
}

export interface ForgeProject {
  version: string;
  projectName: string;
  updatedAt: string;
  items: ForgeItem[];
  skills: ForgeSkill[];
  enemies: ForgeEnemy[];
  synergies: ForgeSynergy[];
  heroPreset: HeroPreset;
  dialogues?: ForgeDialogue[];
  quests?: ForgeQuest[];
  uiLayout?: ForgeUiLayout;
}
