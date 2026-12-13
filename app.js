/* ==========================================================================
   Osbohome — Pure Vector 60 FPS Smart Lighting Floorplan
   - Smooth 60 FPS camera zoom into any room on double-tap
   - Edit Mode inside a room: tap canvas to place lights, rename, delete, Save Latest
   - Borderless Clock & Date anchored directly over the Driveway
   - +20% Night Mode global lift for crisp, legible nighttime viewing
   ========================================================================== */

const LAT_DEG = 34.1426;
const LON_DEG = -118.3965;
const STORAGE_KEY = "osbohome_latest_config_v10";
const PREV_STORAGE_KEY = "osbohome_latest_config_v9";
const LAYOUT_STORAGE_KEY = "osbohome_layout_v1";
const PRESETS_KEY = "osbohome_saved_presets_v1";

const WORLD = { minX: -12.6, maxX: 10.7, minY: -7.5, maxY: 7.9 };
const WORLD_W = WORLD.maxX - WORLD.minX;
const WORLD_H = WORLD.maxY - WORLD.minY;
const MID_X = 0.5 * (WORLD.minX + WORLD.maxX);
const MID_Y = 0.5 * (WORLD.minY + WORLD.maxY);

// Driveway center in world meters (for borderless Clock & Date placement)
const DRIVEWAY_ANCHOR = { x: -9.85, y: -4.25 };

const DEFAULT_ROOM_DEFS = [
  {
    id: "Primary_Bedroom", label: "Our Bedroom", interior: true,
    rect: [-11.9, 3.05, -6.15, 7.50],
    fixtures: [
      { id: "globe",         name: "Globe",              haEntity: "light.our_bedroom_globe",              pts: [[-10.27, 6.92, 2.8]], on: false },
      { id: "globe_dad",     name: "Globe Dad",          haEntity: "light.our_bedroom_globe_dad",          pts: [[-7.54,  6.92, 2.8]], on: false },
      { id: "chest_lamp",    name: "Bedroom Chest Lamp", haEntity: "light.our_bedroom_bedroom_chest_lamp", pts: [[-8.08,  3.45, 2.8]], on: false },
      { id: "ceiling",       name: "Ceiling Fixture",    wallSwitchOnly: true,                             pts: [[-8.90,  5.30, 4.4]], on: false },
    ],
    brightness: 0.85, hex: "#ffd6a5",
  },
  {
    id: "Bathroom_1", label: "Bathroom 1", interior: true,
    rect: [-4.95, 4.72, -1.05, 7.50],
    fixtures: [
      { id: "vanity", name: "Vanity Globes", pts: [[-2.65, 6.5, 2.6]], on: false },
      { id: "main",   name: "Main Ceiling",  pts: [[-3.45, 5.9, 2.8]], on: false },
      { id: "shower", name: "Shower Light",  pts: [[-1.55, 5.38, 2.0]], on: false },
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
    id: "Bedroom_2", label: "Boys Room", interior: true,
    rect: [-1.05, 3.58, 3.50, 7.50],
    fixtures: [
      { id: "hue_color_eli",   name: "Hue Color Eli",             haEntity: "light.boys_room_hue_color_eli",          pts: [[-0.68, 5.22, 2.9]], on: false },
      { id: "nightstand_lamp", name: "Nightstand Lamp (1200lm)",  haEntity: "light.boys_room_garage_1200_lumen_spot", pts: [[ 1.16, 3.94, 3.0]], on: false },
      { id: "lightstrip_eli",  name: "Hue Lightstrip Eli",        haEntity: "light.boys_room_hue_lightstrip_eli",     pts: [[ 1.16, 4.22, 2.6]], on: false },
      { id: "kids_strings",    name: "Kids Colorful String Lights", kind: "colorful_strings", strand: [3.34, 7.15, 3.34, 3.85, 11, 2.55, 5.50], pts: [[2.55, 5.50, 3.2]], hex: "#ff9de2", brightness: 0.90, on: false },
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
      { id: "tripod",       name: "Living Room Front Chair", haEntity: "light.living_room_living_room_front_chair", pts: [[-5.4, -0.7, 2.9]], on: true },
      { id: "piano_light",  name: "Piano Lamp",              haEntity: "light.living_room_piano_lamp",              pts: [[0.52, 2.95, 2.8]], hex: "#ffe0b0", brightness: 0.88, on: true },
      { id: "tv",           name: "Living Room TV",          kind: "tv", readOnly: true,                              pts: [[-2.38, -0.98, 3.8]], on: false },
      { id: "mantle_fairy", name: "Mantle Fairy Plug",       kind: "fairy", strand: [-3.20, -0.94, -1.55, -0.94, 9, -2.38, -0.55], pts: [[-2.38, -0.94, 2.2]], hex: "#ffd484", brightness: 0.90, on: false },
      { id: "piano_fairy",  name: "Piano Fairy Plug",        kind: "fairy", strand: [-0.14,  3.02,  1.18,  3.02, 8,  0.52,  2.65], pts: [[ 0.52,  3.02, 2.1]], hex: "#ffd484", brightness: 0.90, on: false },
    ],
    brightness: 0.90, hex: "#ffd8a8",
  },
  {
    id: "Garage", label: "Garage", interior: true,
    rect: [-6.15, -7.05, -0.05, -1.18],
    fixtures: [
      { id: "overhead",    name: "Garage Ceiling", haEntity: "light.garage_garage_ceiling", pts: [[-3.10, -4.10, 4.6]], on: false },
      { id: "garage_tall", name: "Garage Tall",    haEntity: "light.garage_garage_tall",    pts: [[-0.55, -1.65, 3.0]], on: false },
      { id: "office",      name: "Office",         haEntity: "light.garage_office",         pts: [[-0.55, -6.55, 3.0]], on: false },
    ],
    brightness: 0.80, hex: "#f0f5ff",
  },
  {
    id: "Dining_Room", label: "Dining Room", interior: true,
    rect: [-0.05, -5.80, 3.50, -1.18],
    fixtures: [
      { id: "pendant",      name: "Drum Pendant",      haEntity: "light.dining_room_hue_color_downlight_1", pts: [[1.7, -3.5, 4.0]], on: true },
      { id: "dining_fairy", name: "Window Fairy Plug", kind: "fairy", strand: [0.68, -5.38, 2.62, -5.38, 10, 1.65, -4.90], pts: [[1.65, -5.38, 2.3]], hex: "#ffd484", brightness: 0.90, on: false },
    ],
    brightness: 0.85, hex: "#ffd49e",
  },
  {
    id: "Breakfast_Nook", label: "Breakfast Nook", interior: true,
    rect: [3.50, -7.05, 5.65, -3.80],
    fixtures: [
      { id: "nook_can", name: "Ali Office Light", haEntity: "light.kitchen_ali_office_light", pts: [[4.6, -5.5, 3.2]], on: false },
    ],
    brightness: 0.85, hex: "#ffe0b8",
  },
  {
    id: "Kitchen", label: "Kitchen", interior: true,
    rect: [5.65, -7.05, 10.15, -2.40],
    poly: [
      [5.65, -7.05], [10.15, -7.05], [10.15, -2.40],
      [7.25, -2.40], [7.25, -3.80], [5.65, -3.80],
    ],
    fixtures: [
      { id: "fridge_can",  name: "Kitchen Fridge Light", haEntity: "light.kitchen_kitchen_fridge_light", pts: [[7.75, -4.20, 3.0]], on: true },
      { id: "main",        name: "Main Ceiling Can",     pts: [[7.8, -5.3, 3.9]], on: true },
      { id: "laundry_can", name: "Laundry / Back Door",  wallSwitchOnly: true, pts: [[8.5, -3.4, 2.5]], on: false },
      { id: "sink",        name: "Over-Sink Can",        pts: [[9.5, -5.2, 2.4]], on: true },
    ],
    brightness: 0.95, hex: "#fff4e2",
  },
  {
    id: "Bedroom_3", label: "Playroom", interior: true,
    rect: [3.50, -3.80, 7.25, -0.36],
    fixtures: [
      { id: "bed3_can",      name: "Playroom Ceiling", haEntity: "light.playroom_hue_color_downlight_playroom", pts: [[5.35, -2.05, 3.8]], on: false },
      { id: "playroom_tall", name: "Playroom Tall",    haEntity: "light.playroom_playroom_tall",                pts: [[3.88, -3.42, 3.0]], on: false },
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
    id: "Front_Porch", label: "Front Yard", interior: false,
    rect: [-13.20, -1.40, -6.15, 7.50],
    fixtures: [
      { id: "lantern",           name: "Porch Carriage Lantern",                                                  pts: [[-7.15, -0.15, 3.0]], hex: "#ff4a1c", on: true },
      { id: "front_spot_1",      name: "Front Yard Spot 1",      haEntity: "light.front_yard_front_yard_spot_1",  pts: [[-9.45,  0.85, 3.2]], on: true },
      { id: "front_spot_2",      name: "Front Yard Spot 2",      haEntity: "light.front_yard_front_yard_spot_2",  pts: [[-11.20, 1.45, 3.2]], on: true },
      { id: "house_front_spot2", name: "House Front Spot 2",     haEntity: "light.front_yard_house_front_spot_2", pts: [[-12.35, 3.45, 3.2]], on: true },
      { id: "house_front_spot",  name: "House Front Spot",       haEntity: "light.front_yard_house_front_spot",   pts: [[-12.35, 5.85, 3.2]], on: true },
    ],
    brightness: 0.90, hex: "#ffc882",
  },
  {
    id: "Backyard_Patio", label: "Backyard Patio", interior: false,
    rect: [1.50, -0.36, 10.90, 8.20],
    fixtures: [
      {
        id: "strings",
        name: "String Lights",
        kind: "string_lights",
        onOffOnly: true,
        strands: [
          [3.60, -0.10,  4.68,  3.28, 9, -0.06, -0.08],
          [4.68,  3.28,  5.76,  0.02, 9,  0.06, -0.08],
          [5.76,  0.02,  6.84,  3.28, 9, -0.06, -0.08],
          [6.84,  3.28,  7.92,  0.02, 9,  0.06, -0.08],
          [7.92,  0.02,  9.00,  3.28, 9, -0.06, -0.08],
          [9.00,  3.28, 10.05, -0.10, 9,  0.06, -0.08],
        ],
        pts: [
          [4.68, 1.70, 3.8],
          [6.84, 1.65, 4.0],
          [8.95, 1.70, 3.8],
        ],
        hex: "#ffc678",
        brightness: 0.92,
        on: false,
      },
      { id: "fence_light",    name: "Fence Light",              haEntity: "light.back_yard_fence_light",                  pts: [[5.20, 7.55, 3.2]], hex: "#ffd08a", brightness: 0.90, on: true },
      { id: "lily_wall",      name: "Hue Lily Garden Wall",     haEntity: "light.back_yard_hue_lily_outdoor_garden_wall", pts: [[8.20, 7.55, 3.2]], hex: "#ffd08a", brightness: 0.90, on: true },
      { id: "spot_corner",    name: "Hue Outdoor Spot Corner",  haEntity: "light.back_yard_hue_outdoor_spot_corner",      pts: [[10.10, 7.25, 3.2]], hex: "#ffd08a", brightness: 0.90, on: true },
      { id: "spot_small_2",   name: "Hue Outdoor Spot Small 2", haEntity: "light.back_yard_hue_outdoor_spot_small_2",     pts: [[10.10, 4.65, 3.2]], hex: "#ffd08a", brightness: 0.90, on: true },
      { id: "spot_small",     name: "Outdoor Spot Small",       haEntity: "light.back_yard_outdoor_spot_small",           pts: [[10.10, 2.05, 3.2]], hex: "#ffd08a", brightness: 0.90, on: true },
    ],
    brightness: 0.92, hex: "#ffc678",
  },
];

const WINDOWS = [
  { room: "Primary_Bedroom", side: "W", x0: -11.9, y0: 4.60, x1: -11.9, y1: 6.00, panes: 3 },
  { room: "Primary_Bedroom", side: "S", x0: -10.45, y0: 3.05, x1: -9.25, y1: 3.05, panes: 3 },
  { room: "Bathroom_1",      side: "N", x0: -3.70, y0: 7.50, x1: -2.40, y1: 7.50, panes: 2 },
  { room: "Bedroom_2",       side: "N", x0: -0.82, y0: 7.50, x1: 0.68,  y1: 7.50, panes: 3 },
  { room: "Bedroom_2",       side: "E", x0: 3.50,  y0: 4.40, x1: 3.50,  y1: 5.50, panes: 2 },
  { room: "Bedroom_2",       side: "S", x0: 2.00,  y0: 3.58, x1: 3.15,  y1: 3.58, panes: 2 },
  { room: "Living_Room",     side: "W", x0: -6.15, y0: -0.90, x1: -6.15, y1: 0.45, panes: 3 },
  { room: "Living_Room",     side: "E", x0: 1.50,  y0: -0.40, x1: 1.50,  y1: 2.75, panes: 4 },
  { room: "Dining_Room",     side: "S", x0: 0.65,  y0: -5.80, x1: 2.65,  y1: -5.80, panes: 4 },
  { room: "Dining_Room",     side: "N", x0: 2.00,  y0: -1.18, x1: 3.00,  y1: -1.18, panes: 2 },
  { room: "Breakfast_Nook",  side: "S", x0: 3.95,  y0: -7.05, x1: 5.25,  y1: -7.05, panes: 3 },
  { room: "Kitchen",         side: "E", x0: 10.15, y0: -6.10, x1: 10.15, y1: -4.40, panes: 3 },
  { room: "Bedroom_3",       side: "N", x0: 4.10,  y0: -0.36, x1: 6.20,  y1: -0.36, panes: 4 },
  { room: "Bathroom_2",      side: "N", x0: 8.35,  y0: -0.36, x1: 9.15,  y1: -0.36, panes: 2 },
];

const PORTALS = [
  { from: "Living_Room",     to: "Foyer",           x0: -6.15, y0: 1.45, x1: -6.15, y1: 2.85, nx: -1, ny: 0 },
  { from: "Foyer",           to: "Living_Room",     x0: -6.15, y0: 1.45, x1: -6.15, y1: 2.85, nx:  1, ny: 0 },
  { from: "Living_Room",     to: "Hallway",         x0: -5.45, y0: 3.58, x1: -4.15, y1: 3.58, nx:  0, ny: 1 },
  { from: "Hallway",         to: "Living_Room",     x0: -5.45, y0: 3.58, x1: -4.15, y1: 3.58, nx:  0, ny:-1 },
  { from: "Primary_Bedroom", to: "Hallway",         x0: -6.15, y0: 3.72, x1: -6.15, y1: 4.56, nx:  1, ny: 0 },
  { from: "Hallway",         to: "Primary_Bedroom", x0: -6.15, y0: 3.72, x1: -6.15, y1: 4.56, nx: -1, ny: 0 },
  { from: "Bedroom_2",       to: "Hallway",         x0: -1.05, y0: 3.72, x1: -1.05, y1: 4.56, nx: -1, ny: 0 },
  { from: "Hallway",         to: "Bedroom_2",       x0: -1.05, y0: 3.72, x1: -1.05, y1: 4.56, nx:  1, ny: 0 },
  { from: "Hallway",         to: "Bathroom_1",      x0: -3.75, y0: 4.72, x1: -2.95, y1: 4.72, nx:  0, ny: 1 },
  { from: "Bathroom_1",      to: "Hallway",         x0: -3.75, y0: 4.72, x1: -2.95, y1: 4.72, nx:  0, ny:-1 },
  { from: "Living_Room",     to: "Dining_Room",     x0:  0.15, y0:-1.18, x1:  1.35, y1:-1.18, nx:  0, ny:-1 },
  { from: "Dining_Room",     to: "Living_Room",     x0:  0.15, y0:-1.18, x1:  1.35, y1:-1.18, nx:  0, ny: 1 },
  { from: "Dining_Room",     to: "Bedroom_3",       x0:  3.50, y0:-2.85, x1:  3.50, y1:-1.95, nx:  1, ny: 0 },
  { from: "Bedroom_3",       to: "Dining_Room",     x0:  3.50, y0:-2.85, x1:  3.50, y1:-1.95, nx: -1, ny: 0 },
  { from: "Bedroom_3",       to: "Bathroom_2",      x0:  7.25, y0:-1.18, x1:  7.25, y1:-0.48, nx:  1, ny: 0 },
  { from: "Bathroom_2",      to: "Bedroom_3",       x0:  7.25, y0:-1.18, x1:  7.25, y1:-0.48, nx: -1, ny: 0 },
  { from: "Dining_Room",     to: "Breakfast_Nook",  x0:  3.50, y0:-5.50, x1:  3.50, y1:-4.45, nx:  1, ny: 0 },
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
  { room: "Bathroom_1", x: -3.05, y: 6.05, w: 0.62, h: 1.35, r: 0.06, z: 0.68 },
  { room: "Bathroom_1", x: -4.00, y: 6.95, w: 0.45, h: 0.45, r: 0.14, z: 0.42 },
  { room: "Bedroom_2", x: 0.95, y: 5.65, w: 2.25, h: 1.65, r: 0.12, z: 1.05 },
  { room: "Bedroom_2", x: -0.96, y: 4.55, w: 0.52, h: 1.35, r: 0.06, z: 0.76 },
  { room: "Bedroom_2", x: 0.84, y: 3.66, w: 0.64, h: 0.52, r: 0.06, z: 0.52 },
  { room: "Living_Room", x: -3.86, y: 1.38, w: 2.95, h: 0.88, r: 0.14, z: 0.68 },
  { room: "Living_Room", x: -5.25, y: -0.45, w: 0.92, h: 0.92, r: 0.14, z: 0.62 },
  { room: "Living_Room", x: -3.25, y: -1.12, w: 1.75, h: 0.36, r: 0.04, z: 0.85 },
  { room: "Living_Room", x: -0.20, y: 2.75, w: 1.45, h: 0.58, r: 0.06, z: 0.95 },
  { room: "Kitchen", x: 5.80, y: -6.95, w: 4.25, h: 0.68, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 9.45, y: -6.95, w: 0.65, h: 3.60, r: 0.04, z: 0.78 },
  { room: "Kitchen", x: 7.32, y: -4.60, w: 0.86, h: 0.78, r: 0.06, z: 1.35 },
  { room: "Breakfast_Nook", x: 3.65, y: -6.95, w: 1.85, h: 0.65, r: 0.06, z: 0.65 },
  { room: "Bedroom_3", x: 5.45, y: -3.72, w: 1.66, h: 0.64, r: 0.06, z: 0.75 },
  { room: "Bedroom_3", x: 6.75, y: -2.45, w: 0.42, h: 1.25, r: 0.05, z: 0.90 },
];

const SCENE_PROPS = {
  suv: { x: -9.15, y: -3.45 },
  motos: [{ x: -3.55, y: -2.15 }, { x: -3.55, y: -3.65 }],
  trike: { x: -3.40, y: -5.20 },
  eucalyptus: { x: -10.75, y: 1.35 },
  drumSet: { x: 2.76, y: 4.30 },
  diningTable: { x: 1.70, y: -3.50 },
  washerDryer: [
    { x: 7.42, y: -3.16, w: 0.68, h: 0.68 },
    { x: 8.18, y: -3.16, w: 0.68, h: 0.68 },
  ],
  boxes: [
    [-5.85, -6.92, 0.78, 0.64],
    [-4.98, -6.92, 0.82, 0.66],
    [-4.06, -6.92, 0.74, 0.60],
    [-3.18, -6.92, 0.86, 0.64],
    [-2.18, -6.92, 0.80, 0.68],
    [-1.26, -6.92, 0.96, 0.76],
    [-1.12, -6.08, 0.86, 0.72],
    [-1.04, -5.28, 0.78, 0.66],
  ],
};

function hydrateLayoutProps() {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.suv) Object.assign(SCENE_PROPS.suv, saved.suv);
    if (Array.isArray(saved.motos)) saved.motos.forEach((m, i) => { if (SCENE_PROPS.motos[i]) Object.assign(SCENE_PROPS.motos[i], m); });
    if (saved.trike) Object.assign(SCENE_PROPS.trike, saved.trike);
    if (saved.eucalyptus) Object.assign(SCENE_PROPS.eucalyptus, saved.eucalyptus);
    if (saved.drumSet) Object.assign(SCENE_PROPS.drumSet, saved.drumSet);
    if (saved.diningTable) Object.assign(SCENE_PROPS.diningTable, saved.diningTable);
    if (Array.isArray(saved.washerDryer)) saved.washerDryer.forEach((w, i) => { if (SCENE_PROPS.washerDryer[i]) Object.assign(SCENE_PROPS.washerDryer[i], w); });
    if (Array.isArray(saved.boxes)) saved.boxes.forEach((b, i) => { if (SCENE_PROPS.boxes[i]) { SCENE_PROPS.boxes[i][0] = b[0]; SCENE_PROPS.boxes[i][1] = b[1]; } });
    if (Array.isArray(saved.furniture)) saved.furniture.forEach((f, i) => {
      if (!FURNITURE[i]) return;
      // Ignore legacy sofa position (-3.90, 1.95) so the new wider TV-centered sofa takes effect
      if (i === 13 && Math.hypot(f.x - (-3.90), f.y - 1.95) < 0.05) return;
      FURNITURE[i].x = f.x;
      FURNITURE[i].y = f.y;
    });
    if (saved.camera && typeof state !== "undefined" && state.camera) {
      // Ignore legacy default (-7.90, -0.95) so the new middle-of-overhang default takes effect
      const isLegacyCam = Math.hypot((saved.camera.x ?? 0) - (-7.90), (saved.camera.y ?? 0) - (-0.95)) < 0.05;
      if (!isLegacyCam) {
        if (typeof saved.camera.x === "number") state.camera.x = saved.camera.x;
        if (typeof saved.camera.y === "number") state.camera.y = saved.camera.y;
        if (typeof saved.camera.angleRad === "number") state.camera.angleRad = saved.camera.angleRad;
      }
    }
  } catch {}
}

function saveLayoutProps() {
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({
      suv: SCENE_PROPS.suv,
      motos: SCENE_PROPS.motos,
      trike: SCENE_PROPS.trike,
      eucalyptus: SCENE_PROPS.eucalyptus,
      drumSet: SCENE_PROPS.drumSet,
      diningTable: SCENE_PROPS.diningTable,
      washerDryer: SCENE_PROPS.washerDryer.map(w => ({ x: w.x, y: w.y })),
      boxes: SCENE_PROPS.boxes.map(b => [b[0], b[1]]),
      furniture: FURNITURE.map(f => ({ x: f.x, y: f.y })),
      camera: { x: state.camera.x, y: state.camera.y, angleRad: state.camera.angleRad },
    }));
  } catch {}
}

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

function defaultLightZ(f) {
  if (typeof f.z === "number") return f.z;
  const nm = (f.name || "").toLowerCase();
  if (f.kind === "tv") return 1.15;
  if (f.kind === "fairy" || f.kind === "colorful_strings") return 1.35;
  if (f.kind === "string_lights") return 2.55;
  if (nm.includes("lightstrip")) return 0.35;
  if (nm.includes("spot") || nm.includes("fence") || nm.includes("garden")) return 0.55;
  if (nm.includes("globe") || nm.includes("chest") || nm.includes("dresser") || nm.includes("nightstand") || nm.includes("piano")) return 1.15;
  if (nm.includes("tall") || nm.includes("chair") || nm.includes("tripod")) return 1.65;
  return 2.50;
}

