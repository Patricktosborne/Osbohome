/* ==========================================================================
   Osbohome — Home Assistant Live WebSocket Bridge & Entity Mapper
   - Pure browser WebSocket client (zero dependencies)
   - Full two-way real-time sync: lights, plugs, TV, climate, sprinklers,
     speakers, lux sensors, and Reolink live camera stream
   - Credentials & mappings stored strictly in localStorage
   ========================================================================== */

(function () {
  const HA_STORAGE_KEY = "osbohome_ha_bridge_v1";
  const HA_MAP_VERSION = 2;

  const defaultHaUrl = (window.location.pathname && window.location.pathname.startsWith("/local/"))
    ? window.location.origin
    : "http://homeassistant.local";

  function loadStored() {
    try {
      const raw = localStorage.getItem(HA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // If hosted on HA via IP (e.g. http://10.0.0.35/local/osbohome/), avoid broken homeassistant.local on Echo Show
        if (window.location.pathname.startsWith("/local/") && (!parsed.url || parsed.url.includes("homeassistant.local"))) {
          parsed.url = window.location.origin;
        }
        return parsed;
      }
    } catch {}
    return {
      url: defaultHaUrl,
      token: "",
      mapVersion: HA_MAP_VERSION,
      map: {
        fixtures: {},
        climate: "",
        sprinklers: {},
        speakers: {},
        camera: "camera.front_yard_driveway_snapshots_fluent",
        cameraSpotlight: "light.front_yard_driveway_floodlight",
        cameraVehicle: "binary_sensor.front_yard_driveway_vehicle",
        christmas: "",
        luxSensors: {},
      },
    };
  }

  function normalizeUrl(raw) {
    let u = (raw || "").trim().replace(/\/+$/, "");
    if (!u) return "";
    if (!/^https?:\/\//i.test(u)) u = "http://" + u;
    return u;
  }

  function toWsUrl(httpUrl) {
    return httpUrl.replace(/^http:/i, "ws:").replace(/^https:/i, "wss:") + "/api/websocket";
  }

  function kelvinToHex(kelvin) {
    const k = Math.max(1800, Math.min(7000, Number(kelvin) || 2700)) / 100;
    let r, g, b;
    if (k <= 66) {
      r = 255;
      g = Math.max(0, Math.min(255, 99.4708 * Math.log(k) - 161.1196));
      b = k <= 19 ? 0 : Math.max(0, Math.min(255, 138.5177 * Math.log(k - 10) - 305.0448));
    } else {
      r = Math.max(0, Math.min(255, 329.6987 * Math.pow(k - 60, -0.1332)));
      g = Math.max(0, Math.min(255, 288.1222 * Math.pow(k - 60, -0.0755)));
      b = 255;
    }
    return "#" + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function rgbArrToHex(rgb) {
    if (!Array.isArray(rgb) || rgb.length < 3) return null;
    return "#" + rgb.slice(0, 3).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function hexToRgbArr(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "");
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 216, 168];
  }

  const stored = loadStored();
  if (!stored.map || stored.mapVersion !== HA_MAP_VERSION) {
    // Reset old fuzzy fixture guesses on schema upgrade while keeping saved URL & token!
    stored.map = {
      fixtures: {},
      climate: (stored.map && stored.map.climate) || "",
      sprinklers: (stored.map && stored.map.sprinklers) || {},
      speakers: (stored.map && stored.map.speakers) || {},
      camera: (stored.map && stored.map.camera) || "camera.front_yard_driveway_snapshots_fluent",
      cameraSpotlight: (stored.map && stored.map.cameraSpotlight) || "light.front_yard_driveway_floodlight",
      cameraVehicle: (stored.map && stored.map.cameraVehicle) || "binary_sensor.front_yard_driveway_vehicle",
      christmas: (stored.map && stored.map.christmas) || "",
      luxSensors: (stored.map && stored.map.luxSensors) || {},
    };
    stored.mapVersion = HA_MAP_VERSION;
  }
  stored.map.fixtures = stored.map.fixtures || {};
  stored.map.sprinklers = stored.map.sprinklers || {};
  stored.map.speakers = stored.map.speakers || {};
  stored.map.luxSensors = stored.map.luxSensors || {};
  stored.map.camera = stored.map.camera || "camera.front_yard_driveway_snapshots_fluent";
  stored.map.cameraSpotlight = stored.map.cameraSpotlight || "light.front_yard_driveway_floodlight";
  stored.map.cameraVehicle = stored.map.cameraVehicle || "binary_sensor.front_yard_driveway_vehicle";

  const bridge = {
    url: stored.url || "http://homeassistant.local",
    token: stored.token || "",
    map: stored.map,
    status: "disconnected", // disconnected | connecting | connected | error
    statusMsg: "Not connected",
    ws: null,
    msgId: 1,
    pending: new Map(),
    entities: {}, // entity_id -> full HA state object
    reconnectTimer: null,
    reconnectDelay: 2000,
    manualDisconnect: false,
    activeTab: "lights",
    debounceTimers: new Map(),
    hooks: null, // registered by app.js

    save() {
      try {
        localStorage.setItem(HA_STORAGE_KEY, JSON.stringify({
          url: this.url,
          token: this.token,
          mapVersion: HA_MAP_VERSION,
          map: this.map,
        }));
      } catch {}
    },

    init(hooks) {
      this.hooks = hooks;
      // Optional zero-typing setup for Echo Show / tablets via URL hash: #ha_token=<TOKEN>
      try {
        const hash = window.location.hash || "";
        const m = hash.match(/ha_token=([^&]+)/);
        if (m && m[1]) {
          this.token = decodeURIComponent(m[1]).trim();
          if (window.location.pathname.startsWith("/local/")) this.url = window.location.origin;
          this.save();
          if (window.history && window.history.replaceState) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
          }
        }
      } catch {}
      this.bindUI();
      this.checkHttpsWarning();
      this.syncStatusUI();
      if (this.url && this.token) {
        this.connect(this.url, this.token, true);
      }
    },

    checkHttpsWarning() {
      const warn = document.getElementById("haHttpsWarn");
      const urlInp = document.getElementById("haUrlInput");
      if (!warn) return;
      const val = normalizeUrl(urlInp ? urlInp.value : this.url);
      const isHttpsPage = window.location.protocol === "https:";
      const isHttpHa = /^http:\/\//i.test(val);
      warn.style.display = (isHttpsPage && isHttpHa) ? "block" : "none";
    },

    setStatus(status, msg) {
      this.status = status;
      this.statusMsg = msg;
      this.syncStatusUI();
    },

    syncStatusUI() {
      const dots = [document.getElementById("sysHaDot"), document.getElementById("haSheetDot")];
      for (const d of dots) {
        if (!d) continue;
        d.classList.remove("connected", "connecting", "error");
        if (this.status !== "disconnected") d.classList.add(this.status);
      }
      const sysSub = document.getElementById("sysHaSub");
      const sheetStatus = document.getElementById("haStatusText");
      const discBtn = document.getElementById("haDisconnectBtn");
      const autoBtn = document.getElementById("haAutoMatchBtn");
      const mapper = document.getElementById("haMapperWrap");
      const connBtn = document.getElementById("haConnectBtn");

      const entityCount = Object.keys(this.entities).length;
      if (sysSub) {
        sysSub.textContent = this.status === "connected"
          ? `Connected · ${entityCount} entities`
          : (this.status === "connecting" ? "Connecting…" : "Not connected · Tap to link");
      }
      if (sheetStatus) sheetStatus.textContent = this.statusMsg;
      if (discBtn) discBtn.style.display = (this.status === "connected" || this.status === "connecting") ? "inline-flex" : "none";
      if (autoBtn) autoBtn.style.display = this.status === "connected" ? "inline-flex" : "none";
      if (mapper) mapper.style.display = this.status === "connected" ? "block" : "none";
      if (connBtn) {
        connBtn.textContent = this.status === "connected" ? "Reconnect" : (this.status === "connecting" ? "Connecting…" : "Connect to Home Assistant");
      }
      this.updateLiveCameraImg();
    },

    connect(rawUrl, rawToken, silent = false) {
      clearTimeout(this.reconnectTimer);
      this.manualDisconnect = false;
      this.url = normalizeUrl(rawUrl || this.url);
      this.token = (rawToken !== undefined ? rawToken : this.token).trim();
      this.save();
      this.checkHttpsWarning();

      if (!this.url || !this.token) {
        if (!silent) this.setStatus("error", "Enter both HA URL and Long-Lived Access Token");
        return;
      }

      if (this.ws) {
        try { this.ws.close(); } catch {}
        this.ws = null;
      }

      const wsUrl = toWsUrl(this.url);
      this.setStatus("connecting", `Connecting to ${this.url.replace(/^https?:\/\//i, "")}…`);

      let ws;
      try {
        ws = new WebSocket(wsUrl);
      } catch (err) {
        this.setStatus("error", `Blocked: ${err.message || "Use HTTP or an HTTPS HA URL"}`);
        return;
      }
      this.ws = ws;

      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }

        if (msg.type === "auth_required") {
          ws.send(JSON.stringify({ type: "auth", access_token: this.token }));
          return;
        }
        if (msg.type === "auth_invalid") {
          this.manualDisconnect = true;
          this.setStatus("error", "Invalid access token — check HA Profile → Security");
          try { ws.close(); } catch {}
          return;
        }
        if (msg.type === "auth_ok") {
          this.reconnectDelay = 2000;
          this.setStatus("connected", `Connected · Loading entities…`);
          this.sendCmd({ type: "get_states" }).then((states) => {
            if (Array.isArray(states)) {
              this.entities = {};
              for (const s of states) this.entities[s.entity_id] = s;
              this.applyDefaultFixtureLinks();
              const mappedCount = this.countMapped();
              this.setStatus("connected", `Live · ${states.length} entities (${mappedCount} linked)`);
              this.applyAllMappedStates();
              this.renderMapper();
            }
          }).catch(() => {});

          this.sendCmd({ type: "subscribe_events", event_type: "state_changed" }).catch(() => {});
          return;
        }
        if (msg.type === "result" && this.pending.has(msg.id)) {
          const { resolve, reject } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.success) resolve(msg.result);
          else reject(msg.error || new Error("HA command failed"));
          return;
        }
        if (msg.type === "event" && msg.event && msg.event.event_type === "state_changed") {
          const ns = msg.event.data && msg.event.data.new_state;
          if (ns && ns.entity_id) {
            this.entities[ns.entity_id] = ns;
            this.applyEntityState(ns);
          }
        }
      };

      ws.onerror = () => {
        if (this.status !== "error") {
          const mixed = window.location.protocol === "https:" && /^http:/i.test(this.url);
          this.setStatus("error", mixed
            ? "Blocked by HTTPS mixed content — open over HTTP or use HTTPS HA URL"
            : "Connection failed — check URL & local network");
        }
      };

      ws.onclose = () => {
        this.ws = null;
        for (const { reject } of this.pending.values()) reject(new Error("Socket closed"));
        this.pending.clear();
        if (!this.manualDisconnect) {
          if (this.status === "connected") {
            this.setStatus("connecting", `Reconnecting in ${Math.round(this.reconnectDelay / 1000)}s…`);
          }
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = setTimeout(() => {
            this.reconnectDelay = Math.min(15000, Math.round(this.reconnectDelay * 1.7));
            this.connect(this.url, this.token, true);
          }, this.reconnectDelay);
        }
      };
    },

    disconnect() {
      this.manualDisconnect = true;
      clearTimeout(this.reconnectTimer);
      if (this.ws) {
        try { this.ws.close(); } catch {}
        this.ws = null;
      }
      this.setStatus("disconnected", "Disconnected");
    },

    sendCmd(payload) {
      return new Promise((resolve, reject) => {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
          reject(new Error("Not connected"));
          return;
        }
        const id = this.msgId++;
        this.pending.set(id, { resolve, reject });
        this.ws.send(JSON.stringify({ id, ...payload }));
      });
    },

    callService(domain, service, serviceData, target) {
      if (this.status !== "connected") return Promise.resolve();
      const cmd = { type: "call_service", domain, service, service_data: serviceData || {} };
      if (target) cmd.target = target;
      return this.sendCmd(cmd).catch((err) => {
        console.warn("[HA] call_service error:", domain, service, err);
      });
    },

    debounced(key, fn, ms = 120) {
      clearTimeout(this.debounceTimers.get(key));
      this.debounceTimers.set(key, setTimeout(fn, ms));
    },

    countMapped() {
      let n = 0;
      for (const v of Object.values(this.map.fixtures)) if (v) n++;
      if (this.map.climate) n++;
      for (const v of Object.values(this.map.sprinklers)) if (v) n++;
      for (const v of Object.values(this.map.speakers)) if (v) n++;
      if (this.map.camera) n++;
      if (this.map.cameraSpotlight) n++;
      if (this.map.cameraVehicle) n++;
      if (this.map.christmas) n++;
      for (const v of Object.values(this.map.luxSensors)) if (v) n++;
      return n;
    },

    // ----------------------------------------------------------------------
    // HA -> Osbohome State Sync
    // ----------------------------------------------------------------------
    applyAllMappedStates() {
      for (const ent of Object.values(this.entities)) {
        this.applyEntityState(ent, true);
      }
      this.syncNowPlaying();
      if (this.hooks) {
        this.hooks.syncUI();
        this.hooks.syncClimateUI();
        this.hooks.syncSprinklersUI();
        this.hooks.syncAudioUI();
        this.hooks.syncCameraUI();
        this.hooks.syncSensorsUI();
      }
    },

    syncNowPlaying() {
      if (!this.hooks || !this.hooks.state) return;
      const state = this.hooks.state;
      // Find any playing media_player in Home Assistant (Apple TV, HomePod, Sonos, Echo, etc.)
      let best = null;
      let bestScore = -1;
      for (const ent of Object.values(this.entities)) {
        if (!ent || !ent.entity_id || !ent.entity_id.startsWith("media_player.")) continue;
        if (ent.state !== "playing") continue;
        const a = ent.attributes || {};
        let score = 1;
        if (a.media_title) score += 4;
        if (a.media_artist) score += 3;
        if (a.entity_picture) score += 3;
        if ((a.media_content_type || "").toLowerCase() === "music") score += 4;
        if (score > bestScore) {
          bestScore = score;
          best = ent;
        }
      }
      if (best) {
        const a = best.attributes || {};
        const fn = a.friendly_name || best.entity_id;
        const pic = a.entity_picture || "";
        const artUrl = pic ? (pic.startsWith("http") ? pic : `${this.url}${pic}`) : "";
        state.nowPlaying = {
          playing: true,
          title: a.media_title || a.app_name || fn,
          artist: a.media_artist || a.media_album_name || fn,
          source: fn,
          artworkUrl: artUrl,
          entityId: best.entity_id,
        };
      } else {
        state.nowPlaying = { playing: false, title: "", artist: "", source: "", artworkUrl: "", entityId: "" };
      }
      if (this.hooks.syncHeroActivityUI) this.hooks.syncHeroActivityUI();
    },

    applyEntityState(ent, silent = false) {
      if (!this.hooks || !ent || !ent.entity_id) return;
      const eid = ent.entity_id;
      const state = this.hooks.state;
      const attrs = ent.attributes || {};
      let uiDirty = false;

      // 1. Lights / Switches / TV fixtures
      for (const [key, mappedId] of Object.entries(this.map.fixtures)) {
        if (mappedId !== eid) continue;
        const [roomId, fxId] = key.split("::");
        const rm = state.rooms.find(r => r.id === roomId);
        const fx = rm && rm.fixtures.find(f => f.id === fxId);
        if (!fx) continue;
        const isOn = ent.state === "on" || ent.state === "playing" || ent.state === "idle" || ent.state === "paused";
        fx.on = isOn;
        if (typeof attrs.brightness === "number") {
          fx.brightness = Math.max(0.05, Math.min(1, attrs.brightness / 255));
        } else if (isOn && fx.brightness < 0.15) {
          fx.brightness = 0.90;
        }
        if (!fx.onOffOnly) {
          const rgbHex = rgbArrToHex(attrs.rgb_color);
          if (rgbHex) fx.hex = rgbHex;
          else if (typeof attrs.color_temp_kelvin === "number") fx.hex = kelvinToHex(attrs.color_temp_kelvin);
        }
        rm.on = rm.fixtures.some(f => f.on);
        uiDirty = true;
      }

      // 2. Climate / Thermostat
      if (this.map.climate === eid) {
        if (typeof attrs.current_temperature === "number") state.climate.insideTemp = Math.round(attrs.current_temperature);
        if (typeof attrs.current_humidity === "number") state.climate.insideHum = Math.round(attrs.current_humidity);
        if (typeof attrs.temperature === "number") state.climate.targetTemp = Math.round(attrs.temperature);
        const hvac = (ent.state || "").toLowerCase();
        if (["cool", "heat", "off"].includes(hvac)) state.climate.mode = hvac;
        else if (hvac === "heat_cool" || hvac === "auto") state.climate.mode = "auto";
        if (attrs.fan_mode) state.climate.fan = attrs.fan_mode === "on" ? "on" : "auto";
        if (!silent) this.hooks.syncClimateUI();
      }

      // 3. Sprinklers
      for (const [zoneId, mappedId] of Object.entries(this.map.sprinklers)) {
        if (mappedId !== eid) continue;
        const z = state.sprinklers.find(item => item.id === zoneId);
        if (!z) continue;
        const isOn = ent.state === "on" || ent.state === "open";
        z.on = isOn;
        if (isOn && z.remainingSec <= 0) z.remainingSec = z.defaultMin * 60;
        if (!isOn) z.remainingSec = 0;
        if (!silent) this.hooks.syncSprinklersUI();
      }

      // 4. Speakers / Media Players
      for (const [spId, mappedId] of Object.entries(this.map.speakers)) {
        if (mappedId !== eid) continue;
        const sp = state.speakers.find(item => item.id === spId);
        if (!sp) continue;
        sp.playing = ent.state === "playing";
        if (typeof attrs.volume_level === "number") sp.volume = Math.round(attrs.volume_level * 100);
        if (attrs.media_title) {
          const label = attrs.media_artist ? `${attrs.media_artist} — ${attrs.media_title}` : attrs.media_title;
          sp.tracks[0] = label;
          sp.trackIdx = 0;
        }
        if (!silent) this.hooks.syncAudioUI();
      }
      if (eid.startsWith("media_player.") && !silent) {
        this.syncNowPlaying();
      }

      // 5. Reolink Camera, Spotlight & Christmas Tree (Twinkly)
      if (this.map.camera === eid) {
        this.updateLiveCameraImg();
      }
      if (this.map.cameraSpotlight === eid) {
        state.camera.spotlightOn = ent.state === "on";
        if (!silent) this.hooks.syncCameraUI();
      }
      if (this.map.cameraVehicle === eid) {
        // Reolink binary_sensor.*_vehicle is a motion-triggered event (resets to "off" once parked).
        // Keep the parked car visible; only mark active motion when "on".
        state.camera.vehicleMotion = ent.state === "on";
        if (ent.state === "on") state.camera.vehicleDetected = true;
        if (!silent) this.hooks.syncCameraUI();
      }
      if (this.map.christmas === eid) {
        state.christmasOn = ent.state === "on";
        if (this.hooks.syncChristmasUI) this.hooks.syncChristmasUI();
      }

      // 6. Lux Sensors
      for (const [roomId, mappedId] of Object.entries(this.map.luxSensors)) {
        if (mappedId !== eid) continue;
        const val = parseFloat(ent.state);
        if (!Number.isNaN(val) && window.osbohomeUpdateLuxSensor) {
          window.osbohomeUpdateLuxSensor(roomId, val);
        }
      }

      if (uiDirty && !silent) this.hooks.syncUI();
    },

    camPollTimer: null,
    camPollSeq: 0,
    camSnapshotMode: false,

    stopCameraPoll() {
      this.camPollSeq++;
      if (this.camPollTimer) {
        clearTimeout(this.camPollTimer);
        this.camPollTimer = null;
      }
    },

    updateLiveCameraImg(forceRefresh = false) {
      const img = document.getElementById("reolinkLiveImg");
      const stage = document.getElementById("reolinkStage");
      const note = document.querySelector(".cam-stream-note");
      if (!img) return;
      const camEid = this.map.camera;
      const ent = camEid && this.entities[camEid];
      const pic = ent && ent.attributes && ent.attributes.entity_picture;
      if (this.status === "connected" && pic) {
        const streamPath = pic.replace("/api/camera_proxy/", "/api/camera_proxy_stream/");
        const streamUrl = `${this.url}${streamPath}`;
        const isSnapshotEntity = camEid.toLowerCase().includes("snapshot");

        const startSnapshotPoll = () => {
          this.camSnapshotMode = true;
          this.stopCameraPoll();
          const seq = this.camPollSeq;
          const delayMs = isSnapshotEntity ? 3000 : 1500;

          const loadSnap = () => {
            if (seq !== this.camPollSeq) return;
            if (!this.hooks || this.hooks.state.openSheet !== "camera") return;
            const curEnt = this.entities[camEid];
            const curPic = (curEnt && curEnt.attributes && curEnt.attributes.entity_picture) || pic;
            const urlBase = `${this.url}${curPic}`;
            const nextUrl = `${urlBase}${urlBase.includes("?") ? "&" : "?"}_t=${Date.now()}`;

            // Preload off-DOM so slow battery camera wakes never abort in-flight requests or flicker
            const loader = new Image();
            loader.onload = () => {
              if (seq !== this.camPollSeq) return;
              img.src = nextUrl;
              img.classList.add("active");
              if (stage) stage.classList.add("live-feed");
              if (note) note.textContent = `Live feed · ${camEid} via Home Assistant`;
              this.camPollTimer = setTimeout(loadSnap, delayMs);
            };
            loader.onerror = () => {
              if (seq !== this.camPollSeq) return;
              if (!img.classList.contains("active")) {
                if (note) note.textContent = `Waking camera (${camEid})…`;
              }
              this.camPollTimer = setTimeout(loadSnap, 4000);
            };
            loader.src = nextUrl;
          };
          loadSnap();
        };

        if (isSnapshotEntity || this.camSnapshotMode) {
          startSnapshotPoll();
          return;
        }

        if (forceRefresh || img.dataset.src !== streamUrl) {
          img.dataset.src = streamUrl;
          let loaded = false;
          const stallTimer = setTimeout(() => {
            if (!loaded) startSnapshotPoll();
          }, 3500);
          img.onload = () => {
            loaded = true;
            clearTimeout(stallTimer);
            img.classList.add("active");
            if (stage) stage.classList.add("live-feed");
            if (note) note.textContent = `Live stream · ${camEid} via Home Assistant`;
          };
          img.onerror = () => {
            clearTimeout(stallTimer);
            startSnapshotPoll();
          };
          img.src = streamUrl;
        }
      } else {
        this.stopCameraPoll();
        img.classList.remove("active");
        if (stage) stage.classList.remove("live-feed");
        img.removeAttribute("src");
        img.dataset.src = "";
        if (note) note.textContent = "Mockup feed · Add Reolink in Home Assistant & link under Home → Home Assistant";
      }
    },

    // ----------------------------------------------------------------------
    // Osbohome -> HA Service Calls
    // ----------------------------------------------------------------------
    pushFixture(room, fx, immediate = false) {
      if (this.status !== "connected" || !room || !fx || fx.wallSwitchOnly || fx.readOnly) return;
      const eid = this.map.fixtures[`${room.id}::${fx.id}`];
      if (!eid) return;
      const domain = eid.split(".")[0];
      const run = () => {
        if (domain === "light") {
          if (!fx.on || fx.brightness <= 0.01) {
            this.callService("light", "turn_off", {}, { entity_id: eid });
          } else {
            const data = { brightness: Math.round(fx.brightness * 255) };
            const ent = this.entities[eid];
            const modes = (ent && ent.attributes && ent.attributes.supported_color_modes) || [];
            const supportsRgb = modes.some(m => ["rgb", "rgbw", "rgbww", "hs", "xy"].includes(m));
            if (!fx.onOffOnly && supportsRgb && fx.hex) {
              data.rgb_color = hexToRgbArr(fx.hex);
            }
            this.callService("light", "turn_on", data, { entity_id: eid });
          }
        } else if (domain === "switch" || domain === "input_boolean") {
          this.callService(domain, fx.on ? "turn_on" : "turn_off", {}, { entity_id: eid });
        } else if (domain === "media_player") {
          this.callService("media_player", fx.on ? "turn_on" : "turn_off", {}, { entity_id: eid });
        }
      };
      if (immediate) run();
      else this.debounced(`fx:${eid}`, run, 120);
    },

    pushRoom(room) {
      if (this.status !== "connected" || !room) return;
      for (const fx of room.fixtures) this.pushFixture(room, fx, true);
    },

    pushClimateTemp() {
      if (this.status !== "connected" || !this.map.climate || !this.hooks) return;
      const eid = this.map.climate;
      const temp = this.hooks.state.climate.targetTemp;
      this.debounced("climate:temp", () => {
        this.callService("climate", "set_temperature", { temperature: temp }, { entity_id: eid });
      }, 220);
    },

    pushClimateMode() {
      if (this.status !== "connected" || !this.map.climate || !this.hooks) return;
      const eid = this.map.climate;
      const m = this.hooks.state.climate.mode;
      const ent = this.entities[eid];
      const modes = (ent && ent.attributes && ent.attributes.hvac_modes) || [];
      let hvacMode = m;
      if (m === "auto" && !modes.includes("auto") && modes.includes("heat_cool")) hvacMode = "heat_cool";
      this.callService("climate", "set_hvac_mode", { hvac_mode: hvacMode }, { entity_id: eid });
    },

    pushClimateFan() {
      if (this.status !== "connected" || !this.map.climate || !this.hooks) return;
      this.callService("climate", "set_fan_mode", { fan_mode: this.hooks.state.climate.fan }, { entity_id: this.map.climate });
    },

    pushSprinkler(zone) {
      if (this.status !== "connected" || !zone) return;
      const eid = this.map.sprinklers[zone.id];
      if (!eid) return;
      const domain = eid.split(".")[0];
      if (domain === "valve") {
        this.callService("valve", zone.on ? "open_valve" : "close_valve", {}, { entity_id: eid });
      } else {
        this.callService(domain, zone.on ? "turn_on" : "turn_off", {}, { entity_id: eid });
      }
    },

    pushSpeaker(sp, action) {
      if (this.status !== "connected" || !sp) return;
      const eid = this.map.speakers[sp.id];
      if (!eid) return;
      if (action === "play") {
        this.callService("media_player", sp.playing ? "media_play" : "media_pause", {}, { entity_id: eid });
      } else if (action === "next") {
        this.callService("media_player", "media_next_track", {}, { entity_id: eid });
      } else if (action === "volume") {
        this.debounced(`vol:${eid}`, () => {
          this.callService("media_player", "volume_set", { volume_level: sp.volume / 100 }, { entity_id: eid });
        }, 120);
      }
    },

    pushCameraSpotlight() {
      if (this.status !== "connected" || !this.map.cameraSpotlight || !this.hooks) return;
      const eid = this.map.cameraSpotlight;
      const domain = eid.split(".")[0];
      this.callService(domain, this.hooks.state.camera.spotlightOn ? "turn_on" : "turn_off", {}, { entity_id: eid });
    },

    pushChristmas() {
      if (this.status !== "connected" || !this.map.christmas || !this.hooks) return;
      const eid = this.map.christmas;
      const domain = eid.split(".")[0];
      this.callService(domain, this.hooks.state.christmasOn ? "turn_on" : "turn_off", {}, { entity_id: eid });
    },

    applyDefaultFixtureLinks() {
      if (!this.hooks) return;
      let changed = false;
      for (const rm of this.hooks.state.rooms) {
        for (const fx of rm.fixtures) {
          if (fx.wallSwitchOnly) continue;
          const key = `${rm.id}::${fx.id}`;
          if (!this.map.fixtures[key] && fx.haEntity && this.entities[fx.haEntity]) {
            this.map.fixtures[key] = fx.haEntity;
            changed = true;
          }
          if (!this.map.fixtures[key] && fx.kind === "tv") {
            const tv = Object.values(this.entities).find(e =>
              e.entity_id.startsWith("media_player.") &&
              `${e.entity_id} ${(e.attributes && e.attributes.friendly_name) || ""}`.toLowerCase().includes("tv")
            );
            if (tv) { this.map.fixtures[key] = tv.entity_id; changed = true; }
          }
        }
      }
      if (!this.map.christmas) {
        const xmas = Object.values(this.entities).find(e =>
          (e.entity_id.startsWith("light.") || e.entity_id.startsWith("switch.")) &&
          /twinkly|christmas|xmas|tree/i.test(`${e.entity_id} ${(e.attributes && e.attributes.friendly_name) || ""}`)
        );
        if (xmas) { this.map.christmas = xmas.entity_id; changed = true; }
      }
      if (changed) this.save();
    },

    // ----------------------------------------------------------------------
    // Smart Auto-Match & Entity Mapper UI
    // ----------------------------------------------------------------------
    autoMatch(silent = false) {
      if (!this.hooks) return;
      const all = Object.values(this.entities);
      const scoreMatch = (ent, keywords) => {
        const hay = `${ent.entity_id} ${(ent.attributes && ent.attributes.friendly_name) || ""}`.toLowerCase();
        let score = 0;
        for (const kw of keywords) {
          if (kw.length < 3) continue;
          if (hay.includes(kw)) score += kw.length;
        }
        return score;
      };
      const pickBest = (domains, keywords, used) => {
        let best = null, bestScore = 3;
        for (const e of all) {
          const dom = e.entity_id.split(".")[0];
          if (!domains.includes(dom) || (used && used.has(e.entity_id))) continue;
          const sc = scoreMatch(e, keywords);
          if (sc > bestScore) { bestScore = sc; best = e.entity_id; }
        }
        if (best && used) used.add(best);
        return best;
      };

      const used = new Set(Object.values(this.map.fixtures).filter(Boolean));
      for (const rm of this.hooks.state.rooms) {
        const roomWords = rm.label.toLowerCase().split(/\s+/);
        for (const fx of rm.fixtures) {
          if (fx.wallSwitchOnly) continue;
          const key = `${rm.id}::${fx.id}`;
          if (this.map.fixtures[key]) continue;
          const fxWords = fx.name.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/);
          const doms = fx.kind === "tv" ? ["media_player", "remote", "switch"] : ["light", "switch"];
          const hit = pickBest(doms, [...roomWords, ...fxWords], used);
          if (hit) this.map.fixtures[key] = hit;
        }
      }
      if (!this.map.climate) {
        const clim = all.find(e => e.entity_id.startsWith("climate."));
        if (clim) this.map.climate = clim.entity_id;
      }
      if (!this.map.camera) {
        const cam = pickBest(["camera"], ["reolink", "front", "driveway", "porch", "yard"]) ||
                    (all.find(e => e.entity_id.startsWith("camera."))?.entity_id || "");
        if (cam) this.map.camera = cam;
      }
      if (!this.map.cameraSpotlight) {
        const spot = pickBest(["light", "switch"], ["reolink", "spotlight", "floodlight"]);
        if (spot) this.map.cameraSpotlight = spot;
      }
      if (!this.map.cameraVehicle) {
        const veh = pickBest(["binary_sensor"], ["vehicle", "car", "driveway", "reolink"]);
        if (veh) this.map.cameraVehicle = veh;
      }
      for (const z of this.hooks.state.sprinklers) {
        if (this.map.sprinklers[z.id]) continue;
        const hit = pickBest(["switch", "valve"], ["bhyve", "sprinkler", "irrigation", ...z.name.toLowerCase().split(/\s+/)]);
        if (hit) this.map.sprinklers[z.id] = hit;
      }
      for (const sp of this.hooks.state.speakers) {
        if (this.map.speakers[sp.id]) continue;
        const hit = pickBest(["media_player"], sp.name.toLowerCase().replace(/[^a-z0-9\s]/g, "").split(/\s+/));
        if (hit) this.map.speakers[sp.id] = hit;
      }

      this.save();
      this.applyAllMappedStates();
      this.renderMapper();
      const cnt = this.countMapped();
      this.setStatus("connected", `Live · ${all.length} entities (${cnt} linked)`);
      if (!silent) {
        const btn = document.getElementById("haAutoMatchBtn");
        if (btn) {
          btn.textContent = `✓ ${cnt} Linked`;
          setTimeout(() => { btn.textContent = "✦ Auto-Match"; }, 1600);
        }
      }
    },

    buildSelect(domains, currentVal, onChange) {
      const sel = document.createElement("select");
      sel.className = "ha-map-select";
      const empty = document.createElement("option");
      empty.value = "";
      empty.textContent = "— Not linked —";
      sel.appendChild(empty);

      const list = Object.values(this.entities)
        .filter(e => domains.includes(e.entity_id.split(".")[0]))
        .sort((a, b) => {
          const an = (a.attributes && a.attributes.friendly_name) || a.entity_id;
          const bn = (b.attributes && b.attributes.friendly_name) || b.entity_id;
          return an.localeCompare(bn);
        });

      for (const e of list) {
        const opt = document.createElement("option");
        opt.value = e.entity_id;
        const fn = (e.attributes && e.attributes.friendly_name) || e.entity_id;
        opt.textContent = `${fn} (${e.entity_id.split(".")[0]})`;
        if (e.entity_id === currentVal) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener("change", () => {
        onChange(sel.value);
        this.save();
        if (sel.value && this.entities[sel.value]) this.applyEntityState(this.entities[sel.value]);
        this.setStatus("connected", `Live · ${Object.keys(this.entities).length} entities (${this.countMapped()} linked)`);
      });
      return sel;
    },

    renderMapper() {
      const list = document.getElementById("haMapList");
      if (!list || !this.hooks) return;
      list.innerHTML = "";
      const addTitle = (txt) => {
        const el = document.createElement("div");
        el.className = "ha-map-group-title";
        el.textContent = txt;
        list.appendChild(el);
      };
      const addRow = (label, domains, val, onChange) => {
        const row = document.createElement("div");
        row.className = "ha-map-row";
        const span = document.createElement("span");
        span.className = "ha-map-label";
        span.textContent = label;
        row.appendChild(span);
        row.appendChild(this.buildSelect(domains, val, onChange));
        list.appendChild(row);
      };

      if (this.activeTab === "lights") {
        for (const rm of this.hooks.state.rooms) {
          const controllable = rm.fixtures.filter(f => !f.wallSwitchOnly);
          if (!controllable.length) continue;
          addTitle(rm.label);
          for (const fx of controllable) {
            const key = `${rm.id}::${fx.id}`;
            const doms = fx.kind === "tv" ? ["media_player", "switch", "light"] : ["light", "switch", "input_boolean"];
            addRow(fx.name, doms, this.map.fixtures[key] || "", (v) => {
              this.map.fixtures[key] = v;
            });
          }
        }
      } else if (this.activeTab === "climate") {
        addTitle("Thermostat");
        addRow("Main Thermostat", ["climate"], this.map.climate || "", (v) => { this.map.climate = v; });
        addTitle("B-hyve Sprinklers");
        for (const z of this.hooks.state.sprinklers) {
          addRow(z.name, ["switch", "valve", "input_boolean"], this.map.sprinklers[z.id] || "", (v) => {
            this.map.sprinklers[z.id] = v;
          });
        }
      } else {
        addTitle("Holiday / Christmas Tree");
        addRow("🎄 Christmas Tree (Twinkly)", ["light", "switch", "input_boolean"], this.map.christmas || "", (v) => {
          this.map.christmas = v;
        });
        addTitle("Reolink Front Yard Camera");
        addRow("Camera Feed", ["camera"], this.map.camera || "", (v) => {
          this.map.camera = v;
          this.updateLiveCameraImg();
        });
        addRow("Camera Spotlight", ["light", "switch"], this.map.cameraSpotlight || "", (v) => {
          this.map.cameraSpotlight = v;
        });
        addRow("🚗 Driveway Car Sensor", ["binary_sensor"], this.map.cameraVehicle || "", (v) => {
          this.map.cameraVehicle = v;
        });
        addTitle("Home Audio");
        for (const sp of this.hooks.state.speakers) {
          addRow(sp.name.split(" · ")[0], ["media_player"], this.map.speakers[sp.id] || "", (v) => {
            this.map.speakers[sp.id] = v;
          });
        }
        addTitle("Room Light (Lux) Sensors");
        for (const s of this.hooks.state.luxSensors) {
          addRow(s.name, ["sensor"], this.map.luxSensors[s.roomId] || "", (v) => {
            this.map.luxSensors[s.roomId] = v;
          });
        }
      }
    },

    bindUI() {
      const urlInp = document.getElementById("haUrlInput");
      const tokInp = document.getElementById("haTokenInput");
      const connBtn = document.getElementById("haConnectBtn");
      const discBtn = document.getElementById("haDisconnectBtn");
      const autoBtn = document.getElementById("haAutoMatchBtn");

      if (urlInp) {
        urlInp.value = this.url;
        urlInp.addEventListener("input", () => this.checkHttpsWarning());
      }
      if (tokInp) tokInp.value = this.token;
      if (connBtn) {
        connBtn.addEventListener("click", () => {
          this.connect(urlInp ? urlInp.value : this.url, tokInp ? tokInp.value : this.token);
        });
      }
      if (discBtn) discBtn.addEventListener("click", () => this.disconnect());
      if (autoBtn) autoBtn.addEventListener("click", () => this.autoMatch(false));

      document.querySelectorAll(".seg-btn[data-ha-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(".seg-btn[data-ha-tab]").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          this.activeTab = btn.dataset.haTab;
          this.renderMapper();
        });
      });
    },
  };

  window.osbohomeHA = bridge;
})();
