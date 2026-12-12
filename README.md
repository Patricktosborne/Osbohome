# Osbohome — Interactive 3D Lighting Floorplan

An interactive, real-time additive lighting floorplan web app for **12055 Laurel Terrace Dr** (Studio City, CA), built for **Home Assistant** smart-home visualization.

## Features
- **Real-Time Additive Light Compositing**: Crossfades 6 time-of-day neutral 18% grey clay base renders (`Night`, `Dawn`, `Morning`, `Midday`, `Golden Hour`, `Dusk`) and additively blends 15 zero-bleed isolated per-room light layers with live RGB tinting and brightness dimming in HTML5 Canvas.
- **50% Exterior Footprint Dimming**: Uses a pixel-accurate house silhouette mask (`assets/house_mask.png`) to dim the yard and surroundings by 50% so the interior floorplan reads strong while outdoor lights (*Front Porch*, *Backyard Patio*, *Pool & Spa*) still glow vibrantly.
- **Auto Light / Dark Theme**: Smoothly adapts the soft rounded-corner UI between warm alabaster light mode during daytime and deep midnight-slate dark mode at dusk and night (with manual `Auto / Light / Dark` override).
- **Direct Map Controls & Presets**: Click any room pin on the floorplan or use the sidebar switches, brightness/hue/saturation sliders, 24-hour animated cycle scrubber, and one-click scenes (*Cozy Evening*, *Crisp Day*, *Movie Night*, *RGB Showcase*).

## Running Locally
Because the app loads image layers into an HTML5 Canvas, serve it with any static HTTP server:

```bash
python -m http.server 8765
```

Then open [http://localhost:8765](http://localhost:8765).

## Hosting on GitHub Pages
1. Open your repository **Settings → Pages**.
2. Under **Build and deployment**, select **Deploy from a branch**, branch **`main`**, folder **`/ (root)`**, and click **Save**.
3. Your live interactive floorplan will be available at `https://patricktosborne.github.io/Osbohome/`.
