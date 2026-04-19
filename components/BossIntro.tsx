"use client";

import { motion } from "framer-motion";
import { Shield, Target, Navigation, ArrowRight } from "lucide-react";
import useGameStore from "@/store/gameStore";

export default function BossIntro() {
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const startBossPhase = useGameStore((s) => s.startBossPhase);

  const level = levels[currentLevel];
  if (!level) return null;
  const boss = level.boss;

  return (
    <motion.div
      className="flex-1 h-full overflow-y-auto bg-zinc-950 flex flex-col items-center justify-center p-6"
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.35 }}
    >
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-rose-500/[0.03] blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-2xl w-full">
        {/* Header Ribbon */}
        <motion.div
          className="mx-auto w-fit bg-rose-950/40 border border-rose-500/30 text-rose-400 font-mono text-[10px] uppercase tracking-[0.2em] px-4 py-1.5 rounded-full mb-8 flex items-center gap-2"
          initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Shield className="w-3.5 h-3.5" /> Phase 2: Boss Encounter
        </motion.div>

        {/* Title & Lore */}
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
            className="text-6xl mb-6 inline-block filter drop-shadow-[0_0_20px_rgba(244,63,94,0.4)]"
          >
            {boss.emoji}
          </motion.div>
          <motion.h1
            className="text-4xl md:text-5xl font-black font-mono text-zinc-100 tracking-tighter mb-4"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
            {boss.name}
          </motion.h1>
          <motion.p
            className="text-zinc-400 font-mono text-sm leading-relaxed max-w-lg mx-auto"
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
            &ldquo;{boss.lore}&rdquo;
          </motion.p>
        </div>

        {/* Mechanic Explanation */}
        <motion.div
          className="bg-zinc-900/60 backdrop-blur-md border border-zinc-800/60 rounded-2xl p-6 md:p-8 mb-10 text-left relative overflow-hidden"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
          
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Target className="w-32 h-32 text-rose-500" />
          </div>

          <div className="relative z-10 font-mono">
            <h3 className="text-rose-400 text-xs uppercase tracking-[0.2em] font-bold mb-4 flex items-center gap-2">
              <Navigation className="w-4 h-4" /> Objective
            </h3>
            <p className="text-zinc-300 text-[13px] leading-relaxed mb-6">
              {boss.specialMechanic}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50">
                <p className="text-zinc-500 text-[10px] uppercase tracking-wider mb-1">Time Limit</p>
                <p className="text-zinc-200 font-bold text-lg">{boss.timerSeconds} seconds</p>
              </div>
              <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50">
                <p className="text-zinc-500 text-[10px] uppercase tracking-wider mb-1">Boss Health</p>
                <p className="text-rose-400 font-bold text-lg">{boss.hp} HP</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Button */}
        <motion.div className="text-center"
          initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
          <button
            className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 bg-rose-700 hover:bg-rose-600 text-white font-mono font-bold text-sm tracking-widest uppercase rounded-xl transition-all shadow-[0_0_40px_rgba(225,29,72,0.3)] hover:shadow-[0_0_60px_rgba(225,29,72,0.5)] active:scale-95"
            onClick={startBossPhase}>
            <span>I&apos;m Ready</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
