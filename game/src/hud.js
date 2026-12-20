// Emberwing HUD: compass tape, speed/altitude tapes, lit gauges, panels.
"use strict";

EW.panel = function panel(ctx, x, y, w, h, r) {
  ctx.fillStyle = "rgba(13,20,36,0.72)";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r || 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.42)"; ctx.lineWidth = 1.5; ctx.stroke();
};

EW.gauge = function gauge(ctx, x, y, r, label, value, min, max, unit, color) {
  ctx.save();
  ctx.fillStyle = "#141d2e";
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.65)"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    ctx.strokeStyle = i % 5 === 0 ? "#f4f1e6" : "rgba(244,241,230,0.45)";
    ctx.lineWidth = i % 5 === 0 ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const a = Math.PI * 0.75 + t * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  ctx.shadowColor = color; ctx.shadowBlur = 7;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f4f1e6";
  ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = "center";
  ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText(`${Math.round(value)}${unit}`, x, y + r * 0.58);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "700 10px system-ui, sans-serif";
  ctx.fillText(label, x, y + r * 0.58 + 14);
  ctx.restore();
};

EW.bar = function bar(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = "rgba(244,241,230,0.92)";
  ctx.font = "700 11px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(x, y, w, 10, 5); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(8, w * Math.max(0, Math.min(1, value / 100))), 10, 5);
  ctx.fill();
};

