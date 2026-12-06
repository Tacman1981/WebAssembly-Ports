// WebAssembly Host + ZX Spectrum Web Audio Synthesizer for Manic Miner

class SpectrumAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.activeLoops = new Map();
    this.activeOneShots = new Map();
  }

  ensureCtx() {
    if (!this.ctx && !this.muted) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (m) {
      for (const id of [...this.activeLoops.keys()]) this.stop(id);
      for (const id of [...this.activeOneShots.keys()]) this.stop(id);
    }
  }

  playTone(freq, durationSec, type = "square", gainVal = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || this.muted) return null;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + durationSec + 0.01);
    return osc;
  }

  play(id) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this.stop(id);

    if (id === 4) { // jump: rising sweep
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      const t = ctx.currentTime;
      osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(620, t + 0.18);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.21);
      this.activeOneShots.set(id, osc);
    } else if (id === 1) { // die: descending buzz
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      const t = ctx.currentTime;
      osc.frequency.setValueAtTime(440, t);
      osc.frequency.exponentialRampToValueAtTime(65, t + 0.45);
      gain.gain.setValueAtTime(0.1, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
      this.activeOneShots.set(id, osc);
    } else if (id === 0) { // deathscene: descending Monty boot whistle
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(920, t);
      osc.frequency.exponentialRampToValueAtTime(210, t + 2.0);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 2.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 2.1);
      this.activeOneShots.set(id, osc);
    } else if (id === 8) { // squish: wet splat when boot lands on Willy
      const t = ctx.currentTime;
      // Squelchy FM/pitch-drop tone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(75, t + 0.28);
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
      this.activeOneShots.set(id, osc);

      // Filtered noise splat
      const bufSize = Math.floor(ctx.sampleRate * 0.35);
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 0.7);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(950, t);
      filter.frequency.exponentialRampToValueAtTime(240, t + 0.32);
      filter.Q.value = 1.4;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.35, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(t);
      noise.stop(t + 0.36);
    } else if (id === 6) { // titletune (Blue Danube snippet)
      const notes = [262, 262, 330, 392, 392, 0, 523, 523, 0, 392, 392, 0, 262, 262, 330, 392, 392, 0, 587, 587, 0, 440, 440, 0];
      let step = 0;
      const timer = setInterval(() => {
        if (this.muted) return;
        const f = notes[step % notes.length];
        if (f > 0) this.playTone(f, 0.14, "square", 0.05);
        step++;
      }, 170);
      this.activeLoops.set(id, timer);
    }
  }

  loop(id) {
    if (this.muted) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    if (this.activeLoops.has(id)) return;

    if (id === 3) { // ingametune: In the Hall of the Mountain King
      const notes = [
        196, 220, 233, 262, 294, 233, 294, 0,
        277, 220, 277, 0, 262, 208, 262, 0,
        196, 220, 233, 262, 294, 233, 294, 392,
        349, 294, 233, 294, 349, 0, 0, 0
      ];
      let step = 0;
      const timer = setInterval(() => {
        if (this.muted) return;
        const f = notes[step % notes.length];
        if (f > 0) this.playTone(f, 0.11, "square", 0.045);
        step++;
      }, 145);
      this.activeLoops.set(id, timer);
    } else if (id === 2) { // falling
      let f = 520;
      const timer = setInterval(() => {
        if (this.muted) return;
        this.playTone(f, 0.05, "square", 0.05);
        f = Math.max(120, f - 35);
      }, 55);
      this.activeLoops.set(id, timer);
    } else if (id === 5) { // oxygen countdown
      const timer = setInterval(() => {
        if (this.muted) return;
        this.playTone(880, 0.025, "square", 0.05);
      }, 45);
      this.activeLoops.set(id, timer);
    } else if (id === 7) { // wingame
      const notes = [523, 659, 784, 1046, 784, 659];
      let step = 0;
      const timer = setInterval(() => {
        if (this.muted) return;
        this.playTone(notes[step % notes.length], 0.12, "square", 0.06);
        step++;
      }, 140);
      this.activeLoops.set(id, timer);
    }
  }

  stop(id) {
    if (this.activeLoops.has(id)) {
      clearInterval(this.activeLoops.get(id));
      this.activeLoops.delete(id);
    }
    if (this.activeOneShots.has(id)) {
      try { this.activeOneShots.get(id).stop(); } catch (_) {}
      this.activeOneShots.delete(id);
    }
  }

  dispose() {
    this.setMuted(true);
    if (this.ctx) {
      try {
        if (this.ctx.state !== "closed") {
          this.ctx.close().catch(() => {});
        }
      } catch (_) {}
      this.ctx = null;
    }
  }
}

