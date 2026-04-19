import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */

type DFASymbol = "0" | "1";

interface DFAState {
  id: string;
  label: string;
  description: string;
  isTrap: boolean;
  isAccept: boolean;
}

type BossMechanic =
  | "stringRain"     // Level 1: Falling strings, click valid ones
  | "substringHunt"  // Level 2: Spot "110" in scrolling stream
  | "quickJudge"     // Level 3: Accept/Reject rapid fire
  | "bitToggle"      // Level 4: Toggle bits to make even 1s
  | "moduloSiege";   // Level 5: Pick divisible-by-3 from choices

interface DFALevel {
  id: number;
  title: string;
  objective: string;
  mathDescription: string;
  states: DFAState[];
  alphabet: DFASymbol[];
  transitions: Record<string, Record<DFASymbol, string>>;
  startState: string;
  acceptStates: string[];
  hints: string[];
  boss: BossConfig;
  storyIntro: string;
  storyOutro: string;
}

interface BossConfig {
  name: string;
  lore: string;
  mechanic: BossMechanic;
  tauntOnWrong: string[];
  tauntOnRight: string[];
  hp: number;
  timerSeconds: number;
  specialMechanic: string;
  emoji: string;
}

interface BossFightState {
  bossHp: number;
  bossMaxHp: number;
  playerLives: number;
  maxLives: number;
  combo: number;
  maxCombo: number;
  roundNumber: number;
  bossMessage: string;
  lastResult: "correct" | "wrong" | null;
  timerId: ReturnType<typeof setInterval> | null;
  isRoundActive: boolean;
  stringsAnswered: number;
  stringsCorrect: number;
  timeRemaining: number;

  // Per-mechanic data
  // stringRain (Level 1): multiple strings on screen
  fallingStrings: FallingString[];

  // substringHunt (Level 2): scrolling bit stream
  bitStream: string;
  scannerPosition: number;
  scannerWindowSize: number;
  targetVisible: boolean;

  // quickJudge (Level 3): single string to judge
  currentString: string;
  currentStringAccepted: boolean;

  // bitToggle (Level 4): array of mutable bits
  toggleBits: number[];
  targetParity: "even";
  targetOnesCount: number;

  // moduloSiege (Level 5): multiple choice
  choices: { str: string; decimal: number; correct: boolean }[];
}

type GamePhase = "home" | "landing" | "dfa" | "bossIntro" | "boss" | "levelComplete" | "gameWon" | "gameOver";

interface GameState {
  phase: GamePhase;
  currentLevel: number;
  levels: DFALevel[];
  globalLives: number;
  maxGlobalLives: number;
  highestUnlockedLevel: number;
  hintsRevealed: number;
  inputString: string;
  submitMessage: string;
  submitMessageType: "info" | "success" | "error" | "warning";
  bossFight: BossFightState;
  message: string;
  messageType: "info" | "success" | "error" | "warning";
}

interface GameActions {
  goToHome: () => void;
  goToBossIntro: () => void;
  startLevel: () => void;
  goToLanding: () => void;
  setInputString: (str: string) => void;
  submitString: () => void;
  revealHint: () => void;
  resetInput: () => void;
  startBossPhase: () => void;
  stopBossTimer: () => void;
  bossTimerTick: () => void;
  nextLevel: () => void;
  restartGame: () => void;
  setMessage: (msg: string, type: GameState["messageType"]) => void;

  // Boss mechanic actions
  clickFallingString: (id: string) => void;
  strikeSubstring: () => void;
  judgeString: (accept: boolean) => void;
  toggleBit: (index: number) => void;
  submitToggle: () => void;
  pickChoice: (index: number) => void;
  _nextMechanicRound: () => void;
}

/* ═══════════════════════════════════════════
   DFA Helper
   ═══════════════════════════════════════════ */

function runDFA(
  level: DFALevel,
  input: string
): { finalState: string; accepted: boolean; stateHistory: string[] } {
  let currentState = level.startState;
  const stateHistory = [currentState];
  for (let i = 0; i < input.length; i++) {
    const sym = input[i] as DFASymbol;
    const transitions = level.transitions[currentState];
    if (transitions && transitions[sym]) {
      currentState = transitions[sym];
    }
    stateHistory.push(currentState);
  }
  return { finalState: currentState, accepted: level.acceptStates.includes(currentState), stateHistory };
}

/* ═══════════════════════════════════════════
   String Generation Helpers
   ═══════════════════════════════════════════ */

function randomBinary(min: number, max: number): string {
  const len = min + Math.floor(Math.random() * (max - min + 1));
  let s = "";
  for (let i = 0; i < len; i++) s += Math.random() < 0.5 ? "0" : "1";
  return s;
}

function generateStringForLevel(level: DFALevel, wantValid: boolean, minL: number, maxL: number): string {
  for (let attempt = 0; attempt < 80; attempt++) {
    const s = randomBinary(minL, maxL);
    if (s.length === 0) continue;
    const { accepted } = runDFA(level, s);
    if (accepted === wantValid) return s;
  }
  return randomBinary(minL, maxL);
}