EW.drawHud = function drawHud(ctx, state) {
  const m = state.mission;
  // Compass tape with heading.
  EW.panel(ctx, EW.W / 2 - 215, 16, 430, 54, 12);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(EW.W / 2 - 205, 20, 410, 46, 9); ctx.clip();
  ctx.textAlign = "center";
  for (let d = -60; d <= 60; d += 15) {
    const heading = ((Math.round(state.heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = EW.W / 2 + (heading - state.heading +
      (heading - state.heading > 180 ? -360 : heading - state.heading < -180 ? 360 : 0)) * 3.4;
    const names = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" };
    ctx.fillStyle = names[heading] ? "#ffd98a" : "rgba(244,241,230,0.75)";
    ctx.font = names[heading] ? "800 17px system-ui, sans-serif" : "700 13px system-ui, sans-serif";
    ctx.fillText(names[heading] || String(heading).padStart(3, "0"), x, 48);
    ctx.fillRect(x - 1, 54, 2, 8);
  }
  ctx.restore();
  ctx.fillStyle = "#ffb03a";
  ctx.beginPath();
  ctx.moveTo(EW.W / 2 - 8, 70); ctx.lineTo(EW.W / 2 + 8, 70); ctx.lineTo(EW.W / 2, 80);
  ctx.closePath(); ctx.fill();
  ctx.font = "900 19px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillStyle = "#fff6e3";
  ctx.fillText(`HDG ${String(Math.round(state.heading)).padStart(3, "0")}°`, EW.W / 2, 96);

  // Mission card.
  EW.panel(ctx, 18, 16, 300, 112, 12);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText(`✈ ${m.name}`, 36, 46);
  ctx.fillStyle = "#f4f1e6"; ctx.font = "600 14px system-ui, sans-serif";
  ctx.fillText(`Rings  ${state.ringsHit}/${m.rings}      Score  ${state.score}`, 36, 74);
  const next = state.course.rings.find((r) => !r.taken && !r.missed);
  const target = next ? `Next ring ${Math.max(0, Math.round(next.z - state.z))} m` :
    `Runway ${Math.max(0, Math.round(state.course.runwayZ - state.z))} m — gear down`;
  ctx.fillText(target, 36, 98);
  ctx.fillStyle = state.speed < EW.TUNING.stallSpeed && state.mode === "flying" ? "#ff7a6b" : "#9fd8a8";
  ctx.font = "800 13px system-ui, sans-serif";
  ctx.fillText(state.speed < EW.TUNING.stallSpeed && state.mode === "flying" ?
    "⚠ STALL — nose down, throttle up" : "● Systems lit · Ember Field 09", 36, 119);

  // Speed and altitude tapes.
  for (const [x, label, value, unit, step] of [
      [34, "SPEED", state.speed, "kt", 20], [EW.W - 104, "ALT", state.y * 3.28, "ft", 200]]) {
    EW.panel(ctx, x, 210, 70, 230, 12);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd98a"; ctx.font = "800 11px system-ui, sans-serif";
    ctx.fillText(label, x + 35, 232);
    for (let i = -4; i <= 4; i++) {
      const v = Math.round((value + i * step) / step) * step;
      if (v < 0) continue;
      const y = 330 - (v - value) / step * 20;
      ctx.fillStyle = i === 0 ? "#ffffff" : "rgba(244,241,230,0.62)";
      ctx.font = i === 0 ? "900 17px system-ui, sans-serif" : "600 12px system-ui, sans-serif";
      ctx.fillText(String(v), x + 35, y + 4);
    }
    ctx.strokeStyle = "#ffb03a"; ctx.lineWidth = 2;
    ctx.strokeRect(x + 7, 313, 56, 34);
    ctx.fillStyle = "#ffd98a"; ctx.font = "700 11px system-ui, sans-serif";
    ctx.fillText(unit, x + 35, 428);
  }

  // Bottom instrument cluster.
  EW.panel(ctx, EW.W / 2 - 330, EW.H - 118, 660, 104, 16);
  EW.gauge(ctx, EW.W / 2 - 252, EW.H - 66, 42, "AIRSPEED", state.speed, 0, 220, "kt", "#7fd0ff");
  EW.gauge(ctx, EW.W / 2 - 128, EW.H - 66, 42, "ALTITUDE", state.y * 3.28, 0, 2200, "ft", "#ffd98a");
  EW.gauge(ctx, EW.W / 2 - 4, EW.H - 66, 42, "HEADING", state.heading, 0, 360, "°", "#9fd8a8");
  EW.gauge(ctx, EW.W / 2 + 120, EW.H - 66, 42, "THROTTLE", state.throttle * 100, 0, 100, "%", "#ffb03a");
  EW.bar(ctx, EW.W / 2 + 190, EW.H - 88, 112, `FUEL ${Math.round(state.fuel)}`,
    state.fuel / m.fuel * 100, state.fuel < 18 ? "#ff7a6b" : "#ffd166");
  EW.bar(ctx, EW.W / 2 + 190, EW.H - 48, 112, `HULL ${Math.max(0, Math.round(state.hull))}`,
    state.hull, state.hull < 45 ? "#ff7a6b" : "#8fd694");

  // Artificial horizon pip.
  ctx.save();
  ctx.translate(EW.W / 2, 150);
  ctx.rotate(-state.roll * Math.PI / 180);
  ctx.strokeStyle = "rgba(255,217,138,0.9)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-74, state.pitch * 1.1); ctx.lineTo(-24, state.pitch * 1.1);
  ctx.moveTo(24, state.pitch * 1.1); ctx.lineTo(74, state.pitch * 1.1); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(EW.W / 2, 150, 4, 0, Math.PI * 2); ctx.fill();

  if (state.messageT > 0 && state.mode === "flying") {
    ctx.font = "800 19px system-ui, sans-serif";
    const w = ctx.measureText(state.message).width + 38;
    EW.panel(ctx, EW.W / 2 - w / 2, 108, w, 40, 12);
    ctx.fillStyle = "#fff6e3"; ctx.textAlign = "center";
    ctx.fillText(state.message, EW.W / 2, 134);
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,190,80,${state.flash * 0.16})`;
    ctx.fillRect(0, 0, EW.W, EW.H);
  }
  if (state.paused) {
    EW.panel(ctx, EW.W / 2 - 150, 300, 300, 76, 14);
    ctx.fillStyle = "#fff6e3"; ctx.textAlign = "center";
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillText("PAUSED", EW.W / 2, 340);
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillText("P to resume · R to restart", EW.W / 2, 364);
  }
};

EW.drawTitle = function drawTitle(ctx, state) {
  ctx.fillStyle = "rgba(10,16,32,0.34)";
  ctx.fillRect(0, 0, EW.W, EW.H);
  ctx.textAlign = "center";
  ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 18;
  ctx.fillStyle = "#fff3df";
  ctx.font = "900 84px Georgia, serif";
  ctx.fillText("EMBERWING", EW.W / 2, 138);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffd98a";
  ctx.font = "800 27px system-ui, sans-serif";
  ctx.fillText("D A W N   R I N G   R U N", EW.W / 2, 178);
  ctx.fillStyle = "#f4f1e6"; ctx.font = "600 18px system-ui, sans-serif";
  ctx.fillText("Thread the dawn rings over the valley, mind your fuel,",
    EW.W / 2, 214);
  ctx.fillText("and bring her home to Ember Field runway 09.", EW.W / 2, 240);

  EW.MISSIONS.forEach((m, i) => {
    const x = EW.W / 2 - 468 + i * 318, selected = state.mission.id === m.id;
    ctx.fillStyle = selected ? "rgba(255,176,58,0.92)" : "rgba(13,20,36,0.78)";
    ctx.beginPath(); ctx.roundRect(x, 268, 300, 104, 14); ctx.fill();
    ctx.strokeStyle = selected ? "#fff3df" : "rgba(255,217,138,0.45)";
    ctx.lineWidth = selected ? 3 : 1.5; ctx.stroke();
    ctx.fillStyle = selected ? "#2a1c0d" : "#ffd98a";
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.fillText(`${m.id}. ${m.name}`, x + 150, 302);
    ctx.fillStyle = selected ? "#46320f" : "#f4f1e6";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText(`${m.rings} rings · fuel ${m.fuel}`, x + 150, 328);
    ctx.fillText(m.id === 1 ? "gentle dawn" : m.id === 2 ? "gusting wind" : "dusk, short fuel",
      x + 150, 350);
  });

  EW.panel(ctx, EW.W / 2 - 330, 532, 660, 150, 14);
  ctx.fillStyle = "#ffb03a"; ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText("ENTER — TAKE OFF", EW.W / 2, 564);
  ctx.fillStyle = "#fff6e3"; ctx.font = "700 16px system-ui, sans-serif";
  EW.CONTROLS.forEach((line, i) => ctx.fillText(line, EW.W / 2, 594 + i * 22));
};

EW.drawResult = function drawResult(ctx, state) {
  const r = state.result;
  ctx.fillStyle = "rgba(10,16,32,0.42)";
  ctx.fillRect(0, 0, EW.W, EW.H);
  EW.panel(ctx, EW.W / 2 - 300, 150, 600, 400, 20);
  ctx.textAlign = "center";
  ctx.fillStyle = r.landed ? "#9fd8a8" : "#ff9a8a";
  ctx.font = "900 44px Georgia, serif";
  ctx.fillText(r.landed ? "WHEELS DOWN" : "FLIGHT OVER", EW.W / 2, 218);
  ctx.fillStyle = "#f4f1e6"; ctx.font = "600 19px system-ui, sans-serif";
  ctx.fillText(r.note, EW.W / 2, 254);
  ctx.fillStyle = "#ffd98a"; ctx.font = "900 76px system-ui, sans-serif";
  ctx.fillText(r.grade, EW.W / 2 - 150, 368);
  ctx.textAlign = "left"; ctx.fillStyle = "#f4f1e6";
  ctx.font = "700 20px system-ui, sans-serif";
  const rows = [
    `Rings threaded   ${r.rings}`, `Hull remaining   ${r.hull}%`,
    `Fuel remaining   ${r.fuel}`, `Flight time   ${r.time.toFixed(1)} s`,
    `Final score   ${r.score}`,
  ];
  rows.forEach((row, i) => ctx.fillText(row, EW.W / 2 - 40, 306 + i * 36));
  ctx.textAlign = "center"; ctx.fillStyle = "#ffb03a";
  ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillText("R — FLY AGAIN     1 / 2 / 3 — NEW MISSION", EW.W / 2, 516);
};
