export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

export type StatKey = 'force' | 'precision' | 'gold';

export interface StatTriple {
  force: number;
  precision: number;
  gold: number;
}

export type CombinationId =
  | 'paire'
  | 'double_paire'
  | 'brelan'
  | 'parite'
  | 'full'
  | 'carre'
  | 'quintuple';

export interface DieState {
  id: number;
  value: DieValue;
  locked: boolean; // Kept during rerolls
  boostedFrom5?: boolean; // Jambières du Serpent: 5 -> 6
  spent?: boolean; // Used at a merchant
  setupBonus?: StatKey; // Assigned during initial setup
}

export type EnemyType = 'sbire' | 'boss';

export type ChestEffectId =
  | 'act1_s1_face_gold'
  | 'act1_s2_two_combos_zero_stat'
  | 'act1_s3_roll_combo_force'
  | 'act1_boss_choose_sbire'
  | 'act2_s1_roll2_gold'
  | 'act2_s2_even_faces_force3'
  | 'act2_s3_even_faces_gold1'
  | 'act2_boss_choose_sbire'
  | 'act3_s1_next_combat_rerolls3'
  | 'act3_s2_unused_reroll_gold5'
  | 'act3_s3_absent_faces_precision1'
  | 'act3_boss_choose_sbire';

export interface EnemyDefinition {
  id: string;
  act: 1 | 2 | 3;
  indexInAct: 0 | 1 | 2 | 3; // 0-2 = Sbires, 3 = Boss
  name: string;
  type: EnemyType;
  baseThreshold: number;
  baseRerolls: number;
  greyRerolls: number;
  chestDescription: string;
  chestEffectId: ChestEffectId;
  bossPowerDescription?: string;
}

export interface CombatRecord {
  enemyId: string;
  force: number;
  roundedForce: number;
  precision: number;
  power: number;
  threshold: number;
  outcome: CombatOutcome;
  combinationId: CombinationId;
  rerollsUsed: number;
  rerollsAvailable: number;
}

export type CombatOutcome = 'DEFEAT' | 'VICTORY' | 'CRITICAL';

export interface ScribeItem {
  dieValue: DieValue;
  name: string;
  targetFace: DieValue;
  cost: number;
  bonus: StatTriple;
}

export interface ApothecaryItem {
  dieValue: DieValue;
  name: string;
  targetCombinations: CombinationId[];
  targetLabel: string;
  cost: number;
  bonus: StatTriple;
  struckIcons: StatKey[]; // Crossed out by Act 1 Boss power
}

export type EquipmentSymbol = 'instant' | 'combat' | 'permanent' | 'cumulative';

export type EquipmentId =
  | 'anneau_antique'
  | 'cape_sanglier'
  | 'coiffe_vautour'
  | 'gants_corbeau'
  | 'plastron_tigre'
  | 'jambieres_serpent'
  | 'bottes_sanglier'
  | 'bracelets_vautour'
  | 'ceinture_ours'
  | 'epaulieres_sanglier'
  | 'pendentif_sylvestre';

export interface EquipmentItem {
  id: EquipmentId;
  sumValue: number; // 2 to 12
  name: string;
  cost: number;
  symbol: EquipmentSymbol;
  description: string;
}

export interface DetectedCombination {
  key: string; // Unique key e.g. "paire-2" or "double_paire-2-5"
  id: CombinationId;
  label: string;
  detail: string;
  usedIndices: number[];
  unusedIndices: number[];
}

export interface CombatCalculation {
  combination: DetectedCombination;
  facesForce: number;
  comboForce: number;
  equipmentForce: number;
  rawForce: number;
  roundedForce: number;
  wasRounded: boolean;
  facesPrecision: number;
  comboPrecision: number;
  equipmentPrecision: number;
  totalPrecision: number;
  finalPower: number;
  threshold: number;
  outcome: CombatOutcome;
  unusedRerolls: number;
  unusedRerollGold: number;
  facesGold: number;
  comboGold: number;
  equipmentGold: number;
  totalGold: number;
  merchantDiceCount: 0 | 3 | 4 | 5;
  notes: string[];
}

export type GamePhase =
  | 'SETUP'
  | 'COMBAT'
  | 'CHEST_REWARD'
  | 'BOSS1_PENALTY'
  | 'MERCHANTS'
  | 'VICTORY'
  | 'DEFEAT';

export interface PendingChestState {
  effectId: ChestEffectId;
  sourceEnemyId: string;
  // For roll-based chests
  rolledDice?: DieValue[];
  // For multi-select chests (e.g. pick 2 combos)
  selectedCombos?: CombinationId[];
  // Context from the combat that triggered it
  unusedRerollsFromCombat: number;
  usedFaceValuesInCombat: DieValue[];
  // If choosing a Boss chest (pick which Sbire chest of that Act)
  choosingSbireForAct?: 1 | 2 | 3;
}

export interface Boss1PenaltyState {
  // Apothecary dieValues (1..6) that still need 1 icon struck out
  remainingDieValues: DieValue[];
}

export interface LogEntry {
  id: string;
  timestamp: number;
  phase: GamePhase;
  message: string;
  tone?: 'neutral' | 'good' | 'crit' | 'warn' | 'gold';
}

export interface SheetPresetConfig {
  id: string;
  code: string;
  label: string;
  description: string;
  startingGold: number;
  act1Rerolls: number;
  act2Rerolls: number;
  act3Rerolls: number;
  faces: Record<DieValue, StatTriple>;
  combinations: Record<CombinationId, StatTriple>;
  scribe: ScribeItem[];
  apothecary: Omit<ApothecaryItem, 'struckIcons'>[];
  equipment: EquipmentItem[];
  // Subtle variant toggles between Official Image sheet and Prompt text
  act1S2Stat: 'gold' | 'force';
  capeBonus: StatTriple;
  bottesBonus: StatTriple;
  braceletsStat: 'precision' | 'gold';
}

export interface GameState {
  presetId: string;
  sheetCode: string;
  phase: GamePhase;
  // Gold purse: earned tracks total drawn circles, spent tracks total crossed circles
  goldEarned: number;
  goldSpent: number;
  // Stats tables (0..20)
  faces: Record<DieValue, StatTriple>;
  combinations: Record<CombinationId, StatTriple>;
  // Merchants
  scribe: ScribeItem[];
  apothecary: ApothecaryItem[];
  equipment: EquipmentItem[];
  ownedEquipment: EquipmentId[];
  // Combat progression
  enemies: EnemyDefinition[];
  currentEnemyIndex: number; // 0..11
  combatRecords: Record<string, CombatRecord>;
  bonusRerollsForCurrentCombat: number; // From Act 3 Sbire 1 chest
  rerollsUsedInCurrentCombat: number;
  infiniteLoop: number; // 0 = normal, 1 = x10, 2 = x100...
  // Act 3 Boss choice
  boss3Choice: 'none' | 'ignore_equipment' | 'paid_gold';
  // Dice
  dice: DieState[];
  hasRolledInCombat: boolean;
  selectedCombinationKey: string | null;
  // Merchants phase state
  merchantRerollsLeft: number;
  selectedMerchantDieIds: number[];
  scribePurchasedThisVisit: boolean;
  // Sub-phase modals
  pendingChest: PendingChestState | null;
  pendingBoss1Penalty: Boss1PenaltyState | null;
  // Preset rules flags
  act1S2Stat: 'gold' | 'force';
  capeBonus: StatTriple;
  bottesBonus: StatTriple;
  braceletsStat: 'precision' | 'gold';
  // Journal
  logs: LogEntry[];
  // Highlight recently modified cells
  lastChangedKey: string | null;
}
