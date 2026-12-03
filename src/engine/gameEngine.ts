import {
  BOSS3_BRIBE_COST,
  COMBINATION_LABELS,
  COMBINATION_ORDER,
  MAX_STAT,
  OFFICIAL_SHEET_PRESET,
  SETUP_BONUS_LIMITS,
  UNUSED_REROLL_GOLD,
  createEnemies,
} from '../data/gameData';
import type {
  ApothecaryItem,
  ChestEffectId,
  CombatCalculation,
  CombatOutcome,
  CombinationId,
  DetectedCombination,
  DieState,
  DieValue,
  EnemyDefinition,
  EquipmentId,
  GameState,
  LogEntry,
  PendingChestState,
  SheetPresetConfig,
  StatKey,
  StatTriple,
} from './types';

export { MAX_STAT };

export function clampStat(value: number): number {
  return Math.max(0, Math.min(MAX_STAT, Math.floor(value)));
}

export function roundForce(rawForce: number): number {
  if (rawForce <= 0) return 0;
  if (rawForce >= 20) {
    return Math.floor(rawForce / 10) * 10;
  }
  return rawForce;
}

export function rollDie(rng: () => number = Math.random): DieValue {
  return (Math.floor(rng() * 6) + 1) as DieValue;
}

export function getAvailableGold(state: GameState): number {
  return Math.max(0, state.goldEarned - state.goldSpent);
}

export function getCurrentEnemy(state: GameState): EnemyDefinition {
  return state.enemies[state.currentEnemyIndex] ?? state.enemies[0];
}

export function getEnemyThreshold(
  enemy: EnemyDefinition,
  infiniteLoop: number
): number {
  return enemy.baseThreshold * Math.pow(10, infiniteLoop);
}

export function getMaxRerollsForCurrentCombat(state: GameState): number {
  const enemy = getCurrentEnemy(state);
  return Math.min(6, enemy.baseRerolls + state.bonusRerollsForCurrentCombat);
}

export function getRemainingCombatRerolls(state: GameState): number {
  return Math.max(
    0,
    getMaxRerollsForCurrentCombat(state) - state.rerollsUsedInCurrentCombat
  );
}

export function isEquipmentActive(
  state: GameState,
  id: EquipmentId,
  inCombatContext = false
): boolean {
  if (!state.ownedEquipment.includes(id)) return false;
  if (inCombatContext) {
    const enemy = getCurrentEnemy(state);
    if (enemy.id === 'act3_boss' && state.boss3Choice === 'ignore_equipment') {
      return false;
    }
  }
  return true;
}

export function getCumulativeMultiplier(
  state: GameState,
  inCombatContext = false
): number {
  return isEquipmentActive(state, 'anneau_antique', inCombatContext) ? 2 : 1;
}

export function getEffectiveApothecaryBonus(item: ApothecaryItem): StatTriple {
  const bonus: StatTriple = { ...item.bonus };
  for (const struck of item.struckIcons) {
    if (bonus[struck] > 0) {
      bonus[struck] = Math.max(0, bonus[struck] - 1);
    }
  }
  return bonus;
}

export function getAvailableApothecaryIconTypes(item: ApothecaryItem): StatKey[] {
  const eff = getEffectiveApothecaryBonus(item);
  const keys: StatKey[] = [];
  if (eff.force > 0) keys.push('force');
  if (eff.precision > 0) keys.push('precision');
  if (eff.gold > 0) keys.push('gold');
  return keys;
}

function addLog(
  logs: LogEntry[],
  phase: GameState['phase'],
  message: string,
  tone: LogEntry['tone'] = 'neutral'
): LogEntry[] {
  const entry: LogEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    phase,
    message,
    tone,
  };
  return [entry, ...logs].slice(0, 80);
}

function addStatTriple(target: StatTriple, delta: StatTriple): StatTriple {
  return {
    force: clampStat(target.force + delta.force),
    precision: clampStat(target.precision + delta.precision),
    gold: clampStat(target.gold + delta.gold),
  };
}

function cloneFaces(
  faces: Record<DieValue, StatTriple>
): Record<DieValue, StatTriple> {
  return {
    1: { ...faces[1] },
    2: { ...faces[2] },
    3: { ...faces[3] },
    4: { ...faces[4] },
    5: { ...faces[5] },
    6: { ...faces[6] },
  };
}

function cloneCombinations(
  combos: Record<CombinationId, StatTriple>
): Record<CombinationId, StatTriple> {
  const res = {} as Record<CombinationId, StatTriple>;
  for (const id of COMBINATION_ORDER) {
    res[id] = { ...combos[id] };
  }
  return res;
}

/**
 * Create a fresh game state in SETUP phase (Mercenaire: +25 Gold, 5 rolled dice ready for bonus assignment)
 */
export function createInitialGameState(
  preset: SheetPresetConfig = OFFICIAL_SHEET_PRESET,
  inheritedEquipmentId?: EquipmentId,
  rng: () => number = Math.random
): GameState {
  const initialDice: DieState[] = Array.from({ length: 5 }, (_, idx) => ({
    id: idx,
    value: rollDie(rng),
    locked: false,
  }));

  const ownedEquipment: EquipmentId[] = inheritedEquipmentId
    ? [inheritedEquipmentId]
    : [];

  const logs: LogEntry[] = [
    {
      id: 'init-1',
      timestamp: Date.now(),
      phase: 'SETUP',
      message: `Nouvelle quête (${preset.label}) — Mercenaire : +${preset.startingGold} Or dans votre Bourse.`,
      tone: 'gold',
    },
  ];

  if (inheritedEquipmentId) {
    const eq = preset.equipment.find((e) => e.id === inheritedEquipmentId);
    if (eq) {
      logs.unshift({
        id: 'init-legacy',
        timestamp: Date.now() + 1,
        phase: 'SETUP',
        message: `Héritage conservé : ${eq.name}.`,
        tone: 'good',
      });
    }
  }

  return {
    presetId: preset.id,
    sheetCode: preset.code,
    phase: 'SETUP',
    goldEarned: preset.startingGold,
    goldSpent: 0,
    faces: cloneFaces(preset.faces),
    combinations: cloneCombinations(preset.combinations),
    scribe: preset.scribe.map((s) => ({ ...s, bonus: { ...s.bonus } })),
    apothecary: preset.apothecary.map((a) => ({
      ...a,
      targetCombinations: [...a.targetCombinations],
      bonus: { ...a.bonus },
      struckIcons: [],
    })),
    equipment: preset.equipment.map((e) => ({ ...e })),
    ownedEquipment,
    enemies: createEnemies(preset),
    currentEnemyIndex: 0,
    combatRecords: {},
    bonusRerollsForCurrentCombat: 0,
    rerollsUsedInCurrentCombat: 0,
    infiniteLoop: 0,
    boss3Choice: 'none',
    dice: initialDice,
    hasRolledInCombat: false,
    selectedCombinationKey: null,
    merchantRerollsLeft: 0,
    selectedMerchantDieIds: [],
    scribePurchasedThisVisit: false,
    pendingChest: null,
    pendingBoss1Penalty: null,
    act1S2Stat: preset.act1S2Stat,
    capeBonus: { ...preset.capeBonus },
    bottesBonus: { ...preset.bottesBonus },
    braceletsStat: preset.braceletsStat,
    logs,
    lastChangedKey: null,
  };
}