// Hydrate rooms from saved localStorage config if present
function hydrateRooms(defs) {
  let saved = null;
  let migratedFromV6 = false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      saved = JSON.parse(raw);
    } else {
      const prev = localStorage.getItem(PREV_STORAGE_KEY);
      if (prev) {
        saved = JSON.parse(prev);
        migratedFromV6 = true;
      }
    }
  } catch {}

  // Preserve user's moved light positions (pts) & heights (z) when migrating from v9 -> v10!
  return defs.map(def => {
    const ov = saved ? saved[def.id] : null;
    let srcFixtures = def.fixtures;
    if (ov && Array.isArray(ov.fixtures)) {
      if (!migratedFromV6) {
        srcFixtures = ov.fixtures;
        // Ensure the backyard string lights pick up the new M-shaped layout even in cached v10 storage
        if (def.id === "Backyard_Patio") {
          const defStrings = def.fixtures.find(df => df.id === "strings");
          if (defStrings) {
            srcFixtures = srcFixtures.map(fx => fx.id === "strings"
              ? { ...fx, strands: defStrings.strands, pts: defStrings.pts }
              : fx);
          }
        }
        // Ensure the dining room fairy lights move up off the south wall even in cached v10 storage
        if (def.id === "Dining_Room") {
          srcFixtures = srcFixtures.map(fx => {
            if (fx.id === "dining_fairy" && Array.isArray(fx.strand) && fx.strand[1] <= -5.60) {
              return { ...fx, strand: [0.68, -5.38, 2.62, -5.38, 10, 1.65, -4.90], pts: [[1.65, -5.38, 2.3]] };
            }
            return fx;
          });
        }
        // Ensure the non-smart washer/dryer & back-door light stays off & unlinked even in cached v10 storage
        if (def.id === "Kitchen") {
          srcFixtures = srcFixtures.map(fx => {
            if (fx.id === "main" && Array.isArray(fx.pts) && fx.pts.length > 1) {
              return { ...fx, pts: fx.pts.filter(p => p[1] < -4.0) };
            }
            if (fx.id === "laundry_can") {
              return { ...fx, wallSwitchOnly: true, on: false };
            }
            return fx;
          });
        }
      } else {
        // Merge saved Admin Mode positions & heights onto fresh v10 defaults
        const byId = new Map(ov.fixtures.map(fx => [fx.id, fx]));
        srcFixtures = def.fixtures.map(df => {
          const prev = byId.get(df.id);
          if (!prev) return df;
          const isString = df.kind === "string_lights" || df.kind === "fairy" || df.kind === "colorful_strings";
          return {
            ...df,
            name: prev.name || df.name,
            pts: Array.isArray(prev.pts) ? prev.pts : df.pts,
            z: typeof prev.z === "number" ? prev.z : df.z,
            on: isString ? false : !!prev.on,
            hex: df.id === "lantern" ? (df.hex || "#ff4a1c") : (prev.hex || df.hex),
            brightness: typeof prev.brightness === "number" ? prev.brightness : df.brightness,
          };
        });
        // Keep any custom lights added by user in Admin Mode
        for (const prev of ov.fixtures) {
          if (prev.id && prev.id.startsWith("custom_") && !def.fixtures.some(df => df.id === prev.id)) {
            srcFixtures.push(prev);
          }
        }
      }
    }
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
        haEntity: f.haEntity || "",
        z: defaultLightZ(f),
        strand: f.strand || null,
        strands: f.strands || null,
        onOffOnly: !!f.onOffOnly,
        readOnly: !!f.readOnly || f.kind === "tv",
        wallSwitchOnly: !!f.wallSwitchOnly,
        pts: f.pts,
        hex: fHex,
        brightness: fBright,
        lastBrightness: fBright > 0.05 ? fBright : 0.85,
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
  adminMode: false,
  adminAdding: false,
  adminSel: null, // { roomId, fixIdx, ptIdx }
  playing: false,
  christmasOn: true,
  christmasGlow: 1.0,
  christmasOutdoorOn: true,
  christmasOutdoorGlow: 1.0,
  exteriorFocus: false,
  exteriorFocusAlpha: 0.0,
  garageOpen: false,
  garageOpenAlpha: 0.0,
  camera: {
    x: -7.22,
    y: -2.95,
    angleRad: 180 * Math.PI / 180,
    stage: "mini", // mini | expanded
    spotlightOn: false,
    spotlightGlow: 0,
    vehicleDetected: true,
    carAlpha: 1.0,
    visionMode: "auto", // auto | ir | color
    micActive: false,
    sirenActive: false,
  },
  nowPlaying: {
    playing: false,
    title: "",
    artist: "",
    source: "",
    artworkUrl: "",
    entityId: "",
  },
  weather: {
    temp: null, feels: null, hi: null, lo: null, hum: null, wind: null,
    code: 0, desc: "Studio City, CA", icon: "🌤️", sunrise: "--:--", sunset: "--:--",
    cloudCover: 0.12, isRaining: false,
    override: "live", // live | clear | cloudy | rain (always defaults to real live weather)
    forecast: [],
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

const IS_LITE_DEVICE = /Silk|KF[A-Z]{2}|Android.*Mobile|Echo/i.test(navigator.userAgent || "");
const EXT_BLUR_SCALE = IS_LITE_DEVICE ? 0.14 : 0.18;
const extCanvas = document.createElement("canvas");
const extCtx = extCanvas.getContext("2d");

const view = {
  vw: 1280, vh: 800,
  rotated: false, orientation: "landscape",
  baseScale: 32, curBaseScale: 32, tgtBaseScale: 32,
  curRot: 0, tgtRot: 0,
  cx: 0, cy: 0,
  initialized: false,
};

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
const cameraSheet = document.getElementById("cameraSheet");
const haSheet = document.getElementById("haSheet");
const cameraTileBtn = document.getElementById("cameraTileBtn");
const cameraTileLabel = document.getElementById("cameraTileLabel");
const reolinkCanvas = document.getElementById("reolinkCanvas");
const reolinkCtx = reolinkCanvas ? reolinkCanvas.getContext("2d") : null;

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

const adminModeBtn = document.getElementById("adminModeBtn");
const adminModeLabel = document.getElementById("adminModeLabel");
const adminBar = document.getElementById("adminBar");
const adminLightName = document.getElementById("adminLightName");
const adminHeightSlider = document.getElementById("adminHeightSlider");
const adminHeightVal = document.getElementById("adminHeightVal");
const adminRadiusSlider = document.getElementById("adminRadiusSlider");
const adminRadiusVal = document.getElementById("adminRadiusVal");
const adminAddBtn = document.getElementById("adminAddBtn");
const adminCopyBtn = document.getElementById("adminCopyBtn");
const adminToggleOnBtn = document.getElementById("adminToggleOnBtn");
const adminDeleteBtn = document.getElementById("adminDeleteBtn");
const adminDoneBtn = document.getElementById("adminDoneBtn");
const adminHint = document.getElementById("adminHint");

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
function richLightRgb(r, g, b) {
  // Deepen chroma for colored lights so overlapping additive pools mix richly without going milky
  const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
  const sat = maxC > 1 ? (maxC - minC) / maxC : 0;
  const boost = 1 + 0.36 * sat;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;
  return [
    clamp(luma + (r - luma) * boost, 0, 255) * 0.92,
    clamp(luma + (g - luma) * boost, 0, 255) * 0.92,
    clamp(luma + (b - luma) * boost, 0, 255) * 0.92,
  ];
}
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

  // Keep true local elevation so sunrise, golden hour & night match Studio City time
  const sinEl = clamp(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha), -1, 1);
  const elDeg = Math.asin(sinEl) * 180 / Math.PI;
  const sinElNoon = clamp(Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl), -1, 1);
  const elNoonDeg = Math.max(18, Math.asin(sinElNoon) * 180 / Math.PI);
  // Effective visual sky height: rises high overhead (~68°+) at midday so beams shorten & brighten
  const elVis = elDeg > 0 ? (elDeg / elNoonDeg) * Math.max(elNoonDeg, 68) : elDeg;

  // Smooth solar azimuth arc: rises cleanly in the East (~92°) at sunrise, passes South (180°) at midday,
  // and sweeps wide to NW (~303° by 4 PM, ~320° at sunset) at the Front Yard / Primary Bedroom corner!
  const haSetReal = Math.acos(clamp(-Math.tan(lat) * Math.tan(decl), -0.98, 0.98));
  const haWrap = ((ha + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  const absHa = Math.abs(haWrap);
  const morningSpan = 88;   // 180 - 88 = 92° (East at sunrise)
  const eveningSpan = 140;  // 180 + 140 = 320° (NW Primary Bedroom corner at sunset)
  let azOffset;
  if (absHa <= haSetReal) {
    const dayT = absHa / Math.max(1e-4, haSetReal);
    azOffset = haWrap < 0
      ? -Math.pow(dayT, 0.90) * morningSpan
      :  Math.pow(dayT, 0.85) * eveningSpan;
  } else {
    const nightT = (absHa - haSetReal) / Math.max(1e-4, Math.PI - haSetReal);
    azOffset = haWrap < 0
      ? -(morningSpan + nightT * (180 - morningSpan))
      :  (eveningSpan + nightT * (180 - eveningSpan));
  }
  const azDeg = (180 + azOffset + 360) % 360;
  return { elDeg, elVis, azDeg };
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

function getEffectiveWeather() {
  const w = state.weather;
  const ov = w.override || "live";
  const isDay = state.displayHour >= 6.5 && state.displayHour < 18.2;
  if (ov === "clear") {
    return { isRaining: false, cloudCover: 0.04, desc: "Clear Sky", icon: isDay ? "☀️" : "🌙" };
  }
  if (ov === "cloudy") {
    return { isRaining: false, cloudCover: 0.72, desc: "Overcast", icon: "☁️" };
  }
  if (ov === "rain") {
    return { isRaining: true, cloudCover: 0.94, desc: "Rain", icon: "🌧️" };
  }
  return {
    isRaining: !!w.isRaining,
    cloudCover: typeof w.cloudCover === "number" ? w.cloudCover : 0.12,
    desc: w.desc || "Studio City, CA",
    icon: w.icon || (isDay ? "🌤️" : "🌙"),
  };
}

async function fetchStudioCityWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${LAT_DEG}&longitude=${LON_DEG}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset` +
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
    const forecast = [];
    if (day && Array.isArray(day.time)) {
      for (let i = 0; i < Math.min(7, day.time.length); i++) {
        const dt = new Date(`${day.time[i]}T12:00:00`);
        const dayLbl = i === 0 ? "Today" : dt.toLocaleDateString("en-US", { weekday: "short" });
        const dwmo = WMO_CODES[day.weather_code ? day.weather_code[i] : 1] || WMO_CODES[1];
        forecast.push({
          day: dayLbl,
          icon: dwmo[1],
          desc: dwmo[0],
          hi: Math.round(day.temperature_2m_max[i]),
          lo: Math.round(day.temperature_2m_min[i]),
          pop: day.precipitation_probability_max ? Math.round(day.precipitation_probability_max[i] || 0) : 0,
        });
      }
    }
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
      forecast,
    });
    syncWeatherUI();
  } catch {
    weatherTileTemp.textContent = "68°";
    document.getElementById("wHeroDesc").textContent = "Studio City, CA · Offline fallback";
  }
}

function syncWeatherUI() {
  const w = state.weather;
  const eff = getEffectiveWeather();
  weatherTileIcon.textContent = eff.icon;
  if (weatherTileCond) weatherTileCond.textContent = eff.desc;
  document.getElementById("wHeroIcon").textContent = eff.icon;
  document.getElementById("wHeroDesc").textContent =
    w.override === "live" ? `${eff.desc} · Studio City, CA` : `${eff.desc} (Preview) · Studio City, CA`;

  if (w.temp !== null) {
    weatherTileTemp.textContent = `${w.temp}°`;
    document.getElementById("wHeroTemp").textContent = `${w.temp}°F`;
    document.getElementById("wFeels").textContent = `${w.feels}°F`;
    document.getElementById("wHiLo").textContent = `${w.hi}° / ${w.lo}°`;
    document.getElementById("wHum").textContent = `${w.hum}%`;
    document.getElementById("wWind").textContent = `${w.wind} mph`;
    document.getElementById("wSunrise").textContent = w.sunrise;
    document.getElementById("wSunset").textContent = w.sunset;
  }

  // Render 7-Day Forecast list
  const flist = document.getElementById("wForecastList");
  if (flist && Array.isArray(w.forecast) && w.forecast.length) {
    const minAll = Math.min(...w.forecast.map(d => d.lo));
    const maxAll = Math.max(...w.forecast.map(d => d.hi));
    const span = Math.max(1, maxAll - minAll);
    flist.innerHTML = "";
    for (const d of w.forecast) {
      const leftPct = ((d.lo - minAll) / span) * 100;
      const widthPct = Math.max(10, ((d.hi - d.lo) / span) * 100);
      const row = document.createElement("div");
      row.className = "w-forecast-row";
      row.innerHTML = `
        <span class="w-f-day">${d.day}</span>
        <span class="w-f-icon" title="${d.desc}">${d.icon}</span>
        <span class="w-f-pop">${d.pop >= 10 ? d.pop + "%" : ""}</span>
        <span class="w-f-lo">${d.lo}°</span>
        <div class="w-bar-track"><div class="w-bar-fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div></div>
        <span class="w-f-hi">${d.hi}°</span>
      `;
      flist.appendChild(row);
    }
  }

  document.querySelectorAll("#wOverrideGroup .seg-btn[data-weather-mode]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.weatherMode === (w.override || "live"));
  });

  syncClimateUI();
  syncSprinklersUI();
}

// --------------------------------------------------------------------------
// Viewport, Camera Zoom & World <-> Screen Transforms
// --------------------------------------------------------------------------
function updateViewport() {
  const maxDpr = IS_LITE_DEVICE ? 1 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const vw = window.innerWidth, vh = window.innerHeight;
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (IS_LITE_DEVICE) document.documentElement.classList.add("lite-device");

  const rotated = vh > vw * 1.02;
  const orientation = rotated ? "portrait" : "landscape";
  const orientationChanged = view.initialized && view.orientation !== orientation;
  document.documentElement.setAttribute("data-orientation", orientation);

  // Zoom in cleanly so the floorplan fills the frame with balanced margins
  const effW = rotated ? WORLD_H : WORLD_W;
  const effH = rotated ? WORLD_W : WORLD_H;
  const padW = rotated ? 0.96 : 0.95;
  const padH = rotated ? 0.93 : 0.92;
  const tgtBaseScale = Math.min((vw * padW) / effW, (vh * padH) / effH);
  const tgtRot = rotated ? Math.PI / 2 : 0;

  view.vw = vw;
  view.vh = vh;
  view.rotated = rotated;
  view.orientation = orientation;
  view.baseScale = tgtBaseScale;
  view.tgtBaseScale = tgtBaseScale;
  view.tgtRot = tgtRot;
  view.cx = vw * 0.5;
  view.cy = vh * 0.5;

  if (!view.initialized) {
    view.curRot = tgtRot;
    view.curBaseScale = tgtBaseScale;
    view.initialized = true;
  }

  positionDrivewayClock();
  if (orientationChanged && state.openSheet === "room" && state.selectedId) {
    requestAnimationFrame(() => { if (state.selectedId) zoomToRoom(getSelectedRoom()); });
  }
}

function applyWorldTransform(c) {
  const s = view.curBaseScale * cam.curZoom;
  c.translate(view.cx, view.cy + cam.curShiftY);
  if (Math.abs(view.curRot) > 1e-4) c.rotate(view.curRot);
  c.scale(s, -s);
  c.translate(-cam.curX, -cam.curY);
}

function worldToScreen(wx, wy, useOverview = false) {
  const s = view.curBaseScale * (useOverview ? 1.0 : cam.curZoom);
  const cx = useOverview ? MID_X : cam.curX;
  const cy = useOverview ? MID_Y : cam.curY;
  const syOff = useOverview ? 0 : cam.curShiftY;
  const u = (wx - cx) * s;
  const v = -(wy - cy) * s;
  const cosR = Math.cos(view.curRot);
  const sinR = Math.sin(view.curRot);
  const dx = u * cosR - v * sinR;
  const dy = u * sinR + v * cosR;
  return { x: view.cx + dx, y: view.cy + syOff + dy };
}

function screenToWorld(sx, sy) {
  const s = view.curBaseScale * cam.curZoom;
  const dx = sx - view.cx;
  const dy = sy - (view.cy + cam.curShiftY);
  const cosR = Math.cos(view.curRot);
  const sinR = Math.sin(view.curRot);
  const u = dx * cosR + dy * sinR;
  const v = -dx * sinR + dy * cosR;
  return { wx: u / s + cam.curX, wy: -v / s + cam.curY };
}

function positionDrivewayClock() {
  const stack = document.getElementById("topRightStack");
  if (!stack || !view.vw || !view.vh) return;

  // Compute exact screen bounding box of the open backyard corner (x: 3.50..10.15, y: -0.36..7.50)
  // Shape the clock + weather + buttons as a true SQUARE (S x S):
  //   - Top half (~50%): Bold time spanning the full width S of the buttons below
  //   - Bottom half (~50%): Weather/date + active pills + 3 buttons + Save Preset
  const c0 = worldToScreen(3.50,  7.50);
  const c1 = worldToScreen(10.15, 7.50);
  const c2 = worldToScreen(10.15, -0.36);
  const c3 = worldToScreen(3.50,  -0.36);
  const boxLeft   = Math.min(c0.x, c1.x, c2.x, c3.x);
  const boxRight  = Math.max(c0.x, c1.x, c2.x, c3.x);
  const boxTop    = Math.min(c0.y, c1.y, c2.y, c3.y);
  const boxBottom = Math.max(c0.y, c1.y, c2.y, c3.y);
  const boxW      = Math.max(96, Math.round(boxRight - boxLeft - 10));
  const boxH      = Math.max(96, Math.round(boxBottom - boxTop - 6));

  // True square S x S fitted inside the backyard pocket
  const S = Math.max(96, Math.round(Math.min(boxW, boxH)));

  const rightPad = Math.max(8, Math.round(view.vw - boxRight));
  const topPx = Math.max(6, Math.round(boxTop - Math.min(6, S * 0.02)));

  stack.style.top = `${topPx}px`;
  stack.style.right = `${rightPad}px`;
  stack.style.width = `${S}px`;
  stack.style.maxWidth = `${S}px`;
  stack.style.minHeight = `${S}px`;

  // Top half of square: big time matching full width S (~44% of S)
  // Bottom half of square: date/weather + 3 buttons + preset bar
  const clockPx = clamp(Math.round(S * 0.43), 36, 176);
  const subPx   = clamp(Math.round(S * 0.050), 8, 19);
  const tileH   = clamp(Math.round(S * 0.23), 26, 86);
  const presetH = clamp(Math.round(S * 0.13), 18, 44);
  const iconSz  = clamp(Math.round(tileH * 0.34), 11, 26);
  const lblSz   = clamp(Math.round(Math.min(tileH * 0.19, S * 0.042)), 8, 13);
  const gapPx   = clamp(Math.round(S * 0.024), 3, 10);
  const btnGap  = clamp(Math.round(S * 0.032), 4, 12);
  const tileRad = clamp(Math.round(tileH * 0.26), 9, 18);

  const timeEl = document.getElementById("heroClock");
  const dateEl = document.getElementById("heroDate");
  const wxEl = document.getElementById("weatherTileBtn");
  if (timeEl) timeEl.style.fontSize = `${clockPx}px`;
  if (dateEl) dateEl.style.fontSize = `${subPx}px`;
  if (wxEl) wxEl.style.fontSize = `${subPx}px`;
  stack.style.setProperty("--tr-tile-h", `${tileH}px`);
  stack.style.setProperty("--tr-preset-h", `${presetH}px`);
  stack.style.setProperty("--tr-icon-sz", `${iconSz}px`);
  stack.style.setProperty("--tr-lbl-sz", `${lblSz}px`);
  stack.style.setProperty("--tr-gap", `${gapPx}px`);
  stack.style.setProperty("--tr-sub-gap", `${Math.max(2, Math.round(gapPx * 0.6))}px`);
  stack.style.setProperty("--tr-btn-gap", `${btnGap}px`);
  stack.style.setProperty("--tr-tile-rad", `${tileRad}px`);
  stack.style.setProperty("--tr-pill-pad", tileH < 40 ? "2px 6px" : "4px 9px 4px 6px");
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

function traceRoomPath(c, r) {
  c.beginPath();
  if (Array.isArray(r.poly) && r.poly.length >= 3) {
    c.moveTo(r.poly[0][0], r.poly[0][1]);
    for (let i = 1; i < r.poly.length; i++) c.lineTo(r.poly[i][0], r.poly[i][1]);
    c.closePath();
  } else {
    const [x0, y0, x1, y1] = r.rect;
    c.rect(x0, y0, x1 - x0, y1 - y0);
  }
}

function pointInRoom(r, wx, wy) {
  const [x0, y0, x1, y1] = r.rect;
  if (wx < x0 || wx > x1 || wy < y0 || wy > y1) return false;
  if (!Array.isArray(r.poly) || r.poly.length < 3) return true;
  let inside = false;
  for (let i = 0, j = r.poly.length - 1; i < r.poly.length; j = i++) {
    const xi = r.poly[i][0], yi = r.poly[i][1];
    const xj = r.poly[j][0], yj = r.poly[j][1];
    const intersect = ((yi > wy) !== (yj > wy)) && (wx < (xj - xi) * (wy - yi) / (yj - yi + 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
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
  const { elDeg, elVis, azDeg } = computeSun(state.displayHour);
  const effW = getEffectiveWeather();
  const isRainMode = effW.isRaining;
  const dayFac = smoothstep(-4, 24, elVis);
  const middayBoost = isRainMode ? 0 : smoothstep(32, 68, elVis);
  const isEvening = smoothstep(180, 225, azDeg);
  const goldenFac = isRainMode ? 0 : smoothstep(-3.5, 6, elVis) * (1 - smoothstep(18, 42, elVis));
  const sunsetPeak = isRainMode ? 0 : isEvening * smoothstep(-2.0, 3.0, elVis) * (1 - smoothstep(10, 24, elVis));
  const cloudDim = 1 - effW.cloudCover * 0.36;

  // Exterior: deep neutral midnight charcoal at night, warm sunlit tones during clear day, cool overcast when raining
  const bgNight = [7, 8, 11];
  const bgDayClear = mixRgb([218, 204, 182], [244, 236, 222], middayBoost);
  const bgDay = isRainMode ? [136, 144, 154] : bgDayClear;
  const bgGold  = mixRgb([138, 78, 44], [156, 62, 26], isEvening);
  let yardBg = mixRgb(bgNight, bgDay, dayFac);
  yardBg = mixRgb(yardBg, bgGold, goldenFac * 0.56);
  yardBg = mixRgb(yardBg, [176, 66, 22], sunsetPeak * 0.42);

  // House orientation: East = Right (+x, Backyard), West = Left (-x, Front Yard), North = Top (+y, Primary Bed), South = Bottom (-y)
  // In Rain Mode during the day, the sun is completely hidden by overcast skies
  const azRad = azDeg * Math.PI / 180;
  const rayX = -Math.sin(azRad);
  const rayY = -Math.cos(azRad);
  const sunVisible = !isRainMode && elVis > -1.0;
  const sunStrength = isRainMode ? 0 : smoothstep(-1.2, 10, elVis) * cloudDim * (1 + 0.18 * middayBoost);
  const shadowLen = sunVisible ? clamp(2.0 / Math.max(0.22, Math.tan(Math.max(6, elVis) * Math.PI / 180)), 0.52, 7.4) : 0;

  // Sunlight color: warm honey-amber at morning, rich amber at late afternoon, almost pure orange right before sunset, crisp bright at midday
  const lowSunCol = mixRgb([255, 146, 54], [255, 84, 20], isEvening);
  const midWarmCol = mixRgb([255, 204, 126], [255, 168, 84], isEvening);
  let sunColor = mixRgb(lowSunCol, midWarmCol, smoothstep(4, 26, elVis));
  sunColor = mixRgb(sunColor, [255, 244, 222], smoothstep(26, 56, elVis));
  sunColor = mixRgb(sunColor, [255, 78, 16], sunsetPeak * 0.65);

  const extBgMul = lerp(0.85, 0.96, dayFac);
  ctx.fillStyle = rgba(yardBg.map(v => v * extBgMul), 1);
  ctx.fillRect(0, 0, view.vw, view.vh);

  // =========================================================================
  // PASS 1: FAST DOWNSAMPLED FROSTED-GLASS EXTERIOR (36x faster than ctx.filter blur on Echo Show!)
  // =========================================================================
  const ew = Math.max(48, Math.round(view.vw * EXT_BLUR_SCALE));
  const eh = Math.max(32, Math.round(view.vh * EXT_BLUR_SCALE));
  if (extCanvas.width !== ew || extCanvas.height !== eh) {
    extCanvas.width = ew; extCanvas.height = eh;
  }
  const ectx = extCtx;
  ectx.save();
  ectx.setTransform(ew / Math.max(1, view.vw), 0, 0, eh / Math.max(1, view.vh), 0, 0);
  ectx.clearRect(0, 0, view.vw, view.vh);
  applyWorldTransform(ectx);

  const extMul = lerp(0.82, 1.0, dayFac);
  const extWarmTint = mixRgb([188, 134, 88], [198, 102, 50], isEvening);
  const extWarmAmt = goldenFac * 0.34 + sunsetPeak * 0.24;
  const lawnDayCol = isRainMode ? [146, 152, 158] : [224, 216, 198];
  const concDayCol = isRainMode ? [154, 158, 164] : [236, 229, 214];
  const deckDayCol = isRainMode ? [144, 148, 152] : [220, 208, 188];
  const yardLawn = mixRgb(mixRgb([8, 9, 12], lawnDayCol, dayFac), extWarmTint, extWarmAmt).map(v => v * extMul);
  const concrete = mixRgb(mixRgb([9, 10, 13], concDayCol, dayFac), extWarmTint, extWarmAmt).map(v => v * extMul);
  const woodDeck = mixRgb(mixRgb([9, 10, 12], deckDayCol, dayFac), extWarmTint, extWarmAmt).map(v => v * extMul);

  ectx.fillStyle = rgba(yardLawn, 1);
  ectx.fillRect(-60, -40, 120, 80);

  ectx.fillStyle = rgba(concrete, 1);
  ectx.fillRect(-60, -7.15, 53.85, 5.75);
  ectx.fillRect(-8.30, -1.32, 2.15, 2.40);
  ectx.fillRect(1.50, -1.20, 2.04, 4.78);
  ectx.fillStyle = rgba(woodDeck, 1);
  ectx.fillRect(3.54, -0.36, 3.65, 7.80);

  // Shared exterior architectural details renderer (drawn blurred in Pass 1 by default; cross-faded crisp in Pass 2 when exterior is clicked)
  const drawExteriorDetails = (tc, alphaMul = 1.0) => {
    if (alphaMul <= 0.01) return;
    const extNeutralFill = mixRgb([26, 30, 38], [118, 112, 102], dayFac);
    const extPavingFill  = mixRgb([34, 39, 49], [142, 134, 122], dayFac);
    const extNeutralEdge = mixRgb([56, 62, 74], [86, 78, 68], dayFac);
    const extBushCol     = mixRgb([22, 26, 33], [96, 98, 90], dayFac);
    const extBushHi      = mixRgb([30, 35, 44], [112, 114, 104], dayFac);

    tc.save();
    tc.globalAlpha *= alphaMul;
    // 1. Matching-lightness Driveway & Front Walkway (scooted up with planting gap, extending seamlessly off-frame left, no slab lines)
    tc.fillStyle = rgba(extPavingFill, lerp(0.32, 0.40, dayFac));
    tc.fillRect(-60.0, -7.15, 53.85, 5.75);  // Driveway (y: -7.15 .. -1.40)
    tc.fillRect(-60.0, -0.96, 51.75, 0.90);  // Walkway (y: -0.96 .. -0.06 — clean 0.44m gap above driveway!)
    tc.fillRect(-8.30, -1.32,  2.15, 2.40);  // Front porch landing pad

    // 2. Generous, randomized front yard bushes (big & small organic clusters filling ~3x more front yard bed space)
    const frontBushes = [
      [-12.60, 7.25, 0.72], [-13.35, 6.70, 0.56], [-12.48, 6.15, 0.84], [-13.45, 5.65, 0.68],
      [-12.55, 5.05, 0.62], [-13.28, 4.42, 0.88], [-12.45, 3.85, 0.74], [-13.55, 3.45, 0.54],
      [-12.62, 2.95, 0.82],
      [-11.82, 2.52, 0.78], [-11.05, 2.75, 0.58], [-10.35, 2.42, 0.92], [-9.42, 2.68, 0.66],
      [-8.78,  2.35, 0.62], [-8.68,  1.62, 0.52], [-8.75,  1.05, 0.42],
      [-12.95, 2.10, 0.68], [-13.68, 1.42, 0.76], [-12.55, 0.85, 0.52], [-13.30, 0.38, 0.48],
      [-11.85, 0.28, 0.44], [-10.40, 0.24, 0.46], [-9.45,  0.42, 0.56], [-9.65,  1.45, 0.50],
      [-12.15, 1.75, 0.42], [-11.20, 3.00, 0.46],
    ];
    for (let bi = 0; bi < frontBushes.length; bi++) {
      const [bx, by, br] = frontBushes[bi];
      tc.fillStyle = rgba(extBushCol, lerp(0.32, 0.36, dayFac));
      tc.beginPath(); tc.arc(bx, by, br, 0, Math.PI * 2); tc.fill();
      tc.fillStyle = rgba(extBushHi, lerp(0.18, 0.22, dayFac));
      tc.beginPath(); tc.arc(bx - br * 0.16, by + br * 0.14, br * 0.58, 0, Math.PI * 2); tc.fill();
    }

    // 3. Subtle Backyard Deck outline + faint plank texture + Patio Table & Chairs
    tc.fillStyle = rgba(extNeutralFill, lerp(0.16, 0.22, dayFac));
    tc.strokeStyle = rgba(extNeutralEdge, lerp(0.16, 0.20, dayFac));
    tc.lineWidth = 0.035;
    drawRoundedRect(tc, 3.56, -0.34, 3.62, 7.72, 0.06);
    tc.fill(); tc.stroke();

    tc.strokeStyle = rgba(extNeutralEdge, lerp(0.08, 0.12, dayFac));
    tc.lineWidth = 0.02;
    for (let dy = 0.20; dy < 7.20; dy += 0.48) {
      tc.beginPath(); tc.moveTo(3.60, dy); tc.lineTo(7.14, dy); tc.stroke();
    }

    const ptx = 5.38, pty = 2.05, ptw = 1.18, pth = 2.05;
    tc.fillStyle = rgba(extNeutralFill, lerp(0.30, 0.36, dayFac));
    tc.strokeStyle = rgba(extNeutralEdge, lerp(0.22, 0.28, dayFac));
    tc.lineWidth = 0.03;
    const patioChairs = [
      [ptx - ptw * 0.5 - 0.34, pty - 0.52, 0.28, 0.38],
      [ptx - ptw * 0.5 - 0.34, pty + 0.14, 0.28, 0.38],
      [ptx + ptw * 0.5 + 0.06, pty - 0.52, 0.28, 0.38],
      [ptx + ptw * 0.5 + 0.06, pty + 0.14, 0.28, 0.38],
      [ptx - 0.19, pty + pth * 0.5 + 0.06, 0.38, 0.28],
      [ptx - 0.19, pty - pth * 0.5 - 0.34, 0.38, 0.28],
    ];
    for (const [cx, cy, cw, ch] of patioChairs) {
      drawRoundedRect(tc, cx, cy, cw, ch, 0.07);
      tc.fill(); tc.stroke();
    }
    tc.fillStyle = rgba(extNeutralFill, lerp(0.38, 0.44, dayFac));
    drawRoundedRect(tc, ptx - ptw * 0.5, pty - pth * 0.5, ptw, pth, 0.12);
    tc.fill(); tc.stroke();

    // 4. Neutral Front Yard Eucalyptus Tree
    const ex = SCENE_PROPS.eucalyptus.x, ey = SCENE_PROPS.eucalyptus.y;
    const treeFill  = mixRgb([24, 28, 36], [106, 102, 96], dayFac);
    const treeInner = mixRgb([32, 36, 46], [122, 118, 110], dayFac);
    const treeRing  = mixRgb([58, 64, 76], [84, 78, 70], dayFac);
    tc.fillStyle = `rgba(0, 0, 0, ${0.12 + 0.06 * dayFac})`;
    tc.beginPath(); tc.arc(ex + 0.10, ey - 0.10, 1.12, 0, Math.PI * 2); tc.fill();
    tc.fillStyle = rgba(treeFill, lerp(0.34, 0.38, dayFac));
    tc.strokeStyle = rgba(treeRing, lerp(0.22, 0.26, dayFac));
    tc.lineWidth = 0.035;
    tc.beginPath(); tc.arc(ex, ey, 1.08, 0, Math.PI * 2); tc.fill(); tc.stroke();
    tc.fillStyle = rgba(treeInner, lerp(0.24, 0.28, dayFac));
    tc.beginPath(); tc.arc(ex - 0.14, ey + 0.12, 0.64, 0, Math.PI * 2); tc.fill();
    tc.fillStyle = rgba(treeRing, lerp(0.32, 0.36, dayFac));
    tc.beginPath(); tc.arc(ex, ey, 0.10, 0, Math.PI * 2); tc.fill();
    tc.restore();
  };

  // Draw exterior details into Pass 1 (blurred by default until exterior is clicked!)
  drawExteriorDetails(ectx, 1.0);

  if (sunVisible && sunStrength > 0.02) {
    const tSec = performance.now() * 0.001;
    ectx.save();
    // House footprint shadow
    ectx.fillStyle = `rgba(18, 16, 14, ${0.38 * sunStrength})`;
    ectx.save();
    ectx.translate(rayX * shadowLen * 0.46, rayY * shadowLen * 0.46);
    ectx.fillRect(-11.9, 3.05, 15.4, 4.45);
    ectx.fillRect(-8.10, -7.05, 11.6, 10.63);
    ectx.fillRect(3.50, -7.05, 6.65, 6.69);
    ectx.restore();

    // Shadows cast into the frame from perimeter fences & neighboring houses (N, E, S)
    {
      ectx.save();
      // Perimeter wood fence shadows (cast inward from N y=8.5, E x=11.1, S y=-7.9)
      ectx.fillStyle = `rgba(16, 15, 14, ${0.26 * sunStrength})`;
      const fDx = rayX * shadowLen * 0.34, fDy = rayY * shadowLen * 0.34;
      // North property fence
      ectx.fillRect(-16 + fDx, 8.45 + fDy, 29, 0.9);
      // East (backyard) property fence
      ectx.fillRect(11.05 + fDx, -9.0 + fDy, 0.9, 18.5);
      // South property fence
      ectx.fillRect(-16 + fDx, -8.55 + fDy, 29, 0.9);

      // Neighboring house masses casting sweeping soft shadows into the edges of the lot
      ectx.fillStyle = `rgba(14, 13, 12, ${0.24 * sunStrength})`;
      const nDx = rayX * shadowLen * 0.92, nDy = rayY * shadowLen * 0.92;
      ectx.fillRect(-11.0 + nDx,  10.8 + nDy, 18.5, 5.5); // North neighbor house
      ectx.fillRect( 13.2 + nDx,  -5.5 + nDy,  6.0, 14.0); // East (rear) neighbor house
      ectx.fillRect( -9.5 + nDx, -14.8 + nDy, 19.0, 5.5); // South neighbor house
      ectx.restore();
    }

    // Big soft animated shadow cast by the large Eucalyptus tree in front of the front door
    {
      const ex = SCENE_PROPS.eucalyptus.x, ey = SCENE_PROPS.eucalyptus.y;
      const swayX = Math.sin(tSec * 0.52) * 0.14 + Math.sin(tSec * 0.91 + 1.1) * 0.06;
      const swayY = Math.cos(tSec * 0.44 + 0.6) * 0.11;
      const sx = ex + rayX * shadowLen * 0.88 + swayX;
      const sy = ey + rayY * shadowLen * 0.88 + swayY;
      const treeShadR = 2.75 + 0.18 * Math.sin(tSec * 0.62);
      const tsg = ectx.createRadialGradient(sx, sy, 0.25, sx, sy, treeShadR);
      tsg.addColorStop(0.00, `rgba(12, 11, 10, ${0.52 * sunStrength})`);
      tsg.addColorStop(0.55, `rgba(12, 11, 10, ${0.30 * sunStrength})`);
      tsg.addColorStop(1.00, "rgba(12, 11, 10, 0)");
      ectx.fillStyle = tsg;
      ectx.beginPath(); ectx.arc(sx, sy, treeShadR, 0, Math.PI * 2); ectx.fill();
      const sx2 = sx + 0.95 * Math.cos(tSec * 0.28 + 0.5), sy2 = sy + 0.85 * Math.sin(tSec * 0.24);
      const tsg2 = ectx.createRadialGradient(sx2, sy2, 0.15, sx2, sy2, 1.95);
      tsg2.addColorStop(0.00, `rgba(12, 11, 10, ${0.34 * sunStrength})`);
      tsg2.addColorStop(1.00, "rgba(12, 11, 10, 0)");
      ectx.fillStyle = tsg2;
      ectx.beginPath(); ectx.arc(sx2, sy2, 1.95, 0, Math.PI * 2); ectx.fill();
    }

    // Constantly moving, clear animated dappled tree shadows & sunlight pools on the exterior ground
    {
      const dapCount = IS_LITE_DEVICE ? 16 : 30;
      for (let i = 0; i < dapCount; i++) {
        const ang = i * 2.39996;
        const bx = -14.5 + ((i * 4.37) % 27.5);
        const by = -8.0 + ((i * 3.13) % 16.5);
        const ox = Math.sin(tSec * (0.36 + (i % 4) * 0.08) + ang) * 0.45;
        const oy = Math.cos(tSec * (0.30 + (i % 3) * 0.09) + ang * 1.3) * 0.38;
        const rad = 0.95 + (i % 4) * 0.36;
        const breathe = 0.76 + 0.24 * Math.sin(tSec * 0.52 + i * 0.9);
        const sg = ectx.createRadialGradient(bx + ox, by + oy, 0.08, bx + ox, by + oy, rad);
        sg.addColorStop(0.0, `rgba(14, 13, 12, ${(0.28 * sunStrength * breathe).toFixed(3)})`);
        sg.addColorStop(0.6, `rgba(14, 13, 12, ${(0.12 * sunStrength * breathe).toFixed(3)})`);
        sg.addColorStop(1.0, "rgba(14, 13, 12, 0)");
        ectx.fillStyle = sg;
        ectx.beginPath(); ectx.arc(bx + ox, by + oy, rad, 0, Math.PI * 2); ectx.fill();
      }
      ectx.save();
      ectx.globalCompositeOperation = "screen";
      for (let i = 0; i < dapCount; i++) {
        const ang = i * 1.91 + 0.7;
        const bx = -14.0 + ((i * 5.19) % 27.0);
        const by = -7.5 + ((i * 2.71) % 16.0);
        const ox = Math.cos(tSec * (0.44 + (i % 5) * 0.07) + ang) * 0.38;
        const oy = Math.sin(tSec * (0.38 + (i % 4) * 0.08) + ang * 1.2) * 0.34;
        const rad = 0.58 + (i % 3) * 0.30;
        const shimmer = 0.62 + 0.38 * Math.sin(tSec * (0.68 + (i % 3) * 0.18) + i * 1.7);
        const dg = ectx.createRadialGradient(bx + ox, by + oy, 0.04, bx + ox, by + oy, rad);
        dg.addColorStop(0.0, rgba(sunColor, 0.24 * sunStrength * shimmer));
        dg.addColorStop(0.55, rgba(sunColor, 0.09 * sunStrength * shimmer));
        dg.addColorStop(1.0, rgba(sunColor, 0));
        ectx.fillStyle = dg;
        ectx.beginPath(); ectx.arc(bx + ox, by + oy, rad, 0, Math.PI * 2); ectx.fill();
      }
      ectx.restore();
    }
    ectx.restore();
  }

  const extDayAtten = 1 - 0.28 * dayFac;
  for (const r of state.rooms) {
    if (r.interior || r.curBright <= 0.004) continue;
    const col = [r.curR * 0.96, r.curG * 0.96, r.curB * 0.96];
    let ptWeight = 0;
    for (const f of r.fixtures) if (f.curBright > 0.004) ptWeight += f.curBright * f.pts.length;
    const densityScale = 1 / Math.pow(Math.max(1, ptWeight), 0.34);

    ectx.save();
    ectx.globalCompositeOperation = "lighter";

    if (r.id === "Front_Porch") {
      ectx.fillStyle = rgba(col, 0.14 * r.curBright * extDayAtten);
      ectx.fillRect(-8.30, -1.32, 2.15, 2.40);
      const dg = ectx.createRadialGradient(-7.15, -1.35, 0.2, -7.8, -2.8, 4.8);
      dg.addColorStop(0, rgba(col, 0.18 * r.curBright * extDayAtten));
      dg.addColorStop(1, rgba(col, 0));
      ectx.fillStyle = dg;
      ectx.fillRect(-13.5, -7.15, 7.35, 5.75);
    } else if (r.id === "Backyard_Patio") {
      ectx.fillStyle = rgba(col, 0.12 * r.curBright * extDayAtten);
      ectx.fillRect(1.50, -1.20, 2.04, 4.78);
      ectx.fillStyle = rgba(col, 0.15 * r.curBright * extDayAtten);
      ectx.fillRect(3.54, -0.36, 3.65, 7.80);
    }

    for (const f of r.fixtures) {
      if (f.curBright <= 0.004) continue;
      const gain = f.curBright * densityScale * extDayAtten;
      const fCol = richLightRgb(f.curR, f.curG, f.curB);
      for (const [lx, ly, rad] of f.pts) {
        const effRad = rad * lerp(1.12, 0.78, dayFac);
        const g = ectx.createRadialGradient(lx, ly, 0.04, lx, ly, effRad);
        g.addColorStop(0.00, rgba(fCol, 0.72 * gain));
        g.addColorStop(0.28, rgba(fCol, 0.40 * gain));
        g.addColorStop(0.58, rgba(fCol, 0.16 * gain));
        g.addColorStop(0.82, rgba(fCol, 0.045 * gain));
        g.addColorStop(1.00, rgba(fCol, 0));
        ectx.fillStyle = g;
        ectx.beginPath(); ectx.arc(lx, ly, effRad, 0, Math.PI * 2); ectx.fill();
      }
    }
    ectx.restore();
  }

  if (state.camera.spotlightGlow > 0.005) {
    const sg = state.camera.spotlightGlow * (1 - 0.30 * dayFac);
    const { x: cx0, y: cy0, angleRad } = state.camera;
    const range = 6.2;
    const spread = 0.52;
    ectx.save();
    ectx.globalCompositeOperation = "screen";
    const grad = ectx.createRadialGradient(cx0, cy0, 0.15, cx0, cy0, range);
    grad.addColorStop(0.00, `rgba(235, 246, 255, ${0.82 * sg})`);
    grad.addColorStop(0.45, `rgba(210, 232, 255, ${0.38 * sg})`);
    grad.addColorStop(1.00, "rgba(210, 232, 255, 0)");
    ectx.fillStyle = grad;
    ectx.beginPath();
    ectx.moveTo(cx0, cy0);
    ectx.arc(cx0, cy0, range, angleRad - spread, angleRad + spread);
    ectx.closePath();
    ectx.fill();
    ectx.restore();
  }

  const frontWater = state.sprinklers.some(z => z.on && z.area === "front");
  const backWater = state.sprinklers.some(z => z.on && z.area === "back");
  if (frontWater || backWater) {
    const tSec = performance.now() * 0.001;
    ectx.save();
    ectx.globalCompositeOperation = "screen";
    const sprayPts = [];
    if (frontWater) sprayPts.push([-14.2, 4.6, 2.8], [-10.2, 0.8, 2.5]);
    if (backWater)  sprayPts.push([7.8, 3.6, 3.2], [8.5, 6.2, 2.8]);
    for (let i = 0; i < sprayPts.length; i++) {
      const [sx, sy, sr] = sprayPts[i];
      const pulse = 0.72 + 0.28 * Math.sin(tSec * 4.2 + i * 1.7);
      const sg = ectx.createRadialGradient(sx, sy, 0.1, sx, sy, sr * pulse);
      sg.addColorStop(0.0, `rgba(96, 198, 255, ${0.42 * pulse})`);
      sg.addColorStop(0.55, `rgba(72, 168, 255, ${0.18 * pulse})`);
      sg.addColorStop(1.0, "rgba(72, 168, 255, 0)");
      ectx.fillStyle = sg;
      ectx.beginPath(); ectx.arc(sx, sy, sr, 0, Math.PI * 2); ectx.fill();
    }
    ectx.restore();
  }
  ectx.restore();

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(extCanvas, 0, 0, view.vw, view.vh);
  ctx.restore();

  // Subtle frosted-glass veil + micro-grain over everything outside the house footprint
  ctx.save();
  ctx.fillStyle = dayFac > 0.35
    ? `rgba(255, 250, 240, ${0.10 * dayFac})`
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

  // Crisp exterior details cross-fade in ONLY when user clicks outside the house!
  if (state.exteriorFocusAlpha > 0.01) {
    drawExteriorDetails(ctx, state.exteriorFocusAlpha);
  }

  const floorDay = isRainMode
    ? [78, 82, 86]
    : mixRgb([90, 80, 68], [116, 106, 92], middayBoost);
  const floorWarm = mixRgb(floorDay, mixRgb([112, 82, 56], [126, 72, 42], isEvening), goldenFac * 0.38 + sunsetPeak * 0.30);
  const floorBase = mixRgb([13, 15, 20], floorWarm, dayFac);
  for (const r of state.rooms) {
    // (existing room animations)
    if (!r.interior) continue;
    const [x0, y0, x1, y1] = r.rect;
    // Rooms with warm lights on get a genuinely cozy warm floor background instead of clinical dark slate
    let roomFloor = floorBase;
    if (r.curBright > 0.005) {
      const warmth = clamp((r.curR - r.curB) / 145, 0, 1);
      const warmTarget = mixRgb(
        [34, 24, 16],
        [r.curR * 0.24, r.curG * 0.17, r.curB * 0.10],
        0.55
      );
      const coolTarget = [r.curR * 0.14, r.curG * 0.15, r.curB * 0.17];
      const litTarget = mixRgb(coolTarget, warmTarget, warmth);
      const lift = clamp(r.curBright * (0.28 + 0.56 * warmth), 0, 0.82) * (1 - 0.52 * dayFac);
      roomFloor = mixRgb(floorBase, litTarget, lift);
    }
    // Closed garage has no windows -> stays noticeably darker when lights are off (even during daytime!)
    if (r.id === "Garage") {
      const closedFac = 1 - state.garageOpenAlpha;
      const darkGarageBase = mixRgb([7, 8, 11], [28, 28, 30], dayFac);
      roomFloor = mixRgb(roomFloor, darkGarageBase, closedFac * (1 - clamp(r.curBright * 1.35, 0, 1)));
    }
    ctx.save();
    traceRoomPath(ctx, r);
    ctx.fillStyle = rgba(roomFloor, 1);
    ctx.fill();
    ctx.clip();
    drawRoomAmbientOcclusion(ctx, x0, y0, x1, y1, 0.72, 0.34 + 0.08 * dayFac);
    // When the garage door is open during the day, soft daylight floods in from the west driveway threshold
    if (r.id === "Garage" && state.garageOpenAlpha > 0.02 && dayFac > 0.05) {
      const dg = ctx.createLinearGradient(-6.15, -4.10, -0.30, -4.10);
      dg.addColorStop(0.0, rgba(floorWarm, 0.55 * state.garageOpenAlpha * dayFac));
      dg.addColorStop(0.55, rgba(floorWarm, 0.22 * state.garageOpenAlpha * dayFac));
      dg.addColorStop(1.0, rgba(floorWarm, 0));
      ctx.fillStyle = dg;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    ctx.restore();
  }

  // Architectural Closets between Primary Bedroom & Bathroom 1 (top -> Primary Bed, bottom -> Hallway)
  {
    const closetFloor = mixRgb([11, 13, 17], [84, 74, 62], dayFac);
    ctx.fillStyle = rgba(closetFloor, 1);
    ctx.fillRect(-6.15, 4.72, 1.20, 2.78);
    // Subtle closet shelf/rod lines
    ctx.strokeStyle = rgba(mixRgb([42, 54, 78], [116, 104, 88], dayFac), 0.55);
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.moveTo(-5.55, 6.26); ctx.lineTo(-5.55, 7.34); // Top closet hanging rod
    ctx.moveTo(-5.98, 5.42); ctx.lineTo(-5.12, 5.42); // Bottom hall closet shelf
    ctx.stroke();

    // Bathroom 1 top-right corner: Bedroom 2 Closet ([-2.05, 6.05, -1.05, 7.50])
    ctx.fillStyle = rgba(closetFloor, 1);
    ctx.fillRect(-2.05, 6.05, 1.00, 1.45);
    ctx.beginPath();
    ctx.moveTo(-1.55, 6.22); ctx.lineTo(-1.55, 7.34);
    ctx.stroke();

    // Bathroom 1 bottom-right corner: Shower stall ([-2.05, 4.72, -1.05, 6.05])
    ctx.fillStyle = rgba(mixRgb([26, 38, 64], [108, 102, 92], dayFac), 0.92);
    ctx.fillRect(-2.02, 4.75, 0.94, 1.28);
    // Shower drain
    ctx.strokeStyle = rgba(mixRgb([58, 72, 98], [76, 70, 62], dayFac), 0.75);
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.arc(-1.55, 5.38, 0.11, 0, Math.PI * 2);
    ctx.stroke();

    // Kitchen upper-left pantry / closet ([5.65, -4.65, 7.25, -3.80])
    ctx.fillStyle = rgba(closetFloor, 1);
    ctx.fillRect(5.65, -4.65, 1.60, 0.85);
    ctx.strokeStyle = rgba(mixRgb([42, 54, 78], [116, 104, 88], dayFac), 0.55);
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.moveTo(5.82, -4.18); ctx.lineTo(7.08, -4.18);
    ctx.stroke();
  }

  // Living Room area rug
  ctx.fillStyle = rgba(mixRgb([32, 38, 49], [108, 96, 80], dayFac), 0.86);
  drawRoundedRect(ctx, -4.65, -0.35, 4.10, 3.05, 0.10);
  ctx.fill();

  // Window-mullion sunbeams + warm sunlight bounce light (GI) inside sunlit rooms
  const roomSunBounce = {};
  let activeBeamLen = 0;
  if (sunVisible && sunStrength > 0.03) {
    // Low sun -> long sweeping beams (up to 5.8m); High midday sun -> short tight sill beams (~0.7-0.9m)
    const beamLen = clamp(2.2 / Math.max(0.24, Math.tan(Math.max(8, elVis) * Math.PI / 180)), 0.68, 5.8);
    activeBeamLen = beamLen;
    let bounceColor = mixRgb(mixRgb([255, 150, 62], [255, 96, 28], isEvening), [255, 232, 192], smoothstep(8, 48, elVis));
    bounceColor = mixRgb(bounceColor, [255, 86, 22], sunsetPeak * 0.55);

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
      traceRoomPath(ctx, rm);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      // Gentle room-wide warm GI lift (brighter overhead at midday)
      ctx.fillStyle = rgba(bounceColor, (0.14 + 0.09 * middayBoost) * bAmt);
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      // Soft radial bounce glow radiating from the sunlit floor patch
      const bg = ctx.createRadialGradient(bx, by, 0.2, bx, by, bRad);
      bg.addColorStop(0.0, rgba(bounceColor, (0.20 + 0.08 * middayBoost) * bAmt));
      bg.addColorStop(0.55, rgba(bounceColor, 0.09 * bAmt));
      bg.addColorStop(1.0, rgba(bounceColor, 0));
      ctx.fillStyle = bg;
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      ctx.restore();
    }

    // 2. Soft-Shadow Progressive Sunbeams (crisp at window mullions, softening & widening progressively as they stretch across the floor!)
    const activeSunApertures = [...WINDOWS];
    if (state.garageOpenAlpha > 0.05) {
      activeSunApertures.push({
        room: "Garage", side: "W", x0: -6.15, y0: -6.35, x1: -6.15, y1: -1.85,
        panes: 1, alphaMul: state.garageOpenAlpha,
      });
    }
    const rayLen = Math.max(1e-5, Math.hypot(rayX, rayY));
    const perpX = -rayY / rayLen, perpY = rayX / rayLen;
    const sunSlices = IS_LITE_DEVICE
      ? [
          { spread: 0.24, len: 1.18, a: 0.14 },
          { spread: 0.14, len: 1.10, a: 0.18 },
          { spread: 0.06, len: 1.04, a: 0.22 },
          { spread: 0.01, len: 1.00, a: 0.24 },
        ]
      : [
          { spread: 0.28, len: 1.24, a: 0.085 },
          { spread: 0.20, len: 1.16, a: 0.105 },
          { spread: 0.13, len: 1.10, a: 0.125 },
          { spread: 0.07, len: 1.05, a: 0.145 },
          { spread: 0.03, len: 1.02, a: 0.160 },
          { spread: 0.00, len: 1.00, a: 0.170 },
        ];

    for (const w of activeSunApertures) {
      const inward =
        (w.side === "E" && rayX < -0.08) ||
        (w.side === "W" && rayX >  0.08) ||
        (w.side === "N" && rayY < -0.08) ||
        (w.side === "S" && rayY >  0.08);
      if (!inward) continue;
      const rm = state.rooms.find(r => r.id === w.room);
      if (!rm) continue;
      const [rx0, ry0, rx1, ry1] = rm.rect;
      const aMul = typeof w.alphaMul === "number" ? w.alphaMul : 1.0;

      ctx.save();
      traceRoomPath(ctx, rm);
      ctx.clip();
      const dx = rayX * beamLen, dy = rayY * beamLen;

      const halo = ctx.createLinearGradient(w.x0, w.y0, w.x0 + dx * 1.45, w.y0 + dy * 1.45);
      halo.addColorStop(0, rgba(sunColor, 0.22 * sunStrength * aMul));
      halo.addColorStop(1, rgba(sunColor, 0));
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = halo;
      ctx.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);

      const panes = w.panes || 3, gap = panes > 1 ? 0.055 : 0;
      // Tangent unit vector along the window sill so outward penumbra expands symmetrically from both jambs
      const wLen = Math.max(0.1, Math.hypot(w.x1 - w.x0, w.y1 - w.y0));
      const wtx = (w.x1 - w.x0) / wLen, wty = (w.y1 - w.y0) / wLen;
      const sideSign = ((wtx * perpX + wty * perpY) >= 0) ? 1 : -1;

      for (let p = 0; p < panes; p++) {
        const t0 = p / panes + gap * 0.5, t1 = (p + 1) / panes - gap * 0.5;
        const px0 = lerp(w.x0, w.x1, t0), py0 = lerp(w.y0, w.y1, t0);
        const px1 = lerp(w.x0, w.x1, t1), py1 = lerp(w.y0, w.y1, t1);

        for (const sl of sunSlices) {
          const sdx = dx * sl.len, sdy = dy * sl.len;
          const pen = beamLen * sl.spread * sideSign;
          const fx0 = px0 + sdx - perpX * pen;
          const fy0 = py0 + sdy - perpY * pen;
          const fx1 = px1 + sdx + perpX * pen;
          const fy1 = py1 + sdy + perpY * pen;

          const grad = ctx.createLinearGradient(px0, py0, px0 + sdx, py0 + sdy);
          grad.addColorStop(0.00, rgba(sunColor, sl.a * 1.15 * sunStrength * aMul));
          grad.addColorStop(0.45, rgba(sunColor, sl.a * 0.52 * sunStrength * aMul));
          grad.addColorStop(0.80, rgba(sunColor, sl.a * 0.16 * sunStrength * aMul));
          grad.addColorStop(1.00, rgba(sunColor, 0));
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(px0, py0);
          ctx.lineTo(px1, py1);
          ctx.lineTo(fx1, fy1);
          ctx.lineTo(fx0, fy0);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // Area-Light Ray-Traced Soft Shadows (models each light with a physical soft radius!)
  const furnFill = mixRgb([36, 42, 54], [116, 104, 88], dayFac);
  const furnTop  = mixRgb([48, 56, 71], [134, 120, 102], dayFac);
  const furnEdge = mixRgb([16, 19, 25], [68, 58, 46], dayFac);

  // Project a furniture rectangle away from a 3D area light (lx, ly, lz) with soft physical radius
  const drawRayShadowFromPoint = (f, lx, ly, lz, weight, lightRadius = 0.38) => {
    const fz = f.z || 0.65;
    const fcx = f.x + f.w * 0.5, fcy = f.y + f.h * 0.5;
    const dist = Math.hypot(fcx - lx, fcy - ly);
    // Physical shadow projection factor: taller furniture & lower light -> longer shadow
    const heightDenom = Math.max(0.24, lz - fz);
    const projRatio = clamp(fz / heightDenom, 0.10, 1.95);
    const maxExt = clamp(projRatio * Math.max(0.55, dist * 0.82), 0.14, 2.85);
    // True area-light penumbra spread: grows with lightRadius * (shadowLength / lightDistance)
    const penumbraSpread = clamp(lightRadius * (maxExt / Math.max(0.55, dist)) * 0.95 + 0.08, 0.08, 0.58);

    const corners = [
      [f.x, f.y], [f.x + f.w, f.y],
      [f.x + f.w, f.y + f.h], [f.x, f.y + f.h],
    ];
    const farPts = corners.map(([cx, cy]) => {
      const vx = cx - lx, vy = cy - ly;
      const d = Math.max(0.18, Math.hypot(vx, vy));
      const ext = Math.min(maxExt, d * projRatio);
      return [cx + (vx / d) * ext, cy + (vy / d) * ext];
    });

    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const hull = (pts) => {
      const s = pts.slice().sort((a, b) => a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]);
      const lo = [], hi = [];
      for (const p of s) {
        while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
        lo.push(p);
      }
      for (let i = s.length - 1; i >= 0; i--) {
        const p = s[i];
        while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop();
        hi.push(p);
      }
      lo.pop(); hi.pop();
      return lo.concat(hi);
    };

    // Area-light penumbra slices (4 smooth slices on Silk/Echo Show, 8 on desktop)
    const slices = IS_LITE_DEVICE ? [
      { t: 1.15, pad: penumbraSpread * 1.10, a: 0.055 * weight },
      { t: 0.80, pad: penumbraSpread * 0.58, a: 0.090 * weight },
      { t: 0.45, pad: penumbraSpread * 0.22, a: 0.145 * weight },
      { t: 0.14, pad: 0.020,                 a: 0.210 * weight },
    ] : [
      { t: 1.24, pad: penumbraSpread * 1.32, a: 0.022 * weight },
      { t: 1.08, pad: penumbraSpread * 1.02, a: 0.032 * weight },
      { t: 0.92, pad: penumbraSpread * 0.76, a: 0.044 * weight },
      { t: 0.75, pad: penumbraSpread * 0.54, a: 0.058 * weight },
      { t: 0.58, pad: penumbraSpread * 0.34, a: 0.074 * weight },
      { t: 0.40, pad: penumbraSpread * 0.18, a: 0.095 * weight },
      { t: 0.24, pad: penumbraSpread * 0.07, a: 0.125 * weight },
      { t: 0.10, pad: 0.018,                 a: 0.165 * weight },
    ];
    for (const sl of slices) {
      const polyPts = [];
      for (let i = 0; i < 4; i++) {
        const [cx, cy] = corners[i];
        const px = lerp(cx, farPts[i][0], sl.t);
        const py = lerp(cy, farPts[i][1], sl.t);
        const ox = (px - fcx), oy = (py - fcy);
        const od = Math.max(0.01, Math.hypot(ox, oy));
        polyPts.push([cx, cy], [px + (ox / od) * sl.pad, py + (oy / od) * sl.pad]);
      }
      const h = hull(polyPts);
      if (h.length < 3) continue;
      ctx.fillStyle = `rgba(2, 4, 10, ${sl.a})`;
      ctx.beginPath();
      ctx.moveTo(h[0][0], h[0][1]);
      for (let i = 1; i < h.length; i++) ctx.lineTo(h[i][0], h[i][1]);
      ctx.closePath();
      ctx.fill();
    }
  };

  // Per-room visibility factor: dims icon/furniture contrast in darkened rooms (and closed unlit garage!)
  const getRoomVis = (roomId) => {
    const rm = state.rooms.find(r => r.id === roomId);
    let lit = roomId === "Garage" ? (dayFac * state.garageOpenAlpha) : dayFac;
    if (rm) {
      let maxFx = 0;
      for (const fx of rm.fixtures) {
        if (fx.curBright > maxFx) maxFx = fx.curBright;
      }
      lit = Math.max(lit, clamp(maxFx * 1.15, 0, 1));
    }
    if (roomId === "Living_Room" && state.christmasGlow > 0.05) {
      lit = Math.max(lit, state.christmasGlow * 0.48);
    }
    return clamp(lit, 0, 1);
  };

  for (const f of FURNITURE) {
    const rm = state.rooms.find(r => r.id === f.room);
    const vis = getRoomVis(f.room);
    const fcx = f.x + f.w * 0.5, fcy = f.y + f.h * 0.5;

    ctx.save();
    if (rm) {
      traceRoomPath(ctx, rm);
      ctx.clip();
    }

    // Gather strongest active lights in this room (up to 3) for multi-light ray-traced shadows
    const activeLights = [];
    if (rm) {
      for (const fx of rm.fixtures) {
        if (fx.curBright <= 0.03 || !fx.pts || !fx.pts.length) continue;
        const lz = typeof fx.z === "number" ? fx.z : 2.4;
        for (const [lx, ly, rad] of fx.pts) {
          const d = Math.hypot(fcx - lx, fcy - ly);
          const influence = fx.curBright * clamp(1 - d / Math.max(1.5, (rad || 3.0) * 1.45), 0.12, 1.0);
          activeLights.push({ lx, ly, lz, influence });
        }
      }
      activeLights.sort((a, b) => b.influence - a.influence);
    }

    if (activeLights.length > 0) {
      const topLights = activeLights.slice(0, 3);
      const norm = 1 / Math.pow(topLights.length, 0.45);
      for (const L of topLights) {
        drawRayShadowFromPoint(f, L.lx, L.ly, L.lz, L.influence * norm);
      }
    } else if (sunVisible && sunStrength > 0.08 && rm && roomSunBounce[rm.id]) {
      // Only cast directional sunlight shadows if direct sun is actually reaching this furniture near the window beam!
      const sb = roomSunBounce[rm.id];
      const distFromWin = Math.hypot(fcx - sb.wx, fcy - sb.wy);
      const directHit = clamp(1 - (distFromWin - activeBeamLen * 0.65) / Math.max(1.2, activeBeamLen * 0.75), 0, 1);
      if (directHit > 0.15) {
        const sunDist = 14.0;
        const sunZ = Math.max(1.2, Math.tan(Math.max(8, elVis) * Math.PI / 180) * sunDist);
        drawRayShadowFromPoint(f, fcx - rayX * sunDist, fcy - rayY * sunDist, sunZ, 0.62 * sunStrength * sb.weight * directHit, 0.28);
      } else {
        // Indirect bounce light only -> very small, soft ambient contact shadow
        ctx.fillStyle = `rgba(0, 0, 0, ${0.14 + 0.08 * dayFac})`;
        drawRoundedRect(ctx, f.x - 0.045, f.y - 0.045, f.w + 0.09, f.h + 0.09, f.r + 0.045);
        ctx.fill();
      }
    } else {
      // Unlit / bounce-only room -> very small, tight soft contact shadow
      ctx.fillStyle = `rgba(0, 0, 0, ${lerp(0.05, 0.16, vis) + 0.06 * dayFac})`;
      drawRoundedRect(ctx, f.x - 0.04, f.y - 0.04, f.w + 0.08, f.h + 0.08, f.r + 0.04);
      ctx.fill();
    }

    // Directional top shading on the furniture piece facing the dominant light
    let gx0 = f.x, gy0 = f.y, gx1 = f.x + f.w, gy1 = f.y + f.h;
    if (activeLights.length > 0) {
      const L0 = activeLights[0];
      const vx = fcx - L0.lx, vy = fcy - L0.ly;
      const vd = Math.max(0.1, Math.hypot(vx, vy));
      const nx = vx / vd, ny = vy / vd;
      gx0 = fcx - nx * f.w * 0.55; gy0 = fcy - ny * f.h * 0.55;
      gx1 = fcx + nx * f.w * 0.55; gy1 = fcy + ny * f.h * 0.55;
    }
    const fTopCol = mixRgb(floorBase, furnTop, lerp(0.16, 1.0, vis));
    const fFillCol = mixRgb(floorBase, furnFill, lerp(0.14, 1.0, vis));
    const fg = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
    fg.addColorStop(0, rgba(fTopCol, 1));
    fg.addColorStop(1, rgba(fFillCol, 1));
    ctx.fillStyle = fg; ctx.strokeStyle = rgba(furnEdge, lerp(0.10, 0.62, vis)); ctx.lineWidth = 0.04;
    drawRoundedRect(ctx, f.x, f.y, f.w, f.h, f.r);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  {
    const diningVis = getRoomVis("Dining_Room");
    ctx.save();
    ctx.globalAlpha = lerp(0.16, 1.0, diningVis);
    const drawRoundFurn = (cx, cy, rad) => {
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.beginPath(); ctx.arc(cx + 0.06, cy - 0.06, rad + 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgba(furnTop, 1);
      ctx.strokeStyle = rgba(furnEdge, 0.58); ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    };
    for (let a = 0; a < 4; a++) {
      const ang = a * Math.PI / 2 + Math.PI / 4;
      drawRoundFurn(SCENE_PROPS.diningTable.x + Math.cos(ang) * 1.05, SCENE_PROPS.diningTable.y + Math.sin(ang) * 1.05, 0.24);
    }
    drawRoundFurn(SCENE_PROPS.diningTable.x, SCENE_PROPS.diningTable.y, 0.82);
    ctx.restore();
  }

  // Washer & Dryer in upper-right Kitchen / Laundry alcove (below Bathroom 2)
  {
    const wdUnits = SCENE_PROPS.washerDryer;
    const kitchenVis = getRoomVis("Kitchen");
    for (const u of wdUnits) {
      ctx.save();
      ctx.globalAlpha = lerp(0.16, 1.0, kitchenVis);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      drawRoundedRect(ctx, u.x + 0.04, u.y - 0.04, u.w + 0.04, u.h + 0.04, 0.09);
      ctx.fill();
      ctx.fillStyle = rgba(mixRgb([48, 62, 90], [148, 140, 128], dayFac), 1);
      ctx.strokeStyle = rgba(furnEdge, 0.68);
      ctx.lineWidth = 0.04;
      drawRoundedRect(ctx, u.x, u.y, u.w, u.h, 0.08);
      ctx.fill(); ctx.stroke();
      // Top-down drum / lid ring + control panel strip
      ctx.strokeStyle = rgba(mixRgb([88, 108, 142], [92, 84, 74], dayFac), 0.72);
      ctx.lineWidth = 0.032;
      ctx.beginPath();
      ctx.arc(u.x + u.w * 0.56, u.y + u.h * 0.50, 0.19, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = rgba(furnEdge, 0.50);
      ctx.fillRect(u.x + 0.06, u.y + 0.10, 0.08, u.h - 0.20);
      ctx.restore();
    }
  }

  // Playroom Computer Desk monitor & chair detail (bottom-right of Playroom / Bedroom_3)
  {
    ctx.save();
    ctx.globalAlpha = lerp(0.16, 1.0, getRoomVis("Bedroom_3"));
    ctx.fillStyle = rgba(mixRgb([18, 28, 46], [54, 62, 72], dayFac), 0.92);
    drawRoundedRect(ctx, 5.88, -3.62, 0.82, 0.12, 0.04); ctx.fill(); // Ultrawide monitor
    ctx.fillStyle = rgba(mixRgb([34, 48, 76], [96, 88, 78], dayFac), 0.88);
    drawRoundedRect(ctx, 6.02, -3.36, 0.52, 0.16, 0.04); ctx.fill(); // Keyboard
    ctx.fillStyle = rgba(furnTop, 0.95);
    ctx.strokeStyle = rgba(furnEdge, 0.62); ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.arc(6.28, -2.82, 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); // Desk chair
    ctx.restore();
  }

  // Boys Room Drum Set in the bottom-right corner (clean, minimal neutral silhouette — no distracting gold cymbals)
  {
    const dx = SCENE_PROPS.drumSet.x, dy = SCENE_PROPS.drumSet.y;
    const drumCol = mixRgb([44, 52, 68], [122, 114, 102], dayFac);
    const drumHi  = mixRgb([56, 66, 84], [142, 134, 122], dayFac);
    ctx.save();
    ctx.globalAlpha = lerp(0.16, 1.0, getRoomVis("Bedroom_2"));
    ctx.strokeStyle = rgba(furnEdge, 0.62); ctx.lineWidth = 0.036;
    // Bass drum
    ctx.fillStyle = rgba(drumCol, 0.94);
    drawRoundedRect(ctx, dx - 0.26, dy - 0.16, 0.52, 0.32, 0.12); ctx.fill(); ctx.stroke();
    // Simple neutral toms & snare
    const drums = [
      [dx - 0.30, dy + 0.16, 0.15],
      [dx + 0.00, dy + 0.14, 0.14],
      [dx + 0.30, dy - 0.06, 0.18],
    ];
    for (const [cx, cy, rad] of drums) {
      ctx.fillStyle = rgba(drumHi, 0.94);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Subtle neutral cymbals (matching furniture tone, no gold)
    const cymbals = [
      [dx - 0.42, dy - 0.10, 0.16],
      [dx + 0.36, dy + 0.20, 0.18],
    ];
    for (const [cx, cy, rad] of cymbals) {
      ctx.fillStyle = rgba(drumCol, 0.72);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    // Drum throne
    ctx.fillStyle = rgba(mixRgb([28, 34, 46], [86, 78, 70], dayFac), 0.92);
    ctx.beginPath(); ctx.arc(dx - 0.02, dy + 0.46, 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Top-Down SUV parked on the Driveway (shown when Reolink camera sees a vehicle, fades out when clear)
  if (state.camera.carAlpha > 0.01) {
    const sx = SCENE_PROPS.suv.x, sy = SCENE_PROPS.suv.y;
    const sw = 4.15, sh = 1.90;
    ctx.save();
    ctx.globalAlpha = state.camera.carAlpha;
    ctx.translate(sx, sy);

    // Soft under-car shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
    drawRoundedRect(ctx, -sw * 0.5 + 0.08, -sh * 0.5 - 0.10, sw + 0.14, sh + 0.14, 0.44);
    ctx.fill();

    // Side mirrors (facing East / Right toward garage)
    ctx.fillStyle = rgba(mixRgb([42, 56, 84], [116, 112, 106], dayFac), 1);
    drawRoundedRect(ctx, 0.50,  sh * 0.5 - 0.04, 0.28, 0.20, 0.06); ctx.fill();
    drawRoundedRect(ctx, 0.50, -sh * 0.5 - 0.16, 0.28, 0.20, 0.06); ctx.fill();

    // SUV body shell
    const bodyG = ctx.createLinearGradient(-sw * 0.5, -sh * 0.5, sw * 0.5, sh * 0.5);
    bodyG.addColorStop(0, rgba(mixRgb([38, 50, 74], [108, 104, 98], dayFac), 1));
    bodyG.addColorStop(1, rgba(mixRgb([52, 68, 98], [134, 130, 124], dayFac), 1));
    ctx.fillStyle = bodyG;
    ctx.strokeStyle = rgba(mixRgb([88, 110, 148], [68, 62, 54], dayFac), 0.72);
    ctx.lineWidth = 0.045;
    drawRoundedRect(ctx, -sw * 0.5, -sh * 0.5, sw, sh, 0.42);
    ctx.fill();
    ctx.stroke();

    // Windshield (front = right side) & Rear window (left side)
    ctx.fillStyle = rgba(mixRgb([18, 28, 46], [56, 66, 78], dayFac), 0.90);
    drawRoundedRect(ctx,  0.38, -sh * 0.38, 0.64, sh * 0.76, 0.16); ctx.fill(); // Windshield
    drawRoundedRect(ctx, -1.72, -sh * 0.35, 0.46, sh * 0.70, 0.14); ctx.fill(); // Rear glass

    // Roof + panoramic glass moonroof + roof rails
    ctx.fillStyle = rgba(mixRgb([44, 58, 86], [120, 116, 110], dayFac), 0.96);
    drawRoundedRect(ctx, -1.28, -sh * 0.34, 1.72, sh * 0.68, 0.16); ctx.fill();
    ctx.fillStyle = rgba(mixRgb([22, 34, 56], [66, 76, 88], dayFac), 0.75);
    drawRoundedRect(ctx, -0.78, -sh * 0.24, 0.96, sh * 0.48, 0.10); ctx.fill();

    ctx.strokeStyle = rgba(mixRgb([96, 118, 152], [178, 174, 168], dayFac), 0.55);
    ctx.lineWidth = 0.035;
    ctx.beginPath();
    ctx.moveTo(-1.22,  sh * 0.31); ctx.lineTo(0.36,  sh * 0.31);
    ctx.moveTo(-1.22, -sh * 0.31); ctx.lineTo(0.36, -sh * 0.31);
    ctx.stroke();

    // Subtle headlights (right) & taillights (left)
    ctx.fillStyle = rgba([220, 236, 255], 0.52);
    drawRoundedRect(ctx,  sw * 0.5 - 0.15,  sh * 0.22, 0.12, 0.36, 0.05); ctx.fill();
    drawRoundedRect(ctx,  sw * 0.5 - 0.15, -sh * 0.22 - 0.36, 0.12, 0.36, 0.05); ctx.fill();
    ctx.fillStyle = rgba([215, 72, 72], 0.55);
    drawRoundedRect(ctx, -sw * 0.5 + 0.03,  sh * 0.22, 0.11, 0.34, 0.04); ctx.fill();
    drawRoundedRect(ctx, -sw * 0.5 + 0.03, -sh * 0.22 - 0.34, 0.11, 0.34, 0.04); ctx.fill();
    ctx.restore();
  }

  // Garage Contents: 2 Motorcycles, 1 Large Trike, and Storage Boxes (neutral monochrome clay palette)
  {
    const garageVis = getRoomVis("Garage");
    ctx.save();
    ctx.globalAlpha = lerp(0.16, 1.0, garageVis);
    const monoBody  = mixRgb([46, 56, 74], [122, 118, 112], dayFac);
    const monoMid   = mixRgb([36, 44, 60], [100, 96, 90], dayFac);
    const monoDark  = mixRgb([24, 30, 42], [74, 70, 66], dayFac);
    const monoTrim  = mixRgb([96, 108, 128], [164, 160, 154], dayFac);

    const drawMotorcycle = (mx, my) => {
      ctx.save();
      ctx.translate(mx, my);
      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      drawRoundedRect(ctx, -1.12, -0.34, 2.28, 0.62, 0.24); ctx.fill();
      // Front & rear tires
      ctx.fillStyle = rgba(monoDark, 0.96);
      drawRoundedRect(ctx, -1.14, -0.11, 0.54, 0.22, 0.09); ctx.fill();
      drawRoundedRect(ctx,  0.54, -0.14, 0.58, 0.28, 0.10); ctx.fill();
      // Exhaust pipe
      ctx.strokeStyle = rgba(monoTrim, 0.65);
      ctx.lineWidth = 0.055;
      ctx.beginPath(); ctx.moveTo(-0.05, -0.22); ctx.lineTo(0.86, -0.22); ctx.stroke();
      // Frame & saddle
      ctx.fillStyle = rgba(monoMid, 0.96);
      drawRoundedRect(ctx, -0.58, -0.18, 1.30, 0.36, 0.14); ctx.fill();
      // Fuel tank (monochrome)
      ctx.fillStyle = rgba(monoBody, 0.96);
      ctx.strokeStyle = rgba(furnEdge, 0.65); ctx.lineWidth = 0.035;
      drawRoundedRect(ctx, -0.52, -0.22, 0.56, 0.44, 0.18); ctx.fill(); ctx.stroke();
      // Handlebars
      ctx.strokeStyle = rgba(monoTrim, 0.85);
      ctx.lineWidth = 0.065; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.74, -0.44); ctx.quadraticCurveTo(-0.84, 0, -0.74, 0.44);
      ctx.stroke();
      // Headlight
      ctx.fillStyle = rgba(monoTrim, 0.85);
      ctx.beginPath(); ctx.arc(-0.92, 0, 0.085, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };

    // Motorcycle #1 (upper) & Motorcycle #2 (middle)
    drawMotorcycle(SCENE_PROPS.motos[0].x, SCENE_PROPS.motos[0].y);
    drawMotorcycle(SCENE_PROPS.motos[1].x, SCENE_PROPS.motos[1].y);

    // Large Trike (neutral monochrome)
    {
      const tx = SCENE_PROPS.trike.x, ty = SCENE_PROPS.trike.y;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = "rgba(0, 0, 0, 0.30)";
      drawRoundedRect(ctx, -1.32, -0.78, 2.74, 1.48, 0.34); ctx.fill();
      ctx.fillStyle = rgba(monoDark, 0.96);
      drawRoundedRect(ctx, -1.36, -0.14, 0.58, 0.28, 0.10); ctx.fill();
      drawRoundedRect(ctx,  0.48,  0.42, 0.68, 0.30, 0.10); ctx.fill();
      drawRoundedRect(ctx,  0.48, -0.72, 0.68, 0.30, 0.10); ctx.fill();
      ctx.fillStyle = rgba(monoBody, 0.96);
      ctx.strokeStyle = rgba(furnEdge, 0.65); ctx.lineWidth = 0.04;
      drawRoundedRect(ctx, 0.24, -0.66, 0.98, 1.32, 0.24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(monoMid, 0.96);
      drawRoundedRect(ctx, -0.62, -0.26, 1.15, 0.52, 0.18); ctx.fill();
      ctx.fillStyle = rgba(monoBody, 0.96);
      drawRoundedRect(ctx, -0.72, -0.28, 0.60, 0.56, 0.20); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgba(monoTrim, 0.85);
      ctx.lineWidth = 0.075; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.88, -0.54); ctx.quadraticCurveTo(-1.02, 0, -0.88, 0.54);
      ctx.stroke();
      ctx.fillStyle = rgba(monoTrim, 0.85);
      ctx.beginPath(); ctx.arc(-1.10, 0, 0.10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Garage Storage Boxes (neutral monochrome, draggable in Admin Mode)
    const boxes = SCENE_PROPS.boxes;
    for (const [bx, by, bw, bh] of boxes) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.20)";
      drawRoundedRect(ctx, bx + 0.04, by - 0.04, bw + 0.04, bh + 0.04, 0.05); ctx.fill();
      ctx.fillStyle = rgba(monoBody, 0.92);
      ctx.strokeStyle = rgba(furnEdge, 0.68);
      ctx.lineWidth = 0.035;
      drawRoundedRect(ctx, bx, by, bw, bh, 0.05); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgba(monoTrim, 0.36);
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.moveTo(bx + 0.06, by + bh * 0.5); ctx.lineTo(bx + bw - 0.06, by + bh * 0.5);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Per-Fixture High-Impact Filmic Interior Lighting (brighter, smooth screen roll-off)
  const dayAtten = 1 - 0.14 * dayFac;
  const nowSec = performance.now() * 0.001;
  for (const r of state.rooms) {
    // (existing room animations)
    if (!r.interior || r.curBright <= 0.004) continue;
    const [x0, y0, x1, y1] = r.rect;
    const col = richLightRgb(r.curR, r.curG, r.curB);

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
    const densityScale = 1 / Math.pow(Math.max(1, lampWeight), 0.36);

    ctx.save();
    traceRoomPath(ctx, r);
    ctx.clip();
    ctx.globalCompositeOperation = "lighter";

    // No artificial flat room-wide brightening — let the actual lights alone illuminate the room!

    for (const f of r.fixtures) {
      if (f.curBright <= 0.004) continue;

      if (f.kind === "tv") {
        // Directional TV light cone: visible crisp-ish screen cone near the TV, then softening & falling off smoothly!
        const [tx, ty] = f.pts[0];
        const tvPalette = [
          [78, 152, 240],  // Cinema blue
          [110, 198, 212], // Soft teal
          [220, 156, 104], // Warm drama amber
          [156, 122, 232], // Evening violet
          [198, 130, 168], // Soft rose
        ];
        const cyclePos = (nowSec * 0.14) % tvPalette.length;
        const cIdx0 = Math.floor(cyclePos);
        const cIdx1 = (cIdx0 + 1) % tvPalette.length;
        const cFrac = smoothstep(0, 1, cyclePos - cIdx0);
        const tvCol = mixRgb(tvPalette[cIdx0], tvPalette[cIdx1], cFrac);
        // Lively multi-frequency TV playback flicker (scene cuts + rapid brightness modulation)
        const sceneCut = Math.sin(nowSec * 0.85) * Math.sin(nowSec * 2.3 + 0.7);
        const rapidFlicker =
          0.22 * Math.sin(nowSec * 5.8) +
          0.14 * Math.sin(nowSec * 11.3 + 1.4) +
          0.09 * Math.sin(nowSec * 17.7 + 2.6);
        const breathe = clamp(0.74 + 0.24 * sceneCut + rapidFlicker, 0.32, 1.26);
        const tvGain = f.curBright * breathe * dayAtten;

        ctx.save();
        ctx.globalCompositeOperation = "screen";
        // 6 progressive directional frustum slices: tight screen cone near TV -> wide soft feathered falloff
        const halfScreen = 0.62;
        const tvSlices = [
          { len: 2.35, spread: 1.55, a: 0.055 },
          { len: 2.05, spread: 1.24, a: 0.075 },
          { len: 1.72, spread: 0.96, a: 0.095 },
          { len: 1.40, spread: 0.72, a: 0.120 },
          { len: 1.08, spread: 0.50, a: 0.155 },
          { len: 0.76, spread: 0.30, a: 0.210 },
        ];
        for (const sl of tvSlices) {
          const g = ctx.createLinearGradient(tx, ty - 0.02, tx, ty + sl.len);
          g.addColorStop(0.00, rgba(tvCol, sl.a * tvGain));
          g.addColorStop(0.45, rgba(tvCol, sl.a * 0.55 * tvGain));
          g.addColorStop(1.00, rgba(tvCol, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(tx - halfScreen, ty - 0.02);
          ctx.lineTo(tx + halfScreen, ty - 0.02);
          ctx.lineTo(tx + halfScreen + sl.spread, ty + sl.len);
          ctx.lineTo(tx - halfScreen - sl.spread, ty + sl.len);
          ctx.closePath();
          ctx.fill();
        }

        // Crisp glowing TV screen bar on the media wall
        ctx.strokeStyle = rgba(mixRgb(tvCol, [245, 250, 255], 0.48), 0.88 * tvGain);
        ctx.lineWidth = 0.09;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx - halfScreen, ty - 0.04);
        ctx.lineTo(tx + halfScreen, ty - 0.04);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (f.kind === "colorful_strings" && f.strand) {
        // Kids Colorful String Lights along Bedroom 2 wall!
        const [sx0, sy0, sx1, sy1, count, gx, gy] = f.strand;
        const kidCols = [
          [255, 82, 130], [255, 198, 56], [64, 230, 152], [72, 186, 255], [196, 114, 255],
        ];
        const fgain = f.curBright * dayAtten;
        const glowR = (f.pts[0] && f.pts[0][2]) ? f.pts[0][2] : 3.0;
        const fglow = ctx.createRadialGradient(gx, gy, 0.08, gx, gy, glowR);
        fglow.addColorStop(0.00, rgba([255, 178, 224], 0.34 * fgain));
        fglow.addColorStop(0.50, rgba([132, 192, 255], 0.16 * fgain));
        fglow.addColorStop(1.00, rgba([132, 192, 255], 0));
        ctx.fillStyle = fglow;
        ctx.beginPath(); ctx.arc(gx, gy, glowR, 0, Math.PI * 2); ctx.fill();

        for (let i = 0; i < count; i++) {
          const t = count > 1 ? i / (count - 1) : 0.5;
          const bx = lerp(sx0, sx1, t) - Math.sin(t * Math.PI * 3) * 0.06;
          const by = lerp(sy0, sy1, t);
          const col = kidCols[i % kidCols.length];
          const tw = 0.72 + 0.28 * Math.sin(nowSec * 3.2 + i * 1.15);
          const bg = ctx.createRadialGradient(bx, by, 0.015, bx, by, 0.36);
          bg.addColorStop(0, rgba(col, 0.90 * tw * f.curBright));
          bg.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(bx, by, 0.36, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = rgba(col, 0.96 * f.curBright);
          ctx.beginPath(); ctx.arc(bx, by, 0.062, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgba([255, 252, 245], 0.92 * tw * f.curBright);
          ctx.beginPath(); ctx.arc(bx, by, 0.028, 0, Math.PI * 2); ctx.fill();
        }
        continue;
      }

      if (f.kind === "fairy" && f.strand) {
        // Subtle, richly saturated twinkling fairy-light strand
        const [sx0, sy0, sx1, sy1, count, gx, gy] = f.strand;
        const fCol = richLightRgb(f.curR, f.curG, f.curB);
        const fgain = f.curBright * dayAtten;

        ctx.save();
        ctx.globalCompositeOperation = "screen";

        // Soft saturated radial glow radiating into the room from the fairy strand
        const glowR = (f.pts[0] && f.pts[0][2]) ? f.pts[0][2] : 2.1;
        const fglow = ctx.createRadialGradient(gx, gy, 0.08, gx, gy, glowR);
        fglow.addColorStop(0.00, rgba(fCol, 0.17 * fgain));
        fglow.addColorStop(0.45, rgba(fCol, 0.065 * fgain));
        fglow.addColorStop(1.00, rgba(fCol, 0));
        ctx.fillStyle = fglow;
        ctx.beginPath(); ctx.arc(gx, gy, glowR, 0, Math.PI * 2); ctx.fill();

        // Delicate twinkling saturated fairy bulbs along the strand
        for (let i = 0; i < count; i++) {
          const t = count > 1 ? i / (count - 1) : 0.5;
          const bx = lerp(sx0, sx1, t);
          const by = lerp(sy0, sy1, t) + Math.sin(t * Math.PI * 3) * 0.04;
          const tw = 0.65 + 0.35 * Math.sin(nowSec * 4.0 + i * 1.37 + sx0);
          const bg = ctx.createRadialGradient(bx, by, 0.01, bx, by, 0.16);
          bg.addColorStop(0, rgba(fCol, 0.42 * tw * f.curBright));
          bg.addColorStop(1, rgba(fCol, 0));
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(bx, by, 0.16, 0, Math.PI * 2); ctx.fill();

          ctx.fillStyle = rgba(mixRgb(fCol, [255, 236, 190], 0.35), 0.72 * tw * f.curBright);
          ctx.beginPath(); ctx.arc(bx, by, 0.030, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        continue;
      }

      const gain = f.curBright * densityScale * dayAtten;
      const fCol = richLightRgb(f.curR, f.curG, f.curB);
      const pureCol = [f.curR, f.curG, f.curB];
      for (const [lx, ly, rad] of f.pts) {
        const effRad = rad * lerp(1.24, 0.76, dayFac);
        const g = ctx.createRadialGradient(lx, ly, 0.03, lx, ly, effRad);
        g.addColorStop(0.00, rgba(fCol, 0.80 * gain));
        g.addColorStop(0.22, rgba(fCol, 0.50 * gain));
        g.addColorStop(0.48, rgba(fCol, 0.24 * gain));
        g.addColorStop(0.76, rgba(fCol, 0.075 * gain));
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

  // Crisp unblurred exterior fixtures: Backyard String Lights (catenary wires + Edison bulbs) & source dots
  for (const r of state.rooms) {
    // (existing room animations)
    if (r.interior) continue;
    for (const f of r.fixtures) {
      if (f.kind === "string_lights" && Array.isArray(f.strands)) {
        const lit = f.curBright;
        const wireCol = lit > 0.02
          ? mixRgb([56, 62, 76], [92, 74, 52], Math.min(1, lit))
          : (dayFac > 0.35 ? [72, 66, 58] : [64, 68, 76]);
        const wireAlpha = lit > 0.02 ? 0.72 : (dayFac > 0.35 ? 0.16 : 0.11);

        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = rgba(wireCol, wireAlpha);
        ctx.lineWidth = 0.032;

        // Draw draped catenary wires
        for (const [x0, y0, x1, y1, , sagX, sagY] of f.strands) {
          const mx = 0.5 * (x0 + x1) + (sagX || 0);
          const my = 0.5 * (y0 + y1) + (sagY || -0.24);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(mx, my, x1, y1);
          ctx.stroke();
        }

        // Draw Edison bulbs along each catenary strand (subtle glass dots when off, warm glowing globes when on)
        let bIdx = 0;
        const bulbCol = [f.curR, f.curG, f.curB];
        for (const [x0, y0, x1, y1, count, sagX, sagY] of f.strands) {
          const n = Math.max(2, count || 8);
          const mx = 0.5 * (x0 + x1) + (sagX || 0);
          const my = 0.5 * (y0 + y1) + (sagY || -0.24);
          for (let i = 1; i < n; i++) {
            const t = i / n;
            const omt = 1 - t;
            const bx = omt * omt * x0 + 2 * omt * t * mx + t * t * x1;
            const by = omt * omt * y0 + 2 * omt * t * my + t * t * y1;

            if (lit > 0.004) {
              const shimmer = 0.90 + 0.10 * Math.sin(nowSec * 2.1 + bIdx * 1.13);
              const glowGain = lit * shimmer * (1 - 0.24 * dayFac);

              ctx.save();
              ctx.globalCompositeOperation = "screen";
              const haloR = 0.46;
              const bg = ctx.createRadialGradient(bx, by, 0.015, bx, by, haloR);
              bg.addColorStop(0.00, rgba(bulbCol, 0.88 * glowGain));
              bg.addColorStop(0.42, rgba(bulbCol, 0.34 * glowGain));
              bg.addColorStop(1.00, rgba(bulbCol, 0));
              ctx.fillStyle = bg;
              ctx.beginPath(); ctx.arc(bx, by, haloR, 0, Math.PI * 2); ctx.fill();
              ctx.restore();

              ctx.fillStyle = rgba(bulbCol, 0.96 * Math.min(1, lit * 1.2));
              ctx.beginPath(); ctx.arc(bx, by, 0.072, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = rgba([255, 249, 232], 0.96 * shimmer * Math.min(1, lit * 1.2));
              ctx.beginPath(); ctx.arc(bx, by, 0.034, 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillStyle = dayFac > 0.35 ? "rgba(88, 80, 70, 0.18)" : "rgba(96, 102, 114, 0.14)";
              ctx.beginPath(); ctx.arc(bx, by, 0.032, 0, Math.PI * 2); ctx.fill();
            }
            bIdx++;
          }
        }
        ctx.restore();
        continue;
      }

      if (r.curBright <= 0.004 || f.curBright <= 0.004) continue;
      ctx.fillStyle = rgba([f.curR, f.curG, f.curB], 0.96 * Math.min(1, f.curBright * 1.4));
      for (const [lx, ly] of f.pts) {
        ctx.beginPath();
        ctx.arc(lx, ly, 0.095, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Shared 2D Ray-Traced Aperture Light Shaft Renderer (sharp at window/door edges, progressively softening with falloff!)
  const drawRayApertureSpill = (x0, y0, x1, y1, nx, ny, srcRoom, maxLen, gainMul) => {
    const amx = 0.5 * (x0 + x1), amy = 0.5 * (y0 + y1);
    // Tangent vector along aperture (so outward fan expands symmetrically)
    const apLen = Math.max(0.2, Math.hypot(x1 - x0, y1 - y0));
    const tx = (x1 - x0) / apLen, ty = (y1 - y0) / apLen;

    // Collect strongest active lights inside srcRoom that sit behind this opening
    const lights = [];
    for (const fx of srcRoom.fixtures) {
      if (fx.curBright <= 0.03 || !fx.pts || !fx.pts.length) continue;
      if (fx.kind === "fairy" || fx.kind === "tv") continue;
      const lCol = richLightRgb(fx.curR, fx.curG, fx.curB);
      for (const [lx, ly, rad] of fx.pts) {
        const vx = amx - lx, vy = amy - ly;
        const proj = vx * nx + vy * ny;
        if (proj <= 0.08) continue;
        const d = Math.hypot(vx, vy);
        const reach = Math.max(2.0, (rad || 3.2) * 1.45);
        if (d > reach) continue;
        const weight = fx.curBright * clamp(1 - d / reach, 0.14, 1.0) * clamp(proj / d, 0.25, 1.0);
        lights.push({ lx, ly, col: lCol, weight, d });
      }
    }
    if (!lights.length) return;
    lights.sort((a, b) => b.weight - a.weight);
    const topL = lights.slice(0, 3);
    const norm = 1 / Math.pow(topL.length, 0.42);

    // 6 progressive area-light penumbra frustum slices: sharp exit at frame -> soft wide falloff
    const slices = [
      { lMul: 1.12, fan: 0.44, a: 0.042 },
      { lMul: 0.96, fan: 0.32, a: 0.060 },
      { lMul: 0.80, fan: 0.21, a: 0.082 },
      { lMul: 0.64, fan: 0.12, a: 0.108 },
      { lMul: 0.48, fan: 0.05, a: 0.140 },
      { lMul: 0.30, fan: 0.01, a: 0.175 },
    ];

    for (const L of topL) {
      // Exact ray directions from light (lx, ly) through both aperture edges (x0,y0) and (x1,y1)
      let d0x = x0 - L.lx, d0y = y0 - L.ly;
      let d1x = x1 - L.lx, d1y = y1 - L.ly;
      const n0 = Math.max(0.15, Math.hypot(d0x, d0y));
      const n1 = Math.max(0.15, Math.hypot(d1x, d1y));
      d0x /= n0; d0y /= n0;
      d1x /= n1; d1y /= n1;

      const avgX = 0.5 * (d0x + d1x), avgY = 0.5 * (d0y + d1y);
      const avgN = Math.max(0.1, Math.hypot(avgX, avgY));
      const dirX = avgX / avgN, dirY = avgY / avgN;
      const gWeight = L.weight * norm * gainMul;

      for (const sl of slices) {
        const len = maxLen * sl.lMul;
        const spread = sl.fan * (0.6 + 0.4 * clamp(1.8 / Math.max(0.5, L.d), 0.5, 2.0));
        // Far corners follow exact rays from light through jambs, plus area-light penumbra fan!
        const fx0 = x0 + d0x * len - tx * spread;
        const fy0 = y0 + d0y * len - ty * spread;
        const fx1 = x1 + d1x * len + tx * spread;
        const fy1 = y1 + d1y * len + ty * spread;

        const grad = ctx.createLinearGradient(amx, amy, amx + dirX * len, amy + dirY * len);
        grad.addColorStop(0.00, rgba(L.col, sl.a * gWeight));
        grad.addColorStop(0.45, rgba(L.col, sl.a * 0.48 * gWeight));
        grad.addColorStop(1.00, rgba(L.col, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.lineTo(fx1, fy1);
        ctx.lineTo(fx0, fy0);
        ctx.closePath();
        ctx.fill();
      }
    }
  };

  // Ray-Traced Exterior Window Light Bleed (strictly clipped outside all interior rooms so it never leaks into Garage/Nook!)
  {
    const winNightAtten = 1 - 0.55 * dayFac;
    ctx.save();
    // Exclude every interior room using evenodd clipping so exterior window bleed can never shine inside another room
    ctx.beginPath();
    ctx.rect(-24, -24, 48, 48);
    for (const ir of state.rooms) {
      if (!ir.interior) continue;
      if (Array.isArray(ir.poly) && ir.poly.length >= 3) {
        ctx.moveTo(ir.poly[0][0], ir.poly[0][1]);
        for (let k = 1; k < ir.poly.length; k++) ctx.lineTo(ir.poly[k][0], ir.poly[k][1]);
        ctx.closePath();
      } else {
        const [rx0, ry0, rx1, ry1] = ir.rect;
        ctx.rect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      }
    }
    ctx.clip("evenodd");

    for (const w of WINDOWS) {
      const rm = state.rooms.find(r => r.id === w.room);
      if (!rm || rm.curBright <= 0.03) continue;
      const outX = w.side === "E" ? 1 : (w.side === "W" ? -1 : 0);
      const outY = w.side === "N" ? 1 : (w.side === "S" ? -1 : 0);
      const wLen = Math.hypot(w.x1 - w.x0, w.y1 - w.y0);
      const maxSpill = clamp(1.6 + wLen * 0.55, 1.8, 3.2);

      ctx.save();
      // Clip strictly to the exterior half-plane outside this window
      ctx.beginPath();
      if (outX === 1)       ctx.rect(w.x0, w.y0 - maxSpill * 1.4, maxSpill * 1.6, (w.y1 - w.y0) + maxSpill * 2.8);
      else if (outX === -1) ctx.rect(w.x0 - maxSpill * 1.6, w.y0 - maxSpill * 1.4, maxSpill * 1.6, (w.y1 - w.y0) + maxSpill * 2.8);
      else if (outY === 1)  ctx.rect(w.x0 - maxSpill * 1.4, w.y0, (w.x1 - w.x0) + maxSpill * 2.8, maxSpill * 1.6);
      else                  ctx.rect(w.x0 - maxSpill * 1.4, w.y0 - maxSpill * 1.6, (w.x1 - w.x0) + maxSpill * 2.8, maxSpill * 1.6);
      ctx.clip();
      ctx.globalCompositeOperation = "lighter";
      drawRayApertureSpill(w.x0, w.y0, w.x1, w.y1, outX, outY, rm, maxSpill, 0.92 * winNightAtten);
      ctx.restore();
    }
    ctx.restore();
  }

  // Ray-Traced Open-Doorway Light Spill (both artificial lights AND daylight/sunlight bounce bleeding into adjacent rooms like the Hallway!)
  for (const p of PORTALS) {
    const src = state.rooms.find(r => r.id === p.from);
    const dst = state.rooms.find(r => r.id === p.to);
    if (!src || !dst) continue;

    // 1. Artificial light spill from fixtures in src room
    if (src.curBright > 0.04) {
      const spillGain = dayAtten * (1 - 0.38 * dst.curBright);
      if (spillGain > 0.02) {
        ctx.save();
        traceRoomPath(ctx, dst);
        ctx.clip();
        ctx.globalCompositeOperation = "lighter";
        drawRayApertureSpill(p.x0, p.y0, p.x1, p.y1, p.nx, p.ny, src, 2.85, 0.95 * spillGain);
        ctx.restore();
      }
    }

    // 2. Daylight & sunlit room bounce bleed through open walkways (e.g. bright Living Room -> Hallway!)
    const srcSun = roomSunBounce[src.id];
    const dstSun = roomSunBounce[dst.id];
    const srcHasWin = WINDOWS.some(w => w.room === src.id);
    const dstHasWin = WINDOWS.some(w => w.room === dst.id);
    const srcDayEnergy = (srcSun ? srcSun.weight * sunStrength * 1.15 : 0) + (srcHasWin ? dayFac * 0.42 : 0);
    const dstDayEnergy = (dstSun ? dstSun.weight * sunStrength : 0) + (dstHasWin ? dayFac * 0.32 : 0);
    const dayDiff = clamp(srcDayEnergy - dstDayEnergy * 0.55, 0, 1.15);
    if (dayDiff > 0.06) {
      const amx = 0.5 * (p.x0 + p.x1), amy = 0.5 * (p.y0 + p.y1);
      const bleedLen = 2.65;
      const bleedCol = sunVisible && sunStrength > 0.05 ? mixRgb(floorWarm, sunColor, 0.42) : floorWarm;
      const apLen = Math.max(0.2, Math.hypot(p.x1 - p.x0, p.y1 - p.y0));
      const tx = (p.x1 - p.x0) / apLen, ty = (p.y1 - p.y0) / apLen;

      ctx.save();
      traceRoomPath(ctx, dst);
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      // Soft progressive daylight fan bleeding through the open walkway into the adjacent room
      const slices = [
        { spread: 1.10, len: 1.00, a: 0.11 },
        { spread: 0.62, len: 0.82, a: 0.14 },
        { spread: 0.24, len: 0.64, a: 0.16 },
      ];
      for (const sl of slices) {
        const len = bleedLen * sl.len;
        const fx0 = p.x0 + p.nx * len - tx * sl.spread;
        const fy0 = p.y0 + p.ny * len - ty * sl.spread;
        const fx1 = p.x1 + p.nx * len + tx * sl.spread;
        const fy1 = p.y1 + p.ny * len + ty * sl.spread;
        const grad = ctx.createLinearGradient(amx, amy, amx + p.nx * len, amy + p.ny * len);
        grad.addColorStop(0.00, rgba(bleedCol, sl.a * dayDiff));
        grad.addColorStop(0.55, rgba(bleedCol, sl.a * 0.45 * dayDiff));
        grad.addColorStop(1.00, rgba(bleedCol, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(p.x0, p.y0);
        ctx.lineTo(p.x1, p.y1);
        ctx.lineTo(fx1, fy1);
        ctx.lineTo(fx0, fy0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 3D Beveled Architectural Cut-Walls & Window Glazing (50% desaturated night blue)
  const wallDark = mixRgb([12, 14, 19], [38, 32, 26], dayFac);
  const wallRim  = mixRgb([50, 56, 68], [96, 84, 70], dayFac);
  ctx.strokeStyle = rgba(wallDark, 1);
  ctx.lineWidth = 0.22; ctx.lineJoin = "miter";
  for (const r of state.rooms) {
    // (existing room animations)
    if (!r.interior) continue;
    traceRoomPath(ctx, r);
    ctx.stroke();
  }
  // Closet & Shower interior partition walls
  ctx.strokeRect(-6.15, 6.10, 1.20, 1.40); // Primary Bed closet
  ctx.strokeRect(-6.15, 4.72, 1.20, 1.38); // Hallway closet
  ctx.strokeRect(-2.05, 6.05, 1.00, 1.45); // Bedroom 2 closet
  ctx.strokeRect(-2.05, 4.72, 1.00, 1.33); // Bathroom 1 shower
  ctx.strokeRect( 5.65,-4.65, 1.60, 0.85); // Kitchen pantry closet

  ctx.strokeStyle = rgba(wallRim, 0.58);
  ctx.lineWidth = 0.04;
  for (const r of state.rooms) {
    // (existing room animations)
    if (!r.interior) continue;
    traceRoomPath(ctx, r);
    ctx.stroke();
  }
  ctx.strokeRect(-6.15, 6.10, 1.20, 1.40);
  ctx.strokeRect(-6.15, 4.72, 1.20, 1.38);
  ctx.strokeRect(-2.05, 6.05, 1.00, 1.45);
  ctx.strokeRect(-2.05, 4.72, 1.00, 1.33);
  ctx.strokeRect( 5.65,-4.65, 1.60, 0.85);

  ctx.strokeStyle = rgba(floorBase, 0.92);
  ctx.lineWidth = 0.24;
  for (const p of PORTALS) {
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
  }
  // Closet & shower doorway openings
  const closetOpenings = [
    [-6.15, 6.38, -6.15, 7.22], // Top closet -> Primary Bedroom
    [-5.92, 4.72, -5.18, 4.72], // Bottom closet -> Hallway
    [-1.05, 6.32, -1.05, 7.22], // Bedroom 2 closet -> Bedroom 2
    [-2.05, 5.02, -2.05, 5.78], // Shower glass entry -> Bathroom 1
    [ 6.05,-4.65,  6.85,-4.65], // Kitchen pantry closet door
  ];
  for (const [ox0, oy0, ox1, oy1] of closetOpenings) {
    ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(ox1, oy1); ctx.stroke();
  }
  // Garage Door (west wall x = -6.15, y: -6.35 .. -1.85) + Interactive Open/Closed Switch Pill inside Garage
  {
    const gOpen = state.garageOpenAlpha;
    ctx.save();
    if (gOpen > 0.02) {
      // Open garage threshold opening
      ctx.strokeStyle = rgba(floorBase, 0.94 * gOpen);
      ctx.lineWidth = 0.28;
      ctx.beginPath(); ctx.moveTo(-6.15, -6.35); ctx.lineTo(-6.15, -1.85); ctx.stroke();
      // Subtle dashed overhead door track marks when open
      ctx.strokeStyle = rgba(wallRim, 0.30 * gOpen);
      ctx.lineWidth = 0.035;
      ctx.setLineDash([0.16, 0.14]);
      ctx.beginPath();
      ctx.moveTo(-6.15, -6.35); ctx.lineTo(-4.45, -6.35);
      ctx.moveTo(-6.15, -1.85); ctx.lineTo(-4.45, -1.85);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (gOpen < 0.98) {
      // Closed sectional garage door strip
      ctx.strokeStyle = rgba(mixRgb([34, 38, 46], [88, 80, 70], dayFac), 0.90 * (1 - gOpen));
      ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.moveTo(-6.15, -6.35); ctx.lineTo(-6.15, -1.85); ctx.stroke();
    }

    // Subtle interactive Garage Door switch pill right inside the garage door (-5.42, -4.10)
    const sx = -5.42, sy = -4.10;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(1, -1); // upright text in world coords
    const pillBg = state.garageOpen
      ? "rgba(86, 176, 128, 0.28)"
      : (dayFac > 0.35 ? "rgba(42, 38, 34, 0.42)" : "rgba(56, 60, 70, 0.44)");
    ctx.fillStyle = pillBg;
    drawRoundedRect(ctx, -0.58, -0.22, 1.16, 0.44, 0.16);
    ctx.fill();
    ctx.fillStyle = state.garageOpen ? "rgba(182, 248, 210, 0.92)" : "rgba(218, 224, 236, 0.72)";
    ctx.font = "600 0.21px 'Outfit', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.garageOpen ? "OPEN" : "CLOSED", 0, 0.01);
    ctx.restore();
    ctx.restore();
  }

  // Subtle architectural windows (matching doorway restraint, no bright blue strip)
  ctx.strokeStyle = rgba(mixRgb(floorBase, wallRim, 0.25), 0.92);
  ctx.lineWidth = 0.16;
  for (const w of WINDOWS) {
    ctx.beginPath(); ctx.moveTo(w.x0, w.y0); ctx.lineTo(w.x1, w.y1); ctx.stroke();
  }
  ctx.strokeStyle = rgba(wallRim, 0.55);
  ctx.lineWidth = 0.035;
  for (const w of WINDOWS) {
    ctx.beginPath(); ctx.moveTo(w.x0, w.y0); ctx.lineTo(w.x1, w.y1); ctx.stroke();
  }

  // Architectural Front Roof Overhang (Porch & Garage eave line x: -8.30 .. -6.15, y: -7.05 .. 1.08)
  {
    ctx.save();
    const overhangFill = mixRgb([20, 24, 34], [84, 74, 62], dayFac);
    ctx.fillStyle = rgba(overhangFill, 0.80);
    ctx.fillRect(-8.30, -7.05, 2.15, 8.13);
    ctx.strokeStyle = rgba(wallRim, 0.78);
    ctx.lineWidth = 0.06;
    ctx.setLineDash([0.22, 0.14]);
    ctx.beginPath();
    ctx.moveTo(-6.15, 1.08);
    ctx.lineTo(-8.30, 1.08);
    ctx.lineTo(-8.30, -7.05);
    ctx.lineTo(-6.15, -7.05);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Christmas Tree (always visible silhouette at (-0.78, -0.58) so it can be clicked ON/OFF independently of Living Room!)
  {
    const cg = state.christmasGlow;
    const tx = -0.78, ty = -0.58;
    const xmasCols = [
      [232, 44, 24],   // Vintage Warm C9 Red
      [54, 178, 52],   // Vintage Warm Pine Green
      [246, 168, 28],  // Warm Incandescent Gold
      [38, 126, 214],  // Vintage Warm Cobalt Blue
      [238, 102, 26],  // Warm Vintage C9 Orange
    ];

    const lr = state.rooms.find(r => r.id === "Living_Room");
    ctx.save();
    if (lr && cg > 0.005) {
      const [lx0, ly0, lx1, ly1] = lr.rect;
      ctx.beginPath(); ctx.rect(lx0, ly0, lx1 - lx0, ly1 - ly0); ctx.clip();

      // Multicolor directional glow lobes radiating from the Christmas tree (richly saturated, lower brightness)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let ci = 0; ci < xmasCols.length; ci++) {
        const ang = (ci / xmasCols.length) * Math.PI * 2 + nowSec * 0.28;
        const ox = tx + Math.cos(ang) * 0.54;
        const oy = ty + Math.sin(ang) * 0.54;
        const pulse = 0.78 + 0.22 * Math.sin(nowSec * 2.2 + ci * 1.4);
        const cRad = 2.15;
        const cgLobe = ctx.createRadialGradient(ox, oy, 0.06, ox, oy, cRad);
        cgLobe.addColorStop(0.00, rgba(xmasCols[ci], 0.18 * pulse * cg * dayAtten));
        cgLobe.addColorStop(0.45, rgba(xmasCols[ci], 0.07 * pulse * cg * dayAtten));
        cgLobe.addColorStop(1.00, rgba(xmasCols[ci], 0));
        ctx.fillStyle = cgLobe;
        ctx.beginPath(); ctx.arc(ox, oy, cRad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Tree drop shadow (always visible)
    ctx.fillStyle = `rgba(0, 0, 0, ${0.24 + 0.12 * cg})`;
    ctx.beginPath(); ctx.arc(tx + 0.07, ty - 0.07, 0.60, 0, Math.PI * 2); ctx.fill();

    // Layered scalloped evergreen boughs (dim evergreen when off, vibrant when lit)
    const treeVis = lerp(0.58, 1.0, cg);
    const drawBoughLayer = (rad, lobes, rot, fillRgb) => {
      ctx.fillStyle = rgba(fillRgb.map(v => v * treeVis), 0.96);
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

    // Twinkling multicolor lights & star topper on the Christmas tree (only when ON)
    if (cg > 0.005) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 14; i++) {
        const ring = i < 8 ? 0.41 : 0.24;
        const ang = (i < 8 ? (i / 8) : ((i - 8) / 6)) * Math.PI * 2 + (i < 8 ? 0.2 : 0.6);
        const bx = tx + Math.cos(ang) * ring;
        const by = ty + Math.sin(ang) * ring;
        const col = xmasCols[i % xmasCols.length];
        const tw = 0.68 + 0.32 * Math.sin(nowSec * 3.4 + i * 1.37);
        const bg = ctx.createRadialGradient(bx, by, 0.01, bx, by, 0.20);
        bg.addColorStop(0, rgba(col, 0.56 * tw * cg));
        bg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, by, 0.20, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = rgba(mixRgb(col, [255, 246, 230], 0.32), 0.78 * tw * cg);
        ctx.beginPath(); ctx.arc(bx, by, 0.038, 0, Math.PI * 2); ctx.fill();
      }
      // Glowing golden star topper
      const starGlow = ctx.createRadialGradient(tx, ty, 0.01, tx, ty, 0.23);
      starGlow.addColorStop(0, rgba([255, 196, 48], 0.68 * cg));
      starGlow.addColorStop(1, rgba([255, 160, 20], 0));
      ctx.fillStyle = starGlow;
      ctx.beginPath(); ctx.arc(tx, ty, 0.23, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = rgba([255, 224, 120], 0.84 * cg);
      ctx.beginPath(); ctx.arc(tx, ty, 0.060, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 2. Front-of-House Multicolor String Lights (independent Outdoor Christmas setting!)
    const ocg = state.christmasOutdoorGlow;
    if (ocg > 0.005) {
      const frontPoly = [
        [-11.98,  7.45], // Primary Bedroom NW corner
        [-11.98,  3.05], // Primary Bedroom SW corner
        [ -8.32,  3.05], // Front roof overhang NW eave (straight line down Foyer, Porch & Garage)
        [ -8.32, -7.05], // Front roof overhang SW corner
      ];
      // Build cumulative arc-length table for uniform bulb spacing around corners
      const cumLen = [0];
      for (let s = 1; s < frontPoly.length; s++) {
        cumLen.push(cumLen[s - 1] + Math.hypot(frontPoly[s][0] - frontPoly[s - 1][0], frontPoly[s][1] - frontPoly[s - 1][1]));
      }
      const totalLen = cumLen[cumLen.length - 1];
      const spacing = 0.46;
      const bulbCount = Math.max(2, Math.round(totalLen / spacing));

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let bulbIdx = 0; bulbIdx <= bulbCount; bulbIdx++) {
        const dist = (bulbIdx / bulbCount) * totalLen;
        let seg = 0;
        while (seg < cumLen.length - 2 && cumLen[seg + 1] < dist) seg++;
        const segLen = Math.max(1e-6, cumLen[seg + 1] - cumLen[seg]);
        const t = (dist - cumLen[seg]) / segLen;
        const bx = lerp(frontPoly[seg][0], frontPoly[seg + 1][0], t);
        const by = lerp(frontPoly[seg][1], frontPoly[seg + 1][1], t);

        const col = xmasCols[bulbIdx % xmasCols.length];
        const tw = 0.72 + 0.28 * Math.sin(nowSec * 2.9 + bulbIdx * 0.92);
        const haloR = 0.38;
        const g = ctx.createRadialGradient(bx, by, 0.015, bx, by, haloR);
        g.addColorStop(0.00, rgba(col, 0.42 * tw * ocg * (1 - 0.35 * dayFac)));
        g.addColorStop(0.45, rgba(col, 0.14 * tw * ocg * (1 - 0.35 * dayFac)));
        g.addColorStop(1.00, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, haloR, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = rgba(col, 0.86 * ocg);
        ctx.beginPath(); ctx.arc(bx, by, 0.056, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba(mixRgb(col, [255, 244, 224], 0.25), 0.68 * tw * ocg);
        ctx.beginPath(); ctx.arc(bx, by, 0.022, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  // Subtle Rain Effect outside the house when raining (day or night, strictly clipped outside interior rooms)
  if (isRainMode) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-24, -24, 48, 48);
    for (const ir of state.rooms) {
      if (!ir.interior) continue;
      if (Array.isArray(ir.poly) && ir.poly.length >= 3) {
        ctx.moveTo(ir.poly[0][0], ir.poly[0][1]);
        for (let k = 1; k < ir.poly.length; k++) ctx.lineTo(ir.poly[k][0], ir.poly[k][1]);
        ctx.closePath();
      } else {
        const [rx0, ry0, rx1, ry1] = ir.rect;
        ctx.rect(rx0, ry0, rx1 - rx0, ry1 - ry0);
      }
    }
    ctx.clip("evenodd");

    // Soft rain streaks
    const dropCount = IS_LITE_DEVICE ? 44 : 88;
    ctx.strokeStyle = dayFac > 0.35
      ? "rgba(215, 228, 242, 0.24)"
      : "rgba(176, 204, 238, 0.20)";
    ctx.lineWidth = 0.026;
    ctx.lineCap = "round";
    for (let i = 0; i < dropCount; i++) {
      const seed = i * 19.37;
      const speed = 5.4 + (i % 5) * 0.9;
      const phase = ((nowSec * speed + seed) % 20) / 20;
      const rx = -15.5 + ((i * 3.17 + phase * 2.2) % 29.0);
      const ry = 9.5 - phase * 19.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 0.14, ry - 0.56);
      ctx.stroke();
    }

    // Subtle expanding raindrop ripples on the yard/driveway/deck
    const rippleCount = IS_LITE_DEVICE ? 12 : 24;
    ctx.lineWidth = 0.022;
    for (let i = 0; i < rippleCount; i++) {
      const life = ((nowSec * 0.85 + i * 0.41) % 1);
      const rx = -14.2 + ((i * 5.73 + Math.floor(nowSec * 0.85 + i * 0.41) * 3.1) % 26.5);
      const ry = -7.8 + ((i * 4.19 + Math.floor(nowSec * 0.85 + i * 0.41) * 2.7) % 16.0);
      const rad = 0.06 + life * 0.36;
      const alpha = (1 - life) * (dayFac > 0.35 ? 0.20 : 0.16);
      ctx.strokeStyle = dayFac > 0.35
        ? `rgba(220, 232, 245, ${alpha.toFixed(3)})`
        : `rgba(176, 204, 238, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Front Yard Reolink Camera Icon + Subtle Viewing Cone (tappable on the floorplan!)
  {
    const camCfg = state.camera;
    const camOpen = state.openSheet === "camera";
    const coneRange = camOpen ? 4.4 : 3.2;
    const coneSpread = 0.48;
    const coneCol = camCfg.sirenActive
      ? [255, 82, 82]
      : (camOpen ? [118, 212, 255] : [132, 206, 255]);

    ctx.save();
    // Viewing FOV wedge
    const fovGrad = ctx.createRadialGradient(camCfg.x, camCfg.y, 0.08, camCfg.x, camCfg.y, coneRange);
    fovGrad.addColorStop(0.00, rgba(coneCol, camOpen ? 0.34 : 0.20));
    fovGrad.addColorStop(0.55, rgba(coneCol, camOpen ? 0.14 : 0.08));
    fovGrad.addColorStop(1.00, rgba(coneCol, 0));
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.moveTo(camCfg.x, camCfg.y);
    ctx.arc(camCfg.x, camCfg.y, coneRange, camCfg.angleRad - coneSpread, camCfg.angleRad + coneSpread);
    ctx.closePath();
    ctx.fill();

    // Clean minimal camera housing (no outline, no light-blue dot)
    ctx.save();
    ctx.translate(camCfg.x, camCfg.y);
    ctx.rotate(camCfg.angleRad);
    ctx.fillStyle = "rgba(12, 18, 30, 0.90)";
    drawRoundedRect(ctx, -0.22, -0.15, 0.42, 0.30, 0.08);
    ctx.fill();
    // Subtle dark lens barrel
    ctx.fillStyle = "rgba(32, 40, 56, 0.92)";
    ctx.beginPath();
    ctx.arc(0.18, 0, 0.065, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pulsing LIVE status LED on top of camera
    const ledPulse = 0.55 + 0.45 * Math.sin(nowSec * 3.8);
    ctx.fillStyle = rgba([255, 72, 66], 0.92 * ledPulse);
    ctx.beginPath();
    ctx.arc(camCfg.x - 0.02, camCfg.y + 0.02, 0.055, 0, Math.PI * 2);
    ctx.fill();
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

  // Full-Floorplan Interactive Admin Mode: draggable pins + height badges for EVERY light!
  if (state.adminMode) {
    for (const r of state.rooms) {
    // (existing room animations)
      for (let fi = 0; fi < r.fixtures.length; fi++) {
        const f = r.fixtures[fi];
        if (!f.pts || !f.pts.length) continue;
        const fz = typeof f.z === "number" ? f.z : 2.4;
        for (let pi = 0; pi < f.pts.length; pi++) {
          const [lx, ly] = f.pts[pi];
          const isSel = state.adminSel && state.adminSel.roomId === r.id && state.adminSel.fixIdx === fi && state.adminSel.ptIdx === pi;
          const isDragging = dragState.active && dragState.roomId === r.id && dragState.fixIdx === fi && dragState.ptIdx === pi;
          ctx.save();
          // Outer halo / ring
          ctx.fillStyle = isDragging ? "rgba(255, 255, 255, 0.36)" : (isSel ? "rgba(224, 145, 76, 0.34)" : "rgba(12, 18, 30, 0.68)");
          ctx.beginPath(); ctx.arc(lx, ly, isDragging ? 0.34 : (isSel ? 0.29 : 0.20), 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = isSel ? "#ffb36b" : "rgba(255, 255, 255, 0.68)";
          ctx.lineWidth = isSel ? 0.055 : 0.032;
          ctx.stroke();

          // Inner colored bulb dot
          ctx.fillStyle = f.on ? (f.hex || r.hex || "#ffd8a8") : "#8a96ae";
          ctx.beginPath(); ctx.arc(lx, ly, isSel ? 0.115 : 0.088, 0, Math.PI * 2); ctx.fill();

          // Height label pill right above selected pin (drawn upright in world coords!)
          if (isSel) {
            ctx.save();
            ctx.translate(lx, ly + 0.44);
            ctx.scale(1, -1);
            ctx.font = "700 0.24px 'Plus Jakarta Sans', sans-serif";
            const lbl = `${fz.toFixed(1)}m`;
            const tw = ctx.measureText(lbl).width + 0.22;
            ctx.fillStyle = "rgba(14, 18, 28, 0.88)";
            drawRoundedRect(ctx, -tw * 0.5, -0.17, tw, 0.32, 0.10);
            ctx.fill();
            ctx.fillStyle = "#ffcb8c";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(lbl, 0, 0);
            ctx.restore();
          }
          ctx.restore();
        }
      }
    }
  }

  // Subtle unlit marker dots for controllable OFF lights (very faint in darkened rooms)
  for (const r of state.rooms) {
    const rmVis = r.interior ? getRoomVis(r.id) : Math.max(dayFac, 0.45);
    const dotScale = lerp(0.38, 1.0, rmVis);
    for (const f of r.fixtures) {
      if (f.wallSwitchOnly || f.readOnly || f.kind === "string_lights" || f.curBright > 0.04) continue;
      for (const [lx, ly] of (f.pts || [])) {
        ctx.save();
        ctx.fillStyle = dayFac > 0.35
          ? `rgba(42, 36, 30, ${(0.28 * dotScale).toFixed(3)})`
          : `rgba(180, 198, 232, ${(0.22 * dotScale).toFixed(3)})`;
        ctx.strokeStyle = dayFac > 0.35
          ? `rgba(255, 250, 240, ${(0.40 * dotScale).toFixed(3)})`
          : `rgba(210, 224, 250, ${(0.30 * dotScale).toFixed(3)})`;
        ctx.lineWidth = 0.024;
        ctx.beginPath();
        ctx.arc(lx, ly, 0.085, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  if (lightTapPulse.alpha > 0.01) {
    ctx.save();
    ctx.strokeStyle = rgba(lightTapPulse.col, 0.85 * lightTapPulse.alpha);
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.arc(lightTapPulse.x, lightTapPulse.y, 0.14 + (1 - lightTapPulse.alpha) * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Single-tap brief flash rings (non-focused rooms)
  for (const r of state.rooms) {
    // (existing room animations)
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
let lastDrawMs = 0;

function animate(nowMs) {
  if (IS_LITE_DEVICE && (nowMs - lastDrawMs) < 38) {
    requestAnimationFrame(animate);
    return;
  }
  lastDrawMs = nowMs;
  const dt = Math.min(0.08, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  // Smooth horizontal <-> vertical orientation rotation & scale animation!
  const ok = Math.min(1, dt * 8.5);
  const prevRot = view.curRot;
  const prevScale = view.curBaseScale;
  view.curRot = lerp(view.curRot, view.tgtRot, ok);
  view.curBaseScale = lerp(view.curBaseScale, view.tgtBaseScale, ok);
  if (Math.abs(view.curRot - view.tgtRot) < 0.0005) view.curRot = view.tgtRot;
  if (Math.abs(view.curBaseScale - view.tgtBaseScale) < 0.01) view.curBaseScale = view.tgtBaseScale;
  if (Math.abs(view.curRot - prevRot) > 1e-5 || Math.abs(view.curBaseScale - prevScale) > 1e-4) {
    positionDrivewayClock();
  }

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
  state.christmasOutdoorGlow = lerp(state.christmasOutdoorGlow, state.christmasOutdoorOn ? 1 : 0, k);
  state.exteriorFocusAlpha = lerp(state.exteriorFocusAlpha, state.exteriorFocus ? 1 : 0, k);
  state.garageOpenAlpha = lerp(state.garageOpenAlpha, state.garageOpen ? 1 : 0, k);
  state.camera.spotlightGlow = lerp(state.camera.spotlightGlow, state.camera.spotlightOn ? 1 : 0, k);
  state.camera.carAlpha = lerp(state.camera.carAlpha, state.camera.vehicleDetected ? 1 : 0, k);
  lightTapPulse.alpha = Math.max(0, lightTapPulse.alpha - dt * 3.4);
  for (const r of state.rooms) {
    // (existing room animations)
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
  if (state.openSheet === "camera") drawReolinkFeed(nowMs * 0.001);
  requestAnimationFrame(animate);
}

// --------------------------------------------------------------------------
// Single-Tap Toggle, Double-Tap Smooth Zoom, and Edit-Mode Light Placement!
// --------------------------------------------------------------------------
let lastTapTime = 0;
let lastTapRoomId = null;
let singleTapTimer = null;
const lightTapPulse = { x: 0, y: 0, col: [255, 220, 168], alpha: 0 };

function restoreFixtureOn(f, room) {
  f.on = true;
  if (typeof f.brightness !== "number" || f.brightness < 0.05) {
    f.brightness = (typeof f.lastBrightness === "number" && f.lastBrightness >= 0.05)
      ? f.lastBrightness
      : (room && room.brightness >= 0.05 ? room.brightness : 0.85);
  }
}

function setRoomAllFixtures(room, on) {
  const controllable = room.fixtures.filter(f => !f.wallSwitchOnly && !f.readOnly);
  controllable.forEach(f => {
    if (on) {
      restoreFixtureOn(f, room);
    } else {
      if (f.brightness >= 0.05) f.lastBrightness = f.brightness;
      f.on = false;
    }
  });
  room.on = room.fixtures.some(f => f.on);
  if (window.osbohomeHA) window.osbohomeHA.pushRoom(room);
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
    haEntity: "",
    z: 2.45,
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
  return room.fixtures.length - 1;
}

// Drag-to-move lights, vehicles, furniture, and security camera in Edit/Admin Mode!
const dragState = { active: false, kind: "light", roomId: null, fixIdx: -1, ptIdx: -1, itemIdx: -1, offX: 0, offY: 0, moved: false };
let suppressNextClick = false;
let adminPropSel = null; // { kind: "camera" | "suv" | "moto" | "trike" | "eucalyptus" | "drumSet" | "diningTable" | "washerDryer" | "box" | "furniture", idx: 0, label: "" }

function getAdminSelected() {
  if (!state.adminSel) return null;
  const rm = state.rooms.find(r => r.id === state.adminSel.roomId);
  if (!rm) return null;
  const fx = rm.fixtures[state.adminSel.fixIdx];
  if (!fx || !fx.pts || !fx.pts[state.adminSel.ptIdx]) return null;
  return { room: rm, fx, fixIdx: state.adminSel.fixIdx, ptIdx: state.adminSel.ptIdx };
}

function syncAdminBar() {
  if (!adminBar) return;
  const sel = getAdminSelected();
  const hLabel = adminHeightSlider && adminHeightSlider.previousElementSibling ? adminHeightSlider.previousElementSibling.querySelector("span") : null;
  if (adminAddBtn) adminAddBtn.classList.toggle("active", state.adminAdding);
  if (sel) {
    const zVal = typeof sel.fx.z === "number" ? sel.fx.z : 2.4;
    const radVal = sel.fx.pts[sel.ptIdx][2] || 3.0;
    if (hLabel) hLabel.textContent = "Height (Z)";
    if (adminHeightSlider) { adminHeightSlider.min = "0.2"; adminHeightSlider.max = "2.8"; adminHeightSlider.step = "0.05"; adminHeightSlider.disabled = false; adminHeightSlider.value = zVal.toFixed(2); }
    if (adminHeightVal) adminHeightVal.textContent = `${zVal.toFixed(2)}m`;
    if (adminLightName) { adminLightName.disabled = false; adminLightName.value = sel.fx.name; }
    if (adminRadiusSlider) { adminRadiusSlider.disabled = false; adminRadiusSlider.value = radVal.toFixed(1); }
    if (adminRadiusVal) adminRadiusVal.textContent = `${radVal.toFixed(1)}m`;
    if (adminToggleOnBtn) {
      adminToggleOnBtn.disabled = false;
      adminToggleOnBtn.classList.toggle("active", !!sel.fx.on);
    }
    if (adminDeleteBtn) adminDeleteBtn.disabled = false;
    if (adminHint) {
      adminHint.textContent = state.adminAdding
        ? "Tap inside any room on the floorplan to drop a new light"
        : `${sel.room.label} · Drag pin to move · Slide Height (Z) for live ray-traced shadows`;
    }
  } else if (adminPropSel) {
    if (adminLightName) { adminLightName.disabled = true; adminLightName.value = adminPropSel.label; }
    if (adminPropSel.kind === "camera") {
      const deg = Math.round(((state.camera.angleRad * 180 / Math.PI) % 360 + 360) % 360);
      if (hLabel) hLabel.textContent = "Cam Aim";
      if (adminHeightSlider) { adminHeightSlider.min = "0"; adminHeightSlider.max = "360"; adminHeightSlider.step = "1"; adminHeightSlider.disabled = false; adminHeightSlider.value = String(deg); }
      if (adminHeightVal) adminHeightVal.textContent = `${deg}°`;
    } else {
      if (hLabel) hLabel.textContent = "Height (Z)";
      if (adminHeightSlider) adminHeightSlider.disabled = true;
      if (adminHeightVal) adminHeightVal.textContent = "—";
    }
    if (adminRadiusSlider) adminRadiusSlider.disabled = true;
    if (adminRadiusVal) adminRadiusVal.textContent = "—";
    if (adminToggleOnBtn) { adminToggleOnBtn.disabled = true; adminToggleOnBtn.classList.remove("active"); }
    if (adminDeleteBtn) adminDeleteBtn.disabled = true;
    if (adminHint) {
      adminHint.textContent = adminPropSel.kind === "camera"
        ? "Drag camera to reposition · Slide Cam Aim to point at tree or driveway"
        : `Dragging ${adminPropSel.label} · Position auto-saves when you release`;
    }
  } else {
    if (hLabel) hLabel.textContent = "Height (Z)";
    if (adminLightName) { adminLightName.disabled = true; adminLightName.value = ""; }
    if (adminHeightSlider) adminHeightSlider.disabled = true;
    if (adminHeightVal) adminHeightVal.textContent = "—";
    if (adminRadiusSlider) adminRadiusSlider.disabled = true;
    if (adminRadiusVal) adminRadiusVal.textContent = "—";
    if (adminToggleOnBtn) { adminToggleOnBtn.disabled = true; adminToggleOnBtn.classList.remove("active"); }
    if (adminDeleteBtn) adminDeleteBtn.disabled = true;
    if (adminHint) {
      adminHint.textContent = state.adminAdding
        ? "Tap inside any room on the floorplan to drop a new light"
        : "Drag any light, car, motorcycle, furniture, or security camera to move it";
    }
  }
}

function setAdminMode(enabled) {
  state.adminMode = enabled;
  state.adminAdding = false;
  if (!enabled) {
    state.adminSel = null;
    adminPropSel = null;
    saveLatestConfig();
    saveLayoutProps();
  } else {
    setOpenSheet(null);
    zoomToRoom(null);
  }
  document.body.classList.toggle("admin-active", enabled);
  if (adminBar) adminBar.classList.toggle("open", enabled);
  if (adminModeBtn) adminModeBtn.classList.toggle("active", enabled);
  if (adminModeLabel) adminModeLabel.textContent = enabled ? "Done" : "Admin";
  canvas.classList.toggle("editing", enabled);
  syncAdminBar();
}

if (adminModeBtn) adminModeBtn.addEventListener("click", () => setAdminMode(!state.adminMode));
if (adminDoneBtn) adminDoneBtn.addEventListener("click", () => setAdminMode(false));
if (adminAddBtn) adminAddBtn.addEventListener("click", () => {
  state.adminAdding = !state.adminAdding;
  syncAdminBar();
});
if (adminCopyBtn) adminCopyBtn.addEventListener("click", () => {
  saveLatestConfig();
  saveLayoutProps();
  const snap = {
    lights: buildConfigPayload(),
    layout: {
      suv: SCENE_PROPS.suv,
      motos: SCENE_PROPS.motos,
      trike: SCENE_PROPS.trike,
      eucalyptus: SCENE_PROPS.eucalyptus,
      drumSet: SCENE_PROPS.drumSet,
      diningTable: SCENE_PROPS.diningTable,
      washerDryer: SCENE_PROPS.washerDryer.map(w => ({ x: w.x, y: w.y })),
      boxes: SCENE_PROPS.boxes.map(b => [b[0], b[1]]),
      furniture: FURNITURE.map(f => ({ room: f.room, x: f.x, y: f.y })),
      camera: { x: state.camera.x, y: state.camera.y, angleDeg: Math.round(((state.camera.angleRad * 180 / Math.PI) % 360 + 360) % 360) },
    },
  };
  const txt = JSON.stringify(snap);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).catch(() => {});
  }
  adminCopyBtn.textContent = "✓ Copied!";
  setTimeout(() => { adminCopyBtn.textContent = "📋 Copy"; }, 1600);
});
if (adminLightName) adminLightName.addEventListener("input", () => {
  const sel = getAdminSelected();
  if (!sel) return;
  sel.fx.name = adminLightName.value;
});
if (adminHeightSlider) adminHeightSlider.addEventListener("input", () => {
  const sel = getAdminSelected();
  if (sel) {
    sel.fx.z = Number(adminHeightSlider.value);
    if (adminHeightVal) adminHeightVal.textContent = `${sel.fx.z.toFixed(2)}m`;
  } else if (adminPropSel && adminPropSel.kind === "camera") {
    const deg = Number(adminHeightSlider.value);
    state.camera.angleRad = deg * Math.PI / 180;
    if (adminHeightVal) adminHeightVal.textContent = `${Math.round(deg)}°`;
    saveLayoutProps();
  }
});
if (adminRadiusSlider) adminRadiusSlider.addEventListener("input", () => {
  const sel = getAdminSelected();
  if (!sel) return;
  sel.fx.pts[sel.ptIdx][2] = Number(adminRadiusSlider.value);
  if (adminRadiusVal) adminRadiusVal.textContent = `${sel.fx.pts[sel.ptIdx][2].toFixed(1)}m`;
});
if (adminToggleOnBtn) adminToggleOnBtn.addEventListener("click", () => {
  const sel = getAdminSelected();
  if (!sel) return;
  sel.fx.on = !sel.fx.on;
  if (sel.fx.on && sel.fx.brightness < 0.15) sel.fx.brightness = 0.85;
  sel.room.on = sel.room.fixtures.some(f => f.on);
  if (window.osbohomeHA) window.osbohomeHA.pushFixture(sel.room, sel.fx, true);
  syncUI();
  syncAdminBar();
});
if (adminDeleteBtn) adminDeleteBtn.addEventListener("click", () => {
  const sel = getAdminSelected();
  if (!sel) return;
  if (sel.fx.pts.length > 1) {
    sel.fx.pts.splice(sel.ptIdx, 1);
  } else {
    sel.room.fixtures.splice(sel.fixIdx, 1);
  }
  sel.room.on = sel.room.fixtures.some(f => f.on);
  state.adminSel = null;
  saveLatestConfig();
  syncUI();
  syncAdminBar();
});

function updateEditPrompt() {
  if (!state.editMode) return;
  addLightBtn.classList.toggle("active", state.placingLight);
  editToast.textContent = state.placingLight
    ? "Tap anywhere in room to place new light"
    : "Drag any light to move · Tap room to place new light";
}

canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

  // Full-floorplan Interactive Admin Mode: grab lights, security camera, cars, bikes, trike, boxes, or furniture!
  if (state.adminMode) {
    if (state.adminAdding) return;
    // 1. Check light pins first
    let bestDist = 0.56;
    let bestRoom = null, bestFi = -1, bestPi = -1;
    for (const r of state.rooms) {
      for (let fi = 0; fi < r.fixtures.length; fi++) {
        const f = r.fixtures[fi];
        if (!f.pts) continue;
        for (let pi = 0; pi < f.pts.length; pi++) {
          const [lx, ly] = f.pts[pi];
          const d = Math.hypot(wx - lx, wy - ly);
          if (d < bestDist) {
            bestDist = d; bestRoom = r; bestFi = fi; bestPi = pi;
          }
        }
      }
    }
    if (bestRoom && bestFi !== -1) {
      state.adminSel = { roomId: bestRoom.id, fixIdx: bestFi, ptIdx: bestPi };
      adminPropSel = null;
      Object.assign(dragState, { active: true, kind: "light", roomId: bestRoom.id, fixIdx: bestFi, ptIdx: bestPi, moved: false });
      syncAdminBar();
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    const startPropDrag = (kind, idx, label, ox, oy) => {
      state.adminSel = null;
      adminPropSel = { kind, idx, label };
      Object.assign(dragState, { active: true, kind, itemIdx: idx, offX: ox, offY: oy, moved: false });
      syncAdminBar();
      canvas.setPointerCapture(e.pointerId);
    };

    // 2. Security Camera
    if (Math.hypot(wx - state.camera.x, wy - state.camera.y) <= 0.72) {
      startPropDrag("camera", 0, "Reolink Security Camera", wx - state.camera.x, wy - state.camera.y);
      return;
    }
    // 3. SUV on Driveway
    if (Math.abs(wx - SCENE_PROPS.suv.x) <= 2.15 && Math.abs(wy - SCENE_PROPS.suv.y) <= 1.02) {
      startPropDrag("suv", 0, "Driveway SUV", wx - SCENE_PROPS.suv.x, wy - SCENE_PROPS.suv.y);
      return;
    }
    // 4. Motorcycles
    for (let i = 0; i < SCENE_PROPS.motos.length; i++) {
      const m = SCENE_PROPS.motos[i];
      if (Math.abs(wx - m.x) <= 1.20 && Math.abs(wy - m.y) <= 0.55) {
        startPropDrag("moto", i, `Motorcycle ${i + 1}`, wx - m.x, wy - m.y);
        return;
      }
    }
    // 5. Large Trike
    if (Math.abs(wx - SCENE_PROPS.trike.x) <= 1.40 && Math.abs(wy - SCENE_PROPS.trike.y) <= 0.80) {
      startPropDrag("trike", 0, "Large Trike", wx - SCENE_PROPS.trike.x, wy - SCENE_PROPS.trike.y);
      return;
    }
    // 6. Storage Boxes
    for (let i = 0; i < SCENE_PROPS.boxes.length; i++) {
      const [bx, by, bw, bh] = SCENE_PROPS.boxes[i];
      if (wx >= bx && wx <= bx + bw && wy >= by && wy <= by + bh) {
        startPropDrag("box", i, `Garage Box ${i + 1}`, wx - bx, wy - by);
        return;
      }
    }
    // 7. Eucalyptus Tree, Drum Set, Dining Table, Washer & Dryer
    if (Math.hypot(wx - SCENE_PROPS.eucalyptus.x, wy - SCENE_PROPS.eucalyptus.y) <= 1.25) {
      startPropDrag("eucalyptus", 0, "Eucalyptus Tree", wx - SCENE_PROPS.eucalyptus.x, wy - SCENE_PROPS.eucalyptus.y);
      return;
    }
    if (Math.hypot(wx - SCENE_PROPS.drumSet.x, wy - SCENE_PROPS.drumSet.y) <= 0.72) {
      startPropDrag("drumSet", 0, "Drum Set", wx - SCENE_PROPS.drumSet.x, wy - SCENE_PROPS.drumSet.y);
      return;
    }
    if (Math.hypot(wx - SCENE_PROPS.diningTable.x, wy - SCENE_PROPS.diningTable.y) <= 1.15) {
      startPropDrag("diningTable", 0, "Dining Table", wx - SCENE_PROPS.diningTable.x, wy - SCENE_PROPS.diningTable.y);
      return;
    }
    for (let i = 0; i < SCENE_PROPS.washerDryer.length; i++) {
      const u = SCENE_PROPS.washerDryer[i];
      if (wx >= u.x && wx <= u.x + u.w && wy >= u.y && wy <= u.y + u.h) {
        startPropDrag("washerDryer", i, i === 0 ? "Washer" : "Dryer", wx - u.x, wy - u.y);
        return;
      }
    }
    // 8. Any Furniture piece
    for (let i = FURNITURE.length - 1; i >= 0; i--) {
      const f = FURNITURE[i];
      if (wx >= f.x && wx <= f.x + f.w && wy >= f.y && wy <= f.y + f.h) {
        startPropDrag("furniture", i, `${f.room.replace(/_/g, " ")} Furniture`, wx - f.x, wy - f.y);
        return;
      }
    }
    return;
  }

  if (!(state.openSheet === "room" && state.editMode && state.selectedId)) return;
  const sel = getSelectedRoom();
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
    dragState.roomId = sel.id;
    dragState.fixIdx = bestFi;
    dragState.ptIdx = bestPi;
    dragState.moved = false;
    canvas.setPointerCapture(e.pointerId);
  }
});

canvas.addEventListener("pointermove", (e) => {
  if (!dragState.active) return;
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
  const r2 = (v) => Number(v.toFixed(2));

  if (dragState.kind === "light") {
    const sel = state.rooms.find(r => r.id === dragState.roomId) || getSelectedRoom();
    const f = sel && sel.fixtures[dragState.fixIdx];
    if (!f || !f.pts[dragState.ptIdx]) return;
    const [x0, y0, x1, y1] = sel.rect;
    f.pts[dragState.ptIdx][0] = r2(clamp(wx, x0 + 0.14, x1 - 0.14));
    f.pts[dragState.ptIdx][1] = r2(clamp(wy, y0 + 0.14, y1 - 0.14));
  } else if (dragState.kind === "camera") {
    state.camera.x = r2(wx - dragState.offX);
    state.camera.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "suv") {
    SCENE_PROPS.suv.x = r2(wx - dragState.offX);
    SCENE_PROPS.suv.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "moto") {
    SCENE_PROPS.motos[dragState.itemIdx].x = r2(wx - dragState.offX);
    SCENE_PROPS.motos[dragState.itemIdx].y = r2(wy - dragState.offY);
  } else if (dragState.kind === "trike") {
    SCENE_PROPS.trike.x = r2(wx - dragState.offX);
    SCENE_PROPS.trike.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "eucalyptus") {
    SCENE_PROPS.eucalyptus.x = r2(wx - dragState.offX);
    SCENE_PROPS.eucalyptus.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "drumSet") {
    SCENE_PROPS.drumSet.x = r2(wx - dragState.offX);
    SCENE_PROPS.drumSet.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "diningTable") {
    SCENE_PROPS.diningTable.x = r2(wx - dragState.offX);
    SCENE_PROPS.diningTable.y = r2(wy - dragState.offY);
  } else if (dragState.kind === "washerDryer") {
    SCENE_PROPS.washerDryer[dragState.itemIdx].x = r2(wx - dragState.offX);
    SCENE_PROPS.washerDryer[dragState.itemIdx].y = r2(wy - dragState.offY);
  } else if (dragState.kind === "box") {
    SCENE_PROPS.boxes[dragState.itemIdx][0] = r2(wx - dragState.offX);
    SCENE_PROPS.boxes[dragState.itemIdx][1] = r2(wy - dragState.offY);
  } else if (dragState.kind === "furniture") {
    FURNITURE[dragState.itemIdx].x = r2(wx - dragState.offX);
    FURNITURE[dragState.itemIdx].y = r2(wy - dragState.offY);
  }
  dragState.moved = true;
});

canvas.addEventListener("pointerup", (e) => {
  if (!dragState.active) return;
  if (dragState.moved) {
    suppressNextClick = true;
    if (state.adminMode) {
      if (dragState.kind === "light") saveLatestConfig();
      else saveLayoutProps();
    }
  }
  dragState.active = false;
  dragState.roomId = null;
  dragState.fixIdx = -1;
  dragState.ptIdx = -1;
  try { canvas.releasePointerCapture(e.pointerId); } catch {}
});

canvas.addEventListener("click", (e) => {
  if (suppressNextClick) { suppressNextClick = false; return; }
  const rect = canvas.getBoundingClientRect();
  const { wx, wy } = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);

  // Full-floorplan Interactive Admin Mode click: place new light if adding, else select/deselect
  if (state.adminMode) {
    if (state.adminAdding) {
      const targetRoom =
        state.rooms.find(r => r.interior && pointInRoom(r, wx, wy)) ||
        state.rooms.find(r => !r.interior && pointInRoom(r, wx, wy));
      if (targetRoom) {
        const newIdx = addFixtureToRoom(targetRoom, wx, wy);
        state.adminAdding = false;
        state.adminSel = { roomId: targetRoom.id, fixIdx: newIdx, ptIdx: 0 };
        saveLatestConfig();
        syncAdminBar();
      }
      return;
    }
    return;
  }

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

  // Tapping the Christmas Tree (-0.78, -0.58) toggles it ON/OFF independently of the Living Room!
  if (Math.hypot(wx - (-0.78), wy - (-0.58)) <= 0.62) {
    state.christmasOn = !state.christmasOn;
    syncChristmasUI();
    if (window.osbohomeHA) window.osbohomeHA.pushChristmas();
    lightTapPulse.x = -0.78;
    lightTapPulse.y = -0.58;
    lightTapPulse.col = state.christmasOn ? [255, 210, 96] : [180, 198, 224];
    lightTapPulse.alpha = 1.0;
    return;
  }

  // Tapping the Garage Door switch pill (-5.42, -4.10) toggles Garage Open / Closed look!
  if (Math.hypot(wx - (-5.42), wy - (-4.10)) <= 0.72) {
    state.garageOpen = !state.garageOpen;
    lightTapPulse.x = -5.42;
    lightTapPulse.y = -4.10;
    lightTapPulse.col = state.garageOpen ? [134, 232, 178] : [180, 198, 224];
    lightTapPulse.alpha = 1.0;
    return;
  }

  // Tapping the Front Yard Reolink camera icon on the floorplan opens its 2-stage live feed (mini first!)
  if (Math.hypot(wx - state.camera.x, wy - state.camera.y) <= 1.05) {
    if (state.openSheet === "camera") {
      setOpenSheet(null);
    } else {
      state.camera.stage = "mini";
      syncCameraUI();
      setOpenSheet("camera");
    }
    return;
  }

  const hit =
    state.rooms.find(r => r.interior && pointInRoom(r, wx, wy)) ||
    state.rooms.find(r => !r.interior && pointInRoom(r, wx, wy));

  // Outside of house stays blurry unless you click outside (and unblurs/refocuses on click!)
  if (!hit) {
    if (state.openSheet) {
      setOpenSheet(null);
    } else {
      state.exteriorFocus = !state.exteriorFocus;
    }
    return;
  }
  state.exteriorFocus = !hit.interior;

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
    const tapX = wx, tapY = wy;
    clearTimeout(singleTapTimer);
    singleTapTimer = setTimeout(() => {
      // Check if user clicked directly on a controllable light fixture in this room (within 0.62m)
      let bestFx = null, bestPt = null, bestDist = 0.62;
      for (const f of hit.fixtures) {
        if (f.wallSwitchOnly || f.readOnly || !f.pts) continue;
        for (const pt of f.pts) {
          const d = Math.hypot(tapX - pt[0], tapY - pt[1]);
          if (d < bestDist) {
            bestDist = d;
            bestFx = f;
            bestPt = pt;
          }
        }
      }

      if (bestFx) {
        // Clicking a specific light -> toggle ONLY that light ON/OFF, restoring its last setting!
        if (bestFx.on) {
          if (bestFx.brightness >= 0.05) bestFx.lastBrightness = bestFx.brightness;
          bestFx.on = false;
        } else {
          restoreFixtureOn(bestFx, hit);
        }
        hit.on = hit.fixtures.some(f => f.on);
        if (window.osbohomeHA) window.osbohomeHA.pushFixture(hit, bestFx, true);
        const pRgb = hexToRgb(bestFx.hex || hit.hex);
        lightTapPulse.x = bestPt[0];
        lightTapPulse.y = bestPt[1];
        lightTapPulse.col = bestFx.on ? [pRgb.r, pRgb.g, pRgb.b] : [200, 212, 232];
        lightTapPulse.alpha = 1.0;
      } else {
        // Clicking empty space in a room -> toggle whole room OFF (if any controllable light on) or ON!
        const turnOn = !hit.fixtures.some(f => !f.wallSwitchOnly && !f.readOnly && f.on);
        setRoomAllFixtures(hit, turnOn);
        hit.tapFlash = 1.0;
      }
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
    // (existing room animations)
    payload[r.id] = {
      brightness: Number(r.brightness.toFixed(2)),
      hex: r.hex,
      fixtures: r.fixtures.map(f => ({
        id: f.id, name: f.name, kind: f.kind || "light", haEntity: f.haEntity || "",
        z: typeof f.z === "number" ? Number(f.z.toFixed(2)) : 2.4,
        strand: f.strand || null, strands: f.strands || null,
        onOffOnly: !!f.onOffOnly, readOnly: !!f.readOnly, wallSwitchOnly: !!f.wallSwitchOnly,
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
    // (existing room animations)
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
  if (cameraSheet) {
    const isCam = which === "camera";
    cameraSheet.classList.toggle("open", isCam);
    if (isCam) {
      applyCameraStage(state.camera.stage || "mini", true);
    }
  }
  if (window.osbohomeHA) {
    if (which === "camera") window.osbohomeHA.updateLiveCameraImg(true);
    else window.osbohomeHA.stopCameraPoll();
  }
  if (haSheet) haSheet.classList.toggle("open", which === "ha");
  const showScrim = which !== null && !(which === "camera" && state.camera.stage === "mini");
  popoverScrim.classList.toggle("open", showScrim);
  popoverScrim.classList.toggle("room-focus", which === "room");
  popoverScrim.classList.toggle("weather-blur", which === "weather");

  weatherTileBtn.classList.toggle("active", which === "climate" || which === "weather");
  scenesTileBtn.classList.toggle("active", which === "scenes");
  if (homeSettingsBtn) homeSettingsBtn.classList.toggle("active", which === "settings");
  if (cameraTileBtn) cameraTileBtn.classList.toggle("active", which === "camera");
  if (climateTileBtn) climateTileBtn.classList.toggle("active", which === "climate");
  if (sprinklerTileBtn) sprinklerTileBtn.classList.toggle("active", which === "sprinklers");
  if (audioTileBtn) audioTileBtn.classList.toggle("active", which === "audio");
}

popoverScrim.addEventListener("click", () => setOpenSheet(null));
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => setOpenSheet(null)));

timeTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "time" ? null : "time"));
const heroDateBtn = document.getElementById("heroDateBtn");
if (heroDateBtn) heroDateBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "time" ? null : "time"));
weatherTileBtn.addEventListener("click", () => {
  syncWeatherUI();
  setOpenSheet(state.openSheet === "weather" ? null : "weather");
});
const wOpenThermostatBtn = document.getElementById("wOpenThermostatBtn");
if (wOpenThermostatBtn) {
  wOpenThermostatBtn.addEventListener("click", () => setOpenSheet("climate"));
}
document.querySelectorAll("#wOverrideGroup .seg-btn[data-weather-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.weather.override = btn.dataset.weatherMode || "live";
    syncWeatherUI();
  });
});
scenesTileBtn.addEventListener("click", () => setOpenSheet(state.openSheet === "scenes" ? null : "scenes"));
if (homeSettingsBtn) homeSettingsBtn.addEventListener("click", () => {
  syncHomeSettingsUI();
  setOpenSheet(state.openSheet === "settings" ? null : "settings");
});
if (cameraTileBtn) cameraTileBtn.addEventListener("click", () => {
  syncCameraUI();
  setOpenSheet(state.openSheet === "camera" ? null : "camera");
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
  heroClock.textContent = tStr.replace(/\s*[AP]M$/i, "");
  timeClock.textContent = tStr;
  heroDate.textContent = getStudioCityDateLabel();
  const phase = elDeg < -4 ? "Night" : (elDeg < 4 ? "Twilight" : (elDeg < 16 ? "Golden Hour" : "Daylight"));
  timePhase.textContent = `${phase} · El ${Math.round(elDeg)}° Az ${Math.round(azDeg)}°`;
  updateThemeFromSun();
}

function getSelectedFixture() {
  const sel = getSelectedRoom();
  if (!sel || !state.selectedFixtureId) return null;
  return sel.fixtures.find(f => f.id === state.selectedFixtureId && !f.wallSwitchOnly && !f.onOffOnly && !f.readOnly) || null;
}

function renderFixtureList(room) {
  fixtureList.innerHTML = "";
  for (let i = 0; i < room.fixtures.length; i++) {
    const f = room.fixtures[i];
    const row = document.createElement("div");
    const canColor = !f.wallSwitchOnly && !f.onOffOnly && !f.readOnly;
    const isSel = state.selectedFixtureId === f.id && canColor;
    row.className = "fixture-row" + ((canColor || f.onOffOnly) ? " clickable" : "") + (isSel ? " selected" : "");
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
          if (window.osbohomeHA) window.osbohomeHA.pushFixture(room, f, true);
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
    } else if (f.readOnly) {
      row.innerHTML = `
        <div class="fixture-left">
          <span class="fixture-color-dot" style="background:${f.on ? "#7ec8ff" : "var(--switch-off)"};${f.on ? "box-shadow:0 0 8px #7ec8ff;" : ""}"></span>
          <span class="fixture-name">${f.name}</span>
        </div>
        <span class="wall-switch-badge ${f.on ? "sensed-on" : ""}" title="Status-only display from Home Assistant">📺 ${f.on ? "On" : "Off"}</span>
      `;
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
        if (f.onOffOnly) {
          f.on = !f.on;
          room.on = room.fixtures.some(fx => fx.on);
          if (window.osbohomeHA) window.osbohomeHA.pushFixture(room, f, true);
          syncUI();
          return;
        }
        state.selectedFixtureId = (state.selectedFixtureId === f.id) ? null : f.id;
        syncUI();
      });
      const cb = row.querySelector("input[type='checkbox']");
      cb.addEventListener("change", () => {
        if (cb.checked) {
          restoreFixtureOn(f, room);
        } else {
          if (f.brightness >= 0.05) f.lastBrightness = f.brightness;
          f.on = false;
        }
        room.on = room.fixtures.some(fx => fx.on);
        if (window.osbohomeHA) window.osbohomeHA.pushFixture(room, f, true);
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
  const allOnOffOnly = sel.fixtures.length > 0 && sel.fixtures.every(f => f.onOffOnly);
  if (allOnOffOnly) {
    inspStatusText.textContent = sel.on ? "On" : "Off";
  } else {
    inspStatusText.textContent = sel.on ? `${activeFix} on · Tap light for color` : "All off · Tap light for color";
  }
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
    // (existing room animations)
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
  const val = Number(inspBrightness.value) / 100;
  fx.brightness = val;
  if (val >= 0.05) fx.lastBrightness = val;
  fx.on = val > 0.01;
  if (window.osbohomeHA) window.osbohomeHA.pushFixture(getSelectedRoom(), fx, false);
  syncUI();
});
function updateColorFromHS() {
  const fx = getSelectedFixture();
  if (!fx) return;
  fx.hex = hsvToHex(Number(inspHue.value), Number(inspSat.value), 100);
  const rgb = hexToRgb(fx.hex);
  fx.curR = rgb.r; fx.curG = rgb.g; fx.curB = rgb.b;
  if (!fx.on) { fx.on = true; if (fx.brightness < 0.15) fx.brightness = 0.85; }
  if (window.osbohomeHA) window.osbohomeHA.pushFixture(getSelectedRoom(), fx, false);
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
  if (window.osbohomeHA) window.osbohomeHA.pushFixture(getSelectedRoom(), fx, true);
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
          if (f.wallSwitchOnly || f.readOnly) return;
          f.on = cfg[0];
          if (!f.onOffOnly) {
            f.brightness = cfg[1];
            f.hex = cfg[2].toUpperCase();
          }
        });
        r.on = r.fixtures.some(f => f.on);
        if (window.osbohomeHA) window.osbohomeHA.pushRoom(r);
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
try {
  const mqPortrait = window.matchMedia("(orientation: portrait)");
  if (mqPortrait && mqPortrait.addEventListener) {
    mqPortrait.addEventListener("change", updateViewport);
  }
  if (screen.orientation && screen.orientation.addEventListener) {
    screen.orientation.addEventListener("change", updateViewport);
  }
} catch {}

const christmasDropdown = document.getElementById("christmasDropdown");
const xmasTreeToggle = document.getElementById("xmasTreeToggle");
const xmasFairyToggle = document.getElementById("xmasFairyToggle");
const xmasOutdoorToggle = document.getElementById("xmasOutdoorToggle");

function getFairyLightsOn() {
  for (const r of state.rooms) {
    for (const f of r.fixtures) {
      if (f.kind === "fairy" && f.on) return true;
    }
  }
  return false;
}

function setAllFairyLights(on) {
  for (const r of state.rooms) {
    let changed = false;
    for (const f of r.fixtures) {
      if (f.kind === "fairy") {
        f.on = on;
        if (on && f.brightness < 0.05) f.brightness = f.lastBrightness || 0.85;
        if (window.osbohomeHA) window.osbohomeHA.pushFixture(r, f, true);
        changed = true;
      }
    }
    if (changed) syncRoomFromFixtures(r);
  }
  syncUI();
}

function syncChristmasUI() {
  const fairyOn = getFairyLightsOn();
  const anyHolidayOn = state.christmasOn || state.christmasOutdoorOn || fairyOn;
  if (christmasBtn) christmasBtn.classList.toggle("holiday-active", anyHolidayOn);
  if (christmasLabel) christmasLabel.textContent = anyHolidayOn ? "Xmas" : "Off";
  if (xmasTreeToggle) xmasTreeToggle.checked = !!state.christmasOn;
  if (xmasFairyToggle) xmasFairyToggle.checked = fairyOn;
  if (xmasOutdoorToggle) xmasOutdoorToggle.checked = !!state.christmasOutdoorOn;
}

if (christmasBtn && christmasDropdown) {
  christmasBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    syncChristmasUI();
    const isOpen = christmasDropdown.classList.toggle("open");
    christmasDropdown.setAttribute("aria-hidden", String(!isOpen));
  });
  christmasDropdown.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => {
    if (christmasDropdown.classList.contains("open")) {
      christmasDropdown.classList.remove("open");
      christmasDropdown.setAttribute("aria-hidden", "true");
    }
  });
}
if (xmasTreeToggle) {
  xmasTreeToggle.addEventListener("change", () => {
    state.christmasOn = xmasTreeToggle.checked;
    syncChristmasUI();
    if (window.osbohomeHA) window.osbohomeHA.pushChristmas();
  });
}
if (xmasFairyToggle) {
  xmasFairyToggle.addEventListener("change", () => {
    setAllFairyLights(xmasFairyToggle.checked);
    syncChristmasUI();
  });
}
if (xmasOutdoorToggle) {
  xmasOutdoorToggle.addEventListener("change", () => {
    state.christmasOutdoorOn = xmasOutdoorToggle.checked;
    syncChristmasUI();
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
  if (window.osbohomeHA) window.osbohomeHA.pushClimateTemp();
  syncClimateUI();
});
if (tempUpBtn) tempUpBtn.addEventListener("click", () => {
  state.climate.targetTemp = clamp(state.climate.targetTemp + 1, 60, 82);
  if (window.osbohomeHA) window.osbohomeHA.pushClimateTemp();
  syncClimateUI();
});
if (targetTempSlider) targetTempSlider.addEventListener("input", () => {
  state.climate.targetTemp = Number(targetTempSlider.value);
  if (window.osbohomeHA) window.osbohomeHA.pushClimateTemp();
  syncClimateUI();
});
document.querySelectorAll(".seg-btn[data-hvac-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn[data-hvac-mode]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.climate.mode = btn.dataset.hvacMode;
    if (window.osbohomeHA) window.osbohomeHA.pushClimateMode();
    syncClimateUI();
  });
});
document.querySelectorAll(".seg-btn[data-fan-mode]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn[data-fan-mode]").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.climate.fan = btn.dataset.fanMode;
    if (window.osbohomeHA) window.osbohomeHA.pushClimateFan();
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
  syncHeroActivityUI();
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
      if (window.osbohomeHA) window.osbohomeHA.pushSprinkler(z);
      syncSprinklersUI();
    });
    list.appendChild(row);
  }
}

