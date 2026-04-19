"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Shield, Timer, Zap, CheckCircle, XCircle, Skull, Crown } from "lucide-react";
import useGameStore from "@/store/gameStore";
import type { FallingString } from "@/store/gameStore";

/* ═══════════════════════════════════════════
   Shared UI
   ═══════════════════════════════════════════ */

function BossHP({ hp, maxHp, name, emoji, lastResult }: { hp: number; maxHp: number; name: string; emoji: string; lastResult: "correct" | "wrong" | null }) {
  const pct = maxHp > 0 ? (hp / maxHp) * 100 : 0;
  return (
    <motion.div
      className="bg-gradient-to-br from-rose-950/60 to-zinc-900/80 backdrop-blur-sm border border-rose-800/30 rounded-2xl p-4"
      animate={lastResult === "correct" ? { scale: [1, 0.97, 1] } : lastResult === "wrong" ? { x: [0, 4, -4, 0] } : {}}
      transition={{ duration: 0.25 }}>
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{emoji}</span>
          <h2 className="font-mono text-xs font-bold text-rose-300/90 tracking-wide">{name}</h2>
        </div>
        <span className="font-mono text-[10px] text-rose-400/70">{hp}/{maxHp}</span>
      </div>
      <div className="h-2 bg-zinc-800/80 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-500" layout style={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }} />
      </div>
    </motion.div>
  );
}

function TimerBar({ time, maxTime }: { time: number; maxTime: number }) {
  const pct = maxTime > 0 ? (time / maxTime) * 100 : 0;
  const color = pct > 50 ? "from-emerald-500 to-emerald-400" : pct > 25 ? "from-amber-500 to-amber-400" : "from-rose-500 to-rose-400";
  const textColor = pct > 50 ? "text-emerald-400" : pct > 25 ? "text-amber-400" : "text-rose-400";
  return (
    <div className="flex items-center gap-3">
      <Timer className="w-3 h-3 text-zinc-600" />
      <div className="flex-1 h-1.5 bg-zinc-800/60 rounded-full overflow-hidden">
        <motion.div className={`h-full rounded-full bg-gradient-to-r ${color}`} animate={{ width: `${pct}%` }} transition={{ duration: 0.3 }} />
      </div>
      <span className={`font-mono text-xs font-bold ${textColor}`}>{time}s</span>
    </div>
  );
}