/**
 * Assign +1 Force (3 dice), +1 Précision (1 die), or +1 Or (1 die) during SETUP.
 */
export function assignSetupBonus(
  state: GameState,
  dieId: number,
  stat: StatKey | undefined
): GameState {
  if (state.phase !== 'SETUP') return state;

  if (stat) {
    const currentCount = state.dice.filter(
      (d) => d.id !== dieId && d.setupBonus === stat
    ).length;
    if (currentCount >= SETUP_BONUS_LIMITS[stat]) {
      return state;
    }
  }

  const nextDice = state.dice.map((d) =>
    d.id === dieId ? { ...d, setupBonus: stat } : d
  );

  return {
    ...state,
    dice: nextDice,
  };
}

export function isSetupComplete(state: GameState): boolean {
  if (state.phase !== 'SETUP') return true;
  const counts = { force: 0, precision: 0, gold: 0 };
  for (const d of state.dice) {
    if (d.setupBonus) counts[d.setupBonus]++;
  }
  return counts.force === 3 && counts.precision === 1 && counts.gold === 1;
}

export function confirmSetup(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'SETUP' || !isSetupComplete(state)) return state;

  const nextFaces = cloneFaces(state.faces);
  const summaryParts: string[] = [];

  for (const d of state.dice) {
    if (!d.setupBonus) continue;
    nextFaces[d.value][d.setupBonus] = clampStat(
      nextFaces[d.value][d.setupBonus] + 1
    );
    const label =
      d.setupBonus === 'force'
        ? '+1 Force'
        : d.setupBonus === 'precision'
          ? '+1 Précision'
          : '+1 Or';
    summaryParts.push(`Face ${d.value} (${label})`);
  }

  const freshDice: DieState[] = Array.from({ length: 5 }, (_, idx) => ({
    id: idx,
    value: rollDie(rng),
    locked: false,
  }));

  return {
    ...state,
    phase: 'COMBAT',
    faces: nextFaces,
    dice: freshDice,
    hasRolledInCombat: true,
    selectedCombinationKey: null,
    rerollsUsedInCurrentCombat: 0,
    logs: addLog(
      state.logs,
      'COMBAT',
      `Mise en place validée : ${summaryParts.join(', ')}. Acte 1 — Combat 1 lancé !`,
      'good'
    ),
    lastChangedKey: 'faces',
  };
}

/**
 * Detect ALL valid combinations present among the 5 dice.
 * Each combination specifies exact usedIndices and unusedIndices.
 */
export function detectValidCombinations(dice: DieState[]): DetectedCombination[] {
  if (dice.length !== 5) return [];

  const byValue = new Map<DieValue, number[]>();
  dice.forEach((d, idx) => {
    const list = byValue.get(d.value) ?? [];
    list.push(idx);
    byValue.set(d.value, list);
  });

  const allIndices = [0, 1, 2, 3, 4];
  const makeUnused = (used: number[]) =>
    allIndices.filter((i) => !used.includes(i));

  const results: DetectedCombination[] = [];
  const entries = Array.from(byValue.entries()).sort((a, b) => b[0] - a[0]);

  // 1. Quintuple (5 of a kind)
  for (const [val, indices] of entries) {
    if (indices.length === 5) {
      results.push({
        key: `quintuple-${val}`,
        id: 'quintuple',
        label: COMBINATION_LABELS.quintuple,
        detail: `Cinq ${val}`,
        usedIndices: [...indices],
        unusedIndices: [],
      });
    }
  }

  // 2. Carré (4 of a kind)
  for (const [val, indices] of entries) {
    if (indices.length >= 4) {
      const used = indices.slice(0, 4);
      results.push({
        key: `carre-${val}`,
        id: 'carre',
        label: COMBINATION_LABELS.carre,
        detail: `Quatre ${val}`,
        usedIndices: used,
        unusedIndices: makeUnused(used),
      });
    }
  }

  // 3. Full (3 of A + 2 of B, A != B)
  const triples = entries.filter(([, idx]) => idx.length >= 3);
  const pairs = entries.filter(([, idx]) => idx.length >= 2);
  for (const [tVal, tIdx] of triples) {
    for (const [pVal, pIdx] of pairs) {
      if (tVal === pVal) continue;
      const used = [...tIdx.slice(0, 3), ...pIdx.slice(0, 2)].sort(
        (a, b) => a - b
      );
      results.push({
        key: `full-${tVal}-${pVal}`,
        id: 'full',
        label: COMBINATION_LABELS.full,
        detail: `Trois ${tVal} + Deux ${pVal}`,
        usedIndices: used,
        unusedIndices: [],
      });
    }
  }

  // 4. Parité (all 5 even with 2,4,6 all present OR all 5 odd with 1,3,5 all present)
  const vals = dice.map((d) => d.value);
  const allEven = vals.every((v) => v % 2 === 0);
  const hasAllEven = [2, 4, 6].every((v) => vals.includes(v as DieValue));
  const allOdd = vals.every((v) => v % 2 === 1);
  const hasAllOdd = [1, 3, 5].every((v) => vals.includes(v as DieValue));

  if ((allEven && hasAllEven) || (allOdd && hasAllOdd)) {
    results.push({
      key: allEven ? 'parite-pair' : 'parite-impair',
      id: 'parite',
      label: COMBINATION_LABELS.parite,
      detail: allEven ? 'Tous pairs (2, 4, 6)' : 'Tous impairs (1, 3, 5)',
      usedIndices: [...allIndices],
      unusedIndices: [],
    });
  }

  // 5. Brelan (3 of a kind)
  for (const [val, indices] of entries) {
    if (indices.length >= 3) {
      const used = indices.slice(0, 3);
      results.push({
        key: `brelan-${val}`,
        id: 'brelan',
        label: COMBINATION_LABELS.brelan,
        detail: `Trois ${val}`,
        usedIndices: used,
        unusedIndices: makeUnused(used),
      });
    }
  }

  // 6. Double Paire (2 pairs of different values)
  for (let i = 0; i < pairs.length; i++) {
    for (let j = i + 1; j < pairs.length; j++) {
      const [v1, idx1] = pairs[i];
      const [v2, idx2] = pairs[j];
      const used = [...idx1.slice(0, 2), ...idx2.slice(0, 2)].sort(
        (a, b) => a - b
      );
      results.push({
        key: `double_paire-${v1}-${v2}`,
        id: 'double_paire',
        label: COMBINATION_LABELS.double_paire,
        detail: `Paires de ${v1} & ${v2}`,
        usedIndices: used,
        unusedIndices: makeUnused(used),
      });
    }
  }

  // 7. Paire (2 of a kind)
  for (const [val, indices] of entries) {
    if (indices.length >= 2) {
      const used = indices.slice(0, 2);
      results.push({
        key: `paire-${val}`,
        id: 'paire',
        label: COMBINATION_LABELS.paire,
        detail: `Paire de ${val}`,
        usedIndices: used,
        unusedIndices: makeUnused(used),
      });
    }
  }

  return results;
}