const runAllZonesBtn = document.getElementById("runAllZonesBtn");
const stopAllZonesBtn = document.getElementById("stopAllZonesBtn");
if (runAllZonesBtn) runAllZonesBtn.addEventListener("click", () => {
  state.sprinklers.forEach(z => {
    z.on = true; z.remainingSec = z.defaultMin * 60;
    if (window.osbohomeHA) window.osbohomeHA.pushSprinkler(z);
  });
  syncSprinklersUI();
});
if (stopAllZonesBtn) stopAllZonesBtn.addEventListener("click", () => {
  state.sprinklers.forEach(z => {
    z.on = false; z.remainingSec = 0;
    if (window.osbohomeHA) window.osbohomeHA.pushSprinkler(z);
  });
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
  syncHeroActivityUI();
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
      if (window.osbohomeHA) window.osbohomeHA.pushSpeaker(sp, "play");
      syncAudioUI();
    });
    card.querySelector('[data-act="next"]').addEventListener("click", () => {
      sp.trackIdx = (sp.trackIdx + 1) % sp.tracks.length;
      sp.playing = true;
      if (window.osbohomeHA) window.osbohomeHA.pushSpeaker(sp, "next");
      syncAudioUI();
    });
    const volSlider = card.querySelector('input[type="range"]');
    const volText = card.querySelector('.speaker-vol span');
    volSlider.addEventListener("input", () => {
      sp.volume = Number(volSlider.value);
      volText.textContent = `${sp.volume}%`;
      if (window.osbohomeHA) window.osbohomeHA.pushSpeaker(sp, "volume");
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
    syncChristmasUI();
    if (window.osbohomeHA) window.osbohomeHA.pushChristmas();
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
          if (fx && !fx.wallSwitchOnly && !fx.readOnly) {
            fx.on = !!fSnap.on;
            if (fSnap.hex) fx.hex = fSnap.hex;
            if (typeof fSnap.brightness === "number") {
              fx.brightness = fSnap.brightness;
              if (fSnap.brightness >= 0.05) fx.lastBrightness = fSnap.brightness;
            }
          }
        }
      }
      r.on = r.fixtures.some(f => f.on);
      if (window.osbohomeHA) window.osbohomeHA.pushRoom(r);
    }
  }
  activePresetId = preset.id;
  syncUI();
  renderPresetDock();
  setOpenSheet(null);
}

