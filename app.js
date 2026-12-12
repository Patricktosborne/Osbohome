/* ==========================================================================
   Osbohome — Pure Vector 60 FPS Smart Lighting Floorplan & Live Sun/Weather
   12055 Laurel Terrace Dr, Studio City, CA (34.1426° N, 118.3965° W)
   ========================================================================== */

const LAT_DEG = 34.1426;
const LON_DEG = -118.3965;

// World coordinate bounds in meters (exact house + yard footprint)
// +X = East (Backyard), +Y = North (Primary/Pool), -X = West (Street), -Y = South (Garage/Nook)
const WORLD = { minX: -14.2, maxX: 15.6, minY: -8.2, maxY: 9.6 };
const WORLD_W = WORLD.maxX - WORLD.minX;
const WORLD_H = WORLD.maxY - WORLD.minY;

// Exact architectural room polygons (in meters), light fixture coordinates, and default state
const ROOM_DEFS = [
  {
    id: "Primary_Bedroom", label: "Primary Bed", interior: true,
    rect: [-11.9, 3.05, -6.15, 7.50],
    lights: [[-8.9, 5.3, 4.2], [-8.7, 3.5, 2.2]],
    on: false, brightness: 0.85, hex: "#ffd6a5",
  },
  {
    id: "Bathroom_1", label: "Bathroom 1", interior: true,
    rect: [-4.95, 4.72, -1.05, 7.50],
    lights: [[-3.1, 6.2, 2.8], [-1.6, 5.3, 1.8]],
    on: false, brightness: 0.90, hex: "#eef6ff",
  },
  {
    id: "Hallway", label: "Hallway", interior: true,
    rect: [-6.15, 3.58, -1.05, 4.72],
    lights: [[-3.6, 4.15, 3.0]],
    on: false, brightness: 0.75, hex: "#ffdfb5",
  },
  {
    id: "Bedroom_2", label: "Bedroom 2", interior: true,
    rect: [-1.05, 3.58, 3.50, 7.50],
    lights: [[1.2, 5.5, 3.6]],
    on: false, brightness: 0.85, hex: "#ffe2bd",
  },
  {
    id: "Foyer", label: "Foyer", interior: true,
    rect: [-8.10, 1.08, -6.15, 3.05],
    lights: [[-7.12, 2.08, 2.4]],
    on: true, brightness: 0.80, hex: "#ffe2be",
  },
  {
    id: "Living_Room", label: "Living Room", interior: true,
    rect: [-6.15, -1.18, 1.50, 3.58],
    lights: [
      [-5.3, 2.2, 2.5], [-5.3, 0.0, 2.5],
      [-3.7, 2.2, 2.5], [-3.7, 0.0, 2.5],
      [-2.1, 2.2, 2.5], [-2.1, 0.0, 2.5],
      [-0.5, 2.2, 2.5], [-0.5, 0.0, 2.5],
    ],
    on: true, brightness: 0.90, hex: "#ffd8a8",
  },
  {
    id: "Garage", label: "Garage", interior: true,
    rect: [-6.15, -7.05, -0.05, -1.18],
    lights: [[-3.1, -4.1, 4.5]],
    on: false, brightness: 0.80, hex: "#f0f5ff",
  },
  {
    id: "Dining_Room", label: "Dining Room", interior: true,
    rect: [-0.05, -5.80, 3.50, -1.18],
    lights: [[1.7, -3.5, 3.8]],
    on: true, brightness: 0.85, hex: "#ffd49e",
  },
  {
    id: "Breakfast_Nook", label: "Breakfast Nook", interior: true,
    rect: [3.50, -7.05, 5.65, -3.80],
    lights: [[4.6, -5.5, 2.8]],
    on: false, brightness: 0.85, hex: "#ffe0b8",
  },
  {
    id: "Kitchen", label: "Kitchen", interior: true,
    rect: [5.65, -7.05, 10.15, -2.40],
    lights: [[7.8, -5.3, 3.8], [9.4, -5.2, 2.4], [8.5, -3.4, 2.4]],
    on: true, brightness: 0.95, hex: "#fff4e2",
  },
  {
    id: "Bedroom_3", label: "Bedroom 3", interior: true,
    rect: [3.50, -3.80, 7.25, -0.36],
    lights: [[5.35, -2.05, 3.4]],
    on: false, brightness: 0.85, hex: "#ffdfb5",
  },
  {
    id: "Bathroom_2", label: "Bathroom 2", interior: true,
    rect: [7.25, -2.40, 10.15, -0.36],
    lights: [[8.5, -1.4, 2.5]],
    on: false, brightness: 0.85, hex: "#f4f8ff",
  },
  {
    id: "Front_Porch", label: "Front Porch", interior: false,
    rect: [-8.30, -1.32, -6.15, 1.08],
    lights: [[-7.15, -0.15, 3.2]],
    on: true, brightness: 0.90, hex: "#ffc882",
  },
  {
    id: "Backyard_Patio", label: "Backyard Patio", interior: false,
    rect: [1.50, -0.36, 7.10, 7.45],
    lights: [[4.2, 2.2, 5.2], [5.8, 4.8, 4.6], [13.8, 2.0, 4.5]],
    on: true, brightness: 0.90, hex: "#ffbe73",
  },
  {
    id: "Backyard_Pool", label: "Pool & Spa", interior: false,
    rect: [8.00, 5.20, 14.35, 8.65],
    lights: [[10.3, 6.95, 4.5], [13.2, 6.95, 3.2]],
    on: true, brightness: 1.00, hex: "#33d6ff",
  },
];

