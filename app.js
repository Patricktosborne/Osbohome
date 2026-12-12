/* ==========================================================================
   Osbohome — Full-Screen Auto-Orienting Additive Lighting Floorplan Engine
   Portrait phones auto-rotate 90° so the house fills the screen cleanly.
   All menus stay hidden until a room or corner squircle tile is tapped.
   ========================================================================== */

const SRC_W = 1280;
const SRC_H = 800;

const BG_STOPS = [
  { hour: 0.00,  file: "assets/bg_00_night.jpg",   phase: "Night · Stars"     },
  { hour: 5.50,  file: "assets/bg_00_night.jpg",   phase: "Pre-Dawn"          },
  { hour: 6.75,  file: "assets/bg_01_dawn.jpg",    phase: "Dawn Twilight"     },
  { hour: 9.75,  file: "assets/bg_02_morning.jpg", phase: "Morning Sun"       },
  { hour: 12.25, file: "assets/bg_03_midday.jpg",  phase: "Midday Sun"        },
  { hour: 16.35, file: "assets/bg_04_golden.jpg",  phase: "Golden Hour"       },
  { hour: 17.30, file: "assets/bg_05_dusk.jpg",    phase: "Evening Dusk"      },
  { hour: 19.00, file: "assets/bg_00_night.jpg",   phase: "Night · Stars"     },
  { hour: 24.00, file: "assets/bg_00_night.jpg",   phase: "Night · Stars"     },
];

// Normalized room positions in source 1280x800 floorplan coordinates (0..1)
const ROOM_DEFS = [
  { id: "Living_Room",     label: "Living Room",    x: 0.425, y: 0.450, on: true,  brightness: 0.90, hex: "#ffd8a8" },
  { id: "Dining_Room",     label: "Dining Room",    x: 0.582, y: 0.735, on: true,  brightness: 0.85, hex: "#ffd49e" },
  { id: "Kitchen",         label: "Kitchen",        x: 0.825, y: 0.820, on: true,  brightness: 0.95, hex: "#fff4e2" },
  { id: "Breakfast_Nook",  label: "Nook",           x: 0.695, y: 0.865, on: false, brightness: 0.85, hex: "#ffe0b8" },
  { id: "Foyer",           label: "Foyer",          x: 0.253, y: 0.400, on: true,  brightness: 0.80, hex: "#ffe2be" },
  { id: "Hallway",         label: "Hallway",        x: 0.390, y: 0.275, on: false, brightness: 0.75, hex: "#ffdfb5" },
  { id: "Primary_Bedroom", label: "Primary Bed",    x: 0.185, y: 0.185, on: false, brightness: 0.85, hex: "#ffd6a5" },
  { id: "Bathroom_1",      label: "Bath 1",         x: 0.405, y: 0.155, on: false, brightness: 0.90, hex: "#f5f8ff" },
  { id: "Bedroom_2",       label: "Bed 2",          x: 0.565, y: 0.190, on: false, brightness: 0.85, hex: "#ffe2bd" },
  { id: "Bedroom_3",       label: "Bed 3",          x: 0.720, y: 0.655, on: false, brightness: 0.85, hex: "#ffdfb5" },
  { id: "Bathroom_2",      label: "Bath 2",         x: 0.825, y: 0.610, on: false, brightness: 0.85, hex: "#f4f8ff" },
  { id: "Front_Porch",     label: "Front Porch",    x: 0.250, y: 0.530, on: true,  brightness: 0.90, hex: "#ffc882" },
  { id: "Garage",          label: "Garage",         x: 0.405, y: 0.760, on: false, brightness: 0.80, hex: "#f2f6ff" },
  { id: "Backyard_Patio",  label: "Patio",          x: 0.705, y: 0.420, on: true,  brightness: 0.90, hex: "#ffbe73" },
  { id: "Backyard_Pool",   label: "Pool",           x: 0.900, y: 0.120, on: true,  brightness: 1.00, hex: "#33d6ff" },
];

const state = {
  hour: 21.25,
  themeMode: "auto",
  selectedId: "Living_Room",
  openSheet: null, // null | "room" | "time" | "scenes"
  showLabels: false,
  playing: false,
  rooms: ROOM_DEFS.map(r => ({ ...r })),
};