function PlayerBar({ lives, maxLives, combo, correct, answered }: { lives: number; maxLives: number; combo: number; correct: number; answered: number }) {
  return (
    <div className="flex items-center justify-between bg-zinc-900/50 backdrop-blur-sm border border-zinc-800/30 rounded-xl px-3.5 py-2">
      <div className="flex items-center gap-1.5">
        <Shield className="w-3.5 h-3.5 text-zinc-600" />
        {Array.from({ length: maxLives }).map((_, i) => (
          <Heart key={`h-${i}`} className={`w-3 h-3 ${i < lives ? "text-rose-500 fill-rose-500" : "text-zinc-800"}`} />
        ))}
      </div>
      <div className="flex items-center gap-3 font-mono text-[10px] text-zinc-600">
        {combo >= 2 && (
          <motion.span className="flex items-center gap-0.5 text-amber-400 font-bold" key={combo}
            initial={{ scale: 1.3 }} animate={{ scale: 1 }}>
            <Zap className="w-2.5 h-2.5" />{combo}x
          </motion.span>
        )}
        <span>{correct}/{answered}</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEVEL 1: STRING RAIN
   ═══════════════════════════════════════════ */

function StringRainMechanic() {
  const bossFight = useGameStore((s) => s.bossFight);
  const clickFallingString = useGameStore((s) => s.clickFallingString);

  return (
    <div className="space-y-3">
      <p className="text-center font-mono text-[10px] text-zinc-500 uppercase tracking-[0.15em]">
        Click valid strings · Let invalid ones fall
      </p>
      <div className="relative bg-zinc-900/60 backdrop-blur-sm border border-zinc-800/30 rounded-2xl h-80 overflow-hidden">
        {/* Lane dividers */}
        {[1, 2, 3].map(i => (
          <div key={`lane-${i}`} className="absolute top-0 bottom-0 border-l border-zinc-800/15" style={{ left: `${(i / 4) * 100}%` }} />
        ))}
        {/* Danger zone */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-rose-950/30 to-transparent" />
        <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[8px] font-mono text-rose-500/30 uppercase tracking-[0.3em]">danger zone</p>

        {/* Falling strings */}
        {bossFight.fallingStrings.map((fs: FallingString) => {
          if (fs.progress < -5 || fs.clicked) return null;
          return (
            <motion.button key={fs.id}
              className="absolute font-mono text-[13px] font-bold px-3 py-1.5 rounded-lg border select-none bg-zinc-800/80 border-zinc-600/40 text-cyan-300 hover:border-cyan-400/60 hover:bg-zinc-700/80 cursor-pointer active:scale-95"
              style={{
                left: `${(fs.lane / 4) * 100 + 1.5}%`,
                top: `${Math.min(Math.max(fs.progress, 0), 85)}%`,
                width: `${(1 / 4) * 100 - 3}%`,
              }}
              onClick={() => clickFallingString(fs.id)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {fs.text}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEVEL 2: SUBSTRING HUNT (no highlighting)
   ═══════════════════════════════════════════ */

function SubstringHuntMechanic() {
  const bossFight = useGameStore((s) => s.bossFight);
  const strikeSubstring = useGameStore((s) => s.strikeSubstring);

  const windowStr = bossFight.bitStream.substring(
    bossFight.scannerPosition,
    bossFight.scannerPosition + bossFight.scannerWindowSize
  );

  const targetPattern = "110";
  const startIndex = windowStr.indexOf(targetPattern);
  const isInHighlight = (i: number) => startIndex !== -1 && i >= startIndex && i < startIndex + targetPattern.length;

  return (
    <div className="space-y-4">
      <p className="text-center font-mono text-[10px] text-zinc-500 uppercase tracking-[0.15em]">
        Watch the stream · Strike when the hidden pattern appears
      </p>
      <div className="bg-zinc-900/60 backdrop-blur-sm border border-zinc-800/30 rounded-2xl p-5">
        <div className="flex justify-center gap-0.5">
          {windowStr.split("").map((bit, i) => (
            <motion.span key={`bit-${bossFight.scannerPosition}-${i}`}
              className={`font-mono text-2xl font-bold w-9 text-center rounded ${isInHighlight(i) ? "text-emerald-400 bg-emerald-950/40" : "text-zinc-400"}`}
              initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.015 }}>
              {bit}
            </motion.span>
          ))}
        </div>
        <div className="mt-3 h-0.5 bg-zinc-800/40 rounded-full">
          <div className="h-full bg-cyan-500/20 rounded-full transition-all"
            style={{ width: `${(bossFight.scannerPosition / Math.max(1, bossFight.bitStream.length - bossFight.scannerWindowSize)) * 100}%` }} />
        </div>
      </div>

      <motion.button
        className={`w-full h-14 rounded-xl font-mono font-bold text-lg border flex items-center justify-center gap-2 ${
          bossFight.isRoundActive
            ? "bg-amber-950/40 border-amber-600/40 text-amber-300 hover:bg-amber-900/40"
            : "bg-zinc-800/40 border-zinc-700/30 text-zinc-600 cursor-not-allowed"
        }`}
        whileHover={bossFight.isRoundActive ? { scale: 1.01 } : {}}
        whileTap={bossFight.isRoundActive ? { scale: 0.97 } : {}}
        onClick={strikeSubstring}
        disabled={!bossFight.isRoundActive}>
        ⚡ STRIKE <span className="text-[10px] opacity-50">[SPACE]</span>
      </motion.button>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEVEL 3: QUICK JUDGE
   ═══════════════════════════════════════════ */

function QuickJudgeMechanic() {
  const bossFight = useGameStore((s) => s.bossFight);
  const judgeString = useGameStore((s) => s.judgeString);

  return (
    <div className="space-y-4">
      <p className="text-center font-mono text-[10px] text-zinc-500 uppercase tracking-[0.15em]">
        Does this string satisfy the Gatekeeper&apos;s law?
      </p>
      <AnimatePresence mode="wait">
        <motion.div key={bossFight.currentString}
          className="bg-zinc-900/60 backdrop-blur-sm border border-zinc-800/30 rounded-2xl p-8 text-center"
          initial={{ scale: 0.85, opacity: 0, rotateY: 90 }}
          animate={{ scale: 1, opacity: 1, rotateY: 0 }}
          exit={{ scale: 0.85, opacity: 0, rotateY: -90 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}>
          <p className="font-mono text-4xl font-black text-zinc-100 tracking-[0.2em] break-all">
            {bossFight.currentString}
          </p>
        </motion.div>
      </AnimatePresence>
      <div className="flex gap-2.5">
        <motion.button
          className={`flex-1 h-13 py-3 rounded-xl font-mono font-bold text-sm border flex items-center justify-center gap-2 ${
            bossFight.isRoundActive
              ? "bg-emerald-950/40 border-emerald-600/30 text-emerald-400 hover:bg-emerald-900/30"
              : "bg-zinc-800/40 border-zinc-700/30 text-zinc-600"
          }`}
          whileTap={bossFight.isRoundActive ? { scale: 0.96 } : {}}
          onClick={() => judgeString(true)} disabled={!bossFight.isRoundActive}>
          <CheckCircle className="w-4 h-4" /> ACCEPT <span className="text-[9px] opacity-50">[A]</span>
        </motion.button>
        <motion.button
          className={`flex-1 h-13 py-3 rounded-xl font-mono font-bold text-sm border flex items-center justify-center gap-2 ${
            bossFight.isRoundActive
              ? "bg-rose-950/40 border-rose-600/30 text-rose-400 hover:bg-rose-900/30"
              : "bg-zinc-800/40 border-zinc-700/30 text-zinc-600"
          }`}
          whileTap={bossFight.isRoundActive ? { scale: 0.96 } : {}}
          onClick={() => judgeString(false)} disabled={!bossFight.isRoundActive}>
          <XCircle className="w-4 h-4" /> REJECT <span className="text-[9px] opacity-50">[R]</span>
        </motion.button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEVEL 4: BIT TOGGLE (exact count)
   ═══════════════════════════════════════════ */

function BitToggleMechanic() {
  const bossFight = useGameStore((s) => s.bossFight);
  const toggleBit = useGameStore((s) => s.toggleBit);
  const submitToggle = useGameStore((s) => s.submitToggle);
  const onesCount = bossFight.toggleBits.filter(b => b === 1).length;
  const isCorrect = onesCount === bossFight.targetOnesCount;

  return (
    <div className="space-y-4">
      <p className="text-center font-mono text-[10px] text-zinc-500 uppercase tracking-[0.15em]">
        Toggle bits · Make exactly <span className="text-amber-400 font-bold">{bossFight.targetOnesCount}</span> ones
      </p>
      <div className="flex justify-center gap-2 flex-wrap">
        {bossFight.toggleBits.map((bit, i) => (
          <motion.button key={`t-${i}`}
            className={`w-13 h-13 py-3 px-4 rounded-xl font-mono text-xl font-black border transition-all ${
              bit === 1
                ? "bg-cyan-950/50 border-cyan-600/40 text-cyan-300"
                : "bg-zinc-800/60 border-zinc-700/30 text-zinc-500"
            } ${bossFight.isRoundActive ? "cursor-pointer hover:scale-105 active:scale-95" : "cursor-not-allowed opacity-50"}`}
            onClick={() => bossFight.isRoundActive && toggleBit(i)}
            whileTap={bossFight.isRoundActive ? { rotate: 180 } : {}}>
            {bit}
          </motion.button>
        ))}
      </div>
      <div className={`mx-auto w-fit flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-xs border ${
        isCorrect ? "bg-emerald-950/30 border-emerald-700/30 text-emerald-400" : "bg-rose-950/30 border-rose-700/30 text-rose-400"
      }`}>
        1s: <span className="font-bold">{onesCount}</span> / target: <span className="font-bold">{bossFight.targetOnesCount}</span>
        {isCorrect ? " ✓" : " ✗"}
      </div>
      <motion.button
        className={`w-full h-12 rounded-xl font-mono font-bold text-sm border flex items-center justify-center gap-2 ${
          bossFight.isRoundActive
            ? isCorrect
              ? "bg-emerald-950/40 border-emerald-600/30 text-emerald-400"
              : "bg-zinc-800/50 border-zinc-700/30 text-zinc-400"
            : "bg-zinc-800/40 border-zinc-700/30 text-zinc-600 cursor-not-allowed"
        }`}
        whileTap={bossFight.isRoundActive ? { scale: 0.97 } : {}}
        onClick={submitToggle} disabled={!bossFight.isRoundActive}>
        SUBMIT <span className="text-[9px] opacity-50">[ENTER]</span>
      </motion.button>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LEVEL 5: MODULO SIEGE
   ═══════════════════════════════════════════ */

function ModuloSiegeMechanic() {
  const bossFight = useGameStore((s) => s.bossFight);
  const pickChoice = useGameStore((s) => s.pickChoice);

  return (
    <div className="space-y-4">
      <p className="text-center font-mono text-[10px] text-zinc-500 uppercase tracking-[0.15em]">
        Which is <span className="text-amber-400">divisible by 3</span>? Wrong = <span className="text-rose-400">+2 HP</span>
      </p>
      <div className="space-y-2.5">
        {bossFight.choices.map((choice, i) => (
          <motion.button key={`c-${i}-${choice.str}`}
            className={`w-full py-3.5 px-5 rounded-xl font-mono border flex items-center justify-between ${
              bossFight.isRoundActive
                ? "bg-zinc-900/50 border-zinc-800/40 hover:border-amber-600/40 hover:bg-amber-950/15 text-zinc-200"
                : "bg-zinc-800/40 border-zinc-700/30 text-zinc-600 cursor-not-allowed"
            }`}
            whileHover={bossFight.isRoundActive ? { x: 3 } : {}}
            whileTap={bossFight.isRoundActive ? { scale: 0.98 } : {}}
            onClick={() => bossFight.isRoundActive && pickChoice(i)}
            disabled={!bossFight.isRoundActive}
            initial={{ x: -15, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * 0.08 }}>
            <div className="flex items-center gap-2.5">
              <Crown className="w-3.5 h-3.5 text-amber-500/30" />
              <span className="text-lg font-bold tracking-[0.12em]">{choice.str}</span>
            </div>
            <span className="text-[10px] text-zinc-500">= {choice.decimal}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main Boss Fight
   ═══════════════════════════════════════════ */

export default function BossFight() {
  const bossFight = useGameStore((s) => s.bossFight);
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const judgeString = useGameStore((s) => s.judgeString);
  const strikeSubstring = useGameStore((s) => s.strikeSubstring);
  const submitToggle = useGameStore((s) => s.submitToggle);

  const level = levels[currentLevel];
  const boss = level?.boss;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!bossFight.isRoundActive || !boss) return;
      switch (boss.mechanic) {
        case "quickJudge":
          if (e.key === "a" || e.key === "A") judgeString(true);
          if (e.key === "r" || e.key === "R") judgeString(false);
          break;
        case "substringHunt":
          if (e.key === " ") { e.preventDefault(); strikeSubstring(); }
          break;
        case "bitToggle":
          if (e.key === "Enter") { e.preventDefault(); submitToggle(); }
          break;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [boss, boss?.mechanic, bossFight.isRoundActive, judgeString, strikeSubstring, submitToggle]);

  if (!level || !boss) return null;

  return (
    <motion.div
      className="flex-1 h-full overflow-y-auto bg-zinc-950 flex flex-col items-center justify-start p-6 pt-8"
      initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.25 }}>
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[500px] h-[400px] rounded-full bg-rose-500/[0.02] blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-lg w-full space-y-4">
        <BossHP hp={bossFight.bossHp} maxHp={bossFight.bossMaxHp} name={boss.name} emoji={boss.emoji} lastResult={bossFight.lastResult} />

        <AnimatePresence mode="wait">
          <motion.p key={bossFight.bossMessage}
            className="text-center font-mono text-[11px] text-zinc-500 italic px-4"
            initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }}>
            &ldquo;{bossFight.bossMessage}&rdquo;
          </motion.p>
        </AnimatePresence>

        <TimerBar time={bossFight.timeRemaining} maxTime={boss.timerSeconds} />

        {boss.mechanic === "stringRain" && <StringRainMechanic />}
        {boss.mechanic === "substringHunt" && <SubstringHuntMechanic />}
        {boss.mechanic === "quickJudge" && <QuickJudgeMechanic />}
        {boss.mechanic === "bitToggle" && <BitToggleMechanic />}
        {boss.mechanic === "moduloSiege" && <ModuloSiegeMechanic />}

        <PlayerBar lives={bossFight.playerLives} maxLives={bossFight.maxLives}
          combo={bossFight.combo} correct={bossFight.stringsCorrect} answered={bossFight.stringsAnswered} />

        <AnimatePresence>
          {bossFight.lastResult !== null && !bossFight.isRoundActive && (
            <motion.div className={`text-center font-mono text-xs font-bold flex items-center justify-center gap-1.5 ${
              bossFight.lastResult === "correct" ? "text-emerald-400/80" : "text-rose-400/80"
            }`} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              {bossFight.lastResult === "correct"
                ? <><CheckCircle className="w-3 h-3" /> HIT!</>
                : <><Skull className="w-3 h-3" /> MISS!</>}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center font-mono text-[9px] text-zinc-700">{boss.specialMechanic}</p>
      </div>
    </motion.div>
  );
}
