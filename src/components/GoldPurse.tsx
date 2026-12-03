import React from 'react';
import { getAvailableGold } from '../engine/gameEngine';
import type { GameState } from '../engine/types';
import { GoldIcon } from './QuestIcons';

interface GoldPurseProps {
  state: GameState;
}

/**
 * Renders "MA BOURSE D'OR" with hand-drawn circles grouped in sets of 5:
 * - Spent gold: crossed out circle (⊘)
 * - Available gold: bold black ink circle (○)
 * - Remaining capacity: faint grey circles
 */
export const GoldPurse: React.FC<GoldPurseProps> = ({ state }) => {
  const available = getAvailableGold(state);
  const totalSlots = Math.max(100, Math.ceil((state.goldEarned + 10) / 25) * 25);
  const groupsCount = totalSlots / 5;

  return (
    <section
      aria-label="Ma Bourse d'Or"
      className="sketch-box flex items-stretch overflow-hidden"
    >
      {/* Vertical Ink Title */}
      <div className="bg-[#181614] text-[#FFFDF7] px-1.5 py-2 flex items-center justify-center shrink-0">
        <span
          className="font-hand text-xs font-bold uppercase tracking-widest whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          MA BOURSE D&apos;OR
        </span>
      </div>

      {/* Purse Illustration + Counter */}
      <div className="flex flex-col items-center justify-center px-2.5 py-2 border-r border-[#181614]/20 bg-[#FAF6EB] shrink-0 min-w-[92px]">
        <img
          src={`${import.meta.env.BASE_URL}art/purse.png`}
          alt="Bourse d'Or"
          className="ink-art w-14 h-14 object-contain"
        />
        <div className="flex items-center gap-1 mt-1 px-2 py-0.5 rounded bg-[#181614] text-[#FFFDF7]">
          <GoldIcon className="w-3.5 h-3.5 text-amber-300" />
          <span className="font-bold text-sm tabular-nums">{available}</span>
        </div>
        <span className="text-[10px] text-[#787166] mt-0.5 tabular-nums">
          +{state.goldEarned} / -{state.goldSpent}
        </span>
      </div>

      {/* Circle Grid */}
      <div className="flex-1 p-2 overflow-y-auto max-h-[124px]">
        <div className="flex flex-wrap gap-x-2.5 gap-y-1">
          {Array.from({ length: groupsCount }, (_, gIdx) => (
            <div key={gIdx} className="flex items-center gap-0.5">
              {Array.from({ length: 5 }, (_, cIdx) => {
                const idx = gIdx * 5 + cIdx;
                const isSpent = idx < state.goldSpent;
                const isEarned = idx < state.goldEarned;

                if (isSpent) {
                  return (
                    <svg
                      key={cIdx}
                      viewBox="0 0 14 14"
                      className="w-3 h-3"
                      aria-label="Or dépensé"
                    >
                      <circle
                        cx="7"
                        cy="7"
                        r="5"
                        fill="none"
                        stroke="#787166"
                        strokeWidth="1.4"
                      />
                      <line
                        x1="2.5"
                        y1="11.5"
                        x2="11.5"
                        y2="2.5"
                        stroke="#9B2226"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  );
                }

                if (isEarned) {
                  return (
                    <svg
                      key={cIdx}
                      viewBox="0 0 14 14"
                      className="w-3 h-3"
                      aria-label="Or disponible"
                    >
                      <circle
                        cx="7"
                        cy="7"
                        r="5"
                        fill="#FFF8DC"
                        stroke="#181614"
                        strokeWidth="1.7"
                      />
                    </svg>
                  );
                }

                return (
                  <svg
                    key={cIdx}
                    viewBox="0 0 14 14"
                    className="w-3 h-3"
                    aria-hidden="true"
                  >
                    <circle
                      cx="7"
                      cy="7"
                      r="5"
                      fill="none"
                      stroke="#DDD7CA"
                      strokeWidth="1.1"
                    />
                  </svg>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