// Offscreen compositing buffers (always rendered at 1280x800, then fitted/rotated onto viewport)
const compCanvas = document.createElement("canvas");
compCanvas.width = SRC_W;
compCanvas.height = SRC_H;
const compCtx = compCanvas.getContext("2d");

const tintCanvas = document.createElement("canvas");
tintCanvas.width = SRC_W;
tintCanvas.height = SRC_H;
const tintCtx = tintCanvas.getContext("2d");

let exteriorDimCanvas = null;
const bgImages = {};
const lightImages = {};

// Viewport layout metrics (updated on resize/orientationchange)
const view = { vw: 1280, vh: 800, rotated: false, drawX: 0, drawY: 0, drawW: 1280, drawH: 800 };

// DOM refs
const canvas = document.getElementById("floorplanCanvas");
const ctx = canvas.getContext("2d");
const tapLayer = document.getElementById("tapLayer");
const loadingOverlay = document.getElementById("loadingOverlay");
const loadingText = document.getElementById("loadingText");
const popoverScrim = document.getElementById("popoverScrim");

const roomSheet = document.getElementById("roomSheet");
const timeSheet = document.getElementById("timeSheet");
const scenesSheet = document.getElementById("scenesSheet");

const timeTileBtn = document.getElementById("timeTileBtn");
const timeTileIcon = document.getElementById("timeTileIcon");
const timeTileText = document.getElementById("timeTileText");
const scenesTileBtn = document.getElementById("scenesTileBtn");
const countTileText = document.getElementById("countTileText");
const labelsTileBtn = document.getElementById("labelsTileBtn");
const quickOffBtn = document.getElementById("quickOffBtn");

const inspSwatch = document.getElementById("inspSwatch");
const inspRoomName = document.getElementById("inspRoomName");
const inspStatusText = document.getElementById("inspStatusText");
const inspToggle = document.getElementById("inspToggle");
const inspBrightness = document.getElementById("inspBrightness");
const inspBrightVal = document.getElementById("inspBrightVal");
const inspHue = document.getElementById("inspHue");
const inspSat = document.getElementById("inspSat");
const inspSatVal = document.getElementById("inspSatVal");
const inspColorHex = document.getElementById("inspColorHex");