/**
 * Pure calculation of combat preview for a given DetectedCombination.
 */
export function calculateCombatPreview(
  state: GameState,
  combo: DetectedCombination
): CombatCalculation {
  const enemy = getCurrentEnemy(state);
  const threshold = getEnemyThreshold(enemy, state.infiniteLoop);
  const notes: string[] = [];

  const isBoss2 = enemy.id === 'act2_boss';
  const usedDice = combo.usedIndices.map((i) => state.dice[i]);
  const unusedDice = combo.unusedIndices.map((i) => state.dice[i]);

  let facesForce = 0;
  let facesPrecision = 0;
  let facesGold = 0;

  for (const d of usedDice) {
    const faceStats = state.faces[d.value];
    if (isBoss2 && d.value % 2 === 0) {
      // Act 2 Boss skull power: even faces grant 0 Force
    } else {
      facesForce += faceStats.force;
    }
    facesPrecision += faceStats.precision;
    facesGold += faceStats.gold;
  }

  if (isBoss2 && usedDice.some((d) => d.value % 2 === 0)) {
    notes.push('Pouvoir Sirène : les Faces paires donnent 0 Force.');
  }

  const comboStats = state.combinations[combo.id];
  const comboForce = comboStats.force;
  const comboPrecision = comboStats.precision;
  const comboGold = comboStats.gold;

  // Equipment combat bonuses
  let equipmentForce = 0;
  let equipmentPrecision = 0;
  let equipmentGold = 0;

  // Plastron du Tigre: +15 Force if all used dice are odd (1, 3, 5)
  if (
    isEquipmentActive(state, 'plastron_tigre', true) &&
    usedDice.length > 0 &&
    usedDice.every((d) => d.value === 1 || d.value === 3 || d.value === 5)
  ) {
    equipmentForce += 15;
    notes.push('Plastron du Tigre : +15 Force (dés impairs).');
  }

  // Pendentif Sylvestre: +10 Précision if at least 3 Faces have > 5 Précision
  if (isEquipmentActive(state, 'pendentif_sylvestre', true)) {
    const qualifyingFaces = ([1, 2, 3, 4, 5, 6] as DieValue[]).filter(
      (f) => state.faces[f].precision > 5
    ).length;
    if (qualifyingFaces >= 3) {
      equipmentPrecision += 10;
      notes.push('Pendentif Sylvestre : +10 Précision (≥3 Faces > 5 Préc.).');
    }
  }

  // Bracelets du Vautour: +1 Précision (or +1 Or in alt preset) per die outside combo
  if (
    isEquipmentActive(state, 'bracelets_vautour', true) &&
    unusedDice.length > 0
  ) {
    if (state.braceletsStat === 'precision') {
      equipmentPrecision += unusedDice.length;
      notes.push(
        `Bracelets du Vautour : +${unusedDice.length} Précision (${unusedDice.length} dé(s) hors comb.).`
      );
    } else {
      equipmentGold += unusedDice.length;
      notes.push(
        `Bracelets du Vautour : +${unusedDice.length} Or (${unusedDice.length} dé(s) hors comb.).`
      );
    }
  }

  // Coiffe du Vautour: +4 Or per die showing 6 outside combo
  if (isEquipmentActive(state, 'coiffe_vautour', true)) {
    const unusedSixes = unusedDice.filter((d) => d.value === 6).length;
    if (unusedSixes > 0) {
      const gain = unusedSixes * 4;
      equipmentGold += gain;
      notes.push(`Coiffe du Vautour : +${gain} Or (${unusedSixes} six hors comb.).`);
    }
  }

  // Ceinture de l'Ours: +4 Or if all used dice are even (2, 4, 6)
  if (
    isEquipmentActive(state, 'ceinture_ours', true) &&
    usedDice.length > 0 &&
    usedDice.every((d) => d.value === 2 || d.value === 4 || d.value === 6)
  ) {
    equipmentGold += 4;
    notes.push("Ceinture de l'Ours : +4 Or (dés pairs).");
  }

  const rawForce = facesForce + comboForce + equipmentForce;
  const roundedForce = roundForce(rawForce);
  const wasRounded = roundedForce !== rawForce;
  const totalPrecision = facesPrecision + comboPrecision + equipmentPrecision;
  const finalPower = roundedForce * totalPrecision;

  let outcome: CombatOutcome = 'DEFEAT';
  if (finalPower >= threshold * 2) {
    outcome = 'CRITICAL';
  } else if (finalPower >= threshold) {
    outcome = 'VICTORY';
  }

  const unusedRerolls = getRemainingCombatRerolls(state);
  const unusedRerollGold =
    outcome === 'DEFEAT' ? 0 : unusedRerolls * UNUSED_REROLL_GOLD;
  const totalGold = unusedRerollGold + facesGold + comboGold + equipmentGold;

  let merchantDiceCount: 0 | 3 | 4 | 5 = 3;
  if (outcome === 'CRITICAL') {
    merchantDiceCount = 5;
  } else if (outcome === 'VICTORY') {
    merchantDiceCount = 4;
  } else if (enemy.type === 'boss') {
    merchantDiceCount = 0;
  }

  return {
    combination: combo,
    facesForce,
    comboForce,
    equipmentForce,
    rawForce,
    roundedForce,
    wasRounded,
    facesPrecision,
    comboPrecision,
    equipmentPrecision,
    totalPrecision,
    finalPower,
    threshold,
    outcome,
    unusedRerolls,
    unusedRerollGold,
    facesGold,
    comboGold,
    equipmentGold,
    totalGold,
    merchantDiceCount,
    notes,
  };
}

