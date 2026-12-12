/* ==========================================================================
   Laurel Terrace — Interactive Additive Lighting Floorplan Engine
   Crossfades 6 real time-of-day sun/sky renders + additively blends 15
   isolated per-room light renders with live RGB tinting & brightness!
   ========================================================================== */

const BG_STOPS = [
  { hour: 0.00,  file: "assets/bg_00_night.jpg",   phase: "Night · Stars",       isDark: true  },
  { hour: 5.50,  file: "assets/bg_00_night.jpg",   phase: "Pre-Dawn",            isDark: true  },
  { hour: 6.75,  file: "assets/bg_01_dawn.jpg",    phase: "Dawn Twilight",       isDark: true  },
  { hour: 9.75,  file: "assets/bg_02_morning.jpg", phase: "Morning Sun (ESE)",   isDark: false },
  { hour: 12.25, file: "assets/bg_03_midday.jpg",  phase: "Midday Sun",          isDark: false },
  { hour: 16.35, file: "assets/bg_04_golden.jpg",  phase: "Golden Hour (WSW)",   isDark: false },
  { hour: 17.30, file: "assets/bg_05_dusk.jpg",    phase: "Evening Dusk",        isDark: true  },
  { hour: 19.00, file: "assets/bg_00_night.jpg",   phase: "Night · Stars",       isDark: true  },
  { hour: 24.00, file: "assets/bg_00_night.jpg",   phase: "Night · Stars",       isDark: true  },
];

// Normalized hotspot coordinates (x%, y%) matching Cam_TopDown_HA_Ortho (1280x800)
const ROOM_DEFS = [
  // Main Living
  { id: "Living_Room",     label: "Living Room",    group: "Main Living",      x: 42.5, y: 45.0, on: true,  brightness: 0.90, hex: "#ffd8a8" },
  { id: "Dining_Room",     label: "Dining Room",    group: "Main Living",      x: 58.2, y: 73.5, on: true,  brightness: 0.85, hex: "#ffd49e" },
  { id: "Kitchen",         label: "Kitchen",        group: "Main Living",      x: 82.5, y: 82.0, on: true,  brightness: 0.95, hex: "#fff4e2" },
  { id: "Breakfast_Nook",  label: "Breakfast Nook", group: "Main Living",      x: 69.5, y: 86.5, on: false, brightness: 0.85, hex: "#ffe0b8" },
  { id: "Foyer",           label: "Foyer",          group: "Main Living",      x: 25.3, y: 40.0, on: true,  brightness: 0.80, hex: "#ffe2be" },
  { id: "Hallway",         label: "Hallway",        group: "Main Living",      x: 39.0, y: 27.5, on: false, brightness: 0.75, hex: "#ffdfb5" },

  // Bedrooms & Baths
  { id: "Primary_Bedroom", label: "Primary Bed",    group: "Bedrooms & Baths", x: 18.5, y: 18.5, on: false, brightness: 0.85, hex: "#ffd6a5" },
  { id: "Bathroom_1",      label: "Bathroom 1",     group: "Bedrooms & Baths", x: 40.5, y: 15.5, on: false, brightness: 0.90, hex: "#f5f8ff" },
  { id: "Bedroom_2",       label: "Bedroom 2",      group: "Bedrooms & Baths", x: 56.5, y: 19.0, on: false, brightness: 0.85, hex: "#ffe2bd" },
  { id: "Bedroom_3",       label: "Bedroom 3",      group: "Bedrooms & Baths", x: 72.0, y: 65.5, on: false, brightness: 0.85, hex: "#ffdfb5" },
  { id: "Bathroom_2",      label: "Bathroom 2",     group: "Bedrooms & Baths", x: 82.5, y: 61.0, on: false, brightness: 0.85, hex: "#f4f8ff" },

  // Exterior & Utility
  { id: "Front_Porch",     label: "Front Porch",    group: "Exterior & Pool",  x: 25.0, y: 53.0, on: true,  brightness: 0.90, hex: "#ffc882" },
  { id: "Garage",          label: "Garage",         group: "Exterior & Pool",  x: 40.5, y: 76.0, on: false, brightness: 0.80, hex: "#f2f6ff" },
  { id: "Backyard_Patio",  label: "Backyard Patio", group: "Exterior & Pool",  x: 70.5, y: 42.0, on: true,  brightness: 0.90, hex: "#ffbe73" },
  { id: "Backyard_Pool",   label: "Pool & Spa",     group: "Exterior & Pool",  x: 90.0, y: 12.0, on: true,  brightness: 1.00, hex: "#33d6ff" },
];

