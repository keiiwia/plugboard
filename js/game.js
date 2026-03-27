// ── SCREEN MANAGEMENT 

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function goToOnboarding() {
  const ts = document.getElementById("title-screen");
  ts.style.opacity = "0";
  setTimeout(() => {
    showScreen("onboarding-screen");
    initOnboarding();
  }, 700);
}

function startGame() {
  stopObStatusDemo();
  document.getElementById("onboarding-screen").style.opacity = "0";
  setTimeout(() => {
    showScreen("game-screen");
    document.getElementById("onboarding-screen").style.opacity = "";
  }, 500);

  gameActive = true;
  npcCount = 0;
  currentNPC = 0;
  health = 100;
  suspicion = 0;

  startHealthDrain();

  CONVERSATIONS = NPC_ROSTER[0].conversations;
  document.getElementById("npc-name-display").textContent = NPC_ROSTER[0].name;
  document.getElementById("npc-display").textContent = "#1";

  setTimeout(() => startNPC(0), 600);
}

// ── NPC LOOP ──

function startNPC(count) {
  npcCount   = count;
  currentNPC = count % NPC_ROSTER.length;
  round      = 0;

  const npc   = NPC_ROSTER[currentNPC];
  CONVERSATIONS = npc.conversations;

  document.getElementById("npc-name-display").textContent = npc.name;
  document.getElementById("npc-status-text").textContent  = "Approaching...";
  document.getElementById("npc-display").textContent      = `#${count + 1}`;

  // Reset timer display for new NPC
  timerVal = ROUND_TIMER_SECONDS;
  document.getElementById("timer-display").textContent    = timerVal;
  document.getElementById("timer-display").style.color    = "";

  // Fresh dialogue log for each NPC
  document.getElementById("dialogue-area").innerHTML = "";

  // New word set each NPC
  const set = WORD_SETS[Math.floor(Math.random() * WORD_SETS.length)];
  words = [...set];
  words[CORPUS_IDX] = CORPUS_LABEL;
  buildBoard();

  setTimeout(() => nextRound(), 600);
}

function nextRound() {
  if (round >= CONVERSATIONS.length) {
    showInterstitial();
    return;
  }
  const convo = CONVERSATIONS[round];
  round++;
  document.getElementById("round-display").textContent    = `${round} / ${CONVERSATIONS.length}`;
  document.getElementById("npc-status-text").textContent  = "Speaking...";
  clearConnections();
  typeNPCLine(convo.npc, () => {
    document.getElementById("npc-status-text").textContent = "Awaiting response";
    startTimer();
  });
}

function showInterstitial() {
  gameActive = false;
  stopTimer();

  // Partial suspicion reset — shrinks the longer you survive
  const resetAmount  = Math.max(RESET_FLOOR, SUSPICION_RESET_AMOUNT - npcCount * HEALTH_DECAY_PER_NPC);
  suspicion = Math.max(0, suspicion - resetAmount);
  document.getElementById("suspicion-display").textContent = Math.round(suspicion) + "%";

  // Partial health restore — also shrinks over time
  const healthRestore = Math.max(RESET_FLOOR, HEALTH_RESTORE_BASE - npcCount * HEALTH_DECAY_PER_NPC);
  health = Math.min(100, health + healthRestore);
  updateHealthBar();
  updatePortrait();

  const nextCount = npcCount + 1;
  const nextNPC   = NPC_ROSTER[nextCount % NPC_ROSTER.length];

  document.getElementById("interstitial-npc-name").textContent = nextNPC.name;
  document.getElementById("interstitial-intro").textContent    = nextNPC.intro;
  document.getElementById("interstitial-num").textContent      = `Encounter #${nextCount + 1}`;

  const notes = [
    `Suspicion dropped ${resetAmount}%. Integrity restored ${healthRestore}%. They don't know what you did back there.`,
    `Another one. They keep coming. Suspicion \u2212${resetAmount}%, integrity +${healthRestore}%.`,
    `You've fooled ${nextCount} so far. Each one leaves a mark. Suspicion \u2212${resetAmount}%, integrity +${healthRestore}%.`,
    `${nextCount} down. The road doesn't end. Neither do they. Suspicion \u2212${resetAmount}%, integrity +${healthRestore}%.`,
    `They're getting harder to fool. Or you're getting worse at hiding. Suspicion \u2212${resetAmount}%, integrity +${healthRestore}%.`,
  ];
  document.getElementById("interstitial-suspicion-note").textContent =
    notes[Math.min(nextCount - 1, notes.length - 1)];

  document.getElementById("interstitial-screen").classList.add("active");
}