/**
 * Real-time preview of ALL valid combinations on the current roll,
 * sorted by finalPower descending, then totalGold descending.
 */
export function getAllCombatPreviews(state: GameState): CombatCalculation[] {
  return detectValidCombinations(state.dice)
    .map((combo) => calculateCombatPreview(state, combo))
    .sort((a, b) => b.finalPower - a.finalPower || b.totalGold - a.totalGold);
}

export function toggleDieLock(state: GameState, dieId: number): GameState {
  if (state.phase !== 'COMBAT') return state;
  return {
    ...state,
    dice: state.dice.map((d) =>
      d.id === dieId ? { ...d, locked: !d.locked } : d
    ),
  };
}

/**
 * Jambières du Serpent: toggle a die showing 5 to 6 (or back to 5).
 */
export function toggleSerpentBoost(state: GameState, dieId: number): GameState {
  const inCombat = state.phase === 'COMBAT';
  if (state.phase !== 'COMBAT' && state.phase !== 'MERCHANTS') return state;
  if (!isEquipmentActive(state, 'jambieres_serpent', inCombat)) return state;

  const nextDice = state.dice.map((d) => {
    if (d.id !== dieId || d.spent) return d;
    if (d.value === 5 && !d.boostedFrom5) {
      return { ...d, value: 6 as DieValue, boostedFrom5: true };
    }
    if (d.value === 6 && d.boostedFrom5) {
      return { ...d, value: 5 as DieValue, boostedFrom5: false };
    }
    return d;
  });

  return {
    ...state,
    dice: nextDice,
    selectedCombinationKey: null,
  };
}

export function useCombatReroll(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'COMBAT') return state;
  if (getRemainingCombatRerolls(state) <= 0) return state;

  const unlockedCount = state.dice.filter((d) => !d.locked).length;
  if (unlockedCount === 0) return state;

  const nextDice = state.dice.map((d) =>
    d.locked
      ? d
      : {
          ...d,
          value: rollDie(rng),
          boostedFrom5: false,
        }
  );

  return {
    ...state,
    dice: nextDice,
    rerollsUsedInCurrentCombat: state.rerollsUsedInCurrentCombat + 1,
    selectedCombinationKey: null,
    logs: addLog(
      state.logs,
      'COMBAT',
      `Relance utilisée (${unlockedCount} dé${unlockedCount > 1 ? 's' : ''} relancé${unlockedCount > 1 ? 's' : ''}).`
    ),
  };
}

export function chooseBoss3Option(
  state: GameState,
  choice: 'ignore_equipment' | 'paid_gold'
): GameState {
  const enemy = getCurrentEnemy(state);
  if (state.phase !== 'COMBAT' || enemy.id !== 'act3_boss') return state;
  if (state.boss3Choice !== 'none') return state;

  if (choice === 'paid_gold') {
    if (getAvailableGold(state) < BOSS3_BRIBE_COST) return state;
    return {
      ...state,
      goldSpent: state.goldSpent + BOSS3_BRIBE_COST,
      boss3Choice: 'paid_gold',
      logs: addLog(
        state.logs,
        'COMBAT',
        `Pouvoir du Dragon Cupide : ${BOSS3_BRIBE_COST} Or payés pour conserver tous vos équipements.`,
        'gold'
      ),
    };
  }

  return {
    ...state,
    boss3Choice: 'ignore_equipment',
    // Undo any serpent boosts already applied on dice
    dice: state.dice.map((d) =>
      d.boostedFrom5 ? { ...d, value: 5 as DieValue, boostedFrom5: false } : d
    ),
    selectedCombinationKey: null,
    logs: addLog(
      state.logs,
      'COMBAT',
      'Pouvoir du Dragon Cupide : tous vos équipements sont ignorés pendant ce combat.',
      'warn'
    ),
  };
}

export function selectCombination(state: GameState, key: string): GameState {
  if (state.phase !== 'COMBAT') return state;
  return {
    ...state,
    selectedCombinationKey: key,
  };
}

function transitionToMerchantsOrEnd(
  state: GameState,
  merchantDiceCount: 0 | 3 | 4 | 5,
  unusedRerolls: number,
  rng: () => number
): GameState {
  const enemy = getCurrentEnemy(state);

  // If Act 3 Boss defeated -> VICTORY!
  if (enemy.id === 'act3_boss') {
    return {
      ...state,
      phase: 'VICTORY',
      pendingChest: null,
      pendingBoss1Penalty: null,
      logs: addLog(
        state.logs,
        'VICTORY',
        `VICTOIRE ! Vous avez terrassé le Dragon Cupide${state.infiniteLoop > 0 ? ` (Mode Infini ×${Math.pow(10, state.infiniteLoop)})` : ''} !`,
        'crit'
      ),
    };
  }

  const merchantDice: DieState[] = Array.from(
    { length: merchantDiceCount },
    (_, idx) => ({
      id: idx,
      value: rollDie(rng),
      locked: false,
      spent: false,
    })
  );

  return {
    ...state,
    phase: 'MERCHANTS',
    pendingChest: null,
    pendingBoss1Penalty: null,
    dice: merchantDice,
    merchantRerollsLeft: unusedRerolls,
    selectedMerchantDieIds: [],
    scribePurchasedThisVisit: false,
    logs: addLog(
      state.logs,
      'MERCHANTS',
      `Visite aux Marchands : ${merchantDiceCount} dés lancés (${unusedRerolls} relance${unusedRerolls > 1 ? 's' : ''} restante${unusedRerolls > 1 ? 's' : ''}).`
    ),
  };
}

/**
 * Resolve the current combat using the selected combination (or null if NO valid combination exists on the 5 dice).
 */
