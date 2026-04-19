"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Trophy, Skull, Heart, RotateCcw } from "lucide-react";
import Terminal from "@/components/Terminal";
import DfaVisualizer from "@/components/DfaVisualizer";
import LandingScreen from "@/components/LandingScreen";
import BossIntro from "@/components/BossIntro";
import BossFight from "@/components/BossFight";
import LevelComplete from "@/components/LevelComplete";
import HomeScreen from "@/components/HomeScreen";
import useGameStore from "@/store/gameStore";

export default function Home() {
  const phase = useGameStore((s) => s.phase);
  const restartGame = useGameStore((s) => s.restartGame);

  return (
    <main className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <AnimatePresence mode="wait">
        {phase === "gameWon" ? (
          <motion.div
            key="victory"
            className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-center p-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.2 }}
              className="w-32 h-32 bg-amber-950 border-4 border-amber-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(245,158,11,0.4)]"
            >
              <Trophy className="w-16 h-16 text-amber-400" />
            </motion.div>
            <motion.h1
              className="text-6xl font-black font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 mb-4"
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
              AUTOMATA MASTER
            </motion.h1>
            <motion.p
              className="text-xl text-zinc-400 font-mono mb-4 max-w-lg leading-relaxed"
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}>
              You conquered all five guardians and mastered Formal Languages and Automata Theory.
            </motion.p>
            <motion.p
              className="text-sm text-zinc-500 font-mono mb-12 max-w-md leading-relaxed italic"
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}>
              The Automata Realm is free.
            </motion.p>
            <motion.button
              className="bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono px-8 py-4 rounded-xl hover:bg-zinc-800 hover:text-white transition-all shadow-lg"
              onClick={restartGame}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              PLAY AGAIN
            </motion.button>
          </motion.div>
        ) : phase === "gameOver" ? (
          <motion.div
            key="gameover"
            className="fixed inset-0 z-50 bg-zinc-950 flex flex-col items-center justify-center p-8 text-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.2 }}
              className="w-28 h-28 bg-rose-950 border-4 border-rose-500 rounded-full flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(225,29,72,0.4)]">
              <Skull className="w-14 h-14 text-rose-400" />
            </motion.div>
            <motion.h1
              className="text-5xl font-black font-mono tracking-tighter text-rose-400 mb-3"
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
              GAME OVER
            </motion.h1>
            <motion.div className="flex gap-1 mb-4"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              {[0, 1, 2, 3, 4].map(i => (
                <Heart key={`go-${i}`} className="w-6 h-6 text-zinc-700" />
              ))}
            </motion.div>
            <motion.p
              className="text-lg text-zinc-400 font-mono mb-8 max-w-md leading-relaxed"
              initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
              You submitted too many wrong strings. Study the DFA patterns and try again.
            </motion.p>
            <motion.button
              className="bg-rose-950 border-2 border-rose-500 text-rose-300 font-mono font-bold px-8 py-4 rounded-xl hover:bg-rose-900 transition-all shadow-lg flex items-center gap-2"
              onClick={restartGame}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <RotateCcw className="w-5 h-5" /> RESTART FROM LEVEL 1
            </motion.button>
          </motion.div>
        ) : (
          <motion.div key="game" className="flex flex-col md:flex-row w-full h-full"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnimatePresence>
              {phase === "dfa" && (
                <motion.div key="terminal"
                  initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="z-20 w-full h-[50%] md:h-full md:w-[380px] lg:w-[420px] border-b md:border-b-0 md:border-r border-zinc-800 shadow-[0_20px_40px_rgba(0,0,0,0.5)] md:shadow-[20px_0_40px_rgba(0,0,0,0.5)] flex-shrink-0 flex flex-col">
                  <div className="flex-1 overflow-hidden">
                    <Terminal />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex-1 relative bg-zinc-950 overflow-hidden isolate h-[50%] md:h-full">
              <AnimatePresence mode="wait">
                {phase === "home" && <HomeScreen key="home" />}
                {phase === "landing" && <LandingScreen key="landing" />}
                {phase === "dfa" && <DfaVisualizer key="dfa" />}
                {phase === "bossIntro" && <BossIntro key="bossIntro" />}
                {phase === "boss" && <BossFight key="boss" />}
                {phase === "levelComplete" && <LevelComplete key="levelComplete" />}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