let activePresetId = null;

function getPresetColorDots(preset) {
  const cols = [];
  if (preset.rooms) {
    for (const ov of Object.values(preset.rooms)) {
      if (!ov || !Array.isArray(ov.fixtures)) continue;
      for (const f of ov.fixtures) {
        if (f.on && !f.readOnly && f.hex && !cols.includes(f.hex.toUpperCase())) {
          cols.push(f.hex.toUpperCase());
          if (cols.length >= 3) return cols;
        }
      }
    }
  }
  if (!cols.length && preset.christmasOn) cols.push("#FF4D6D", "#30E276", "#FFC434");
  if (!cols.length) cols.push("#6B778F");
  return cols;
}

function renderPresetDock() {
  const listEl = document.getElementById("presetDockList");
  if (!listEl) return;
  const presets = loadSavedPresets();
  listEl.innerHTML = "";
  for (const p of presets) {
    const btn = document.createElement("div");
    btn.className = "preset-wide-btn" + (activePresetId === p.id ? " active" : "");
    btn.setAttribute("role", "button");
    btn.setAttribute("tabindex", "0");
    const dotsHtml = getPresetColorDots(p)
      .map(c => `<span class="preset-dot" style="background:${c};color:${c};"></span>`)
      .join("");
    btn.innerHTML = `
      <div class="preset-wide-left">
        <span class="preset-dots">${dotsHtml}</span>
        <span class="preset-wide-name">${p.name}</span>
      </div>
      <button class="preset-wide-del" title="Delete preset" aria-label="Delete ${p.name}">✕</button>
    `;
    btn.addEventListener("click", (e) => {
      if (e.target.closest(".preset-wide-del")) return;
      applyHomePreset(p);
    });
    btn.querySelector(".preset-wide-del").addEventListener("click", (e) => {
      e.stopPropagation();
      const updated = loadSavedPresets().filter(item => item.id !== p.id);
      if (activePresetId === p.id) activePresetId = null;
      savePresetsList(updated);
      syncHomeSettingsUI();
      renderPresetDock();
    });
    listEl.appendChild(btn);
  }
}