/* ═══════════════════════════════════════════
   Falling String Type (Level 1)
   ═══════════════════════════════════════════ */

interface FallingString {
  id: string;
  text: string;
  accepted: boolean;
  lane: number;  // 0-3
  progress: number; // 0-100 (falls down)
  clicked: boolean;
  result: "correct" | "wrong" | null;
}

let fallingIdCounter = 0;
function createFallingString(level: DFALevel, laneCount: number): FallingString {
  const accepted = Math.random() < 0.70; // 70% chance to be valid
  const text = generateStringForLevel(level, accepted, 2, 6);
  const realAccepted = runDFA(level, text).accepted;
  return {
    id: `f-${++fallingIdCounter}`,
    text,
    accepted: realAccepted,
    lane: Math.floor(Math.random() * laneCount),
    progress: 0,
    clicked: false,
    result: null,
  };
}

/* ═══════════════════════════════════════════
   Level Definitions
   ═══════════════════════════════════════════ */

const DFA_LEVELS: DFALevel[] = [
  {
    id: 1,
    title: 'Module 1: Suffix Validation',
    objective: 'Construct a binary string that rigorously represents the suffix pattern "01". The DFA will only accept strings that end precisely with this sequence.',
    mathDescription: "L = { w ∈ {0,1}* | w ends with '01' }",
    storyIntro: "This module tests your understanding of deterministic finite automata state transitions for suffix validation. You will navigate states to ensure the string's final characters satisfy the acceptance criteria.",
    storyOutro: "Suffix validation complete. You have successfully progressed past the basic state verification module.",
    alphabet: ["0", "1"],
    startState: "s0",
    acceptStates: ["s2"],
    hints: [
      "Focus on the final two transitions of the machine.",
      'The necessary pattern means the string must END with "01".',
      'Valid string examples: "01", "001", "101", or "1101".',
    ],
    states: [
      { id: "s0", label: "s0", description: "Start / Reset", isTrap: false, isAccept: false },
      { id: "s1", label: "s1", description: "Read 0", isTrap: false, isAccept: false },
      { id: "s2", label: "s2", description: "Accept (Ends in 01)", isTrap: false, isAccept: true },
    ],
    transitions: {
      s0: { "0": "s1", "1": "s0" },
      s1: { "0": "s1", "1": "s2" },
      s2: { "0": "s1", "1": "s0" },
    },
    boss: {
      name: "Pattern Validator",
      mechanic: "stringRain",
      lore: "Identify and select the valid strings from the continuous streaming data evaluation.",
      tauntOnWrong: [
        "Incorrect validation! String rejected.",
        "Error: The selected string does not match L.",
        "Penalty applied for invalid selection.",
      ],
      tauntOnRight: [
        "String accepted. Validation successful.",
        "Correct parameter identified.",
        "System confirms valid suffix pattern.",
      ],
      hp: 8,
      timerSeconds: 30,
      specialMechanic: "CONTINUOUS STREAM: Click only the valid strings matching the DFA criteria. Incorrect selections will result in a penalty.",
      emoji: "📊",
    },
  },
  {
    id: 2,
    title: 'Module 2: Substring Recognition',
    objective: 'Identify the fixed substring "110" within the generated binary sequence. Ensure the machine successfully traverses to the accepting state upon detection.',
    mathDescription: "L = { w ∈ {0,1}* | w contains '110' }",
    storyIntro: "This module focuses on continuous substring pattern matching. The automaton requires the strict sequence '110' to appear consecutively at least once. Subsequent inputs will not alter the acceptance state.",
    storyOutro: "Substring verification complete. Proceeding to boundary constraint examination.",
    alphabet: ["0", "1"],
    startState: "p0",
    acceptStates: ["p3"],
    hints: [
      'A specific 3-character sequence must trigger the final state traversal.',
      'The necessary hidden substring is "110".',
      'Valid string examples: "110", "0110", "11010".',
    ],
    states: [
      { id: "p0", label: "p0", description: "Start", isTrap: false, isAccept: false },
      { id: "p1", label: "p1", description: "Read 1", isTrap: false, isAccept: false },
      { id: "p2", label: "p2", description: "Read 11", isTrap: false, isAccept: false },
      { id: "p3", label: "p3", description: "Accept (Found 110)", isTrap: false, isAccept: true },
    ],
    transitions: {
      p0: { "0": "p0", "1": "p1" },
      p1: { "0": "p0", "1": "p2" },
      p2: { "0": "p3", "1": "p2" },
      p3: { "0": "p3", "1": "p3" },
    },
    boss: {
      name: "Stream Scanner",
      mechanic: "substringHunt",
      lore: "A continuous bit stream is being processed. Identify the exact moment the target substring enters the buffer.",
      tauntOnWrong: [
        "Error: Substring not detected in active window.",
        "Incorrect execution. Pattern mismatch.",
        "Validation failed on buffer slice.",
      ],
      tauntOnRight: [
        "Pattern recognized. Buffer advancing.",
        "Correct substring isolated.",
        "Target matched in data stream.",
      ],
      hp: 6,
      timerSeconds: 30,
      specialMechanic: "BUFFER ANALYSIS: Monitor the scrolling bit stream. Press Space to execute when exactly '110' is contained within the active reading window.",
      emoji: "🔍",
    },
  },
  {
    id: 3,
    title: 'Module 3: Boundary Conditions',
    objective: 'Construct a string that strictly fulfills the required boundary constraints: it must explicitly begin with "1" and end with "0".',
    mathDescription: "L = { w ∈ {0,1}* | w starts with '1' and ends with '0' }",
    storyIntro: "This automaton tests absolute boundary constraints. It features an inescapable 'dead state' (trap) for invalid prefix conditions. If the initial input is a '0', the computation fundamentally terminates.",
    storyOutro: "Boundary condition verification successfully completed. Proceeding to quantitative state analysis.",
    alphabet: ["0", "1"],
    startState: "r0",
    acceptStates: ["r2"],
    hints: [
      'Your string needs to obey two absolute layout rules simultaneously.',
      'The string must START with "1" AND END with "0". Starting with 0 forces a permanent trap state.',
      'Valid string examples: "10", "110", "1010", or "11100".',
    ],
    states: [
      { id: "r0", label: "r0", description: "Start", isTrap: false, isAccept: false },
      { id: "r1", label: "r1", description: "Valid Prefix", isTrap: false, isAccept: false },
      { id: "r2", label: "r2", description: "Accept (Valid Suffix)", isTrap: false, isAccept: true },
      { id: "dead", label: "dead", description: "TRAP STATE", isTrap: true, isAccept: false },
    ],
    transitions: {
      r0: { "0": "dead", "1": "r1" },
      r1: { "0": "r2", "1": "r1" },
      r2: { "0": "r2", "1": "r1" },
      dead: { "0": "dead", "1": "dead" },
    },
    boss: {
      name: "Logic Gatekeeper",
      mechanic: "quickJudge",
      lore: "Rapidly evaluate randomly generated strings against the defined L = { starts 1, ends 0 } constraints.",
      tauntOnWrong: [
        "Evaluation failed. Check both prefix and suffix.",
        "Incorrect judgement logged.",
        "Warning: Dead state condition triggered or suffix invalid.",
      ],
      tauntOnRight: [
        "Evaluation confirmed.",
        "Logic boundary respected.",
        "Correct approval operation.",
      ],
      hp: 10,
      timerSeconds: 3,
      specialMechanic: "QUICK EVALUATION: Rapidly Approve or Reject generated strings based solely on the active ruleset. Strict 3-second evaluation window.",
      emoji: "⚙️",
    },
  },
  {
    id: 4,
    title: 'Module 4: Parity Checking',
    objective: 'Ensure the total algorithmic count of the symbol "1" in your string is strictly an even number. The computation flips state per instance of the target bit.',
    mathDescription: "L = { w ∈ {0,1}* | w contains an even number of '1's }",
    storyIntro: "This module practically explores binary parity. The automaton tracks the dynamic odd/even oscillation of the '1' symbol count across the string.",
    storyOutro: "Parity verification succeeds. Unlocking finale: the modular arithmetic core.",
    alphabet: ["0", "1"],
    startState: "e0",
    acceptStates: ["e0"],
    hints: [
      'Count the number of 1s in your string.',
      'The rule is: your string must have an EVEN number of 1s (0, 2, 4, 6...).',
      'Valid string examples: "0", "11", "0110", or "1001". Zero 1s mathematically counts as even!',
    ],
    states: [
      { id: "e0", label: "e0", description: "Accept (Even 1s)", isTrap: false, isAccept: true },
      { id: "e1", label: "e1", description: "Odd 1s", isTrap: false, isAccept: false },
    ],
    transitions: {
      e0: { "0": "e0", "1": "e1" },
      e1: { "0": "e1", "1": "e0" },
    },
    boss: {
      name: "Parity Checker",
      mechanic: "bitToggle",
      lore: "Manipulate the generated bit array to satisfy the randomized parity target condition precisely.",
      tauntOnWrong: [
        "Calculation error: Target node count mismatch.",
        "Parity mismatch reported.",
        "Incorrect toggle configuration calculated.",
      ],
      tauntOnRight: [
        "Boolean condition perfectly fulfilled.",
        "Parity successfully shifted.",
        "Configuration confirmed.",
      ],
      hp: 8,
      timerSeconds: 8,
      specialMechanic: "BIT MANIPULATION: Toggle the provided 8-bit stream to precisely match the dynamically generated target mathematical count of 1s.",
      emoji: "🎛️",
    },
  },
  {
    id: 5,
    title: 'Module 5: Modular Arithmetic',
    objective: 'Construct a binary string whose decimal numeric equivalent resolves accurately to a multiple of 3 with no remainder.',
    mathDescription: "L = { w ∈ {0,1}* | val(w) mod 3 = 0 }",
    storyIntro: "This final module demonstrates how DFAs can compute mathematical divisibility. Reading the binary string left to right, the states track the dynamically computed decimal remainder modulo 3.",
    storyOutro: "Mathematical proof finalized. Computation sequence successful. All modules cleared.",
    alphabet: ["0", "1"],
    startState: "d0",
    acceptStates: ["d0"],
    hints: [
      'Check if your binary number is natively divisible by 3.',
      'DFA natively tracks the remainder mod 3 via formula: new_rem = (2 × old_rem + bit) mod 3.',
      'Valid string examples: "0" (=0), "11" (=3), "110" (=6), "1001" (=9), "1100" (=12).',
    ],
    states: [
      { id: "d0", label: "d0", description: "Rem 0 (Accept)", isTrap: false, isAccept: true },
      { id: "d1", label: "d1", description: "Rem 1", isTrap: false, isAccept: false },
      { id: "d2", label: "d2", description: "Rem 2", isTrap: false, isAccept: false },
    ],
    transitions: {
      d0: { "0": "d0", "1": "d1" },
      d1: { "0": "d2", "1": "d0" },
      d2: { "0": "d1", "1": "d2" },
    },
    boss: {
      name: "Modulo Processor",
      mechanic: "moduloSiege",
      lore: "Evaluate three distinct binary representations simultaneously and identify the sole expression functionally divisible by 3.",
      tauntOnWrong: [
        "Evaluation failed. The processor recoups +2 execution cycles.",
        "Incorrect modulo logic interpreted.",
        "System error. Recovering processing power.",
        "Division fault flagged.",
      ],
      tauntOnRight: [
        "Modular arithmetic confirmed.",
        "Divisibility proof successful.",
        "Calculated successfully.",
      ],
      hp: 12,
      timerSeconds: 3,
      specialMechanic: "MULTIPLE CHOICE: Calculate and exclusively select the binary string expressing a mathematical multiple of 3. Incorrect answers inherently penalize progress (+2 HP restored).",
      emoji: "🖥️",
    },
  },
];

