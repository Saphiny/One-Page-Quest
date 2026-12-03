import type {
  CombinationId,
  DieValue,
  EnemyDefinition,
  SheetPresetConfig,
  StatKey,
} from '../engine/types';

export const MAX_STAT = 20;

export const UNUSED_REROLL_GOLD = 3;

export const BOSS3_BRIBE_COST = 40;

export const SETUP_BONUS_LIMITS: Record<StatKey, number> = {
  force: 3,
  precision: 1,
  gold: 1,
};

export const COMBINATION_ORDER: CombinationId[] = [
  'paire',
  'double_paire',
  'brelan',
  'parite',
  'full',
  'carre',
  'quintuple',
];

export const COMBINATION_LABELS: Record<CombinationId, string> = {
  paire: 'Paire',
  double_paire: 'Double Paire',
  brelan: 'Brelan',
  parite: 'Parité',
  full: 'Full',
  carre: 'Carré',
  quintuple: 'Quintuple',
};

export const FACE_NAMES: Record<DieValue, string> = {
  1: 'UN',
  2: 'DEUX',
  3: 'TROIS',
  4: 'QUATRE',
  5: 'CINQ',
  6: 'SIX',
};

export const ACT_TITLES: Record<1 | 2 | 3, string> = {
  1: 'ACTE 1 : ÉCHAPPÉE DE LA CHAMPIGNONNIÈRE',
  2: 'ACTE 2 : CHANT IRRÉSISTIBLE DE LA SIRÈNE',
  3: 'ACTE 3 : CONVOITISE DU DRAGON CUPIDE',
};