const quickAddPresetBtn = document.getElementById("quickAddPresetBtn");
const presetAddInline = document.getElementById("presetAddInline");
const presetInlineInput = document.getElementById("presetInlineInput");
const presetInlineSaveBtn = document.getElementById("presetInlineSaveBtn");
const presetInlineCancelBtn = document.getElementById("presetInlineCancelBtn");

function closeInlinePresetAdd() {
  if (presetAddInline) presetAddInline.style.display = "none";
  if (quickAddPresetBtn) quickAddPresetBtn.style.display = "flex";
  if (presetInlineInput) presetInlineInput.value = "";
}

function commitInlinePreset() {
  const existing = loadSavedPresets();
  const name = (presetInlineInput && presetInlineInput.value.trim()) || `Preset ${existing.length + 1}`;
  const snap = snapshotCurrentHome(name);
  existing.push(snap);
  savePresetsList(existing);
  activePresetId = snap.id;
  closeInlinePresetAdd();
  syncHomeSettingsUI();
  renderPresetDock();
}

if (quickAddPresetBtn) {
  quickAddPresetBtn.addEventListener("click", () => {
    quickAddPresetBtn.style.display = "none";
    if (presetAddInline) presetAddInline.style.display = "flex";
    if (presetInlineInput) {
      presetInlineInput.value = "";
      presetInlineInput.focus();
    }
  });
}
if (presetInlineSaveBtn) presetInlineSaveBtn.addEventListener("click", commitInlinePreset);
if (presetInlineCancelBtn) presetInlineCancelBtn.addEventListener("click", closeInlinePresetAdd);
if (presetInlineInput) {
  presetInlineInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commitInlinePreset();
    else if (e.key === "Escape") closeInlinePresetAdd();
  });
}

