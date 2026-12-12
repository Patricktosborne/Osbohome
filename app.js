/* ==========================================================================
   Osbohome — Pure Vector 60 FPS Smart Lighting Floorplan
   - Smooth 60 FPS camera zoom into any room on double-tap
   - Edit Mode inside a room: tap canvas to place lights, rename, delete, Save Latest
   - Borderless Clock & Date anchored directly over the Driveway
   - +20% Night Mode global lift for crisp, legible nighttime viewing
   ========================================================================== */

const LAT_DEG = 34.1426;
const LON_DEG = -118.3965;
const STORAGE_KEY = "osbohome_latest_config_v6";
const PRESETS_KEY = "osbohome_saved_presets_v1";

const WORLD = { minX: -13.4, maxX: 11.4, minY: -8.0, maxY: 8.6 };
const WORLD_W = WORLD.maxX - WORLD.minX;
const WORLD_H = WORLD.maxY - WORLD.minY;
const MID_X = 0.5 * (WORLD.minX + WORLD.maxX);
const MID_Y = 0.5 * (WORLD.minY + WORLD.maxY);

// Driveway center in world meters (for borderless Clock & Date placement)
const DRIVEWAY_ANCHOR = { x: -9.85, y: -4.25 };

const DEFAULT_ROOM_DEFS = [
  {
    id: "Primary_Bedroom", label: "Primary Bed", interior: true,
    rect: [-11.9, 3.05, -6.15, 7.50],
    fixtures: [
      { id: "ceiling", name: "Ceiling Fixture", pts: [[-8.9, 5.3, 4.4]], on: false },
      { id: "dresser", name: "Dresser Lamp",    pts: [[-8.7, 3.5, 2.5]], on: false },
    ],
    brightness: 0.85, hex: "#ffd6a5",
  },
  {
    id: "Bathroom_1", label: "Bathroom 1", interior: true,
    rect: [-4.95, 4.72, -1.05, 7.50],
    fixtures: [
      { id: "vanity", name: "Vanity Globes", pts: [[-2.5, 6.5, 2.6]], on: false },
      { id: "main",   name: "Main Ceiling",  pts: [[-3.3, 5.9, 2.8]], on: false },
      { id: "shower", name: "Shower Can",    pts: [[-1.6, 5.3, 2.0]], on: false },
    ],
    brightness: 0.90, hex: "#eef6ff",
  },
  {
    id: "Hallway", label: "Hallway", interior: true,
    rect: [-6.15, 3.58, -1.05, 4.72],
    fixtures: [
      { id: "hall_can", name: "Hallway Can", pts: [[-3.6, 4.15, 3.3]], on: false },
    ],
    brightness: 0.75, hex: "#ffdfb5",
  },
  {
    id: "Bedroom_2", label: "Bedroom 2", interior: true,
    rect: [-1.05, 3.58, 3.50, 7.50],
    fixtures: [
      { id: "bed2_can", name: "Ceiling Light", pts: [[1.2, 5.5, 3.9]], on: false },
    ],
    brightness: 0.85, hex: "#ffe2bd",
  },
  {
    id: "Foyer", label: "Foyer", interior: true,
    rect: [-8.10, 1.08, -6.15, 3.05],
    fixtures: [
      { id: "dome", name: "Glass Dome Light", pts: [[-7.12, 2.08, 2.6]], on: true },
    ],
    brightness: 0.80, hex: "#ffe2be",
  },
  {
    id: "Living_Room", label: "Living Room", interior: true,
    rect: [-6.15, -1.18, 1.50, 3.58],
    fixtures: [
      {
        id: "cans", name: "Recessed Cans (8)", wallSwitchOnly: true, on: false,
        pts: [
          [-5.3, 2.2, 2.6], [-5.3, 0.0, 2.6],
          [-3.7, 2.2, 2.6], [-3.7, 0.0, 2.6],
          [-2.1, 2.2, 2.6], [-2.1, 0.0, 2.6],
          [-0.5, 2.2, 2.6], [-0.5, 0.0, 2.6],
        ],
      },
      { id: "tripod", name: "Tripod Floor Lamp", pts: [[-5.4, -0.7, 2.7]], on: true },
      { id: "tv", name: "Living Room TV", kind: "tv", pts: [[-2.38, -0.98, 3.8]], on: true },
      { id: "mantle_fairy", name: "Mantle Fairy Plug", kind: "fairy", strand: [-3.20, -0.94, -1.55, -0.94, 9, -2.38, -0.55], pts: [[-2.38, -0.94, 2.2]], hex: "#ffd484", brightness: 0.90, on: true },
      { id: "piano_fairy",  name: "Piano Fairy Plug",  kind: "fairy", strand: [-0.14,  3.02,  1.18,  3.02, 8,  0.52,  2.65], pts: [[ 0.52,  3.02, 2.1]], hex: "#ffd484", brightness: 0.90, on: true },
    ],
    brightness: 0.90, hex: "#ffd8a8",
  },
  {
    id: "Garage", label: "Garage", interior: true,
    rect: [-6.15, -7.05, -0.05, -1.18],
    fixtures: [
      { id: "overhead", name: "Garage Overhead", pts: [[-3.1, -4.1, 4.8]], on: false },
    ],
    brightness: 0.80, hex: "#f0f5ff",
  },
  {
    id: "Dining_Room", label: "Dining Room", interior: true,
    rect: [-0.05, -5.80, 3.50, -1.18],
    fixtures: [
      { id: "pendant", name: "Drum Pendant", pts: [[1.7, -3.5, 4.0]], on: true },
      { id: "dining_fairy", name: "Window Fairy Plug", kind: "fairy", strand: [0.68, -5.72, 2.62, -5.72, 10, 1.65, -5.20], pts: [[1.65, -5.72, 2.3]], hex: "#ffd484", brightness: 0.90, on: true },
    ],
    brightness: 0.85, hex: "#ffd49e",
  },
  {
    id: "Breakfast_Nook", label: "Breakfast Nook", interior: true,
    rect: [3.50, -7.05, 5.65, -3.80],
    fixtures: [
      { id: "nook_can", name: "Nook Can Light", pts: [[4.6, -5.5, 3.0]], on: false },
    ],
    brightness: 0.85, hex: "#ffe0b8",
  },
  {
    id: "Kitchen", label: "Kitchen", interior: true,
    rect: [5.65, -7.05, 10.15, -2.40],
    fixtures: [
      { id: "main",     name: "Main Ceiling Cans", pts: [[7.8, -5.3, 3.9], [8.5, -3.4, 2.5]], on: true },
      { id: "sink",     name: "Over-Sink Can",     pts: [[9.5, -5.2, 2.4]], on: true },
      { id: "undercab", name: "Under-Cabinet",     pts: [[7.6, -6.5, 2.2], [9.5, -6.1, 2.0]], on: true },
    ],
    brightness: 0.95, hex: "#fff4e2",
  },
  {
    id: "Bedroom_3", label: "Bedroom 3", interior: true,
    rect: [3.50, -3.80, 7.25, -0.36],
    fixtures: [
      { id: "bed3_can", name: "Ceiling Light", pts: [[5.35, -2.05, 3.6]], on: false },
    ],
    brightness: 0.85, hex: "#ffdfb5",
  },
  {
    id: "Bathroom_2", label: "Bathroom 2", interior: true,
    rect: [7.25, -2.40, 10.15, -0.36],
    fixtures: [
      { id: "ba2_can", name: "Bath 2 Light", pts: [[8.5, -1.4, 2.6]], on: false },
    ],
    brightness: 0.85, hex: "#f4f8ff",
  },
  {
    id: "Front_Porch", label: "Front Porch", interior: false,
    rect: [-8.30, -1.32, -6.15, 1.08],
    fixtures: [
      { id: "lantern", name: "Porch Carriage Lantern", pts: [[-7.15, -0.15, 3.2]], on: true },
    ],
    brightness: 0.90, hex: "#ffc882",
  },
  {
    id: "Backyard_Patio", label: "Backyard Patio", interior: false,
    rect: [1.50, -0.36, 10.90, 8.20],
    fixtures: [
      { id: "strings",   name: "String Lights",    pts: [[4.3, 2.2, 5.2], [5.4, 4.9, 4.4]], on: true },
      { id: "sconce",    name: "Patio Sconce",     pts: [[3.6, 0.2, 2.8]], on: true },
      {
        id: "fence_hue", name: "Fence Hue Lights", on: true,
        pts: [
          [10.55, 0.4, 2.8], [10.55, 2.4, 2.8], [10.55, 4.4, 2.8], [10.55, 6.4, 2.8],
          [9.20, 7.95, 2.8], [7.00, 7.95, 2.8], [4.80, 7.95, 2.8],
        ],
      },
    ],
    brightness: 0.90, hex: "#ffbe73",
  },
];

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

const FURNITURE = [
  { room: "Primary_Bedroom", x: -9.85, y: 5.05, w: 1.90, h: 2.15, r: 0.14, z: 0.55 },
  { room: "Primary_Bedroom", x: -10.55, y: 6.65, w: 0.56, h: 0.54, r: 0.06, z: 0.45 },
  { room: "Primary_Bedroom", x: -7.82, y: 6.65, w: 0.56, h: 0.54, r: 0.06, z: 0.45 },
  { room: "Primary_Bedroom", x: -8.95, y: 3.16, w: 1.75, h: 0.54, r: 0.06, z: 0.72 },
  { room: "Primary_Bedroom", x: -7.05, y: 5.02, w: 0.72, h: 0.76, r: 0.10, z: 0.62 },
  { room: "Primary_Bedroom", x: -11.82, y: 3.12, w: 0.95, h: 1.44, r: 0.04, z: 1.10 },
  { room: "Primary_Bedroom", x: -11.82, y: 6.02, w: 0.95, h: 1.42, r: 0.04, z: 1.10 },
  { room: "Bathroom_1", x: -4.85, y: 5.10, w: 0.80, h: 1.65, r: 0.15, z: 0.45 },
  { room: "Bathroom_1", x: -2.85, y: 6.05, w: 0.62, h: 1.35, r: 0.06, z: 0.68 },
  { room: "Bathroom_1", x: -4.00, y: 6.95, w: 0.45, h: 0.45, r: 0.14, z: 0.42 },
  { room: "Bedroom_2", x: 0.95, y: 5.65, w: 2.25, h: 1.65, r: 0.12, z: 1.05 },
  { room: "Living_Room", x: -3.90, y: 1.95, w: 2.40, h: 0.86, r: 0.14, z: 0.68 },
  { room: "Living_Room", x: -5.25, y: -0.45, w: 0.92, h: 0.92, r: 0.14, z: 0.62 },
  { room: "Living_Room", x: -3.25, y: -1.12, w: 1.75, h: 0.36, r: 0.04, z: 0.85 },
  { room: "Living_Room", x: -0.20, y: 2.75, w: 1.45, h: 0.58, r: 0.06, z: 0.95 },
  { room: "Kitchen", x: 5.80, y: -6.95, w: 4.25, h: 0.68, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 9.45, y: -6.95, w: 0.65, h: 3.60, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 6.10, y: -4.40, w: 0.85, h: 0.85, r: 0.06, z: 1.25 },
  { room: "Breakfast_Nook", x: 3.65, y: -6.95, w: 1.85, h: 0.65, r: 0.06, z: 0.65 },
  { room: "Bedroom_3", x: 3.85, y: -3.55, w: 1.85, h: 1.35, r: 0.12, z: 0.55 },
  { room: "Bedroom_3", x: 6.75, y: -2.85, w: 0.42, h: 1.45, r: 0.05, z: 0.90 },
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

function getStudioCityDateLabel() {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", weekday: "short", month: "short", day: "numeric"
    }).format(new Date());
  } catch {
    return new Date().toDateString();
  }
}

// Hydrate rooms from saved localStorage config if present
function hydrateRooms(defs) {
  let saved = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {}

  return defs.map(def => {
    const ov = saved && saved[def.id];
    const srcFixtures = (ov && Array.isArray(ov.fixtures)) ? ov.fixtures : def.fixtures;
    const hex = (ov && ov.hex) ? ov.hex : def.hex;
    const brightness = (ov && typeof ov.brightness === "number") ? ov.brightness : def.brightness;
    const rgb = hexToRgb(hex);
    const fixtures = srcFixtures.map(f => {
      const fHex = (f.hex || hex).toUpperCase();
      const fBright = typeof f.brightness === "number" ? f.brightness : brightness;
      const fRgb = hexToRgb(fHex);
      const isOn = f.wallSwitchOnly ? false : !!f.on;
      return {
        id: f.id || `fx_${Math.random().toString(36).slice(2, 7)}`,
        name: f.name || "Light",
        kind: f.kind || "light",
        strand: f.strand || null,
        wallSwitchOnly: !!f.wallSwitchOnly,
        pts: f.pts,
        hex: fHex,
        brightness: fBright,
        on: isOn,
        curBright: isOn ? fBright : 0,
        curR: fRgb.r, curG: fRgb.g, curB: fRgb.b,
      };
    });
    const anyOn = fixtures.some(f => f.on);
    return {
      ...def,
      hex,
      brightness,
      fixtures,
      on: anyOn,
      curBright: anyOn ? brightness : 0,
      curR: rgb.r, curG: rgb.g, curB: rgb.b,
      highlight: 0,
      tapFlash: 0,
    };
  });
}

const initHour = getStudioCityNowHour();

