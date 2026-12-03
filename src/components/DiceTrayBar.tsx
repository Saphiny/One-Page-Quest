import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Lock,
  RotateCcw,
  ScrollText,
  Sparkles,
  Unlock,
} from 'lucide-react';
import {
  calculateCombatPreview,
  detectValidCombinations,
  getCurrentEnemy,
  getEnemyThreshold,
  getRemainingCombatRerolls,
  isEquipmentActive,
  isSetupComplete,
} from '../engine/gameEngine';
import type {
  CombatCalculation,
  GameState,
  StatKey,
} from '../engine/types';
import {
  DieFaceSvg,
  ForceIcon,
  GoldIcon,
  PrecisionIcon,
  RerollIcon,
} from './QuestIcons';

interface DiceTrayBarProps {
  state: GameState;
  rollAnimKey: number;
  activePreview: CombatCalculation | null;
  onAssignSetup: (dieId: number, stat: StatKey | undefined) => void;
  onConfirmSetup: () => void;
  onToggleLock: (dieId: number) => void;
  onToggleSerpent: (dieId: number) => void;
  onCombatReroll: () => void;
  onSelectCombo: (key: string) => void;
  onResolveCombat: () => void;
  onToggleMerchantDie: (dieId: number) => void;
  onMerchantReroll: () => void;
  onFinishMerchants: () => void;
}