export function createEnemies(preset: SheetPresetConfig): EnemyDefinition[] {
  const s2StatLabel = preset.act1S2Stat === 'gold' ? 'Or' : 'Force';
  return [
    // ACTE 1
    {
      id: 'act1_s1',
      act: 1,
      indexInAct: 0,
      name: 'Sbire 1',
      type: 'sbire',
      baseThreshold: 25,
      baseRerolls: preset.act1Rerolls,
      greyRerolls: 6 - preset.act1Rerolls,
      chestDescription: 'Ajoutez +1 Or à une Face de votre choix.',
      chestEffectId: 'act1_s1_face_gold',
    },
    {
      id: 'act1_s2',
      act: 1,
      indexInAct: 1,
      name: 'Sbire 2',
      type: 'sbire',
      baseThreshold: 50,
      baseRerolls: preset.act1Rerolls,
      greyRerolls: 6 - preset.act1Rerolls,
      chestDescription: `Ajoutez +2 ${s2StatLabel} à deux Combinaisons différentes ne possédant aucun ${s2StatLabel}.`,
      chestEffectId: 'act1_s2_two_combos_zero_stat',
    },
    {
      id: 'act1_s3',
      act: 1,
      indexInAct: 2,
      name: 'Sbire 3',
      type: 'sbire',
      baseThreshold: 75,
      baseRerolls: preset.act1Rerolls,
      greyRerolls: 6 - preset.act1Rerolls,
      chestDescription:
        'Lancez 1 dé : ajoutez autant de Force à une Combinaison de votre choix.',
      chestEffectId: 'act1_s3_roll_combo_force',
    },
    {
      id: 'act1_boss',
      act: 1,
      indexInAct: 3,
      name: 'Boss — Champignonnière',
      type: 'boss',
      baseThreshold: 150,
      baseRerolls: preset.act1Rerolls,
      greyRerolls: 6 - preset.act1Rerolls,
      bossPowerDescription:
        "Sans Victoire critique, rayez 1 icône sur chaque article de l'Apothicaire.",
      chestDescription: "Obtenez le contenu du Coffre d'un Sbire de l'Acte 1.",
      chestEffectId: 'act1_boss_choose_sbire',
    },
    // ACTE 2
    {
      id: 'act2_s1',
      act: 2,
      indexInAct: 0,
      name: 'Sbire 1',
      type: 'sbire',
      baseThreshold: 200,
      baseRerolls: preset.act2Rerolls,
      greyRerolls: 6 - preset.act2Rerolls,
      chestDescription:
        "Lancez 2 dés : gagnez autant d'Or que la somme de leurs résultats.",
      chestEffectId: 'act2_s1_roll2_gold',
    },
    {
      id: 'act2_s2',
      act: 2,
      indexInAct: 1,
      name: 'Sbire 2',
      type: 'sbire',
      baseThreshold: 300,
      baseRerolls: preset.act2Rerolls,
      greyRerolls: 6 - preset.act2Rerolls,
      chestDescription: 'Ajoutez +3 Force aux Faces 2, 4 et 6.',
      chestEffectId: 'act2_s2_even_faces_force3',
    },
    {
      id: 'act2_s3',
      act: 2,
      indexInAct: 2,
      name: 'Sbire 3',
      type: 'sbire',
      baseThreshold: 400,
      baseRerolls: preset.act2Rerolls,
      greyRerolls: 6 - preset.act2Rerolls,
      chestDescription: 'Ajoutez +1 Or aux Faces 2, 4 et 6.',
      chestEffectId: 'act2_s3_even_faces_gold1',
    },
    {
      id: 'act2_boss',
      act: 2,
      indexInAct: 3,
      name: 'Boss — La Sirène',
      type: 'boss',
      baseThreshold: 600,
      baseRerolls: preset.act2Rerolls,
      greyRerolls: 6 - preset.act2Rerolls,
      bossPowerDescription:
        'Les Faces paires de vos dés ne rapportent aucune Force.',
      chestDescription: "Obtenez le contenu du Coffre d'un Sbire de l'Acte 2.",
      chestEffectId: 'act2_boss_choose_sbire',
    },
    // ACTE 3
    {
      id: 'act3_s1',
      act: 3,
      indexInAct: 0,
      name: 'Sbire 1',
      type: 'sbire',
      baseThreshold: 800,
      baseRerolls: preset.act3Rerolls,
      greyRerolls: 6 - preset.act3Rerolls,
      chestDescription: 'Ajoutez 3 Relances à votre prochain combat.',
      chestEffectId: 'act3_s1_next_combat_rerolls3',
    },
    {
      id: 'act3_s2',
      act: 3,
      indexInAct: 1,
      name: 'Sbire 2',
      type: 'sbire',
      baseThreshold: 1100,
      baseRerolls: preset.act3Rerolls,
      greyRerolls: 6 - preset.act3Rerolls,
      chestDescription: 'Chaque Relance inutilisée de ce combat rapporte +5 Or.',
      chestEffectId: 'act3_s2_unused_reroll_gold5',
    },
    {
      id: 'act3_s3',
      act: 3,
      indexInAct: 2,
      name: 'Sbire 3',
      type: 'sbire',
      baseThreshold: 1400,
      baseRerolls: preset.act3Rerolls,
      greyRerolls: 6 - preset.act3Rerolls,
      chestDescription:
        'Chaque valeur absente de votre Combinaison finale gagne +1 Précision sur sa Face.',
      chestEffectId: 'act3_s3_absent_faces_precision1',
    },
    {
      id: 'act3_boss',
      act: 3,
      indexInAct: 3,
      name: 'Boss — Dragon Cupide',
      type: 'boss',
      baseThreshold: 2000,
      baseRerolls: preset.act3Rerolls,
      greyRerolls: 6 - preset.act3Rerolls,
      bossPowerDescription:
        'Ignorez tous vos équipements pendant ce combat OU payez 40 Or.',
      chestDescription: "Obtenez le contenu du Coffre d'un Sbire de l'Acte 3.",
      chestEffectId: 'act3_boss_choose_sbire',
    },
  ];
}

/**
 * Exact values transcribed from the attached official game sheet image
 * Code de partie: 17XRWYJMHU8O3TAB7NH3TX9RNSQKLF2Y (Niveau : Aventurier)
 */