/* ═══════════════════════════════════════════
   Initial Boss State
   ═══════════════════════════════════════════ */

function createInitialBossFight(): BossFightState {
  return {
    bossHp: 0, bossMaxHp: 0, playerLives: 3, maxLives: 3,
    combo: 0, maxCombo: 0, roundNumber: 0,
    bossMessage: "", lastResult: null, timerId: null,
    isRoundActive: false, stringsAnswered: 0, stringsCorrect: 0,
    timeRemaining: 0,
    fallingStrings: [],
    bitStream: "", scannerPosition: 0, scannerWindowSize: 8, targetVisible: false,
    currentString: "", currentStringAccepted: false,
    toggleBits: [], targetParity: "even", targetOnesCount: 2,
    choices: [],
  };
}

/* ═══════════════════════════════════════════
   Boss Setup Helpers
   ═══════════════════════════════════════════ */

function setupLevel1Boss(level: DFALevel): Partial<BossFightState> {
  // Generate large initial batch — staggered positions so they're spread out
  const strings: FallingString[] = [];
  for (let i = 0; i < 6; i++) {
    const fs = createFallingString(level, 4);
    fs.progress = -i * 18; // Stagger: some start above the visible area
    strings.push(fs);
  }
  return { fallingStrings: strings };
}

function setupLevel2Boss(): Partial<BossFightState> {
  // Generate a long bit stream with some "110" patterns mixed in
  let stream = "";
  for (let i = 0; i < 80; i++) {
    if (Math.random() < 0.15 && i < 70) {
      stream += "110";
      i += 2;
    } else {
      stream += Math.random() < 0.5 ? "0" : "1";
    }
  }
  return { bitStream: stream, scannerPosition: 0, scannerWindowSize: 8 };
}

