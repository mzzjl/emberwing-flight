// Emberwing renderer: dawn sky, patchwork valley, river, runway, rings,
// scenery and the aircraft herself in chase or cockpit view.
"use strict";

EW.drawScene = function drawScene(ctx, state) {
  const m = state.mission;
  EW.drawSky(ctx, state);
  EW.drawMountains(ctx, state);
  EW.drawGround(ctx, state);
  EW.drawRiver(ctx, state);
  EW.drawRunway(ctx, state);
  const far = [...state.scenery]
    .filter((it) => it.z > state.z - 40 && it.z < state.z + 3200)
    .sort((a, b) => b.z - a.z);
  for (const item of far) EW.drawSceneryItem(ctx, state, item);
  const rings = [...state.course.rings]
    .filter((r) => !r.taken && r.z > state.z - 30)
    .sort((a, b) => b.z - a.z);
  for (const ring of rings) EW.drawRing(ctx, state, ring);
  ctx.fillStyle = m.fog;
  ctx.fillRect(0, EW.HORIZON - 46, EW.W, 92);
  if (state.camera === "cockpit") EW.drawCockpit(ctx, state);
  else EW.drawAircraft(ctx, state);
};

EW.drawSky = function drawSky(ctx, state) {
  const m = state.mission;
  const g = ctx.createLinearGradient(0, 0, 0, EW.HORIZON + 30);
  g.addColorStop(0, m.sky[0]); g.addColorStop(0.58, m.sky[1]); g.addColorStop(1, m.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, EW.W, EW.HORIZON + 30);
  const sunX = 1010 - ((state.heading - 42 + 540) % 360 - 180) * 3;
  const glow = ctx.createRadialGradient(sunX, 128, 8, sunX, 128, 190);
  glow.addColorStop(0, "rgba(255,240,200,0.95)");
  glow.addColorStop(0.25, "rgba(255,214,140,0.45)");
  glow.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, -60, 400, 380);
  ctx.fillStyle = m.sun;
  ctx.beginPath(); ctx.arc(sunX, 128, 34, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 16; i++) {
    const cx = ((EW.hash(i * 7.3) * 1600 - state.z * 0.012 - state.x * 0.05) % 1500 + 1500) % 1500 - 110;
    const cy = 42 + EW.hash(i * 3.1) * 168, s = 0.6 + EW.hash(i * 5.7) * 1.15;
    ctx.fillStyle = i % 3 ? "rgba(255,246,235,0.78)" : "rgba(255,220,190,0.66)";
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, cy + dy * s, r * s * 1.55, r * s * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(40,50,80,0.65)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const bx = 150 + i * 52 + Math.sin(state.time * 0.7 + i) * 8;
    const by = 96 + (i % 3) * 22 + Math.cos(state.time + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by); ctx.quadraticCurveTo(bx - 3, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 6, bx + 9, by); ctx.stroke();
  }
};