export const DiceTrayBar: React.FC<DiceTrayBarProps> = ({
  state,
  rollAnimKey,
  activePreview,
  onAssignSetup,
  onConfirmSetup,
  onToggleLock,
  onToggleSerpent,
  onCombatReroll,
  onSelectCombo,
  onResolveCombat,
  onToggleMerchantDie,
  onMerchantReroll,
  onFinishMerchants,
}) => {
  const [showLog, setShowLog] = useState(false);

  const enemy = getCurrentEnemy(state);
  const threshold = getEnemyThreshold(enemy, state.infiniteLoop);
  const remainingRerolls = getRemainingCombatRerolls(state);
  const serpentActive = isEquipmentActive(
    state,
    'jambieres_serpent',
    state.phase === 'COMBAT'
  );

  // Detect all valid combinations & compute preview for each
  const comboPreviews: CombatCalculation[] =
    state.phase === 'COMBAT'
      ? detectValidCombinations(state.dice)
          .map((c) => calculateCombatPreview(state, c))
          .sort((a, b) => b.finalPower - a.finalPower)
      : [];

  const setupCounts = {
    force: state.dice.filter((d) => d.setupBonus === 'force').length,
    precision: state.dice.filter((d) => d.setupBonus === 'precision').length,
    gold: state.dice.filter((d) => d.setupBonus === 'gold').length,
  };

  const needsBoss3Choice =
    state.phase === 'COMBAT' &&
    enemy.id === 'act3_boss' &&
    state.ownedEquipment.length > 0 &&
    state.boss3Choice === 'none';

  const selectedMerchantDice = state.selectedMerchantDieIds
    .map((id) => state.dice.find((d) => d.id === id && !d.spent))
    .filter((d): d is (typeof state.dice)[number] => Boolean(d));

  const merchantPairSum =
    selectedMerchantDice.length === 2
      ? selectedMerchantDice[0].value + selectedMerchantDice[1].value
      : null;

  return (
    <section
      aria-label="Plateau de dés et calcul"
      className="sketch-box-parchment p-3 sticky top-2 z-30 shadow-md"
    >
      {/* SETUP PHASE */}
      {state.phase === 'SETUP' && (
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="ink-banner text-xs font-bold px-2 py-0.5">
                MISE EN PLACE
              </span>
              <span className="text-xs font-semibold text-[#3A3632]">
                Attribuez vos 5 dés initiaux :
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  setupCounts.force === 3 ? 'text-[#245C43]' : 'text-[#181614]'
                }`}
              >
                <ForceIcon className="w-3.5 h-3.5" /> +1 Force ({setupCounts.force}
                /3)
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  setupCounts.precision === 1
                    ? 'text-[#245C43]'
                    : 'text-[#181614]'
                }`}
              >
                <PrecisionIcon className="w-3.5 h-3.5" /> +1 Précision (
                {setupCounts.precision}/1)
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  setupCounts.gold === 1 ? 'text-[#245C43]' : 'text-[#181614]'
                }`}
              >
                <GoldIcon className="w-3.5 h-3.5" /> +1 Or ({setupCounts.gold}/1)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {state.dice.map((die) => (
              <div
                key={die.id}
                className="flex flex-col items-center gap-1 bg-white border border-[#181614] rounded-md p-1.5 shadow-xs"
              >
                <DieFaceSvg value={die.value} className="w-11 h-11" />
                <div className="flex items-center gap-1">
                  {(['force', 'precision', 'gold'] as StatKey[]).map((stat) => {
                    const active = die.setupBonus === stat;
                    const limit = stat === 'force' ? 3 : 1;
                    const disabled = !active && setupCounts[stat] >= limit;
                    return (
                      <button
                        key={stat}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          onAssignSetup(die.id, active ? undefined : stat)
                        }
                        title={
                          stat === 'force'
                            ? '+1 Force'
                            : stat === 'precision'
                              ? '+1 Précision'
                              : '+1 Or'
                        }
                        className={`p-1 rounded border transition-colors cursor-pointer disabled:opacity-25 disabled:cursor-not-allowed ${
                          active
                            ? 'bg-[#181614] text-amber-300 border-[#181614]'
                            : 'bg-[#FAF6EB] text-[#181614] border-[#181614]/30 hover:bg-amber-100'
                        }`}
                      >
                        {stat === 'force' && <ForceIcon className="w-3.5 h-3.5" />}
                        {stat === 'precision' && (
                          <PrecisionIcon className="w-3.5 h-3.5" />
                        )}
                        {stat === 'gold' && <GoldIcon className="w-3.5 h-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={!isSetupComplete(state)}
            onClick={onConfirmSetup}
            className="px-4 py-2.5 rounded-md bg-[#181614] text-[#FFFDF7] font-hand text-base font-bold tracking-wide uppercase hover:bg-[#3A3632] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-2 shrink-0"
          >
            <Check className="w-4 h-4" />
            Commencer l&apos;Acte 1
          </button>
        </div>
      )}

      {/* COMBAT PHASE */}
      {state.phase === 'COMBAT' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col xl:flex-row items-center justify-between gap-3">
            {/* Left: Current Enemy + 5 Dice + Reroll button */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#787166]">
                  Acte {enemy.act} · Combat {state.currentEnemyIndex + 1}/12
                </span>
                <span className="font-hand text-base font-bold text-[#181614]">
                  {enemy.name}{' '}
                  <span className="text-[#9B2226]">({threshold}+)</span>
                </span>
              </div>

              {/* 5 Interactive Dice */}
              <div className="flex items-center gap-2">
                {state.dice.map((die, idx) => {
                  const inCombo =
                    activePreview?.combination.usedIndices.includes(idx) ??
                    false;
                  const outOfCombo =
                    activePreview &&
                    activePreview.combination.unusedIndices.includes(idx);

                  return (
                    <div
                      key={`${die.id}-${rollAnimKey}`}
                      className={`flex flex-col items-center gap-1 ${
                        !die.locked ? 'animate-dice-roll' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleLock(die.id)}
                        title={
                          die.locked
                            ? 'Dé verrouillé (cliquer pour déverrouiller)'
                            : 'Cliquer pour garder ce dé lors de la relance'
                        }
                        className={`relative rounded-xl p-0.5 transition-all cursor-pointer ${
                          inCombo
                            ? 'ring-2 ring-[#245C43] ring-offset-1'
                            : outOfCombo
                              ? 'opacity-65'
                              : ''
                        } ${die.locked ? '-translate-y-1' : 'hover:-translate-y-0.5'}`}
                      >
                        <DieFaceSvg
                          value={die.value}
                          className="w-12 h-12"
                          inverted={die.locked}
                        />
                        <span
                          className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center border text-[10px] ${
                            die.locked
                              ? 'bg-[#181614] text-amber-300 border-[#FFFDF7]'
                              : 'bg-white text-[#787166] border-[#181614]/40'
                          }`}
                        >
                          {die.locked ? (
                            <Lock className="w-2.5 h-2.5" />
                          ) : (
                            <Unlock className="w-2.5 h-2.5" />
                          )}
                        </span>
                      </button>

                      {/* Jambières du Serpent: 5 -> 6 */}
                      {serpentActive &&
                        (die.value === 5 || die.boostedFrom5) && (
                          <button
                            type="button"
                            onClick={() => onToggleSerpent(die.id)}
                            className={`text-[10px] font-bold px-1.5 py-0.5 rounded border cursor-pointer ${
                              die.boostedFrom5
                                ? 'bg-[#245C43] text-white border-[#245C43]'
                                : 'bg-white text-[#181614] border-[#181614] hover:bg-amber-100'
                            }`}
                          >
                            {die.boostedFrom5 ? '6 (5+1)' : '+1 → 6'}
                          </button>
                        )}
                    </div>
                  );
                })}
              </div>

              {/* Reroll Button */}
              <button
                type="button"
                disabled={
                  remainingRerolls <= 0 ||
                  state.dice.every((d) => d.locked)
                }
                onClick={onCombatReroll}
                className="px-3 py-2 rounded-md border-2 border-[#181614] bg-white hover:bg-amber-50 text-[#181614] font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-xs"
              >
                <RerollIcon
                  state={remainingRerolls > 0 ? 'active' : 'grey'}
                  className="w-4 h-4"
                />
                <span>Relancer ({remainingRerolls})</span>
              </button>
            </div>

            {/* Right: Live Calculation Breakdown + Validate Combat */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {activePreview ? (
                <div className="flex flex-wrap items-center gap-2 bg-white border border-[#181614] rounded-md px-3 py-1.5 text-xs">
                  <div className="flex items-center gap-1" title="Force brute → Force arrondie">
                    <ForceIcon className="w-3.5 h-3.5" />
                    <span className="font-bold tabular-nums">
                      {activePreview.wasRounded ? (
                        <>
                          <span className="text-[#787166]">
                            {activePreview.rawForce}
                          </span>
                          <span className="mx-0.5 text-[#787166]">→</span>
                          <span className="text-[#9B2226]">
                            {activePreview.roundedForce}
                          </span>
                        </>
                      ) : (
                        activePreview.roundedForce
                      )}
                    </span>
                  </div>
                  <span className="font-bold">×</span>
                  <div className="flex items-center gap-1" title="Précision totale">
                    <PrecisionIcon className="w-3.5 h-3.5" />
                    <span className="font-bold tabular-nums">
                      {activePreview.totalPrecision}
                    </span>
                  </div>
                  <span className="font-bold">=</span>
                  <span
                    className={`font-extrabold text-base tabular-nums ${
                      activePreview.outcome === 'CRITICAL'
                        ? 'text-[#9A6D08]'
                        : activePreview.outcome === 'VICTORY'
                          ? 'text-[#245C43]'
                          : 'text-[#9B2226]'
                    }`}
                  >
                    {activePreview.finalPower}
                  </span>

                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                      activePreview.outcome === 'CRITICAL'
                        ? 'bg-amber-200 text-[#5C3D00]'
                        : activePreview.outcome === 'VICTORY'
                          ? 'bg-emerald-100 text-[#245C43]'
                          : 'bg-red-100 text-[#9B2226]'
                    }`}
                  >
                    {activePreview.outcome === 'CRITICAL'
                      ? 'Critique ! (5 dés + Coffre)'
                      : activePreview.outcome === 'VICTORY'
                        ? 'Victoire (4 dés)'
                        : enemy.type === 'boss'
                          ? 'Défaite (Fin !)'
                          : 'Défaite (3 dés)'}
                  </span>

                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#7A5300] pl-1 border-l border-[#181614]/20 tabular-nums">
                    +{activePreview.totalGold}
                    <GoldIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              ) : (
                <span className="text-xs text-[#787166] italic">
                  {comboPreviews.length > 0
                    ? 'Choisissez une Combinaison ci-dessous'
                    : 'Aucune combinaison valide sur ce tirage'}
                </span>
              )}

              <button
                type="button"
                disabled={
                  needsBoss3Choice ||
                  (comboPreviews.length > 0 && !activePreview)
                }
                onClick={onResolveCombat}
                className="px-4 py-2 rounded-md bg-[#181614] text-[#FFFDF7] font-hand text-base font-bold uppercase tracking-wide hover:bg-[#3A3632] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                {needsBoss3Choice
                  ? 'Choisir pouvoir Boss 3'
                  : comboPreviews.length === 0
                    ? 'Subir Défaite (0)'
                    : 'Valider le Combat'}
              </button>

              <button
                type="button"
                onClick={() => setShowLog((v) => !v)}
                className="p-2 rounded border border-[#181614]/35 bg-white hover:bg-amber-50 text-[#181614] cursor-pointer"
                title="Afficher le journal de calcul détaillé"
              >
                <ScrollText className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* All Valid Combinations Selector */}
          {comboPreviews.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#181614]/15">
              <span className="text-[11px] font-bold uppercase text-[#787166] mr-1">
                Combinaisons valides :
              </span>
              {comboPreviews.map((calc) => {
                const isSelected =
                  state.selectedCombinationKey === calc.combination.key;
                return (
                  <button
                    key={calc.combination.key}
                    type="button"
                    onClick={() => onSelectCombo(calc.combination.key)}
                    className={`px-2.5 py-1 rounded-md border text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#181614] text-[#FFFDF7] border-[#181614] shadow-sm'
                        : 'bg-white text-[#181614] border-[#181614]/35 hover:border-[#181614] hover:bg-amber-50'
                    }`}
                  >
                    <span className="font-bold">{calc.combination.label}</span>
                    <span className="text-[10px] opacity-80">
                      ({calc.combination.detail})
                    </span>
                    <span
                      className={`font-extrabold tabular-nums px-1 rounded text-[11px] ${
                        isSelected
                          ? 'bg-amber-400 text-[#181614]'
                          : calc.outcome === 'CRITICAL'
                            ? 'bg-amber-100 text-[#7A5300]'
                            : calc.outcome === 'VICTORY'
                              ? 'bg-emerald-100 text-[#245C43]'
                              : 'bg-red-50 text-[#9B2226]'
                      }`}
                    >
                      {calc.finalPower}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Live Calculation Detail Notes */}
          {activePreview && (
            <div className="text-[11px] bg-white/90 border border-[#181614]/20 rounded px-2.5 py-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[#3A3632]">
              <span>
                <strong>Force :</strong> Faces ({activePreview.facesForce}) +
                Comb. ({activePreview.comboForce})
                {activePreview.equipmentForce > 0
                  ? ` + Équip. (${activePreview.equipmentForce})`
                  : ''}{' '}
                = <strong>{activePreview.rawForce}</strong>
                {activePreview.wasRounded ? (
                  <strong className="text-[#9B2226]">
                    {' '}
                    → {activePreview.roundedForce} (arrondi dizaine inf.)
                  </strong>
                ) : (
                  <span> → {activePreview.roundedForce}</span>
                )}
              </span>
              <span>
                <strong>× Précision :</strong> Faces ({activePreview.facesPrecision}
                ) + Comb. ({activePreview.comboPrecision})
                {activePreview.equipmentPrecision > 0
                  ? ` + Équip. (${activePreview.equipmentPrecision})`
                  : ''}{' '}
                = <strong>{activePreview.totalPrecision}</strong>
              </span>
              <span>
                <strong>= Puissance :</strong>{' '}
                <strong className="text-[#181614]">
                  {activePreview.finalPower}
                </strong>
              </span>
              <span>
                <strong>Or :</strong> Relances ({activePreview.unusedRerollGold})
                + Faces ({activePreview.facesGold}) + Comb. (
                {activePreview.comboGold})
                {activePreview.equipmentGold > 0
                  ? ` + Équip. (${activePreview.equipmentGold})`
                  : ''}{' '}
                = +{activePreview.totalGold}
              </span>
              {activePreview.notes.map((n, i) => (
                <span key={i} className="text-[#7A5300] font-medium">
                  • {n}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MERCHANTS PHASE */}
      {state.phase === 'MERCHANTS' && (
        <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="ink-banner text-xs font-bold px-2 py-0.5">
                PHASE MARCHANDS
              </span>
              {merchantPairSum !== null && (
                <span className="text-xs font-bold text-[#245C43] bg-emerald-100 px-2 py-0.5 rounded inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Somme sélectionnée :{' '}
                  {merchantPairSum} (Marie-Agnès)
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#3A3632]">
              Cliquez sur un article du <strong>Scribe</strong> ou de l&apos;
              <strong>Apothicaire</strong> (1 dé), ou associez 2 dés pour{' '}
              <strong>Marie-Agnès</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {state.dice.map((die) => {
              const selected = state.selectedMerchantDieIds.includes(die.id);
              return (
                <div
                  key={`${die.id}-${rollAnimKey}`}
                  className="flex flex-col items-center gap-1"
                >
                  <button
                    type="button"
                    disabled={die.spent}
                    onClick={() => onToggleMerchantDie(die.id)}
                    className={`rounded-xl p-0.5 transition-all ${
                      die.spent
                        ? 'opacity-25 cursor-not-allowed scale-90'
                        : selected
                          ? 'ring-2 ring-[#245C43] ring-offset-1 -translate-y-1 cursor-pointer'
                          : 'hover:-translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    <DieFaceSvg
                      value={die.value}
                      className="w-11 h-11"
                      inverted={selected}
                    />
                  </button>
                  {serpentActive &&
                    !die.spent &&
                    (die.value === 5 || die.boostedFrom5) && (
                      <button
                        type="button"
                        onClick={() => onToggleSerpent(die.id)}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded border cursor-pointer ${
                          die.boostedFrom5
                            ? 'bg-[#245C43] text-white border-[#245C43]'
                            : 'bg-white text-[#181614] border-[#181614]'
                        }`}
                      >
                        {die.boostedFrom5 ? '6 (5+1)' : '+1 → 6'}
                      </button>
                    )}
                </div>
              );
            })}

            {state.merchantRerollsLeft > 0 && (
              <button
                type="button"
                disabled={selectedMerchantDice.length === 0}
                onClick={onMerchantReroll}
                title="Sélectionnez un ou plusieurs dés à relancer"
                className="px-2.5 py-2 rounded-md border-2 border-[#181614] bg-white hover:bg-amber-50 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Relancer ({state.merchantRerollsLeft})
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onFinishMerchants}
            className="px-4 py-2.5 rounded-md bg-[#181614] text-[#FFFDF7] font-hand text-base font-bold uppercase tracking-wide hover:bg-[#3A3632] cursor-pointer inline-flex items-center gap-1.5 shrink-0"
          >
            Combat suivant
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Expandable Adventure Log */}
      {showLog && state.logs.length > 0 && (
        <div className="mt-2 pt-2 border-t border-[#181614]/20 max-h-32 overflow-y-auto text-[11px] space-y-1">
          {state.logs.slice(0, 12).map((entry) => (
            <div
              key={entry.id}
              className={`px-2 py-0.5 rounded ${
                entry.tone === 'crit'
                  ? 'bg-amber-100/80 text-[#5C3D00]'
                  : entry.tone === 'good'
                    ? 'bg-emerald-50 text-[#245C43]'
                    : entry.tone === 'warn'
                      ? 'bg-red-50 text-[#9B2226]'
                      : entry.tone === 'gold'
                        ? 'bg-amber-50 text-[#7A5300]'
                        : 'text-[#3A3632]'
              }`}
            >
              {entry.message}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
