"use client";

import { motion } from "framer-motion";
import { ChevronRight, Heart, Lock, Swords, Shield, Search, Zap, Cpu, Crown, Sparkles, Skull, TerminalSquare } from "lucide-react";
import useGameStore from "@/store/gameStore";

const levelMeta = [
  { icon: Shield, gradient: "from-cyan-500 to-blue-600", unlockColor: "bg-cyan-950/40 border-cyan-700/30", bossEmoji: "🛡️" },
  { icon: Search, gradient: "from-violet-500 to-purple-600", unlockColor: "bg-violet-950/40 border-violet-700/30", bossEmoji: "🐍" },
  { icon: Swords, gradient: "from-rose-500 to-red-600", unlockColor: "bg-rose-950/40 border-rose-700/30", bossEmoji: "🚪" },
  { icon: Zap, gradient: "from-emerald-500 to-green-600", unlockColor: "bg-emerald-950/40 border-emerald-700/30", bossEmoji: "👻" },
  { icon: Crown, gradient: "from-amber-500 to-orange-600", unlockColor: "bg-amber-950/40 border-amber-700/30", bossEmoji: "👑" },
];

export default function HomeScreen() {
  const levels = useGameStore((s) => s.levels);
  const globalLives = useGameStore((s) => s.globalLives);
  const maxGlobalLives = useGameStore((s) => s.maxGlobalLives);
  const highestUnlockedLevel = useGameStore((s) => s.highestUnlockedLevel);
  const goToLanding = useGameStore((s) => s.goToLanding);

  return (
    <motion.div className="flex-1 h-full overflow-y-auto bg-zinc-950 font-sans selection:bg-cyan-500/30"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-cyan-900/10 blur-[150px]" />
        <div className="absolute top-[40%] right-[-10%] w-[30vw] h-[30vw] rounded-full bg-rose-900/10 blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16 lg:py-24">
        
        {/* --- HERO / STORY SECTION --- */}
        <section className="text-center max-w-3xl mx-auto mb-20 lg:mb-32">
          
          {/* --- PROJECT AUTHOR INFO --- */}
          <motion.div 
            initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="flex flex-col items-center justify-center font-mono uppercase tracking-[0.2em] text-zinc-500 gap-1.5 mb-10"
          >
            <span className="text-cyan-500 font-bold text-xs tracking-[0.3em]">TOC Project</span>
            <span className="text-zinc-300 text-sm font-semibold">R Aadithya Mouli</span>
            <span className="text-zinc-500 text-xs">S20240010195</span>
          </motion.div>

          <motion.div
            initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-zinc-900/80 backdrop-blur-md border border-zinc-800/80 rounded-full text-xs font-mono text-zinc-400 uppercase tracking-widest mb-8 shadow-xl"
          >
            <Cpu className="w-4 h-4 text-cyan-400" /> Theory of Computation
          </motion.div>
          
          <motion.h1
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-zinc-50 to-zinc-500 leading-[1.1] mb-6"
          >
            Automata Quest
          </motion.h1>
          
          <motion.p
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
            className="text-base md:text-xl text-zinc-400 leading-relaxed font-light mb-8"
          >
            An interactive educational platform designed to examine Deterministic Finite Automata (DFA) mechanics. Progress through five rigorous computational modules, evaluate formal language properties, and test execution sequences against complex theoretical string constraints.
          </motion.p>

          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-2 bg-zinc-900/50 backdrop-blur-md border border-zinc-800 p-3 rounded-2xl w-fit mx-auto"
          >
            <div className="flex gap-1.5">
              {Array.from({ length: maxGlobalLives }).map((_, i) => (
                <Heart key={`hl-${i}`} className={`w-5 h-5 ${i < globalLives ? "text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.5)]" : "text-zinc-800"}`} />
              ))}
            </div>
            <span className="ml-3 pr-2 font-mono text-xs text-zinc-500 tracking-wider">
              VALIDATION ATTEMPTS
            </span>
          </motion.div>
        </section>


        {/* --- HOW TO PLAY SECTION --- */}
        <section className="mb-24 lg:mb-32">
          <motion.h2 
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-sm font-mono text-center text-zinc-500 uppercase tracking-[0.3em] font-bold mb-10">
            Execution Protocol
          </motion.h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: TerminalSquare, color: "text-cyan-400", bg: "bg-cyan-950/30", border: "border-cyan-900/50", title: "1. Phase 1: Formal Logic", text: "Read the mathematical condition and traverse the live DFA visually. Craft and type the exact binary sequence required." },
              { icon: Skull, color: "text-rose-400", bg: "bg-rose-950/30", border: "border-rose-900/50", title: "2. Attempt Penalty", text: "Submit your string to the terminal validator. Be warned: every incorrect submission subtracts one of your validation attempts." },
              { icon: Swords, color: "text-amber-400", bg: "bg-amber-950/30", border: "border-amber-900/50", title: "3. Phase 2: Processing", text: "If accepted, the state shifts into active evaluation! Execute the secondary computational tests successfully to advance the module." },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ y: 30, opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="bg-zinc-900/30 backdrop-blur-md border border-zinc-800/50 p-8 rounded-3xl relative overflow-hidden group"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 blur-[50px] rounded-full transition-opacity opacity-20 group-hover:opacity-40 ${step.bg}`} />
                <div className={`w-12 h-12 rounded-2xl mb-6 flex items-center justify-center border ${step.bg} ${step.border}`}>
                  <step.icon className={`w-6 h-6 ${step.color}`} />
                </div>
                <h3 className="text-xl font-bold text-zinc-200 mb-3">{step.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{step.text}</p>
              </motion.div>
            ))}
          </div>
        </section>


        {/* --- MEET THE GUARDIANS --- */}
        <section className="mb-24 lg:mb-32">
          <motion.h2 
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-sm font-mono text-center text-zinc-500 uppercase tracking-[0.3em] font-bold mb-10">
            Evaluation Modules
          </motion.h2>

          <div className="flex flex-wrap justify-center gap-4">
            {levels.map((level, i) => (
              <motion.div 
                key={level.id}
                initial={{ scale: 0.9, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="bg-zinc-900/40 border border-zinc-800/60 p-4 rounded-2xl backdrop-blur-sm flex items-center gap-4 w-full md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)]"
              >
                <div className="w-14 h-14 bg-zinc-950 shrink-0 border border-zinc-800 rounded-xl flex items-center justify-center text-2xl shadow-inner">
                  {level.boss.emoji}
                </div>
                <div>
                  <h4 className="text-zinc-200 font-bold text-sm">{level.boss.name}</h4>
                  <p className="text-zinc-500 text-[10px] italic line-clamp-2 mt-1">&ldquo;{level.boss.lore}&rdquo;</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        
        {/* --- SECTOR SELECTOR (THE LEVELS) --- */}
        <section className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="flex items-center justify-between mb-8"
          >
             <h2 className="text-2xl font-bold text-zinc-100 flex items-center gap-3">
               <Shield className="w-6 h-6 text-cyan-500" /> Module Navigation
             </h2>
             {highestUnlockedLevel < 4 && (
               <div className="bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-full flex items-center gap-2">
                 <Lock className="w-3 h-3 text-zinc-500" />
                 <span className="font-mono text-[10px] text-zinc-400">RESTRICTED ACCESS</span>
               </div>
             )}
          </motion.div>

          <div className="space-y-4">
            {levels.map((level, idx) => {
              const meta = levelMeta[idx];
              const IconComp = meta.icon;
              const isFinal = idx === 4;
              const isLocked = idx > highestUnlockedLevel;

              return (
                <motion.div key={level.id}
                  className="group relative"
                  initial={{ x: -20, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}>
                  
                  {/* Decorative line connecting levels */}
                  {idx !== levels.length - 1 && (
                    <div className="absolute left-8 top-[4.5rem] w-px h-8 bg-zinc-800 z-0" />
                  )}

                  <button
                    className={`relative z-10 w-full text-left bg-zinc-900/40 backdrop-blur-xl border rounded-3xl p-6 transition-all ${
                      isLocked 
                        ? "opacity-50 cursor-not-allowed border-zinc-800" 
                        : `hover:bg-zinc-900/70 hover:border-zinc-700/60 shadow-lg ${meta.unlockColor}`
                    }`}
                    disabled={isLocked}
                    onClick={() => {
                      useGameStore.setState({ currentLevel: idx });
                      goToLanding();
                    }}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                      
                      {/* Icon */}
                      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 shadow-lg ${
                        isLocked ? "from-zinc-800 to-zinc-900" : meta.gradient
                      }`}>
                        {isLocked ? <Lock className="w-6 h-6 text-zinc-500" /> : <IconComp className="w-6 h-6 text-white" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1.5">
                          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.2em] font-bold">
                            {isFinal ? "❖ FINAL MODULE" : `MODULE ${idx + 1}`}
                          </span>
                          {isLocked && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-zinc-800/80 text-[9px] font-mono font-bold tracking-wider text-zinc-500">
                              LOCKED
                            </span>
                          )}
                        </div>
                        
                        <h3 className={`text-xl md:text-2xl font-black tracking-tight mb-2 ${isLocked ? "text-zinc-600" : "text-zinc-100"}`}>
                          {isLocked ? "UNKNOWN DEPENDENCY" : level.title}
                        </h3>
                        
                        <p className={`text-sm leading-relaxed pr-4 ${isLocked ? "text-zinc-600 italic" : "text-zinc-400"}`}>
                          {isLocked ? "Prerequisite modules unfulfilled. Pass prior assignments to unlock." : level.storyIntro}
                        </p>
                      </div>

                      {/* Launch Action */}
                      {!isLocked && (
                        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-zinc-800/50 text-zinc-400 group-hover:bg-cyan-500 group-hover:text-white transition-all flex-shrink-0 ml-auto md:ml-0 mt-4 md:mt-0">
                           <ChevronRight className="w-6 h-6 ml-1" />
                        </div>
                      )}
                    </div>
                  </button>
                </motion.div>
              );
            })}
          </div>
          
          <div className="mt-16 text-center pb-20">
            <motion.button
              className="inline-flex items-center gap-3 px-10 py-5 bg-zinc-100 border border-zinc-300 rounded-2xl font-mono font-bold text-sm text-zinc-900 hover:bg-white transition-all shadow-[0_0_40px_rgba(255,255,255,0.15)] hover:shadow-[0_0_60px_rgba(255,255,255,0.25)] active:scale-95"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                useGameStore.setState({ currentLevel: highestUnlockedLevel });
                goToLanding();
              }}
            >
              <Sparkles className="w-5 h-5 text-zinc-500" />
              PLAY SECTOR 0{highestUnlockedLevel + 1}
            </motion.button>
          </div>
          
        </section>
      </div>
    </motion.div>
  );
}