function setupLevel3Boss(level: DFALevel): Partial<BossFightState> {
  const wantValid = Math.random() < 0.5;
  const str = generateStringForLevel(level, wantValid, 2, 7);
  const { accepted } = runDFA(level, str);
  return { currentString: str, currentStringAccepted: accepted };
}

function setupLevel4Boss(): Partial<BossFightState> {
  // Pick a target count of 1s: can be 0, 2, 4, 6, or 8 (always even)
  const choices = [0, 2, 4, 6, 8];
  const targetOnesCount = choices[Math.floor(Math.random() * choices.length)];
  const len = 8;
  const bits: number[] = [];
  
  // Pick an initial ones count that is quite far from the target count to force more flipping
  let initialOnes = 0;
  if (targetOnesCount >= 4) {
    initialOnes = Math.floor(Math.random() * 3); // 0, 1, or 2
  } else {
    initialOnes = 5 + Math.floor(Math.random() * 4); // 5, 6, 7, or 8
  }
  
  for (let i = 0; i < len; i++) {
    bits.push(i < initialOnes ? 1 : 0);
  }
  
  // Shuffle the initial bits
  for (let i = bits.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bits[i], bits[j]] = [bits[j], bits[i]];
  }

  return { toggleBits: bits, targetOnesCount };
}