const state = {
  hour: 21.25,          // Start in dramatic evening so additive lights shine immediately!
  themeMode: "auto",    // "auto" | "light" | "dark"
  selectedId: "Living_Room",
  showPins: true,
  playing: false,
  rooms: ROOM_DEFS.map(r => ({ ...r })),
};

// Image cache
const bgImages = {};
const lightImages = {};
let exteriorDimCanvas = null;

// Main & offscreen compositing canvases
const canvas = document.getElementById("floorplanCanvas");
const ctx = canvas.getContext("2d");
const tintCanvas = document.createElement("canvas");
tintCanvas.width = canvas.width;
tintCanvas.height = canvas.height;
const tintCtx = tintCanvas.getContext("2d");

// DOM Elements
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingText = document.getElementById("loadingText");
const hotspotsLayer = document.getElementById("hotspotsLayer");
const roomsList = document.getElementById("roomsList");
const timeSlider = document.getElementById("timeSlider");
const timeClock = document.getElementById("timeClock");
const timePhase = document.getElementById("timePhase");
const activeCountText = document.getElementById("activeCountText");
const playCycleBtn = document.getElementById("playCycleBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");

// Inspector elements
const inspSwatch = document.getElementById("inspSwatch");
const inspRoomName = document.getElementById("inspRoomName");
const inspToggle = document.getElementById("inspToggle");
const inspBrightness = document.getElementById("inspBrightness");
const inspBrightVal = document.getElementById("inspBrightVal");
const inspHue = document.getElementById("inspHue");
const inspSat = document.getElementById("inspSat");
const inspSatVal = document.getElementById("inspSatVal");
const inspColorHex = document.getElementById("inspColorHex");

// --------------------------------------------------------------------------
// Color Conversion Helpers (Hex <-> HSV)
// --------------------------------------------------------------------------
function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : { r: 255, g: 220, b: 180 };
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  const s = max === 0 ? 0 : d / max;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0));
    else if (max === g) h = ((b - r) / d + 2);
    else h = ((r - g) / d + 4);
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), v: Math.round(max * 100) };
}

function hsvToHex(h, s, v = 100) {
  s /= 100; v /= 100;
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60)      { r = c; g = x; b = 0; }
  else if (h < 120){ r = x; g = c; b = 0; }
  else if (h < 180){ r = 0; g = c; b = x; }
  else if (h < 240){ r = 0; g = x; b = c; }
  else if (h < 300){ r = x; g = 0; b = c; }
  else             { r = c; g = 0; b = x; }
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