function syncHomeSettingsUI() {
  const cSub = document.getElementById("sysCamSub");
  const bSub = document.getElementById("sysBhyveSub");
  const tSub = document.getElementById("sysThermoSub");
  const aSub = document.getElementById("sysAudioSub");
  if (cSub) {
    const modeLbl = state.camera.visionMode === "ir" ? "IR Night" : (state.camera.visionMode === "color" ? "ColorX" : "Auto Vision");
    cSub.textContent = `Live 4K HD · ${state.camera.spotlightOn ? "Spotlight On" : modeLbl}`;
  }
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

const openHaBtn = document.getElementById("openHaBtn");
const openCameraBtn = document.getElementById("openCameraBtn");
const openBhyveBtn = document.getElementById("openBhyveBtn");
const openThermoBtn = document.getElementById("openThermoBtn");
const openAudioBtn = document.getElementById("openAudioBtn");
const openSensorsBtn = document.getElementById("openSensorsBtn");
const newPresetName = document.getElementById("newPresetName");
const savePresetBtn = document.getElementById("savePresetBtn");
if (openHaBtn) openHaBtn.addEventListener("click", () => {
  if (window.osbohomeHA) {
    window.osbohomeHA.checkHttpsWarning();
    window.osbohomeHA.syncStatusUI();
    if (window.osbohomeHA.status === "connected") window.osbohomeHA.renderMapper();
  }
  setOpenSheet("ha");
});
if (openCameraBtn) openCameraBtn.addEventListener("click", () => {
  syncCameraUI();
  setOpenSheet("camera");
});
if (openBhyveBtn) openBhyveBtn.addEventListener("click", () => setOpenSheet("sprinklers"));
if (openThermoBtn) openThermoBtn.addEventListener("click", () => setOpenSheet("climate"));
if (openAudioBtn) openAudioBtn.addEventListener("click", () => setOpenSheet("audio"));
if (openSensorsBtn) openSensorsBtn.addEventListener("click", () => {
  syncSensorsUI();
  setOpenSheet("sensors");
});

// --------------------------------------------------------------------------
// Reolink Front Yard Camera — Live Animated Security Feed Mockup & Controls
// --------------------------------------------------------------------------
const camSpotlightBtn = document.getElementById("camSpotlightBtn");
const camSpotlightLabel = document.getElementById("camSpotlightLabel");
const camMicBtn = document.getElementById("camMicBtn");
const camMicLabel = document.getElementById("camMicLabel");
const camSirenBtn = document.getElementById("camSirenBtn");
const camSirenLabel = document.getElementById("camSirenLabel");
const camSnapshotBtn = document.getElementById("camSnapshotBtn");
const camShutterFlash = document.getElementById("camShutterFlash");
const camStatusText = document.getElementById("camStatusText");
const camTimestampLabel = document.getElementById("camTimestampLabel");
const camBitrateLabel = document.getElementById("camBitrateLabel");
const camAiBadge = document.getElementById("camAiBadge");

function syncCameraUI() {
  const c = state.camera;
  if (camSpotlightBtn) {
    camSpotlightBtn.classList.toggle("active", c.spotlightOn);
    camSpotlightBtn.setAttribute("aria-pressed", String(c.spotlightOn));
  }
  if (camSpotlightLabel) camSpotlightLabel.textContent = c.spotlightOn ? "Spot On" : "Spotlight";
  if (camMicBtn) {
    camMicBtn.classList.toggle("active", c.micActive);
    camMicBtn.setAttribute("aria-pressed", String(c.micActive));
  }
  if (camMicLabel) camMicLabel.textContent = c.micActive ? "Talking…" : "Talk";
  if (camSirenBtn) {
    camSirenBtn.classList.toggle("danger-active", c.sirenActive);
    camSirenBtn.setAttribute("aria-pressed", String(c.sirenActive));
  }
  if (camSirenLabel) camSirenLabel.textContent = c.sirenActive ? "Siren On" : "Siren";
  if (cameraTileBtn) cameraTileBtn.classList.toggle("cam-active", c.spotlightOn || c.sirenActive);
  if (cameraTileLabel) cameraTileLabel.textContent = c.spotlightOn ? "Spot On" : "Front Cam";
  if (camStatusText) {
    const modeTag = c.visionMode === "ir" ? "IR Night" : (c.visionMode === "color" ? "ColorX" : "Auto");
    camStatusText.textContent = `LIVE · 4K HD · ${c.spotlightOn ? "Spotlight On" : modeTag}`;
  }
  if (camAiBadge) {
    camAiBadge.textContent = c.vehicleDetected ? "AI · Car in Driveway" : "AI · Driveway Clear";
    camAiBadge.style.cursor = "pointer";
    camAiBadge.title = "Driven by Reolink vehicle sensor (click to preview)";
  }
  document.querySelectorAll(".seg-btn[data-cam-vision]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.camVision === c.visionMode);
  });
}