export const OFFICIAL_SHEET_PRESET: SheetPresetConfig = {
  id: 'official_sheet',
  code: '17XRWYJMHU8O3TAB7NH3TX9RNSQKLF2Y',
  label: 'Feuille Officielle (Image)',
  description:
    'Valeurs et coûts exacts de la feuille Aventurier jointe (code 17XRWYJMHU8O3TAB7NH3TX9RNSQKLF2Y).',
  startingGold: 25,
  act1Rerolls: 3,
  act2Rerolls: 3,
  act3Rerolls: 3,
  faces: {
    1: { force: 1, precision: 1, gold: 2 },
    2: { force: 2, precision: 2, gold: 0 },
    3: { force: 3, precision: 1, gold: 1 },
    4: { force: 4, precision: 0, gold: 2 },
    5: { force: 5, precision: 1, gold: 0 },
    6: { force: 6, precision: 0, gold: 1 },
  },
  combinations: {
    paire: { force: 0, precision: 3, gold: 0 },
    double_paire: { force: 0, precision: 3, gold: 0 },
    brelan: { force: 0, precision: 3, gold: 0 },
    parite: { force: 0, precision: 3, gold: 0 },
    full: { force: 0, precision: 3, gold: 0 },
    carre: { force: 0, precision: 3, gold: 0 },
    quintuple: { force: 0, precision: 3, gold: 0 },
  },
  scribe: [
    {
      dieValue: 1,
      name: 'Fragment Ancien',
      targetFace: 1,
      cost: 6,
      bonus: { force: 1, precision: 1, gold: 0 },
    },
    {
      dieValue: 2,
      name: 'Enchantement Interdit',
      targetFace: 2,
      cost: 13,
      bonus: { force: 2, precision: 1, gold: 2 },
    },
    {
      dieValue: 3,
      name: 'Parchemin Ultime',
      targetFace: 3,
      cost: 16,
      bonus: { force: 3, precision: 2, gold: 1 },
    },
    {
      dieValue: 4,
      name: 'Vélin Oublié',
      targetFace: 4,
      cost: 5,
      bonus: { force: 0, precision: 1, gold: 0 },
    },
    {
      dieValue: 5,
      name: 'Rouleau Primordial',
      targetFace: 5,
      cost: 15,
      bonus: { force: 0, precision: 3, gold: 0 },
    },
    {
      dieValue: 6,
      name: 'Sceau Occulte',
      targetFace: 6,
      cost: 11,
      bonus: { force: 0, precision: 1, gold: 2 },
    },
  ],
  apothecary: [
    {
      dieValue: 1,
      name: 'Fiole Amplifiée',
      targetCombinations: ['paire'],
      targetLabel: 'PAIRE',
      cost: 9,
      bonus: { force: 2, precision: 3, gold: 2 },
    },
    {
      dieValue: 2,
      name: 'Breuvage Irradiant',
      targetCombinations: ['double_paire'],
      targetLabel: 'DOUBLE PAIRE',
      cost: 6,
      bonus: { force: 4, precision: 2, gold: 0 },
    },
    {
      dieValue: 3,
      name: 'Mixture Trouble',
      targetCombinations: ['brelan'],
      targetLabel: 'BRELAN',
      cost: 3,
      bonus: { force: 1, precision: 1, gold: 2 },
    },
    {
      dieValue: 4,
      name: 'Philtre Supérieur',
      targetCombinations: ['parite'],
      targetLabel: 'PARITÉ',
      cost: 7,
      bonus: { force: 3, precision: 1, gold: 2 },
    },
    {
      dieValue: 5,
      name: 'Potion Puissante',
      targetCombinations: ['full'],
      targetLabel: 'FULL',
      cost: 8,
      bonus: { force: 3, precision: 2, gold: 1 },
    },
    {
      dieValue: 6,
      name: 'Élixir Fugace',
      targetCombinations: ['carre', 'quintuple'],
      targetLabel: 'CARRÉ + QUINTUPLE',
      cost: 1,
      bonus: { force: 1, precision: 1, gold: 0 },
    },
  ],
  equipment: [
    {
      id: 'anneau_antique',
      sumValue: 2,
      name: 'Anneau Antique',
      cost: 15,
      symbol: 'permanent',
      description: 'Doublez l’effet de vos équipements de type Cumulatif.',
    },
    {
      id: 'cape_sanglier',
      sumValue: 3,
      name: 'Cape du Sanglier',
      cost: 12,
      symbol: 'cumulative',
      description:
        'À la fin du combat, ajoutez +2 Force et +1 Or à la Combinaison finale.',
    },
    {
      id: 'coiffe_vautour',
      sumValue: 4,
      name: 'Coiffe du Vautour',
      cost: 10,
      symbol: 'combat',
      description:
        'Gagnez 4 Or par dé de valeur 6 hors de votre Combinaison finale.',
    },
    {
      id: 'gants_corbeau',
      sumValue: 5,
      name: 'Gants du Corbeau',
      cost: 8,
      symbol: 'cumulative',
      description:
        'À chaque visite chez le Scribe, ajoutez +1 Or à l’effet du 1er article acheté.',
    },
    {
      id: 'plastron_tigre',
      sumValue: 6,
      name: 'Plastron du Tigre',
      cost: 6,
      symbol: 'combat',
      description:
        'Gagnez +15 Force si tous les dés de votre Combinaison finale affichent 1, 3 ou 5.',
    },
    {
      id: 'jambieres_serpent',
      sumValue: 7,
      name: 'Jambières du Serpent',
      cost: 6,
      symbol: 'permanent',
      description:
        'Dès qu’un dé affiche 5, vous pouvez modifier son résultat de +1.',
    },
    {
      id: 'bottes_sanglier',
      sumValue: 8,
      name: 'Bottes du Sanglier',
      cost: 6,
      symbol: 'cumulative',
      description:
        'Avec un Full comme Combinaison finale, ajoutez +1 Précision à cette Combinaison.',
    },
    {
      id: 'bracelets_vautour',
      sumValue: 9,
      name: 'Bracelets du Vautour',
      cost: 8,
      symbol: 'combat',
      description:
        'Gagnez +1 Précision par dé hors de votre Combinaison finale.',
    },
    {
      id: 'ceinture_ours',
      sumValue: 10,
      name: "Ceinture de l'Ours",
      cost: 10,
      symbol: 'combat',
      description:
        'Gagnez 4 Or supplémentaires si tous les dés de votre Combinaison finale affichent 2, 4 ou 6.',
    },
    {
      id: 'epaulieres_sanglier',
      sumValue: 11,
      name: 'Épaulières du Sanglier',
      cost: 12,
      symbol: 'cumulative',
      description:
        'Avec une Paire comme Combinaison finale, ajoutez +1 Précision à cette Combinaison.',
    },
    {
      id: 'pendentif_sylvestre',
      sumValue: 12,
      name: 'Pendentif Sylvestre',
      cost: 15,
      symbol: 'combat',
      description:
        'Gagnez +10 Précision si au moins 3 Faces ont plus de 5 Précision.',
    },
  ],
  act1S2Stat: 'gold',
  capeBonus: { force: 2, precision: 0, gold: 1 },
  bottesBonus: { force: 0, precision: 1, gold: 0 },
  braceletsStat: 'precision',
};