const state = {
  targetHour: initHour,
  displayHour: initHour,
  themeMode: "auto",
  selectedId: null,
  selectedFixtureId: null,
  openSheet: null,
  editMode: false,
  placingLight: false,
  playing: false,
  christmasOn: true,
  christmasGlow: 1.0,
  weather: {
    temp: null, feels: null, hi: null, lo: null, hum: null, wind: null,
    code: 0, desc: "Studio City, CA", icon: "🌤️", sunrise: "--:--", sunset: "--:--",
    cloudCover: 0.12, isRaining: false,
  },
  climate: {
    insideTemp: 71,
    insideHum: 44,
    targetTemp: 71,
    mode: "auto", // cool | heat | auto | off
    fan: "auto",  // auto | on
  },
  sprinklers: [
    { id: "front_lawn",  name: "Front Lawn",       area: "front", on: false, remainingSec: 0, defaultMin: 10 },
    { id: "back_lawn",   name: "Backyard Lawn",    area: "back",  on: false, remainingSec: 0, defaultMin: 12 },
    { id: "side_drip",   name: "Side Yard Drip",   area: "front", on: false, remainingSec: 0, defaultMin: 15 },
    { id: "hedges",      name: "Backyard Hedges",  area: "back",  on: false, remainingSec: 0, defaultMin: 8  },
  ],
  luxSensors: [
    {
      roomId: "Living_Room",
      fixtureId: "cans",
      name: "Living Room Lux Sensor",
      entityId: "sensor.living_room_lux",
      paired: false,
      lux: 0,
      threshold: 120,
    },
  ],
  speakers: [
    {
      id: "lr_homepod",
      name: "Living Room · Apple Home",
      platform: "Siri",
      badgeClass: "siri",
      roomId: "Living_Room",
      pt: [-2.35, -0.78],
      playing: true,
      volume: 42,
      trackIdx: 0,
      tracks: [
        "Khruangbin — Time (You and I)",
        "Miles Davis — Blue in Green",
        "Norah Jones — Come Away With Me",
        "Bonobo — Kerala",
      ],
    },
    {
      id: "kitchen_echo",
      name: "Kitchen · Echo Show",
      platform: "Alexa",
      badgeClass: "alexa",
      roomId: "Kitchen",
      pt: [9.55, -6.45],
      playing: false,
      volume: 55,
      trackIdx: 0,
      tracks: [
        "KCRW 89.9 FM — Morning Becomes Eclectic",
        "NPR Hourly News Summary",
        "Bossa Nova Kitchen Classics",
        "Bill Withers — Lovely Day",
      ],
    },
    {
      id: "bed_echo",
      name: "Primary Bed · Echo Show",
      platform: "Alexa",
      badgeClass: "alexa",
      roomId: "Primary_Bedroom",
      pt: [-7.55, 6.85],
      playing: false,
      volume: 30,
      trackIdx: 0,
      tracks: [
        "Ambient Rain & Fireplace Sounds",
        "Max Richter — Sleep",
        "Acoustic Evening Chill",
        "Brian Eno — Ambient 1",
      ],
    },
  ],
  rooms: hydrateRooms(DEFAULT_ROOM_DEFS),
};

// Smooth 60 FPS Camera State (overview -> smooth zoom + frosted focus into double-tapped room!)
const cam = {
  curX: MID_X, curY: MID_Y, curZoom: 1.0, curShiftY: 0,
  tgtX: MID_X, tgtY: MID_Y, tgtZoom: 1.0, tgtShiftY: 0,
  focusBlur: 0,
  lastFocusId: null,
};

// Reusable offscreen scratch canvases for iOS-Safari-proof 2-pass frosted blur + micro-grain
const frostCanvas = document.createElement("canvas");
const frostCtx = frostCanvas.getContext("2d");
const frostCanvas2 = document.createElement("canvas");
const frostCtx2 = frostCanvas2.getContext("2d");
let frostPattern = null;
function getFrostPattern() {
  if (frostPattern) return frostPattern;
  const tc = document.createElement("canvas");
  tc.width = 96; tc.height = 96;
  const tctx = tc.getContext("2d");
  const img = tctx.createImageData(96, 96);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 180 + Math.floor(Math.random() * 75);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
    img.data[i + 3] = Math.floor(Math.random() * 14);
  }
  tctx.putImageData(img, 0, 0);
  frostPattern = ctx.createPattern(tc, "repeat");
  return frostPattern;
}

const view = { vw: 1280, vh: 800, rotated: false, baseScale: 32, cx: 0, cy: 0 };

// DOM refs
const canvas = document.getElementById("floorplanCanvas");
const ctx = canvas.getContext("2d");
const popoverScrim = document.getElementById("popoverScrim");
const editToast = document.getElementById("editToast");

const roomSheet = document.getElementById("roomSheet");
const timeSheet = document.getElementById("timeSheet");
const weatherSheet = document.getElementById("weatherSheet");
const scenesSheet = document.getElementById("scenesSheet");
const climateSheet = document.getElementById("climateSheet");
const sprinklerSheet = document.getElementById("sprinklerSheet");
const audioSheet = document.getElementById("audioSheet");
const homeSettingsSheet = document.getElementById("homeSettingsSheet");
const sensorsSheet = document.getElementById("sensorsSheet");

const drivewayHero = document.getElementById("drivewayHero");
const timeTileBtn = document.getElementById("timeTileBtn");
const heroClock = document.getElementById("heroClock");
const heroDate = document.getElementById("heroDate");
const weatherTileBtn = document.getElementById("weatherTileBtn");
const weatherTileIcon = document.getElementById("weatherTileIcon");
const weatherTileTemp = document.getElementById("weatherTileTemp");
const weatherTileCond = document.getElementById("weatherTileCond");
const christmasBtn = document.getElementById("christmasBtn");
const christmasLabel = document.getElementById("christmasLabel");
const scenesTileBtn = document.getElementById("scenesTileBtn");
const homeSettingsBtn = document.getElementById("homeSettingsBtn");
const countTileText = document.getElementById("countTileText");
const quickOffBtn = document.getElementById("quickOffBtn");

const saveRoomBtn = document.getElementById("saveRoomBtn");
const fixtureColorPanel = document.getElementById("fixtureColorPanel");
const selectedFixtureName = document.getElementById("selectedFixtureName");
const closeColorPanelBtn = document.getElementById("closeColorPanelBtn");

const climateTileBtn = document.getElementById("climateTileBtn");
const climateTileLabel = document.getElementById("climateTileLabel");
const sprinklerTileBtn = document.getElementById("sprinklerTileBtn");
const sprinklerTileLabel = document.getElementById("sprinklerTileLabel");
const audioTileBtn = document.getElementById("audioTileBtn");
const audioTileLabel = document.getElementById("audioTileLabel");

const editModeBtn = document.getElementById("editModeBtn");
const editToolbar = document.getElementById("editToolbar");
const addLightBtn = document.getElementById("addLightBtn");
const saveLatestBtn = document.getElementById("saveLatestBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");

const fixtureList = document.getElementById("fixtureList");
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
// Math, Color & Solar Helpers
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
function formatHour(h) {
  const hm = ((h % 24) + 24) % 24;
  let hh = Math.floor(hm), mm = Math.round((hm - hh) * 60);
  if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
  const ampm = hh < 12 ? " AM" : " PM";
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
  0:  ["Clear Sky",     "☀️", "🌙", 0.05, false],
  1:  ["Mostly Clear",  "🌤️", "🌙", 0.15, false],
  2:  ["Partly Cloudy", "⛅", "☁️", 0.40, false],
  3:  ["Overcast",      "☁️", "☁️", 0.72, false],
  45: ["Foggy",         "🌫️", "🌫️", 0.65, false],
  51: ["Light Drizzle", "🌦️", "🌧️", 0.75, true ],
  61: ["Light Rain",    "🌧️", "🌧️", 0.85, true ],
  63: ["Rain",          "🌧️", "🌧️", 0.90, true ],
  80: ["Showers",       "🌦️", "🌧️", 0.80, true ],
  95: ["Thunderstorm",  "⛈️", "⛈️", 0.95, true ],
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
      return formatHour(hh + mm / 60);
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
  if (weatherTileCond) weatherTileCond.textContent = w.desc;
  document.getElementById("wHeroIcon").textContent = w.icon;
  document.getElementById("wHeroTemp").textContent = `${w.temp}°F`;
  document.getElementById("wHeroDesc").textContent = `${w.desc} · Studio City, CA`;
  document.getElementById("wFeels").textContent = `${w.feels}°F`;
  document.getElementById("wHiLo").textContent = `${w.hi}° / ${w.lo}°`;
  document.getElementById("wHum").textContent = `${w.hum}%`;
  document.getElementById("wWind").textContent = `${w.wind} mph`;
  document.getElementById("wSunrise").textContent = w.sunrise;
  document.getElementById("wSunset").textContent = w.sunset;
  syncClimateUI();
  syncSprinklersUI();
}

// --------------------------------------------------------------------------
// Viewport, Camera Zoom & World <-> Screen Transforms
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
  const baseScale = Math.min((vw * 0.92) / effW, (vh * 0.92) / effH);
  Object.assign(view, { vw, vh, rotated, baseScale, cx: vw * 0.5, cy: vh * 0.5 });
  positionDrivewayClock();
}

function applyWorldTransform(c) {
  const s = view.baseScale * cam.curZoom;
  c.translate(view.cx, view.cy + cam.curShiftY);
  if (view.rotated) c.rotate(Math.PI / 2);
  c.scale(s, -s);
  c.translate(-cam.curX, -cam.curY);
}

function worldToScreen(wx, wy, useOverview = false) {
  const s = view.baseScale * (useOverview ? 1.0 : cam.curZoom);
  const cx = useOverview ? MID_X : cam.curX;
  const cy = useOverview ? MID_Y : cam.curY;
  const syOff = useOverview ? 0 : cam.curShiftY;
  let dx = (wx - cx) * s;
  let dy = -(wy - cy) * s;
  if (view.rotated) {
    const rx = -dy;
    const ry = dx;
    dx = rx; dy = ry;
  }
  return { x: view.cx + dx, y: view.cy + syOff + dy };
}

function screenToWorld(sx, sy) {
  const s = view.baseScale * cam.curZoom;
  let dx = sx - view.cx;
  let dy = sy - (view.cy + cam.curShiftY);
  if (view.rotated) {
    const nx = dy;
    const ny = -dx;
    dx = nx; dy = ny;
  }
  return { wx: dx / s + cam.curX, wy: -dy / s + cam.curY };
}

function positionDrivewayClock() {
  // Position borderless Clock, Date & Live Weather right over the Driveway!
  const pt = worldToScreen(DRIVEWAY_ANCHOR.x, DRIVEWAY_ANCHOR.y, true);
  const halfW = Math.max(120, (drivewayHero.offsetWidth || 240) * 0.5 + 14);
  const halfH = Math.max(68, (drivewayHero.offsetHeight || 136) * 0.5 + 14);
  const x = clamp(pt.x, halfW, Math.max(halfW, view.vw - halfW));
  const y = clamp(pt.y, halfH, Math.max(halfH, view.vh - halfH));
  drivewayHero.style.left = `${x}px`;
  drivewayHero.style.top = `${y}px`;
}

