import React from 'react';
import { COMBINATION_LABELS, COMBINATION_ORDER } from '../engine/sheetData';
import type { CombinationId, DieValue, GameState } from '../engine/types';
import {
  DieFaceSvg,
  ForceIcon,
  GoldIcon,
  PrecisionIcon,
} from './QuestIcons';
import { TallyCell } from './TallyCell';

interface StatsTablesProps {
  state: GameState;
  activeCombinationId?: CombinationId | null;
  highlightedFaces?: DieValue[];
}

const COMBO_MINI_DICE: Record<CombinationId, DieValue[]> = {
  paire: [2, 2],
  double_paire: [2, 2, 5, 5],
  brelan: [3, 3, 3],
  parite: [1, 3, 5],
  full: [4, 4, 4, 2, 2],
  carre: [6, 6, 6, 6],
  quintuple: [5, 5, 5, 5, 5],
};

export const StatsTables: React.FC<StatsTablesProps> = ({
  state,
  activeCombinationId,
  highlightedFaces = [],
}) => {
  const faces: DieValue[] = [1, 2, 3, 4, 5, 6];

  return (
    <aside className="flex flex-col gap-3">
      {/* Hero Card: Mercenaire */}
      <div className="flex flex-col items-center">
        <div className="w-full flex justify-center -mb-2">
          <img
            src={`${import.meta.env.BASE_URL}art/hero_mercenaire.png`}
            alt="Héros Mercenaire"
            className="ink-art h-28 object-contain"
          />
        </div>
        <div className="sketch-box w-full px-3 py-2 text-center">
          <p className="text-xs leading-snug text-[#181614]">
            <strong className="font-bold">Mercenaire :</strong> Commencez la
            partie avec <strong>25</strong>{' '}
            <GoldIcon className="w-3.5 h-3.5 inline -mt-0.5 text-[#181614]" />{' '}
            supplémentaires dans votre Bourse.
          </p>
        </div>
      </div>

      {/* VALEURS DE FACES */}
      <section aria-label="Valeurs de Faces">
        <div className="ink-banner text-center text-sm font-bold py-1 px-2 mb-1.5">
          VALEURS DE FACES
        </div>

        <div className="grid grid-cols-[44px_1fr_1fr_1fr] items-center mb-1">
          <div />
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Force"
            >
              <ForceIcon className="w-4 h-4" />
            </span>
          </div>
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Précision"
            >
              <PrecisionIcon className="w-4 h-4" />
            </span>
          </div>
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Or"
            >
              <GoldIcon className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="sketch-box overflow-hidden divide-y divide-[#181614]">
          {faces.map((face) => {
            const stats = state.faces[face];
            const isHighlighted = highlightedFaces.includes(face);
            const justChanged =
              state.lastChangedKey === `face-${face}` ||
              state.lastChangedKey === 'faces';
            return (
              <div
                key={face}
                className={`grid grid-cols-[44px_1fr_1fr_1fr] divide-x divide-[#181614] transition-colors ${
                  isHighlighted ? 'bg-amber-50/90' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-center p-1 bg-[#FAF6EB]">
                  <DieFaceSvg
                    value={face}
                    className="w-8 h-8"
                    inverted={isHighlighted}
                  />
                </div>
                <TallyCell
                  value={stats.force}
                  highlight={justChanged}
                  label={`Face ${face} — Force`}
                />
                <TallyCell
                  value={stats.precision}
                  highlight={justChanged}
                  label={`Face ${face} — Précision`}
                />
                <TallyCell
                  value={stats.gold}
                  highlight={justChanged}
                  label={`Face ${face} — Or`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* VALEURS DE COMBINAISONS */}
      <section aria-label="Valeurs de Combinaisons">
        <div className="ink-banner text-center text-sm font-bold py-1 px-2 mb-1.5">
          VALEURS DE COMBINAISONS
        </div>

        <div className="grid grid-cols-[62px_1fr_1fr_1fr] items-center mb-1">
          <div />
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Force"
            >
              <ForceIcon className="w-4 h-4" />
            </span>
          </div>
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Précision"
            >
              <PrecisionIcon className="w-4 h-4" />
            </span>
          </div>
          <div className="flex justify-center">
            <span
              className="inline-flex items-center justify-center w-7 h-7 rounded bg-[#181614] text-[#FFFDF7]"
              title="Or"
            >
              <GoldIcon className="w-4 h-4" />
            </span>
          </div>
        </div>

        <div className="sketch-box overflow-hidden divide-y divide-[#181614]">
          {COMBINATION_ORDER.map((comboId) => {
            const stats = state.combinations[comboId];
            const isSelected = activeCombinationId === comboId;
            const justChanged =
              state.lastChangedKey === `combo-${comboId}` ||
              state.lastChangedKey === 'combos';
            return (
              <div
                key={comboId}
                className={`grid grid-cols-[62px_1fr_1fr_1fr] divide-x divide-[#181614] transition-colors ${
                  isSelected ? 'bg-amber-100/80' : 'bg-white'
                }`}
              >
                <div
                  className={`flex flex-col items-center justify-center px-1 py-1 text-center ${
                    isSelected
                      ? 'bg-[#181614] text-[#FFFDF7]'
                      : 'bg-[#FAF6EB] text-[#181614]'
                  }`}
                >
                  <span className="font-hand text-[11px] font-bold uppercase leading-tight tracking-wide">
                    {COMBINATION_LABELS[comboId]}
                  </span>
                  <div className="flex flex-wrap justify-center gap-0.5 mt-0.5 max-w-[54px]">
                    {COMBO_MINI_DICE[comboId].map((v, i) => (
                      <DieFaceSvg
                        key={i}
                        value={v}
                        className="w-3 h-3"
                        inverted={isSelected}
                      />
                    ))}
                  </div>
                </div>
                <TallyCell
                  value={stats.force}
                  highlight={justChanged}
                  label={`${COMBINATION_LABELS[comboId]} — Force`}
                />
                <TallyCell
                  value={stats.precision}
                  highlight={justChanged}
                  label={`${COMBINATION_LABELS[comboId]} — Précision`}
                />
                <TallyCell
                  value={stats.gold}
                  highlight={justChanged}
                  label={`${COMBINATION_LABELS[comboId]} — Or`}
                />
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
};
