import React from 'react';
import {
  findPairForEquipmentSum,
  getAvailableGold,
  getEffectiveApothecaryBonus,
} from '../engine/gameEngine';
import { FACE_NAMES } from '../engine/sheetData';
import type {
  ApothecaryItem,
  DieValue,
  EquipmentId,
  GameState,
  StatTriple,
} from '../engine/types';
import {
  DieFaceSvg,
  EquipmentSymbolIcon,
  ForceIcon,
  GoldIcon,
  PrecisionIcon,
} from './QuestIcons';

interface MerchantsColumnProps {
  state: GameState;
  onBuyScribe: (dieValue: DieValue) => void;
  onBuyApothecary: (dieValue: DieValue) => void;
  onBuyEquipment: (id: EquipmentId) => void;
}

const BonusIconsList: React.FC<{
  bonus: StatTriple;
  struckIcons?: ('force' | 'precision' | 'gold')[];
}> = ({ bonus, struckIcons = [] }) => {
  const icons: { type: 'force' | 'precision' | 'gold'; struck: boolean }[] = [];
  const struckCopy = [...struckIcons];

  const pushStat = (type: 'force' | 'precision' | 'gold', count: number) => {
    for (let i = 0; i < count; i++) {
      const idx = struckCopy.indexOf(type);
      if (idx !== -1) {
        struckCopy.splice(idx, 1);
        icons.push({ type, struck: true });
      } else {
        icons.push({ type, struck: false });
      }
    }
  };

  pushStat('force', bonus.force);
  pushStat('precision', bonus.precision);
  pushStat('gold', bonus.gold);

  return (
    <div className="flex flex-wrap items-center justify-center gap-0.5 px-1">
      {icons.map((ic, i) => (
        <span
          key={i}
          className={`relative inline-flex items-center justify-center ${
            ic.struck ? 'opacity-40' : ''
          }`}
        >
          {ic.type === 'force' && <ForceIcon className="w-3.5 h-3.5" />}
          {ic.type === 'precision' && <PrecisionIcon className="w-3.5 h-3.5" />}
          {ic.type === 'gold' && <GoldIcon className="w-3.5 h-3.5" />}
          {ic.struck && (
            <span className="absolute inset-0 flex items-center justify-center text-[#FF6B6B] font-extrabold text-sm leading-none">
              ×
            </span>
          )}
        </span>
      ))}
    </div>
  );
};

