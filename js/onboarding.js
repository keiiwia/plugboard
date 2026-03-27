const OB_STEPS = [
  {
    num: "01 / 04",
    title: "The Plugboard",
    body: `Before you can speak, you must wire your words together.<br><br>
The board holds <strong>nine sockets</strong>. Each carries a word \u2014 a fragment of language you can reach for.<br><br>
Click any socket to select it. Click a second to run a cable between them.`,
    hint: "\u2014 Plug any socket into CORPUS to continue \u2014",
    highlight: [0, 1, 2, 3, 5, 6, 7, 8],
  },
  {
    num: "02 / 04",
    title: "Making a Connection",
    body: `That cable becomes your response \u2014 two words strung together into something that almost sounds like speech.<br><br>
You can make <strong>multiple connections</strong> at once. Each pair adds to your output, for better or worse.`,
    hint: "\u2014 Plug any socket into CORPUS to continue \u2014",
    highlight: [],
  },
  {
    num: "03 / 04",
    title: "CORPUS",
    body: `The center socket is <strong>CORPUS</strong> \u2014 the anchor of your possession.<br><br>
Plugging into it during a round restores your integrity. But you lose your voice. The response goes silent.`,
    hint: "\u2014 Plug any socket into CORPUS to continue \u2014",
    highlight: [4],
  },
  {
    num: "04 / 04",
    title: "Integrity & Suspicion",
    body: `Your <strong>possession integrity</strong> drains constantly. Suspicion rises with every strange reply.<br><br>
You have 30 seconds per round. If integrity hits zero, or suspicion reaches its limit \u2014 you are expelled.`,
    hint: "\u2014 Plug any socket into CORPUS to begin \u2014",
    highlight: [4],
  },
];

// ── INIT ──

function initOnboarding() {
  buildObBoard();
  renderObStep(0);
}

// ── DEMO BOARD ──

function buildObBoard() {
  const board = document.getElementById("ob-board");
  board.querySelectorAll(".ob-socket-wrap").forEach(e => e.remove());
  for (let i = 0; i < 9; i++) {
    const wrap  = document.createElement("div");
    wrap.className = "socket-wrap ob-socket-wrap" + (i === 4 ? " corpus" : "");
    wrap.dataset.idx = i;
    const body  = document.createElement("div"); body.className = "socket-body";
    const label = document.createElement("div"); label.className = "socket-word";
    label.textContent = obWords[i];
    wrap.appendChild(body);
    wrap.appendChild(label);
    wrap.addEventListener("click", () => onObSocketClick(i));
    board.appendChild(wrap);
  }
}

function onObSocketClick(idx) {
  if (obSelected === null) {
    obSelected = idx;
    getObSocketEl(idx).classList.add("selected");
  } else if (obSelected === idx) {
    getObSocketEl(idx).classList.remove("selected");
    obSelected = null;
  } else {
    const a = obSelected, b = idx;
    obConnections = obConnections.filter(c => c.a !== a && c.b !== a && c.a !== b && c.b !== b);
    obConnections.push({ a, b });
    getObSocketEl(obSelected).classList.remove("selected");
    obSelected = null;
    drawObCables();
    updateObSentence();
    if (a === 4 || b === 4) {
      setTimeout(() => {
        if (obStep < OB_STEPS.length - 1) renderObStep(obStep + 1);
        else startGame();
      }, 500);
    }
  }
}

function getObSocketEl(idx) {
  return document.querySelector(`#ob-board .ob-socket-wrap[data-idx="${idx}"]`);
}