function formatHour(h) {
  const hm = ((h % 24) + 24) % 24;
  let hh = Math.floor(hm);
  let mm = Math.round((hm - hh) * 60);
  if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
  const ampm = hh < 12 ? "AM" : "PM";
  const hh12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hh12}:${String(mm).padStart(2, "0")} ${ampm}`;
}

// --------------------------------------------------------------------------
// Load All 21 Pre-Rendered Images (6 Backgrounds + 15 Isolated Light Layers)
// --------------------------------------------------------------------------
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function loadAllAssets() {
  const uniqueBgFiles = [...new Set(BG_STOPS.map(s => s.file))];
  const total = uniqueBgFiles.length + state.rooms.length + 1;
  let loaded = 0;

  const bump = () => {
    loaded++;
    loadingText.textContent = `Loading lighting layers (${loaded}/${total})…`;
  };

  const cacheBust = `?v=${Date.now()}`;

  await Promise.all([
    ...uniqueBgFiles.map(async (f) => {
      bgImages[f] = await loadImage(f + cacheBust);
      bump();
    }),
    ...state.rooms.map(async (r) => {
      lightImages[r.id] = await loadImage(`assets/light_${r.id}.jpg${cacheBust}`);
      bump();
    }),
    (async () => {
      const maskImg = await loadImage(`assets/house_mask.png${cacheBust}`);
      if (maskImg) {
        // Build cached 50% exterior dim veil (transparent inside house, 50% dark outside house!)
        const mc = document.createElement("canvas");
        mc.width = canvas.width;
        mc.height = canvas.height;
        const mctx = mc.getContext("2d");
        mctx.drawImage(maskImg, 0, 0, mc.width, mc.height);
        const imgData = mctx.getImageData(0, 0, mc.width, mc.height);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          // house_mask is white (255) inside house, black (0) outside house
          const inside = d[i] / 255;
          const outside = 1.0 - inside;
          d[i]     = 6;
          d[i + 1] = 10;
          d[i + 2] = 16;
          d[i + 3] = Math.round(outside * 0.50 * 255); // Exact 50% exterior dim!
        }
        mctx.putImageData(imgData, 0, 0);
        exteriorDimCanvas = mc;
      }
      bump();
    })(),
  ]);

  loadingOverlay.classList.add("done");
  renderComposite();
}

// --------------------------------------------------------------------------
// Real-Time Additive Floorplan Compositor
// --------------------------------------------------------------------------
function getBgBracket(hour) {
  const h = Math.max(0, Math.min(24, hour));
  for (let i = 0; i < BG_STOPS.length - 1; i++) {
    const a = BG_STOPS[i];
    const b = BG_STOPS[i + 1];
    if (h >= a.hour && h <= b.hour) {
      const span = Math.max(1e-5, b.hour - a.hour);
      const t = (h - a.hour) / span;
      return { a, b, t };
    }
  }
  return { a: BG_STOPS[0], b: BG_STOPS[0], t: 0 };
}

function updateThemeFromTime() {
  let dark = false;
  if (state.themeMode === "dark") dark = true;
  else if (state.themeMode === "light") dark = false;
  else dark = (state.hour < 6.85 || state.hour >= 17.15);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}

function renderComposite() {
  const w = canvas.width;
  const h = canvas.height;
  const { a, b, t } = getBgBracket(state.hour);

  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1.0;
  ctx.fillStyle = "#0b0f17";
  ctx.fillRect(0, 0, w, h);

  // 1. Crossfade the two bracketing time-of-day base backgrounds
  const imgA = bgImages[a.file];
  const imgB = bgImages[b.file];
  if (imgA) {
    ctx.globalAlpha = 1.0;
    ctx.drawImage(imgA, 0, 0, w, h);
  }
  if (imgB && b.file !== a.file && t > 0.001) {
    ctx.globalAlpha = t;
    ctx.drawImage(imgB, 0, 0, w, h);
  }

  // 1b. Dim everything outside the house floorplan footprint by 50% so the floorplan reads strong!
  if (exteriorDimCanvas) {
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1.0;
    ctx.drawImage(exteriorDimCanvas, 0, 0, w, h);
  }

  // 2. Additively blend each active room's isolated pure-white light layer with live RGB tint!
  for (const room of state.rooms) {
    if (!room.on || room.brightness <= 0.005) continue;
    const limg = lightImages[room.id];
    if (!limg) continue;

    // Tint the pure-white isolated render on tintCanvas via multiply
    tintCtx.globalCompositeOperation = "source-over";
    tintCtx.globalAlpha = 1.0;
    tintCtx.drawImage(limg, 0, 0, w, h);

    tintCtx.globalCompositeOperation = "multiply";
    tintCtx.fillStyle = room.hex;
    tintCtx.fillRect(0, 0, w, h);

    // Composite additively onto the main floorplan canvas!
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = room.brightness;
    ctx.drawImage(tintCanvas, 0, 0, w, h);
  }

  ctx.restore();
}

// --------------------------------------------------------------------------
// UI Rendering & Event Wiring
// --------------------------------------------------------------------------
function getSelectedRoom() {
  return state.rooms.find(r => r.id === state.selectedId) || state.rooms[0];
}

function syncUI() {
  // Time readout & theme
  timeSlider.value = state.hour;
  timeClock.textContent = formatHour(state.hour);
  const { a, b, t } = getBgBracket(state.hour);
  const activeStop = t < 0.5 ? a : b;
  timePhase.textContent = `${activeStop.phase} · Studio City, CA`;
  updateThemeFromTime();

  // Active light count
  const onCount = state.rooms.filter(r => r.on && r.brightness > 0.01).length;
  activeCountText.textContent = onCount === 1 ? "1 light on" : `${onCount} lights on`;

  // Inspector
  const sel = getSelectedRoom();
  inspRoomName.textContent = sel.label;
  inspToggle.checked = sel.on;
  const pct = Math.round(sel.brightness * 100);
  inspBrightness.value = pct;
  inspBrightVal.textContent = `${pct}%`;

  const rgb = hexToRgb(sel.hex);
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  inspHue.value = hsv.h;
  inspSat.value = hsv.s;
  inspSatVal.textContent = `${hsv.s}%`;
  inspColorHex.textContent = sel.hex;
  inspSwatch.style.background = sel.on ? sel.hex : "var(--switch-off)";
  inspSwatch.style.boxShadow = sel.on ? `0 0 16px ${sel.hex}` : "none";

  // Hotspots
  hotspotsLayer.querySelectorAll(".hotspot").forEach(el => {
    const r = state.rooms.find(rm => rm.id === el.dataset.id);
    if (!r) return;
    el.classList.toggle("is-on", r.on && r.brightness > 0.01);
    el.classList.toggle("selected", r.id === state.selectedId);
    el.style.setProperty("--hs-color", r.hex);
  });

  // Room rows
  roomsList.querySelectorAll(".room-row").forEach(row => {
    const r = state.rooms.find(rm => rm.id === row.dataset.id);
    if (!r) return;
    row.classList.toggle("selected", r.id === state.selectedId);
    const dot = row.querySelector(".row-dot");
    const pctEl = row.querySelector(".row-pct");
    const sw = row.querySelector("input[type='checkbox']");
    sw.checked = r.on;
    pctEl.textContent = r.on ? `${Math.round(r.brightness * 100)}%` : "Off";
    dot.style.background = r.on ? r.hex : "var(--switch-off)";
    dot.style.boxShadow = r.on ? `0 0 10px ${r.hex}` : "none";
  });

  renderComposite();
}

function buildHotspotsAndList() {
  // Build map hotspots
  hotspotsLayer.innerHTML = "";
  for (const r of state.rooms) {
    const btn = document.createElement("button");
    btn.className = "hotspot";
    btn.dataset.id = r.id;
    btn.style.left = `${r.x}%`;
    btn.style.top = `${r.y}%`;
    btn.innerHTML = `<span class="hs-dot"></span><span>${r.label}</span>`;
    btn.addEventListener("click", () => {
      state.selectedId = r.id;
      r.on = !r.on;
      if (r.on && r.brightness < 0.1) r.brightness = 0.85;
      syncUI();
    });
    hotspotsLayer.appendChild(btn);
  }

  // Build grouped room rows
  roomsList.innerHTML = "";
  const groups = [...new Set(state.rooms.map(r => r.group))];
  for (const grp of groups) {
    const gl = document.createElement("div");
    gl.className = "group-label";
    gl.textContent = grp;
    roomsList.appendChild(gl);

    for (const r of state.rooms.filter(rm => rm.group === grp)) {
      const row = document.createElement("div");
      row.className = "room-row";
      row.dataset.id = r.id;
      row.innerHTML = `
        <div class="room-row-left">
          <span class="row-dot"></span>
          <span class="row-name">${r.label}</span>
        </div>
        <span class="row-pct"></span>
        <label class="switch">
          <input type="checkbox" />
          <span class="switch-slider"></span>
        </label>
      `;
      row.addEventListener("click", (e) => {
        if (e.target.closest(".switch")) return;
        state.selectedId = r.id;
        syncUI();
      });
      const cb = row.querySelector("input[type='checkbox']");
      cb.addEventListener("change", () => {
        state.selectedId = r.id;
        r.on = cb.checked;
        if (r.on && r.brightness < 0.1) r.brightness = 0.85;
        syncUI();
      });
      roomsList.appendChild(row);
    }
  }
}

// Inspector Controls
inspToggle.addEventListener("change", () => {
  const sel = getSelectedRoom();
  sel.on = inspToggle.checked;
  if (sel.on && sel.brightness < 0.1) sel.brightness = 0.85;
  syncUI();
});

inspBrightness.addEventListener("input", () => {
  const sel = getSelectedRoom();
  sel.brightness = Number(inspBrightness.value) / 100;
  sel.on = sel.brightness > 0.01;
  syncUI();
});

function updateColorFromHS() {
  const sel = getSelectedRoom();
  sel.hex = hsvToHex(Number(inspHue.value), Number(inspSat.value), 100);
  if (!sel.on) { sel.on = true; if (sel.brightness < 0.2) sel.brightness = 0.9; }
  syncUI();
}
inspHue.addEventListener("input", updateColorFromHS);
inspSat.addEventListener("input", updateColorFromHS);

document.getElementById("presetSwatches").addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch-btn");
  if (!btn) return;
  const sel = getSelectedRoom();
  sel.hex = btn.dataset.color.toUpperCase();
  sel.on = true;
  if (sel.brightness < 0.2) sel.brightness = 0.9;
  syncUI();
});

// Time Slider & Presets
timeSlider.addEventListener("input", () => {
  state.hour = Number(timeSlider.value);
  syncUI();
});

document.querySelectorAll(".chip-btn[data-hour]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.hour = Number(btn.dataset.hour);
    syncUI();
  });
});

// Play 24h Day/Night Cycle
let rafId = null;
let lastTs = 0;
function tickCycle(ts) {
  if (!state.playing) return;
  if (lastTs) {
    const dt = (ts - lastTs) / 1000;
    state.hour = (state.hour + dt * 1.65) % 24;
    syncUI();
  }
  lastTs = ts;
  rafId = requestAnimationFrame(tickCycle);
}

playCycleBtn.addEventListener("click", () => {
  state.playing = !state.playing;
  playIcon.style.display = state.playing ? "none" : "block";
  pauseIcon.style.display = state.playing ? "block" : "none";
  lastTs = 0;
  if (state.playing) rafId = requestAnimationFrame(tickCycle);
  else if (rafId) cancelAnimationFrame(rafId);
});

// Theme Mode Segmented Control
document.querySelectorAll(".seg-btn[data-theme-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.themeMode = btn.dataset.themeMode;
    updateThemeFromTime();
  });
});

// Toggle Map Pins
const togglePinsBtn = document.getElementById("togglePinsBtn");
togglePinsBtn.addEventListener("click", () => {
  state.showPins = !state.showPins;
  hotspotsLayer.classList.toggle("hidden", !state.showPins);
  togglePinsBtn.textContent = state.showPins ? "Pins: On" : "Pins: Off";
});

// All On / All Off / Scenes
document.getElementById("allOnBtn").addEventListener("click", () => {
  state.rooms.forEach(r => { r.on = true; if (r.brightness < 0.2) r.brightness = 0.9; });
  syncUI();
});

document.getElementById("allOffBtn").addEventListener("click", () => {
  state.rooms.forEach(r => { r.on = false; });
  syncUI();
});

const SCENES = {
  cozy: {
    hour: 21.0,
    lights: {
      Living_Room: [true, 0.85, "#ffc680"],
      Dining_Room: [true, 0.80, "#ffc278"],
      Kitchen: [true, 0.70, "#ffe4c0"],
      Foyer: [true, 0.65, "#ffd094"],
      Front_Porch: [true, 0.90, "#ffba66"],
      Backyard_Patio: [true, 0.95, "#ffb45c"],
      Backyard_Pool: [true, 0.90, "#2cc8ff"],
    },
  },
  daylight: {
    hour: 10.25,
    lights: {
      Kitchen: [true, 0.55, "#fff8ee"],
      Bathroom_1: [true, 0.50, "#f0f7ff"],
    },
  },
  movie: {
    hour: 22.0,
    lights: {
      Living_Room: [true, 0.30, "#ff8c42"],
      Hallway: [true, 0.25, "#ffae66"],
      Backyard_Pool: [true, 0.75, "#269dff"],
    },
  },
  party: {
    hour: 21.5,
    lights: {
      Living_Room: [true, 1.00, "#ff8c3a"],
      Dining_Room: [true, 0.95, "#ff5c8a"],
      Kitchen: [true, 0.95, "#eef7ff"],
      Breakfast_Nook: [true, 0.85, "#ffd27d"],
      Primary_Bedroom: [true, 0.95, "#786bff"],
      Bathroom_1: [true, 0.90, "#38f0d8"],
      Bedroom_2: [true, 0.85, "#5ca8ff"],
      Backyard_Patio: [true, 1.00, "#ff9944"],
      Backyard_Pool: [true, 1.00, "#1ee0ff"],
    },
  },
};

document.querySelectorAll(".scene-pill[data-scene]").forEach(btn => {
  btn.addEventListener("click", () => {
    const sc = SCENES[btn.dataset.scene];
    if (!sc) return;
    state.hour = sc.hour;
    state.rooms.forEach(r => {
      const cfg = sc.lights[r.id];
      if (cfg) {
        r.on = cfg[0];
        r.brightness = cfg[1];
        r.hex = cfg[2].toUpperCase();
      } else {
        r.on = false;
      }
    });
    syncUI();
  });
});

// Init
buildHotspotsAndList();
syncUI();
loadAllAssets();
