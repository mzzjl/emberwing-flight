// Emberwing main: game loop, mission switching and screenshot presets.
"use strict";

const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
let state = EW.newFlight(EW.MISSIONS[0]);

function chooseMission(id) {
  const mission = EW.MISSIONS.find((m) => m.id === id) || EW.MISSIONS[0];
  const camera = state.camera;
  state = EW.newFlight(mission);
  state.camera = camera;
}

function onAction(code) {
  if (code === "Digit1") chooseMission(1);
  else if (code === "Digit2") chooseMission(2);
  else if (code === "Digit3") chooseMission(3);
  else if (code === "Enter" && state.mode !== "flying") EW.startFlight(state);
  else if (code === "KeyR") { EW.startFlight(state); }
  else if (code === "KeyP" && state.mode === "flying") state.paused = !state.paused;
  else if (code === "KeyC") state.camera = state.camera === "chase" ? "cockpit" : "chase";
}
const input = EW.makeInput(canvas, onAction);

// Screenshot presets render real, frozen states of the same game:
// ?shot=cover (chase, ring + runway ahead), ?shot=title,
// ?shot=cockpit (lit instruments), ?shot=landing (final approach).
function applyShotPreset(name) {
  if (!name) return;
  if (name === "title") {
    state.mode = "title"; state.y = 300; state.z = 260; state.speed = 118;
    state.pitch = 3; state.roll = -6; state.time = 24;
    return;
  }
  EW.startFlight(state);
  state.paused = false;
  state.time = 38; state.score = 840; state.ringsHit = 3;
  state.course.rings.slice(0, 3).forEach((r) => { r.taken = true; });
  if (name === "cover") {
    const ring = state.course.rings[3];
    state.z = ring.z - 620; state.x = ring.x - 26; state.y = ring.y + 8;
    state.speed = 128; state.heading = 42; state.pitch = 4; state.roll = -9;
    state.throttle = 0.68; state.fuel = 72; state.hull = 96;
    state.message = "Ring 4 ahead — thread it clean, then line up runway 09.";
    state.messageT = 9;
  } else if (name === "cockpit") {
    const ring = state.course.rings[4];
    state.camera = "cockpit";
    state.z = ring.z - 540; state.x = ring.x + 18; state.y = ring.y - 6;
    state.speed = 121; state.heading = 47; state.pitch = 2; state.roll = 7;
    state.throttle = 0.63; state.fuel = 64; state.hull = 92; state.score = 1120;
    state.ringsHit = 4; state.course.rings[3].taken = true;
    state.message = "Cockpit view — instruments lit, ring centred.";
    state.messageT = 9;
  } else if (name === "landing") {
    state.course.rings.forEach((r) => { r.taken = true; });
    state.ringsHit = state.mission.rings; state.score = 2280;
    state.z = state.course.runwayZ - 1050; state.x = -14; state.y = 86;
    state.speed = 84; state.heading = 42; state.pitch = -4; state.roll = 3;
    state.throttle = 0.34; state.fuel = 31; state.hull = 94;
    state.message = "Final approach, runway 09 — gear down, ease her in.";
    state.messageT = 9;
  }
  state.frozen = true;
}
applyShotPreset(new URLSearchParams(location.search).get("shot"));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    if (state.mode === "title") {
      state.time += dt;
      state.z += dt * 46;
      state.y = 300 + Math.sin(state.time * 0.4) * 16;
      state.roll = Math.sin(state.time * 0.35) * 7;
      state.pitch = 3;
      if (state.z > 2600) state.z = 500;
    } else {
      EW.stepFlight(state, input, dt);
    }
    EW.audio && EW.audio.setThrottle(state.throttle);
  }
  EW.drawScene(ctx, state);
  if (state.mode === "title") EW.drawTitle(ctx, state);
  else EW.drawHud(ctx, state);
  if (state.mode === "done") EW.drawResult(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
