const statusOverlay = document.getElementById("statusOverlay");
const statusText = document.getElementById("statusText");
const progressFill = document.getElementById("progressFill");
const canvas = document.getElementById("canvas");

// Allow browser refresh / DevTools shortcuts instead of letting Emscripten SDL2 preventDefault() them
window.addEventListener("keydown", (e) => {
  const k = e.key;
  const mod = e.ctrlKey || e.metaKey;
  if (
    k === "F5" || k === "F11" || k === "F12" ||
    (mod && (k === "r" || k === "R" || k === "l" || k === "L" || k === "t" || k === "T" || k === "w" || k === "W" || (e.shiftKey && (k === "i" || k === "I" || k === "j" || k === "J"))))
  ) {
    e.stopImmediatePropagation();
  }
}, true);

const debugLog = document.getElementById("debugLog");
const logLines = [];
function appendErr(msg) {
  logLines.push(msg);
  if (debugLog) {
    debugLog.style.display = "block";
    debugLog.textContent = logLines.slice(-15).join("\n");
  }
}
window.Module = {
  canvas,
  print: (t) => { console.log("[SWOS]", t); },
  printErr: (t) => { appendErr("ERR: " + t); console.error("[SWOS ERR]", t); },
  preRun: [],
  postRun: [() => {
    statusOverlay.classList.add("hidden");
    canvas.focus();
  }],
  setStatus(text) {
    if (!text) {
      statusOverlay.classList.add("hidden");
      return;
    }
    statusText.textContent = text;
    const m = text.match(/\((\d+(?:\.\d+)?)\/(\d+)\)/);
    if (m) {
      const pct = Math.min(100, Math.round((Number(m[1]) / Number(m[2])) * 100));
      progressFill.style.width = `${pct}%`;
    }
  },
  monitorRunDependencies(left) {
    if (left === 0) {
      statusOverlay.classList.add("hidden");
    }
  }
};

// Touch Mode Toggle
const touchToggleBtn = document.getElementById("touchToggleBtn");
const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) || window.matchMedia("(pointer: coarse)").matches;
let touchMode = "auto";
function applyTouchMode() {
  const enabled = touchMode === "on" || (touchMode === "auto" && isTouchDevice);
  document.body.classList.toggle("touch-enabled", enabled);
  touchToggleBtn.textContent = `Touch: ${touchMode.toUpperCase()}`;
}
touchToggleBtn.addEventListener("click", () => {
  touchMode = touchMode === "auto" ? "on" : (touchMode === "on" ? "off" : "auto");
  applyTouchMode();
  canvas.focus();
});
applyTouchMode();

// Synthetic KeyboardEvent dispatcher for SDL2 Emscripten backend
function sendKey(type, key, code, keyCode) {
  const ev = new KeyboardEvent(type, {
    key,
    code,
    keyCode,
    which: keyCode,
    bubbles: true,
    cancelable: true
  });
  Object.defineProperty(ev, "keyCode", { get: () => keyCode });
  Object.defineProperty(ev, "which", { get: () => keyCode });
  canvas.dispatchEvent(ev);
  window.dispatchEvent(ev);
}

// Button controls (FIRE, ESC, ENTER, PAUSE)
for (const btn of document.querySelectorAll(".pad-btn[data-kc]")) {
  const active = new Set();
  const key = btn.dataset.key;
  const code = btn.dataset.code;
  const kc = Number(btn.dataset.kc);

  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    if (active.size === 0) {
      btn.classList.add("active");
      sendKey("keydown", key, code, kc);
    }
    active.add(e.pointerId);
  });

  const up = (e) => {
    e.preventDefault();
    if (!active.has(e.pointerId)) return;
    active.delete(e.pointerId);
    if (active.size === 0) {
      btn.classList.remove("active");
      sendKey("keyup", key, code, kc);
    }
  };
  btn.addEventListener("pointerup", up);
  btn.addEventListener("pointercancel", up);
  btn.addEventListener("lostpointercapture", up);
}

// 8-way analog-style virtual joystick mapped to Arrow keys
const stickPad = document.getElementById("stickPad");
const stickKnob = document.getElementById("stickKnob");
const dirState = { left: false, right: false, up: false, down: false };
let stickPointerId = null;

function setDir(name, key, code, kc, next) {
  if (dirState[name] === next) return;
  dirState[name] = next;
  sendKey(next ? "keydown" : "keyup", key, code, kc);
}

function updateStick(clientX, clientY) {
  const rect = stickPad.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxR = rect.width * 0.36;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;

  const dead = rect.width * 0.14;
  if (dist < dead) {
    setDir("left", "ArrowLeft", "ArrowLeft", 37, false);
    setDir("right", "ArrowRight", "ArrowRight", 39, false);
    setDir("up", "ArrowUp", "ArrowUp", 38, false);
    setDir("down", "ArrowDown", "ArrowDown", 40, false);
    return;
  }
  const angle = Math.atan2(dy, dx); // -PI..PI
  const deg = (angle * 180) / Math.PI;
  setDir("right", "ArrowRight", "ArrowRight", 39, deg > -67.5 && deg < 67.5);
  setDir("down", "ArrowDown", "ArrowDown", 40, deg > 22.5 && deg < 157.5);
  setDir("left", "ArrowLeft", "ArrowLeft", 37, deg > 112.5 || deg < -112.5);
  setDir("up", "ArrowUp", "ArrowUp", 38, deg < -22.5 && deg > -157.5);
}

function resetStick() {
  stickPointerId = null;
  stickKnob.style.transform = "translate(-50%, -50%)";
  setDir("left", "ArrowLeft", "ArrowLeft", 37, false);
  setDir("right", "ArrowRight", "ArrowRight", 39, false);
  setDir("up", "ArrowUp", "ArrowUp", 38, false);
  setDir("down", "ArrowDown", "ArrowDown", 40, false);
}

stickPad.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (stickPointerId !== null) return;
  stickPointerId = e.pointerId;
  try { stickPad.setPointerCapture(e.pointerId); } catch (_) {}
  updateStick(e.clientX, e.clientY);
});

stickPad.addEventListener("pointermove", (e) => {
  if (e.pointerId !== stickPointerId) return;
  e.preventDefault();
  updateStick(e.clientX, e.clientY);
});

stickPad.addEventListener("pointerup", (e) => {
  if (e.pointerId !== stickPointerId) return;
  e.preventDefault();
  resetStick();
});
stickPad.addEventListener("pointercancel", (e) => {
  if (e.pointerId !== stickPointerId) return;
  resetStick();
});
stickPad.addEventListener("lostpointercapture", (e) => {
  if (e.pointerId !== stickPointerId) return;
  resetStick();
});
