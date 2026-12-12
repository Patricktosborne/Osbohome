/* ==========================================================================
   Osbohome — Pure Vector 60 FPS Ray-Traced-Look Smart Lighting Floorplan
   12055 Laurel Terrace Dr, Studio City, CA (34.1426° N, 118.3965° W)
   Features: Wall/corner AO, soft directional furniture shadows, window-mullion
   sunbeams, doorway light-spill GI cones, pool caustics, and live weather.
   ========================================================================== */

const LAT_DEG = 34.1426;
const LON_DEG = -118.3965;

const WORLD = { minX: -14.2, maxX: 15.6, minY: -8.2, maxY: 9.6 };
const WORLD_W = WORLD.maxX - WORLD.minX;
const WORLD_H = WORLD.maxY - WORLD.minY;
const MID_X = 0.5 * (WORLD.minX + WORLD.maxX);
const MID_Y = 0.5 * (WORLD.minY + WORLD.maxY);

const ROOM_DEFS = [
  {
    id: "Primary_Bedroom", label: "Primary Bed", interior: true,
    rect: [-11.9, 3.05, -6.15, 7.50],
    lights: [[-8.9, 5.3, 4.4], [-8.7, 3.5, 2.4]],
    on: false, brightness: 0.85, hex: "#ffd6a5",
  },
  {
    id: "Bathroom_1", label: "Bathroom 1", interior: true,
    rect: [-4.95, 4.72, -1.05, 7.50],
    lights: [[-3.1, 6.2, 3.0], [-1.6, 5.3, 2.0]],
    on: false, brightness: 0.90, hex: "#eef6ff",
  },
  {
    id: "Hallway", label: "Hallway", interior: true,
    rect: [-6.15, 3.58, -1.05, 4.72],
    lights: [[-3.6, 4.15, 3.2]],
    on: false, brightness: 0.75, hex: "#ffdfb5",
  },
  {
    id: "Bedroom_2", label: "Bedroom 2", interior: true,
    rect: [-1.05, 3.58, 3.50, 7.50],
    lights: [[1.2, 5.5, 3.8]],
    on: false, brightness: 0.85, hex: "#ffe2bd",
  },
  {
    id: "Foyer", label: "Foyer", interior: true,
    rect: [-8.10, 1.08, -6.15, 3.05],
    lights: [[-7.12, 2.08, 2.6]],
    on: true, brightness: 0.80, hex: "#ffe2be",
  },
  {
    id: "Living_Room", label: "Living Room", interior: true,
    rect: [-6.15, -1.18, 1.50, 3.58],
    lights: [
      [-5.3, 2.2, 2.7], [-5.3, 0.0, 2.7],
      [-3.7, 2.2, 2.7], [-3.7, 0.0, 2.7],
      [-2.1, 2.2, 2.7], [-2.1, 0.0, 2.7],
      [-0.5, 2.2, 2.7], [-0.5, 0.0, 2.7],
    ],
    on: true, brightness: 0.90, hex: "#ffd8a8",
  },
  {
    id: "Garage", label: "Garage", interior: true,
    rect: [-6.15, -7.05, -0.05, -1.18],
    lights: [[-3.1, -4.1, 4.8]],
    on: false, brightness: 0.80, hex: "#f0f5ff",
  },
  {
    id: "Dining_Room", label: "Dining Room", interior: true,
    rect: [-0.05, -5.80, 3.50, -1.18],
    lights: [[1.7, -3.5, 4.0]],
    on: true, brightness: 0.85, hex: "#ffd49e",
  },
  {
    id: "Breakfast_Nook", label: "Breakfast Nook", interior: true,
    rect: [3.50, -7.05, 5.65, -3.80],
    lights: [[4.6, -5.5, 3.0]],
    on: false, brightness: 0.85, hex: "#ffe0b8",
  },
  {
    id: "Kitchen", label: "Kitchen", interior: true,
    rect: [5.65, -7.05, 10.15, -2.40],
    lights: [[7.8, -5.3, 4.0], [9.4, -5.2, 2.6], [8.5, -3.4, 2.6]],
    on: true, brightness: 0.95, hex: "#fff4e2",
  },
  {
    id: "Bedroom_3", label: "Bedroom 3", interior: true,
    rect: [3.50, -3.80, 7.25, -0.36],
    lights: [[5.35, -2.05, 3.6]],
    on: false, brightness: 0.85, hex: "#ffdfb5",
  },
  {
    id: "Bathroom_2", label: "Bathroom 2", interior: true,
    rect: [7.25, -2.40, 10.15, -0.36],
    lights: [[8.5, -1.4, 2.6]],
    on: false, brightness: 0.85, hex: "#f4f8ff",
  },
  {
    id: "Front_Porch", label: "Front Porch", interior: false,
    rect: [-8.30, -1.32, -6.15, 1.08],
    lights: [[-7.15, -0.15, 3.4]],
    on: true, brightness: 0.90, hex: "#ffc882",
  },
  {
    id: "Backyard_Patio", label: "Backyard Patio", interior: false,
    rect: [1.50, -0.36, 7.10, 7.45],
    lights: [[4.2, 2.2, 5.4], [5.8, 4.8, 4.8], [13.8, 2.0, 4.8]],
    on: true, brightness: 0.90, hex: "#ffbe73",
  },
  {
    id: "Backyard_Pool", label: "Pool & Spa", interior: false,
    rect: [8.00, 5.20, 14.35, 8.65],
    lights: [[10.3, 6.95, 4.8], [13.2, 6.95, 3.4]],
    on: true, brightness: 1.00, hex: "#33d6ff",
  },
];

