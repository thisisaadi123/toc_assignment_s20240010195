"use client";

import { motion } from "framer-motion";
import useGameStore from "@/store/gameStore";
import { CheckCircle, ChevronRight, Zap, Heart, Target } from "lucide-react";

export default function LevelComplete() {
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const nextLevel = useGameStore((s) => s.nextLevel);
  const bossFight = useGameStore((s) => s.bossFight);
  const globalLives = useGameStore((s) => s.globalLives);
  const maxGlobalLives = useGameStore((s) => s.maxGlobalLives);

  const level = levels[currentLevel];
  if (!level) return null;

  const accuracy = bossFight.stringsAnswered > 0
    ? Math.round((bossFight.stringsCorrect / bossFight.stringsAnswered) * 100)
    : 0;

  return (
    <motion.div
      className="flex-1 h-full overflow-y-auto bg-zinc-950 flex flex-col items-center justify-center p-8"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.35 }}
    >
      {/* Background glow */}
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-emerald-500/[0.03] blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full text-center">
        {/* Badge */}
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", delay: 0.15, stiffness: 150, damping: 15 }}
          className="w-20 h-20 bg-emerald-950/40 rounded-2xl border-2 border-emerald-600/40 mx-auto flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(16,185,129,0.15)]"
        >
          <CheckCircle className="w-10 h-10 text-emerald-400" />
        </motion.div>

        <motion.h2 className="text-2xl font-bold font-mono text-zinc-100 mb-1 tracking-tight"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
          LEVEL {currentLevel + 1} CLEARED
        </motion.h2>

        <motion.p className="text-zinc-500 font-mono text-xs mb-6"
          initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <span className="text-rose-400">{level.boss.name}</span> defeated
        </motion.p>

        {/* Stats Grid */}
        <motion.div className="grid grid-cols-3 gap-2.5 mb-6"
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/30 rounded-xl p-3">
            <Target className="w-4 h-4 text-cyan-500/50 mx-auto mb-1" />
            <p className="font-mono text-lg font-bold text-cyan-400">{accuracy}%</p>
            <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-wider">Accuracy</p>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/30 rounded-xl p-3">
            <Zap className="w-4 h-4 text-amber-500/50 mx-auto mb-1" />
            <p className="font-mono text-lg font-bold text-amber-400">{bossFight.maxCombo}x</p>
            <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-wider">Max Combo</p>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/30 rounded-xl p-3">
            <Heart className="w-4 h-4 text-rose-500/50 mx-auto mb-1" />
            <p className="font-mono text-lg font-bold text-rose-400">{globalLives}/{maxGlobalLives}</p>
            <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-wider">Lives</p>
          </div>
        </motion.div>

        {/* Story Outro */}
        <motion.div className="bg-zinc-900/30 backdrop-blur-sm border border-zinc-800/20 rounded-xl p-4 mb-8"
          initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
          <p className="font-mono text-[11px] text-zinc-500 italic leading-relaxed">{level.storyOutro}</p>
        </motion.div>

        {/* Next Button */}
        <motion.button
          className="w-full bg-cyan-950/50 border border-cyan-600/40 text-cyan-300 font-mono font-bold text-sm py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-cyan-900/30 transition-colors"
          onClick={nextLevel}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ y: 15, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.45 }}
        >
          NEXT LEVEL <ChevronRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