function setupLevel5Boss(level: DFALevel): Partial<BossFightState> {
  // Generate 3 choices, exactly 1 correct
  const choices: { str: string; decimal: number; correct: boolean }[] = [];
  // Generate one correct
  const correctStr = generateStringForLevel(level, true, 2, 8);
  const correctDec = parseInt(correctStr, 2) || 0;
  choices.push({ str: correctStr, decimal: correctDec, correct: true });
  // Generate two wrong
  for (let i = 0; i < 2; i++) {
    const s = generateStringForLevel(level, false, 2, 8);
    const d = parseInt(s, 2) || 0;
    choices.push({ str: s, decimal: d, correct: false });
  }
  // Shuffle
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { choices };
}

/* ═══════════════════════════════════════════
   Store
   ═══════════════════════════════════════════ */

const useGameStore = create<GameState & GameActions>()(
  immer((set, get) => ({
    phase: "home" as GamePhase,
    currentLevel: 0,
    levels: DFA_LEVELS,
    globalLives: 5,
    maxGlobalLives: 5,
    highestUnlockedLevel: 0,
    hintsRevealed: 0,
    inputString: "",
    submitMessage: "",
    submitMessageType: "info" as const,

    bossFight: createInitialBossFight(),
    message: "",
    messageType: "info" as const,

    /* ─── Phase ─── */

    goToHome() {
      get().stopBossTimer();
      set((s) => {
        s.phase = "home";
        s.currentLevel = 0; s.inputString = ""; s.submitMessage = "";
        s.hintsRevealed = 0; s.bossFight = createInitialBossFight();
      });
    },

    goToBossIntro() {
      get().stopBossTimer();
      set((s) => {
        s.phase = "bossIntro";
      });
    },

    goToLanding() {
      get().stopBossTimer();
      set((s) => {
        s.phase = "landing";
        s.inputString = "";
        s.submitMessage = "";
        s.hintsRevealed = 0;
        s.bossFight = createInitialBossFight();
      });
    },

    startLevel() {
      set((s) => {
        s.phase = "dfa";
        s.inputString = "";
        s.submitMessage = "";
        s.submitMessageType = "info";
        s.hintsRevealed = 0;
        s.message = "Decipher the riddle and submit a valid binary string.";
        s.messageType = "info";
      });
    },

    /* ─── DFA Phase ─── */

    setInputString(str: string) {
      const cleaned = str.replace(/[^01]/g, "");
      set((s) => { s.inputString = cleaned; s.submitMessage = ""; });
    },

    submitString() {
      const state = get();
      const level = state.levels[state.currentLevel];
      if (!level) return;
      if (state.inputString.length === 0) {
        set((s) => { s.submitMessage = "Please type a binary string first!"; s.submitMessageType = "warning"; });
        return;
      }
      const { accepted, finalState } = runDFA(level, state.inputString);
      if (accepted) {
        set((s) => {
          s.submitMessage = `✓ "${state.inputString}" ACCEPTED! Reached ${finalState}. Prepare for the boss!`;
          s.submitMessageType = "success";
        });
        setTimeout(() => { get().goToBossIntro(); }, 1500);
      } else {
        // Wrong submission: lose a global life
        set((s) => {
          s.globalLives -= 1;
          s.submitMessage = `✗ REJECTED at ${finalState}. You lost a life! (${s.globalLives} remaining)`;
          s.submitMessageType = "error";
          s.inputString = "";
        });
        // Check for game over
        const afterState = get();
        if (afterState.globalLives <= 0) {
          set((s) => {
            s.submitMessage = "💀 All lives lost! Game Over!";
            s.submitMessageType = "error";
          });
          setTimeout(() => {
            set((s) => { s.phase = "gameOver"; });
          }, 2000);
        }
      }
    },

    revealHint() {
      const state = get();
      const level = state.levels[state.currentLevel];
      if (!level) return;
      set((s) => { if (s.hintsRevealed < level.hints.length) s.hintsRevealed += 1; });
    },

    resetInput() {
      set((s) => { s.inputString = ""; s.submitMessage = ""; });
    },

    /* ─── Boss Phase ─── */

    startBossPhase() {
      get().stopBossTimer();
      const state = get();
      const level = state.levels[state.currentLevel];
      if (!level) return;

      let mechanicData: Partial<BossFightState> = {};
      switch (level.boss.mechanic) {
        case "stringRain": mechanicData = setupLevel1Boss(level); break;
        case "substringHunt": mechanicData = setupLevel2Boss(); break;
        case "quickJudge": mechanicData = setupLevel3Boss(level); break;
        case "bitToggle": mechanicData = setupLevel4Boss(); break;
        case "moduloSiege": mechanicData = setupLevel5Boss(level); break;
      }

      set((s) => {
        s.phase = "boss";
        s.bossFight = {
          ...createInitialBossFight(),
          bossHp: level.boss.hp,
          bossMaxHp: level.boss.hp,
          playerLives: 3,
          maxLives: 3,
          roundNumber: 1,
          bossMessage: level.boss.lore,
          isRoundActive: true,
          timeRemaining: level.boss.timerSeconds,
          ...mechanicData,
        };
      });

      // Start timer
      const timerId = setInterval(() => { get().bossTimerTick(); }, 1000);
      set((s) => { s.bossFight.timerId = timerId; });
    },

    bossTimerTick() {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      if (state.bossFight.timeRemaining <= 1) {
        // Time ran out
        if (level.boss.mechanic === "stringRain" || level.boss.mechanic === "substringHunt") {
          // These are continuous — time up means boss wins
          get().stopBossTimer();
          set((s) => {
            s.bossFight.isRoundActive = false;
            s.bossFight.bossMessage = "⏰ Time's up! The boss survives!";
          });
          // Check if boss still has HP
          const afterState = get();
          if (afterState.bossFight.bossHp > 0) {
            set((s) => {
              s.bossFight.playerLives = 0;
              s.bossFight.bossMessage = "💀 Time ran out! You couldn't deal enough damage!";
            });
            setTimeout(() => {
              set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
            }, 2500);
          }
          return;
        }

        // For round-based mechanics (quickJudge, bitToggle, moduloSiege) — time up on this round
        set((s) => {
          s.bossFight.timeRemaining = 0;
          s.bossFight.isRoundActive = false;
          s.bossFight.playerLives -= 1;
          s.bossFight.combo = 0;
          s.bossFight.lastResult = "wrong";
          s.bossFight.stringsAnswered += 1;
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = `⏰ Too slow! ${level.boss.tauntOnWrong[tauntIdx]}`;
          if (state.currentLevel === 4) {
            s.bossFight.bossHp = Math.min(s.bossFight.bossHp + 1, s.bossFight.bossMaxHp);
          }
        });

        const afterState = get();
        if (afterState.bossFight.playerLives <= 0) {
          get().stopBossTimer();
          set((s) => { s.bossFight.bossMessage = "💀 You have fallen!"; });
          setTimeout(() => {
            set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
          }, 2500);
          return;
        }

        setTimeout(() => { get()._nextMechanicRound(); }, 1500);
      } else {
        set((s) => { s.bossFight.timeRemaining -= 1; });

        // Level 1: Advance falling strings
        if (level.boss.mechanic === "stringRain") {
          set((s) => {
            for (const fs of s.bossFight.fallingStrings) {
              if (!fs.clicked) fs.progress += 7;
            }
            // Remove strings that fell off
            const missed = s.bossFight.fallingStrings.filter(
              (fs) => fs.progress >= 100 && !fs.clicked && fs.accepted
            );
            if (missed.length > 0) {
              // Missed valid strings — lose a life per miss
              s.bossFight.playerLives = Math.max(0, s.bossFight.playerLives - missed.length);
              s.bossFight.combo = 0;
              s.bossFight.bossMessage = `You missed ${missed.length} valid string(s)!`;
            }
            s.bossFight.fallingStrings = s.bossFight.fallingStrings.filter(
              (fs) => fs.progress < 100 || fs.clicked
            );
            // Remove clicked strings immediately  
            s.bossFight.fallingStrings = s.bossFight.fallingStrings.filter(
              (fs) => !fs.clicked
            );
            // Spawn new strings aggressively
            if (s.bossFight.fallingStrings.filter(f => !f.clicked).length < 8) {
              s.bossFight.fallingStrings.push(createFallingString(level, 4));
              if (Math.random() < 0.3) {
                const extra = createFallingString(level, 4);
                extra.progress = -10;
                s.bossFight.fallingStrings.push(extra);
              }
            }
          });

          const afterState2 = get();
          if (afterState2.bossFight.playerLives <= 0) {
            get().stopBossTimer();
            set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = "💀 Too many missed strings!"; });
            setTimeout(() => {
              set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
            }, 2500);
          }
        }

        // Level 2: Advance scanner
        if (level.boss.mechanic === "substringHunt") {
          set((s) => {
            s.bossFight.scannerPosition += 1;
            if (s.bossFight.scannerPosition > s.bossFight.bitStream.length - s.bossFight.scannerWindowSize) {
              // Reset stream with new content
              let newStream = "";
              for (let i = 0; i < 80; i++) {
                if (Math.random() < 0.18 && i < 70) {
                  newStream += "110";
                  i += 2;
                } else {
                  newStream += Math.random() < 0.5 ? "0" : "1";
                }
              }
              s.bossFight.bitStream = newStream;
              s.bossFight.scannerPosition = 0;
            }
            // Check if "110" is in scanner window
            const window = s.bossFight.bitStream.substring(
              s.bossFight.scannerPosition,
              s.bossFight.scannerPosition + s.bossFight.scannerWindowSize
            );
            s.bossFight.targetVisible = window.includes("110");
          });
        }
      }
    },

    /* ─── Level 1: String Rain ─── */

    clickFallingString(id: string) {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      const fs = state.bossFight.fallingStrings.find((f) => f.id === id);
      if (!fs || fs.clicked) return;

      set((s) => {
        const target = s.bossFight.fallingStrings.find((f) => f.id === id);
        if (!target) return;
        target.clicked = true;

        if (target.accepted) {
          // Correct! Damage boss
          target.result = "correct";
          s.bossFight.bossHp -= 1;
          s.bossFight.combo += 1;
          s.bossFight.stringsCorrect += 1;
          if (s.bossFight.combo > s.bossFight.maxCombo) s.bossFight.maxCombo = s.bossFight.combo;
          s.bossFight.lastResult = "correct";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnRight.length);
          s.bossFight.bossMessage = level.boss.tauntOnRight[tauntIdx];
        } else {
          // Wrong! Lose a life
          target.result = "wrong";
          s.bossFight.playerLives -= 1;
          s.bossFight.combo = 0;
          s.bossFight.lastResult = "wrong";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = level.boss.tauntOnWrong[tauntIdx];
        }
        s.bossFight.stringsAnswered += 1;
      });

      // Check win/lose
      const after = get();
      if (after.bossFight.bossHp <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = `${level.boss.name} has been defeated!`; });
        setTimeout(() => {
          set((s) => { s.phase = state.currentLevel >= 4 ? "gameWon" : "levelComplete"; });
        }, 2000);
      } else if (after.bossFight.playerLives <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = "💀 You have fallen!"; });
        setTimeout(() => {
          set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
        }, 2500);
      }
    },

    /* ─── Level 2: Substring Hunt ─── */

    strikeSubstring() {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      if (state.bossFight.targetVisible) {
        // Correct!
        set((s) => {
          s.bossFight.bossHp -= 1;
          s.bossFight.combo += 1;
          s.bossFight.stringsCorrect += 1;
          s.bossFight.stringsAnswered += 1;
          if (s.bossFight.combo > s.bossFight.maxCombo) s.bossFight.maxCombo = s.bossFight.combo;
          s.bossFight.lastResult = "correct";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnRight.length);
          s.bossFight.bossMessage = level.boss.tauntOnRight[tauntIdx];
          // Jump scanner ahead to avoid re-striking same "110"
          s.bossFight.scannerPosition += s.bossFight.scannerWindowSize;
        });
      } else {
        // Wrong!
        set((s) => {
          s.bossFight.playerLives -= 1;
          s.bossFight.combo = 0;
          s.bossFight.stringsAnswered += 1;
          s.bossFight.lastResult = "wrong";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = level.boss.tauntOnWrong[tauntIdx];
        });
      }

      const after = get();
      if (after.bossFight.bossHp <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = `${level.boss.name} has been defeated!`; });
        setTimeout(() => {
          set((s) => { s.phase = state.currentLevel >= 4 ? "gameWon" : "levelComplete"; });
        }, 2000);
      } else if (after.bossFight.playerLives <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = "💀 You have fallen!"; });
        setTimeout(() => {
          set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
        }, 2500);
      }
    },

    /* ─── Level 3: Quick Judge ─── */

    judgeString(accept: boolean) {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      const isCorrect = accept === state.bossFight.currentStringAccepted;
      set((s) => { s.bossFight.isRoundActive = false; s.bossFight.stringsAnswered += 1; });

      if (isCorrect) {
        set((s) => {
          s.bossFight.bossHp -= 1; s.bossFight.combo += 1; s.bossFight.stringsCorrect += 1;
          if (s.bossFight.combo > s.bossFight.maxCombo) s.bossFight.maxCombo = s.bossFight.combo;
          s.bossFight.lastResult = "correct";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnRight.length);
          s.bossFight.bossMessage = level.boss.tauntOnRight[tauntIdx];
        });
      } else {
        set((s) => {
          s.bossFight.playerLives -= 1; s.bossFight.combo = 0; s.bossFight.lastResult = "wrong";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = level.boss.tauntOnWrong[tauntIdx];
        });
      }

      const after = get();
      if (after.bossFight.bossHp <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = `${level.boss.name} has been defeated!`; });
        setTimeout(() => {
          set((s) => { s.phase = state.currentLevel >= 4 ? "gameWon" : "levelComplete"; });
        }, 2000);
        return;
      }
      if (after.bossFight.playerLives <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.bossMessage = "💀 You have fallen!"; });
        setTimeout(() => {
          set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
        }, 2500);
        return;
      }
      setTimeout(() => { get()._nextMechanicRound(); }, 1200);
    },

    /* ─── Level 4: Bit Toggle ─── */

    toggleBit(index: number) {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      set((s) => {
        if (index >= 0 && index < s.bossFight.toggleBits.length) {
          s.bossFight.toggleBits[index] = s.bossFight.toggleBits[index] === 0 ? 1 : 0;
        }
      });
    },

    submitToggle() {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      const ones = state.bossFight.toggleBits.filter(b => b === 1).length;
      const isCorrect = ones === state.bossFight.targetOnesCount;

      set((s) => { s.bossFight.isRoundActive = false; s.bossFight.stringsAnswered += 1; });

      if (isCorrect) {
        set((s) => {
          s.bossFight.bossHp -= 1; s.bossFight.combo += 1; s.bossFight.stringsCorrect += 1;
          if (s.bossFight.combo > s.bossFight.maxCombo) s.bossFight.maxCombo = s.bossFight.combo;
          s.bossFight.lastResult = "correct";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnRight.length);
          s.bossFight.bossMessage = level.boss.tauntOnRight[tauntIdx];
        });
      } else {
        set((s) => {
          s.bossFight.playerLives -= 1; s.bossFight.combo = 0; s.bossFight.lastResult = "wrong";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = `${level.boss.tauntOnWrong[tauntIdx]} (Need exactly ${state.bossFight.targetOnesCount} ones, got ${ones})`;
        });
      }

      const after = get();
      if (after.bossFight.bossHp <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = `${level.boss.name} has been defeated!`; });
        setTimeout(() => {
          set((s) => { s.phase = state.currentLevel >= 4 ? "gameWon" : "levelComplete"; });
        }, 2000);
        return;
      }
      if (after.bossFight.playerLives <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.bossMessage = "💀 You have fallen!"; });
        setTimeout(() => {
          set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
        }, 2500);
        return;
      }
      setTimeout(() => { get()._nextMechanicRound(); }, 1200);
    },

    /* ─── Level 5: Modulo Siege ─── */

    pickChoice(index: number) {
      const state = get();
      if (state.phase !== "boss" || !state.bossFight.isRoundActive) return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      const choice = state.bossFight.choices[index];
      if (!choice) return;

      set((s) => { s.bossFight.isRoundActive = false; s.bossFight.stringsAnswered += 1; });

      if (choice.correct) {
        set((s) => {
          s.bossFight.bossHp -= 1; s.bossFight.combo += 1; s.bossFight.stringsCorrect += 1;
          if (s.bossFight.combo > s.bossFight.maxCombo) s.bossFight.maxCombo = s.bossFight.combo;
          s.bossFight.lastResult = "correct";
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnRight.length);
          s.bossFight.bossMessage = level.boss.tauntOnRight[tauntIdx];
        });
      } else {
        set((s) => {
          s.bossFight.playerLives -= 1; s.bossFight.combo = 0; s.bossFight.lastResult = "wrong";
          // Boss heals!
          s.bossFight.bossHp = Math.min(s.bossFight.bossHp + 2, s.bossFight.bossMaxHp);
          const tauntIdx = Math.floor(Math.random() * level.boss.tauntOnWrong.length);
          s.bossFight.bossMessage = level.boss.tauntOnWrong[tauntIdx];
        });
      }

      const after = get();
      if (after.bossFight.bossHp <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.isRoundActive = false; s.bossFight.bossMessage = `${level.boss.name} has been defeated!`; });
        setTimeout(() => {
          set((s) => { s.phase = "gameWon"; });
        }, 2000);
        return;
      }
      if (after.bossFight.playerLives <= 0) {
        get().stopBossTimer();
        set((s) => { s.bossFight.bossMessage = "💀 You have fallen!"; });
        setTimeout(() => {
          set((s) => { s.phase = "dfa"; s.inputString = ""; s.submitMessage = ""; s.bossFight = createInitialBossFight(); });
        }, 2500);
        return;
      }
      setTimeout(() => { get()._nextMechanicRound(); }, 1200);
    },

    /* ─── Private: next round for round-based mechanics ─── */



    _nextMechanicRound() {
      const state = get();
      if (state.phase !== "boss") return;
      const level = state.levels[state.currentLevel];
      if (!level) return;

      const newRound = state.bossFight.roundNumber + 1;
      let mechanicData: Partial<BossFightState> = {};

      switch (level.boss.mechanic) {
        case "quickJudge": mechanicData = setupLevel3Boss(level); break;
        case "bitToggle": mechanicData = setupLevel4Boss(); break;
        case "moduloSiege": mechanicData = setupLevel5Boss(level); break;
        default: break;
      }

      set((s) => {
        s.bossFight.roundNumber = newRound;
        s.bossFight.isRoundActive = true;
        s.bossFight.lastResult = null;
        s.bossFight.timeRemaining = level.boss.timerSeconds;
        Object.assign(s.bossFight, mechanicData);
      });
    },

    stopBossTimer() {
      const state = get();
      if (state.bossFight.timerId !== null) clearInterval(state.bossFight.timerId);
      set((s) => { s.bossFight.timerId = null; });
    },

    /* ─── Navigation ─── */

    nextLevel() {
      get().stopBossTimer();
      set((s) => {
        s.currentLevel += 1;
        if (s.currentLevel > s.highestUnlockedLevel) {
          s.highestUnlockedLevel = s.currentLevel;
        }
        s.phase = "landing"; s.inputString = ""; s.submitMessage = "";
        s.hintsRevealed = 0; s.bossFight = createInitialBossFight();
      });
    },

    restartGame() {
      get().stopBossTimer();
      set((s) => {
        s.currentLevel = 0; s.highestUnlockedLevel = 0; s.phase = "home"; s.inputString = ""; s.submitMessage = "";
        s.globalLives = 5; s.hintsRevealed = 0; s.bossFight = createInitialBossFight(); s.message = ""; s.messageType = "info";
      });
    },

    setMessage(msg: string, type: GameState["messageType"]) {
      set((s) => { s.message = msg; s.messageType = type; });
    },
  }))
);

export default useGameStore;
export { runDFA, DFA_LEVELS };
export type {
  DFASymbol, DFAState, DFALevel, BossConfig, BossFightState, BossMechanic,
  GamePhase, GameState, GameActions, FallingString,
};