function dismissInterstitial() {
  document.getElementById("interstitial-screen").classList.remove("active");
  gameActive = true;
  startNPC(npcCount + 1);
}

// ── DIALOGUE ──

function typeNPCLine(text, onDone) {
  const area   = document.getElementById("dialogue-area");
  const bubble = document.createElement("div"); bubble.className = "dialogue-bubble";
  const who    = document.createElement("div"); who.className = "bubble-who";
  who.textContent = NPC_ROSTER[currentNPC].name;
  const msg    = document.createElement("div"); msg.className = "bubble-text";
  msg.textContent = "";
  bubble.appendChild(who);
  bubble.appendChild(msg);
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;

  let i = 0;
  const iv = setInterval(() => {
    if (i < text.length) {
      msg.textContent += text[i++];
      area.scrollTop = area.scrollHeight;
    } else {
      clearInterval(iv);
      if (onDone) onDone();
    }
  }, TYPEWRITER_SPEED_MS);
}

function addPlayerLine(text, isEmpty) {
  const area   = document.getElementById("dialogue-area");
  const bubble = document.createElement("div"); bubble.className = "dialogue-bubble";
  const who    = document.createElement("div"); who.className = "bubble-who";
  who.textContent = "You (demon horse)";
  const msg    = document.createElement("div");
  msg.className = "bubble-text player-text" + (isEmpty ? " empty-text" : "");
  msg.textContent = text;
  bubble.appendChild(who);
  bubble.appendChild(msg);
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
}

// ── RESPONSE SUBMISSION ──

function submitResponse() {
  if (!gameActive) return;
  stopTimer();

  const hasCorpus = connections.some(c => c.a === CORPUS_IDX || c.b === CORPUS_IDX);
  const isEmpty   = connections.length === 0;
  let playerText, suspicionDelta = 0, reactionPool;

  if (isEmpty) {
    playerText   = "...";
    suspicionDelta = 20;
    deathCause   = "timer";
    reactionPool = ["...You just stared at me.", "That's not an answer.", "Why won't you speak?"];
  } else if (hasCorpus) {
    playerText   = "*silence*";
    suspicionDelta = 10;
    health = Math.min(100, health + 20);
    updateHealthBar();
    reactionPool = ["...You just stared at me.", "That's not an answer.", "Why won't you speak?"];
  } else {
    playerText = connections
      .map(({ a, b }) => `${words[a]} \u2014 ${words[b]}`)
      .join(" \u00b7 ");
    const { delta, quality } = scoreResponse();
    suspicionDelta = delta;
    reactionPool   = CONVERSATIONS[round - 1].reactions[quality];
  }

  addPlayerLine(playerText, isEmpty || hasCorpus);
  suspicion = Math.min(100, suspicion + suspicionDelta);
  document.getElementById("suspicion-display").textContent = Math.round(suspicion) + "%";
  updatePortrait();

  if (health < 40) applyGlitch();

  if (suspicion >= 100) { deathCause = "suspicion"; setTimeout(() => gameOver(), 1000); return; }
  if (health <= 0)      { deathCause = "integrity"; setTimeout(() => gameOver(), 1000); return; }

  const reaction = reactionPool[Math.floor(Math.random() * reactionPool.length)];
  setTimeout(() => {
    typeNPCLine(reaction, () => { setTimeout(() => nextRound(), 900); });
  }, 500);
}