if (camAiBadge) {
  camAiBadge.addEventListener("click", () => {
    state.camera.vehicleDetected = !state.camera.vehicleDetected;
    syncCameraUI();
  });
}

const camShrinkBtn = document.getElementById("camShrinkBtn");
const reolinkStageEl = document.getElementById("reolinkStage");

function applyCameraStage(stageName, resetPos = false) {
  if (!cameraSheet) return;
  state.camera.stage = stageName;
  const isMini = stageName === "mini";
  cameraSheet.classList.toggle("cam-mini", isMini);
  cameraSheet.classList.toggle("cam-expanded", !isMini);

  if (state.openSheet === "camera") {
    popoverScrim.classList.toggle("open", !isMini);
  }

  if (resetPos) {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (isMini) {
      // Roughly Dining Room width on screen (3.55m), centered right over the Reolink camera icon
      const w = clamp(Math.round(3.55 * view.scale), 200, 340);
      const h = Math.round(w * 9 / 16);
      const camPt = worldToScreen(state.camera.x, state.camera.y);
      const left = clamp(Math.round(camPt.x - w * 0.5), 12, Math.max(12, vw - w - 12));
      const top = clamp(Math.round(camPt.y - h * 0.5), 12, Math.max(12, vh - h - 12));
      cameraSheet.style.width = `${w}px`;
      cameraSheet.style.left = `${left}px`;
      cameraSheet.style.top = `${top}px`;
    } else {
      // Expanded Stage 2: centered right in the middle of the screen filling ~60%
      const w = vw <= 760 ? Math.min(Math.round(vw * 0.92), 640) : Math.min(Math.round(vw * 0.62), 940);
      cameraSheet.style.width = `${w}px`;
      // Measure natural height after width is applied so vertical centering is exact
      requestAnimationFrame(() => {
        const rect = cameraSheet.getBoundingClientRect();
        const h = rect.height || Math.round(w * 9 / 16 + 150);
        const left = clamp(Math.round((vw - w) * 0.5), 12, Math.max(12, vw - w - 12));
        const top = clamp(Math.round((vh - h) * 0.5), 12, Math.max(12, vh - h - 12));
        cameraSheet.style.left = `${left}px`;
        cameraSheet.style.top = `${top}px`;
      });
    }
  }
}

