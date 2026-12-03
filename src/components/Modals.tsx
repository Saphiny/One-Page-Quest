import React, { useState } from 'react';
import { BookOpen, Infinity as InfinityIcon, RotateCcw, SlidersHorizontal, Trophy, X } from 'lucide-react';
import {
  getAvailableApothecaryIconTypes,
  getAvailableGold,
} from '../engine/gameEngine';
import {
  COMBINATION_LABELS,
  COMBINATION_ORDER,
  SHEET_PRESETS,
} from '../engine/sheetData';
import type {
  ChestEffectId,
  CombinationId,
  DieValue,
  EquipmentId,
  GameState,
  SheetPresetConfig,
  StatKey,
} from '../engine/types';
import type { ChestActionPayload } from '../engine/gameEngine';
import {
  ChestIcon,
  DieFaceSvg,
  ForceIcon,
  GoldIcon,
  PrecisionIcon,
  SkullIcon,
} from './QuestIcons';

interface ModalBackdropProps {
  children: React.ReactNode;
  onClose?: () => void;
}

const ModalBackdrop: React.FC<ModalBackdropProps> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 bg-[#181614]/65 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
    onClick={onClose}
  >
    <div
      className="sketch-box-parchment w-full max-w-lg p-5 relative max-h-[90vh] overflow-y-auto"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

/* ============================================================================
   1. CHEST REWARD MODAL (Critical Victory)
   ============================================================================ */
export const ChestModal: React.FC<{
  state: GameState;
  onResolve: (payload: ChestActionPayload) => void;
}> = ({ state, onResolve }) => {
  const chest = state.pendingChest;
  const [selectedCombos, setSelectedCombos] = useState<CombinationId[]>([]);

  if (state.phase !== 'CHEST_REWARD' || !chest) return null;

  // Boss Chest: choose one of the 3 Sbire chests of that Act
  if (chest.choosingSbireForAct) {
    const actSbires = state.enemies.filter(
      (e) => e.act === chest.choosingSbireForAct && e.type === 'sbire'
    );
    return (
      <ModalBackdrop>
        <div className="ink-banner text-center text-base font-bold py-1.5 px-3 mb-3 flex items-center justify-center gap-2">
          <ChestIcon className="w-4 h-4" />
          COFFRE DE BOSS — ACTE {chest.choosingSbireForAct}
        </div>
        <p className="text-sm text-[#3A3632] mb-3">
          Victoire Critique ! Choisissez le contenu du Coffre d&apos;un Sbire de
          l&apos;Acte {chest.choosingSbireForAct} :
        </p>
        <div className="space-y-2">
          {actSbires.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() =>
                onResolve({ chosenSbireEffect: s.chestEffectId as ChestEffectId })
              }
              className="w-full text-left p-3 rounded-md border-2 border-[#181614] bg-white hover:bg-amber-50 cursor-pointer flex items-center gap-2.5"
            >
              <ChestIcon className="w-5 h-5 text-[#9A6D08] shrink-0" />
              <div>
                <div className="font-bold text-xs uppercase text-[#787166]">
                  {s.name} ({s.baseThreshold}+)
                </div>
                <div className="text-sm font-medium text-[#181614]">
                  {s.chestDescription}
                </div>
              </div>
            </button>
          ))}
        </div>
      </ModalBackdrop>
    );
  }

  const toggleCombo = (id: CombinationId, maxSelect: number) => {
    setSelectedCombos((prev) => {
      if (prev.includes(id)) return prev.filter((c) => c !== id);
      if (prev.length >= maxSelect) return prev;
      return [...prev, id];
    });
  };

  return (
    <ModalBackdrop>
      <div className="ink-banner text-center text-base font-bold py-1.5 px-3 mb-3 flex items-center justify-center gap-2">
        <ChestIcon className="w-4 h-4" />
        VICTOIRE CRITIQUE — COFFRE !
      </div>

      {/* Act 1 Sbire 1: +1 Or to any Face */}
      {chest.effectId === 'act1_s1_face_gold' && (
        <div>
          <p className="text-sm mb-3">
            Ajoutez <strong>+1 Or</strong> à une Face de votre choix :
          </p>
          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3, 4, 5, 6] as DieValue[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => onResolve({ face: f })}
                className="p-2.5 rounded border-2 border-[#181614] bg-white hover:bg-amber-50 flex flex-col items-center gap-1 cursor-pointer"
              >
                <DieFaceSvg value={f} className="w-9 h-9" />
                <span className="text-xs font-bold">
                  Or actuel : {state.faces[f].gold} → {Math.min(20, state.faces[f].gold + 1)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Act 1 Sbire 2: +2 Or (or Force) to 2 different Combos with 0 in that stat */}
      {chest.effectId === 'act1_s2_two_combos_zero_stat' && (() => {
        const statKey = state.act1S2Stat;
        const label = statKey === 'gold' ? 'Or' : 'Force';
        const eligible = COMBINATION_ORDER.filter(
          (id) => state.combinations[id][statKey] === 0
        );
        const required = Math.min(2, eligible.length);
        return (
          <div>
            <p className="text-sm mb-3">
              Sélectionnez <strong>{required}</strong> Combinaison(s) ne
              possédant aucun <strong>{label}</strong> pour leur ajouter{' '}
              <strong>+2 {label}</strong> :
            </p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {eligible.map((id) => {
                const active = selectedCombos.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleCombo(id, required)}
                    className={`p-2 rounded border-2 text-sm font-bold cursor-pointer ${
                      active
                        ? 'bg-[#181614] text-amber-300 border-[#181614]'
                        : 'bg-white text-[#181614] border-[#181614]/40 hover:border-[#181614]'
                    }`}
                  >
                    {COMBINATION_LABELS[id]} (0 → +2 {label})
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={selectedCombos.length !== required}
              onClick={() => onResolve({ combos: selectedCombos })}
              className="w-full py-2 rounded bg-[#181614] text-white font-bold uppercase text-sm disabled:opacity-40 cursor-pointer"
            >
              Valider le Coffre
            </button>
          </div>
        );
      })()}

      {/* Act 1 Sbire 3: Roll 1 die -> add that much Force to any Combo */}
      {chest.effectId === 'act1_s3_roll_combo_force' && (
        <div>
          <div className="flex items-center justify-center gap-3 mb-3 p-3 bg-white rounded border border-[#181614]">
            <DieFaceSvg value={chest.rolledDice?.[0] ?? 1} className="w-12 h-12" />
            <div className="text-sm">
              Résultat du dé :{' '}
              <strong className="text-lg">+{chest.rolledDice?.[0] ?? 1} Force</strong>
              <div className="text-xs text-[#787166]">
                Choisissez la Combinaison à améliorer :
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {COMBINATION_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onResolve({ combo: id })}
                className="p-2 rounded border-2 border-[#181614] bg-white hover:bg-amber-50 text-xs font-bold cursor-pointer flex justify-between"
              >
                <span>{COMBINATION_LABELS[id]}</span>
                <span>Force : {state.combinations[id].force}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Instant / Automatic chests (Act 2 S1, S2, S3 & Act 3 S1, S2, S3) */}
      {[
        'act2_s1_roll2_gold',
        'act2_s2_even_faces_force3',
        'act2_s3_even_faces_gold1',
        'act3_s1_next_combat_rerolls3',
        'act3_s2_unused_reroll_gold5',
        'act3_s3_absent_faces_precision1',
      ].includes(chest.effectId) && (
        <div className="text-center space-y-3">
          {chest.effectId === 'act2_s1_roll2_gold' && chest.rolledDice && (
            <div className="flex items-center justify-center gap-3">
              <DieFaceSvg value={chest.rolledDice[0]} className="w-12 h-12" />
              <span className="font-bold text-lg">+</span>
              <DieFaceSvg value={chest.rolledDice[1]} className="w-12 h-12" />
              <span className="font-bold text-lg">
                = +{chest.rolledDice[0] + chest.rolledDice[1]} Or !
              </span>
            </div>
          )}
          {chest.effectId === 'act2_s2_even_faces_force3' && (
            <p className="text-sm">
              Les Faces <strong>2, 4 et 6</strong> gagnent <strong>+3 Force</strong> !
            </p>
          )}
          {chest.effectId === 'act2_s3_even_faces_gold1' && (
            <p className="text-sm">
              Les Faces <strong>2, 4 et 6</strong> gagnent <strong>+1 Or</strong> !
            </p>
          )}
          {chest.effectId === 'act3_s1_next_combat_rerolls3' && (
            <p className="text-sm">
              Vous débloquez <strong>+3 Relances</strong> (les 3 cases grisées)
              pour votre prochain combat !
            </p>
          )}
          {chest.effectId === 'act3_s2_unused_reroll_gold5' && (
            <p className="text-sm">
              {chest.unusedRerollsFromCombat} relance(s) inutilisée(s) × 5 ={' '}
              <strong>+{chest.unusedRerollsFromCombat * 5} Or</strong> !
            </p>
          )}
          {chest.effectId === 'act3_s3_absent_faces_precision1' && (
            <p className="text-sm">
              Faces absentes de votre combinaison (
              {([1, 2, 3, 4, 5, 6] as DieValue[])
                .filter((v) => !chest.usedFaceValuesInCombat.includes(v))
                .join(', ') || 'aucune'}
              ) : <strong>+1 Précision</strong> chacune !
            </p>
          )}
          <button
            type="button"
            onClick={() => onResolve({})}
            className="w-full py-2.5 rounded bg-[#181614] text-white font-hand text-base font-bold uppercase tracking-wide hover:bg-[#3A3632] cursor-pointer"
          >
            Récupérer le Coffre
          </button>
        </div>
      )}
    </ModalBackdrop>
  );
};

/* ============================================================================
   2. BOSS 1 PENALTY MODAL (Strike 1 icon on each Apothecary item)
   ============================================================================ */
export const Boss1PenaltyModal: React.FC<{
  state: GameState;
  onStrike: (dieValue: DieValue, stat: StatKey) => void;
}> = ({ state, onStrike }) => {
  if (state.phase !== 'BOSS1_PENALTY' || !state.pendingBoss1Penalty) {
    return null;
  }

  return (
    <ModalBackdrop>
      <div className="ink-banner text-center text-base font-bold py-1.5 px-3 mb-3 flex items-center justify-center gap-2">
        <SkullIcon className="w-4 h-4" />
        POUVOIR DU BOSS ACTE 1
      </div>
      <p className="text-sm text-[#3A3632] mb-3">
        Sans Victoire critique, choisissez <strong>1 icône à rayer</strong> sur
        chacun des articles restants de l&apos;Apothicaire :
      </p>
      <div className="space-y-2">
        {state.pendingBoss1Penalty.remainingDieValues.map((dv) => {
          const item = state.apothecary.find((a) => a.dieValue === dv)!;
          const types = getAvailableApothecaryIconTypes(item);
          return (
            <div
              key={dv}
              className="p-2.5 rounded border border-[#181614] bg-white flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <DieFaceSvg value={dv} className="w-6 h-6" />
                <div>
                  <div className="font-bold text-xs">{item.name}</div>
                  <div className="text-[10px] text-[#787166]">
                    {item.targetLabel}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {types.map((stat) => (
                  <button
                    key={stat}
                    type="button"
                    onClick={() => onStrike(dv, stat)}
                    className="px-2 py-1 rounded border border-[#9B2226] bg-red-50 hover:bg-[#9B2226] hover:text-white text-[#9B2226] text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Rayer
                    {stat === 'force' && <ForceIcon className="w-3.5 h-3.5" />}
                    {stat === 'precision' && (
                      <PrecisionIcon className="w-3.5 h-3.5" />
                    )}
                    {stat === 'gold' && <GoldIcon className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </ModalBackdrop>
  );
};

/* ============================================================================
   3. VICTORY & DEFEAT MODALS (Mode Infini & Roguelite Legacy)
   ============================================================================ */
export const EndGameModal: React.FC<{
  state: GameState;
  onEnterInfinite: () => void;
  onNewGame: (inheritedEquipmentId?: EquipmentId) => void;
}> = ({ state, onEnterInfinite, onNewGame }) => {
  const [legacyChoice, setLegacyChoice] = useState<EquipmentId | undefined>(
    state.ownedEquipment[0]
  );

  if (state.phase !== 'VICTORY' && state.phase !== 'DEFEAT') return null;

  const isVictory = state.phase === 'VICTORY';

  return (
    <ModalBackdrop>
      <div className="ink-banner text-center text-lg font-bold py-2 px-3 mb-4 flex items-center justify-center gap-2">
        {isVictory ? (
          <>
            <Trophy className="w-5 h-5 text-amber-300" />
            VICTOIRE !
          </>
        ) : (
          <>
            <SkullIcon className="w-5 h-5 text-red-400" />
            DÉFAITE CONTRE LE BOSS
          </>
        )}
      </div>

      {isVictory ? (
        <div className="space-y-4 text-center">
          <p className="text-sm text-[#3A3632]">
            Félicitations ! Vous avez triomphé des 3 Actes de{' '}
            <strong>One Page Quest</strong> avec{' '}
            <strong>{getAvailableGold(state)} Or</strong> en bourse et{' '}
            <strong>{state.ownedEquipment.length}</strong> équipement(s).
          </p>
          <div className="p-3 rounded border border-[#181614]/30 bg-white text-xs text-left space-y-1">
            <div className="font-bold uppercase text-[#787166]">Mode Infini</div>
            <p>
              Gommez les résultats de combat, ignorez l&apos;Acte 1 et reprenez
              à l&apos;Acte 2 avec tous les seuils de Puissance{' '}
              <strong>multipliés par 10</strong> (
              {200 * Math.pow(10, state.infiniteLoop + 1)}+ →{' '}
              {2000 * Math.pow(10, state.infiniteLoop + 1)}+).
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={onEnterInfinite}
              className="flex-1 py-2.5 px-4 rounded bg-[#181614] text-amber-300 font-hand text-base font-bold uppercase tracking-wide hover:bg-[#3A3632] cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <InfinityIcon className="w-5 h-5" />
              Mode Infini (×{Math.pow(10, state.infiniteLoop + 1)})
            </button>
            <button
              type="button"
              onClick={() => onNewGame()}
              className="py-2.5 px-4 rounded border-2 border-[#181614] bg-white hover:bg-amber-50 font-bold text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Nouvelle Partie
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-[#3A3632] text-center">
            Vous avez succombé face au Boss. Conformément aux règles, vous pouvez
            retenter votre chance sur la même feuille en{' '}
            <strong>conservant 1 équipement de votre choix</strong> !
          </p>

          {state.ownedEquipment.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase text-[#787166]">
                Choisissez votre héritage (optionnel) :
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {state.ownedEquipment.map((id) => {
                  const eq = state.equipment.find((e) => e.id === id);
                  if (!eq) return null;
                  const active = legacyChoice === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLegacyChoice(id)}
                      className={`p-2 rounded border-2 text-left text-xs cursor-pointer ${
                        active
                          ? 'bg-[#181614] text-amber-300 border-[#181614]'
                          : 'bg-white text-[#181614] border-[#181614]/35 hover:border-[#181614]'
                      }`}
                    >
                      <div className="font-bold">{eq.name}</div>
                      <div className="text-[10px] opacity-80">
                        {eq.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            {state.ownedEquipment.length > 0 && (
              <button
                type="button"
                onClick={() => onNewGame(legacyChoice)}
                className="flex-1 py-2.5 px-4 rounded bg-[#181614] text-amber-300 font-hand text-base font-bold uppercase hover:bg-[#3A3632] cursor-pointer"
              >
                Recommencer avec l&apos;Héritage
              </button>
            )}
            <button
              type="button"
              onClick={() => onNewGame()}
              className="flex-1 py-2.5 px-4 rounded border-2 border-[#181614] bg-white hover:bg-amber-50 font-bold text-sm cursor-pointer"
            >
              Nouvelle Partie vierge
            </button>
          </div>
        </div>
      )}
    </ModalBackdrop>
  );
};

/* ============================================================================
   4. RULES REFERENCE MODAL
   ============================================================================ */
export const RulesModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between mb-3">
        <div className="ink-banner text-sm font-bold py-1 px-3 inline-flex items-center gap-2">
          <BookOpen className="w-4 h-4" />
          RAPPEL DES RÈGLES — ONE PAGE QUEST
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded hover:bg-[#181614]/10 cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-3 text-xs leading-relaxed text-[#2A2724]">
        <div>
          <h3 className="font-bold uppercase text-[#181614] mb-0.5">
            1. Combattre &amp; Combinaisons
          </h3>
          <p>
            Lancez 5 dés et utilisez vos Relances pour former la meilleure
            Combinaison valide : <strong>Paire</strong> (2 identiques),{' '}
            <strong>Double Paire</strong> (2 paires différentes),{' '}
            <strong>Brelan</strong> (3 identiques), <strong>Parité</strong> (5
            dés tous pairs avec 2, 4, 6 ou tous impairs avec 1, 3, 5),{' '}
            <strong>Full</strong> (Brelan + Paire), <strong>Carré</strong> (4
            identiques), <strong>Quintuple</strong> (5 identiques). Seuls les
            dés de la Combinaison comptent.
          </p>
        </div>

        <div>
          <h3 className="font-bold uppercase text-[#181614] mb-0.5">
            2. Calcul de Puissance &amp; Arrondi critique
          </h3>
          <p>
            <strong>Puissance = Force totale (arrondie) × Précision totale</strong>
            . À partir de <strong>20</strong>, la Force totale est toujours
            arrondie à la dizaine inférieure avant la multiplication (ex.{' '}
            <code>26 → 20</code>, <code>39 → 30</code>). Aucune Face ni
            Combinaison ne peut dépasser <strong>20</strong> dans une
            statistique.
          </p>
        </div>

        <div>
          <h3 className="font-bold uppercase text-[#181614] mb-0.5">
            3. Résultat du Combat
          </h3>
          <ul className="list-disc pl-4 space-y-0.5">
            <li>
              <strong>Défaite (Sbire)</strong> : Or des Faces + Combinaison,{' '}
              <strong>3 dés</strong> pour les Marchands. (Défaite contre un Boss
              = Fin de partie).
            </li>
            <li>
              <strong>Victoire (≥ Seuil)</strong> : <strong>+3 Or</strong> par
              Relance inutilisée + Or des Faces &amp; Combinaison,{' '}
              <strong>4 dés</strong> pour les Marchands.
            </li>
            <li>
              <strong>Victoire Critique (≥ 2 × Seuil)</strong> : idem +{' '}
              <strong>contenu du Coffre</strong> + <strong>5 dés</strong> pour
              les Marchands.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold uppercase text-[#181614] mb-0.5">
            4. Visiter les Marchands
          </h3>
          <p>
            Vos Relances inutilisées en combat peuvent relancer les dés de
            Marchands ! Placez <strong>1 dé</strong> chez le Scribe ou
            l&apos;Apothicaire (achetable plusieurs fois), ou associez{' '}
            <strong>2 dés</strong> (somme 2 à 12) chez Marie-Agnès (équipements
            uniques).
          </p>
        </div>
      </div>
    </ModalBackdrop>
  );
};

/* ============================================================================
   5. SHEET PRESET / SEED EDITOR MODAL
   ============================================================================ */
export const SheetEditorModal: React.FC<{
  open: boolean;
  currentPresetId: string;
  onClose: () => void;
  onApplyPreset: (preset: SheetPresetConfig) => void;
}> = ({ open, currentPresetId, onClose, onApplyPreset }) => {
  const [selectedId, setSelectedId] = useState(currentPresetId);

  if (!open) return null;

  const chosen =
    SHEET_PRESETS.find((p) => p.id === selectedId) ?? SHEET_PRESETS[0];

  return (
    <ModalBackdrop onClose={onClose}>
      <div className="flex items-center justify-between mb-3">
        <div className="ink-banner text-sm font-bold py-1 px-3 inline-flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          ÉDITER LA FEUILLE / CODE DE PARTIE
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded hover:bg-[#181614]/10 cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-[#3A3632] mb-3">
        Choisissez le modèle de feuille d&apos;aventure (une nouvelle partie
        sera lancée avec ces valeurs initiales et coûts marchands) :
      </p>

      <div className="space-y-2 mb-4">
        {SHEET_PRESETS.map((preset) => {
          const active = selectedId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setSelectedId(preset.id)}
              className={`w-full text-left p-3 rounded border-2 transition-all cursor-pointer ${
                active
                  ? 'border-[#181614] bg-amber-50 shadow-sm'
                  : 'border-[#181614]/30 bg-white hover:border-[#181614]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[#181614]">
                  {preset.label}
                </span>
                <span className="text-[10px] font-mono bg-[#181614] text-white px-1.5 py-0.5 rounded">
                  {preset.code}
                </span>
              </div>
              <p className="text-xs text-[#3A3632] mt-1">{preset.description}</p>
            </button>
          );
        })}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-2 rounded border border-[#181614]/40 text-xs font-semibold cursor-pointer"
        >
          Annuler
        </button>
        <button
          type="button"
          onClick={() => {
            onApplyPreset(chosen);
            onClose();
          }}
          className="px-4 py-2 rounded bg-[#181614] text-white text-xs font-bold uppercase cursor-pointer hover:bg-[#3A3632]"
        >
          Appliquer &amp; Nouvelle Partie
        </button>
      </div>
    </ModalBackdrop>
  );
};
