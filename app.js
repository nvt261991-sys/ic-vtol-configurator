const $ = (id) => document.getElementById(id);

const profiles = {
  "30S": ["profile 30S", "save"],
  "50S": ["profile 50S", "save"],
  "50-4": ["profile 50-4", "save"],
  "80S": ["profile 80S", "save"],
  "100S": ["profile 100S", "save"]
};

let port = null;
let reader = null;
let writer = null;
let readLoopStarted = false;

function log(message) {
  const time = new Date().toLocaleTimeString();
  $("log").textContent += `[${time}] ${message}\n`;
  $("log").scrollTop = $("log").scrollHeight;
}

function setConnected(connected) {
  $("status").textContent = connected ? "Đã kết nối" : "Chưa kết nối";
  $("status").className = `status ${connected ? "connected" : "disconnected"}`;
  $("connect").disabled = connected;
  $("disconnect").disabled = !connected;
}

async function connect() {
  if (!("serial" in navigator)) {
    alert("Trình duyệt này không hỗ trợ Web Serial. Dùng Chrome/Edge trên Android hoặc desktop.");
    return;
  }

  try {
    port = await navigator.serial.requestPort();
    await port.open({ baudRate: Number($("baud").value) });
    writer = port.writable.getWriter();
    setConnected(true);
    log(`Đã kết nối USB ở ${$("baud").value} baud`);
    startReader();
  } catch (error) {
    log(`Lỗi kết nối: ${error.message}`);
  }
}

async function startReader() {
  if (!port || readLoopStarted) return;
  readLoopStarted = true;
  const decoder = new TextDecoder();
  reader = port.readable.getReader();

  try {
    while (port?.readable) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) log(decoder.decode(value, { stream: true }));
    }
  } catch (error) {
    log(`Lỗi đọc dữ liệu: ${error.message}`);
  } finally {
    reader.releaseLock();
    reader = null;
    readLoopStarted = false;
  }
}

async function disconnect() {
  try {
    if (reader) await reader.cancel();
    if (writer) {
      writer.releaseLock();
      writer = null;
    }
    if (port) await port.close();
  } catch (error) {
    log(`Lỗi ngắt kết nối: ${error.message}`);
  } finally {
    port = null;
    setConnected(false);
    log("Đã ngắt kết nối");
  }
}

async function sendCommand(command) {
  if (!port || !writer) {
    log("Chưa kết nối thiết bị");
    return;
  }

  const ending = $("lineEnding").value;
  const payload = `${command}${ending}`;
  const encoder = new TextEncoder();
  await writer.write(encoder.encode(payload));
  log(`TX: ${command}`);
}

async function confirmDangerousAction(action) {
  const dialog = $("safetyDialog");
  dialog.returnValue = "";
  dialog.showModal();
  return new Promise((resolve) => {
    const handler = () => {
      dialog.removeEventListener("close", handler);
      resolve(dialog.returnValue === "confirm");
    };
    dialog.addEventListener("close", handler);
  }).then((confirmed) => confirmed && action());
}

$("connect").addEventListener("click", connect);
$("disconnect").addEventListener("click", disconnect);
$("send").addEventListener("click", () => sendCommand($("command").value.trim()));
$("command").addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendCommand($("command").value.trim());
});

$("loadProfile").addEventListener("click", () => {
  const commands = profiles[$("profile").value];
  confirmDangerousAction(async () => {
    for (const command of commands) await sendCommand(command);
  });
});

$("setPwm").addEventListener("click", () => {
  const channel = $("channel").value;
  const pwm = $("pwm").value;
  confirmDangerousAction(() => sendCommand(`pwm ${channel} ${pwm}`));
});

$("setDirection").addEventListener("click", () => {
  const direction = $("direction").value;
  confirmDangerousAction(() => sendCommand(`direction ${direction}`));
});

$("readStatus").addEventListener("click", () => sendCommand("status"));
$("selfTest").addEventListener("click", () => sendCommand("selftest"));
$("resetErrors").addEventListener("click", () => {
  confirmDangerousAction(() => sendCommand("clear_errors"));
});
$("clearLog").addEventListener("click", () => { $("log").textContent = ""; });

window.addEventListener("beforeunload", () => {
  if (port) disconnect();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js"));
}
