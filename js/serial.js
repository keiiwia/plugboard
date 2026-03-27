let serialPort   = null;
let serialReader = null;

async function toggleSerial() {
  if (serialPort) {
    try {
      await serialReader?.cancel();
      await serialPort.close();
    } catch (e) { /* port already closed */ }
    serialPort   = null;
    serialReader = null;
    document.getElementById("serial-btn").textContent = "// Connect Device";
    document.getElementById("serial-btn").classList.remove("connected");
    return;
  }

  if (!navigator.serial) {
    alert("Web Serial not supported. Use Chrome or Edge.");
    return;
  }

  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: 9600 });
    document.getElementById("serial-btn").textContent = "// Disconnect";
    document.getElementById("serial-btn").classList.add("connected");
    readSerial();
  } catch (e) {
    console.error("Serial connection error:", e);
  }
}

async function readSerial() {
  const decoder = new TextDecoder();
  let buffer = "";

  while (serialPort?.readable) {
    const reader = serialPort.readable.getReader();
    serialReader = reader;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value);
        const lines = buffer.split("\n");
        buffer = lines.pop(); // keep incomplete line
        for (const line of lines) parseSerialLine(line.trim());
      }
    } catch (e) {
      console.log("Serial read ended:", e);
    } finally {
      reader.releaseLock();
    }
  }
}

// Expects format: "0>2" — socket index > socket index
function parseSerialLine(line) {
  const match = line.match(/^(\d)>(\d)$/);
  if (!match) return;
  const a = parseInt(match[1]), b = parseInt(match[2]);
  if (a < 0 || a > 8 || b < 0 || b > 8) return;

  // Remove any existing connections involving these sockets, then add the new one
  connections = connections.filter(c => c.a !== a && c.b !== a && c.a !== b && c.b !== b);
  connections.push({ a, b });
  updateBoard();
  updateSentence();
}