// Exterior windows & glass doors for dynamic solar sunbeam projection!
// side: "N" | "S" | "E" | "W", roomId, x0, y0, x1, y1
const WINDOWS = [
  { room: "Primary_Bedroom", side: "W", x0: -11.9, y0: 4.60, x1: -11.9, y1: 6.00 },
  { room: "Primary_Bedroom", side: "S", x0: -10.45, y0: 3.05, x1: -9.25, y1: 3.05 },
  { room: "Bathroom_1",      side: "N", x0: -3.70, y0: 7.50, x1: -2.40, y1: 7.50 },
  { room: "Bedroom_2",       side: "N", x0: 0.40,  y0: 7.50, x1: 1.90,  y1: 7.50 },
  { room: "Bedroom_2",       side: "E", x0: 3.50,  y0: 4.40, x1: 3.50,  y1: 5.50 },
  { room: "Living_Room",     side: "W", x0: -6.15, y0: -0.90, x1: -6.15, y1: 0.45 },
  { room: "Living_Room",     side: "E", x0: 1.50,  y0: -0.40, x1: 1.50,  y1: 2.75 },
  { room: "Dining_Room",     side: "S", x0: 0.65,  y0: -5.80, x1: 2.65,  y1: -5.80 },
  { room: "Dining_Room",     side: "N", x0: 2.00,  y0: -1.18, x1: 3.00,  y1: -1.18 },
  { room: "Breakfast_Nook",  side: "S", x0: 3.95,  y0: -7.05, x1: 5.25,  y1: -7.05 },
  { room: "Kitchen",         side: "E", x0: 10.15, y0: -6.10, x1: 10.15, y1: -4.40 },
  { room: "Bedroom_3",       side: "N", x0: 4.10,  y0: -0.36, x1: 6.20,  y1: -0.36 },
];

// Current local Studio City time as initial hour
function getStudioCityNowHour() {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", hour12: false, hour: "2-digit", minute: "2-digit"
    }).formatToParts(new Date());
    const h = Number(parts.find(p => p.type === "hour").value);
    const m = Number(parts.find(p => p.type === "minute").value);
    return (h % 24) + m / 60;
  } catch {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  }
}

const initHour = getStudioCityNowHour();

const state = {
  targetHour: initHour,
  displayHour: initHour,
  themeMode: "auto",
  selectedId: null,       // null = zero room icons shown! Only shown when a room is clicked!
  openSheet: null,        // null | "room" | "time" | "weather" | "scenes"
  playing: false,
  weather: {
    temp: null, feels: null, hi: null, lo: null, hum: null, wind: null,
    code: 0, desc: "Studio City, CA", icon: "🌤️", sunrise: "--:--", sunset: "--:--",
    cloudCover: 0.12, isRaining: false,
  },
  rooms: ROOM_DEFS.map(r => {
    const rgb = hexToRgb(r.hex);
    return {
      ...r,
      // Smoothly animated runtime values
      curBright: r.on ? r.brightness : 0,
      curR: rgb.r, curG: rgb.g, curB: rgb.b,
      highlight: 0,
    };
  }),
};

// Viewport transform state
const view = { vw: 1280, vh: 800, rotated: false, scale: 32, cx: 0, cy: 0 };

// DOM refs
const canvas = document.getElementById("floorplanCanvas");
const ctx = canvas.getContext("2d");
const popoverScrim = document.getElementById("popoverScrim");

const roomSheet = document.getElementById("roomSheet");
const timeSheet = document.getElementById("timeSheet");
const weatherSheet = document.getElementById("weatherSheet");
const scenesSheet = document.getElementById("scenesSheet");

