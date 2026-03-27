// ── CONSTANTS ── (tune these to adjust difficulty)
const CORPUS_LABEL           = "CORPUS";
const CORPUS_IDX             = 4;          // always center socket
const SUSPICION_RESET_AMOUNT = 20;         // suspicion drop between NPCs (decays each NPC)
const HEALTH_RESTORE_BASE    = 35;         // health restore between NPCs (decays each NPC)
const HEALTH_DECAY_PER_NPC   = 3;         // how much each reset shrinks per NPC survived
const RESET_FLOOR            = 10;        // minimum suspicion/health reset at any point
const HEALTH_DRAIN_NORMAL    = 0.65;      // health lost per tick when not anchored
const HEALTH_DRAIN_CORPUS    = 0.25;      // health lost per tick when anchored to CORPUS
const HEALTH_DRAIN_INTERVAL  = 300;       // ms between drain ticks
const ROUND_TIMER_SECONDS    = 30;        // seconds per round
const TYPEWRITER_SPEED_MS    = 38;        // ms per character in NPC dialogue

// Portrait suspicion thresholds — match to your image content
// horse-normal  → suspicion < semi
// horse-semi    → suspicion >= semi and < demon
// horse-demon   → suspicion >= demon
const PORTRAIT_THRESHOLDS = { semi: 30, demon: 65 };

// ── MUTABLE STATE ──
let health         = 100;
let suspicion      = 0;
let round          = 0;
let timerVal       = ROUND_TIMER_SECONDS;
let timerInterval  = null;
let healthInterval = null;
let gameActive     = false;
let currentNPC     = 0;   // index into NPC_ROSTER (wraps)
let npcCount       = 0;   // total NPCs faced this run (never wraps)
let words          = [];  // active word set for current NPC
let selectedSocket = null;
let connections    = [];  // [{a, b}] active cable pairs
let deathCause     = "suspicion"; // "suspicion" | "integrity" | "timer"
let currentHorseState = "normal"; // "normal" | "semi" | "demon"

// Flat conversations array for current NPC — rebuilt at NPC start from NPC_ROSTER
let CONVERSATIONS  = [];

// Onboarding state
let obStep        = 0;
let obConnections = [];
let obSelected    = null;
const obWords     = ["SORRY", "FINE", "TIRED", "ALMOST", "CORPUS", "STRANGE", "WORN", "HERE", "YOURS"];
