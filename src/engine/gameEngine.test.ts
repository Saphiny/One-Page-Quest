import { describe, expect, it } from 'vitest';
import {
  assignSetupBonus,
  buyEquipmentItem,
  buyScribeItem,
  calculateCombatPreview,
  chooseBoss3Option,
  clampStat,
  confirmSetup,
  createInitialGameState,
  detectValidCombinations,
  enterInfiniteMode,
  getAvailableGold,
  resolveCombat,
  roundForce,
  selectCombination,
  toggleSerpentBoost,
} from './gameEngine';
import { OFFICIAL_SHEET_PRESET } from './sheetData';
import type { DieState, DieValue } from './types';

function makeDice(values: DieValue[]): DieState[] {
  return values.map((value, id) => ({ id, value, locked: false }));
}

describe('One Page Quest — Game Engine', () => {
  it('enforces the critical Force rounding rule at 20+', () => {
    expect(roundForce(0)).toBe(0);
    expect(roundForce(19)).toBe(19);
    expect(roundForce(20)).toBe(20);
    expect(roundForce(26)).toBe(20);
    expect(roundForce(39)).toBe(30);
    expect(roundForce(40)).toBe(40);
    expect(roundForce(49)).toBe(40);
  });

  it('caps stats at 20', () => {
    expect(clampStat(25)).toBe(20);
    expect(clampStat(-3)).toBe(0);
    expect(clampStat(12)).toBe(12);
  });

  it('matches the official rulebook example: 2/2/2/3/6 Brelan = 6 x 9 = 54 (Critical vs 25+)', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET);
    // Skip setup directly into combat with official base values
    state = {
      ...state,
      phase: 'COMBAT',
      dice: makeDice([2, 2, 2, 3, 6]),
      rerollsUsedInCurrentCombat: 3,
    };

    const combos = detectValidCombinations(state.dice);
    const brelan = combos.find((c) => c.id === 'brelan');
    expect(brelan).toBeDefined();
    expect(brelan?.usedIndices).toEqual([0, 1, 2]);
    expect(brelan?.unusedIndices).toEqual([3, 4]);

    const calc = calculateCombatPreview(state, brelan!);
    expect(calc.rawForce).toBe(6);
    expect(calc.roundedForce).toBe(6);
    expect(calc.totalPrecision).toBe(9);
    expect(calc.finalPower).toBe(54);
    expect(calc.outcome).toBe('CRITICAL');
    expect(calc.merchantDiceCount).toBe(5);
  });

  it('detects Parité only when all 5 dice are same parity AND all 3 values are present', () => {
    const validEven = detectValidCombinations(makeDice([2, 4, 6, 2, 4]));
    expect(validEven.some((c) => c.id === 'parite')).toBe(true);

    const missingSix = detectValidCombinations(makeDice([2, 2, 4, 4, 4]));
    expect(missingSix.some((c) => c.id === 'parite')).toBe(false);

    const validOdd = detectValidCombinations(makeDice([1, 3, 5, 3, 5]));
    expect(validOdd.some((c) => c.id === 'parite')).toBe(true);

    const straight = detectValidCombinations(makeDice([1, 2, 3, 4, 5]));
    expect(straight).toHaveLength(0);
  });

  it('completes Mercenaire setup with 25 starting gold and 5 assigned dice', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET, undefined, () => 0); // all 1s
    expect(getAvailableGold(state)).toBe(25);
    state = assignSetupBonus(state, 0, 'force');
    state = assignSetupBonus(state, 1, 'force');
    state = assignSetupBonus(state, 2, 'force');
    state = assignSetupBonus(state, 3, 'precision');
    state = assignSetupBonus(state, 4, 'gold');
    state = confirmSetup(state, () => 0);
    expect(state.phase).toBe('COMBAT');
    expect(state.faces[1]).toEqual({ force: 4, precision: 2, gold: 3 });
  });

  it('applies Act 2 Boss skull power (even faces grant 0 Force)', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET);
    state = {
      ...state,
      phase: 'COMBAT',
      currentEnemyIndex: 7, // act2_boss
      dice: makeDice([6, 6, 6, 1, 3]),
    };
    const combos = detectValidCombinations(state.dice);
    const brelan6 = combos.find((c) => c.key === 'brelan-6')!;
    const calc = calculateCombatPreview(state, brelan6);
    expect(calc.facesForce).toBe(0);
    expect(calc.finalPower).toBe(0);
  });

  it('applies Anneau Antique doubling to Cape du Sanglier and Gants du Corbeau', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET);
    state = {
      ...state,
      phase: 'COMBAT',
      ownedEquipment: ['anneau_antique', 'cape_sanglier', 'gants_corbeau'],
      dice: makeDice([2, 2, 2, 3, 6]),
    };
    state = selectCombination(state, 'brelan-2');
    state = resolveCombat(state, () => 0);
    // Cape du Sanglier base (+2 Force, +1 Or) doubled by Anneau Antique -> +4 Force, +2 Or
    expect(state.combinations.brelan.force).toBe(4);
    expect(state.combinations.brelan.gold).toBe(2);

    // Merchant phase with Gants du Corbeau (cumulative +1 Or doubled -> +2 Or on 1st Scribe)
    state = {
      ...state,
      phase: 'MERCHANTS',
      goldEarned: 100,
      dice: makeDice([1, 2, 3]),
      scribePurchasedThisVisit: false,
    };
    const beforeFace1Gold = state.faces[1].gold;
    state = buyScribeItem(state, 1);
    expect(state.faces[1].gold).toBe(beforeFace1Gold + 2);
  });

  it('supports Jambières du Serpent (5 -> 6) and Act 3 Boss choice', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET);
    state = {
      ...state,
      phase: 'COMBAT',
      currentEnemyIndex: 11, // act3_boss
      goldEarned: 60,
      ownedEquipment: ['jambieres_serpent', 'plastron_tigre'],
      dice: makeDice([5, 5, 5, 1, 3]),
    };
    state = toggleSerpentBoost(state, 0);
    expect(state.dice[0].value).toBe(6);

    // Choosing ignore_equipment reverts serpent boost and disables plastron
    state = chooseBoss3Option(state, 'ignore_equipment');
    expect(state.dice[0].value).toBe(5);
    const combos = detectValidCombinations(state.dice);
    const brelan5 = combos.find((c) => c.key === 'brelan-5')!;
    const calc = calculateCombatPreview(state, brelan5);
    expect(calc.equipmentForce).toBe(0);
  });

  it('supports Marie-Agnès 2-dice sum purchase and Mode Infini', () => {
    let state = createInitialGameState(OFFICIAL_SHEET_PRESET);
    state = {
      ...state,
      phase: 'MERCHANTS',
      goldEarned: 50,
      dice: makeDice([3, 4, 1]),
    };
    // 3 + 4 = 7 -> Jambières du Serpent (cost 6)
    state = buyEquipmentItem(state, 'jambieres_serpent');
    expect(state.ownedEquipment).toContain('jambieres_serpent');
    expect(getAvailableGold(state)).toBe(44);

    // Mode Infini
    const victoryState = { ...state, phase: 'VICTORY' as const };
    const inf = enterInfiniteMode(victoryState, () => 0);
    expect(inf.phase).toBe('COMBAT');
    expect(inf.infiniteLoop).toBe(1);
    expect(inf.currentEnemyIndex).toBe(4); // Act 2 Sbire 1 -> 2000+
  });
});