export function resolveCombat(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'COMBAT') return state;
  const enemy = getCurrentEnemy(state);

  // Require Boss 3 choice if player owns equipment and hasn't chosen yet
  if (
    enemy.id === 'act3_boss' &&
    state.ownedEquipment.length > 0 &&
    state.boss3Choice === 'none'
  ) {
    return state;
  }

  const validCombos = detectValidCombinations(state.dice);
  const chosenCombo =
    validCombos.find((c) => c.key === state.selectedCombinationKey) ?? null;

  // Handle rare edge case: 0 valid combinations possible (e.g. 1-2-3-4-5)
  if (!chosenCombo) {
    if (validCombos.length > 0) return state; // Must pick a valid combination!

    const threshold = getEnemyThreshold(enemy, state.infiniteLoop);
    const record = {
      enemyId: enemy.id,
      force: 0,
      roundedForce: 0,
      precision: 0,
      power: 0,
      threshold,
      outcome: 'DEFEAT' as CombatOutcome,
      combinationId: 'paire' as CombinationId,
      rerollsUsed: state.rerollsUsedInCurrentCombat,
      rerollsAvailable: getMaxRerollsForCurrentCombat(state),
    };

    const nextRecords = { ...state.combatRecords, [enemy.id]: record };
    if (enemy.type === 'boss') {
      return {
        ...state,
        phase: 'DEFEAT',
        combatRecords: nextRecords,
        logs: addLog(
          state.logs,
          'DEFEAT',
          `Aucune combinaison valide contre ${enemy.name} — Défaite !`,
          'warn'
        ),
      };
    }

    return transitionToMerchantsOrEnd(
      {
        ...state,
        combatRecords: nextRecords,
        logs: addLog(
          state.logs,
          'COMBAT',
          `Aucune combinaison valide contre ${enemy.name} (0 Puissance). Défaite contre un Sbire : 3 dés pour les Marchands.`,
          'warn'
        ),
      },
      3,
      getRemainingCombatRerolls(state),
      rng
    );
  }

  const calc = calculateCombatPreview(state, chosenCombo);
  const nextCombinations = cloneCombinations(state.combinations);
  let nextLogs = state.logs;

  const record = {
    enemyId: enemy.id,
    force: calc.rawForce,
    roundedForce: calc.roundedForce,
    precision: calc.totalPrecision,
    power: calc.finalPower,
    threshold: calc.threshold,
    outcome: calc.outcome,
    combinationId: chosenCombo.id,
    rerollsUsed: state.rerollsUsedInCurrentCombat,
    rerollsAvailable: getMaxRerollsForCurrentCombat(state),
  };

  const nextRecords = { ...state.combatRecords, [enemy.id]: record };

  const outcomeLabel =
    calc.outcome === 'CRITICAL'
      ? 'VICTOIRE CRITIQUE'
      : calc.outcome === 'VICTORY'
        ? 'VICTOIRE'
        : 'DÉFAITE';

  nextLogs = addLog(
    nextLogs,
    'COMBAT',
    `${enemy.name} (${calc.threshold}+) : ${chosenCombo.label} → ${calc.roundedForce} × ${calc.totalPrecision} = ${calc.finalPower} (${outcomeLabel}) | +${calc.totalGold} Or.`,
    calc.outcome === 'CRITICAL'
      ? 'crit'
      : calc.outcome === 'VICTORY'
        ? 'good'
        : 'warn'
  );

  // Cumulative post-combat equipment effects (even if defeat against Sbire; doubled by Anneau Antique)
  const mult = getCumulativeMultiplier(state, true);
  let changedKey: string | null = null;

  if (isEquipmentActive(state, 'cape_sanglier', true)) {
    const delta: StatTriple = {
      force: state.capeBonus.force * mult,
      precision: state.capeBonus.precision * mult,
      gold: state.capeBonus.gold * mult,
    };
    nextCombinations[chosenCombo.id] = addStatTriple(
      nextCombinations[chosenCombo.id],
      delta
    );
    changedKey = `combo-${chosenCombo.id}`;
    nextLogs = addLog(
      nextLogs,
      'COMBAT',
      `Cape du Sanglier${mult === 2 ? ' (×2 Anneau)' : ''} : ${chosenCombo.label} gagne +${delta.force} Force${delta.precision ? `, +${delta.precision} Préc.` : ''}${delta.gold ? `, +${delta.gold} Or` : ''}.`,
      'good'
    );
  }

  if (
    chosenCombo.id === 'full' &&
    isEquipmentActive(state, 'bottes_sanglier', true)
  ) {
    const delta: StatTriple = {
      force: state.bottesBonus.force * mult,
      precision: state.bottesBonus.precision * mult,
      gold: state.bottesBonus.gold * mult,
    };
    nextCombinations.full = addStatTriple(nextCombinations.full, delta);
    changedKey = 'combo-full';
    nextLogs = addLog(
      nextLogs,
      'COMBAT',
      `Bottes du Sanglier${mult === 2 ? ' (×2 Anneau)' : ''} : Full gagne ${delta.precision ? `+${delta.precision} Précision` : `+${delta.gold} Or`}.`,
      'good'
    );
  }

  if (
    chosenCombo.id === 'paire' &&
    isEquipmentActive(state, 'epaulieres_sanglier', true)
  ) {
    const gain = 1 * mult;
    nextCombinations.paire = addStatTriple(nextCombinations.paire, {
      force: 0,
      precision: gain,
      gold: 0,
    });
    changedKey = 'combo-paire';
    nextLogs = addLog(
      nextLogs,
      'COMBAT',
      `Épaulières du Sanglier${mult === 2 ? ' (×2 Anneau)' : ''} : Paire gagne +${gain} Précision.`,
      'good'
    );
  }

  const baseNextState: GameState = {
    ...state,
    goldEarned: state.goldEarned + calc.totalGold,
    combinations: nextCombinations,
    combatRecords: nextRecords,
    bonusRerollsForCurrentCombat: 0,
    logs: nextLogs,
    lastChangedKey: changedKey,
  };

  // Defeat against a Boss -> immediate DEFEAT
  if (calc.outcome === 'DEFEAT' && enemy.type === 'boss') {
    return {
      ...baseNextState,
      phase: 'DEFEAT',
      logs: addLog(
        baseNextState.logs,
        'DEFEAT',
        `Défaite face au ${enemy.name} ! Fin de partie.`,
        'warn'
      ),
    };
  }

  // Boss 1 non-critical victory -> strike 1 icon on each Apothecary item
  if (enemy.id === 'act1_boss' && calc.outcome === 'VICTORY') {
    const remaining: DieValue[] = [];
    const updatedApothecary = baseNextState.apothecary.map((item) => {
      const types = getAvailableApothecaryIconTypes(item);
      if (types.length === 1) {
        return { ...item, struckIcons: [...item.struckIcons, types[0]] };
      }
      if (types.length > 1) {
        remaining.push(item.dieValue);
      }
      return item;
    });

    if (remaining.length > 0) {
      return {
        ...baseNextState,
        apothecary: updatedApothecary,
        phase: 'BOSS1_PENALTY',
        pendingBoss1Penalty: { remainingDieValues: remaining },
        merchantRerollsLeft: calc.unusedRerolls,
        logs: addLog(
          baseNextState.logs,
          'BOSS1_PENALTY',
          "Pouvoir du Boss Acte 1 : sans Victoire critique, rayez 1 icône sur chaque article de l'Apothicaire.",
          'warn'
        ),
      };
    }

    return transitionToMerchantsOrEnd(
      { ...baseNextState, apothecary: updatedApothecary },
      4,
      calc.unusedRerolls,
      rng
    );
  }

  // Critical victory -> open Chest!
  if (calc.outcome === 'CRITICAL') {
    const usedFaceValues = Array.from(
      new Set(chosenCombo.usedIndices.map((i) => state.dice[i].value))
    );

    const chest: PendingChestState = {
      effectId: enemy.chestEffectId,
      sourceEnemyId: enemy.id,
      unusedRerollsFromCombat: calc.unusedRerolls,
      usedFaceValuesInCombat: usedFaceValues,
    };

    if (enemy.chestEffectId === 'act1_boss_choose_sbire') {
      chest.choosingSbireForAct = 1;
    } else if (enemy.chestEffectId === 'act2_boss_choose_sbire') {
      chest.choosingSbireForAct = 2;
    } else if (enemy.chestEffectId === 'act3_boss_choose_sbire') {
      chest.choosingSbireForAct = 3;
    } else if (enemy.chestEffectId === 'act1_s3_roll_combo_force') {
      chest.rolledDice = [rollDie(rng)];
    } else if (enemy.chestEffectId === 'act2_s1_roll2_gold') {
      chest.rolledDice = [rollDie(rng), rollDie(rng)];
    } else if (enemy.chestEffectId === 'act1_s2_two_combos_zero_stat') {
      chest.selectedCombos = [];
    }

    return {
      ...baseNextState,
      phase: 'CHEST_REWARD',
      pendingChest: chest,
      merchantRerollsLeft: calc.unusedRerolls,
    };
  }

  // Regular Victory or Sbire Defeat -> Merchants
  return transitionToMerchantsOrEnd(
    baseNextState,
    calc.merchantDiceCount,
    calc.unusedRerolls,
    rng
  );
}