const timeSlider = document.getElementById("timeSlider");
const timeClock = document.getElementById("timeClock");
const timePhase = document.getElementById("timePhase");
const playCycleBtn = document.getElementById("playCycleBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const roomsList = document.getElementById("roomsList");

// --------------------------------------------------------------------------
// Color & Time Helpers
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

function formatHour(h, compact = false) {
  const hm = ((h % 24) + 24) % 24;
  let hh = Math.floor(hm);
  let mm = Math.round((hm - hh) * 60);
  if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
  const ampm = hh < 12 ? (compact ? "A" : " AM") : (compact ? "P" : " PM");
  const hh12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hh12}:${String(mm).padStart(2, "0")}${ampm}`;
}

// --------------------------------------------------------------------------
// Viewport Sizing & Auto Portrait 90° Rotation
// --------------------------------------------------------------------------
function updateViewportLayout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Rotate 90° clockwise on portrait phone screens so the house runs cleanly top-to-bottom!
  const rotated = vh > vw * 1.05;
  const effW = rotated ? SRC_H : SRC_W;
  const effH = rotated ? SRC_W : SRC_H;

  // Scale to fit screen cleanly with minimal breathing room
  const scale = Math.min(vw / effW, vh / effH);
  const drawW = effW * scale;
  const drawH = effH * scale;
  const drawX = (vw - drawW) * 0.5;
  const drawY = (vh - drawH) * 0.5;

  Object.assign(view, { vw, vh, rotated, drawX, drawY, drawW, drawH });
  positionRoomNodes();
  drawToScreen();
}

// Map source (nx, ny) in [0..1] to viewport pixel (px, py)
function srcToScreen(nx, ny) {
  if (!view.rotated) {
    return {
      x: view.drawX + nx * view.drawW,
      y: view.drawY + ny * view.drawH,
    };
  }
  // 90° clockwise rotation: (nx, ny) -> (1 - ny, nx)
  return {
    x: view.drawX + (1.0 - ny) * view.drawW,
    y: view.drawY + nx * view.drawH,
  };
}

function positionRoomNodes() {
  tapLayer.querySelectorAll(".room-node").forEach(el => {
    const r = state.rooms.find(rm => rm.id === el.dataset.id);
    if (!r) return;
    const pt = srcToScreen(r.x, r.y);
    el.style.left = `${pt.x}px`;
    el.style.top = `${pt.y}px`;
  });
}

// --------------------------------------------------------------------------
// Asset Loading & Additive Compositor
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
    loadingText.textContent = `Loading Osbohome (${loaded}/${total})…`;
  };

  await Promise.all([
    ...uniqueBgFiles.map(async (f) => {
      bgImages[f] = await loadImage(f);
      bump();
    }),
    ...state.rooms.map(async (r) => {
      lightImages[r.id] = await loadImage(`assets/light_${r.id}.jpg`);
      bump();
    }),
    (async () => {
      const maskImg = await loadImage("assets/house_mask.png");
      if (maskImg) {
        const mc = document.createElement("canvas");
        mc.width = SRC_W;
        mc.height = SRC_H;
        const mctx = mc.getContext("2d");
        mctx.drawImage(maskImg, 0, 0, SRC_W, SRC_H);
        const imgData = mctx.getImageData(0, 0, SRC_W, SRC_H);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const outside = 1.0 - d[i] / 255;
          d[i] = 6; d[i + 1] = 10; d[i + 2] = 16;
          d[i + 3] = Math.round(outside * 0.50 * 255);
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

function getBgBracket(hour) {
  const h = Math.max(0, Math.min(24, hour));
  for (let i = 0; i < BG_STOPS.length - 1; i++) {
    const a = BG_STOPS[i], b = BG_STOPS[i + 1];
    if (h >= a.hour && h <= b.hour) {
      const t = (h - a.hour) / Math.max(1e-5, b.hour - a.hour);
      return { a, b, t };
    }
  }
  return { a: BG_STOPS[0], b: BG_STOPS[0], t: 0 };
}

function renderComposite() {
  const { a, b, t } = getBgBracket(state.hour);
  compCtx.save();
  compCtx.globalCompositeOperation = "source-over";
  compCtx.globalAlpha = 1.0;
  compCtx.fillStyle = "#080b11";
  compCtx.fillRect(0, 0, SRC_W, SRC_H);

  const imgA = bgImages[a.file];
  const imgB = bgImages[b.file];
  if (imgA) compCtx.drawImage(imgA, 0, 0, SRC_W, SRC_H);
  if (imgB && b.file !== a.file && t > 0.001) {
    compCtx.globalAlpha = t;
    compCtx.drawImage(imgB, 0, 0, SRC_W, SRC_H);
  }

  // 50% exterior dim mask
  if (exteriorDimCanvas) {
    compCtx.globalCompositeOperation = "source-over";
    compCtx.globalAlpha = 1.0;
    compCtx.drawImage(exteriorDimCanvas, 0, 0, SRC_W, SRC_H);
  }

  // Additive tinted room light layers
  for (const room of state.rooms) {
    if (!room.on || room.brightness <= 0.005) continue;
    const limg = lightImages[room.id];
    if (!limg) continue;

    tintCtx.globalCompositeOperation = "source-over";
    tintCtx.globalAlpha = 1.0;
    tintCtx.drawImage(limg, 0, 0, SRC_W, SRC_H);
    tintCtx.globalCompositeOperation = "multiply";
    tintCtx.fillStyle = room.hex;
    tintCtx.fillRect(0, 0, SRC_W, SRC_H);

    compCtx.globalCompositeOperation = "lighter";
    compCtx.globalAlpha = room.brightness;
    compCtx.drawImage(tintCanvas, 0, 0, SRC_W, SRC_H);
  }
  compCtx.restore();
  drawToScreen();
}

function drawToScreen() {
  ctx.clearRect(0, 0, view.vw, view.vh);
  ctx.save();
  if (!view.rotated) {
    ctx.drawImage(compCanvas, view.drawX, view.drawY, view.drawW, view.drawH);
  } else {
    ctx.translate(view.drawX + view.drawW * 0.5, view.drawY + view.drawH * 0.5);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(compCanvas, -view.drawH * 0.5, -view.drawW * 0.5, view.drawH, view.drawW);
  }
  ctx.restore();
}

// --------------------------------------------------------------------------
// Popover Sheet Navigation (All hidden until called up!)
// --------------------------------------------------------------------------
function setOpenSheet(which) {
  state.openSheet = which;
  roomSheet.classList.toggle("open", which === "room");
  timeSheet.classList.toggle("open", which === "time");
  scenesSheet.classList.toggle("open", which === "scenes");
  popoverScrim.classList.toggle("open", which !== null);

  timeTileBtn.classList.toggle("active", which === "time");
  scenesTileBtn.classList.toggle("active", which === "scenes");
}

popoverScrim.addEventListener("click", () => setOpenSheet(null));
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => setOpenSheet(null)));

timeTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "time" ? null : "time"));
scenesTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "scenes" ? null : "scenes"));

labelsTileBtn.addEventListener("click", () => {
  state.showLabels = !state.showLabels;
  tapLayer.classList.toggle("show-labels", state.showLabels);
  labelsTileBtn.classList.toggle("active", state.showLabels);
});

quickOffBtn.addEventListener("click", () => {
  const anyOn = state.rooms.some(r => r.on);
  state.rooms.forEach(r => { r.on = !anyOn; if (r.on && r.brightness < 0.2) r.brightness = 0.85; });
  syncUI();
});

// --------------------------------------------------------------------------
// Sync UI & Controls
// --------------------------------------------------------------------------
function getSelectedRoom() {
  return state.rooms.find(r => r.id === state.selectedId) || state.rooms[0];
}

function updateThemeFromTime() {
  let dark = false;
  if (state.themeMode === "dark") dark = true;
  else if (state.themeMode === "light") dark = false;
  else dark = (state.hour < 6.85 || state.hour >= 17.15);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  timeTileIcon.textContent = dark ? "🌙" : "☀️";
}

function syncUI() {
  timeSlider.value = state.hour;
  timeClock.textContent = formatHour(state.hour, false);
  timeTileText.textContent = formatHour(state.hour, true);
  const { a, b, t } = getBgBracket(state.hour);
  timePhase.textContent = `${(t < 0.5 ? a : b).phase} · Studio City`;
  updateThemeFromTime();

  const onCount = state.rooms.filter(r => r.on && r.brightness > 0.01).length;
  countTileText.textContent = `${onCount} on`;

  // Selected room inspector
  const sel = getSelectedRoom();
  const pct = Math.round(sel.brightness * 100);
  inspRoomName.textContent = sel.label;
  inspStatusText.textContent = sel.on ? `On · ${pct}%` : "Off";
  inspToggle.checked = sel.on;
  inspBrightness.value = pct;
  inspBrightVal.textContent = `${pct}%`;

  const rgb = hexToRgb(sel.hex);
  const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
  inspHue.value = hsv.h;
  inspSat.value = hsv.s;
  inspSatVal.textContent = `${hsv.s}%`;
  inspColorHex.textContent = sel.hex;
  inspSwatch.style.background = sel.on ? sel.hex : "var(--switch-off)";
  inspSwatch.style.boxShadow = sel.on ? `0 0 14px ${sel.hex}` : "none";

  // Room tap orbs
  tapLayer.querySelectorAll(".room-node").forEach(el => {
    const r = state.rooms.find(rm => rm.id === el.dataset.id);
    if (!r) return;
    el.classList.toggle("is-on", r.on && r.brightness > 0.01);
    el.style.setProperty("--node-color", r.hex);
  });

  // Scenes sheet room rows
  roomsList.querySelectorAll(".room-row").forEach(row => {
    const r = state.rooms.find(rm => rm.id === row.dataset.id);
    if (!r) return;
    const dot = row.querySelector(".row-dot");
    const pctEl = row.querySelector(".row-pct");
    const cb = row.querySelector("input[type='checkbox']");
    cb.checked = r.on;
    pctEl.textContent = r.on ? `${Math.round(r.brightness * 100)}%` : "Off";
    dot.style.background = r.on ? r.hex : "var(--switch-off)";
    dot.style.boxShadow = r.on ? `0 0 8px ${r.hex}` : "none";
  });

  renderComposite();
}

function buildNodesAndList() {
  tapLayer.innerHTML = "";
  roomsList.innerHTML = "";

  for (const r of state.rooms) {
    // Minimal floating tap orb directly on room
    const btn = document.createElement("button");
    btn.className = "room-node";
    btn.dataset.id = r.id;
    btn.setAttribute("aria-label", r.label);
    btn.innerHTML = `<span class="node-dot"></span><span class="node-text">${r.label}</span>`;
    btn.addEventListener("click", () => {
      state.selectedId = r.id;
      syncUI();
      setOpenSheet("room");
    });
    tapLayer.appendChild(btn);

    // Compact row inside on-demand Scenes & Lights sheet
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
      setOpenSheet("room");
    });
    const cb = row.querySelector("input[type='checkbox']");
    cb.addEventListener("change", () => {
      r.on = cb.checked;
      if (r.on && r.brightness < 0.1) r.brightness = 0.85;
      syncUI();
    });
    roomsList.appendChild(row);
  }
}

// Inspector events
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

// Time slider & presets
timeSlider.addEventListener("input", () => { state.hour = Number(timeSlider.value); syncUI(); });
document.querySelectorAll(".chip-btn[data-hour]").forEach(btn => {
  btn.addEventListener("click", () => { state.hour = Number(btn.dataset.hour); syncUI(); });
});

let rafId = null, lastTs = 0;
function tickCycle(ts) {
  if (!state.playing) return;
  if (lastTs) {
    state.hour = (state.hour + ((ts - lastTs) / 1000) * 1.65) % 24;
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

// Theme segmented buttons
document.querySelectorAll(".seg-btn[data-theme-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.themeMode = btn.dataset.themeMode;
    updateThemeFromTime();
  });
});

// Scenes & Master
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
      Living_Room: [true, 0.85, "#ffc680"], Dining_Room: [true, 0.80, "#ffc278"],
      Kitchen: [true, 0.70, "#ffe4c0"], Foyer: [true, 0.65, "#ffd094"],
      Front_Porch: [true, 0.90, "#ffba66"], Backyard_Patio: [true, 0.95, "#ffb45c"],
      Backyard_Pool: [true, 0.90, "#2cc8ff"],
    },
  },
  daylight: {
    hour: 10.25,
    lights: { Kitchen: [true, 0.55, "#fff8ee"], Bathroom_1: [true, 0.50, "#f0f7ff"] },
  },
  movie: {
    hour: 22.0,
    lights: { Living_Room: [true, 0.30, "#ff8c42"], Hallway: [true, 0.25, "#ffae66"], Backyard_Pool: [true, 0.75, "#269dff"] },
  },
  party: {
    hour: 21.5,
    lights: {
      Living_Room: [true, 1.0, "#ff8c3a"], Dining_Room: [true, 0.95, "#ff5c8a"],
      Kitchen: [true, 0.95, "#eef7ff"], Breakfast_Nook: [true, 0.85, "#ffd27d"],
      Primary_Bedroom: [true, 0.95, "#786bff"], Bathroom_1: [true, 0.90, "#38f0d8"],
      Bedroom_2: [true, 0.85, "#5ca8ff"], Backyard_Patio: [true, 1.0, "#ff9944"],
      Backyard_Pool: [true, 1.0, "#1ee0ff"],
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
      if (cfg) { r.on = cfg[0]; r.brightness = cfg[1]; r.hex = cfg[2].toUpperCase(); }
      else { r.on = false; }
    });
    syncUI();
    setOpenSheet(null);
  });
});

window.addEventListener("resize", updateViewportLayout);
window.addEventListener("orientationchange", updateViewportLayout);

// Boot
buildNodesAndList();
updateViewportLayout();
syncUI();
loadAllAssets();