async function run() {
  const canvas = document.getElementById("screen");
  const ctx = canvas.getContext("2d");
  const audio = new SpectrumAudio();

  const muteBtn = document.getElementById("muteBtn");
  muteBtn.addEventListener("click", () => {
    const next = !audio.muted;
    audio.setMuted(next);
    muteBtn.textContent = next ? "Sound: OFF" : "Sound: ON";
    canvas.focus();
  });

  const touchToggleBtn = document.getElementById("touchToggleBtn");
  const isTouchDevice = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0) || window.matchMedia("(pointer: coarse)").matches;
  let touchMode = "auto"; // "auto" | "on" | "off"
  function applyTouchMode() {
    const enabled = touchMode === "on" || (touchMode === "auto" && isTouchDevice);
    document.body.classList.toggle("touch-enabled", enabled);
    touchToggleBtn.textContent = `Touch: ${touchMode.toUpperCase()}`;
  }
  touchToggleBtn.addEventListener("click", () => {
    touchMode = touchMode === "auto" ? "on" : (touchMode === "on" ? "off" : "auto");
    applyTouchMode();
  });
  applyTouchMode();

  const imports = {
    env: {
      audioPlay: (id) => audio.play(id),
      audioLoop: (id) => audio.loop(id),
      audioStop: (id) => audio.stop(id),
      random: () => Math.random(),
      nowMs: () => Date.now(),
      abort: (msg, file, line, col) => {
        console.error("Wasm abort:", { msg, file, line, col });
      }
    }
  };

  const resp = await fetch("build/manicminer.wasm");
  const bytes = await resp.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, imports);
  const wasm = instance.exports;

  wasm.init();

  const width = wasm.getWidth();
  const height = wasm.getHeight();
  canvas.width = width;
  canvas.height = height;
  const imageData = ctx.createImageData(width, height);

  let isClosed = false;
  let rafId = 0;

  function renderFrame() {
    if (isClosed) return;
    const ptr = wasm.getFramebufferPtr();
    if (ptr !== 0) {
      const fb = new Uint8ClampedArray(wasm.memory.buffer, ptr, width * height * 4);
      imageData.data.set(fb);
      ctx.putImageData(imageData, 0, 0);
    }
  }

  function onKeyDown(e) {
    if (isClosed) return;
    audio.ensureCtx();
    const kc = e.keyCode === 13 ? 10 : e.keyCode;
    const ch = e.key && e.key.length === 1 ? e.key.charCodeAt(0) : 0;
    if ([32, 37, 38, 39, 40].includes(e.keyCode)) {
      e.preventDefault();
    }
    wasm.keyDown(kc, ch);
  }

  function onKeyUp(e) {
    if (isClosed) return;
    const kc = e.keyCode === 13 ? 10 : e.keyCode;
    const ch = e.key && e.key.length === 1 ? e.key.charCodeAt(0) : 0;
    wasm.keyUp(kc, ch);
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  // Multi-touch / Pointer controls for mobile
  const padButtons = document.querySelectorAll(".pad-btn[data-kc]");
  const activePointers = new Map(); // btn -> Set<pointerId>

  function releaseButton(btn, pointerId) {
    const set = activePointers.get(btn);
    if (!set || !set.has(pointerId)) return;
    set.delete(pointerId);
    if (set.size === 0) {
      btn.classList.remove("active");
      if (!isClosed) {
        const kc = Number(btn.dataset.kc);
        const ch = Number(btn.dataset.ch || 0);
        wasm.keyUp(kc, ch);
      }
    }
  }

  for (const btn of padButtons) {
    activePointers.set(btn, new Set());

    btn.addEventListener("pointerdown", (e) => {
      if (isClosed) return;
      e.preventDefault();
      audio.ensureCtx();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      const set = activePointers.get(btn);
      const wasEmpty = set.size === 0;
      set.add(e.pointerId);
      if (wasEmpty) {
        btn.classList.add("active");
        const kc = Number(btn.dataset.kc);
        const ch = Number(btn.dataset.ch || 0);
        wasm.keyDown(kc, ch);
      }
    });

    const onUp = (e) => {
      e.preventDefault();
      releaseButton(btn, e.pointerId);
    };
    btn.addEventListener("pointerup", onUp);
    btn.addEventListener("pointercancel", onUp);
    btn.addEventListener("lostpointercapture", onUp);
  }

  canvas.addEventListener("pointerdown", () => {
    audio.ensureCtx();
  });

  let lastTime = performance.now();
  function loop(now) {
    if (isClosed) return;
    const dt = Math.min(now - lastTime, 100);
    lastTime = now;
    wasm.tick(dt);
    renderFrame();
    if (!isClosed) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function cleanup() {
    if (isClosed) return;
    isClosed = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    try {
      if (typeof wasm.destroy === "function") {
        wasm.destroy();
      }
    } catch (_) {}
    audio.dispose();
  }

  window.addEventListener("pagehide", cleanup);
  window.addEventListener("beforeunload", cleanup);

  renderFrame();
  rafId = requestAnimationFrame(loop);
}

run().catch((err) => {
  console.error("Failed to start Manic Miner Wasm:", err);
});