/**
 * Strike out 1 icon on an Apothecary item (Act 1 Boss non-crit power).
 */
export function resolveBoss1Strike(
  state: GameState,
  dieValue: DieValue,
  stat: StatKey,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'BOSS1_PENALTY' || !state.pendingBoss1Penalty) {
    return state;
  }
  if (!state.pendingBoss1Penalty.remainingDieValues.includes(dieValue)) {
    return state;
  }

  const targetItem = state.apothecary.find((item) => item.dieValue === dieValue);
  if (!targetItem) return state;
  if (getEffectiveApothecaryBonus(targetItem)[stat] <= 0) {
    return state;
  }

  const nextApothecary = state.apothecary.map((item) => {
    if (item.dieValue !== dieValue) return item;
    return { ...item, struckIcons: [...item.struckIcons, stat] };
  });

  const nextRemaining = state.pendingBoss1Penalty.remainingDieValues.filter(
    (v) => v !== dieValue
  );

  const nextState: GameState = {
    ...state,
    apothecary: nextApothecary,
    pendingBoss1Penalty:
      nextRemaining.length > 0 ? { remainingDieValues: nextRemaining } : null,
  };

  if (nextRemaining.length === 0) {
    return transitionToMerchantsOrEnd(
      {
        ...nextState,
        logs: addLog(
          nextState.logs,
          'BOSS1_PENALTY',
          "Malus du Boss Acte 1 appliqué sur tous les articles de l'Apothicaire.",
          'warn'
        ),
      },
      4,
      state.merchantRerollsLeft,
      rng
    );
  }

  return nextState;
}

export interface ChestActionPayload {
  chosenSbireEffect?: ChestEffectId;
  face?: DieValue;
  combo?: CombinationId;
  combos?: CombinationId[];
}

/**
 * Resolve the pending Chest reward after a Critical Victory.
 */
