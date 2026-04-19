"use client";

import { motion } from "framer-motion";
import { Swords, Eye, TerminalSquare, ChevronRight, Heart, Sparkles, BookOpen } from "lucide-react";
import useGameStore from "@/store/gameStore";

export default function LandingScreen() {
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const startLevel = useGameStore((s) => s.startLevel);
  const globalLives = useGameStore((s) => s.globalLives);
  const maxGlobalLives = useGameStore((s) => s.maxGlobalLives);

  const level = levels[currentLevel];
  if (!level) return null;
  const boss = level.boss;
  const isFinal = currentLevel === 4;

  return (
    <motion.div
      className="flex-1 h-full overflow-y-auto bg-zinc-950 font-sans selection:bg-cyan-500/30"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}
    >
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-cyan-900/10 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-indigo-900/10 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 py-12 lg:py-20 flex flex-col min-h-screen">
        
        {/* Top Header */}
        <motion.header 
          className="flex items-center justify-between mb-12 lg:mb-20"
          initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center gap-4">
            <div className={`px-4 py-2 rounded-xl border font-mono text-xs font-bold tracking-[0.2em] uppercase ${
              isFinal ? "bg-amber-950/40 border-amber-500/30 text-amber-400" : "bg-cyan-950/40 border-cyan-500/30 text-cyan-400"
            }`}>
              {isFinal ? "Final Act" : `Sector 0${currentLevel + 1}`}
            </div>
            <div className="hidden sm:block h-px w-12 bg-zinc-800" />
            <span className="hidden sm:block font-mono text-[10px] text-zinc-500 uppercase tracking-widest">
              Automata Realm
            </span>
          </div>

          <div className="flex items-center gap-2 bg-zinc-900/60 backdrop-blur-md px-4 py-2 rounded-xl border border-zinc-800/60">
            {Array.from({ length: maxGlobalLives }).map((_, i) => (
              <Heart key={`h-${i}`} className={`w-4 h-4 ${
                i < globalLives ? "text-rose-500 fill-rose-500" : "text-zinc-800"
              }`} />
            ))}
          </div>
        </motion.header>

        {/* Main Content Split */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 items-center flex-1">
          
          {/* Left Column: Story & Identity */}
          <div className="lg:col-span-7 space-y-10">
            <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
              <h1 className="text-5xl lg:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-zinc-100 to-zinc-500 tracking-tight leading-[1.1] mb-6">
                {level.title}
              </h1>
              <p className="text-lg lg:text-xl text-zinc-400 leading-relaxed font-light">
                {level.storyIntro}
              </p>
            </motion.div>

            {/* The Boss Identity Teaser */}
            <motion.div 
              className="relative p-6 lg:p-8 rounded-3xl bg-zinc-900/40 border border-zinc-800/50 backdrop-blur-xl overflow-hidden group"
              initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
              
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/5 rounded-full blur-[60px] group-hover:bg-rose-500/10 transition-colors duration-700" />
              
              <div className="relative z-10 flex items-start gap-6">
                <div className="w-20 h-20 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-4xl shadow-xl flex-shrink-0">
                  {boss.emoji}
                </div>
                <div>
                  <h3 className="flex items-center gap-2 font-mono text-xs text-rose-500/80 font-bold uppercase tracking-[0.2em] mb-2">
                    <Eye className="w-4 h-4" /> Target Evaluation
                  </h3>
                  <h2 className="text-2xl font-bold text-zinc-200 mb-2">{boss.name}</h2>
                  <p className="text-sm text-zinc-500 leading-relaxed italic">
                    &ldquo;{boss.lore}&rdquo;
                  </p>
                  <p className="text-xs text-zinc-600 mt-4 font-mono">
                    ⚠️ Secondary evaluation mechanics will engage post-validation.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: How to Play flow */}
          <motion.div 
            className="lg:col-span-5 space-y-6"
            initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
            
            <div className="flex items-center gap-3 mb-8">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <h3 className="font-mono text-sm text-zinc-100 uppercase tracking-widest">Execution Protocol</h3>
            </div>

            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent hidden-before-rule">
              {/* Step 1 */}
              <div className="relative flex items-start gap-4 p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/40 hover:bg-zinc-900/50 hover:border-zinc-700/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-cyan-950/50 border border-cyan-800 text-cyan-400 flex items-center justify-center flex-shrink-0 font-mono font-bold shadow-[0_0_15px_rgba(34,211,238,0.15)]">1</div>
                <div>
                  <h4 className="text-zinc-200 font-bold mb-1 flex items-center gap-2">
                    <TerminalSquare className="w-4 h-4 text-zinc-500" /> Formal Logic Validation
                  </h4>
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    Examine the formal mathematical conditions. Formulate and submit an exact binary sequence to fulfill the DFA criteria.
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="relative flex items-start gap-4 p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/40 hover:bg-zinc-900/50 hover:border-zinc-700/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-amber-950/50 border border-amber-800 text-amber-400 flex items-center justify-center flex-shrink-0 font-mono font-bold shadow-[0_0_15px_rgba(251,191,36,0.15)]">2</div>
                <div>
                  <h4 className="text-zinc-200 font-bold mb-1 flex items-center gap-2">
                    <Heart className="w-4 h-4 text-zinc-500" /> Execute Computation
                  </h4>
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    Execute the string submission. <strong>Warning:</strong> Continuous syntax rejection exhausts available module attempts.
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="relative flex items-start gap-4 p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/40 hover:bg-zinc-900/50 hover:border-zinc-700/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-rose-950/50 border border-rose-800 text-rose-400 flex items-center justify-center flex-shrink-0 font-mono font-bold shadow-[0_0_15px_rgba(244,63,94,0.15)]">3</div>
                <div>
                  <h4 className="text-zinc-200 font-bold mb-1 flex items-center gap-2">
                    <Swords className="w-4 h-4 text-zinc-500" /> Secondary Review
                  </h4>
                  <p className="text-sm text-zinc-500 leading-relaxed">
                    If formally accepted, the module transitions into the secondary evaluation state requiring active algorithmic execution tests.
                  </p>
                </div>
              </div>
            </div>

            {/* Launch Button */}
            <div className="pt-6">
              <motion.button
                className="group relative w-full flex items-center justify-center gap-3 py-5 bg-zinc-100 hover:bg-white text-zinc-950 font-bold text-sm tracking-[0.2em] uppercase rounded-2xl transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] active:scale-95"
                onClick={() => startLevel()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Sparkles className="w-5 h-5 text-zinc-500" />
                <span>Execute Module</span>
                <ChevronRight className="w-5 h-5 text-zinc-500 group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </div>
            
          </motion.div>
        </div>

      </div>
    </motion.div>
  );
}
