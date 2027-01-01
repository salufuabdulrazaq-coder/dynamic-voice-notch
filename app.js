const dock = document.getElementById("dock");
const pill = document.getElementById("pill");
const fill = document.getElementById("fill");
const statusEl = document.getElementById("status");
const btnHwUp = document.getElementById("btnHwUp");
const btnHwDown = document.getElementById("btnHwDown");
const btnAutoHide = document.getElementById("btnAutoHide");
const btnEdgeRight = document.getElementById("btnEdgeRight");
const btnEdgeLeft = document.getElementById("btnEdgeLeft");
const posSlider = document.getElementById("posSlider");
const posValue = document.getElementById("posValue");

let level = 0.60;
let lastHapticStep = Math.round(level * 10);
let isDragging = false;
let autoHideEnabled = true;
let collapseTimer = null;
let hideTimer = null;
let currentMode = "THIN";

function vibrate(ms = 10) {
  if (navigator.vibrate) navigator.vibrate(ms);
}

function updateStatus() {
  statusEl.textContent = `State: ${currentMode} • Level: ${Math.round(level * 100)}% • Position: ${posSlider.value}%`;
}

function clearTimers() {
  clearTimeout(collapseTimer);
  clearTimeout(hideTimer);
}

function scheduleIdle() {
  clearTimers();
  collapseTimer = setTimeout(() => {
    if (!isDragging) {
      setMode("thin");
    }
  }, 1600);

  if (autoHideEnabled) {
    hideTimer = setTimeout(() => {
      if (!isDragging) {
        dock.classList.add("hidden");
        currentMode = "FADED OUT";
        updateStatus();
      }
    }, 3200);
  }
}

function setMode(mode) {
  dock.classList.remove("hidden");
  if (mode === "thin") {
    pill.classList.add("thin");
    currentMode = "THIN";
  } else {
    pill.classList.remove("thin");
    currentMode = "BIG";
  }
  updateStatus();
}

function setLevel(newLevel, withHaptic = true) {
  level = Math.max(0, Math.min(1, newLevel));
  fill.style.height = `${Math.round(level * 100)}%`;

  const step = Math.round(level * 10);
  if (withHaptic && step !== lastHapticStep) {
    lastHapticStep = step;
    vibrate(step === 0 || step === 10 ? 22 : 10);
  }
  updateStatus();
}

function triggerButtonVolume(delta) {
  setMode("thin");
  setLevel(level + delta, true);
  scheduleIdle();
}

btnHwUp.addEventListener("click", () => triggerButtonVolume(0.08));
btnHwDown.addEventListener("click", () => triggerButtonVolume(-0.08));

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp") triggerButtonVolume(0.08);
  if (e.key === "ArrowDown") triggerButtonVolume(-0.08);
});

function updateFromPointer(clientY) {
  const rect = pill.getBoundingClientRect();
  const ratio = 1 - (clientY - rect.top) / rect.height;
  setLevel(ratio, true);
}

dock.addEventListener("pointerdown", (e) => {
  isDragging = true;
  clearTimers();
  setMode("big");
  vibrate(14);
  dock.setPointerCapture(e.pointerId);
  updateFromPointer(e.clientY);
});

dock.addEventListener("pointermove", (e) => {
  if (isDragging && dock.hasPointerCapture(e.pointerId)) {
    updateFromPointer(e.clientY);
  }
});

function endDrag(e) {
  if (!isDragging) return;
  isDragging = false;
  if (e && dock.hasPointerCapture(e.pointerId)) {
    dock.releasePointerCapture(e.pointerId);
  }
  scheduleIdle();
}

dock.addEventListener("pointerup", endDrag);
dock.addEventListener("pointercancel", endDrag);

btnEdgeRight.addEventListener("click", () => {
  dock.classList.remove("left");
  btnEdgeRight.classList.add("active");
  btnEdgeLeft.classList.remove("active");
  setMode(pill.classList.contains("thin") ? "thin" : "big");
  scheduleIdle();
});

btnEdgeLeft.addEventListener("click", () => {
  dock.classList.add("left");
  btnEdgeLeft.classList.add("active");
  btnEdgeRight.classList.remove("active");
  setMode(pill.classList.contains("thin") ? "thin" : "big");
  scheduleIdle();
});

posSlider.addEventListener("input", (e) => {
  const val = e.target.value;
  document.documentElement.style.setProperty("--dock-top", `${val}%`);
  posValue.textContent = `${val}%`;
  clearTimers();
  dock.classList.remove("hidden");
  updateStatus();
});

posSlider.addEventListener("change", scheduleIdle);

btnAutoHide.addEventListener("click", () => {
  autoHideEnabled = !autoHideEnabled;
  btnAutoHide.classList.toggle("active", autoHideEnabled);
  btnAutoHide.textContent = `Auto-Fade: ${autoHideEnabled ? "ON" : "OFF"}`;
  if (!autoHideEnabled) {
    clearTimeout(hideTimer);
    dock.classList.remove("hidden");
  } else {
    scheduleIdle();
  }
});

setLevel(level, false);
setMode("thin");
scheduleIdle();
