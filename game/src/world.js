// Emberwing world: deterministic terrain, rings, runway and scenery.
"use strict";

EW.hash = function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

EW.buildCourse = function buildCourse(mission) {
  const rings = [];
  for (let i = 0; i < mission.rings; i++) {
    const t = (i + 1) / (mission.rings + 1);
    rings.push({
      z: 620 + t * (mission.length - 1500),
      x: Math.sin(i * 1.7 + mission.id) * 190 + (EW.hash(i * 9 + mission.id) - 0.5) * 90,
      y: 250 + Math.sin(i * 2.3 + mission.id * 2) * 105,
      r: mission.ringRadius, taken: false, missed: false,
    });
  }
  return { rings, runwayZ: mission.length, runwayX: 0 };
};

EW.scenery = function scenery(mission) {
  const items = [];
  for (let z = 240; z < mission.length + 1600; z += 150) {
    const side = EW.hash(z * 0.37) > 0.5 ? 1 : -1;
    items.push({ kind: "tree", z: z + EW.hash(z) * 90,
      x: side * (260 + EW.hash(z * 1.3) * 620), s: 0.8 + EW.hash(z * 2.1) * 0.9 });
    if (z % 750 < 150) items.push({ kind: "house", z: z + 60,
      x: -side * (420 + EW.hash(z * 3.7) * 380), s: 1 });
    if (z % 1050 < 150) items.push({ kind: "barn", z: z + 110,
      x: side * (560 + EW.hash(z * 5.3) * 300), s: 1.15 });
  }
  return items;
};

EW.terrainHeight = function terrainHeight(x, z) {
  return Math.max(0, Math.abs(x) - 520) * 0.16 +
    Math.max(0, Math.sin(z * 0.0016) - 0.72) * 90;
};

EW.project = function project(state, x, y, z) {
  const dz = z - state.z;
  if (dz < 8) return null;
  const scale = 880 / dz;
  const headingShift = ((state.heading - 42 + 540) % 360 - 180) * 2.2;
  return {
    x: EW.W / 2 + (x - state.x) * scale - headingShift * Math.min(1, dz / 900),
    y: EW.HORIZON - state.pitch * 2.4 + (state.y - y) * scale * 0.92,
    scale, dz,
  };
};