/**
 * Alternative preset matching the custom values described in the text specification
 */
export const ALTERNATIVE_SHEET_PRESET: SheetPresetConfig = {
  id: 'prompt_variant',
  code: 'AVENTURIER-VARIANTE',
  label: 'Variante (4 Relances Acte 1)',
  description:
    'Variante avec 4 relances en Acte 1, combinaisons pré-remplies et coûts marchands réduits.',
  startingGold: 25,
  act1Rerolls: 4,
  act2Rerolls: 3,
  act3Rerolls: 3,
  faces: {
    1: { force: 1, precision: 3, gold: 0 },
    2: { force: 2, precision: 2, gold: 0 },
    3: { force: 3, precision: 1, gold: 0 },
    4: { force: 1, precision: 2, gold: 1 },
    5: { force: 2, precision: 1, gold: 1 },
    6: { force: 3, precision: 0, gold: 1 },
  },
  combinations: {
    paire: { force: 1, precision: 1, gold: 1 },
    double_paire: { force: 2, precision: 3, gold: 2 },
    brelan: { force: 0, precision: 3, gold: 3 },
    parite: { force: 7, precision: 6, gold: 4 },
    full: { force: 8, precision: 9, gold: 5 },
    carre: { force: 10, precision: 10, gold: 6 },
    quintuple: { force: 12, precision: 15, gold: 8 },
  },
  scribe: [
    {
      dieValue: 1,
      name: 'Fragment Ancien',
      targetFace: 1,
      cost: 4,
      bonus: { force: 1, precision: 1, gold: 0 },
    },
    {
      dieValue: 2,
      name: 'Enchantement Interdit',
      targetFace: 2,
      cost: 5,
      bonus: { force: 1, precision: 1, gold: 0 },
    },
    {
      dieValue: 3,
      name: 'Parchemin Ultime',
      targetFace: 3,
      cost: 5,
      bonus: { force: 1, precision: 1, gold: 0 },
    },
    {
      dieValue: 4,
      name: 'Vélin Oublié',
      targetFace: 4,
      cost: 6,
      bonus: { force: 1, precision: 0, gold: 1 },
    },
    {
      dieValue: 5,
      name: 'Rouleau Primordial',
      targetFace: 5,
      cost: 6,
      bonus: { force: 1, precision: 0, gold: 1 },
    },
    {
      dieValue: 6,
      name: 'Sceau Occulte',
      targetFace: 6,
      cost: 7,
      bonus: { force: 1, precision: 0, gold: 1 },
    },
  ],
  apothecary: [
    {
      dieValue: 1,
      name: 'Fiole Amplifiée',
      targetCombinations: ['paire'],
      targetLabel: 'PAIRE',
      cost: 3,
      bonus: { force: 2, precision: 0, gold: 0 },
    },
    {
      dieValue: 2,
      name: 'Breuvage Irradiant',
      targetCombinations: ['double_paire'],
      targetLabel: 'DOUBLE PAIRE',
      cost: 4,
      bonus: { force: 2, precision: 1, gold: 0 },
    },
    {
      dieValue: 3,
      name: 'Mixture Trouble',
      targetCombinations: ['brelan'],
      targetLabel: 'BRELAN',
      cost: 5,
      bonus: { force: 2, precision: 0, gold: 1 },
    },
    {
      dieValue: 4,
      name: 'Philtre Supérieur',
      targetCombinations: ['parite'],
      targetLabel: 'PARITÉ',
      cost: 6,
      bonus: { force: 2, precision: 2, gold: 0 },
    },
    {
      dieValue: 5,
      name: 'Potion Puissante',
      targetCombinations: ['full'],
      targetLabel: 'FULL',
      cost: 7,
      bonus: { force: 2, precision: 2, gold: 0 },
    },
    {
      dieValue: 6,
      name: 'Élixir Fugace',
      targetCombinations: ['carre', 'quintuple'],
      targetLabel: 'CARRÉ + QUINTUPLE',
      cost: 8,
      bonus: { force: 3, precision: 2, gold: 0 },
    },
  ],
  equipment: [
    {
      id: 'anneau_antique',
      sumValue: 2,
      name: 'Anneau Antique',
      cost: 8,
      symbol: 'permanent',
      description: 'Doublez l’effet de vos équipements de type Cumulatif.',
    },
    {
      id: 'cape_sanglier',
      sumValue: 3,
      name: 'Cape du Sanglier',
      cost: 6,
      symbol: 'cumulative',
      description:
        'À la fin du combat, ajoutez +2 Force et +1 Précision à la Combinaison finale.',
    },
    {
      id: 'coiffe_vautour',
      sumValue: 4,
      name: 'Coiffe du Vautour',
      cost: 5,
      symbol: 'combat',
      description:
        'Gagnez 4 Or par dé de valeur 6 hors de votre Combinaison finale.',
    },
    {
      id: 'gants_corbeau',
      sumValue: 5,
      name: 'Gants du Corbeau',
      cost: 5,
      symbol: 'cumulative',
      description:
        'À chaque visite chez le Scribe, ajoutez +1 Or à l’effet du 1er article acheté.',
    },
    {
      id: 'plastron_tigre',
      sumValue: 6,
      name: 'Plastron du Tigre',
      cost: 7,
      symbol: 'combat',
      description:
        'Gagnez +15 Force si tous les dés de votre Combinaison finale affichent 1, 3 ou 5.',
    },
    {
      id: 'jambieres_serpent',
      sumValue: 7,
      name: 'Jambières du Serpent',
      cost: 6,
      symbol: 'permanent',
      description:
        'Dès qu’un dé affiche 5, vous pouvez modifier son résultat de +1.',
    },
    {
      id: 'bottes_sanglier',
      sumValue: 8,
      name: 'Bottes du Sanglier',
      cost: 5,
      symbol: 'cumulative',
      description:
        'Avec un Full comme Combinaison finale, ajoutez +1 Or à cette Combinaison.',
    },
    {
      id: 'bracelets_vautour',
      sumValue: 9,
      name: 'Bracelets du Vautour',
      cost: 6,
      symbol: 'combat',
      description: 'Gagnez +1 Or par dé hors de votre Combinaison finale.',
    },
    {
      id: 'ceinture_ours',
      sumValue: 10,
      name: "Ceinture de l'Ours",
      cost: 6,
      symbol: 'combat',
      description:
        'Gagnez 4 Or supplémentaires si tous les dés de votre Combinaison finale affichent 2, 4 ou 6.',
    },
    {
      id: 'epaulieres_sanglier',
      sumValue: 11,
      name: 'Épaulières du Sanglier',
      cost: 5,
      symbol: 'cumulative',
      description:
        'Avec une Paire comme Combinaison finale, ajoutez +1 Précision à cette Combinaison.',
    },
    {
      id: 'pendentif_sylvestre',
      sumValue: 12,
      name: 'Pendentif Sylvestre',
      cost: 7,
      symbol: 'combat',
      description:
        'Gagnez +10 Précision si au moins 3 Faces ont plus de 5 Précision.',
    },
  ],
  act1S2Stat: 'force',
  capeBonus: { force: 2, precision: 1, gold: 0 },
  bottesBonus: { force: 0, precision: 0, gold: 1 },
  braceletsStat: 'gold',
};

export const SHEET_PRESETS: SheetPresetConfig[] = [
  OFFICIAL_SHEET_PRESET,
  ALTERNATIVE_SHEET_PRESET,
];
