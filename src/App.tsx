import { useEffect, useMemo, useState } from 'react';
import { BookOpen, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { ActsColumn } from './components/ActsColumn';
import { DiceTrayBar } from './components/DiceTrayBar';
import { GoldPurse } from './components/GoldPurse';
import { MerchantsColumn } from './components/MerchantsColumn';
import {
  Boss1PenaltyModal,
  ChestModal,
  EndGameModal,
  RulesModal,
  SheetEditorModal,
} from './components/Modals';
import { StatsTables } from './components/StatsTables';
import {
  assignSetupBonus,
  buyApothecaryItem,
  buyEquipmentItem,
  buyScribeItem,
  calculateCombatPreview,
  chooseBoss3Option,
  confirmSetup,
  createInitialGameState,
  detectValidCombinations,
  enterInfiniteMode,
  finishMerchantsPhase,
  resolveBoss1Strike,
  resolveChestAction,
  resolveCombat,
  selectCombination,
  toggleDieLock,
  toggleMerchantDieSelection,
  toggleSerpentBoost,
  useCombatReroll,
  useMerchantReroll,
} from './engine/gameEngine';
import { OFFICIAL_SHEET_PRESET, SHEET_PRESETS } from './engine/sheetData';
import type {
  DieValue,
  EquipmentId,
  GameState,
  SheetPresetConfig,
} from './engine/types';

const STORAGE_KEY = 'one-page-quest-save-v1';

function loadSavedState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      if (parsed && parsed.faces && parsed.combinations && parsed.enemies) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt localStorage
  }
  return createInitialGameState(OFFICIAL_SHEET_PRESET);
}