function zoomToRoom(room) {
  if (!room) {
    cam.tgtX = MID_X;
    cam.tgtY = MID_Y;
    cam.tgtZoom = 1.0;
    cam.tgtShiftY = 0;
    drivewayHero.classList.remove("hidden-zoom");
    return;
  }
  const [x0, y0, x1, y1] = room.rect;
  const rw = x1 - x0;
  const rh = y1 - y0;
  const effW = view.rotated ? rh : rw;
  const effH = view.rotated ? rw : rh;
  // Center focused room DEAD-CENTER in the live vertical corridor between top squircles & bottom room menu!
  const topDock = document.querySelector(".dock-tr");
  const topClear = topDock ? Math.ceil(topDock.getBoundingClientRect().bottom) + 14 : 90;
  const measuredH = (roomSheet && roomSheet.offsetHeight > 80)
    ? roomSheet.offsetHeight
    : (roomSheet && roomSheet.classList.contains("color-open") ? Math.min(view.vh * 0.44, 365) : Math.min(view.vh * 0.34, 275));
  const botLimit = Math.max(topClear + 140, view.vh - measuredH - 24);
  const corridorH = botLimit - topClear;
  const corridorMidY = topClear + corridorH * 0.5;

  const availW = view.vw * 0.80;
  const availH = corridorH * 0.78;
  const targetScale = Math.min(availW / effW, availH / effH);
  cam.tgtX = 0.5 * (x0 + x1);
  cam.tgtY = 0.5 * (y0 + y1);
  cam.tgtZoom = clamp(targetScale / view.baseScale, 1.35, 3.2);
  cam.tgtShiftY = corridorMidY - view.cy;
  drivewayHero.classList.add("hidden-zoom");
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

function drawRoomAmbientOcclusion(c, x0, y0, x1, y1, depth = 0.68, alpha = 0.36) {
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

// ==========================================================================
// 60 FPS RENDERER (+20% Night Mode Lift + Blurred Exterior + Ray-Traced House)
// ==========================================================================
function drawScene() {
  const { elDeg, azDeg } = computeSun(state.displayHour);
  const dayFac = smoothstep(-4, 18, elDeg);
  const goldenFac = smoothstep(-4, 4, elDeg) * (1 - smoothstep(10, 26, elDeg));
  const cloudDim = 1 - state.weather.cloudCover * 0.32;

  // Exterior: near black at night, warm sunlit tones during the day
  const bgNight = [5, 7, 13];
  const bgDay   = [224, 212, 192];
  const bgGold  = [88, 56, 48];
  let yardBg = mixRgb(bgNight, bgDay, dayFac);
  yardBg = mixRgb(yardBg, bgGold, goldenFac * 0.44);

  const azRad = azDeg * Math.PI / 180;
  const rayX = -Math.sin(azRad);
  const rayY = -Math.cos(azRad);
  const sunVisible = elDeg > -1.0;
  const sunStrength = smoothstep(-1, 16, elDeg) * cloudDim;
  const shadowLen = sunVisible ? clamp(2.8 / Math.max(0.22, Math.tan(Math.max(4, elDeg) * Math.PI / 180)), 0.7, 7.2) : 0;
  const sunColor = mixRgb([255, 138, 62], [255, 238, 206], smoothstep(0, 24, elDeg));

  const extBgMul = lerp(0.85, 0.54, dayFac);
  ctx.fillStyle = rgba(yardBg.map(v => v * extBgMul), 1);
  ctx.fillRect(0, 0, view.vw, view.vh);

  // =========================================================================
  // PASS 1: FROSTED-GLASS BLURRED EXTERIOR (SUBTLE UNTIL LIGHTS TURN ON)
  // =========================================================================
  ctx.save();
  ctx.filter = "blur(15px)";
  applyWorldTransform(ctx);

  const extMul = lerp(0.82, 0.56, dayFac);
  // Nearly unified yard, driveway & deck tones when unlit
  const yardLawn = mixRgb([5, 8, 14], [144, 136, 122], dayFac).map(v => v * extMul);
  const concrete = mixRgb([6, 9, 15], [150, 142, 128], dayFac).map(v => v * extMul);
  const woodDeck = mixRgb([6, 8, 14], [147, 138, 123], dayFac).map(v => v * extMul);

  ctx.fillStyle = rgba(yardLawn, 1);
  ctx.fillRect(-18, -12, 36, 26);

  ctx.fillStyle = rgba(concrete, 1);
  ctx.fillRect(-18, -7.15, 11.85, 5.75);  // Driveway
  ctx.fillRect(-8.30, -1.32, 2.15, 2.40); // Front porch
  ctx.fillRect(1.50, -1.20, 2.04, 4.78);  // Backyard concrete alcove
  ctx.fillStyle = rgba(woodDeck, 1);
  ctx.fillRect(3.54, -0.36, 3.65, 7.80);  // Backyard wood deck

  if (sunVisible && sunStrength > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(12, 10, 8, ${0.34 * sunStrength})`;
    ctx.translate(rayX * shadowLen * 0.46, rayY * shadowLen * 0.46);
    ctx.fillRect(-11.9, 3.05, 15.4, 4.45);
    ctx.fillRect(-8.10, -7.05, 11.6, 10.63);
    ctx.fillRect(3.50, -7.05, 6.65, 6.69);
    ctx.restore();
  }

  // Exterior lighting reveals & illuminates porch/driveway and back deck when ON
  const extDayAtten = 1 - 0.28 * dayFac;
  for (const r of state.rooms) {
    if (r.interior || r.curBright <= 0.004) continue;
    const col = [r.curR * 0.96, r.curG * 0.96, r.curB * 0.96];
    let ptWeight = 0;
    for (const f of r.fixtures) if (f.curBright > 0.004) ptWeight += f.curBright * f.pts.length;
    const densityScale = 1 / Math.pow(Math.max(1, ptWeight), 0.34);

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Reveal the architectural porch/driveway or backyard deck slab under the lights!
    if (r.id === "Front_Porch") {
      ctx.fillStyle = rgba(col, 0.22 * r.curBright * extDayAtten);
      ctx.fillRect(-8.30, -1.32, 2.15, 2.40);
      const dg = ctx.createRadialGradient(-7.15, -1.35, 0.2, -7.8, -2.8, 4.8);
      dg.addColorStop(0, rgba(col, 0.26 * r.curBright * extDayAtten));
      dg.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = dg;
      ctx.fillRect(-13.5, -7.15, 7.35, 5.75);
    } else if (r.id === "Backyard_Patio") {
      ctx.fillStyle = rgba(col, 0.20 * r.curBright * extDayAtten);
      ctx.fillRect(1.50, -1.20, 2.04, 4.78);
      ctx.fillStyle = rgba(col, 0.24 * r.curBright * extDayAtten);
      ctx.fillRect(3.54, -0.36, 3.65, 7.80);
    }

    for (const f of r.fixtures) {
      if (f.curBright <= 0.004) continue;
      const gain = f.curBright * densityScale * extDayAtten;
      const fCol = [f.curR * 0.96, f.curG * 0.96, f.curB * 0.96];
      for (const [lx, ly, rad] of f.pts) {
        const effRad = rad * 0.78;
        const g = ctx.createRadialGradient(lx, ly, 0.04, lx, ly, effRad);
        g.addColorStop(0.00, rgba(fCol, 0.90 * gain));
        g.addColorStop(0.36, rgba(fCol, 0.44 * gain));
        g.addColorStop(0.72, rgba(fCol, 0.14 * gain));
        g.addColorStop(1.00, rgba(fCol, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, effRad, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Subtle animated sprinkler mist in front/backyard when irrigation zones are active
  const frontWater = state.sprinklers.some(z => z.on && z.area === "front");
  const backWater = state.sprinklers.some(z => z.on && z.area === "back");
  if (frontWater || backWater) {
    const tSec = performance.now() * 0.001;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const sprayPts = [];
    if (frontWater) sprayPts.push([-14.2, 4.6, 2.8], [-10.2, 0.8, 2.5]);
    if (backWater)  sprayPts.push([7.8, 3.6, 3.2], [8.5, 6.2, 2.8]);
    for (let i = 0; i < sprayPts.length; i++) {
      const [sx, sy, sr] = sprayPts[i];
      const pulse = 0.72 + 0.28 * Math.sin(tSec * 4.2 + i * 1.7);
      const sg = ctx.createRadialGradient(sx, sy, 0.1, sx, sy, sr * pulse);
      sg.addColorStop(0.0, `rgba(96, 198, 255, ${0.42 * pulse})`);
      sg.addColorStop(0.55, `rgba(72, 168, 255, ${0.18 * pulse})`);
      sg.addColorStop(1.0, "rgba(72, 168, 255, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Subtle frosted-glass veil + micro-grain over everything outside the house footprint
  ctx.save();
  ctx.fillStyle = dayFac > 0.35
    ? `rgba(244, 238, 228, ${0.22 * dayFac})`
    : `rgba(12, 18, 32, ${0.20 * (1 - dayFac)})`;
  ctx.fillRect(0, 0, view.vw, view.vh);
  const fp = getFrostPattern();
  if (fp) {
    ctx.fillStyle = fp;
    ctx.fillRect(0, 0, view.vw, view.vh);
  }
  ctx.restore();

  // =========================================================================
  // PASS 2: RAZOR-SHARP RAY-TRACED HOUSE FLOORPLAN
  // Unlit rooms are darker (bluer at night, warmer in day) so lights have strong impact!
  // =========================================================================
  ctx.save();
  ctx.filter = "none";
  applyWorldTransform(ctx);

  const floorBase = mixRgb([22, 33, 56], [94, 84, 70], dayFac);
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.fillStyle = rgba(floorBase, 1);
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    drawRoomAmbientOcclusion(ctx, x0, y0, x1, y1, 0.72, 0.34 + 0.08 * dayFac);
  }

  // Living Room area rug
  ctx.fillStyle = rgba(mixRgb([28, 41, 68], [108, 96, 80], dayFac), 0.86);
  drawRoundedRect(ctx, -4.65, -0.35, 4.10, 3.05, 0.10);
  ctx.fill();

  // Window-mullion sunbeams + warm sunlight bounce light (GI) inside sunlit rooms
  if (sunVisible && sunStrength > 0.03) {
    const beamLen = clamp(2.6 / Math.max(0.26, Math.tan(Math.max(8, elDeg) * Math.PI / 180)), 0.8, 4.0);
    const bounceColor = mixRgb([255, 162, 86], [255, 222, 168], smoothstep(0, 24, elDeg));
    const roomSunBounce = {};

    for (const w of WINDOWS) {
      const inward =
        (w.side === "E" && rayX < -0.08) ||
        (w.side === "W" && rayX >  0.08) ||
        (w.side === "N" && rayY < -0.08) ||
        (w.side === "S" && rayY >  0.08);
      if (!inward) continue;
      const rm = state.rooms.find(r => r.id === w.room);
      if (!rm) continue;

      // Accumulate warm GI bounce contribution weighted by window width & sun incidence
      const winWidth = Math.hypot(w.x1 - w.x0, w.y1 - w.y0);
      const incidence = (w.side === "E" || w.side === "W") ? Math.abs(rayX) : Math.abs(rayY);
      const contrib = clamp(winWidth * 0.42 * incidence, 0.15, 0.95);
      if (!roomSunBounce[rm.id]) roomSunBounce[rm.id] = { room: rm, weight: 0, wx: 0, wy: 0 };
      roomSunBounce[rm.id].weight = Math.min(1.0, roomSunBounce[rm.id].weight + contrib);
      roomSunBounce[rm.id].wx = 0.5 * (w.x0 + w.x1);
      roomSunBounce[rm.id].wy = 0.5 * (w.y0 + w.y1);
    }

    // 1. Warm ambient bounce light filling each sunlit room
    for (const key in roomSunBounce) {
      const { room: rm, weight, wx, wy } = roomSunBounce[key];
      const [rx0, ry0, rx1, ry1] = rm.rect;
      const bAmt = weight * sunStrength;
      const rcx = 0.5 * (rx0 + rx1), rcy = 0.5 * (ry0 + ry1);
      const bRad = Math.hypot(rx1 - rx0, ry1 - ry0) * 0.68;
      // Bounce center sits between the sunlit patch and the room center
      const bx = lerp(wx + rayX * beamLen * 0.55, rcx, 0.45);
      const by = lerp(wy + rayY * beamLen * 0.55, rcy, 0.45);

      ctx.save();
      ctx.beginPath(); ctx.rect(rx0, ry0, rx1 - rx0, ry1 - ry0); ctx.clip();
      ctx.globalCompositeOperation = "screen";
      // Gentle room-wide warm GI lift
      ctx.fillStyle = rgba(bounceColor, 0.14 * bAmt);
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      // Soft radial bounce glow radiating from the sunlit floor patch
      const bg = ctx.createRadialGradient(bx, by, 0.2, bx, by, bRad);
      bg.addColorStop(0.0, rgba(bounceColor, 0.20 * bAmt));
      bg.addColorStop(0.55, rgba(bounceColor, 0.08 * bAmt));
      bg.addColorStop(1.0, rgba(bounceColor, 0));
      ctx.fillStyle = bg;
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      ctx.restore();
    }

    // 2. Crisp directional window-mullion sunbeams on top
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
      ctx.beginPath(); ctx.rect(rx0, ry0, rx1 - rx0, ry1 - ry0); ctx.clip();
      const dx = rayX * beamLen, dy = rayY * beamLen;

      const halo = ctx.createLinearGradient(w.x0, w.y0, w.x0 + dx * 1.35, w.y0 + dy * 1.35);
      halo.addColorStop(0, rgba(sunColor, 0.24 * sunStrength));
      halo.addColorStop(1, rgba(sunColor, 0));
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = halo;
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);

      const panes = w.panes || 3, gap = 0.055;
      for (let p = 0; p < panes; p++) {
        const t0 = p / panes + gap * 0.5, t1 = (p + 1) / panes - gap * 0.5;
        const px0 = lerp(w.x0, w.x1, t0), py0 = lerp(w.y0, w.y1, t0);
        const px1 = lerp(w.x0, w.x1, t1), py1 = lerp(w.y0, w.y1, t1);
        const grad = ctx.createLinearGradient(px0, py0, px0 + dx, py0 + dy);
        grad.addColorStop(0, rgba(sunColor, 0.58 * sunStrength));
        grad.addColorStop(0.62, rgba(sunColor, 0.24 * sunStrength));
        grad.addColorStop(1, rgba(sunColor, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(px0, py0); ctx.lineTo(px1, py1); ctx.lineTo(px1 + dx, py1 + dy); ctx.lineTo(px0 + dx, py0 + dy);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Soft directional furniture shadows + clay furniture (bluer night, warmer day)
  const furnFill = mixRgb([30, 44, 72], [116, 104, 88], dayFac);
  const furnTop  = mixRgb([40, 58, 92], [134, 120, 102], dayFac);
  const furnEdge = mixRgb([12, 18, 32], [68, 58, 46], dayFac);

  for (const f of FURNITURE) {
    const rm = state.rooms.find(r => r.id === f.room);
    const fcx = f.x + f.w * 0.5, fcy = f.y + f.h * 0.5;
    let shx = rayX * 0.22 * f.z, shy = rayY * 0.22 * f.z;
    if (rm && rm.curBright > 0.15 && rm.fixtures.length > 0 && rm.fixtures[0].pts.length > 0) {
      const [lx, ly] = rm.fixtures[0].pts[0];
      const vx = fcx - lx, vy = fcy - ly;
      const dist = Math.max(0.4, Math.hypot(vx, vy));
      shx = (vx / dist) * 0.22 * f.z; shy = (vy / dist) * 0.22 * f.z;
    }

    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.18 + 0.16 * (rm ? rm.curBright : 0)})`;
    drawRoundedRect(ctx, f.x + shx * 1.15 - 0.06, f.y + shy * 1.15 - 0.06, f.w + 0.12, f.h + 0.12, f.r + 0.06);
    ctx.fill();
    ctx.fillStyle = `rgba(0, 0, 0, ${0.28 + 0.16 * (rm ? rm.curBright : 0)})`;
    drawRoundedRect(ctx, f.x + shx * 0.55 - 0.02, f.y + shy * 0.55 - 0.02, f.w + 0.04, f.h + 0.04, f.r + 0.02);
    ctx.fill();

    const fg = ctx.createLinearGradient(f.x, f.y, f.x + f.w, f.y + f.h);
    fg.addColorStop(0, rgba(furnFill, 1)); fg.addColorStop(1, rgba(furnTop, 1));
    ctx.fillStyle = fg; ctx.strokeStyle = rgba(furnEdge, 0.58); ctx.lineWidth = 0.04;
    drawRoundedRect(ctx, f.x, f.y, f.w, f.h, f.r);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const drawRoundFurn = (cx, cy, rad) => {
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.beginPath(); ctx.arc(cx + 0.06, cy - 0.06, rad + 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba(furnTop, 1);
    ctx.strokeStyle = rgba(furnEdge, 0.58); ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  for (let a = 0; a < 4; a++) {
    const ang = a * Math.PI / 2 + Math.PI / 4;
    drawRoundFurn(1.70 + Math.cos(ang) * 1.05, -3.50 + Math.sin(ang) * 1.05, 0.24);
  }
  drawRoundFurn(1.70, -3.50, 0.82);

  // Per-Fixture High-Impact Filmic Interior Lighting (brighter, smooth screen roll-off)
  const dayAtten = 1 - 0.14 * dayFac;
  const nowSec = performance.now() * 0.001;
  for (const r of state.rooms) {
    if (!r.interior || r.curBright <= 0.004) continue;
    const [x0, y0, x1, y1] = r.rect;
    // Cap peak light RGB at 96% so screen blending glows brightly without hard 255 blowout
    const col = [r.curR * 0.96, r.curG * 0.96, r.curB * 0.96];

    let lampWeight = 0;
    let lampSum = 0;
    let lampCount = 0;
    for (const f of r.fixtures) {
      if (f.kind === "tv" || f.kind === "fairy") continue;
      lampCount++;
      if (f.curBright > 0.004) {
        lampWeight += f.curBright * f.pts.length;
        lampSum += f.curBright;
      }
    }
    const roomLampBright = lampCount > 0 ? lampSum / lampCount : 0;
    const densityScale = 1 / Math.pow(Math.max(1, lampWeight), 0.34);

    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    ctx.globalCompositeOperation = "screen";

    // Soft room-wide GI bounce from regular lights
    if (roomLampBright > 0.004) {
      ctx.fillStyle = rgba(col, 0.24 * roomLampBright * dayAtten);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }

    for (const f of r.fixtures) {
      if (f.curBright <= 0.004) continue;

      if (f.kind === "tv") {
        // Directional animated TV screen glow projecting into the Living Room!
        const [tx, ty, trad] = f.pts[0];
        const flicker = 0.88 + 0.08 * Math.sin(nowSec * 3.1) + 0.04 * Math.sin(nowSec * 7.7 + 1.3);
        const shift = 0.5 + 0.5 * Math.sin(nowSec * 1.15);
        const tvCol = mixRgb([95, 168, 245], [140, 212, 248], shift);
        const tvGain = f.curBright * flicker * dayAtten;

        // Directional cone cast northward toward sofa & rug
        const cg = ctx.createRadialGradient(tx, ty + 0.15, 0.08, tx, ty + 1.15, trad);
        cg.addColorStop(0.00, rgba(tvCol, 0.84 * tvGain));
        cg.addColorStop(0.32, rgba(tvCol, 0.46 * tvGain));
        cg.addColorStop(0.72, rgba(tvCol, 0.15 * tvGain));
        cg.addColorStop(1.00, rgba(tvCol, 0.00));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(tx - 0.65, ty - 0.02);
        ctx.lineTo(tx + 0.65, ty - 0.02);
        ctx.lineTo(tx + 2.45, ty + trad);
        ctx.lineTo(tx - 2.45, ty + trad);
        ctx.closePath();
        ctx.fill();

        // Crisp glowing TV screen bar on the media wall
        ctx.strokeStyle = rgba([185, 232, 255], 0.95 * tvGain);
        ctx.lineWidth = 0.10;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx - 0.64, ty - 0.04);
        ctx.lineTo(tx + 0.64, ty - 0.04);
        ctx.stroke();
        continue;
      }

      if (f.kind === "fairy" && f.strand) {
        // Independently controlled fairy-light smart plug strand + warm room glow!
        const [sx0, sy0, sx1, sy1, count, gx, gy] = f.strand;
        const fCol = [f.curR * 0.96, f.curG * 0.96, f.curB * 0.96];
        const fgain = f.curBright * dayAtten;

        // Gentle warm ambient lift inside the room from the fairy plug
        ctx.fillStyle = rgba(fCol, 0.09 * fgain);
        ctx.fillRect(x0, y0, x1 - x0, y1 - y0);

        // Warm radial glow radiating into the room from the fairy strand
        const glowR = (f.pts[0] && f.pts[0][2]) ? f.pts[0][2] : 2.2;
        const fglow = ctx.createRadialGradient(gx, gy, 0.08, gx, gy, glowR);
        fglow.addColorStop(0.00, rgba(fCol, 0.52 * fgain));
        fglow.addColorStop(0.45, rgba(fCol, 0.22 * fgain));
        fglow.addColorStop(1.00, rgba(fCol, 0));
        ctx.fillStyle = fglow;
        ctx.beginPath(); ctx.arc(gx, gy, glowR, 0, Math.PI * 2); ctx.fill();

        // Delicate twinkling fairy bulbs along the strand
        for (let i = 0; i < count; i++) {
          const t = count > 1 ? i / (count - 1) : 0.5;
          const bx = lerp(sx0, sx1, t);
          const by = lerp(sy0, sy1, t) + Math.sin(t * Math.PI * 3) * 0.04;
          const tw = 0.65 + 0.35 * Math.sin(nowSec * 4.0 + i * 1.37 + sx0);
          const bg = ctx.createRadialGradient(bx, by, 0.01, bx, by, 0.22);
          bg.addColorStop(0, rgba(fCol, 0.90 * tw * f.curBright));
          bg.addColorStop(1, rgba(fCol, 0));
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(bx, by, 0.22, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = rgba([255, 248, 224], 0.96 * tw * f.curBright);
          ctx.beginPath(); ctx.arc(bx, by, 0.036, 0, Math.PI * 2); ctx.fill();
        }
        continue;
      }

      const gain = f.curBright * densityScale * dayAtten;
      const fCol = [f.curR * 0.96, f.curG * 0.96, f.curB * 0.96];
      const pureCol = [f.curR, f.curG, f.curB];
      for (const [lx, ly, rad] of f.pts) {
        const effRad = rad * 0.68;
        const g = ctx.createRadialGradient(lx, ly, 0.03, lx, ly, effRad);
        g.addColorStop(0.00, rgba(fCol, 0.94 * gain));
        g.addColorStop(0.28, rgba(fCol, 0.56 * gain));
        g.addColorStop(0.62, rgba(fCol, 0.16 * gain));
        g.addColorStop(1.00, rgba(fCol, 0.00));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(lx, ly, effRad, 0, Math.PI * 2); ctx.fill();
      }
      // Small borderless colored circle right at each active light source
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = rgba(pureCol, 0.96 * Math.min(1, f.curBright * 1.4));
      for (const [lx, ly] of f.pts) {
        ctx.beginPath();
        ctx.arc(lx, ly, 0.085, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Small borderless colored source circles for active exterior lights (crisp & unblurred)
  for (const r of state.rooms) {
    if (r.interior || r.curBright <= 0.004) continue;
    for (const f of r.fixtures) {
      if (f.curBright <= 0.004) continue;
      ctx.fillStyle = rgba([f.curR, f.curG, f.curB], 0.96 * Math.min(1, f.curBright * 1.4));
      for (const [lx, ly] of f.pts) {
        ctx.beginPath();
        ctx.arc(lx, ly, 0.095, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Open-Doorway GI Light Spill (screen + attenuated when destination is already lit)
  for (const p of PORTALS) {
    const src = state.rooms.find(r => r.id === p.from);
    const dst = state.rooms.find(r => r.id === p.to);
    if (!src || !dst || src.curBright <= 0.05) continue;
    const [dx0, dy0, dx1, dy1] = dst.rect;
    const col = [src.curR * 0.96, src.curG * 0.96, src.curB * 0.96];
    const pmx = 0.5 * (p.x0 + p.x1), pmy = 0.5 * (p.y0 + p.y1);
    const spillLen = 1.85;
    const spillGain = src.curBright * dayAtten * (1 - 0.52 * dst.curBright);
    if (spillGain <= 0.01) continue;

    ctx.save();
    ctx.beginPath(); ctx.rect(dx0, dy0, dx1 - dx0, dy1 - dy0); ctx.clip();
    ctx.globalCompositeOperation = "screen";
    const sg = ctx.createRadialGradient(pmx, pmy, 0.05, pmx + p.nx * 0.55, pmy + p.ny * 0.55, spillLen);
    sg.addColorStop(0, rgba(col, 0.38 * spillGain));
    sg.addColorStop(0.55, rgba(col, 0.13 * spillGain));
    sg.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1);
    ctx.lineTo(p.x1 + p.nx * spillLen + (p.ny ? 0.55 : 0), p.y1 + p.ny * spillLen + (p.nx ? 0.55 : 0));
    ctx.lineTo(p.x0 + p.nx * spillLen - (p.ny ? 0.55 : 0), p.y0 + p.ny * spillLen - (p.nx ? 0.55 : 0));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 3D Beveled Architectural Cut-Walls & Window Glazing
  const wallDark = mixRgb([10, 14, 24], [38, 32, 26], dayFac);
  const wallRim  = mixRgb([44, 58, 86], [96, 84, 70], dayFac);
  ctx.strokeStyle = rgba(wallDark, 1);
  ctx.lineWidth = 0.22; ctx.lineJoin = "miter";
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }
  ctx.strokeStyle = rgba(wallRim, 0.58);
  ctx.lineWidth = 0.04;
  for (const r of state.rooms) {
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }
  ctx.strokeStyle = rgba(floorBase, 0.92);
  ctx.lineWidth = 0.24;
  for (const p of PORTALS) {
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
  }
  ctx.strokeStyle = rgba(mixRgb([130, 175, 218], [235, 246, 255], dayFac), 0.92);
  ctx.lineWidth = 0.11;
  for (const w of WINDOWS) {
    ctx.beginPath(); ctx.moveTo(w.x0, w.y0); ctx.lineTo(w.x1, w.y1); ctx.stroke();
  }

  // Christmas Tree (left of Living Room fireplace) + Front-of-House Multicolor String Lights
  if (state.christmasGlow > 0.005) {
    const cg = state.christmasGlow;
    const xmasCols = [
      [255, 62, 78],   // Ruby Red
      [48, 226, 118],  // Emerald Green
      [255, 196, 52],  // Warm Gold
      [64, 168, 255],  // Sapphire Blue
      [226, 98, 255],  // Berry Magenta
    ];

    // 1. Living Room Christmas Tree to the left of the fireplace (-0.78, -0.58)
    const tx = -0.78, ty = -0.58;
    const lr = state.rooms.find(r => r.id === "Living_Room");
    ctx.save();
    if (lr) {
      const [lx0, ly0, lx1, ly1] = lr.rect;
      ctx.beginPath(); ctx.rect(lx0, ly0, lx1 - lx0, ly1 - ly0); ctx.clip();

      // Gentle warm holiday bounce from the Christmas tree
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = rgba([255, 194, 118], 0.11 * cg * dayAtten);
      ctx.fillRect(lx0, ly0, lx1 - lx0, ly1 - ly0);

      // Cozy warm glow radiating from the Christmas tree
      const treeGlow = ctx.createRadialGradient(tx, ty, 0.08, tx, ty, 2.75);
      treeGlow.addColorStop(0.00, rgba([255, 200, 112], 0.62 * cg * dayAtten));
      treeGlow.addColorStop(0.42, rgba([255, 156, 92], 0.28 * cg * dayAtten));
      treeGlow.addColorStop(1.00, rgba([255, 130, 72], 0));
      ctx.fillStyle = treeGlow;
      ctx.beginPath(); ctx.arc(tx, ty, 2.75, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Tree drop shadow
    ctx.fillStyle = `rgba(0, 0, 0, ${0.34 * cg})`;
    ctx.beginPath(); ctx.arc(tx + 0.07, ty - 0.07, 0.60, 0, Math.PI * 2); ctx.fill();

    // Layered scalloped evergreen boughs (top-down silhouette)
    const drawBoughLayer = (rad, lobes, rot, fillRgb) => {
      ctx.fillStyle = rgba(fillRgb, cg);
      ctx.beginPath();
      const steps = lobes * 2;
      for (let i = 0; i <= steps; i++) {
        const a = rot + (i / steps) * Math.PI * 2;
        const r = (i % 2 === 0) ? rad : rad * 0.76;
        const px = tx + Math.cos(a) * r, py = ty + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };
    drawBoughLayer(0.56, 11, 0.15, [18, 66, 40]);
    drawBoughLayer(0.42, 9,  0.48, [26, 90, 52]);
    drawBoughLayer(0.27, 7,  0.82, [38, 116, 66]);

    // Twinkling multicolor lights on the Christmas tree
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < 14; i++) {
      const ring = i < 8 ? 0.41 : 0.24;
      const ang = (i < 8 ? (i / 8) : ((i - 8) / 6)) * Math.PI * 2 + (i < 8 ? 0.2 : 0.6);
      const bx = tx + Math.cos(ang) * ring;
      const by = ty + Math.sin(ang) * ring;
      const col = xmasCols[i % xmasCols.length];
      const tw = 0.68 + 0.32 * Math.sin(nowSec * 3.4 + i * 1.37);
      const bg = ctx.createRadialGradient(bx, by, 0.01, bx, by, 0.24);
      bg.addColorStop(0, rgba(col, 0.85 * tw * cg));
      bg.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by, 0.24, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = rgba([255, 248, 232], 0.92 * tw * cg);
      ctx.beginPath(); ctx.arc(bx, by, 0.042, 0, Math.PI * 2); ctx.fill();
    }
    // Glowing golden star topper
    const starGlow = ctx.createRadialGradient(tx, ty, 0.01, tx, ty, 0.28);
    starGlow.addColorStop(0, rgba([255, 236, 140], 0.95 * cg));
    starGlow.addColorStop(1, rgba([255, 200, 80], 0));
    ctx.fillStyle = starGlow;
    ctx.beginPath(); ctx.arc(tx, ty, 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = rgba([255, 248, 205], 0.98 * cg);
    ctx.beginPath(); ctx.arc(tx, ty, 0.068, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();

    // 2. Front-of-House & Front Fence Multicolor String Lights
    const frontSegments = [
      [-13.05, 7.75, -13.05,-1.25], // Front yard picket fence
      [-11.98, 7.45, -11.98, 3.05], // Primary Bedroom west facade
      [-11.98, 3.05,  -8.16, 3.05], // Primary Bedroom front step
      [ -8.16, 3.05,  -8.16, 1.08], // Foyer west facade
      [ -8.32, 1.08,  -8.32,-1.32], // Front porch overhang
      [ -6.22,-1.18,  -6.22,-7.05], // Garage front facade
    ];
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    let bulbIdx = 0;
    for (const [sx0, sy0, sx1, sy1] of frontSegments) {
      const len = Math.hypot(sx1 - sx0, sy1 - sy0);
      const count = Math.max(2, Math.round(len / 0.44));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const bx = lerp(sx0, sx1, t);
        const by = lerp(sy0, sy1, t);
        const col = xmasCols[bulbIdx % xmasCols.length];
        const tw = 0.72 + 0.28 * Math.sin(nowSec * 2.9 + bulbIdx * 0.92);
        const haloR = 0.56;
        const g = ctx.createRadialGradient(bx, by, 0.02, bx, by, haloR);
        g.addColorStop(0.00, rgba(col, 0.78 * tw * cg * (1 - 0.35 * dayFac)));
        g.addColorStop(0.45, rgba(col, 0.26 * tw * cg * (1 - 0.35 * dayFac)));
        g.addColorStop(1.00, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, haloR, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = rgba(col, 0.96 * cg);
        ctx.beginPath(); ctx.arc(bx, by, 0.062, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba([255, 250, 240], 0.85 * tw * cg);
        ctx.beginPath(); ctx.arc(bx, by, 0.026, 0, Math.PI * 2); ctx.fill();
        bulbIdx++;
      }
    }
    ctx.restore();
  }

  // Subtle pulsing audio rings for active Apple HomePod / Alexa Echo Show devices
  for (let si = 0; si < state.speakers.length; si++) {
    const sp = state.speakers[si];
    if (!sp.playing) continue;
    const [sx, sy] = sp.pt;
    const wave = (nowSec * 0.85 + si * 0.33) % 1;
    const ringCol = sp.platform === "Siri" ? [196, 152, 255] : [86, 214, 255];
    ctx.save();
    ctx.strokeStyle = rgba(ringCol, (1 - wave) * 0.65);
    ctx.lineWidth = 0.045;
    ctx.beginPath();
    ctx.arc(sx, sy, 0.12 + wave * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = rgba(ringCol, 0.92);
    ctx.beginPath();
    ctx.arc(sx, sy, 0.095, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Single-tap brief flash rings (non-focused rooms)
  for (const r of state.rooms) {
    if (r.tapFlash <= 0.01) continue;
    const [x0, y0, x1, y1] = r.rect;
    const col = r.on ? [r.curR, r.curG, r.curB] : [220, 226, 240];
    ctx.save();
    ctx.strokeStyle = rgba(col, 0.70 * r.tapFlash);
    ctx.lineWidth = 0.09;
    drawRoundedRect(ctx, x0 + 0.08, y0 + 0.08, x1 - x0 - 0.16, y1 - y0 - 0.16, 0.16);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();

  // =========================================================================
  // PASS 3: DARKENED FROSTED GLASS FOCUS MASK OUTSIDE THE FOCUSED ROOM
  // Uses 2-pass downsample blur so it works identically on iOS Safari & Desktop!
  // =========================================================================
  const focusRoom = state.rooms.find(r => r.id === (state.selectedId || cam.lastFocusId));
  if (cam.focusBlur > 0.01 && focusRoom) {
    const fb = cam.focusBlur;
    // Pass A: downsample to 1/4, Pass B: downsample to ~1/12 for smooth Safari-proof Gaussian blur
    const w1 = Math.max(24, Math.round(view.vw * 0.25));
    const h1 = Math.max(24, Math.round(view.vh * 0.25));
    const blurScale = lerp(0.25, 0.075, fb);
    const w2 = Math.max(16, Math.round(view.vw * blurScale));
    const h2 = Math.max(16, Math.round(view.vh * blurScale));
    if (frostCanvas.width !== w1 || frostCanvas.height !== h1) {
      frostCanvas.width = w1; frostCanvas.height = h1;
    }
    if (frostCanvas2.width !== w2 || frostCanvas2.height !== h2) {
      frostCanvas2.width = w2; frostCanvas2.height = h2;
    }
    frostCtx.imageSmoothingEnabled = true;
    frostCtx.imageSmoothingQuality = "high";
    frostCtx.clearRect(0, 0, w1, h1);
    frostCtx.drawImage(canvas, 0, 0, w1, h1);

    frostCtx2.imageSmoothingEnabled = true;
    frostCtx2.imageSmoothingQuality = "high";
    frostCtx2.clearRect(0, 0, w2, h2);
    frostCtx2.drawImage(frostCanvas, 0, 0, w2, h2);

    const [fx0, fy0, fx1, fy1] = focusRoom.rect;
    const c0 = worldToScreen(fx0, fy0);
    const c1 = worldToScreen(fx1, fy0);
    const c2 = worldToScreen(fx1, fy1);
    const c3 = worldToScreen(fx0, fy1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, view.vw, view.vh);
    ctx.moveTo(c0.x, c0.y);
    ctx.lineTo(c1.x, c1.y);
    ctx.lineTo(c2.x, c2.y);
    ctx.lineTo(c3.x, c3.y);
    ctx.closePath();
    ctx.clip("evenodd");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha = fb;
    ctx.drawImage(frostCanvas2, 0, 0, view.vw, view.vh);
    ctx.globalAlpha = 1;

    // Deep darkened frosted-glass veil outside the focused room (both day & night!)
    ctx.fillStyle = dayFac > 0.35
      ? `rgba(10, 10, 14, ${0.72 * fb})`
      : `rgba(3, 5, 11, ${0.82 * fb})`;
    ctx.fillRect(0, 0, view.vw, view.vh);
    const fp2 = getFrostPattern();
    if (fp2) {
      ctx.globalAlpha = fb;
      ctx.fillStyle = fp2;
      ctx.fillRect(0, 0, view.vw, view.vh);
    }
    ctx.restore();

    // Crisp glass-bezel border & draggable Edit Mode pins on top of the focused room
    ctx.save();
    applyWorldTransform(ctx);
    const col = focusRoom.on ? [focusRoom.curR, focusRoom.curG, focusRoom.curB] : [225, 232, 246];
    ctx.strokeStyle = rgba(col, 0.82 * fb);
    ctx.lineWidth = 0.08;
    drawRoundedRect(ctx, fx0 + 0.05, fy0 + 0.05, fx1 - fx0 - 0.10, fy1 - fy0 - 0.10, 0.12);
    ctx.stroke();

    if (state.editMode && state.selectedId === focusRoom.id) {
      for (let fi = 0; fi < focusRoom.fixtures.length; fi++) {
        const f = focusRoom.fixtures[fi];
        for (let pi = 0; pi < f.pts.length; pi++) {
          const [lx, ly] = f.pts[pi];
          const isDragging = dragState.active && dragState.fixIdx === fi && dragState.ptIdx === pi;
          ctx.fillStyle = isDragging ? "rgba(255, 255, 255, 0.32)" : "rgba(14, 18, 28, 0.62)";
          ctx.beginPath(); ctx.arc(lx, ly, isDragging ? 0.30 : 0.22, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = isDragging ? "#ffffff" : "rgba(255,255,255,0.65)";
          ctx.lineWidth = 0.035;
          ctx.stroke();
          ctx.fillStyle = f.wallSwitchOnly
            ? (f.on ? f.hex : "#94a0b8")
            : (f.on ? (f.hex || rgba(col, 1)) : "#a0acc0");
          ctx.beginPath(); ctx.arc(lx, ly, 0.10, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // Gentle vignette
  const vig = ctx.createRadialGradient(view.cx, view.cy, Math.min(view.vw, view.vh) * 0.36, view.cx, view.cy, Math.max(view.vw, view.vh) * 0.84);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, `rgba(0,0,0,${0.14 + 0.08 * dayFac})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, view.vw, view.vh);
}

// --------------------------------------------------------------------------
// 60 FPS Animation Loop (Smooth Camera Zoom + Sun + Lights!)
// --------------------------------------------------------------------------
let lastFrameMs = performance.now();

function animate(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  // Smooth camera zoom, pan & frosted-glass focus easing!
  const ck = Math.min(1, dt * 7.5);
  cam.curX = lerp(cam.curX, cam.tgtX, ck);
  cam.curY = lerp(cam.curY, cam.tgtY, ck);
  cam.curZoom = lerp(cam.curZoom, cam.tgtZoom, ck);
  cam.curShiftY = lerp(cam.curShiftY, cam.tgtShiftY, ck);
  const tgtFocus = (state.openSheet === "room" && state.selectedId) ? 1 : 0;
  if (state.selectedId) cam.lastFocusId = state.selectedId;
  cam.focusBlur = lerp(cam.focusBlur, tgtFocus, Math.min(1, dt * 8.5));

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
  state.christmasGlow = lerp(state.christmasGlow, state.christmasOn ? 1 : 0, k);
  for (const r of state.rooms) {
    let activeFrac = 0;
    let sumR = 0, sumG = 0, sumB = 0, wSum = 0;
    for (const f of r.fixtures) {
      const fTgt = f.on ? (typeof f.brightness === "number" ? f.brightness : r.brightness) : 0;
      f.curBright = lerp(f.curBright, fTgt, k);
      const fRgb = hexToRgb(f.hex || r.hex);
      f.curR = lerp(f.curR, fRgb.r, k);
      f.curG = lerp(f.curG, fRgb.g, k);
      f.curB = lerp(f.curB, fRgb.b, k);
      activeFrac += f.curBright;
      if (f.curBright > 0.004 && f.kind !== "tv") {
        sumR += f.curR * f.curBright;
        sumG += f.curG * f.curBright;
        sumB += f.curB * f.curBright;
        wSum += f.curBright;
      }
    }
    r.curBright = r.fixtures.length ? activeFrac / r.fixtures.length : 0;
    if (wSum > 0.004) {
      r.curR = sumR / wSum;
      r.curG = sumG / wSum;
      r.curB = sumB / wSum;
    } else {
      const tgtRgb = hexToRgb(r.hex);
      r.curR = lerp(r.curR, tgtRgb.r, k);
      r.curG = lerp(r.curG, tgtRgb.g, k);
      r.curB = lerp(r.curB, tgtRgb.b, k);
    }
    const tgtHi = (state.openSheet === "room" && state.selectedId === r.id) ? 1 : 0;
    r.highlight = lerp(r.highlight, tgtHi, k);
    r.tapFlash = Math.max(0, r.tapFlash - dt * 3.2);
  }

  drawScene();
  requestAnimationFrame(animate);
}

// --------------------------------------------------------------------------
// Single-Tap Toggle, Double-Tap Smooth Zoom, and Edit-Mode Light Placement!
// --------------------------------------------------------------------------
let lastTapTime = 0;
let lastTapRoomId = null;
let singleTapTimer = null;

function setRoomAllFixtures(room, on) {
  const controllable = room.fixtures.filter(f => !f.wallSwitchOnly);
  if (on && room.brightness < 0.15) room.brightness = 0.85;
  controllable.forEach(f => { f.on = on; });
  room.on = room.fixtures.some(f => f.on);
}

function addFixtureToRoom(room, wx, wy) {
  const [x0, y0, x1, y1] = room.rect;
  const cx = clamp(wx, x0 + 0.18, x1 - 0.18);
  const cy = clamp(wy, y0 + 0.18, y1 - 0.18);
  const n = room.fixtures.length + 1;
  const fHex = (room.hex || "#ffd8a8").toUpperCase();
  const fRgb = hexToRgb(fHex);
  const newFix = {
    id: `custom_${Date.now().toString(36)}`,
    name: `Light ${n}`,
    kind: "light",
    wallSwitchOnly: false,
    pts: [[Number(cx.toFixed(2)), Number(cy.toFixed(2)), 2.8]],
    hex: fHex,
    brightness: 0.85,
    on: true,
    curBright: 0,
    curR: fRgb.r, curG: fRgb.g, curB: fRgb.b,
  };
  room.fixtures.push(newFix);
  room.on = true;
  state.placingLight = false;
  updateEditPrompt();
  syncUI();
}

// Drag-to-move existing lights in Edit Mode (supports touch & mouse!)
const dragState = { active: false, fixIdx: -1, ptIdx: -1, moved: false };
let suppressNextClick = false;

function updateEditPrompt() {
  if (!state.editMode) return;
  addLightBtn.classList.toggle("active", state.placingLight);
  editToast.textContent = state.placingLight
    ? "Tap anywhere in room to place new light"
    : "Drag any light to move · Tap room to place new light";
}

canvas.addEventListener("pointerdown", (e) => {
  if (!(state.openSheet === "room" && state.editMode && state.selectedId)) return;
  const sel = getSelectedRoom();
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  const [x0, y0, x1, y1] = sel.rect;
  if (wx < x0 || wx > x1 || wy < y0 || wy > y1) return;

  // If explicitly placing a new light, let click place it directly
  if (state.placingLight) return;

  // Check if user grabbed an existing light pin to drag & reposition
  let bestDist = 0.48;
  let bestFi = -1, bestPi = -1;
  for (let fi = 0; fi < sel.fixtures.length; fi++) {
    const f = sel.fixtures[fi];
    for (let pi = 0; pi < f.pts.length; pi++) {
      const [lx, ly] = f.pts[pi];
      const d = Math.hypot(wx - lx, wy - ly);
      if (d < bestDist) {
        bestDist = d; bestFi = fi; bestPi = pi;
      }
    }
  }
  if (bestFi !== -1) {
    dragState.active = true;
    dragState.fixIdx = bestFi;
    dragState.ptIdx = bestPi;
    dragState.moved = false;
    canvas.setPointerCapture(e.pointerId);
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (!dragState.active) return;
  const sel = getSelectedRoom();
  const f = sel.fixtures[dragState.fixIdx];
  if (!f || !f.pts[dragState.ptIdx]) return;
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  const [x0, y0, x1, y1] = sel.rect;
  const nx = Number(clamp(wx, x0 + 0.16, x1 - 0.16).toFixed(2));
  const ny = Number(clamp(wy, y0 + 0.16, y1 - 0.16).toFixed(2));
  f.pts[dragState.ptIdx][0] = nx;
  f.pts[dragState.ptIdx][1] = ny;
  dragState.moved = true;
});

canvas.addEventListener("pointerup", (e) => {
  if (!dragState.active) return;
  if (dragState.moved) suppressNextClick = true;
  dragState.active = false;
  dragState.fixIdx = -1;
  dragState.ptIdx = -1;
  try { canvas.releasePointerCapture(e.pointerId); } catch {}
});

canvas.addEventListener("click", (e) => {
  if (suppressNextClick) { suppressNextClick = false; return; }
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

  // If currently in Edit Mode inside a zoomed room: tapping inside that room drops a new light!
  if (state.openSheet === "room" && state.editMode && state.selectedId) {
    const sel = getSelectedRoom();
    const [x0, y0, x1, y1] = sel.rect;
    if (wx >= x0 && wx <= x1 && wy >= y0 && wy <= y1) {
      addFixtureToRoom(sel, wx, wy);
      return;
    } else {
      // Tapping outside the room closes edit mode & zooms out
      setOpenSheet(null);
      return;
    }
  }

  const hit =
    state.rooms.find(r => r.interior && wx >= r.rect[0] && wx <= r.rect[2] && wy >= r.rect[1] && wy <= r.rect[3]) ||
    state.rooms.find(r => !r.interior && wx >= r.rect[0] && wx <= r.rect[2] && wy >= r.rect[1] && wy <= r.rect[3]);

  if (!hit) {
    if (state.openSheet) setOpenSheet(null);
    return;
  }

  const now = performance.now();
  if (lastTapRoomId === hit.id && (now - lastTapTime) < 280) {
    // DOUBLE TAP -> Smoothly zoom into room & open individual lights sheet!
    clearTimeout(singleTapTimer);
    lastTapTime = 0;
    lastTapRoomId = null;
    state.selectedId = hit.id;
    state.editMode = false;
    syncUI();
    setOpenSheet("room");
    zoomToRoom(hit);
  } else {
    lastTapTime = now;
    lastTapRoomId = hit.id;
    clearTimeout(singleTapTimer);
    singleTapTimer = setTimeout(() => {
      // SINGLE TAP -> Instant smooth ON/OFF toggle!
      const turnOn = !hit.fixtures.some(f => f.on);
      setRoomAllFixtures(hit, turnOn);
      hit.tapFlash = 1.0;
      syncUI();
    }, 250);
  }
});

// --------------------------------------------------------------------------
// Save Latest Config (localStorage + JSON Export + Auto-Load lights-config.json)
// --------------------------------------------------------------------------
function buildConfigPayload() {
  const payload = {};
  for (const r of state.rooms) {
    payload[r.id] = {
      brightness: Number(r.brightness.toFixed(2)),
      hex: r.hex,
      fixtures: r.fixtures.map(f => ({
        id: f.id, name: f.name, kind: f.kind || "light", strand: f.strand || null, wallSwitchOnly: !!f.wallSwitchOnly,
        pts: f.pts, on: f.on, hex: f.hex || r.hex, brightness: typeof f.brightness === "number" ? f.brightness : r.brightness,
      })),
    };
  }
  return payload;
}

function saveLatestConfig() {
  const payload = buildConfigPayload();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}
  saveLatestBtn.textContent = "✓ Saved!";
  setTimeout(() => { saveLatestBtn.textContent = "💾 Save Latest"; }, 1400);
}

function exportConfigJson() {
  const payload = buildConfigPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lights-config.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

// Also check for an optional lights-config.json in the repo root (if no localStorage override)
async function tryLoadRepoConfig() {
  if (localStorage.getItem(STORAGE_KEY)) return;
  try {
    const res = await fetch("lights-config.json");
    if (!res.ok) return;
    const saved = await res.json();
    for (const r of state.rooms) {
      const ov = saved[r.id];
      if (!ov) continue;
      if (ov.hex) r.hex = ov.hex;
      if (typeof ov.brightness === "number") r.brightness = ov.brightness;
      if (Array.isArray(ov.fixtures)) {
        r.fixtures = ov.fixtures.map(f => ({ ...f, curBright: f.on ? r.brightness : 0 }));
      }
    }
    syncUI();
  } catch {}
}

// --------------------------------------------------------------------------
// Popover Sheets & Edit Mode UI
// --------------------------------------------------------------------------
function setEditMode(enabled) {
  state.editMode = enabled;
  state.placingLight = false;
  editModeBtn.classList.toggle("active", enabled);
  editModeBtn.textContent = enabled ? "✓" : "✎";
  editToolbar.classList.toggle("open", enabled);
  editToast.classList.toggle("show", enabled && state.openSheet === "room");
  popoverScrim.classList.toggle("passthrough", enabled && state.openSheet === "room");
  canvas.classList.toggle("editing", enabled && state.openSheet === "room");
  updateEditPrompt();
  if (state.selectedId) renderFixtureList(getSelectedRoom());
}

function setOpenSheet(which) {
  state.openSheet = which;
  if (which !== "room") {
    state.selectedId = null;
    state.selectedFixtureId = null;
    setEditMode(false);
    zoomToRoom(null);
  }
  roomSheet.classList.toggle("open", which === "room");
  timeSheet.classList.toggle("open", which === "time");
  weatherSheet.classList.toggle("open", which === "weather");
  scenesSheet.classList.toggle("open", which === "scenes");
  climateSheet.classList.toggle("open", which === "climate");
  sprinklerSheet.classList.toggle("open", which === "sprinklers");
  audioSheet.classList.toggle("open", which === "audio");
  if (homeSettingsSheet) homeSettingsSheet.classList.toggle("open", which === "settings");
  if (sensorsSheet) sensorsSheet.classList.toggle("open", which === "sensors");
  popoverScrim.classList.toggle("open", which !== null);
  popoverScrim.classList.toggle("room-focus", which === "room");

  weatherTileBtn.classList.toggle("active", which === "weather");
  scenesTileBtn.classList.toggle("active", which === "scenes");
  if (homeSettingsBtn) homeSettingsBtn.classList.toggle("active", which === "settings");
  if (climateTileBtn) climateTileBtn.classList.toggle("active", which === "climate");
  if (sprinklerTileBtn) sprinklerTileBtn.classList.toggle("active", which === "sprinklers");
  if (audioTileBtn) audioTileBtn.classList.toggle("active", which === "audio");
}

popoverScrim.addEventListener("click", () => setOpenSheet(null));
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => setOpenSheet(null)));

timeTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "time" ? null : "time"));
weatherTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "weather" ? null : "weather"));
scenesTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "scenes" ? null : "scenes"));
if (homeSettingsBtn) homeSettingsBtn.addEventListener("click", () => {
  syncHomeSettingsUI();
  setOpenSheet(state.openSheet === "settings" ? null : "settings");
});
if (climateTileBtn) climateTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "climate" ? null : "climate"));
if (sprinklerTileBtn) sprinklerTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "sprinklers" ? null : "sprinklers"));
if (audioTileBtn) audioTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "audio" ? null : "audio"));

if (saveRoomBtn) {
  saveRoomBtn.addEventListener("click", () => {
    saveLatestConfig();
    saveRoomBtn.textContent = "✓";
    setTimeout(() => { saveRoomBtn.textContent = "💾"; }, 1200);
  });
}
if (closeColorPanelBtn) {
  closeColorPanelBtn.addEventListener("click", () => {
    state.selectedFixtureId = null;
    syncUI();
  });
}

editModeBtn.addEventListener("click", () => setEditMode(!state.editMode));
addLightBtn.addEventListener("click", () => {
  state.placingLight = !state.placingLight;
  updateEditPrompt();
});
saveLatestBtn.addEventListener("click", saveLatestConfig);
exportJsonBtn.addEventListener("click", exportConfigJson);

quickOffBtn.addEventListener("click", () => {
  const anyOn = state.rooms.some(r => r.fixtures.some(f => f.on));
  state.rooms.forEach(r => setRoomAllFixtures(r, !anyOn));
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
}

function syncTimeDisplays() {
  const { elDeg, azDeg } = computeSun(state.displayHour);
  const tStr = formatHour(state.displayHour);
  timeSlider.value = state.displayHour;
  heroClock.textContent = tStr;
  timeClock.textContent = tStr;
  heroDate.textContent = getStudioCityDateLabel();
  const phase = elDeg < -4 ? "Night" : (elDeg < 4 ? "Twilight" : (elDeg < 16 ? "Golden Hour" : "Daylight"));
  timePhase.textContent = `${phase} · El ${Math.round(elDeg)}° Az ${Math.round(azDeg)}°`;
  updateThemeFromSun();
}

function getSelectedFixture() {
  const sel = getSelectedRoom();
  if (!sel || !state.selectedFixtureId) return null;
  return sel.fixtures.find(f => f.id === state.selectedFixtureId && !f.wallSwitchOnly) || null;
}

function renderFixtureList(room) {
  fixtureList.innerHTML = "";
  for (let i = 0; i < room.fixtures.length; i++) {
    const f = room.fixtures[i];
    const row = document.createElement("div");
    const isSel = state.selectedFixtureId === f.id && !f.wallSwitchOnly;
    row.className = "fixture-row" + (!f.wallSwitchOnly ? " clickable" : "") + (isSel ? " selected" : "");
    const dotCol = f.wallSwitchOnly
      ? (f.on ? (f.hex || "#ffd8a8") : "#7e8aa0")
      : (f.on ? (f.hex || room.hex) : "var(--switch-off)");
    const fxHex = f.hex || room.hex;
    row.style.setProperty("--fx-color", fxHex);

    if (state.editMode) {
      row.innerHTML = `
        <span class="fixture-color-dot" style="background:${dotCol};${f.on ? `box-shadow:0 0 8px ${dotCol};` : ""}"></span>
        <input class="fixture-input" type="text" value="${f.name.replace(/"/g, "&quot;")}" aria-label="Light name" />
        ${f.wallSwitchOnly
          ? `<span class="wall-switch-badge ${f.on ? "sensed-on" : ""}">☀ Lux · ${f.on ? "On" : "Off"}</span>`
          : `<label class="switch" style="--fx-color:${fxHex}"><input type="checkbox" ${f.on ? "checked" : ""} /><span class="switch-slider"></span></label>`
        }
        <button class="del-btn" title="Remove light" aria-label="Remove light">✕</button>
      `;
      const inp = row.querySelector(".fixture-input");
      inp.addEventListener("input", () => { f.name = inp.value; });
      const cb = row.querySelector("input[type='checkbox']");
      if (cb) {
        cb.addEventListener("change", () => {
          f.on = cb.checked;
          room.on = room.fixtures.some(fx => fx.on);
          syncUI();
        });
      }
      const del = row.querySelector(".del-btn");
      del.addEventListener("click", (e) => {
        e.stopPropagation();
        if (state.selectedFixtureId === f.id) state.selectedFixtureId = null;
        room.fixtures.splice(i, 1);
        room.on = room.fixtures.some(fx => fx.on);
        syncUI();
      });
    } else if (f.wallSwitchOnly) {
      row.classList.add("clickable");
      row.innerHTML = `
        <div class="fixture-left">
          <span class="fixture-color-dot" style="background:${dotCol};${f.on ? `box-shadow:0 0 8px ${dotCol};` : ""}"></span>
          <span class="fixture-name">${f.name}</span>
        </div>
        <span class="wall-switch-badge ${f.on ? "sensed-on" : ""}" title="Driven by room light sensor">☀ Lux · ${f.on ? "On" : "Off"}</span>
      `;
      row.addEventListener("click", () => {
        syncSensorsUI();
        setOpenSheet("sensors");
      });
    } else {
      row.innerHTML = `
        <div class="fixture-left">
          <span class="fixture-color-dot" style="background:${dotCol};${f.on ? `box-shadow:0 0 8px ${dotCol};` : ""}"></span>
          <span class="fixture-name">${f.name}</span>
        </div>
        <label class="switch" style="--fx-color:${fxHex}">
          <input type="checkbox" ${f.on ? "checked" : ""} />
          <span class="switch-slider"></span>
        </label>
      `;
      row.addEventListener("click", (e) => {
        if (e.target.closest(".switch") || e.target.closest("input") || e.target.closest("button")) return;
        state.selectedFixtureId = (state.selectedFixtureId === f.id) ? null : f.id;
        syncUI();
      });
      const cb = row.querySelector("input[type='checkbox']");
      cb.addEventListener("change", () => {
        f.on = cb.checked;
        if (f.on && f.brightness < 0.15) f.brightness = 0.85;
        room.on = room.fixtures.some(fx => fx.on);
        syncUI();
      });
    }
    fixtureList.appendChild(row);
  }
}

function syncUI() {
  syncTimeDisplays();
  const onCount = state.rooms.filter(r => r.fixtures.some(f => f.on && f.brightness > 0.01)).length;
  countTileText.textContent = `${onCount} on`;

  const sel = getSelectedRoom();
  sel.on = sel.fixtures.some(f => f.on);
  inspRoomName.textContent = sel.label;
  const activeFix = sel.fixtures.filter(f => f.on).length;
  inspStatusText.textContent = sel.on ? `${activeFix} on · Tap light for color` : "All off · Tap light for color";
  inspToggle.checked = sel.on;
  renderFixtureList(sel);

  const selFix = getSelectedFixture();
  const showColor = !!selFix && !state.editMode;
  if (fixtureColorPanel) fixtureColorPanel.classList.toggle("open", showColor);
  roomSheet.classList.toggle("color-open", showColor);
  if (state.openSheet === "room" && state.selectedId) {
    requestAnimationFrame(() => { if (state.selectedId) zoomToRoom(getSelectedRoom()); });
  }

  if (selFix) {
    if (selectedFixtureName) selectedFixtureName.textContent = selFix.name;
    const fPct = Math.round((typeof selFix.brightness === "number" ? selFix.brightness : 0.85) * 100);
    inspBrightness.value = fPct;
    inspBrightVal.textContent = `${fPct}%`;
    const fHex = (selFix.hex || sel.hex).toUpperCase();
    if (fixtureColorPanel) fixtureColorPanel.style.setProperty("--fx-color", fHex);
    const rgb = hexToRgb(fHex);
    const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    inspHue.value = hsv.h;
    inspSat.value = hsv.s;
    inspSatVal.textContent = `${hsv.s}%`;
    inspColorHex.textContent = fHex;
  }

  const orbHex = (selFix ? selFix.hex : (sel.fixtures.find(f => f.on)?.hex || sel.hex));
  inspSwatch.style.background = sel.on ? orbHex : "var(--switch-off)";
  inspSwatch.style.boxShadow = sel.on ? `0 0 12px ${orbHex}` : "none";
  if (inspToggle && inspToggle.parentElement) inspToggle.parentElement.style.setProperty("--fx-color", orbHex);

  roomsList.querySelectorAll(".room-row").forEach(row => {
    const r = state.rooms.find(rm => rm.id === row.dataset.id);
    if (!r) return;
    r.on = r.fixtures.some(f => f.on);
    const dot = row.querySelector(".row-dot");
    const pctEl = row.querySelector(".row-pct");
    const cb = row.querySelector("input[type='checkbox']");
    const firstOn = r.fixtures.find(f => f.on);
    const rHex = firstOn ? firstOn.hex : r.hex;
    const rPct = firstOn ? Math.round(firstOn.brightness * 100) : Math.round(r.brightness * 100);
    cb.checked = r.on;
    pctEl.textContent = r.on ? `${rPct}%` : "Off";
    dot.style.background = r.on ? rHex : "var(--switch-off)";
    dot.style.boxShadow = r.on ? `0 0 8px ${rHex}` : "none";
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
      zoomToRoom(r);
    });
    const cb = row.querySelector("input[type='checkbox']");
    cb.addEventListener("change", () => {
      setRoomAllFixtures(r, cb.checked);
      syncUI();
    });
    roomsList.appendChild(row);
  }
}

inspToggle.addEventListener("change", () => {
  setRoomAllFixtures(getSelectedRoom(), inspToggle.checked);
  syncUI();
});
inspBrightness.addEventListener("input", () => {
  const fx = getSelectedFixture();
  if (!fx) return;
  fx.brightness = Number(inspBrightness.value) / 100;
  fx.on = fx.brightness > 0.01;
  syncUI();
});
function updateColorFromHS() {
  const fx = getSelectedFixture();
  if (!fx) return;
  fx.hex = hsvToHex(Number(inspHue.value), Number(inspSat.value), 100);
  const rgb = hexToRgb(fx.hex);
  fx.curR = rgb.r; fx.curG = rgb.g; fx.curB = rgb.b;
  if (!fx.on) { fx.on = true; if (fx.brightness < 0.15) fx.brightness = 0.85; }
  syncUI();
}
inspHue.addEventListener("input", updateColorFromHS);
inspSat.addEventListener("input", updateColorFromHS);

document.getElementById("presetSwatches").addEventListener("click", (e) => {
  const btn = e.target.closest(".swatch-btn");
  if (!btn) return;
  const fx = getSelectedFixture();
  if (!fx) return;
  fx.hex = btn.dataset.color.toUpperCase();
  const rgb = hexToRgb(fx.hex);
  fx.curR = rgb.r; fx.curG = rgb.g; fx.curB = rgb.b;
  if (!fx.on) { fx.on = true; if (fx.brightness < 0.15) fx.brightness = 0.85; }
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
  state.rooms.forEach(r => setRoomAllFixtures(r, true));
  syncUI();
});
document.getElementById("allOffBtn").addEventListener("click", () => {
  state.rooms.forEach(r => setRoomAllFixtures(r, false));
  syncUI();
});

const SCENES = {
  cozy: {
    hour: 21.0,
    lights: {
      Living_Room: [true, 0.85, "#ffc680"], Dining_Room: [true, 0.80, "#ffc278"],
      Kitchen: [true, 0.70, "#ffe4c0"], Foyer: [true, 0.65, "#ffd094"],
      Front_Porch: [true, 0.90, "#ffba66"], Backyard_Patio: [true, 0.95, "#ffb45c"],
    },
  },
  daylight: {
    hour: 10.25,
    lights: { Kitchen: [true, 0.55, "#fff8ee"], Bathroom_1: [true, 0.50, "#f0f7ff"] },
  },
  movie: {
    hour: 22.0,
    lights: { Living_Room: [true, 0.30, "#ff8c42"], Hallway: [true, 0.25, "#ffae66"] },
  },
  party: {
    hour: 21.5,
    lights: {
      Living_Room: [true, 1.0, "#ff8c3a"], Dining_Room: [true, 0.95, "#ff5c8a"],
      Kitchen: [true, 0.95, "#eef7ff"], Breakfast_Nook: [true, 0.85, "#ffd27d"],
      Primary_Bedroom: [true, 0.95, "#786bff"], Bathroom_1: [true, 0.90, "#38f0d8"],
      Bedroom_2: [true, 0.85, "#5ca8ff"], Backyard_Patio: [true, 1.0, "#ff9944"],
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
      if (cfg) {
        r.brightness = cfg[1];
        r.hex = cfg[2].toUpperCase();
        r.fixtures.forEach(f => {
          if (f.wallSwitchOnly) return;
          f.on = cfg[0];
          f.brightness = cfg[1];
          f.hex = cfg[2].toUpperCase();
        });
        r.on = r.fixtures.some(f => f.on);
      } else {
        setRoomAllFixtures(r, false);
      }
    });
    syncUI();
    setOpenSheet(null);
  });
});

window.addEventListener("resize", updateViewport);
window.addEventListener("orientationchange", updateViewport);

if (christmasBtn) {
  christmasBtn.addEventListener("click", () => {
    state.christmasOn = !state.christmasOn;
    christmasBtn.classList.toggle("holiday-active", state.christmasOn);
    if (christmasLabel) christmasLabel.textContent = state.christmasOn ? "Xmas" : "Off";
  });
}

// --------------------------------------------------------------------------
// Home Automation: Thermostat (Inside vs Outside), Sprinklers, & Home Audio
// --------------------------------------------------------------------------
function syncClimateUI() {
  const c = state.climate;
  const outTemp = state.weather.temp !== null ? `${state.weather.temp}°` : "--°";
  if (climateTileLabel) climateTileLabel.textContent = `${c.insideTemp}° / ${outTemp}`;
  const inEl = document.getElementById("insideTempVal");
  const inHumEl = document.getElementById("insideHumVal");
  const outEl = document.getElementById("outsideTempVal");
  const outDescEl = document.getElementById("outsideDescVal");
  const tgtEl = document.getElementById("targetTempVal");
  const tgtSlider = document.getElementById("targetTempSlider");
  const statusEl = document.getElementById("hvacStatusText");
  if (inEl) inEl.textContent = `${c.insideTemp}°`;
  if (inHumEl) inHumEl.textContent = `${c.insideHum}% RH`;
  if (outEl) outEl.textContent = outTemp;
  if (outDescEl) outDescEl.textContent = state.weather.desc || "Studio City";
  if (tgtEl) tgtEl.textContent = `${c.targetTemp}°F`;
  if (tgtSlider) tgtSlider.value = c.targetTemp;

  let action = `Holding ${c.targetTemp}°F`;
  if (c.mode === "off") action = "System Off";
  else if (c.targetTemp < c.insideTemp && (c.mode === "cool" || c.mode === "auto")) action = `Cooling to ${c.targetTemp}°F`;
  else if (c.targetTemp > c.insideTemp && (c.mode === "heat" || c.mode === "auto")) action = `Heating to ${c.targetTemp}°F`;
  if (statusEl) statusEl.textContent = `${c.mode.toUpperCase()} · ${action} · Fan ${c.fan === "on" ? "On" : "Auto"}`;
  if (climateTileBtn) climateTileBtn.classList.toggle("auto-active", c.mode !== "off" && c.targetTemp !== c.insideTemp);
}

const tempDownBtn = document.getElementById("tempDownBtn");
const tempUpBtn = document.getElementById("tempUpBtn");
const targetTempSlider = document.getElementById("targetTempSlider");
if (tempDownBtn) tempDownBtn.addEventListener("click", () => {
  state.climate.targetTemp = clamp(state.climate.targetTemp - 1, 60, 82);
  syncClimateUI();
});
if (tempUpBtn) tempUpBtn.addEventListener("click", () => {
  state.climate.targetTemp = clamp(state.climate.targetTemp + 1, 60, 82);
  syncClimateUI();
});
if (targetTempSlider) targetTempSlider.addEventListener("input", () => {
  state.climate.targetTemp = Number(targetTempSlider.value);
  syncClimateUI();
});
document.querySelectorAll(".seg-btn[data-hvac-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn[data-hvac-mode]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.climate.mode = btn.dataset.hvacMode;
    syncClimateUI();
  });
});
document.querySelectorAll(".seg-btn[data-fan-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn[data-fan-mode]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.climate.fan = btn.dataset.fanMode;
    syncClimateUI();
  });
});

function fmtTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")} left`;
}

function syncSprinklersUI() {
  const list = document.getElementById("sprinklerZoneList");
  const statusEl = document.getElementById("sprinklerStatusText");
  const rainBanner = document.getElementById("rainSkipBanner");
  if (rainBanner) rainBanner.style.display = state.weather.isRaining ? "block" : "none";

  const active = state.sprinklers.filter(z => z.on);
  if (sprinklerTileLabel) {
    sprinklerTileLabel.textContent = active.length ? `${active.length} Running` : "Sprinklers";
  }
  if (sprinklerTileBtn) sprinklerTileBtn.classList.toggle("auto-active", active.length > 0);
  if (statusEl) {
    statusEl.textContent = active.length
      ? `Watering ${active.map(z => z.name).join(", ")}`
      : (state.weather.isRaining ? "Paused · Rain Skip active" : "All zones off · Next run 5:30 AM");
  }
  if (!list) return;
  list.innerHTML = "";
  for (const z of state.sprinklers) {
    const row = document.createElement("div");
    row.className = "zone-row";
    row.innerHTML = `
      <div class="zone-info">
        <span class="zone-name">${z.name}</span>
        <span class="zone-sub">${z.on ? fmtTimer(z.remainingSec) : `${z.defaultMin} min schedule`}</span>
      </div>
      <label class="switch">
        <input type="checkbox" ${z.on ? "checked" : ""} />
        <span class="switch-slider"></span>
      </label>
    `;
    const cb = row.querySelector("input");
    cb.addEventListener("change", () => {
      z.on = cb.checked;
      z.remainingSec = z.on ? z.defaultMin * 60 : 0;
      syncSprinklersUI();
    });
    list.appendChild(row);
  }
}

const runAllZonesBtn = document.getElementById("runAllZonesBtn");
const stopAllZonesBtn = document.getElementById("stopAllZonesBtn");
if (runAllZonesBtn) runAllZonesBtn.addEventListener("click", () => {
  state.sprinklers.forEach(z => { z.on = true; z.remainingSec = z.defaultMin * 60; });
  syncSprinklersUI();
});
if (stopAllZonesBtn) stopAllZonesBtn.addEventListener("click", () => {
  state.sprinklers.forEach(z => { z.on = false; z.remainingSec = 0; });
  syncSprinklersUI();
});

setInterval(() => {
  let changed = false;
  for (const z of state.sprinklers) {
    if (z.on && z.remainingSec > 0) {
      z.remainingSec--;
      if (z.remainingSec <= 0) z.on = false;
      changed = true;
    }
  }
  if (changed) syncSprinklersUI();
}, 1000);

function syncAudioUI() {
  const list = document.getElementById("speakerList");
  const statusEl = document.getElementById("audioStatusText");
  const playing = state.speakers.filter(s => s.playing);

  if (audioTileLabel) {
    audioTileLabel.textContent = playing.length
      ? (playing.length === 1 ? playing[0].platform : `${playing.length} Playing`)
      : "Audio";
  }
  if (audioTileBtn) audioTileBtn.classList.toggle("audio-active", playing.length > 0);
  if (statusEl) {
    statusEl.textContent = playing.length
      ? `Playing on ${playing.map(s => s.name.split(" · ")[0]).join(", ")}`
      : "Apple Home & Alexa Echo Show · Idle";
  }
  if (!list) return;
  list.innerHTML = "";
  for (const sp of state.speakers) {
    const card = document.createElement("div");
    card.className = "speaker-card";
    const track = sp.tracks[sp.trackIdx % sp.tracks.length];
    card.innerHTML = `
      <div class="speaker-top">
        <div class="speaker-meta">
          <div class="speaker-title-row">
            <span class="speaker-name">${sp.name}</span>
            <span class="speaker-badge ${sp.badgeClass}">${sp.platform}</span>
          </div>
          <span class="speaker-track">${sp.playing ? "▶ " + track : "Paused · " + track}</span>
        </div>
        <div class="speaker-controls">
          <button class="media-btn ${sp.playing ? "playing" : ""}" data-act="play" aria-label="Play or pause">${sp.playing ? "❚❚" : "▶"}</button>
          <button class="media-btn" data-act="next" aria-label="Next track">⏭</button>
        </div>
      </div>
      <div class="speaker-vol">
        <input type="range" min="0" max="100" step="1" value="${sp.volume}" aria-label="${sp.name} volume" />
        <span>${sp.volume}%</span>
      </div>
    `;
    card.querySelector('[data-act="play"]').addEventListener("click", () => {
      sp.playing = !sp.playing;
      syncAudioUI();
    });
    card.querySelector('[data-act="next"]').addEventListener("click", () => {
      sp.trackIdx = (sp.trackIdx + 1) % sp.tracks.length;
      sp.playing = true;
      syncAudioUI();
    });
    const volSlider = card.querySelector('input[type="range"]');
    const volText = card.querySelector('.speaker-vol span');
    volSlider.addEventListener("input", () => {
      sp.volume = Number(volSlider.value);
      volText.textContent = `${sp.volume}%`;
    });
    list.appendChild(card);
  }
}

const pauseAllAudioBtn = document.getElementById("pauseAllAudioBtn");
if (pauseAllAudioBtn) pauseAllAudioBtn.addEventListener("click", () => {
  state.speakers.forEach(s => { s.playing = false; });
  syncAudioUI();
});

// --------------------------------------------------------------------------
// Full Home Settings Menu & Custom Saved Home Presets
// --------------------------------------------------------------------------
function loadSavedPresets() {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function savePresetsList(list) {
  try { localStorage.setItem(PRESETS_KEY, JSON.stringify(list)); } catch {}
}

function snapshotCurrentHome(name) {
  return {
    id: `preset_${Date.now().toString(36)}`,
    name: name.trim(),
    createdAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    christmasOn: state.christmasOn,
    climate: { ...state.climate },
    speakers: state.speakers.map(s => ({ id: s.id, playing: s.playing, volume: s.volume, trackIdx: s.trackIdx })),
    rooms: buildConfigPayload(),
  };
}

function applyHomePreset(preset) {
  if (typeof preset.christmasOn === "boolean") {
    state.christmasOn = preset.christmasOn;
    if (christmasBtn) christmasBtn.classList.toggle("holiday-active", state.christmasOn);
    if (christmasLabel) christmasLabel.textContent = state.christmasOn ? "Xmas" : "Off";
  }
  if (preset.climate) {
    Object.assign(state.climate, preset.climate);
    syncClimateUI();
  }
  if (Array.isArray(preset.speakers)) {
    for (const spSnap of preset.speakers) {
      const sp = state.speakers.find(s => s.id === spSnap.id);
      if (sp) { sp.playing = !!spSnap.playing; sp.volume = spSnap.volume; sp.trackIdx = spSnap.trackIdx || 0; }
    }
    syncAudioUI();
  }
  if (preset.rooms) {
    for (const r of state.rooms) {
      const ov = preset.rooms[r.id];
      if (!ov) continue;
      if (ov.hex) r.hex = ov.hex;
      if (typeof ov.brightness === "number") r.brightness = ov.brightness;
      if (Array.isArray(ov.fixtures)) {
        for (const fSnap of ov.fixtures) {
          const fx = r.fixtures.find(f => f.id === fSnap.id);
          if (fx && !fx.wallSwitchOnly) {
            fx.on = !!fSnap.on;
            if (fSnap.hex) fx.hex = fSnap.hex;
            if (typeof fSnap.brightness === "number") fx.brightness = fSnap.brightness;
          }
        }
      }
      r.on = r.fixtures.some(f => f.on);
    }
  }
  syncUI();
  setOpenSheet(null);
}

function syncHomeSettingsUI() {
  const bSub = document.getElementById("sysBhyveSub");
  const tSub = document.getElementById("sysThermoSub");
  const aSub = document.getElementById("sysAudioSub");
  const activeZ = state.sprinklers.filter(z => z.on).length;
  if (bSub) bSub.textContent = activeZ ? `${activeZ} zone${activeZ > 1 ? "s" : ""} running` : "All zones off · 5:30 AM next";
  const outT = state.weather.temp !== null ? `${state.weather.temp}°` : "--°";
  if (tSub) tSub.textContent = `${state.climate.insideTemp}° In · ${outT} Out · Target ${state.climate.targetTemp}°`;
  const playSp = state.speakers.filter(s => s.playing);
  if (aSub) aSub.textContent = playSp.length ? `Playing on ${playSp.map(s => s.name.split(" · ")[0]).join(", ")}` : "Apple Home & Echo Show · Idle";

  const presets = loadSavedPresets();
  const countEl = document.getElementById("presetCountLabel");
  const listEl = document.getElementById("homePresetsList");
  if (countEl) countEl.textContent = `${presets.length} saved`;
  if (!listEl) return;
  listEl.innerHTML = "";
  if (presets.length === 0) {
    listEl.innerHTML = `<p class="muted" style="padding:6px 2px;">No custom presets yet. Name &amp; save your current home setup above.</p>`;
    return;
  }
  for (let i = 0; i < presets.length; i++) {
    const p = presets[i];
    const row = document.createElement("div");
    row.className = "preset-item";
    row.innerHTML = `
      <div class="preset-item-info">
        <span class="preset-item-name">${p.name}</span>
        <span class="preset-item-meta">${p.climate ? p.climate.targetTemp + "°F" : ""} ${p.christmasOn ? "· 🎄" : ""} · Saved ${p.createdAt || ""}</span>
      </div>
      <button class="del-btn" title="Delete preset" aria-label="Delete preset">✕</button>
    `;
    row.addEventListener("click", (e) => {
      if (e.target.closest(".del-btn")) return;
      applyHomePreset(p);
    });
    row.querySelector(".del-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      const updated = loadSavedPresets().filter(item => item.id !== p.id);
      savePresetsList(updated);
      syncHomeSettingsUI();
    });
    listEl.appendChild(row);
  }
}

const openBhyveBtn = document.getElementById("openBhyveBtn");
const openThermoBtn = document.getElementById("openThermoBtn");
const openAudioBtn = document.getElementById("openAudioBtn");
const openSensorsBtn = document.getElementById("openSensorsBtn");
const newPresetName = document.getElementById("newPresetName");
const savePresetBtn = document.getElementById("savePresetBtn");
if (openBhyveBtn) openBhyveBtn.addEventListener("click", () => setOpenSheet("sprinklers"));
if (openThermoBtn) openThermoBtn.addEventListener("click", () => setOpenSheet("climate"));
if (openAudioBtn) openAudioBtn.addEventListener("click", () => setOpenSheet("audio"));
if (openSensorsBtn) openSensorsBtn.addEventListener("click", () => {
  syncSensorsUI();
  setOpenSheet("sensors");
});

// --------------------------------------------------------------------------
// Room Light Sensors (ONLY way wall-switch-only fixtures change state!)
// --------------------------------------------------------------------------
function applyLuxSensors() {
  for (const s of state.luxSensors) {
    const rm = state.rooms.find(r => r.id === s.roomId);
    if (!rm) continue;
    const fx = rm.fixtures.find(f => f.id === s.fixtureId && f.wallSwitchOnly);
    if (!fx) continue;
    const detected = s.lux >= s.threshold;
    fx.on = detected;
    rm.on = rm.fixtures.some(f => f.on);
  }
}

function syncSensorsUI() {
  applyLuxSensors();
  const list = document.getElementById("sensorList");
  const sub = document.getElementById("sysSensorsSub");
  const detectedCount = state.luxSensors.filter(s => s.lux >= s.threshold).length;
  if (sub) {
    sub.textContent = detectedCount
      ? `${detectedCount} wall-switch light sensed ON`
      : `${state.luxSensors.length} sensor configured · Setup pending`;
  }
  if (!list) return;
  list.innerHTML = "";
  for (const s of state.luxSensors) {
    const rm = state.rooms.find(r => r.id === s.roomId);
    const fx = rm && rm.fixtures.find(f => f.id === s.fixtureId);
    const isOn = s.lux >= s.threshold;
    const card = document.createElement("div");
    card.className = "sensor-card";
    card.innerHTML = `
      <div class="sensor-head">
        <div>
          <div class="sensor-title">${s.name}</div>
          <div class="sensor-meta">${fx ? fx.name : s.fixtureId} · ${s.entityId} (${s.paired ? "Paired" : "Setup pending"})</div>
        </div>
        <span class="wall-switch-badge ${isOn ? "sensed-on" : ""}">${isOn ? "Sensed ON" : "Sensed OFF"}</span>
      </div>
      <div class="sensor-sim-row">
        <input type="range" min="0" max="400" step="5" value="${s.lux}" aria-label="${s.name} lux reading" />
        <span>${s.lux} lx</span>
      </div>
      <div class="sensor-meta">Threshold: ≥ ${s.threshold} lx turns wall-switch light ON in interface</div>
    `;
    const sl = card.querySelector('input[type="range"]');
    sl.addEventListener("input", () => {
      s.lux = Number(sl.value);
      applyLuxSensors();
      syncSensorsUI();
      syncUI();
    });
    list.appendChild(card);
  }
}

// Public hook for Home Assistant / WebSocket lux sensor updates
window.osbohomeUpdateLuxSensor = function (roomId, luxValue) {
  const s = state.luxSensors.find(item => item.roomId === roomId);
  if (!s) return;
  s.paired = true;
  s.lux = Number(luxValue) || 0;
  applyLuxSensors();
  syncSensorsUI();
  syncUI();
};
if (savePresetBtn) {
  savePresetBtn.addEventListener("click", () => {
    const name = (newPresetName && newPresetName.value.trim()) || `Home Preset ${loadSavedPresets().length + 1}`;
    const list = loadSavedPresets();
    list.unshift(snapshotCurrentHome(name));
    savePresetsList(list);
    if (newPresetName) newPresetName.value = "";
    syncHomeSettingsUI();
  });
}

buildRoomsList();
updateViewport();
syncUI();
syncClimateUI();
syncSprinklersUI();
syncAudioUI();
syncSensorsUI();
syncHomeSettingsUI();
tryLoadRepoConfig();
fetchStudioCityWeather();
setInterval(fetchStudioCityWeather, 15 * 60 * 1000);
requestAnimationFrame(animate);