EW.drawMountains = function drawMountains(ctx, state) {
  const layers = [
    { base: EW.HORIZON + 4, amp: 118, color: "#5a6f96", snow: "#eef3f8", seed: 3 },
    { base: EW.HORIZON + 14, amp: 76, color: "#46604f", snow: "#dfe9e2", seed: 11 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath(); ctx.moveTo(-20, layer.base);
    const peaks = [];
    for (let i = 0; i <= 14; i++) {
      const px = -20 + i * (EW.W + 40) / 14 -
        ((state.z * 0.01 + state.x * 0.03) % 92);
      const py = layer.base - 18 - EW.hash(layer.seed + i * 1.93) * layer.amp;
      peaks.push([px, py]);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 46, layer.base - 8 - EW.hash(layer.seed + i * 4.7) * 26);
    }
    ctx.lineTo(EW.W + 20, layer.base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = layer.snow;
    for (const [px, py] of peaks) {
      if (py > layer.base - 58) continue;
      ctx.beginPath();
      ctx.moveTo(px - 17, py + 20); ctx.lineTo(px, py); ctx.lineTo(px + 17, py + 20);
      ctx.lineTo(px + 6, py + 15); ctx.lineTo(px, py + 22); ctx.lineTo(px - 7, py + 14);
      ctx.closePath(); ctx.fill();
    }
  }
};

EW.drawGround = function drawGround(ctx, state) {
  const m = state.mission;
  ctx.fillStyle = m.ground[1];
  ctx.fillRect(0, EW.HORIZON, EW.W, EW.H - EW.HORIZON);
  const bands = 26;
  for (let i = bands - 1; i >= 0; i--) {
    const d0 = 30 + Math.pow(i / bands, 2.1) * 3400;
    const d1 = 30 + Math.pow((i + 1) / bands, 2.1) * 3400;
    const zBand = Math.floor((state.z + d0) / 260);
    const y0 = EW.HORIZON - state.pitch * 2.4 + (state.y) * (880 / d0) * 0.92;
    const y1 = EW.HORIZON - state.pitch * 2.4 + (state.y) * (880 / d1) * 0.92;
    const top = Math.min(y0, EW.H), bottom = Math.min(y1, EW.H);
    if (bottom <= EW.HORIZON - 60 || top >= EW.H) continue;
    const cols = 9;
    for (let c = 0; c < cols; c++) {
      const wx0 = -1500 + c * (3000 / cols), wx1 = wx0 + 3000 / cols;
      const p = (wx, d) => EW.W / 2 + (wx - state.x) * (880 / d);
      const shade = EW.hash(zBand * 13.7 + c * 7.9 + m.id);
      ctx.fillStyle = shade > 0.72 ? m.ground[2] : shade > 0.34 ? m.ground[0] : m.ground[1];
      ctx.beginPath();
      ctx.moveTo(p(wx0, d1), bottom); ctx.lineTo(p(wx1, d1), bottom);
      ctx.lineTo(p(wx1, d0), top); ctx.lineTo(p(wx0, d0), top);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.strokeStyle = "rgba(90,70,45,0.55)"; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let d = 3400; d >= 60; d -= 160) {
    const wx = -330 + Math.sin((state.z + d) * 0.0011) * 90;
    const sx = EW.W / 2 + (wx - state.x) * (880 / d);
    const sy = EW.HORIZON - state.pitch * 2.4 + state.y * (880 / d) * 0.92;
    if (d === 3400) ctx.moveTo(sx, sy); else ctx.lineTo(sx, Math.min(sy, EW.H));
  }
  ctx.stroke();
};

EW.drawRiver = function drawRiver(ctx, state) {
  ctx.lineCap = "round";
  for (const [width, color] of [[26, "rgba(70,130,175,0.85)"], [13, "rgba(140,200,235,0.9)"]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    let started = false;
    for (let d = 3300; d >= 90; d -= 130) {
      const wx = 430 + Math.sin((state.z + d) * 0.00085 + 1.4) * 240;
      const sx = EW.W / 2 + (wx - state.x) * (880 / d);
      const sy = EW.HORIZON - state.pitch * 2.4 + state.y * (880 / d) * 0.92;
      if (sy > EW.H + 30) continue;
      if (!started) { ctx.moveTo(sx, sy); started = true; }
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }
};

EW.drawRunway = function drawRunway(ctx, state) {
  const z0 = state.course.runwayZ - 420, z1 = state.course.runwayZ + 520;
  if (z1 < state.z - 60) return;
  const corners = [[-62, z1], [62, z1], [62, z0], [-62, z0]]
    .map(([x, z]) => EW.project(state, x, 0, Math.max(z, state.z + 24)));
  if (corners.some((p) => !p)) return;
  ctx.fillStyle = "#3c4148";
  ctx.beginPath();
  corners.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f4f1e6"; ctx.lineWidth = 3; ctx.stroke();
  for (let z = z0 + 50; z < z1 - 30; z += 105) {
    const a = EW.project(state, 0, 0, Math.max(z, state.z + 24));
    const b = EW.project(state, 0, 0, Math.max(z + 52, state.z + 26));
    if (!a || !b) continue;
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = Math.max(1, a.scale * 4);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (const side of [-1, 1]) {
    for (let z = z0; z <= z1; z += 118) {
      const p = EW.project(state, side * 74, 0, Math.max(z, state.z + 24));
      if (!p) continue;
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.6, p.scale * 3.2), 0, Math.PI * 2); ctx.fill();
    }
  }
  const label = EW.project(state, 0, 0, z0 + 130);
  if (label && label.dz < 2600) {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = `700 ${Math.max(11, label.scale * 34)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("09", label.x, label.y);
  }
  const tower = EW.project(state, 165, 0, z0 + 260);
  if (tower && tower.dz < 3000) {
    const s = tower.scale;
    ctx.fillStyle = "#e8e2d4";
    ctx.fillRect(tower.x - 13 * s, tower.y - 118 * s, 26 * s, 118 * s);
    ctx.fillStyle = "#2c4a7c";
    ctx.fillRect(tower.x - 22 * s, tower.y - 148 * s, 44 * s, 34 * s);
    ctx.fillStyle = "#bfe3f2";
    ctx.fillRect(tower.x - 18 * s, tower.y - 142 * s, 36 * s, 20 * s);
    ctx.fillStyle = "#c8553d";
    ctx.beginPath();
    ctx.moveTo(tower.x - 26 * s, tower.y - 148 * s);
    ctx.lineTo(tower.x, tower.y - 172 * s);
    ctx.lineTo(tower.x + 26 * s, tower.y - 148 * s);
    ctx.closePath(); ctx.fill();
  }
};

EW.drawSceneryItem = function drawSceneryItem(ctx, state, item) {
  const p = EW.project(state, item.x, 0, item.z);
  if (!p || p.y > EW.H + 80 || p.x < -160 || p.x > EW.W + 160) return;
  const s = p.scale * item.s;
  if (item.kind === "tree") {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(p.x + 8 * s, p.y, 26 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6b4a2f";
    ctx.fillRect(p.x - 3 * s, p.y - 34 * s, 6 * s, 34 * s);
    for (const [dx, dy, r, c] of [[0, -62, 30, "#2f6b3a"], [-20, -44, 21, "#3c7f47"],
        [20, -46, 22, "#357544"], [0, -84, 20, "#4a9455"]]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(p.x + dx * s, p.y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    const barn = item.kind === "barn";
    const w = (barn ? 92 : 72) * s, h = (barn ? 52 : 44) * s;
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(p.x + 10 * s, p.y, w * 0.62, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = barn ? "#a8442f" : "#efe6d2";
    ctx.fillRect(p.x - w / 2, p.y - h, w, h);
    ctx.fillStyle = barn ? "#6e2f22" : "#8a5a3b";
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2 - 8 * s, p.y - h);
    ctx.lineTo(p.x, p.y - h - 30 * s);
    ctx.lineTo(p.x + w / 2 + 8 * s, p.y - h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(p.x - w * 0.3, p.y - h * 0.68, 13 * s, 13 * s);
    ctx.fillRect(p.x + w * 0.16, p.y - h * 0.68, 13 * s, 13 * s);
    ctx.fillStyle = "#4a3626";
    ctx.fillRect(p.x - 8 * s, p.y - 28 * s, 16 * s, 28 * s);
  }
};

EW.drawRing = function drawRing(ctx, state, ring) {
  const p = EW.project(state, ring.x, ring.y, ring.z);
  if (!p) return;
  const next = state.course.rings.find((r) => !r.taken && !r.missed);
  const isNext = ring === next;
  const rx = ring.r * p.scale, ry = rx * 0.94;
  if (rx < 3) return;
  ctx.save();
  ctx.shadowColor = isNext ? "rgba(255,180,60,0.95)" : "rgba(120,200,255,0.7)";
  ctx.shadowBlur = isNext ? 26 : 12;
  ctx.strokeStyle = ring.missed ? "rgba(200,90,80,0.55)" : isNext ? "#ffb03a" : "#7fd0ff";
  ctx.lineWidth = Math.max(2.5, p.scale * 7);
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = Math.max(1, p.scale * 2);
  ctx.setLineDash([Math.max(4, rx * 0.16), Math.max(4, rx * 0.11)]);
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + state.time * (isNext ? 0.9 : 0.25);
    ctx.fillStyle = isNext ? "#ffe29a" : "#dff4ff";
    ctx.beginPath();
    ctx.arc(p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry,
      Math.max(1.6, p.scale * 3.4), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (isNext && p.dz < 2400 && state.mode === "flying") {
    ctx.fillStyle = "rgba(20,26,44,0.72)";
    const label = `RING ${state.ringsHit + 1} · ${Math.round(p.dz)} m`;
    ctx.font = "700 15px system-ui, sans-serif";
    const w = ctx.measureText(label).width + 22;
    ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - ry - 42, w, 27, 8); ctx.fill();
    ctx.fillStyle = "#ffd98a"; ctx.textAlign = "center";
    ctx.fillText(label, p.x, p.y - ry - 23);
  }
};

EW.drawAircraft = function drawAircraft(ctx, state) {
  const cx = EW.W / 2, cy = 466 - state.pitch * 3.2;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-state.roll * Math.PI / 180 * 0.82);
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.beginPath(); ctx.ellipse(16, 118, 190, 20, 0, 0, Math.PI * 2); ctx.fill();
  // Wings with ember tips and lit navigation lights.
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, 0, side * 300, 0);
    grad.addColorStop(0, "#e8eef4"); grad.addColorStop(0.72, "#c3d2de"); grad.addColorStop(1, "#e2703a");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 26, -6); ctx.lineTo(side * 302, 34);
    ctx.lineTo(side * 312, 58); ctx.lineTo(side * 40, 44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(50,70,95,0.55)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = side < 0 ? "#ff4d4d" : "#3dff7a";
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(side * 306, 46, 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#33465e";
    ctx.fillRect(side * 118 - 4, 42, 8, 34);
    ctx.fillStyle = "#1d2733";
    ctx.beginPath(); ctx.ellipse(side * 118, 82, 15, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9fb4c4";
    ctx.beginPath(); ctx.arc(side * 118, 82, 6, 0, Math.PI * 2); ctx.fill();
  }
  // Tailplane and fin.
  ctx.fillStyle = "#d7e2ec";
  ctx.beginPath();
  ctx.moveTo(-118, 66); ctx.lineTo(118, 66); ctx.lineTo(96, 88); ctx.lineTo(-96, 88);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e2703a";
  ctx.beginPath();
  ctx.moveTo(-7, 18); ctx.lineTo(4, -72); ctx.lineTo(30, -66); ctx.lineTo(24, 30);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff3df";
  ctx.font = "900 25px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("E", 11, -30);
  // Fuselage, canopy, stripes.
  const body = ctx.createLinearGradient(-46, 0, 46, 0);
  body.addColorStop(0, "#93a9bc"); body.addColorStop(0.38, "#f2f6f9");
  body.addColorStop(0.62, "#dbe7ef"); body.addColorStop(1, "#7e96ab");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 8, 47, 96, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e2703a";
  ctx.beginPath(); ctx.ellipse(0, 58, 40, 13, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = "#274b66";
  ctx.beginPath(); ctx.ellipse(0, -34, 30, 43, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(170,225,250,0.9)";
  ctx.beginPath(); ctx.ellipse(-9, -48, 15, 27, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4c99b";
  ctx.beginPath(); ctx.arc(3, -38, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a3a26";
  ctx.beginPath(); ctx.arc(3, -45, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#33465e";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.fillText("EMBERWING", -128, 30);
  ctx.fillText("EMBERWING", 128, 30);
  // Vertical fin nearest the camera, ember orange with the house E.
  ctx.fillStyle = "#e2703a";
  ctx.beginPath();
  ctx.moveTo(-6, 96); ctx.lineTo(2, 6); ctx.lineTo(26, 12); ctx.lineTo(20, 96);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(50,70,95,0.55)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#fff3df";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("E", 11, 52);
  ctx.restore();
};

EW.drawCockpit = function drawCockpit(ctx, state) {
  ctx.save();
  ctx.translate(EW.W / 2, EW.H);
  ctx.rotate(-state.roll * Math.PI / 180 * 0.35);
  ctx.fillStyle = "#232b38";
  ctx.beginPath();
  ctx.moveTo(-760, 40); ctx.lineTo(-430, -178); ctx.lineTo(430, -178);
  ctx.lineTo(760, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#303b4c";
  ctx.beginPath(); ctx.ellipse(0, -132, 470, 74, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.5)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -132, 470, 74, 0, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#e2703a";
  ctx.beginPath(); ctx.ellipse(0, -176, 92, 30, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(190,225,245,0.20)";
  ctx.beginPath();
  ctx.moveTo(-430, -178); ctx.lineTo(-250, -470); ctx.lineTo(-196, -470); ctx.lineTo(-330, -178);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(430, -178); ctx.lineTo(250, -470); ctx.lineTo(196, -470); ctx.lineTo(330, -178);
  ctx.closePath(); ctx.fill();
  ctx.restore();
};