export function resolveChestAction(
  state: GameState,
  payload: ChestActionPayload,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'CHEST_REWARD' || !state.pendingChest) return state;
  const chest = state.pendingChest;

  // Step 1 for Boss chests: player picks which Sbire chest of that Act to open
  if (chest.choosingSbireForAct && payload.chosenSbireEffect) {
    const nextChest: PendingChestState = {
      ...chest,
      effectId: payload.chosenSbireEffect,
      choosingSbireForAct: undefined,
    };
    if (payload.chosenSbireEffect === 'act1_s3_roll_combo_force') {
      nextChest.rolledDice = [rollDie(rng)];
    } else if (payload.chosenSbireEffect === 'act2_s1_roll2_gold') {
      nextChest.rolledDice = [rollDie(rng), rollDie(rng)];
    } else if (payload.chosenSbireEffect === 'act1_s2_two_combos_zero_stat') {
      nextChest.selectedCombos = [];
    }
    return {
      ...state,
      pendingChest: nextChest,
    };
  }

  let nextState = { ...state };
  const nextFaces = cloneFaces(state.faces);
  const nextCombos = cloneCombinations(state.combinations);

  switch (chest.effectId) {
    case 'act1_s1_face_gold': {
      if (!payload.face) return state;
      nextFaces[payload.face].gold = clampStat(nextFaces[payload.face].gold + 1);
      nextState = {
        ...nextState,
        faces: nextFaces,
        lastChangedKey: `face-${payload.face}`,
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          `Coffre : +1 Or ajouté à la Face ${payload.face}.`,
          'crit'
        ),
      };
      break;
    }

    case 'act1_s2_two_combos_zero_stat': {
      const statKey = state.act1S2Stat;
      const eligible = COMBINATION_ORDER.filter(
        (id) => state.combinations[id][statKey] === 0
      );
      const chosen = payload.combos ?? [];
      const requiredCount = Math.min(2, eligible.length);
      if (chosen.length !== requiredCount) return state;
      for (const id of chosen) {
        nextCombos[id][statKey] = clampStat(nextCombos[id][statKey] + 2);
      }
      nextState = {
        ...nextState,
        combinations: nextCombos,
        lastChangedKey: 'combos',
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          chosen.length > 0
            ? `Coffre : +2 ${statKey === 'gold' ? 'Or' : 'Force'} ajoutés à ${chosen.map((c) => COMBINATION_LABELS[c]).join(' et ')}.`
            : 'Coffre : aucune Combinaison éligible à 0.',
          'crit'
        ),
      };
      break;
    }

    case 'act1_s3_roll_combo_force': {
      if (!payload.combo) return state;
      const rolled = chest.rolledDice?.[0] ?? rollDie(rng);
      nextCombos[payload.combo].force = clampStat(
        nextCombos[payload.combo].force + rolled
      );
      nextState = {
        ...nextState,
        combinations: nextCombos,
        lastChangedKey: `combo-${payload.combo}`,
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          `Coffre : dé lancé = ${rolled} → +${rolled} Force à ${COMBINATION_LABELS[payload.combo]}.`,
          'crit'
        ),
      };
      break;
    }

    case 'act2_s1_roll2_gold': {
      const dice = chest.rolledDice ?? [rollDie(rng), rollDie(rng)];
      const sum = dice.reduce((a, b) => a + b, 0);
      nextState = {
        ...nextState,
        goldEarned: nextState.goldEarned + sum,
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          `Coffre : 2 dés lancés (${dice.join(' + ')}) → +${sum} Or !`,
          'gold'
        ),
      };
      break;
    }

    case 'act2_s2_even_faces_force3': {
      for (const f of [2, 4, 6] as DieValue[]) {
        nextFaces[f].force = clampStat(nextFaces[f].force + 3);
      }
      nextState = {
        ...nextState,
        faces: nextFaces,
        lastChangedKey: 'faces',
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          'Coffre : +3 Force ajoutés aux Faces 2, 4 et 6.',
          'crit'
        ),
      };
      break;
    }

    case 'act2_s3_even_faces_gold1': {
      for (const f of [2, 4, 6] as DieValue[]) {
        nextFaces[f].gold = clampStat(nextFaces[f].gold + 1);
      }
      nextState = {
        ...nextState,
        faces: nextFaces,
        lastChangedKey: 'faces',
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          'Coffre : +1 Or ajouté aux Faces 2, 4 et 6.',
          'crit'
        ),
      };
      break;
    }

    case 'act3_s1_next_combat_rerolls3': {
      nextState = {
        ...nextState,
        bonusRerollsForCurrentCombat: 3,
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          'Coffre : +3 Relances débloquées pour votre prochain combat !',
          'crit'
        ),
      };
      break;
    }

    case 'act3_s2_unused_reroll_gold5': {
      const gain = chest.unusedRerollsFromCombat * 5;
      nextState = {
        ...nextState,
        goldEarned: nextState.goldEarned + gain,
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          `Coffre : ${chest.unusedRerollsFromCombat} relance(s) inutilisée(s) × 5 = +${gain} Or !`,
          'gold'
        ),
      };
      break;
    }

    case 'act3_s3_absent_faces_precision1': {
      const absent = ([1, 2, 3, 4, 5, 6] as DieValue[]).filter(
        (v) => !chest.usedFaceValuesInCombat.includes(v)
      );
      for (const f of absent) {
        nextFaces[f].precision = clampStat(nextFaces[f].precision + 1);
      }
      nextState = {
        ...nextState,
        faces: nextFaces,
        lastChangedKey: 'faces',
        logs: addLog(
          nextState.logs,
          'CHEST_REWARD',
          absent.length > 0
            ? `Coffre : +1 Précision aux Faces absentes (${absent.join(', ')}).`
            : 'Coffre : aucune Face absente.',
          'crit'
        ),
      };
      break;
    }

    default:
      return state;
  }

  // Always 5 merchant dice after Critical Victory (unless Act 3 Boss -> Victory)
  return transitionToMerchantsOrEnd(
    nextState,
    5,
    chest.unusedRerollsFromCombat,
    rng
  );
}

/**
 * Merchants Phase Actions
 */
export function toggleMerchantDieSelection(
  state: GameState,
  dieId: number
): GameState {
  if (state.phase !== 'MERCHANTS') return state;
  const die = state.dice.find((d) => d.id === dieId);
  if (!die || die.spent) return state;

  const isSelected = state.selectedMerchantDieIds.includes(dieId);
  if (isSelected) {
    return {
      ...state,
      selectedMerchantDieIds: state.selectedMerchantDieIds.filter(
        (id) => id !== dieId
      ),
    };
  }

  return {
    ...state,
    selectedMerchantDieIds: [...state.selectedMerchantDieIds, dieId],
  };
}

export function useMerchantReroll(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'MERCHANTS') return state;
  if (state.merchantRerollsLeft <= 0) return state;

  const targetIds = state.selectedMerchantDieIds.filter((id) => {
    const d = state.dice.find((die) => die.id === id);
    return d && !d.spent;
  });

  if (targetIds.length === 0) return state;

  const nextDice = state.dice.map((d) =>
    targetIds.includes(d.id)
      ? { ...d, value: rollDie(rng), boostedFrom5: false }
      : d
  );

  return {
    ...state,
    dice: nextDice,
    merchantRerollsLeft: state.merchantRerollsLeft - 1,
    selectedMerchantDieIds: [],
    logs: addLog(
      state.logs,
      'MERCHANTS',
      `Relance chez les Marchands (${targetIds.length} dé${targetIds.length > 1 ? 's' : ''} relancé${targetIds.length > 1 ? 's' : ''}).`
    ),
  };
}

function findMatchingDieForSingleMerchant(
  state: GameState,
  requiredValue: DieValue
): DieState | undefined {
  // Prefer a currently selected die matching the value, otherwise any unspent die matching
  const selectedMatch = state.dice.find(
    (d) =>
      !d.spent &&
      d.value === requiredValue &&
      state.selectedMerchantDieIds.includes(d.id)
  );
  if (selectedMatch) return selectedMatch;
  return state.dice.find((d) => !d.spent && d.value === requiredValue);
}

export function buyScribeItem(
  state: GameState,
  dieValue: DieValue
): GameState {
  if (state.phase !== 'MERCHANTS') return state;
  const item = state.scribe.find((s) => s.dieValue === dieValue);
  if (!item) return state;
  if (getAvailableGold(state) < item.cost) return state;

  const die = findMatchingDieForSingleMerchant(state, dieValue);
  if (!die) return state;

  const nextFaces = cloneFaces(state.faces);
  const delta: StatTriple = { ...item.bonus };
  let extraNote = '';

  // Gants du Corbeau: first Scribe purchase this visit gets +1 Or (×2 with Anneau Antique if cumulative)
  if (
    !state.scribePurchasedThisVisit &&
    isEquipmentActive(state, 'gants_corbeau', false)
  ) {
    const gantsDef = state.equipment.find((e) => e.id === 'gants_corbeau');
    const mult =
      gantsDef?.symbol === 'cumulative'
        ? getCumulativeMultiplier(state, false)
        : 1;
    delta.gold += 1 * mult;
    extraNote = ` (+${1 * mult} Or Gants du Corbeau)`;
  }

  nextFaces[item.targetFace] = addStatTriple(nextFaces[item.targetFace], delta);

  return {
    ...state,
    goldSpent: state.goldSpent + item.cost,
    faces: nextFaces,
    dice: state.dice.map((d) =>
      d.id === die.id ? { ...d, spent: true } : d
    ),
    selectedMerchantDieIds: state.selectedMerchantDieIds.filter(
      (id) => id !== die.id
    ),
    scribePurchasedThisVisit: true,
    lastChangedKey: `face-${item.targetFace}`,
    logs: addLog(
      state.logs,
      'MERCHANTS',
      `Scribe — ${item.name} (-${item.cost} Or) : Face ${item.targetFace} améliorée${extraNote}.`,
      'good'
    ),
  };
}