// Exterior windows & glass doors (with mullion count for ray-traced window-grid sunbeams!)
const WINDOWS = [
  { room: "Primary_Bedroom", side: "W", x0: -11.9, y0: 4.60, x1: -11.9, y1: 6.00, panes: 3 },
  { room: "Primary_Bedroom", side: "S", x0: -10.45, y0: 3.05, x1: -9.25, y1: 3.05, panes: 3 },
  { room: "Bathroom_1",      side: "N", x0: -3.70, y0: 7.50, x1: -2.40, y1: 7.50, panes: 2 },
  { room: "Bedroom_2",       side: "N", x0: 0.40,  y0: 7.50, x1: 1.90,  y1: 7.50, panes: 3 },
  { room: "Bedroom_2",       side: "E", x0: 3.50,  y0: 4.40, x1: 3.50,  y1: 5.50, panes: 2 },
  { room: "Living_Room",     side: "W", x0: -6.15, y0: -0.90, x1: -6.15, y1: 0.45, panes: 3 },
  { room: "Living_Room",     side: "E", x0: 1.50,  y0: -0.40, x1: 1.50,  y1: 2.75, panes: 4 },
  { room: "Dining_Room",     side: "S", x0: 0.65,  y0: -5.80, x1: 2.65,  y1: -5.80, panes: 4 },
  { room: "Dining_Room",     side: "N", x0: 2.00,  y0: -1.18, x1: 3.00,  y1: -1.18, panes: 2 },
  { room: "Breakfast_Nook",  side: "S", x0: 3.95,  y0: -7.05, x1: 5.25,  y1: -7.05, panes: 3 },
  { room: "Kitchen",         side: "E", x0: 10.15, y0: -6.10, x1: 10.15, y1: -4.40, panes: 3 },
  { room: "Bedroom_3",       side: "N", x0: 4.10,  y0: -0.36, x1: 6.20,  y1: -0.36, panes: 4 },
];

// Open interior doorways / arches for realistic GI light spill between adjacent rooms!
// (from -> to, portal segment p0..p1, spill normal nx, ny pointing into `to`)
const PORTALS = [
  { from: "Living_Room", to: "Foyer",          x0: -6.15, y0: 1.45, x1: -6.15, y1: 2.85, nx: -1, ny: 0 },
  { from: "Foyer",       to: "Living_Room",    x0: -6.15, y0: 1.45, x1: -6.15, y1: 2.85, nx:  1, ny: 0 },
  { from: "Living_Room", to: "Hallway",        x0: -5.45, y0: 3.58, x1: -4.15, y1: 3.58, nx:  0, ny: 1 },
  { from: "Hallway",     to: "Living_Room",    x0: -5.45, y0: 3.58, x1: -4.15, y1: 3.58, nx:  0, ny:-1 },
  { from: "Living_Room", to: "Dining_Room",    x0:  0.15, y0:-1.18, x1:  1.35, y1:-1.18, nx:  0, ny:-1 },
  { from: "Dining_Room", to: "Living_Room",    x0:  0.15, y0:-1.18, x1:  1.35, y1:-1.18, nx:  0, ny: 1 },
  { from: "Dining_Room", to: "Breakfast_Nook", x0:  3.50, y0:-5.50, x1:  3.50, y1:-4.45, nx:  1, ny: 0 },
  { from: "Kitchen",     to: "Breakfast_Nook", x0:  5.65, y0:-6.10, x1:  5.65, y1:-4.95, nx: -1, ny: 0 },
  { from: "Breakfast_Nook", to: "Kitchen",     x0:  5.65, y0:-6.10, x1:  5.65, y1:-4.95, nx:  1, ny: 0 },
];