// ── SCORING ──
// Evaluates word pair tags against the current question's profile.
// Returns { delta (suspicion to add), quality (reaction tier) }.
function scoreResponse() {
  const convo = CONVERSATIONS[round - 1];
  let goodScore = 0, badScore = 0;

  connections.forEach(({ a, b }) => {
    const allTags = [...(WORD_TAGS[words[a]] || []), ...(WORD_TAGS[words[b]] || [])];
    allTags.forEach(tag => {
      if (convo.goodTraits.includes(tag)) goodScore++;
      if (convo.badTraits.includes(tag))  badScore++;
    });
  });

  // Extra connections without good tags = more chaos = more suspicious
  const chaosPenalty = Math.max(0, connections.length - 1) * 4;
  const score = (goodScore - badScore - chaosPenalty) + (Math.floor(Math.random() * 6) - 2);

  if      (score >= 4)  return { quality: "great",     delta: 0  };
  else if (score >= 1)  return { quality: "okay",       delta: 8  };
  else if (score >= -2) return { quality: "suspicious", delta: 16 };
  else                  return { quality: "veryBad",    delta: 24 };
}

// ── TIMER ──

function startTimer() {
  timerVal = ROUND_TIMER_SECONDS;
  document.getElementById("timer-display").textContent = timerVal;
  timerInterval = setInterval(() => {
    timerVal--;
    document.getElementById("timer-display").textContent = timerVal;
    if (timerVal <= 10) document.getElementById("timer-display").style.color = "var(--oxide-hi)";
    if (timerVal <= 0)  { deathCause = "timer"; stopTimer(); submitResponse(); }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
  document.getElementById("timer-display").style.color = "";
}

// ── HEALTH ──

function startHealthDrain() {
  healthInterval = setInterval(() => {
    if (!gameActive) return;
    const hasCorpus = connections.some(c => c.a === CORPUS_IDX || c.b === CORPUS_IDX);
    health = Math.max(0, health - (hasCorpus ? HEALTH_DRAIN_CORPUS : HEALTH_DRAIN_NORMAL));
    updateHealthBar();
    if (health <= 0) { deathCause = "integrity"; gameOver(); }
  }, HEALTH_DRAIN_INTERVAL);
}

function updateHealthBar() {
  const fill = document.getElementById("health-bar-fill");
  fill.style.width      = health + "%";
  fill.style.background = health > 60 ? "var(--oxide)" : health > 30 ? "#a05010" : "var(--oxide-hi)";
}

// ── PORTRAIT ──

function updatePortrait() {
  const newState = suspicion >= PORTRAIT_THRESHOLDS.demon ? "demon"
                 : suspicion >= PORTRAIT_THRESHOLDS.semi  ? "semi"
                 : "normal";
  if (newState === currentHorseState) return;
  currentHorseState = newState;

  runGlitchTransition(() => {
    ["horse-normal", "horse-semi", "horse-demon"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove("active");
    });
    const target = document.getElementById("horse-" + newState);
    if (target) target.classList.add("active");
  });

  const badge  = document.getElementById("horse-state-badge");
  const stripe = document.getElementById("npc-suspicion-stripe");

  if (newState === "normal") {
    if (badge)  { badge.textContent = "Normal";   badge.style.color = "";                   badge.style.opacity = "0.5";  }
    if (stripe)   stripe.style.background = "var(--seam)";
  } else if (newState === "semi") {
    if (badge)  { badge.textContent = "Slipping"; badge.style.color = "var(--amber)";       badge.style.opacity = "0.85"; }
    if (stripe)   stripe.style.background = "var(--amber-dim)";
  } else {
    if (badge)  { badge.textContent = "Exposed";  badge.style.color = "var(--oxide-hi)";    badge.style.opacity = "1";    }
    if (stripe)   stripe.style.background = "var(--oxide)";
  }
}

function runGlitchTransition(onMidpoint) {
  const canvas = document.getElementById("glitch-canvas");
  const zone   = document.getElementById("portrait-horse-half");
  if (!canvas || !zone) { onMidpoint(); return; }

  const W = zone.offsetWidth, H = zone.offsetHeight;
  canvas.width  = W;
  canvas.height = H;
  canvas.style.opacity = "1";

  const ctx    = canvas.getContext("2d");
  let frame    = 0;
  const FRAMES = 18;
  let swapped  = false;

  function tick() {
    ctx.clearRect(0, 0, W, H);
    const t = frame / FRAMES;

    const slices = 12 + Math.floor(Math.random() * 10);
    for (let s = 0; s < slices; s++) {
      const y     = Math.floor(Math.random() * H);
      const h     = 2 + Math.floor(Math.random() * 18);
      const shift = (Math.random() - 0.5) * 40 * (1 - t * 0.5);
      const r     = Math.random() < 0.3 ? Math.floor(160 * (1 - t)) : 14;
      const g     = 12;
      const b     = Math.random() < 0.15 ? Math.floor(120 * (1 - t)) : 9;
      ctx.fillStyle = `rgba(${r},${g},${b},${0.7 + Math.random() * 0.3})`;
      ctx.fillRect(shift, y, W + Math.abs(shift), h);
    }

    if (Math.random() < 0.6) {
      const ly = Math.floor(Math.random() * H);
      ctx.fillStyle = `rgba(160,48,24,${0.4 * (1 - t)})`;
      ctx.fillRect(Math.random() * 10, ly, W, 1);
      ctx.fillStyle = `rgba(80,120,64,${0.3 * (1 - t)})`;
      ctx.fillRect(-Math.random() * 8, ly + 1, W, 1);
    }

    frame++;
    if (!swapped && frame >= FRAMES / 2) { swapped = true; onMidpoint(); }

    if (frame < FRAMES) {
      requestAnimationFrame(tick);
    } else {
      canvas.style.transition = "opacity 0.15s";
      canvas.style.opacity    = "0";
      setTimeout(() => { canvas.style.transition = ""; ctx.clearRect(0, 0, W, H); }, 200);
    }
  }
  requestAnimationFrame(tick);
}

// ── GLITCH (socket labels, low health) ──

function applyGlitch() {
  document.querySelectorAll("#plugboard .socket-word").forEach(el => {
    el.classList.add("glitch");
    setTimeout(() => el.classList.remove("glitch"), 250 + Math.random() * 350);
  });
  const idx = Math.floor(Math.random() * 9);
  if (idx !== CORPUS_IDX) {
    const el = document.querySelector(`#plugboard .socket-wrap[data-idx="${idx}"] .socket-word`);
    if (el) {
      const orig = el.textContent;
      el.textContent = garble(orig);
      setTimeout(() => { el.textContent = orig; }, 500);
    }
  }
}

function garble(str) {
  const ch = "\u2588\u2593\u2592\u2591\u2584\u2580\u25a0\u25a1";
  return str.split("").map(c => Math.random() < 0.5 ? ch[Math.floor(Math.random() * ch.length)] : c).join("");
}

// ── END STATES ──

function gameOver() {
  gameActive = false;
  clearInterval(timerInterval);
  clearInterval(healthInterval);

  const causeLines = {
    suspicion: "They knew. They always knew. They just needed you to confirm it.",
    integrity: "The possession collapsed. The horse is just a horse again. You are nowhere.",
    timer:     "You said nothing. Silence is its own kind of answer.",
  };
  const countLine = npcCount === 0
    ? "You didn't fool a single one."
    : `You survived ${npcCount} encounter${npcCount === 1 ? "" : "s"}.`;

  document.getElementById("gameover-msg").textContent = `${causeLines[deathCause]} ${countLine}`;
  document.getElementById("gameover-screen").classList.add("active");
}

// ── WINDOW RESIZE ──

window.addEventListener("resize", () => {
  if (gameActive) drawCables();
  if (document.getElementById("onboarding-screen").classList.contains("active")) drawObCables();
});

// ── DEBUG: Enter / Space to advance screens ──

window.addEventListener("keydown", e => {
  if (e.code !== "Enter" && e.code !== "Space") return;
  e.preventDefault();
  if      (document.getElementById("title-screen").classList.contains("active"))        goToOnboarding();
  else if (document.getElementById("onboarding-screen").classList.contains("active"))   { if (obStep < OB_STEPS.length - 1) renderObStep(obStep + 1); else startGame(); }
  else if (document.getElementById("interstitial-screen").classList.contains("active")) dismissInterstitial();
  else if (gameActive)                                                                   submitResponse();
});
