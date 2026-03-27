function buildBoard() {
  const pb = document.getElementById("plugboard");
  pb.querySelectorAll(".socket-wrap").forEach(el => el.remove());
  for (let i = 0; i < 9; i++) {
    const wrap  = document.createElement("div");
    wrap.className = "socket-wrap" + (i === CORPUS_IDX ? " corpus" : "");
    wrap.dataset.idx = i;
    const body  = document.createElement("div"); body.className = "socket-body";
    const label = document.createElement("div"); label.className = "socket-word";
    label.textContent = words[i];
    wrap.appendChild(body);
    wrap.appendChild(label);
    wrap.addEventListener("click", () => onSocketClick(i));
    pb.appendChild(wrap);
  }
}

function onSocketClick(idx) {
  if (!gameActive) return;
  if (selectedSocket === null) {
    selectedSocket = idx;
    getSocketEl(idx).classList.add("selected");
  } else if (selectedSocket === idx) {
    getSocketEl(idx).classList.remove("selected");
    selectedSocket = null;
  } else {
    const a = selectedSocket, b = idx;
    connections = connections.filter(c => c.a !== a && c.b !== a && c.a !== b && c.b !== b);
    connections.push({ a, b });
    getSocketEl(selectedSocket).classList.remove("selected");
    selectedSocket = null;
    updateBoard();
    updateSentence();
  }
}

function getSocketEl(idx) {
  return document.querySelector(`#plugboard .socket-wrap[data-idx="${idx}"]`);
}

function updateBoard() {
  document.querySelectorAll("#plugboard .socket-wrap").forEach(el => {
    el.classList.remove("connected", "selected");
    if (parseInt(el.dataset.idx) === CORPUS_IDX) el.classList.add("corpus");
  });
  if (selectedSocket !== null) getSocketEl(selectedSocket)?.classList.add("selected");
  connections.forEach(c => {
    getSocketEl(c.a)?.classList.add("connected");
    getSocketEl(c.b)?.classList.add("connected");
  });
  drawCables();
  updateConnectionsList();
}

function drawCables() {
  const svg  = document.getElementById("cables-svg");
  svg.innerHTML = "";
  const pb   = document.getElementById("plugboard");
  const rect = pb.getBoundingClientRect();
  const COLORS = ["#507840", "#a03018", "#b08030", "#3a506b", "#6b3a5a"];

  connections.forEach(({ a, b }, ci) => {
    const elA = getSocketEl(a)?.querySelector(".socket-body");
    const elB = getSocketEl(b)?.querySelector(".socket-body");
    if (!elA || !elB) return;

    const rA = elA.getBoundingClientRect(), rB = elB.getBoundingClientRect();
    const x1 = rA.left + rA.width  / 2 - rect.left;
    const y1 = rA.top  + rA.height / 2 - rect.top;
    const x2 = rB.left + rB.width  / 2 - rect.left;
    const y2 = rB.top  + rB.height / 2 - rect.top;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + Math.abs(x2 - x1) * 0.28 + 14;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M${x1},${y1} Q${mx},${my} ${x2},${y2}`);
    path.setAttribute("class", "cable-path");
    path.setAttribute("stroke", COLORS[ci % COLORS.length]);
    svg.appendChild(path);
  });
}

function updateConnectionsList() {
  const list = document.getElementById("connections-list");
  list.innerHTML = "";
  connections.forEach(({ a, b }) => {
    const tag = document.createElement("div");
    tag.className = "conn-tag";
    tag.textContent = `${words[a]} \u2014 ${words[b]}`;
    list.appendChild(tag);
  });
}

function updateSentence() {
  const el = document.getElementById("built-sentence");
  if (connections.length === 0) {
    el.textContent = "\u2014";
    el.style.color = "";
    return;
  }
  const hasCorpus = connections.some(c => c.a === CORPUS_IDX || c.b === CORPUS_IDX);
  if (hasCorpus) {
    el.style.color = "var(--oxide-hi)";
    el.textContent = "[anchored to CORPUS \u2014 silent]";
  } else {
    el.style.color = "var(--green-hi)";
    el.textContent = connections
      .map(({ a, b }) => `${words[a]} \u2014 ${words[b]}`)
      .join("  \u00b7  ");
  }
}

function clearConnections() {
  connections = [];
  selectedSocket = null;
  updateBoard();
  updateSentence();
}