const timeTileBtn = document.getElementById("timeTileBtn");
const timeTileIcon = document.getElementById("timeTileIcon");
const timeTileText = document.getElementById("timeTileText");
const weatherTileBtn = document.getElementById("weatherTileBtn");
const weatherTileIcon = document.getElementById("weatherTileIcon");
const weatherTileTemp = document.getElementById("weatherTileTemp");
const scenesTileBtn = document.getElementById("scenesTileBtn");
const countTileText = document.getElementById("countTileText");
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
// Math, Color & NOAA Solar Position Helpers
// --------------------------------------------------------------------------
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? { r: parseInt(m[1], 16), g: parseInt(m[2], 16), b: parseInt(m[3], 16) } : { r: 255, g: 220, b: 180 };
}
function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("").toUpperCase();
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
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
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
  let hh = Math.floor(hm), mm = Math.round((hm - hh) * 60);
  if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
  const ampm = hh < 12 ? (compact ? "A" : " AM") : (compact ? "P" : " PM");
  const hh12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hh12}:${String(mm).padStart(2, "0")}${ampm}`;
}

function computeSun(hour) {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((now - start) / 86400000);
  const m = now.getMonth() + 1;
  const tz = (m >= 4 && m <= 10) ? -7 : -8;

  const bRad = ((360 / 365) * (doy - 81)) * Math.PI / 180;
  const decl = (23.44 * Math.PI / 180) * Math.sin(bRad);
  const eot = 9.87 * Math.sin(2 * bRad) - 7.53 * Math.cos(bRad) - 1.5 * Math.sin(bRad);
  const tc = 4 * (LON_DEG - 15 * tz) + eot;
  const ha = (15 * (hour + tc / 60 - 12)) * Math.PI / 180;
  const lat = LAT_DEG * Math.PI / 180;

  const sinEl = clamp(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha), -1, 1);
  const el = Math.asin(sinEl);
  const cosAz = clamp((Math.sin(decl) - Math.sin(el) * Math.sin(lat)) / Math.max(1e-6, Math.cos(el) * Math.cos(lat)), -1, 1);
  let azDeg = Math.acos(cosAz) * 180 / Math.PI;
  if (ha > 0) azDeg = 360 - azDeg;
  return { elDeg: el * 180 / Math.PI, azDeg };
}

// --------------------------------------------------------------------------
// Live Studio City, CA Weather (Open-Meteo — Free, No API Key Required)
// --------------------------------------------------------------------------
const WMO_CODES = {
  0:  ["Clear Sky",       "☀️", "🌙", 0.05, false],
  1:  ["Mostly Clear",    "🌤️", "🌙", 0.15, false],
  2:  ["Partly Cloudy",   "⛅", "☁️", 0.40, false],
  3:  ["Overcast",        "☁️", "☁️", 0.72, false],
  45: ["Foggy",           "🌫️", "🌫️", 0.65, false],
  48: ["Mist",            "🌫️", "🌫️", 0.65, false],
  51: ["Light Drizzle",   "🌦️", "🌧️", 0.75, true ],
  53: ["Drizzle",         "🌦️", "🌧️", 0.80, true ],
  61: ["Light Rain",      "🌧️", "🌧️", 0.85, true ],
  63: ["Rain",            "🌧️", "🌧️", 0.90, true ],
  65: ["Heavy Rain",      "🌧️", "🌧️", 0.95, true ],
  80: ["Rain Showers",    "🌦️", "🌧️", 0.80, true ],
  95: ["Thunderstorm",    "⛈️", "⛈️", 0.95, true ],
};

async function fetchStudioCityWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT_DEG}&longitude=${LON_DEG}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
    `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset` +
    `&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=America%2FLos_Angeles`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("weather fetch failed");
    const data = await res.json();
    const cur = data.current;
    const day = data.daily;
    const wmo = WMO_CODES[cur.weather_code] || WMO_CODES[1];
    const icon = cur.is_day ? wmo[1] : wmo[2];
    const fmtIsoTime = (iso) => {
      if (!iso) return "--:--";
      const t = iso.split("T")[1] || "";
      const [hh, mm] = t.split(":").map(Number);
      return formatHour(hh + mm / 60, false);
    };

    Object.assign(state.weather, {
      temp: Math.round(cur.temperature_2m),
      feels: Math.round(cur.apparent_temperature),
      hi: Math.round(day.temperature_2m_max[0]),
      lo: Math.round(day.temperature_2m_min[0]),
      hum: Math.round(cur.relative_humidity_2m),
      wind: Math.round(cur.wind_speed_10m),
      code: cur.weather_code,
      desc: wmo[0],
      icon,
      sunrise: fmtIsoTime(day.sunrise[0]),
      sunset: fmtIsoTime(day.sunset[0]),
      cloudCover: wmo[3],
      isRaining: wmo[4],
    });
    syncWeatherUI();
  } catch {
    weatherTileTemp.textContent = "68°";
    document.getElementById("wHeroDesc").textContent = "Studio City, CA · Offline fallback";
  }
}

function syncWeatherUI() {
  const w = state.weather;
  if (w.temp === null) return;
  weatherTileIcon.textContent = w.icon;
  weatherTileTemp.textContent = `${w.temp}°`;
  document.getElementById("wHeroIcon").textContent = w.icon;
  document.getElementById("wHeroTemp").textContent = `${w.temp}°F`;
  document.getElementById("wHeroDesc").textContent = `${w.desc} · Studio City, CA`;
  document.getElementById("wFeels").textContent = `${w.feels}°F`;
  document.getElementById("wHiLo").textContent = `${w.hi}° / ${w.lo}°`;
  document.getElementById("wHum").textContent = `${w.hum}%`;
  document.getElementById("wWind").textContent = `${w.wind} mph`;
  document.getElementById("wSunrise").textContent = w.sunrise;
  document.getElementById("wSunset").textContent = w.sunset;
}

// --------------------------------------------------------------------------
// Viewport & World <-> Screen Coordinate Transforms (Auto Portrait 90°!)
// --------------------------------------------------------------------------
function updateViewport() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rotated = vh > vw * 1.05;
  const effW = rotated ? WORLD_H : WORLD_W;
  const effH = rotated ? WORLD_W : WORLD_H;
  const pad = rotated ? 0.94 : 0.90;
  const scale = Math.min((vw * pad) / effW, (vh * pad) / effH);
  Object.assign(view, { vw, vh, rotated, scale, cx: vw * 0.5, cy: vh * 0.5 });
}

// Convert world meters (wx, wy) to local unrotated canvas coords centered at world midpoint
const MID_X = 0.5 * (WORLD.minX + WORLD.maxX);
const MID_Y = 0.5 * (WORLD.minY + WORLD.maxY);

function applyWorldTransform(c) {
  c.translate(view.cx, view.cy);
  if (view.rotated) c.rotate(Math.PI / 2);
  // +X East right, +Y North UP (so flip Y!)
  c.scale(view.scale, -view.scale);
  c.translate(-MID_X, -MID_Y);
}

function screenToWorld(sx, sy) {
  let dx = sx - view.cx;
  let dy = sy - view.cy;
  if (view.rotated) {
    // Inverse of +90deg rotation: (dx, dy) -> (dy, -dx)
    const nx = dy;
    const ny = -dx;
    dx = nx; dy = ny;
  }
  return {
    wx: dx / view.scale + MID_X,
    wy: -dy / view.scale + MID_Y,
  };
}

// --------------------------------------------------------------------------
// 60 FPS Pure-Vector Architectural Renderer (Sun, Shadows, Sunbeams & Lights!)
// --------------------------------------------------------------------------
function mixRgb(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
function rgba(c, a = 1) {
  return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
}

function drawRoundedRect(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function drawScene(timeSec) {
  const { elDeg, azDeg } = computeSun(state.displayHour);
  const dayFac = smoothstep(-4, 18, elDeg);
  const goldenFac = smoothstep(-4, 4, elDeg) * (1 - smoothstep(10, 26, elDeg));
  const cloudDim = 1 - state.weather.cloudCover * 0.35;

  // Dynamic ambient palette for exterior & neutral 18% clay interior
  const bgNight = [11, 15, 24];
  const bgDay   = [224, 222, 216];
  const bgGold  = [48, 36, 44];
  let yardBg = mixRgb(bgNight, bgDay, dayFac);
  yardBg = mixRgb(yardBg, bgGold, goldenFac * 0.45);

  // Fill entire viewport with 50% dimmed exterior tone so the house floorplan pops!
  const outerTone = yardBg.map(v => v * 0.50);
  ctx.fillStyle = rgba(outerTone, 1);
  ctx.fillRect(0, 0, view.vw, view.vh);

  ctx.save();
  applyWorldTransform(ctx);

  // Sun ray direction in world XY (FROM sun TO house)
  const azRad = azDeg * Math.PI / 180;
  const rayX = -Math.sin(azRad);
  const rayY = -Math.cos(azRad);
  const sunVisible = elDeg > -1.0;
  const sunStrength = smoothstep(-1, 16, elDeg) * cloudDim;
  const shadowLen = sunVisible ? clamp(2.8 / Math.max(0.22, Math.tan(Math.max(4, elDeg) * Math.PI / 180)), 0.8, 7.5) : 0;
  const sunColor = mixRgb([255, 148, 72], [255, 246, 226], smoothstep(0, 24, elDeg));

  // =========================================================================
  // 1. EXTERIOR YARD & SITE PLAN (50% dimmed palette so interior reads strong)
  // =========================================================================
  const extMul = 0.52;
  const yardLawn = mixRgb([14, 24, 20], [110, 128, 108], dayFac).map(v => v * extMul);
  const concrete = mixRgb([24, 28, 38], [186, 184, 178], dayFac).map(v => v * extMul);
  const woodDeck = mixRgb([20, 18, 22], [116, 108, 102], dayFac).map(v => v * extMul);

  // Driveway (West of Garage)
  ctx.fillStyle = rgba(concrete, 1);
  ctx.fillRect(-14.2, -7.15, 8.05, 5.70);

  // Front Yard & Backyard Grass Zones
  ctx.fillStyle = rgba(yardLawn, 1);
  ctx.fillRect(-14.2, -1.45, 8.05, 11.0);
  ctx.fillRect(7.0, -7.15, 8.6, 12.2);

  // Curved Front Flagstone Walkway
  ctx.strokeStyle = rgba(concrete, 0.9);
  ctx.lineWidth = 0.95;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8.3, -0.1);
  ctx.bezierCurveTo(-10.5, 0.4, -12.4, 1.4, -14.2, 2.0);
  ctx.stroke();

  // Front Porch Pad
  ctx.fillStyle = rgba(mixRgb([30, 26, 28], [190, 175, 165], dayFac).map(v => v * extMul), 1);
  ctx.fillRect(-8.30, -1.32, 2.15, 2.40);

  // Backyard Concrete Alcove & Dark Wood Deck
  ctx.fillStyle = rgba(concrete, 1);
  ctx.fillRect(1.50, -1.20, 2.04, 4.78);
  ctx.fillStyle = rgba(woodDeck, 1);
  ctx.fillRect(3.54, -0.36, 3.55, 7.80);

  // Backyard Teak Pool Deck & Shimmering Pool Water
  ctx.fillStyle = rgba(mixRgb([26, 22, 24], [156, 146, 134], dayFac).map(v => v * extMul), 1);
  ctx.fillRect(7.30, 3.80, 7.85, 5.55);

  const poolBase = mixRgb([12, 34, 52], [72, 148, 182], dayFac);
  ctx.fillStyle = rgba(poolBase, 0.92);
  drawRoundedRect(ctx, 8.15, 5.40, 6.00, 3.10, 0.25);
  ctx.fill();
  // Animated subtle water ripples
  ctx.strokeStyle = rgba([180, 235, 255], 0.14 + 0.10 * dayFac);
  ctx.lineWidth = 0.05;
  for (let i = 0; i < 4; i++) {
    const ry = 5.85 + i * 0.72 + Math.sin(timeSec * 1.4 + i) * 0.08;
    ctx.beginPath();
    ctx.moveTo(8.5, ry);
    ctx.quadraticCurveTo(10.8, ry + Math.cos(timeSec * 1.1 + i) * 0.12, 13.8, ry);
    ctx.stroke();
  }
  // Raised Hot Tub divider
  ctx.strokeStyle = rgba([200, 210, 220], 0.35);
  ctx.lineWidth = 0.12;
  ctx.beginPath();
  ctx.moveTo(12.25, 5.45); ctx.lineTo(12.25, 8.45);
  ctx.stroke();

  // Dynamic Exterior Cast Shadow of the House Footprint!
  if (sunVisible && sunStrength > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(4, 7, 14, ${0.34 * sunStrength})`;
    const sx = rayX * shadowLen * 0.45;
    const sy = rayY * shadowLen * 0.45;
    ctx.translate(sx, sy);
    ctx.fillRect(-11.9, 3.05, 15.4, 4.45);
    ctx.fillRect(-8.10, -7.05, 11.6, 10.63);
    ctx.fillRect(3.50, -7.05, 6.65, 6.69);
    ctx.restore();
  }

  // Backyard Pergola Slats (Casting crisp directional shadow!)
  ctx.strokeStyle = rgba(mixRgb([42, 48, 60], [220, 220, 218], dayFac).map(v => v * 0.65), 0.75);
  ctx.lineWidth = 0.09;
  for (let y = 3.85; y <= 7.35; y += 0.42) {
    ctx.beginPath(); ctx.moveTo(3.55, y); ctx.lineTo(7.15, y); ctx.stroke();
  }
  for (let x = 3.75; x <= 7.05; x += 0.46) {
    ctx.beginPath(); ctx.moveTo(x, 3.75); ctx.lineTo(x, 7.45); ctx.stroke();
  }

  // =========================================================================
  // 2. NEUTRAL 18% GREY ARCHITECTURAL FLOORPLAN BASE
  // =========================================================================
  const floorBase = mixRgb([26, 30, 40], [126, 128, 132], dayFac * 0.55); // Neutral clay interior!
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.fillStyle = rgba(floorBase, 1);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  }

  // Subtle architectural vector furniture silhouettes (pure neutral matte clay!)
  const furnFill = rgba(mixRgb([36, 42, 54], [156, 158, 162], dayFac * 0.55), 0.92);
  const furnStroke = rgba(mixRgb([58, 66, 82], [95, 98, 105], dayFac * 0.55), 0.55);
  ctx.fillStyle = furnFill;
  ctx.strokeStyle = furnStroke;
  ctx.lineWidth = 0.05;

  const drawFurn = (x, y, w, h, rad = 0.08) => {
    drawRoundedRect(ctx, x, y, w, h, rad);
    ctx.fill(); ctx.stroke();
  };

  // Primary Bedroom: Bed, nightstands, dresser, armchair, built-in closets
  drawFurn(-9.85, 5.05, 1.90, 2.15, 0.14); // Bed
  drawFurn(-10.55, 6.65, 0.56, 0.54, 0.06); // Nightstand W
  drawFurn(-7.82, 6.65, 0.56, 0.54, 0.06);  // Nightstand E
  drawFurn(-8.95, 3.16, 1.75, 0.54, 0.06);  // Dresser
  drawFurn(-7.05, 5.02, 0.72, 0.76, 0.10);  // Armchair
  drawFurn(-11.82, 3.12, 0.95, 1.44, 0.04); // Built-in Closet S
  drawFurn(-11.82, 6.02, 0.95, 1.42, 0.04); // Built-in Closet N

  // Bathroom 1: Tub, vanity, toilet, shower
  drawFurn(-4.85, 5.10, 0.80, 1.65, 0.15); // Tub
  drawFurn(-2.85, 6.05, 0.62, 1.35, 0.06); // Vanity
  drawFurn(-4.00, 6.95, 0.45, 0.45, 0.14); // Toilet

  // Bedroom 2: Bunk bed & area rug
  drawFurn(0.95, 5.65, 2.25, 1.65, 0.12);

  // Living Room: Area rug, sofa, armchair, fireplace hearth, piano
  ctx.fillStyle = rgba(mixRgb([31, 36, 48], [142, 144, 148], dayFac * 0.55), 0.7);
  drawRoundedRect(ctx, -4.65, -0.35, 4.10, 3.05, 0.12);
  ctx.fill();
  ctx.fillStyle = furnFill;
  drawFurn(-3.90, 1.95, 2.40, 0.86, 0.14); // Sofa
  drawFurn(-5.25, -0.45, 0.92, 0.92, 0.14); // Armchair
  drawFurn(-3.25, -1.12, 1.75, 0.36, 0.04); // Fireplace
  drawFurn(-0.20, 2.75, 1.45, 0.58, 0.06);  // Upright Piano

  // Dining Room: Round table & 4 chairs
  ctx.beginPath(); ctx.arc(1.70, -3.50, 0.82, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  for (let a = 0; a < 4; a++) {
    const ang = a * Math.PI / 2 + Math.PI / 4;
    ctx.beginPath(); ctx.arc(1.70 + Math.cos(ang) * 1.05, -3.50 + Math.sin(ang) * 1.05, 0.24, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // Kitchen: L-shaped counters & island/fridge
  drawFurn(5.80, -6.95, 4.25, 0.68, 0.04);
  drawFurn(9.45, -6.95, 0.65, 3.60, 0.04);
  drawFurn(6.10, -4.40, 0.85, 0.85, 0.06);

  // Breakfast Nook: Bench & table
  drawFurn(3.65, -6.95, 1.85, 0.65, 0.06);

  // Bedroom 3: Bed & IKEA shelf
  drawFurn(3.85, -3.55, 1.85, 1.35, 0.12);
  drawFurn(6.75, -2.85, 0.42, 1.45, 0.05);

  // =========================================================================
  // 3. DYNAMIC REAL-TIME SUNBEAMS THROUGH WINDOWS & GLASS DOORS!
  // =========================================================================
  if (sunVisible && sunStrength > 0.03) {
    const beamLen = clamp(2.4 / Math.max(0.28, Math.tan(Math.max(8, elDeg) * Math.PI / 180)), 0.7, 3.6);
    for (const w of WINDOWS) {
      // Only cast sunbeam inward if the sun is facing that wall!
      const inward =
        (w.side === "E" && rayX < -0.08) ||
        (w.side === "W" && rayX >  0.08) ||
        (w.side === "N" && rayY < -0.08) ||
        (w.side === "S" && rayY >  0.08);
      if (!inward) continue;

      const rm = state.rooms.find(r => r.id === w.room);
      if (!rm) continue;
      const [rx0, ry0, rx1, ry1] = rm.rect;

      ctx.save();
      ctx.beginPath();
      ctx.rect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      ctx.clip();

      const dx = rayX * beamLen;
      const dy = rayY * beamLen;
      const grad = ctx.createLinearGradient(w.x0, w.y0, w.x0 + dx, w.y0 + dy);
      grad.addColorStop(0, rgba(sunColor, 0.42 * sunStrength));
      grad.addColorStop(1, rgba(sunColor, 0.0));

      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w.x0, w.y0);
      ctx.lineTo(w.x1, w.y1);
      ctx.lineTo(w.x1 + dx, w.y1 + dy);
      ctx.lineTo(w.x0 + dx, w.y0 + dy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // =========================================================================
  // 4. SMOOTHLY ANIMATED ADDITIVE ROOM LIGHTING (CLIPPED PER ROOM — ZERO LEAK!)
  // =========================================================================
  for (const r of state.rooms) {
    if (r.curBright <= 0.004) continue;
    const [x0, y0, x1, y1] = r.rect;
    const col = [r.curR, r.curG, r.curB];

    ctx.save();
    if (r.interior) {
      ctx.beginPath();
      ctx.rect(x0, y0, x1 - x0, y1 - y0);
      ctx.clip();
    }
    ctx.globalCompositeOperation = "lighter";

    // Soft ambient room bounce fill
    if (r.interior) {
      ctx.fillStyle = rgba(col, 0.16 * r.curBright);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }

    // Individual fixture radial pools
    for (const [lx, ly, rad] of r.lights) {
      const g = ctx.createRadialGradient(lx, ly, 0.05, lx, ly, rad);
      g.addColorStop(0, rgba(col, 0.52 * r.curBright));
      g.addColorStop(0.45, rgba(col, 0.22 * r.curBright));
      g.addColorStop(1, rgba(col, 0.0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // =========================================================================
  // 5. CRISP ARCHITECTURAL WALL LINES & WINDOW GLASS ACCENTS
  // =========================================================================
  const wallColor = mixRgb([12, 16, 24], [34, 38, 46], dayFac);
  ctx.strokeStyle = rgba(wallColor, 1);
  ctx.lineWidth = 0.20;
  ctx.lineJoin = "miter";
  ctx.lineCap = "square";

  // Room boundary walls
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }

  // Crisp cyan-white window glazing accents on exterior walls
  ctx.strokeStyle = rgba(mixRgb([110, 150, 190], [230, 244, 255], dayFac), 0.9);
  ctx.lineWidth = 0.11;
  ctx.lineCap = "butt";
  for (const w of WINDOWS) {
    ctx.beginPath();
    ctx.moveTo(w.x0, w.y0);
    ctx.lineTo(w.x1, w.y1);
    ctx.stroke();
  }

  // =========================================================================
  // 6. ON-DEMAND SELECTED ROOM HIGHLIGHT & SINGLE FLOATING ICON (ONLY WHEN CLICKED!)
  // =========================================================================
  for (const r of state.rooms) {
    if (r.highlight <= 0.01) continue;
    const [x0, y0, x1, y1] = r.rect;
    const col = r.on ? [r.curR, r.curG, r.curB] : [220, 226, 240];
    ctx.save();
    ctx.strokeStyle = rgba(col, 0.85 * r.highlight);
    ctx.lineWidth = 0.14;
    drawRoundedRect(ctx, x0 + 0.08, y0 + 0.08, x1 - x0 - 0.16, y1 - y0 - 0.16, 0.18);
    ctx.stroke();

    // Subtle glowing lightbulb badge at room center ONLY while selected
    const mx = 0.5 * (x0 + x1);
    const my = 0.5 * (y0 + y1);
    ctx.fillStyle = rgba([14, 18, 26], 0.78 * r.highlight);
    ctx.beginPath(); ctx.arc(mx, my, 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(col, r.highlight);
    ctx.beginPath(); ctx.arc(mx, my, 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Optional gentle animated rain ripples if Studio City weather is raining
  if (state.weather.isRaining) {
    ctx.strokeStyle = "rgba(180, 215, 255, 0.22)";
    ctx.lineWidth = 0.04;
    for (let i = 0; i < 10; i++) {
      const phase = (timeSec * 0.9 + i * 0.37) % 1;
      const rx = -12 + ((i * 7.3) % 26);
      const ry = -7 + ((i * 5.1) % 16);
      ctx.beginPath();
      ctx.arc(rx, ry, phase * 0.45, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// --------------------------------------------------------------------------
// 60 FPS Animation Loop (Smooth Sun Easing + Smooth Light Color/Dim Easing!)
// --------------------------------------------------------------------------
let lastFrameMs = performance.now();

function animate(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  if (state.playing) {
    state.targetHour = (state.targetHour + dt * 1.45) % 24;
    state.displayHour = state.targetHour;
    syncTimeDisplays();
  } else {
    // Smooth shortest-path easing when user clicks Dawn / Morning / Golden / Night!
    let diff = state.targetHour - state.displayHour;
    if (diff > 12) diff -= 24;
    if (diff < -12) diff += 24;
    if (Math.abs(diff) > 0.002) {
      state.displayHour = (state.displayHour + diff * Math.min(1, dt * 6.5) + 24) % 24;
      syncTimeDisplays();
    } else {
      state.displayHour = state.targetHour;
    }
  }

  // Smoothly animate every room's brightness, RGB color, and selection highlight!
  const k = Math.min(1, dt * 9.0);
  for (const r of state.rooms) {
    const tgtB = r.on ? r.brightness : 0;
    const tgtRgb = hexToRgb(r.hex);
    const tgtHi = (state.openSheet === "room" && state.selectedId === r.id) ? 1 : 0;

    r.curBright = lerp(r.curBright, tgtB, k);
    r.curR = lerp(r.curR, tgtRgb.r, k);
    r.curG = lerp(r.curG, tgtRgb.g, k);
    r.curB = lerp(r.curB, tgtRgb.b, k);
    r.highlight = lerp(r.highlight, tgtHi, k);
  }

  drawScene(nowMs / 1000);
  requestAnimationFrame(animate);
}

// --------------------------------------------------------------------------
// Direct Room Tap Hit-Testing on Canvas (Zero Permanent Icons!)
// --------------------------------------------------------------------------
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

  // Check interior rooms first, then exterior zones
  const hit =
    state.rooms.find(r => r.interior && wx >= r.rect[0] && wx <= r.rect[2] && wy >= r.rect[1] && wy <= r.rect[3]) ||
    state.rooms.find(r => !r.interior && wx >= r.rect[0] && wx <= r.rect[2] && wy >= r.rect[1] && wy <= r.rect[3]);

  if (hit) {
    state.selectedId = hit.id;
    syncUI();
    setOpenSheet("room");
  } else if (state.openSheet) {
    setOpenSheet(null);
  }
});

// --------------------------------------------------------------------------
// Popover Sheets & Controls
// --------------------------------------------------------------------------
function setOpenSheet(which) {
  state.openSheet = which;
  if (which !== "room") state.selectedId = null;
  roomSheet.classList.toggle("open", which === "room");
  timeSheet.classList.toggle("open", which === "time");
  weatherSheet.classList.toggle("open", which === "weather");
  scenesSheet.classList.toggle("open", which === "scenes");
  popoverScrim.classList.toggle("open", which !== null);

  timeTileBtn.classList.toggle("active", which === "time");
  weatherTileBtn.classList.toggle("active", which === "weather");
  scenesTileBtn.classList.toggle("active", which === "scenes");
}

popoverScrim.addEventListener("click", () => setOpenSheet(null));
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => setOpenSheet(null)));

timeTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "time" ? null : "time"));
weatherTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "weather" ? null : "weather"));
scenesTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "scenes" ? null : "scenes"));

quickOffBtn.addEventListener("click", () => {
  const anyOn = state.rooms.some(r => r.on);
  state.rooms.forEach(r => { r.on = !anyOn; if (r.on && r.brightness < 0.2) r.brightness = 0.85; });
  syncUI();
});

function getSelectedRoom() {
  return state.rooms.find(r => r.id === state.selectedId) || state.rooms[0];
}

function updateThemeFromSun() {
  const { elDeg } = computeSun(state.displayHour);
  let dark = false;
  if (state.themeMode === "dark") dark = true;
  else if (state.themeMode === "light") dark = false;
  else dark = elDeg < 1.5;
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  timeTileIcon.textContent = dark ? "🌙" : "☀️";
}

function syncTimeDisplays() {
  const { elDeg, azDeg } = computeSun(state.displayHour);
  timeSlider.value = state.displayHour;
  timeClock.textContent = formatHour(state.displayHour, false);
  timeTileText.textContent = formatHour(state.displayHour, true);
  const phase = elDeg < -4 ? "Night" : (elDeg < 4 ? "Twilight" : (elDeg < 16 ? "Golden Hour" : "Daylight"));
  timePhase.textContent = `${phase} · El ${Math.round(elDeg)}° Az ${Math.round(azDeg)}°`;
  updateThemeFromSun();
}

function syncUI() {
  syncTimeDisplays();
  const onCount = state.rooms.filter(r => r.on && r.brightness > 0.01).length;
  countTileText.textContent = `${onCount} on`;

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
}

function buildRoomsList() {
  roomsList.innerHTML = "";
  for (const r of state.rooms) {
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

// Time controls
timeSlider.addEventListener("input", () => {
  state.playing = false;
  playIcon.style.display = "block"; pauseIcon.style.display = "none";
  state.targetHour = Number(timeSlider.value);
  state.displayHour = state.targetHour;
  syncTimeDisplays();
});
document.querySelectorAll(".chip-btn[data-hour]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.playing = false;
    playIcon.style.display = "block"; pauseIcon.style.display = "none";
    state.targetHour = Number(btn.dataset.hour);
  });
});
document.getElementById("liveNowBtn").addEventListener("click", () => {
  state.playing = false;
  playIcon.style.display = "block"; pauseIcon.style.display = "none";
  state.targetHour = getStudioCityNowHour();
});
playCycleBtn.addEventListener("click", () => {
  state.playing = !state.playing;
  playIcon.style.display = state.playing ? "none" : "block";
  pauseIcon.style.display = state.playing ? "block" : "none";
});

// Theme segmented buttons
document.querySelectorAll(".seg-btn[data-theme-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.themeMode = btn.dataset.themeMode;
    updateThemeFromSun();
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
    state.playing = false;
    playIcon.style.display = "block"; pauseIcon.style.display = "none";
    state.targetHour = sc.hour;
    state.rooms.forEach(r => {
      const cfg = sc.lights[r.id];
      if (cfg) { r.on = cfg[0]; r.brightness = cfg[1]; r.hex = cfg[2].toUpperCase(); }
      else { r.on = false; }
    });
    syncUI();
    setOpenSheet(null);
  });
});

window.addEventListener("resize", updateViewport);
window.addEventListener("orientationchange", updateViewport);

// Boot
buildRoomsList();
updateViewport();
syncUI();
fetchStudioCityWeather();
setInterval(fetchStudioCityWeather, 15 * 60 * 1000);
requestAnimationFrame(animate);
