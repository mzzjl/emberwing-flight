// Emberwing flight model: throttle, pitch, bank, stall, rings, landing.
"use strict";

EW.newFlight = function newFlight(mission) {
  const course = EW.buildCourse(mission);
  return {
    mode: "title", mission, course, scenery: EW.scenery(mission),
    x: 0, y: 26, z: 0, heading: 42, speed: 0, pitch: 0, roll: 0,
    throttle: 0, fuel: mission.fuel, hull: 100, score: 0, ringsHit: 0,
    time: 0, message: "Press Enter to take off from Ember Field.",
    messageT: 0, camera: "chase", paused: false, gear: true,
    sink: 0, windPhase: 0, prop: 0, result: null, flash: 0,
  };
};

EW.startFlight = function startFlight(state) {
  const fresh = EW.newFlight(state.mission);
  Object.assign(state, fresh, { mode: "flying", speed: 74, y: 120,
    throttle: EW.TUNING.cruiseThrottle,
    message: state.mission.brief, messageT: 5 });
  EW.audio && EW.audio.engine(true);
};

EW.stepFlight = function stepFlight(state, input, dt) {
  if (state.mode !== "flying" || state.paused) return;
  const T = EW.TUNING, m = state.mission;
  state.time += dt;
  state.prop += dt * (14 + state.throttle * 46);
  state.messageT = Math.max(0, state.messageT - dt);
  state.flash = Math.max(0, state.flash - dt * 2);

  if (input.throttleUp) state.throttle = Math.min(1, state.throttle + dt * 0.55);
  if (input.throttleDown) state.throttle = Math.max(0, state.throttle - dt * 0.55);
  const boost = input.boost && state.fuel > 0;
  const targetSpeed = T.minSpeed + state.throttle * (T.maxSpeed - T.minSpeed) +
    (boost ? 26 : 0) - state.pitch * 0.55;
  state.speed += (targetSpeed - state.speed) * Math.min(1, dt * 0.85);
  state.fuel = Math.max(0, state.fuel -
    dt * (T.fuelBurn * (0.35 + state.throttle) + (boost ? T.boostBurn : 0)));
  if (state.fuel <= 0) { state.throttle = 0; state.message = "Fuel dry — glide her home."; state.messageT = 2; }

  const pitchIn = (input.climb ? 1 : 0) - (input.dive ? 1 : 0) + input.mouseY;
  const rollIn = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.mouseX;
  state.pitch += (pitchIn * 17 - state.pitch) * Math.min(1, dt * 3.2);
  state.roll += (rollIn * 38 - state.roll) * Math.min(1, dt * 3.6);
  state.heading = (state.heading + state.roll * dt * (T.turnRate / 38) +
    ((input.rudderRight ? 1 : 0) - (input.rudderLeft ? 1 : 0)) * dt * 7 + 360) % 360;

  const lift = Math.max(0, (state.speed - T.stallSpeed) / 70);
  const gust = m.wind ? Math.sin(state.time * 0.9 + state.z * 0.002) * m.wind : 0;
  state.sink = state.pitch * (T.climbRate / 17) * Math.min(1, lift + 0.25) -
    (state.speed < T.stallSpeed ? T.gravitySink : 0);
  state.y += state.sink * dt;
  state.x += (state.roll * (T.lateralRate / 38) +
    ((input.rudderRight ? 1 : 0) - (input.rudderLeft ? 1 : 0)) * 42 + gust) * dt;
  state.x = Math.max(-760, Math.min(760, state.x));
  state.y = Math.min(640, state.y);
  const prevZ = state.z;
  state.z += state.speed * dt * 1.55;

  for (const ring of state.course.rings) {
    if (ring.taken || ring.missed || prevZ >= ring.z || state.z < ring.z) continue;
    const dist = Math.hypot(state.x - ring.x, state.y - ring.y);
    if (dist <= ring.r) {
      ring.taken = true; state.ringsHit++;
      state.score += T.ringScore + Math.round((1 - dist / ring.r) * 100);
      state.fuel = Math.min(m.fuel, state.fuel + T.ringFuel);
      state.flash = 1;
      state.message = `Ring ${state.ringsHit}/${m.rings} clean — +fuel, keep her level.`;
      EW.audio && EW.audio.chime();
    } else {
      ring.missed = true;
      state.message = "Ring missed. The next one is already waiting.";
      EW.audio && EW.audio.thud();
    }
    state.messageT = 3.2;
  }

  const ground = EW.terrainHeight(state.x, state.z);
  const onRunway = Math.abs(state.x - state.course.runwayX) < 95 &&
    state.z > state.course.runwayZ - 420 && state.z < state.course.runwayZ + 520;
  if (state.y <= ground + 4) {
    state.y = ground + 4;
    if (onRunway && state.speed < 118 && state.sink > -T.softLandingSink) {
      EW.finishFlight(state, true);
    } else if (state.speed < 70 && Math.abs(state.x) < 300) {
      state.hull -= 18;
      EW.finishFlight(state, state.hull > 0, "Rough field landing");
    } else {
      state.hull -= 55;
      EW.finishFlight(state, false, "She came down hard");
    }
    return;
  }
  if (state.z > state.course.runwayZ + 900) {
    EW.finishFlight(state, false, "Overshot Ember Field");
  }
};

EW.finishFlight = function finishFlight(state, landed, note) {
  state.mode = "done";
  const m = state.mission;
  const ringBonus = state.ringsHit * EW.TUNING.ringScore;
  const landingBonus = landed ? EW.TUNING.landingScore +
    Math.round(state.hull * 2 + state.fuel * 3) : 0;
  state.score = Math.max(state.score, ringBonus) + landingBonus;
  state.result = {
    landed, note: note || (landed ? "Wheels down at Ember Field" : "Flight over"),
    rings: `${state.ringsHit}/${m.rings}`, hull: Math.max(0, Math.round(state.hull)),
    fuel: Math.round(state.fuel), time: state.time, score: state.score,
    grade: !landed ? "—" : state.ringsHit === m.rings && state.hull > 90 ? "S" :
      state.ringsHit >= m.rings - 1 ? "A" : state.ringsHit >= m.rings / 2 ? "B" : "C",
  };
  EW.audio && EW.audio.engine(false);
  if (landed) EW.audio && EW.audio.chime();
};