// Make the Reolink camera window smoothly draggable in both Mini & Expanded stages;
// tapping the Mini feed (without dragging) expands it to the center ~60% stage!
if (cameraSheet) {
  let camDrag = null;
  cameraSheet.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, input, select, label")) return;
    const isMini = state.camera.stage === "mini";
    const onHandle = isMini || e.target.closest(".sheet-header") || e.target.closest("#reolinkStage");
    if (!onHandle) return;
    const rect = cameraSheet.getBoundingClientRect();
    camDrag = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origLeft: rect.left,
      origTop: rect.top,
      moved: false,
    };
    try { cameraSheet.setPointerCapture(e.pointerId); } catch {}
  });

  cameraSheet.addEventListener("pointermove", (e) => {
    if (!camDrag || e.pointerId !== camDrag.pointerId) return;
    const dx = e.clientX - camDrag.startX;
    const dy = e.clientY - camDrag.startY;
    if (!camDrag.moved && Math.hypot(dx, dy) > 6) {
      camDrag.moved = true;
      cameraSheet.classList.add("cam-dragging");
    }
    if (camDrag.moved) {
      const rect = cameraSheet.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      const nx = clamp(camDrag.origLeft + dx, 8, Math.max(8, vw - rect.width - 8));
      const ny = clamp(camDrag.origTop + dy, 8, Math.max(8, vh - rect.height - 8));
      cameraSheet.style.left = `${Math.round(nx)}px`;
      cameraSheet.style.top = `${Math.round(ny)}px`;
    }
  });

  const endCamDrag = (e) => {
    if (!camDrag || e.pointerId !== camDrag.pointerId) return;
    const wasMoved = camDrag.moved;
    camDrag = null;
    cameraSheet.classList.remove("cam-dragging");
    try { cameraSheet.releasePointerCapture(e.pointerId); } catch {}
    // Click (not drag) on Mini feed -> smoothly grow into centered ~60% Stage 2!
    if (!wasMoved && state.camera.stage === "mini") {
      applyCameraStage("expanded", true);
    }
  };
  cameraSheet.addEventListener("pointerup", endCamDrag);
  cameraSheet.addEventListener("pointercancel", endCamDrag);
}

if (camShrinkBtn) {
  camShrinkBtn.addEventListener("click", () => {
    applyCameraStage("mini", true);
  });
}

if (camSpotlightBtn) {
  camSpotlightBtn.addEventListener("click", () => {
    state.camera.spotlightOn = !state.camera.spotlightOn;
    if (window.osbohomeHA) window.osbohomeHA.pushCameraSpotlight();
    syncCameraUI();
    syncHomeSettingsUI();
  });
}
if (camMicBtn) {
  camMicBtn.addEventListener("click", () => {
    state.camera.micActive = !state.camera.micActive;
    syncCameraUI();
  });
}
if (camSirenBtn) {
  camSirenBtn.addEventListener("click", () => {
    state.camera.sirenActive = !state.camera.sirenActive;
    syncCameraUI();
  });
}
if (camSnapshotBtn) {
  camSnapshotBtn.addEventListener("click", () => {
    if (camShutterFlash) {
      camShutterFlash.classList.add("flash");
      requestAnimationFrame(() => setTimeout(() => camShutterFlash.classList.remove("flash"), 40));
    }
    if (camStatusText) {
      camStatusText.textContent = "Snapshot captured · Front Yard";
      setTimeout(syncCameraUI, 1500);
    }
  });
}
document.querySelectorAll(".seg-btn[data-cam-vision]").forEach(btn => {
  btn.addEventListener("click", () => {
    state.camera.visionMode = btn.dataset.camVision;
    syncCameraUI();
    syncHomeSettingsUI();
  });
});

let lastCamOsdSec = -1;
function drawReolinkFeed(nowSec) {
  if (!reolinkCtx || !reolinkCanvas) return;
  const c = reolinkCtx;
  const W = reolinkCanvas.width;
  const H = reolinkCanvas.height;

  const { elDeg } = computeSun(state.displayHour);
  const dayFac = smoothstep(-3, 14, elDeg);
  const goldFac = smoothstep(-4, 4, elDeg) * (1 - smoothstep(10, 24, elDeg));
  const camCfg = state.camera;
  const spot = camCfg.spotlightGlow;
  const isNight = elDeg < 1.5;
  const irMode = camCfg.visionMode === "ir" || (camCfg.visionMode === "auto" && isNight && spot < 0.25);
  const porchRoom = state.rooms.find(r => r.id === "Front_Porch");
  const porchGlow = porchRoom ? porchRoom.curBright : 0;

  // Update live OSD timestamp & bitrate once per second
  const wholeSec = Math.floor(nowSec);
  if (wholeSec !== lastCamOsdSec) {
    lastCamOsdSec = wholeSec;
    if (camTimestampLabel) {
      try {
        const now = new Date();
        const ts = new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Los_Angeles",
          month: "2-digit", day: "2-digit", year: "numeric",
          hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
        }).format(now).replace(",", "");
        camTimestampLabel.textContent = ts;
      } catch {}
    }
    if (camBitrateLabel) {
      const mbps = (3.9 + 0.5 * (0.5 + 0.5 * Math.sin(nowSec * 0.7))).toFixed(1);
      camBitrateLabel.textContent = `4K · 25fps · ${mbps} Mbps`;
    }
    if (camAiBadge) {
      const carCycle = (nowSec * 0.08) % 1;
      camAiBadge.textContent = (carCycle > 0.72 && carCycle < 0.90)
        ? "Vehicle · Laurel Terrace Dr"
        : (camCfg.micActive ? "2-Way Audio Active" : "Driveway Clear");
    }
  }

  // 1. Sky backdrop
  const skyTop = irMode
    ? [18, 22, 26]
    : mixRgb(mixRgb([10, 16, 30], [74, 134, 198], dayFac), [122, 74, 62], goldFac * 0.65);
  const skyBot = irMode
    ? [34, 40, 46]
    : mixRgb(mixRgb([22, 30, 48], [168, 206, 236], dayFac), [232, 146, 86], goldFac * 0.75);
  const skyG = c.createLinearGradient(0, 0, 0, H * 0.44);
  skyG.addColorStop(0, rgba(skyTop, 1));
  skyG.addColorStop(1, rgba(skyBot, 1));
  c.fillStyle = skyG;
  c.fillRect(0, 0, W, H * 0.45);

  // Subtle swaying Studio City hillside trees & silhouettes across Laurel Terrace Dr
  const sway = Math.sin(nowSec * 1.1) * 2.5;
  const hillCol = irMode ? [28, 32, 36] : mixRgb([16, 22, 34], [58, 76, 60], dayFac);
  c.fillStyle = rgba(hillCol, 1);
  c.beginPath();
  c.moveTo(0, H * 0.44);
  c.quadraticCurveTo(W * 0.25, H * 0.30, W * 0.52, H * 0.38);
  c.quadraticCurveTo(W * 0.78, H * 0.28, W, H * 0.40);
  c.lineTo(W, H * 0.48);
  c.lineTo(0, H * 0.48);
  c.closePath();
  c.fill();

  // Palm tree silhouette on the left
  c.strokeStyle = rgba(irMode ? [22, 26, 30] : mixRgb([12, 16, 24], [48, 56, 46], dayFac), 0.9);
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(W * 0.14, H * 0.46);
  c.quadraticCurveTo(W * 0.13 + sway * 0.4, H * 0.28, W * 0.15 + sway, H * 0.15);
  c.stroke();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * 0.9 + (i / 5) * Math.PI * 1.3;
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(W * 0.15 + sway, H * 0.15);
    c.quadraticCurveTo(
      W * 0.15 + sway + Math.cos(a) * 22,
      H * 0.15 + Math.sin(a) * 14 - 4,
      W * 0.15 + sway + Math.cos(a) * 38,
      H * 0.15 + Math.sin(a) * 22 + 8
    );
    c.stroke();
  }

  // 2. Street (Laurel Terrace Dr) + Occasional passing car headlights
  const streetCol = irMode ? [38, 42, 46] : mixRgb([20, 24, 34], [82, 84, 88], dayFac);
  c.fillStyle = rgba(streetCol, 1);
  c.fillRect(0, H * 0.42, W, H * 0.11);

  const carCycle = (nowSec * 0.08) % 1;
  if (carCycle > 0.70 && carCycle < 0.92) {
    const tCar = (carCycle - 0.70) / 0.22;
    const carX = lerp(-40, W + 40, tCar);
    const carY = H * 0.465;
    c.fillStyle = irMode ? "rgba(180,190,200,0.85)" : rgba(mixRgb([38, 44, 58], [92, 98, 112], dayFac), 0.95);
    c.fillRect(carX - 24, carY - 9, 48, 13);
    c.fillRect(carX - 14, carY - 16, 26, 8);
    if (isNight || irMode) {
      const hl = c.createRadialGradient(carX + 26, carY - 2, 2, carX + 55, carY, 64);
      hl.addColorStop(0, "rgba(255, 246, 210, 0.85)");
      hl.addColorStop(1, "rgba(255, 246, 210, 0)");
      c.fillStyle = hl;
      c.beginPath(); c.arc(carX + 46, carY, 64, 0, Math.PI * 2); c.fill();
    }
  }

  // 3. Front Lawn & Wide-Angle Perspective Driveway
  const lawnCol = irMode ? [44, 48, 52] : mixRgb([18, 28, 26], [76, 108, 66], dayFac);
  c.fillStyle = rgba(lawnCol, 1);
  c.fillRect(0, H * 0.52, W, H * 0.48);

  const driveCol = irMode ? [66, 70, 74] : mixRgb([28, 34, 46], [156, 148, 138], dayFac);
  c.fillStyle = rgba(driveCol, 1);
  c.beginPath();
  c.moveTo(W * 0.24, H * 0.52);
  c.lineTo(W * 0.58, H * 0.52);
  c.lineTo(W * 0.98, H);
  c.lineTo(W * 0.06, H);
  c.closePath();
  c.fill();

  // Driveway expansion joints
  c.strokeStyle = rgba(irMode ? [46, 50, 54] : [36, 40, 48], 0.34);
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(W * 0.17, H * 0.72); c.lineTo(W * 0.74, H * 0.72);
  c.moveTo(W * 0.41, H * 0.52); c.lineTo(W * 0.50, H);
  c.stroke();

  // Front walkway curving toward porch on bottom-right
  c.fillStyle = rgba(irMode ? [74, 78, 82] : mixRgb([34, 40, 52], [172, 162, 148], dayFac), 0.92);
  c.beginPath();
  c.moveTo(W * 0.64, H * 0.74);
  c.lineTo(W * 1.00, H * 0.68);
  c.lineTo(W * 1.00, H * 0.92);
  c.lineTo(W * 0.74, H * 0.94);
  c.closePath();
  c.fill();

  // Front Yard Picket Fence along the sidewalk
  const fenceCol = irMode ? [138, 144, 150] : mixRgb([66, 74, 88], [228, 224, 216], dayFac);
  c.strokeStyle = rgba(fenceCol, 0.88);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, H * 0.54); c.lineTo(W * 0.25, H * 0.54);
  c.moveTo(0, H * 0.58); c.lineTo(W * 0.25, H * 0.58);
  c.moveTo(W * 0.58, H * 0.54); c.lineTo(W, H * 0.54);
  c.moveTo(W * 0.58, H * 0.58); c.lineTo(W, H * 0.58);
  c.stroke();
  for (let px = 6; px < W; px += 12) {
    if (px > W * 0.25 && px < W * 0.58) continue;
    c.beginPath();
    c.moveTo(px, H * 0.50); c.lineTo(px, H * 0.60);
    c.stroke();
  }

  // 4. Front Porch Light Warm Spill (bottom-right)
  if (porchGlow > 0.02) {
    c.save();
    c.globalCompositeOperation = "screen";
    const pg = c.createRadialGradient(W * 0.94, H * 0.76, 8, W * 0.88, H * 0.80, W * 0.44);
    const pCol = irMode ? [185, 192, 198] : [255, 198, 118];
    pg.addColorStop(0.0, rgba(pCol, 0.62 * porchGlow * (1 - 0.55 * dayFac)));
    pg.addColorStop(0.5, rgba(pCol, 0.22 * porchGlow * (1 - 0.55 * dayFac)));
    pg.addColorStop(1.0, rgba(pCol, 0));
    c.fillStyle = pg;
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  // 5. Christmas Multicolor Lights along the Front Fence when enabled!
  if (state.christmasGlow > 0.02) {
    const cg = state.christmasGlow;
    const xCols = [
      [255, 68, 82], [58, 232, 128], [255, 202, 64], [76, 178, 255], [228, 108, 255]
    ];
    c.save();
    c.globalCompositeOperation = "screen";
    let bi = 0;
    for (let px = 10; px < W; px += 22) {
      if (px > W * 0.25 && px < W * 0.58) continue;
      const py = H * 0.515 + Math.sin(bi * 0.9) * 2.5;
      const tw = 0.70 + 0.30 * Math.sin(nowSec * 3.1 + bi * 1.1);
      const col = irMode ? [225, 232, 238] : xCols[bi % xCols.length];
      const bg = c.createRadialGradient(px, py, 1, px, py, 14);
      bg.addColorStop(0, rgba(col, 0.85 * tw * cg));
      bg.addColorStop(1, rgba(col, 0));
      c.fillStyle = bg;
      c.beginPath(); c.arc(px, py, 14, 0, Math.PI * 2); c.fill();
      c.fillStyle = rgba([255, 252, 240], 0.95 * tw * cg);
      c.beginPath(); c.arc(px, py, 2.2, 0, Math.PI * 2); c.fill();
      bi++;
    }
    c.restore();
  }

  // 6. Reolink Built-in LED Spotlight Flood
  if (spot > 0.01) {
    c.save();
    c.globalCompositeOperation = "screen";
    const sg = c.createRadialGradient(W * 0.52, H * 0.86, 18, W * 0.48, H * 0.72, W * 0.58);
    sg.addColorStop(0.0, `rgba(236, 246, 255, ${0.62 * spot})`);
    sg.addColorStop(0.45, `rgba(214, 234, 255, ${0.26 * spot})`);
    sg.addColorStop(1.0, "rgba(214, 234, 255, 0)");
    c.fillStyle = sg;
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  // 7. Live Weather Rain Streaks if raining in Studio City
  if (state.weather.isRaining) {
    c.save();
    c.strokeStyle = "rgba(196, 224, 255, 0.35)";
    c.lineWidth = 1.2;
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 97 + nowSec * 120) % (W + 40)) - 20;
      const ry = ((i * 53 + nowSec * 460) % (H + 30)) - 15;
      c.beginPath();
      c.moveTo(rx, ry);
      c.lineTo(rx - 5, ry + 16);
      c.stroke();
    }
    c.restore();
  }

  // 8. Siren Red/Blue Security Strobe
  if (camCfg.sirenActive) {
    const strobe = Math.sin(nowSec * 14) > 0;
    c.fillStyle = strobe ? "rgba(255, 42, 42, 0.18)" : "rgba(48, 136, 255, 0.18)";
    c.fillRect(0, 0, W, H);
  }

  // 9. Wide-angle security camera lens vignette + subtle scanline texture
  const vig = c.createRadialGradient(W * 0.5, H * 0.5, W * 0.24, W * 0.5, H * 0.5, W * 0.66);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.48)");
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);

  if (irMode) {
    c.fillStyle = "rgba(255, 255, 255, 0.03)";
    for (let y = 0; y < H; y += 3) c.fillRect(0, y, W, 1);
  }
}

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
    renderPresetDock();
  });
}

const heroSprinklerPill = document.getElementById("heroSprinklerPill");
const heroSprinklerText = document.getElementById("heroSprinklerText");
const heroMusicPill = document.getElementById("heroMusicPill");
const heroMusicArt = document.getElementById("heroMusicArt");
const heroMusicIcon = document.getElementById("heroMusicIcon");
const heroMusicTitle = document.getElementById("heroMusicTitle");
const heroMusicSub = document.getElementById("heroMusicSub");

function syncHeroActivityUI() {
  // 1. Sprinkler indicator under Weather (only shown when watering)
  if (heroSprinklerPill) {
    const activeZones = state.sprinklers.filter(z => z.on);
    if (activeZones.length > 0) {
      heroSprinklerPill.style.display = "inline-flex";
      if (heroSprinklerText) {
        heroSprinklerText.textContent = activeZones.length === 1
          ? `${activeZones[0].name} · ${fmtTimer(activeZones[0].remainingSec)}`
          : `${activeZones.length} Zones Watering`;
      }
    } else {
      heroSprinklerPill.style.display = "none";
    }
  }

  // 2. Music / Apple TV Now Playing indicator + live HA album artwork under Weather
  if (heroMusicPill) {
    const np = state.nowPlaying;
    const localPlaying = state.speakers.find(s => s.playing);
    if (np && np.playing) {
      heroMusicPill.style.display = "inline-flex";
      if (heroMusicTitle) heroMusicTitle.textContent = np.title || np.source || "Playing";
      if (heroMusicSub) heroMusicSub.textContent = np.artist && np.artist !== np.title ? np.artist : (np.source || "");
      if (heroMusicArt && np.artworkUrl) {
        if (heroMusicArt.dataset.src !== np.artworkUrl) {
          heroMusicArt.dataset.src = np.artworkUrl;
          heroMusicArt.src = np.artworkUrl;
        }
        heroMusicArt.style.display = "block";
        if (heroMusicIcon) heroMusicIcon.style.display = "none";
      } else {
        if (heroMusicArt) heroMusicArt.style.display = "none";
        if (heroMusicIcon) heroMusicIcon.style.display = "inline";
      }
    } else if (localPlaying) {
      heroMusicPill.style.display = "inline-flex";
      const track = localPlaying.tracks[localPlaying.trackIdx % localPlaying.tracks.length] || "Playing";
      const parts = track.split(" — ");
      if (heroMusicTitle) heroMusicTitle.textContent = parts[1] || parts[0];
      if (heroMusicSub) heroMusicSub.textContent = parts[1] ? parts[0] : localPlaying.name.split(" · ")[0];
      if (heroMusicArt) heroMusicArt.style.display = "none";
      if (heroMusicIcon) heroMusicIcon.style.display = "inline";
    } else {
      heroMusicPill.style.display = "none";
    }
  }
}

if (heroSprinklerPill) {
  heroSprinklerPill.addEventListener("click", () => {
    setOpenSheet(state.openSheet === "sprinklers" ? null : "sprinklers");
  });
}
if (heroMusicPill) {
  heroMusicPill.addEventListener("click", () => {
    setOpenSheet(state.openSheet === "audio" ? null : "audio");
  });
}

hydrateLayoutProps();
buildRoomsList();
updateViewport();
syncUI();
syncClimateUI();
syncSprinklersUI();
syncAudioUI();
syncCameraUI();
syncSensorsUI();
syncHomeSettingsUI();
syncHeroActivityUI();
renderPresetDock();
if (window.osbohomeHA) {
  window.osbohomeHA.init({
    state,
    syncUI,
    syncClimateUI,
    syncSprinklersUI,
    syncAudioUI,
    syncCameraUI,
    syncSensorsUI,
    syncChristmasUI,
    syncHeroActivityUI,
  });
}
tryLoadRepoConfig();
fetchStudioCityWeather();
setInterval(fetchStudioCityWeather, 15 * 60 * 1000);
requestAnimationFrame(animate);