export const MerchantsColumn: React.FC<MerchantsColumnProps> = ({
  state,
  onBuyScribe,
  onBuyApothecary,
  onBuyEquipment,
}) => {
  const isMerchantPhase = state.phase === 'MERCHANTS';
  const availableGold = getAvailableGold(state);
  const unspentDice = state.dice.filter((d) => !d.spent);

  const selectedDice = state.selectedMerchantDieIds
    .map((id) => unspentDice.find((d) => d.id === id))
    .filter((d): d is (typeof unspentDice)[number] => Boolean(d));

  const selectedPairSum =
    selectedDice.length === 2
      ? selectedDice[0].value + selectedDice[1].value
      : null;

  const hasSingleDieValue = (val: DieValue) =>
    isMerchantPhase && unspentDice.some((d) => d.value === val);

  const isSingleSelectedMatch = (val: DieValue) =>
    isMerchantPhase &&
    selectedDice.length === 1 &&
    selectedDice[0].value === val;

  const canBuyApothecary = (item: ApothecaryItem) => {
    const eff = getEffectiveApothecaryBonus(item);
    const hasAnyBonus = eff.force + eff.precision + eff.gold > 0;
    return (
      hasAnyBonus &&
      hasSingleDieValue(item.dieValue) &&
      availableGold >= item.cost
    );
  };

  const renderEquipmentCard = (item: GameState['equipment'][number]) => {
    const owned = state.ownedEquipment.includes(item.id);
    const pairAvailable = isMerchantPhase
      ? findPairForEquipmentSum(state, item.sumValue)
      : null;
    const canBuy =
      isMerchantPhase && !owned && Boolean(pairAvailable) && availableGold >= item.cost;
    const isExactSelectedSum =
      isMerchantPhase && !owned && selectedPairSum === item.sumValue;

    return (
      <div
        key={item.id}
        className={`flex ${
          owned || canBuy ? 'pennant-wrap-owned' : 'pennant-wrap-locked'
        }`}
      >
        <button
          type="button"
          disabled={!canBuy}
          onClick={() => canBuy && onBuyEquipment(item.id)}
          title={
            owned
              ? 'Équipement déjà possédé'
              : canBuy
                ? `Acheter ${item.name} pour ${item.cost} Or (somme ${item.sumValue})`
                : `Somme de 2 dés = ${item.sumValue} · Coût : ${item.cost} Or`
          }
          className={`relative flex-1 flex flex-col justify-between text-left p-1.5 rounded-t border-2 transition-all pennant-light pb-3 min-h-[118px] ${
            owned
              ? 'border-[#181614] bg-[#FFFDF7] cursor-default'
              : canBuy
                ? isExactSelectedSum
                  ? 'border-[#245C43] bg-emerald-50 -translate-y-0.5 cursor-pointer'
                  : 'border-[#181614] bg-white hover:bg-amber-50 hover:-translate-y-0.5 cursor-pointer'
                : 'border-[#CFC9BC] bg-[#F7F3E8]/90 text-[#787166] opacity-80 cursor-default'
          }`}
        >
          {/* Top bar: Sum box + Symbol + Cost */}
          <div className="flex items-center justify-between gap-0.5 mb-1">
            <span
              className={`inline-flex items-center justify-center w-5 h-5 text-[11px] font-extrabold rounded border ${
                owned || canBuy
                  ? 'border-[#181614] bg-white text-[#181614]'
                  : 'border-[#C7C1B5] bg-[#FAF6EB] text-[#8C857A]'
              }`}
            >
              {item.sumValue}
            </span>
            <span
              className={owned || canBuy ? 'text-[#181614]' : 'text-[#9B9488]'}
              title={
                item.symbol === 'permanent'
                  ? 'Permanent'
                  : item.symbol === 'cumulative'
                    ? 'Cumulatif (+)'
                    : item.symbol === 'combat'
                      ? 'Combat'
                      : 'Immédiat'
              }
            >
              <EquipmentSymbolIcon symbol={item.symbol} className="w-3.5 h-3.5" />
            </span>
            <span
              className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                owned
                  ? 'bg-[#245C43] text-white'
                  : canBuy
                    ? 'bg-[#181614] text-white'
                    : 'bg-[#8C857A] text-white/90'
              }`}
            >
              {owned ? '✓' : item.cost}
              {!owned && <GoldIcon className="w-2.5 h-2.5" />}
            </span>
          </div>

          {/* Name */}
          <div
            className={`text-center font-hand text-[11px] font-bold uppercase leading-tight mb-1 ${
              owned || canBuy ? 'text-[#181614]' : 'text-[#5A554E]'
            }`}
          >
            {item.name}
          </div>

          {/* Description */}
          <p
            className={`text-[9.5px] leading-snug text-center ${
              owned || canBuy ? 'text-[#2B2825]' : 'text-[#787166]'
            }`}
          >
            {item.description}
          </p>

          {/* Owned hand-drawn ink stamp */}
          {owned && (
            <span className="mt-1 self-center text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded-full border border-[#181614] bg-[#181614] text-[#FFFDF7]">
              Possédé
            </span>
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {/* SCRIBE SANS-VISAGE */}
      <section
        aria-label="Scribe Sans-visage"
        className="sketch-box flex items-stretch overflow-hidden"
      >
        <div className="bg-[#181614] text-[#FFFDF7] px-1.5 py-2 flex items-center justify-center shrink-0">
          <span
            className="font-hand text-xs font-bold uppercase tracking-widest whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            SCRIBE SANS-VISAGE
          </span>
        </div>

        <div className="flex-1 p-2 flex items-center gap-1.5 overflow-x-auto">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 flex-1">
            {state.scribe.map((item) => {
              const hasDie = hasSingleDieValue(item.dieValue);
              const canBuy = hasDie && availableGold >= item.cost;
              const isSelectedMatch = isSingleSelectedMatch(item.dieValue);

              return (
                <button
                  key={item.dieValue}
                  type="button"
                  disabled={!canBuy}
                  onClick={() => canBuy && onBuyScribe(item.dieValue)}
                  className={`flex flex-col justify-between rounded-t border transition-all text-left overflow-hidden ${
                    canBuy
                      ? isSelectedMatch
                        ? 'border-2 border-[#245C43] bg-emerald-50 -translate-y-0.5 shadow-md cursor-pointer'
                        : 'border-2 border-[#181614] bg-white hover:bg-amber-50 hover:-translate-y-0.5 shadow-sm cursor-pointer'
                      : 'border-[#181614]/35 bg-white/85 opacity-85 cursor-default'
                  }`}
                >
                  <div className="p-1 pb-0.5">
                    <div className="flex items-center justify-between gap-0.5 mb-0.5">
                      <DieFaceSvg value={item.dieValue} className="w-4 h-4" />
                      <span className="inline-flex items-center gap-0.5 bg-[#181614] text-white text-[10px] font-bold px-1 rounded tabular-nums">
                        {item.cost}
                        <GoldIcon className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <div className="font-hand text-[10px] font-bold uppercase leading-tight text-center text-[#181614] min-h-[24px] flex items-center justify-center">
                      {item.name}
                    </div>
                    <div className="text-[9px] font-bold uppercase text-center bg-[#181614] text-[#FFFDF7] rounded-sm py-0.5 my-0.5 tracking-wider">
                      Face {FACE_NAMES[item.targetFace]}
                    </div>
                  </div>
                  <div className="pennant-dark py-1.5 pb-2.5 flex items-center justify-center min-h-[34px]">
                    <BonusIconsList bonus={item.bonus} />
                  </div>
                </button>
              );
            })}
          </div>
          <img
            src={`${import.meta.env.BASE_URL}art/scribe.png`}
            alt="Scribe Sans-visage"
            className="ink-art hidden xl:block h-28 w-auto object-contain shrink-0"
          />
        </div>
      </section>

      {/* APOTHICAIRE */}
      <section
        aria-label="Apothicaire"
        className="sketch-box flex items-stretch overflow-hidden"
      >
        <div className="bg-[#181614] text-[#FFFDF7] px-1.5 py-2 flex items-center justify-center shrink-0">
          <span
            className="font-hand text-xs font-bold uppercase tracking-widest whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            APOTHICAIRE
          </span>
        </div>

        <div className="flex-1 p-2 flex items-center gap-1.5 overflow-x-auto">
          <img
            src={`${import.meta.env.BASE_URL}art/apothicaire.png`}
            alt="Apothicaire"
            className="ink-art hidden xl:block h-28 w-auto object-contain shrink-0"
          />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 flex-1">
            {state.apothecary.map((item) => {
              const canBuy = canBuyApothecary(item);
              const isSelectedMatch = isSingleSelectedMatch(item.dieValue);

              return (
                <button
                  key={item.dieValue}
                  type="button"
                  disabled={!canBuy}
                  onClick={() => canBuy && onBuyApothecary(item.dieValue)}
                  className={`flex flex-col justify-between rounded-t border transition-all text-left overflow-hidden ${
                    canBuy
                      ? isSelectedMatch
                        ? 'border-2 border-[#245C43] bg-emerald-50 -translate-y-0.5 shadow-md cursor-pointer'
                        : 'border-2 border-[#181614] bg-white hover:bg-amber-50 hover:-translate-y-0.5 shadow-sm cursor-pointer'
                      : 'border-[#181614]/35 bg-white/85 opacity-85 cursor-default'
                  }`}
                >
                  <div className="p-1 pb-0.5">
                    <div className="flex items-center justify-between gap-0.5 mb-0.5">
                      <DieFaceSvg value={item.dieValue} className="w-4 h-4" />
                      <span className="inline-flex items-center gap-0.5 bg-[#181614] text-white text-[10px] font-bold px-1 rounded tabular-nums">
                        {item.cost}
                        <GoldIcon className="w-2.5 h-2.5" />
                      </span>
                    </div>
                    <div className="font-hand text-[10px] font-bold uppercase leading-tight text-center text-[#181614] min-h-[24px] flex items-center justify-center">
                      {item.name}
                    </div>
                    <div className="text-[8px] font-bold uppercase text-center leading-tight bg-[#181614] text-[#FFFDF7] rounded-sm py-0.5 my-0.5 px-0.5 min-h-[22px] flex items-center justify-center">
                      {item.targetLabel}
                    </div>
                  </div>
                  <div className="pennant-dark py-1.5 pb-2.5 flex items-center justify-center min-h-[34px]">
                    <BonusIconsList
                      bonus={item.bonus}
                      struckIcons={item.struckIcons}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* MARIE-AGNÈS, MARCHANDE ITINÉRANTE */}
      <section
        aria-label="Marie-Agnès, Marchande Itinérante"
        className="sketch-box flex items-stretch overflow-hidden"
      >
        <div className="bg-[#181614] text-[#FFFDF7] px-1.5 py-2 flex items-center justify-center shrink-0">
          <span
            className="font-hand text-xs font-bold uppercase tracking-widest whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            MARIE-AGNÈS, MARCHANDE ITINÉRANTE
          </span>
        </div>

        <div className="flex-1 p-2 flex flex-col gap-2">
          {/* Row 1: Sums 2..6 + Marie-Agnès art */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 items-stretch">
            {state.equipment.slice(0, 5).map(renderEquipmentCard)}
            <div className="hidden lg:flex items-center justify-center">
              <img
                src={`${import.meta.env.BASE_URL}art/marie_agnes.png`}
                alt="Marie-Agnès"
                className="ink-art max-h-32 w-auto object-contain"
              />
            </div>
          </div>

          {/* Row 2: Sums 7..12 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 items-stretch">
            {state.equipment.slice(5, 11).map(renderEquipmentCard)}
          </div>
        </div>
      </section>
    </div>
  );
};