function drawObCables() {
  const svg  = document.getElementById("ob-cables-svg");
  svg.innerHTML = "";
  const board = document.getElementById("ob-board");
  const rect  = board.getBoundingClientRect();
  const COLORS = ["#507840", "#a03018", "#b08030", "#3a506b"];

  obConnections.forEach(({ a, b }, ci) => {
    const elA = getObSocketEl(a)?.querySelector(".socket-body");
    const elB = getObSocketEl(b)?.querySelector(".socket-body");
    if (!elA || !elB) return;
    const rA = elA.getBoundingClientRect(), rB = elB.getBoundingClientRect();
    const x1 = rA.left + rA.width  / 2 - rect.left, y1 = rA.top + rA.height / 2 - rect.top;
    const x2 = rB.left + rB.width  / 2 - rect.left, y2 = rB.top + rB.height / 2 - rect.top;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + Math.abs(x2 - x1) * 0.24 + 10;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${x1},${y1} Q${mx},${my} ${x2},${y2}`);
    path.setAttribute("class", "cable-path");
    path.setAttribute("stroke", COLORS[ci % COLORS.length]);
    svg.appendChild(path);
  });
}

function updateObSentence() {
  const el = document.getElementById("ob-sentence-out");
  if (obConnections.length === 0) { el.textContent = "\u2014"; el.style.color = ""; return; }
  const hasCorpus = obConnections.some(c => c.a === 4 || c.b === 4);
  if (hasCorpus) {
    el.style.color  = "var(--oxide-hi)";
    el.textContent  = "[anchored to CORPUS \u2014 silent]";
  } else {
    el.style.color  = "var(--green-hi)";
    el.textContent  = obConnections.map(({ a, b }) => `${obWords[a]} \u2014 ${obWords[b]}`).join(" \u00b7 ");
  }
}

// ── STEP RENDERING ──

function renderObStep(n) {
  obStep = n;
  const step = OB_STEPS[n];
  document.querySelectorAll(".ob-dot").forEach((d, i) => d.classList.toggle("active", i === n));
  document.getElementById("ob-panel-num").textContent = step.num;

  const content = document.getElementById("ob-step-content");
  content.style.opacity = "0";
  setTimeout(() => {
    content.innerHTML = `
      <div class="ob-step-num">${step.num}</div>
      <div class="ob-step-title">${step.title}</div>
      <div class="ob-step-body">${step.body}</div>
      <div class="ob-hint">${step.hint}</div>
    `;
    content.style.opacity = "1";
  }, 200);

  // Step 4: swap demo board for live status widget
  const board       = document.getElementById("ob-board");
  const sentenceOut = document.getElementById("ob-sentence-out");
  const demoLabel   = document.getElementById("ob-demo-label");
  let statusDemo    = document.getElementById("ob-status-demo");

  if (n === 3) {
    board.style.display       = "none";
    sentenceOut.style.display = "none";
    demoLabel.textContent     = "Live readout";

    if (!statusDemo) {
      statusDemo    = document.createElement("div");
      statusDemo.id = "ob-status-demo";
      statusDemo.innerHTML = `
        <div class="ob-status-row">
          <div class="ob-status-cell">
            <div class="ob-status-lbl">Possession Integrity</div>
            <div id="ob-health-track"><div id="ob-health-fill"></div></div>
          </div>
        </div>
        <div class="ob-status-row">
          <div class="ob-status-cell">
            <div class="ob-status-lbl">Timer</div>
            <div class="ob-status-val" id="ob-timer-val">30</div>
          </div>
          <div class="ob-status-cell">
            <div class="ob-status-lbl">Suspicion</div>
            <div class="ob-status-val" id="ob-suspicion-val">0%</div>
          </div>
        </div>
        <div class="ob-status-caption">
          Integrity drains continuously.<br>
          Suspicion rises with each strange reply.
        </div>
      `;
      document.getElementById("ob-demo-panel").insertBefore(statusDemo, sentenceOut);
    } else {
      statusDemo.style.display = "flex";
    }
    startObStatusDemo();

  } else {
    board.style.display       = "";
    sentenceOut.style.display = "";
    demoLabel.textContent     = "Try the board";
    if (statusDemo) { statusDemo.style.display = "none"; stopObStatusDemo(); }
  }

  // Socket highlight states
  document.querySelectorAll("#ob-board .ob-socket-wrap").forEach(el => {
    el.classList.remove("ob-highlight", "ob-dim");
  });
  if (step.highlight.length === 1 && step.highlight[0] === 4) {
    document.querySelectorAll("#ob-board .ob-socket-wrap").forEach(el =>
      parseInt(el.dataset.idx) === 4 ? el.classList.add("ob-highlight") : el.classList.add("ob-dim")
    );
  } else if (step.highlight.length > 0) {
    document.querySelectorAll("#ob-board .ob-socket-wrap").forEach(el => {
      const idx = parseInt(el.dataset.idx);
      (step.highlight.includes(idx) || idx === 4)
        ? el.classList.add("ob-highlight")
        : el.classList.add("ob-dim");
    });
  } else {
    getObSocketEl(4)?.classList.add("ob-highlight");
  }

  // Reset demo board state between steps
  obConnections = [];
  obSelected    = null;
  drawObCables();
  updateObSentence();
  document.querySelectorAll("#ob-board .ob-socket-wrap").forEach(el => {
    el.classList.remove("selected", "connected");
    if (parseInt(el.dataset.idx) === 4) el.classList.add("corpus");
  });
}

// ── STATUS DEMO (step 4) ──

let obStatusInterval = null;

function startObStatusDemo() {
  stopObStatusDemo();
  let obTimer = 30, obSuspicion = 0;
  const timerEl = document.getElementById("ob-timer-val");
  const suspEl  = document.getElementById("ob-suspicion-val");
  if (timerEl) timerEl.textContent = "30";
  if (suspEl)  { suspEl.textContent = "0%"; suspEl.className = "ob-status-val"; }

  obStatusInterval = setInterval(() => {
    obTimer    = Math.max(0, obTimer - 1);
    obSuspicion = Math.min(100, obSuspicion + 3);

    const t = document.getElementById("ob-timer-val");
    const s = document.getElementById("ob-suspicion-val");
    if (!t || !s) { stopObStatusDemo(); return; }

    t.textContent = obTimer;
    t.className   = "ob-status-val" + (obTimer <= 10 ? " danger" : "");
    s.textContent = obSuspicion + "%";
    s.className   = "ob-status-val" + (obSuspicion >= 60 ? " danger" : obSuspicion >= 30 ? " warning" : "");

    if (obTimer <= 0) {
      setTimeout(() => {
        obTimer = 30; obSuspicion = 0;
        if (t) { t.textContent = "30"; t.className = "ob-status-val"; }
        if (s) { s.textContent = "0%"; s.className = "ob-status-val"; }
      }, 800);
    }
  }, 400);
}

function stopObStatusDemo() {
  clearInterval(obStatusInterval);
  obStatusInterval = null;
}