export function buyApothecaryItem(
  state: GameState,
  dieValue: DieValue
): GameState {
  if (state.phase !== 'MERCHANTS') return state;
  const item = state.apothecary.find((a) => a.dieValue === dieValue);
  if (!item) return state;
  if (getAvailableGold(state) < item.cost) return state;

  const die = findMatchingDieForSingleMerchant(state, dieValue);
  if (!die) return state;

  const effBonus = getEffectiveApothecaryBonus(item);
  const nextCombos = cloneCombinations(state.combinations);
  for (const comboId of item.targetCombinations) {
    nextCombos[comboId] = addStatTriple(nextCombos[comboId], effBonus);
  }

  return {
    ...state,
    goldSpent: state.goldSpent + item.cost,
    combinations: nextCombos,
    dice: state.dice.map((d) =>
      d.id === die.id ? { ...d, spent: true } : d
    ),
    selectedMerchantDieIds: state.selectedMerchantDieIds.filter(
      (id) => id !== die.id
    ),
    lastChangedKey: `combo-${item.targetCombinations[0]}`,
    logs: addLog(
      state.logs,
      'MERCHANTS',
      `Apothicaire — ${item.name} (-${item.cost} Or) : ${item.targetLabel} améliorée.`,
      'good'
    ),
  };
}

export function findPairForEquipmentSum(
  state: GameState,
  targetSum: number
): [DieState, DieState] | null {
  const unspent = state.dice.filter((d) => !d.spent);

  // If exactly 2 dice are selected and match the sum, use them!
  if (state.selectedMerchantDieIds.length === 2) {
    const pair = state.selectedMerchantDieIds
      .map((id) => unspent.find((d) => d.id === id))
      .filter((d): d is DieState => Boolean(d));
    if (pair.length === 2 && pair[0].value + pair[1].value === targetSum) {
      return [pair[0], pair[1]];
    }
  }

  // Otherwise check if any pair among unspent dice sums to targetSum
  for (let i = 0; i < unspent.length; i++) {
    for (let j = i + 1; j < unspent.length; j++) {
      if (unspent[i].value + unspent[j].value === targetSum) {
        return [unspent[i], unspent[j]];
      }
    }
  }
  return null;
}

export function buyEquipmentItem(
  state: GameState,
  equipmentId: EquipmentId
): GameState {
  if (state.phase !== 'MERCHANTS') return state;
  if (state.ownedEquipment.includes(equipmentId)) return state;
  const item = state.equipment.find((e) => e.id === equipmentId);
  if (!item) return state;
  if (getAvailableGold(state) < item.cost) return state;

  const pair = findPairForEquipmentSum(state, item.sumValue);
  if (!pair) return state;

  const usedIds = new Set([pair[0].id, pair[1].id]);

  return {
    ...state,
    goldSpent: state.goldSpent + item.cost,
    ownedEquipment: [...state.ownedEquipment, equipmentId],
    dice: state.dice.map((d) =>
      usedIds.has(d.id) ? { ...d, spent: true } : d
    ),
    selectedMerchantDieIds: state.selectedMerchantDieIds.filter(
      (id) => !usedIds.has(id)
    ),
    lastChangedKey: `equip-${equipmentId}`,
    logs: addLog(
      state.logs,
      'MERCHANTS',
      `Marie-Agnès — ${item.name} (-${item.cost} Or, dés ${pair[0].value}+${pair[1].value}) acheté !`,
      'crit'
    ),
  };
}

export function finishMerchantsPhase(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'MERCHANTS') return state;

  const nextIndex = state.currentEnemyIndex + 1;
  if (nextIndex >= state.enemies.length) {
    return {
      ...state,
      phase: 'VICTORY',
    };
  }

  const nextEnemy = state.enemies[nextIndex];
  const freshDice: DieState[] = Array.from({ length: 5 }, (_, idx) => ({
    id: idx,
    value: rollDie(rng),
    locked: false,
  }));

  return {
    ...state,
    phase: 'COMBAT',
    currentEnemyIndex: nextIndex,
    rerollsUsedInCurrentCombat: 0,
    boss3Choice: 'none',
    dice: freshDice,
    hasRolledInCombat: true,
    selectedCombinationKey: null,
    selectedMerchantDieIds: [],
    merchantRerollsLeft: 0,
    logs: addLog(
      state.logs,
      'COMBAT',
      `Acte ${nextEnemy.act} — ${nextEnemy.name} (${getEnemyThreshold(nextEnemy, state.infiniteLoop)}+) !`
    ),
  };
}

/**
 * Mode Infini: after defeating Act 3 Boss, clear combat records, skip Act 1,
 * multiply all thresholds by 10, and resume from Act 2 Sbire 1 (index 4).
 */
export function enterInfiniteMode(
  state: GameState,
  rng: () => number = Math.random
): GameState {
  if (state.phase !== 'VICTORY') return state;

  const nextLoop = state.infiniteLoop + 1;
  const freshDice: DieState[] = Array.from({ length: 5 }, (_, idx) => ({
    id: idx,
    value: rollDie(rng),
    locked: false,
  }));

  return {
    ...state,
    phase: 'COMBAT',
    infiniteLoop: nextLoop,
    currentEnemyIndex: 4, // Act 2 Sbire 1
    combatRecords: {},
    rerollsUsedInCurrentCombat: 0,
    bonusRerollsForCurrentCombat: 0,
    boss3Choice: 'none',
    dice: freshDice,
    hasRolledInCombat: true,
    selectedCombinationKey: null,
    merchantRerollsLeft: 0,
    selectedMerchantDieIds: [],
    scribePurchasedThisVisit: false,
    logs: addLog(
      state.logs,
      'COMBAT',
      `MODE INFINI (×${Math.pow(10, nextLoop)}) activé ! Reprise à l'Acte 2 (2000+).`,
      'crit'
    ),
  };
}