// Furniture definitions (room, x, y, w, h, rad, heightFactor) for soft ray-traced drop shadows!
const FURNITURE = [
  // Primary Bedroom
  { room: "Primary_Bedroom", x: -9.85, y: 5.05, w: 1.90, h: 2.15, r: 0.14, z: 0.55 },
  { room: "Primary_Bedroom", x: -10.55, y: 6.65, w: 0.56, h: 0.54, r: 0.06, z: 0.45 },
  { room: "Primary_Bedroom", x: -7.82, y: 6.65, w: 0.56, h: 0.54, r: 0.06, z: 0.45 },
  { room: "Primary_Bedroom", x: -8.95, y: 3.16, w: 1.75, h: 0.54, r: 0.06, z: 0.72 },
  { room: "Primary_Bedroom", x: -7.05, y: 5.02, w: 0.72, h: 0.76, r: 0.10, z: 0.62 },
  { room: "Primary_Bedroom", x: -11.82, y: 3.12, w: 0.95, h: 1.44, r: 0.04, z: 1.10 },
  { room: "Primary_Bedroom", x: -11.82, y: 6.02, w: 0.95, h: 1.42, r: 0.04, z: 1.10 },
  // Bath 1
  { room: "Bathroom_1", x: -4.85, y: 5.10, w: 0.80, h: 1.65, r: 0.15, z: 0.45 },
  { room: "Bathroom_1", x: -2.85, y: 6.05, w: 0.62, h: 1.35, r: 0.06, z: 0.68 },
  { room: "Bathroom_1", x: -4.00, y: 6.95, w: 0.45, h: 0.45, r: 0.14, z: 0.42 },
  // Bed 2
  { room: "Bedroom_2", x: 0.95, y: 5.65, w: 2.25, h: 1.65, r: 0.12, z: 1.05 },
  // Living Room
  { room: "Living_Room", x: -3.90, y: 1.95, w: 2.40, h: 0.86, r: 0.14, z: 0.68 },
  { room: "Living_Room", x: -5.25, y: -0.45, w: 0.92, h: 0.92, r: 0.14, z: 0.62 },
  { room: "Living_Room", x: -3.25, y: -1.12, w: 1.75, h: 0.36, r: 0.04, z: 0.85 },
  { room: "Living_Room", x: -0.20, y: 2.75, w: 1.45, h: 0.58, r: 0.06, z: 0.95 },
  // Kitchen & Nook
  { room: "Kitchen", x: 5.80, y: -6.95, w: 4.25, h: 0.68, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 9.45, y: -6.95, w: 0.65, h: 3.60, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 6.10, y: -4.40, w: 0.85, h: 0.85, r: 0.06, z: 1.25 },
  { room: "Breakfast_Nook", x: 3.65, y: -6.95, w: 1.85, h: 0.65, r: 0.06, z: 0.65 },
  // Bed 3
  { room: "Bedroom_3", x: 3.85, y: -3.55, w: 1.85, h: 1.35, r: 0.12, z: 0.55 },
  { room: "Bedroom_3", x: 6.75, y: -2.85, w: 0.42, h: 1.45, r: 0.05, z: 0.90 },
  // Backyard Patio Seating
  { room: "Backyard_Patio", x: 4.25, y: 0.45, w: 1.55, h: 0.75, r: 0.08, z: 0.52 },
  { room: "Backyard_Patio", x: 4.55, y: 1.85, w: 0.95, h: 0.65, r: 0.06, z: 0.36 },
  { room: "Backyard_Patio", x: 4.05, y: 2.85, w: 0.72, h: 0.72, r: 0.08, z: 0.52 },
  { room: "Backyard_Patio", x: 5.10, y: 2.85, w: 0.72, h: 0.72, r: 0.08, z: 0.52 },
];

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
  selectedId: null,
  openSheet: null,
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
      curBright: r.on ? r.brightness : 0,
      curR: rgb.r, curG: rgb.g, curB: rgb.b,
      highlight: 0,
    };
  }),
};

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
// Math, Color & NOAA Solar Position
// --------------------------------------------------------------------------
function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
function mixRgb(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function rgba(c, a = 1) { return `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`; }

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
// Live Studio City Weather (Open-Meteo)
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
    const cur = data.current, day = data.daily;
    const wmo = WMO_CODES[cur.weather_code] || WMO_CODES[1];
    const fmtIso = (iso) => {
      if (!iso) return "--:--";
      const [hh, mm] = (iso.split("T")[1] || "0:0").split(":").map(Number);
      return formatHour(hh + mm / 60, false);
    };
    Object.assign(state.weather, {
      temp: Math.round(cur.temperature_2m),
      feels: Math.round(cur.apparent_temperature),
      hi: Math.round(day.temperature_2m_max[0]),
      lo: Math.round(day.temperature_2m_min[0]),
      hum: Math.round(cur.relative_humidity_2m),
      wind: Math.round(cur.wind_speed_10m),
      code: cur.weather_code, desc: wmo[0], icon: cur.is_day ? wmo[1] : wmo[2],
      sunrise: fmtIso(day.sunrise[0]), sunset: fmtIso(day.sunset[0]),
      cloudCover: wmo[3], isRaining: wmo[4],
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
// Viewport Transforms
// --------------------------------------------------------------------------
function updateViewport() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth, vh = window.innerHeight;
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

function applyWorldTransform(c) {
  c.translate(view.cx, view.cy);
  if (view.rotated) c.rotate(Math.PI / 2);
  c.scale(view.scale, -view.scale);
  c.translate(-MID_X, -MID_Y);
}

function screenToWorld(sx, sy) {
  let dx = sx - view.cx, dy = sy - view.cy;
  if (view.rotated) { const nx = dy, ny = -dx; dx = nx; dy = ny; }
  return { wx: dx / view.scale + MID_X, wy: -dy / view.scale + MID_Y };
}

function drawRoundedRect(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

// ==========================================================================
// RAY-TRACED GLOBAL ILLUMINATION & SOFT-SHADOW VECTOR RENDERER
// ==========================================================================
function drawRoomAmbientOcclusion(c, x0, y0, x1, y1, depth = 0.65, alpha = 0.42) {
  // Soft ray-traced wall-floor contact ambient occlusion along all 4 walls!
  const w = x1 - x0, h = y1 - y0;
  const d = Math.min(depth, w * 0.35, h * 0.35);

  let g = c.createLinearGradient(x0, 0, x0 + d, 0);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x0, y0, d, h);

  g = c.createLinearGradient(x1, 0, x1 - d, 0);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x1 - d, y0, d, h);

  g = c.createLinearGradient(0, y0, 0, y0 + d);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x0, y0, w, d);

  g = c.createLinearGradient(0, y1, 0, y1 - d);
  g.addColorStop(0, `rgba(0,0,0,${alpha})`); g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g; c.fillRect(x0, y1 - d, w, d);
}

function drawScene(timeSec) {
  const { elDeg, azDeg } = computeSun(state.displayHour);
  const dayFac = smoothstep(-4, 18, elDeg);
  const goldenFac = smoothstep(-4, 4, elDeg) * (1 - smoothstep(10, 26, elDeg));
  const cloudDim = 1 - state.weather.cloudCover * 0.32;

  const bgNight = [9, 13, 21];
  const bgDay   = [212, 212, 208];
  const bgGold  = [56, 38, 42];
  let yardBg = mixRgb(bgNight, bgDay, dayFac);
  yardBg = mixRgb(yardBg, bgGold, goldenFac * 0.45);

  // 50% dimmed exterior canvas backdrop
  ctx.fillStyle = rgba(yardBg.map(v => v * 0.48), 1);
  ctx.fillRect(0, 0, view.vw, view.vh);

  ctx.save();
  applyWorldTransform(ctx);

  const azRad = azDeg * Math.PI / 180;
  const rayX = -Math.sin(azRad);
  const rayY = -Math.cos(azRad);
  const sunVisible = elDeg > -1.0;
  const sunStrength = smoothstep(-1, 16, elDeg) * cloudDim;
  const shadowLen = sunVisible ? clamp(2.8 / Math.max(0.22, Math.tan(Math.max(4, elDeg) * Math.PI / 180)), 0.7, 7.2) : 0;
  const sunColor = mixRgb([255, 136, 58], [255, 245, 224], smoothstep(0, 24, elDeg));

  // =========================================================================
  // 1. EXTERIOR SITE PLAN (50% Dimmed Clay Palette + Soft Cast House Shadows)
  // =========================================================================
  const extMul = 0.50;
  const yardLawn = mixRgb([13, 20, 18], [116, 128, 114], dayFac).map(v => v * extMul);
  const concrete = mixRgb([22, 26, 34], [180, 180, 176], dayFac).map(v => v * extMul);
  const woodDeck = mixRgb([18, 17, 22], [112, 108, 104], dayFac).map(v => v * extMul);

  ctx.fillStyle = rgba(concrete, 1);
  ctx.fillRect(-14.2, -7.15, 8.05, 5.70);
  ctx.fillStyle = rgba(yardLawn, 1);
  ctx.fillRect(-14.2, -1.45, 8.05, 11.0);
  ctx.fillRect(7.0, -7.15, 8.6, 12.2);

  // Curved walkway
  ctx.strokeStyle = rgba(concrete, 0.9);
  ctx.lineWidth = 0.95; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-8.3, -0.1);
  ctx.bezierCurveTo(-10.5, 0.4, -12.4, 1.4, -14.2, 2.0);
  ctx.stroke();

  // Front Porch & Backyard Patio/Deck
  ctx.fillStyle = rgba(concrete, 1);
  ctx.fillRect(-8.30, -1.32, 2.15, 2.40);
  ctx.fillRect(1.50, -1.20, 2.04, 4.78);
  ctx.fillStyle = rgba(woodDeck, 1);
  ctx.fillRect(3.54, -0.36, 3.55, 7.80);

  // Teak Pool Deck + Shimmering Ray-Traced Pool Caustics
  ctx.fillStyle = rgba(mixRgb([24, 22, 26], [150, 146, 138], dayFac).map(v => v * extMul), 1);
  ctx.fillRect(7.30, 3.80, 7.85, 5.55);

  const poolRoom = state.rooms.find(r => r.id === "Backyard_Pool");
  const poolBase = mixRgb([10, 28, 44], [62, 136, 172], dayFac);
  ctx.fillStyle = rgba(poolBase, 0.95);
  drawRoundedRect(ctx, 8.15, 5.40, 6.00, 3.10, 0.25);
  ctx.fill();

  // Animated water caustics inside pool
  ctx.save();
  drawRoundedRect(ctx, 8.15, 5.40, 6.00, 3.10, 0.25);
  ctx.clip();
  const causticAlpha = 0.08 + 0.16 * dayFac + 0.22 * (poolRoom ? poolRoom.curBright : 0);
  ctx.strokeStyle = rgba([190, 240, 255], causticAlpha);
  ctx.lineWidth = 0.06;
  for (let i = 0; i < 6; i++) {
    const ry = 5.65 + i * 0.52 + Math.sin(timeSec * 1.3 + i * 1.1) * 0.09;
    ctx.beginPath();
    ctx.moveTo(8.2, ry);
    ctx.bezierCurveTo(10.0, ry + Math.cos(timeSec * 1.1 + i) * 0.18, 12.2, ry - Math.sin(timeSec * 0.9 + i) * 0.18, 14.2, ry);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = rgba([200, 215, 228], 0.35);
  ctx.lineWidth = 0.12;
  ctx.beginPath(); ctx.moveTo(12.25, 5.45); ctx.lineTo(12.25, 8.45); ctx.stroke();

  // Soft Multi-Layer Ray-Traced Exterior House Shadow (Umbra + Penumbra!)
  if (sunVisible && sunStrength > 0.02) {
    const layers = [
      [0.32, 0.22 * sunStrength],
      [0.46, 0.16 * sunStrength],
      [0.62, 0.10 * sunStrength],
    ];
    for (const [f, a] of layers) {
      ctx.save();
      ctx.fillStyle = `rgba(3, 6, 12, ${a})`;
      ctx.translate(rayX * shadowLen * f, rayY * shadowLen * f);
      ctx.fillRect(-11.9, 3.05, 15.4, 4.45);
      ctx.fillRect(-8.10, -7.05, 11.6, 10.63);
      ctx.fillRect(3.50, -7.05, 6.65, 6.69);
      ctx.restore();
    }
  }

  // Backyard Pergola Slats + Projected Directional Slat Shadows!
  if (sunVisible && sunStrength > 0.04) {
    ctx.save();
    ctx.strokeStyle = `rgba(3, 6, 12, ${0.28 * sunStrength})`;
    ctx.lineWidth = 0.10;
    const psx = rayX * shadowLen * 0.28;
    const psy = rayY * shadowLen * 0.28;
    for (let y = 3.85; y <= 7.35; y += 0.42) {
      ctx.beginPath(); ctx.moveTo(3.55 + psx, y + psy); ctx.lineTo(7.15 + psx, y + psy); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.strokeStyle = rgba(mixRgb([42, 48, 60], [218, 218, 214], dayFac).map(v => v * 0.65), 0.78);
  ctx.lineWidth = 0.09;
  for (let y = 3.85; y <= 7.35; y += 0.42) {
    ctx.beginPath(); ctx.moveTo(3.55, y); ctx.lineTo(7.15, y); ctx.stroke();
  }
  for (let x = 3.75; x <= 7.05; x += 0.46) {
    ctx.beginPath(); ctx.moveTo(x, 3.75); ctx.lineTo(x, 7.45); ctx.stroke();
  }

  // =========================================================================
  // 2. NEUTRAL 18% GREY ARCHITECTURAL FLOORPLAN + RAY-TRACED WALL AO
  // =========================================================================
  const floorBase = mixRgb([22, 26, 36], [118, 122, 128], dayFac * 0.58);
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.fillStyle = rgba(floorBase, 1);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    // Soft ray-traced interior wall-floor ambient occlusion!
    drawRoomAmbientOcclusion(ctx, x0, y0, x1, y1, 0.72, 0.36 + 0.10 * dayFac);
  }

  // Living Room neutral matte area rug
  ctx.fillStyle = rgba(mixRgb([28, 33, 44], [134, 137, 142], dayFac * 0.58), 0.82);
  drawRoundedRect(ctx, -4.65, -0.35, 4.10, 3.05, 0.10);
  ctx.fill();

  // =========================================================================
  // 3. RAY-TRACED WINDOW-MULLION SUNBEAMS (SOFT PENUMBRA + PANE SHADOWS!)
  // =========================================================================
  if (sunVisible && sunStrength > 0.03) {
    const beamLen = clamp(2.6 / Math.max(0.26, Math.tan(Math.max(8, elDeg) * Math.PI / 180)), 0.8, 4.0);
    for (const w of WINDOWS) {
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

      // Soft outer indirect bounce halo around sunbeam
      const halo = ctx.createLinearGradient(w.x0, w.y0, w.x0 + dx * 1.35, w.y0 + dy * 1.35);
      halo.addColorStop(0, rgba(sunColor, 0.22 * sunStrength));
      halo.addColorStop(1, rgba(sunColor, 0));
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = halo;
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);

      // Individual crisp window-pane sunbeams separated by mullion shadows!
      const panes = w.panes || 3;
      const gap = 0.055;
      for (let p = 0; p < panes; p++) {
        const t0 = p / panes + gap * 0.5;
        const t1 = (p + 1) / panes - gap * 0.5;
        const px0 = lerp(w.x0, w.x1, t0), py0 = lerp(w.y0, w.y1, t0);
        const px1 = lerp(w.x0, w.x1, t1), py1 = lerp(w.y0, w.y1, t1);
        const grad = ctx.createLinearGradient(px0, py0, px0 + dx, py0 + dy);
        grad.addColorStop(0, rgba(sunColor, 0.44 * sunStrength));
        grad.addColorStop(0.65, rgba(sunColor, 0.16 * sunStrength));
        grad.addColorStop(1, rgba(sunColor, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.lineTo(px1, py1);
        ctx.lineTo(px1 + dx, py1 + dy);
        ctx.lineTo(px0 + dx, py0 + dy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 4. RAY-TRACED SOFT DIRECTIONAL FURNITURE SHADOWS + CLAY FURNITURE
  // =========================================================================
  const furnFill = mixRgb([34, 40, 52], [150, 152, 156], dayFac * 0.58);
  const furnTop  = mixRgb([46, 52, 66], [166, 168, 172], dayFac * 0.58);
  const furnEdge = mixRgb([18, 22, 30], [92, 95, 102], dayFac * 0.58);

  for (const f of FURNITURE) {
    const rm = state.rooms.find(r => r.id === f.room);
    const fcx = f.x + f.w * 0.5, fcy = f.y + f.h * 0.5;

    // Compute shadow vector away from dominant light (room primary light or sun)
    let shx = rayX * 0.22 * f.z, shy = rayY * 0.22 * f.z;
    if (rm && rm.curBright > 0.15 && rm.lights.length > 0) {
      const [lx, ly] = rm.lights[0];
      const vx = fcx - lx, vy = fcy - ly;
      const dist = Math.max(0.4, Math.hypot(vx, vy));
      shx = (vx / dist) * 0.22 * f.z;
      shy = (vy / dist) * 0.22 * f.z;
    }

    // Multi-pass soft ray-traced penumbra shadow under furniture
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.18 + 0.14 * (rm ? rm.curBright : 0)})`;
    drawRoundedRect(ctx, f.x + shx * 1.15 - 0.06, f.y + shy * 1.15 - 0.06, f.w + 0.12, f.h + 0.12, f.r + 0.06);
    ctx.fill();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.26 + 0.14 * (rm ? rm.curBright : 0)})`;
    drawRoundedRect(ctx, f.x + shx * 0.55 - 0.02, f.y + shy * 0.55 - 0.02, f.w + 0.04, f.h + 0.04, f.r + 0.02);
    ctx.fill();

    // Sculpted 3D clay furniture top with subtle top-lit gradient
    const fg = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
    fg.addColorStop(0, rgba(furnFill, 1));
    fg.addColorStop(1, rgba(furnTop, 1));
    ctx.fillStyle = fg;
    ctx.strokeStyle = rgba(furnEdge, 0.55);
    ctx.lineWidth = 0.04;
    drawRoundedRect(ctx, f.x, f.y, f.w, f.h, f.r);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Dining Room round table & 4 chairs with soft contact shadows
  const drawRoundFurn = (cx, cy, rad) => {
    ctx.fillStyle = "rgba(0,0,0,0.26)";
    ctx.beginPath(); ctx.arc(cx + 0.06, cy - 0.06, rad + 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(furnTop, 1);
    ctx.strokeStyle = rgba(furnEdge, 0.55); ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  for (let a = 0; a < 4; a++) {
    const ang = a * Math.PI / 2 + Math.PI / 4;
    drawRoundFurn(1.70 + Math.cos(ang) * 1.05, -3.50 + Math.sin(ang) * 1.05, 0.24);
  }
  drawRoundFurn(1.70, -3.50, 0.82);

  // =========================================================================
  // 5. RAY-TRACED MULTI-BOUNCE ADDITIVE ROOM LIGHTING + DOORWAY GI SPILL!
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

    // Soft indirect GI bounce filling the room evenly
    if (r.interior) {
      ctx.fillStyle = rgba(col, 0.13 * r.curBright);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }

    // Physically-inspired inverse-square multi-stop radial fixture pools
    for (const [lx, ly, rad] of r.lights) {
      const g = ctx.createRadialGradient(lx, ly, 0.04, lx, ly, rad);
      g.addColorStop(0.00, rgba(col, 0.62 * r.curBright));
      g.addColorStop(0.18, rgba(col, 0.36 * r.curBright));
      g.addColorStop(0.50, rgba(col, 0.14 * r.curBright));
      g.addColorStop(1.00, rgba(col, 0.00));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, ly, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Soft Ray-Traced Doorway Light Spill (ONLY through open interior portals!)
  for (const p of PORTALS) {
    const src = state.rooms.find(r => r.id === p.from);
    const dst = state.rooms.find(r => r.id === p.to);
    if (!src || !dst || src.curBright <= 0.05) continue;
    const [dx0, dy0, dx1, dy1] = dst.rect;
    const col = [src.curR, src.curG, src.curB];
    const pmx = 0.5 * (p.x0 + p.x1), pmy = 0.5 * (p.y0 + p.y1);
    const spillLen = 1.65;

    ctx.save();
    ctx.beginPath();
    ctx.rect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    ctx.clip();
    ctx.globalCompositeOperation = "lighter";

    const sg = ctx.createRadialGradient(pmx, pmy, 0.05, pmx + p.nx * 0.55, pmy + p.ny * 0.55, spillLen);
    sg.addColorStop(0, rgba(col, 0.28 * src.curBright));
    sg.addColorStop(0.55, rgba(col, 0.09 * src.curBright));
    sg.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(p.x0, p.y0);
    ctx.lineTo(p.x1, p.y1);
    ctx.lineTo(p.x1 + p.nx * spillLen + (p.ny ? 0.55 : 0), p.y1 + p.ny * spillLen + (p.nx ? 0.55 : 0));
    ctx.lineTo(p.x0 + p.nx * spillLen - (p.ny ? 0.55 : 0), p.y0 + p.ny * spillLen - (p.nx ? 0.55 : 0));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // 6. 3D BEVELED ARCHITECTURAL WALL CUT-CAPS & GLASS ACCENTS
  // =========================================================================
  const wallDark = mixRgb([10, 14, 22], [28, 32, 40], dayFac);
  const wallRim  = mixRgb([34, 42, 56], [78, 84, 96], dayFac);

  // Outer solid charcoal wall cap
  ctx.strokeStyle = rgba(wallDark, 1);
  ctx.lineWidth = 0.22;
  ctx.lineJoin = "miter";
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }
  // Subtle crisp top-bevel specular rim on walls (gives raised 2.5m cut-wall impression!)
  ctx.strokeStyle = rgba(wallRim, 0.55);
  ctx.lineWidth = 0.04;
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }

  // Open interior portal breaks (erase wall line across doorways)
  ctx.strokeStyle = rgba(floorBase, 0.9);
  ctx.lineWidth = 0.24;
  for (const p of PORTALS) {
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
  }

  // Crisp glowing window glass lines
  ctx.strokeStyle = rgba(mixRgb([110, 155, 200], [235, 246, 255], dayFac), 0.92);
  ctx.lineWidth = 0.11;
  for (const w of WINDOWS) {
    ctx.beginPath(); ctx.moveTo(w.x0, w.y0); ctx.lineTo(w.x1, w.y1); ctx.stroke();
  }

  // =========================================================================
  // 7. ON-DEMAND SELECTED ROOM HIGHLIGHT & SINGLE INDICATOR (ONLY WHEN CLICKED)
  // =========================================================================
  for (const r of state.rooms) {
    if (r.highlight <= 0.01) continue;
    const [x0, y0, x1, y1] = r.rect;
    const col = r.on ? [r.curR, r.curG, r.curB] : [220, 226, 240];
    ctx.save();
    ctx.strokeStyle = rgba(col, 0.88 * r.highlight);
    ctx.lineWidth = 0.13;
    drawRoundedRect(ctx, x0 + 0.10, y0 + 0.10, x1 - x0 - 0.20, y1 - y0 - 0.20, 0.18);
    ctx.stroke();

    const mx = 0.5 * (x0 + x1), my = 0.5 * (y0 + y1);
    ctx.fillStyle = rgba([12, 16, 24], 0.80 * r.highlight);
    ctx.beginPath(); ctx.arc(mx, my, 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(col, r.highlight);
    ctx.beginPath(); ctx.arc(mx, my, 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Animated rain ripples if Studio City weather is raining
  if (state.weather.isRaining) {
    ctx.strokeStyle = "rgba(180, 215, 255, 0.24)";
    ctx.lineWidth = 0.04;
    for (let i = 0; i < 10; i++) {
      const phase = (timeSec * 0.9 + i * 0.37) % 1;
      const rx = -12 + ((i * 7.3) % 26);
      const ry = -7 + ((i * 5.1) % 16);
      ctx.beginPath(); ctx.arc(rx, ry, phase * 0.45, 0, Math.PI * 2); ctx.stroke();
    }
  }

  ctx.restore();

  // Subtle filmic radial vignette around outer edges of screen
  const vig = ctx.createRadialGradient(view.cx, view.cy, Math.min(view.vw, view.vh) * 0.32, view.cx, view.cy, Math.max(view.vw, view.vh) * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.26)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, view.vw, view.vh);
}

// --------------------------------------------------------------------------
// 60 FPS Animation Loop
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
// Direct Room Tap Hit-Testing & Sheet Wiring
// --------------------------------------------------------------------------
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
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

document.querySelectorAll(".seg-btn[data-theme-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.themeMode = btn.dataset.themeMode;
    updateThemeFromSun();
  });
});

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

buildRoomsList();
updateViewport();
syncUI();
fetchStudioCityWeather();
setInterval(fetchStudioCityWeather, 15 * 60 * 1000);
requestAnimationFrame(animate);
