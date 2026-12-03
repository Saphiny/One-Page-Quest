import React from 'react';
import {
  getAvailableGold,
  getEnemyThreshold,
  getMaxRerollsForCurrentCombat,
} from '../engine/gameEngine';
import { ACT_TITLES } from '../engine/sheetData';
import type {
  CombatCalculation,
  EnemyDefinition,
  GameState,
} from '../engine/types';
import {
  ChestIcon,
  ForceIcon,
  GoldIcon,
  PrecisionIcon,
  RerollIcon,
  SkullIcon,
} from './QuestIcons';

interface ActsColumnProps {
  state: GameState;
  activePreview: CombatCalculation | null;
  onChooseBoss3: (choice: 'ignore_equipment' | 'paid_gold') => void;
}

const EnemyCard: React.FC<{
  enemy: EnemyDefinition;
  state: GameState;
  isCurrent: boolean;
  isSkippedInInfinite: boolean;
  activePreview: CombatCalculation | null;
  onChooseBoss3: (choice: 'ignore_equipment' | 'paid_gold') => void;
}> = ({
  enemy,
  state,
  isCurrent,
  isSkippedInInfinite,
  activePreview,
  onChooseBoss3,
}) => {
  const record = state.combatRecords[enemy.id];
  const threshold = getEnemyThreshold(enemy, state.infiniteLoop);
  const availableGold = getAvailableGold(state);

  const totalActiveRerolls = isCurrent
    ? getMaxRerollsForCurrentCombat(state)
    : record
      ? record.rerollsAvailable
      : enemy.baseRerolls;

  const usedRerolls = isCurrent
    ? state.rerollsUsedInCurrentCombat
    : record
      ? record.rerollsUsed
      : 0;

  const displayForce = record
    ? record.roundedForce
    : isCurrent && activePreview
      ? activePreview.roundedForce
      : null;

  const displayPrecision = record
    ? record.precision
    : isCurrent && activePreview
      ? activePreview.totalPrecision
      : null;

  const displayPower = record
    ? record.power
    : isCurrent && activePreview
      ? activePreview.finalPower
      : null;

  const isCrit = record?.outcome === 'CRITICAL';
  const isVictory = record?.outcome === 'VICTORY';
  const isDefeat = record?.outcome === 'DEFEAT';

  return (
    <div
      className={`rounded-md p-2 transition-all border ${
        isSkippedInInfinite
          ? 'opacity-40 bg-[#EFE9DA] border-dashed border-[#B8B1A2]'
          : isCurrent && state.phase === 'COMBAT'
            ? 'bg-amber-50/90 border-2 border-[#181614] shadow-[0_0_0_2px_rgba(181,131,13,0.35)]'
            : record
              ? 'bg-white/90 border-[#181614]/35'
              : 'bg-white/70 border-[#181614]/20'
      }`}
    >
      {/* Top row: 6 reroll boxes + Threshold spiky badge */}
      <div className="flex items-center justify-between gap-1 mb-1.5">
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 6 }, (_, idx) => {
            let iconState: 'active' | 'used' | 'grey' = 'grey';
            if (idx < totalActiveRerolls) {
              iconState = idx < usedRerolls ? 'used' : 'active';
            }
            return (
              <RerollIcon key={idx} state={iconState} className="w-4 h-4" />
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          {isCurrent && state.phase === 'COMBAT' && (
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#9B2226] text-white tracking-wider">
              En cours
            </span>
          )}
          <span
            className="threshold-badge px-2.5 py-0.5 text-xs font-extrabold tabular-nums tracking-tight"
            title={`Seuil : ${threshold}+ (Critique : ${threshold * 2}+)`}
          >
            {threshold}+
          </span>
        </div>
      </div>

      {/* Boss Skull Power (if Boss) */}
      {enemy.bossPowerDescription && (
        <div className="flex items-start gap-1.5 mb-1.5 px-1.5 py-1 rounded bg-[#181614]/6 border border-[#181614]/25 text-[11px] leading-tight">
          <SkullIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#181614]" />
          <div className="flex-1">
            <span>{enemy.bossPowerDescription}</span>
            {enemy.id === 'act3_boss' &&
              isCurrent &&
              state.phase === 'COMBAT' &&
              state.ownedEquipment.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {state.boss3Choice === 'none' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onChooseBoss3('ignore_equipment')}
                        className="px-2 py-0.5 rounded bg-[#181614] text-white text-[10px] font-semibold hover:bg-[#3A3632] cursor-pointer"
                      >
                        Ignorer équipements
                      </button>
                      <button
                        type="button"
                        disabled={availableGold < 40}
                        onClick={() => onChooseBoss3('paid_gold')}
                        className="px-2 py-0.5 rounded bg-amber-700 text-white text-[10px] font-semibold hover:bg-amber-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1"
                      >
                        Payer 40 <GoldIcon className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <span className="inline-block text-[10px] font-bold text-[#245C43]">
                      ✓{' '}
                      {state.boss3Choice === 'paid_gold'
                        ? '40 Or payés (équipements actifs)'
                        : 'Équipements ignorés'}
                    </span>
                  )}
                </div>
              )}
          </div>
        </div>
      )}

      {/* Calculation boxes: [Force ⚔] × [Précision ◎] = [Puissance] */}
      <div className="flex items-center gap-1 mb-1.5">
        <div className="flex-1 border border-[#181614] rounded bg-white px-1.5 py-0.5 flex items-center justify-between min-h-[28px]">
          <span
            className={`font-pencil text-lg font-bold leading-none tabular-nums ${
              record
                ? 'text-[#181614]'
                : isCurrent && activePreview
                  ? 'text-[#9A6D08]'
                  : 'text-transparent'
            }`}
          >
            {isCurrent && !record && activePreview?.wasRounded && (
              <span className="text-xs text-[#787166] mr-0.5">
                {activePreview.rawForce}→
              </span>
            )}
            {displayForce ?? '0'}
          </span>
          <ForceIcon className="w-3.5 h-3.5 text-[#181614]/80 shrink-0" />
        </div>
        <span className="font-bold text-xs text-[#181614]">×</span>
        <div className="flex-1 border border-[#181614] rounded bg-white px-1.5 py-0.5 flex items-center justify-between min-h-[28px]">
          <span
            className={`font-pencil text-lg font-bold leading-none tabular-nums ${
              record
                ? 'text-[#181614]'
                : isCurrent && activePreview
                  ? 'text-[#9A6D08]'
                  : 'text-transparent'
            }`}
          >
            {displayPrecision ?? '0'}
          </span>
          <PrecisionIcon className="w-3.5 h-3.5 text-[#181614]/80 shrink-0" />
        </div>
        <span className="font-bold text-xs text-[#181614]">=</span>
        <div
          className={`flex-1 border-2 rounded px-1.5 py-0.5 flex items-center justify-center min-h-[28px] ${
            isCrit
              ? 'border-[#9A6D08] bg-amber-100 text-[#7A5300]'
              : isVictory
                ? 'border-[#245C43] bg-emerald-50 text-[#245C43]'
                : isDefeat
                  ? 'border-[#9B2226] bg-red-50 text-[#9B2226]'
                  : 'border-[#181614] bg-white text-[#181614]'
          }`}
        >
          <span
            className={`font-pencil text-lg font-bold leading-none tabular-nums ${
              displayPower !== null ? '' : 'text-transparent'
            }`}
          >
            {displayPower ?? '0'}
          </span>
        </div>
      </div>

      {/* Chest reward */}
      <div
        className={`flex items-start gap-1.5 text-[11px] leading-tight rounded px-1 py-0.5 ${
          isCrit ? 'bg-amber-100/90 text-[#5C3D00] font-medium' : 'text-[#3A3632]'
        }`}
      >
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded shrink-0 mt-0.5 ${
            isCrit ? 'bg-[#9A6D08] text-white' : 'bg-[#181614] text-[#FFFDF7]'
          }`}
          title={`Coffre (Victoire Critique : ${threshold * 2}+)`}
        >
          <ChestIcon className="w-3 h-3" />
        </span>
        <span>
          {isCrit && <strong className="mr-1">[Obtenu]</strong>}
          {enemy.chestDescription}
        </span>
      </div>
    </div>
  );
};

export const ActsColumn: React.FC<ActsColumnProps> = ({
  state,
  activePreview,
  onChooseBoss3,
}) => {
  const act1 = state.enemies.filter((e) => e.act === 1);
  const act2 = state.enemies.filter((e) => e.act === 2);
  const act3 = state.enemies.filter((e) => e.act === 3);

  const renderActBlock = (
    actNum: 1 | 2 | 3,
    enemies: EnemyDefinition[],
    bossImg: string,
    bossOnLeft: boolean
  ) => {
    const sbires = enemies.filter((e) => e.type === 'sbire');
    const boss = enemies.find((e) => e.type === 'boss')!;
    const isSkipped = actNum === 1 && state.infiniteLoop > 0;

    const sbireCol = (
      <div className="flex flex-col gap-2">
        {sbires.map((enemy) => {
          const globalIdx = state.enemies.findIndex((e) => e.id === enemy.id);
          return (
            <EnemyCard
              key={enemy.id}
              enemy={enemy}
              state={state}
              isCurrent={state.currentEnemyIndex === globalIdx}
              isSkippedInInfinite={isSkipped}
              activePreview={activePreview}
              onChooseBoss3={onChooseBoss3}
            />
          );
        })}
      </div>
    );

    const bossGlobalIdx = state.enemies.findIndex((e) => e.id === boss.id);
    const bossCol = (
      <div className="flex flex-col justify-between gap-2">
        <div className="flex-1 flex items-center justify-center py-1">
          <img
            src={bossImg}
            alt={boss.name}
            className={`ink-art max-h-40 w-auto object-contain ${
              isSkipped ? 'opacity-30' : ''
            }`}
          />
        </div>
        <EnemyCard
          enemy={boss}
          state={state}
          isCurrent={state.currentEnemyIndex === bossGlobalIdx}
          isSkippedInInfinite={isSkipped}
          activePreview={activePreview}
          onChooseBoss3={onChooseBoss3}
        />
      </div>
    );

    return (
      <section
        key={actNum}
        aria-label={ACT_TITLES[actNum]}
        className="sketch-box-parchment p-2.5"
      >
        <div className="ink-banner text-center text-sm font-bold py-1 px-2 mb-2.5 flex items-center justify-center gap-2">
          <span>{ACT_TITLES[actNum]}</span>
          {state.infiniteLoop > 0 && actNum > 1 && (
            <span className="text-[10px] bg-amber-500 text-[#181614] px-1.5 rounded font-extrabold">
              ×{Math.pow(10, state.infiniteLoop)}
            </span>
          )}
          {isSkipped && (
            <span className="text-[10px] bg-[#787166] text-white px-1.5 rounded">
              Ignoré (Infini)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {bossOnLeft ? (
            <>
              {bossCol}
              {sbireCol}
            </>
          ) : (
            <>
              {sbireCol}
              {bossCol}
            </>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {renderActBlock(1, act1, `${import.meta.env.BASE_URL}art/boss_1.png`, false)}
      {renderActBlock(2, act2, `${import.meta.env.BASE_URL}art/boss_2.png`, true)}
      {renderActBlock(3, act3, `${import.meta.env.BASE_URL}art/boss_3.png`, false)}
    </div>
  );
};