export default function App() {
  const [state, setState] = useState<GameState>(loadSavedState);
  const [rollAnimKey, setRollAnimKey] = useState(0);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);

  // Persist to localStorage automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Auto-select the best valid combination when entering combat or after reroll
  useEffect(() => {
    if (state.phase !== 'COMBAT') return;
    const valid = detectValidCombinations(state.dice);
    if (valid.length === 0) return;
    if (
      state.selectedCombinationKey &&
      valid.some((c) => c.key === state.selectedCombinationKey)
    ) {
      return;
    }
    const best = valid
      .map((c) => calculateCombatPreview(state, c))
      .sort((a, b) => b.finalPower - a.finalPower)[0];
    if (best) {
      setState((prev) => selectCombination(prev, best.combination.key));
    }
  }, [state.phase, state.dice, state.selectedCombinationKey, state]);

  const activePreview = useMemo(() => {
    if (state.phase !== 'COMBAT' || !state.selectedCombinationKey) return null;
    const valid = detectValidCombinations(state.dice);
    const chosen = valid.find((c) => c.key === state.selectedCombinationKey);
    if (!chosen) return null;
    return calculateCombatPreview(state, chosen);
  }, [state]);

  const highlightedFaces: DieValue[] = useMemo(() => {
    if (state.phase === 'COMBAT' && activePreview) {
      return Array.from(
        new Set(
          activePreview.combination.usedIndices.map((i) => state.dice[i].value)
        )
      );
    }
    return [];
  }, [state.phase, state.dice, activePreview]);

  const currentPreset =
    SHEET_PRESETS.find((p) => p.id === state.presetId) ?? OFFICIAL_SHEET_PRESET;

  const handleNewGame = (
    inheritedEquipmentId?: EquipmentId,
    preset: SheetPresetConfig = currentPreset
  ) => {
    setState(createInitialGameState(preset, inheritedEquipmentId));
    setRollAnimKey((k) => k + 1);
  };

  const handleCombatReroll = () => {
    setState((prev) => useCombatReroll(prev));
    setRollAnimKey((k) => k + 1);
  };

  const handleMerchantReroll = () => {
    setState((prev) => useMerchantReroll(prev));
    setRollAnimKey((k) => k + 1);
  };

  const handleConfirmSetup = () => {
    setState((prev) => confirmSetup(prev));
    setRollAnimKey((k) => k + 1);
  };

  const handleFinishMerchants = () => {
    setState((prev) => finishMerchantsPhase(prev));
    setRollAnimKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#181614] text-[#FFFDF7] px-4 py-2 border-b-2 border-[#181614]">
        <div className="max-w-[1620px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-lg sm:text-xl font-black tracking-wider uppercase text-[#FFFDF7]">
              ONE PAGE QUEST
            </h1>
            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-[#FFFDF7] text-[#181614]">
              Niveau : Aventurier
            </span>
            <span className="hidden md:inline text-[11px] font-mono text-[#CFC9BC]">
              Code : {state.sheetCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded border border-[#FFFDF7]/25 bg-white/5 text-[11px] text-[#E6E0D4] divide-x divide-[#FFFDF7]/20">
              <button
                type="button"
                onClick={() => setRulesOpen(true)}
                className="px-2 py-1 hover:bg-white/10 hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Consulter les règles de référence"
              >
                <BookOpen className="w-3 h-3 opacity-80" />
                <span>Règles</span>
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(true)}
                className="px-2 py-1 hover:bg-white/10 hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                title="Éditer la feuille ou changer de Seed"
              >
                <SlidersHorizontal className="w-3 h-3 opacity-80" />
                <span>Éditer Seed</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleNewGame()}
              className="px-2.5 py-1.5 rounded bg-amber-400 text-[#181614] hover:bg-amber-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Nouvelle Partie
            </button>
          </div>
        </div>
      </header>

      {/* Main Sheet Container */}
      <main className="flex-1 max-w-[1620px] w-full mx-auto px-3 sm:px-4 py-3 flex flex-col gap-3">
        {/* Sticky Interactive Dice Tray & Live Calculator */}
        <DiceTrayBar
          state={state}
          rollAnimKey={rollAnimKey}
          activePreview={activePreview}
          onAssignSetup={(dieId, stat) =>
            setState((prev) => assignSetupBonus(prev, dieId, stat))
          }
          onConfirmSetup={handleConfirmSetup}
          onToggleLock={(dieId) =>
            setState((prev) => toggleDieLock(prev, dieId))
          }
          onToggleSerpent={(dieId) =>
            setState((prev) => toggleSerpentBoost(prev, dieId))
          }
          onCombatReroll={handleCombatReroll}
          onSelectCombo={(key) =>
            setState((prev) => selectCombination(prev, key))
          }
          onResolveCombat={() => setState((prev) => resolveCombat(prev))}
          onToggleMerchantDie={(dieId) =>
            setState((prev) => toggleMerchantDieSelection(prev, dieId))
          }
          onMerchantReroll={handleMerchantReroll}
          onFinishMerchants={handleFinishMerchants}
        />

        {/* Single-Page Adventure Sheet (3 Columns on Desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* Left Column: Hero + Valeurs de Faces + Valeurs de Combinaisons */}
          <div className="lg:col-span-3">
            <StatsTables
              state={state}
              activeCombinationId={activePreview?.combination.id ?? null}
              highlightedFaces={highlightedFaces}
            />
          </div>

          {/* Center Column: Acts 1, 2, 3 */}
          <div className="lg:col-span-4">
            <ActsColumn
              state={state}
              activePreview={activePreview}
              onChooseBoss3={(choice) =>
                setState((prev) => chooseBoss3Option(prev, choice))
              }
            />
          </div>

          {/* Right Column: Gold Purse + Scribe + Apothecary + Marie-Agnès + Credits */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <GoldPurse state={state} />
            <MerchantsColumn
              state={state}
              onBuyScribe={(dv) => setState((prev) => buyScribeItem(prev, dv))}
              onBuyApothecary={(dv) =>
                setState((prev) => buyApothecaryItem(prev, dv))
              }
              onBuyEquipment={(id) =>
                setState((prev) => buyEquipmentItem(prev, id))
              }
            />

            {/* Sheet Footer Credits matching original */}
            <footer className="sketch-box-parchment px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3A3632]">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-xs border-2 border-[#181614] px-2 py-0.5 bg-white">
                  ONE PAGE QUEST
                </span>
                <span>Solo · 10+ · 45&apos;</span>
              </div>
              <div className="text-right leading-tight">
                Créé par <strong>Léandre Proust</strong> · Illustrations{' '}
                <strong>Oleksandr Zamorulko</strong> · Graphisme{' '}
                <strong>Clément Proust</strong>
              </div>
            </footer>
          </div>
        </div>
      </main>

      {/* Interactive Modals */}
      <ChestModal
        state={state}
        onResolve={(payload) =>
          setState((prev) => resolveChestAction(prev, payload))
        }
      />
      <Boss1PenaltyModal
        state={state}
        onStrike={(dv, stat) =>
          setState((prev) => resolveBoss1Strike(prev, dv, stat))
        }
      />
      <EndGameModal
        state={state}
        onEnterInfinite={() => {
          setState((prev) => enterInfiniteMode(prev));
          setRollAnimKey((k) => k + 1);
        }}
        onNewGame={(inherited) => handleNewGame(inherited)}
      />
      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
      <SheetEditorModal
        open={editorOpen}
        currentPresetId={state.presetId}
        onClose={() => setEditorOpen(false)}
        onApplyPreset={(preset) => handleNewGame(undefined, preset)}
      />
    </div>
  );
}
