"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Info,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Heart,
  Send,
  Trash2,
  HelpCircle,
  Eye,
} from "lucide-react";
import useGameStore from "@/store/gameStore";
import type { DFALevel, DFAState } from "@/store/gameStore";

function TransitionTable({ level }: { level: DFALevel }) {
  return (
    <details className="group">
      <summary className="text-cyan-500/70 font-mono text-[11px] cursor-pointer hover:text-cyan-400 select-none list-none flex items-center gap-1.5 py-2">
        <span className="group-open:hidden text-[10px]">▸</span>
        <span className="hidden group-open:inline text-[10px]">▾</span>
        Formal DFA Definition
      </summary>
      <div className="mt-1 mb-3 space-y-3 bg-zinc-950/50 rounded-xl p-3 border border-zinc-800/50">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-mono text-zinc-400">
          <div><span className="text-zinc-600">Q:</span> {"{"}{level.states.map((s: DFAState) => s.id).join(", ")}{"}"}</div>
          <div><span className="text-zinc-600">Σ:</span> {"{"}{level.alphabet.join(", ")}{"}"}</div>
          <div><span className="text-zinc-600">q₀:</span> {level.startState}</div>
          <div><span className="text-zinc-600">F:</span> {"{"}{level.acceptStates.join(", ")}{"}"}</div>
        </div>
        <div className="overflow-hidden rounded-lg border border-zinc-800/60">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-zinc-800/30">
                <th className="font-mono text-[10px] text-zinc-500 px-2.5 py-1.5 text-left font-medium">δ</th>
                <th className="font-mono text-[10px] text-zinc-500 px-2.5 py-1.5 text-center font-medium">0</th>
                <th className="font-mono text-[10px] text-zinc-500 px-2.5 py-1.5 text-center font-medium">1</th>
              </tr>
            </thead>
            <tbody>
              {level.states.map((s: DFAState) => (
                <tr key={s.id} className="border-t border-zinc-800/30">
                  <td className="font-mono text-[11px] text-zinc-300 px-2.5 py-1.5">
                    {s.id}
                    {s.isAccept && <span className="text-emerald-500 ml-1 text-[9px]">★</span>}
                    {s.isTrap && <span className="text-rose-500 ml-1 text-[9px]">✖</span>}
                  </td>
                  <td className="font-mono text-[11px] text-zinc-400 px-2.5 py-1.5 text-center">{level.transitions[s.id]["0"]}</td>
                  <td className="font-mono text-[11px] text-zinc-400 px-2.5 py-1.5 text-center">{level.transitions[s.id]["1"]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </details>
  );
}

function MessageIcon({ type }: { type: "info" | "success" | "error" | "warning" }) {
  const iconClass = "w-3.5 h-3.5 flex-shrink-0";
  switch (type) {
    case "info": return <Info className={`${iconClass} text-zinc-400`} />;
    case "success": return <CheckCircle className={`${iconClass} text-emerald-400`} />;
    case "error": return <XCircle className={`${iconClass} text-rose-400`} />;
    case "warning": return <AlertTriangle className={`${iconClass} text-amber-400`} />;
  }
}

const msgColors: Record<string, string> = {
  info: "text-zinc-400 border-zinc-800/50",
  success: "text-emerald-400 border-emerald-900/40 bg-emerald-950/20",
  error: "text-rose-400 border-rose-900/40 bg-rose-950/20",
  warning: "text-amber-400 border-amber-900/40 bg-amber-950/20",
};

export default function Terminal() {
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const globalLives = useGameStore((s) => s.globalLives);
  const maxGlobalLives = useGameStore((s) => s.maxGlobalLives);
  const hintsRevealed = useGameStore((s) => s.hintsRevealed);
  const inputString = useGameStore((s) => s.inputString);
  const submitMessage = useGameStore((s) => s.submitMessage);
  const submitMessageType = useGameStore((s) => s.submitMessageType);
  const setInputString = useGameStore((s) => s.setInputString);
  const submitString = useGameStore((s) => s.submitString);
  const revealHint = useGameStore((s) => s.revealHint);
  const resetInput = useGameStore((s) => s.resetInput);
  const level = levels[currentLevel];
  if (!level) return null;

  return (
    <div className="w-[400px] h-screen bg-zinc-900/95 backdrop-blur-md flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="px-5 pt-5 pb-3 border-b border-zinc-800/50">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-mono text-sm font-bold text-cyan-400 tracking-wide">AUTOMATA QUEST</h1>
            <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em] mt-0.5">DFA Simulator</p>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: maxGlobalLives }).map((_, i) => (
              <motion.div key={`gl-${i}`}
                animate={i < globalLives ? { scale: [1, 1.12, 1] } : {}}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.25 }}>
                <Heart className={`w-3.5 h-3.5 ${i < globalLives ? "text-rose-500 fill-rose-500" : "text-zinc-800"}`} />
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
        {/* Level */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-zinc-800/80 text-cyan-400 font-mono text-[10px] px-2.5 py-1 rounded-md border border-zinc-700/50 font-medium">
              LVL {currentLevel + 1}/5
            </span>
            <div className="flex-1 h-px bg-zinc-800/50" />
          </div>
          <h2 className="text-zinc-100 font-semibold text-lg tracking-tight">
            {level.title}
          </h2>
        </div>

        {/* Riddle */}
        <div className="bg-zinc-950/40 rounded-xl border border-zinc-800/30 p-4">
          <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em] mb-1.5">The Riddle</p>
          <p className="text-zinc-300 text-[13px] leading-relaxed italic">{level.objective}</p>
          <p className="font-mono text-[11px] text-zinc-600 mt-2">{level.mathDescription}</p>
        </div>

        {/* Hints */}
        <div className="space-y-2">
          {hintsRevealed > 0 && (
            <div className="space-y-1.5">
              {level.hints.slice(0, hintsRevealed).map((hint, i) => (
                <motion.div key={`hint-${i}`}
                  className="bg-amber-950/15 border border-amber-800/20 rounded-lg p-2.5 flex items-start gap-2"
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                  <Eye className="w-3 h-3 text-amber-500/60 mt-0.5 flex-shrink-0" />
                  <p className="font-mono text-[11px] text-amber-400/80 leading-relaxed">{hint}</p>
                </motion.div>
              ))}
            </div>
          )}
          {hintsRevealed < level.hints.length && (
            <button
              className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-600 hover:text-amber-500 transition-colors"
              onClick={revealHint}>
              <HelpCircle className="w-3 h-3" />
              Reveal hint ({hintsRevealed + 1}/{level.hints.length})
            </button>
          )}
        </div>

        {/* DFA Definition */}
        <TransitionTable level={level} />

        {/* Life Warning */}
        {globalLives <= 2 && (
          <motion.div
            className="flex items-center gap-2 bg-rose-950/20 border border-rose-900/30 rounded-lg p-3"
            animate={globalLives === 1 ? { opacity: [0.6, 1, 0.6] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}>
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400/70" />
            <p className="font-mono text-[10px] text-rose-400/80">
              {globalLives === 1 ? "Last life! Be very careful!" : `${globalLives} lives remaining`}
            </p>
          </motion.div>
        )}
      </div>

      {/* Input — Fixed at bottom */}
      <div className="border-t border-zinc-800/50 bg-zinc-900/95 backdrop-blur-md p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em]">Binary Input</span>
          <button onClick={resetInput}
            className="flex items-center gap-1 font-mono text-[9px] text-zinc-600 hover:text-zinc-400 transition-colors">
            <Trash2 className="w-2.5 h-2.5" /> Clear
          </button>
        </div>

        <div className="flex gap-2">
          <input
            id="binary-input"
            type="text"
            value={inputString}
            onChange={(e) => setInputString(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") submitString(); }}
            placeholder="Type 0s and 1s..."
            className="w-full bg-zinc-950/80 border border-zinc-700/50 rounded-xl px-4 py-3 font-mono text-base text-cyan-300 tracking-[0.15em] focus:outline-none focus:border-cyan-600/50 focus:ring-1 focus:ring-cyan-600/30 transition-all placeholder:text-zinc-700/60"
            autoComplete="off"
            autoFocus
          />
          <motion.button
            className="bg-cyan-950/60 border border-cyan-600/40 rounded-xl px-4 flex items-center justify-center text-cyan-400 hover:bg-cyan-900/40 transition-colors"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={submitString}>
            <Send className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Status Message */}
        <div className="min-h-[40px]">
          <AnimatePresence mode="wait">
            {submitMessage && (
              <motion.div
                key={submitMessage}
                className={`flex items-start gap-2 p-2.5 rounded-lg border text-[11px] ${msgColors[submitMessageType]}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}>
                <div className="mt-0.5"><MessageIcon type={submitMessageType} /></div>
                <p className="font-mono leading-relaxed">{submitMessage}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
