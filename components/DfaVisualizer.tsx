"use client";

import { motion } from "framer-motion";
import useGameStore, { runDFA } from "@/store/gameStore";
import type { DFALevel, DFAState } from "@/store/gameStore";

/* ─── Pure SVG DFA Graph ─── */

function DfaGraph({
  level,
  currentStateId,
}: {
  level: DFALevel;
  currentStateId: string;
}) {
  const stateCount = level.states.length;
  const spacing = 160;
  const nodeRadius = 36;
  const padX = 80;
  const padTop = 130;
  const totalWidth = padX * 2 + (stateCount - 1) * spacing;
  const totalHeight = 340;

  // Node positions
  const centers: Record<string, { cx: number; cy: number }> = {};
  level.states.forEach((state: DFAState, index: number) => {
    centers[state.id] = { cx: padX + index * spacing, cy: padTop + 50 };
  });

  // Merge edges sharing from→to
  interface MergedEdge { from: string; to: string; symbols: string[]; isSelfLoop: boolean }
  const edgeMap = new Map<string, MergedEdge>();
  for (const state of level.states) {
    for (const sym of level.alphabet) {
      const target = level.transitions[state.id][sym];
      const key = `${state.id}|${target}`;
      const existing = edgeMap.get(key);
      if (existing) { existing.symbols.push(sym); }
      else { edgeMap.set(key, { from: state.id, to: target, symbols: [sym], isSelfLoop: state.id === target }); }
    }
  }
  const edges = Array.from(edgeMap.values());
  const hasReverse = (from: string, to: string): boolean => edgeMap.has(`${to}|${from}`);

  return (
    <svg width="100%" viewBox={`0 0 ${totalWidth} ${totalHeight}`} className="mx-auto max-w-full">
      <defs>
        <marker id="arrow-default" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#3f3f46" />
        </marker>
        <marker id="arrow-active" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#22d3ee" />
        </marker>
      </defs>

      {/* Start arrow */}
      {centers[level.startState] && (() => {
        const c = centers[level.startState];
        const isActive = level.startState === currentStateId;
        return (
          <g>
            <line x1={c.cx - nodeRadius - 30} y1={c.cy} x2={c.cx - nodeRadius - 2} y2={c.cy}
              stroke={isActive ? "#22d3ee" : "#3f3f46"} strokeWidth={1.5}
              markerEnd={isActive ? "url(#arrow-active)" : "url(#arrow-default)"} />
            <text x={c.cx - nodeRadius - 42} y={c.cy - 8}
              fill={isActive ? "#22d3ee" : "#71717a"} fontFamily="monospace" fontSize="9" textAnchor="end">
              start
            </text>
          </g>
        );
      })()}

      {/* Edges */}
      {edges.map((edge) => {
        const fc = centers[edge.from];
        const tc = centers[edge.to];
        if (!fc || !tc) return null;
        const strokeColor = "#3f3f46";
        const textColor = "#71717a";
        const strokeW = 1.2;
        const markerId = "url(#arrow-default)";
        const labelText = edge.symbols.join(",");

        if (edge.isSelfLoop) {
          const cx = fc.cx;
          const topY = fc.cy - nodeRadius;
          const r = 22;
          return (
            <g key={`edge-${edge.from}-${edge.to}`}>
              <path d={`M ${cx - 14} ${topY - 4} A ${r} ${r} 0 1 1 ${cx + 14} ${topY - 4}`}
                fill="none" stroke={strokeColor} strokeWidth={strokeW} markerEnd={markerId} />
              <text x={cx} y={topY - r * 2 - 6} textAnchor="middle" fill={textColor}
                fontFamily="monospace" fontSize="11" fontWeight="600">{labelText}</text>
            </g>
          );
        }

        const dx = tc.cx - fc.cx;
        const dy = tc.cy - fc.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const nx = dx / (dist || 1);
        const ny = dy / (dist || 1);
        const startX = fc.cx + nx * (nodeRadius + 2);
        const startY = fc.cy + ny * (nodeRadius + 2);
        const endX = tc.cx - nx * (nodeRadius + 12);
        const endY = tc.cy - ny * (nodeRadius + 12);
        
        const fromIdx = level.states.findIndex(s => s.id === edge.from);
        const toIdx = level.states.findIndex(s => s.id === edge.to);
        const distIdx = Math.abs(fromIdx - toIdx);
        
        const needsCurve = hasReverse(edge.from, edge.to) || distIdx > 1;
        const curveMagnitude = needsCurve ? 50 + (distIdx > 1 ? distIdx * 45 : 0) : 0;
        
        const perpX = -ny * curveMagnitude;
        const perpY = nx * curveMagnitude;
        const midX = (startX + endX) / 2 + perpX;
        const midY = (startY + endY) / 2 + perpY;
        const labelOffX = perpX * 0.8;
        const labelOffY = perpY * 0.8 - 8;

        return (
          <g key={`edge-${edge.from}-${edge.to}`}>
            {needsCurve ? (
              <path d={`M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`}
                fill="none" stroke={strokeColor} strokeWidth={strokeW} markerEnd={markerId} />
            ) : (
              <line x1={startX} y1={startY} x2={endX} y2={endY}
                stroke={strokeColor} strokeWidth={strokeW} markerEnd={markerId} />
            )}
            <text x={(startX + endX) / 2 + labelOffX} y={(startY + endY) / 2 + labelOffY}
              textAnchor="middle" fill={textColor} fontFamily="monospace" fontSize="11" fontWeight="600">
              {labelText}
            </text>
          </g>
        );
      })}

      {/* State nodes */}
      {level.states.map((state: DFAState) => {
        const c = centers[state.id];
        const isActive = state.id === currentStateId;

        let fillColor: string;
        let strokeColorNode: string;
        let textColorNode: string;

        if (state.isTrap) {
          fillColor = isActive ? "#7f1d1d" : "#1c0a0a";
          strokeColorNode = "#be123c";
          textColorNode = "#fda4af";
        } else if (isActive) {
          fillColor = "#083344";
          strokeColorNode = "#22d3ee";
          textColorNode = "#67e8f9";
        } else {
          fillColor = "#1c1c1e";
          strokeColorNode = "#3f3f46";
          textColorNode = "#a1a1aa";
        }

        return (
          <g key={`node-${state.id}`}>
            {/* Accept ring */}
            {state.isAccept && (
              <circle cx={c.cx} cy={c.cy} r={nodeRadius + 5} fill="none" stroke="#34d399" strokeWidth={1.5} />
            )}
            {/* Active glow */}
            {isActive && (
              <circle cx={c.cx} cy={c.cy} r={nodeRadius + 8} fill="none"
                stroke={state.isTrap ? "#be123c" : "#22d3ee"} strokeWidth={0.8} opacity={0.3}>
                <animate attributeName="r" values={`${nodeRadius + 6};${nodeRadius + 14};${nodeRadius + 6}`} dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.35;0.1;0.35" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            {/* Node */}
            <circle cx={c.cx} cy={c.cy} r={nodeRadius} fill={fillColor} stroke={strokeColorNode} strokeWidth={2} />
            {/* Label */}
            <text x={c.cx} y={c.cy + 1} textAnchor="middle" dominantBaseline="middle"
              fill={textColorNode} fontFamily="monospace" fontSize="12" fontWeight="bold">
              {state.label}
            </text>
            {/* Description */}
            <text x={c.cx} y={c.cy + nodeRadius + 16} textAnchor="middle" fill="#52525b" fontFamily="monospace" fontSize="8">
              {state.description.length > 20 ? state.description.substring(0, 20) + "…" : state.description}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function DfaVisualizer() {
  const currentLevel = useGameStore((s) => s.currentLevel);
  const levels = useGameStore((s) => s.levels);
  const inputString = useGameStore((s) => s.inputString);

  const level = levels[currentLevel];
  if (!level) return null;

  const { finalState, stateHistory } = runDFA(level, inputString);

  // Transition log
  const logEntries: Array<{ sym: string; from: string; to: string }> = [];
  for (let i = 0; i < inputString.length; i++) {
    logEntries.push({ sym: inputString[i], from: stateHistory[i], to: stateHistory[i + 1] });
  }
  const visibleLog = logEntries.slice(-15);

  return (
    <motion.div
      className="flex-1 h-full overflow-y-auto bg-zinc-950 p-4 lg:p-8 flex flex-col"
      initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      exit={{ x: -50, opacity: 0 }} transition={{ duration: 0.25 }}
    >
      {/* Background glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-cyan-500/[0.02] blur-[120px] pointer-events-none" />

      <div className="relative z-10">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em]">Progress</span>
            <span className="font-mono text-[10px] text-zinc-500">{currentLevel + 1}/5</span>
          </div>
          <div className="h-1 bg-zinc-800/50 rounded-full overflow-hidden">
            <motion.div className="h-full bg-cyan-500/60 rounded-full" layout
              style={{ width: `${((currentLevel + 1) / 5) * 100}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }} />
          </div>
        </div>

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold tracking-tight text-zinc-200">Live DFA Visualization</h2>
          <p className="font-mono text-[10px] text-zinc-600 mt-1">Watch state transitions as you type in the terminal</p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Graph */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-zinc-800/40 bg-zinc-900/40 backdrop-blur-sm p-5 overflow-x-auto">
              <DfaGraph level={level} currentStateId={finalState} />
            </div>

            {/* Current State */}
            <div className="bg-zinc-900/30 backdrop-blur-sm rounded-xl border border-zinc-800/30 p-4">
              <p className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em] mb-2">Current Input</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-zinc-950/60 border border-zinc-800/30 rounded-lg p-2.5 font-mono text-base text-cyan-300 tracking-[0.15em] overflow-x-auto whitespace-nowrap min-h-[40px] flex items-center">
                  {inputString || <span className="text-zinc-700/50 text-sm">ε (empty)</span>}
                </div>
                <div className="flex-shrink-0 text-center px-3">
                  <p className="text-[8px] font-mono text-zinc-600 mb-0.5">State</p>
                  <motion.p key={finalState}
                    className="font-mono font-bold text-lg text-cyan-500"
                    initial={{ scale: 1.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                    {finalState}
                  </motion.p>
                </div>
              </div>
              <p className="mt-2.5 text-[10px] font-mono text-zinc-700 italic">
                Submit to check · Wrong answers cost a life
              </p>
            </div>
          </div>

          {/* Transition Trace */}
          <div className="lg:col-span-1">
            <div className="bg-zinc-900/30 backdrop-blur-sm rounded-xl border border-zinc-800/30 h-full flex flex-col">
              <div className="px-4 py-3 border-b border-zinc-800/20">
                <h3 className="font-mono text-[9px] text-zinc-600 uppercase tracking-[0.2em]">Transition Trace</h3>
              </div>
              <div className="flex-1 p-3 overflow-y-auto max-h-[340px]">
                {visibleLog.length === 0 ? (
                  <p className="font-mono text-[10px] text-zinc-700 italic mt-2">Type binary to see transitions</p>
                ) : (
                  <div className="space-y-0.5">
                    <div className="font-mono text-[10px] text-zinc-600 mb-1.5">
                      <span className="text-cyan-600/40">START</span> {level.startState}
                    </div>
                    {visibleLog.map((entry, idx) => {
                      const absIdx = logEntries.length - visibleLog.length + idx;
                      const isLatest = idx === visibleLog.length - 1;
                      return (
                        <motion.div key={`log-${absIdx}`}
                          className={`font-mono text-[10px] flex items-center gap-1.5 py-0.5 ${isLatest ? "text-cyan-400" : "text-zinc-500"}`}
                          initial={isLatest ? { opacity: 0, x: -4 } : false}
                          animate={{ opacity: 1, x: 0 }}>
                          <span className="text-zinc-700 w-3.5 text-right">{absIdx + 1}.</span>
                          <span className="bg-zinc-800/60 text-zinc-300 px-1.5 py-0.5 rounded text-[9px]">{entry.sym}</span>
                          <span className="text-zinc-700">→</span>
                          <span>{entry.to}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
