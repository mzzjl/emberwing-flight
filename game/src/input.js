// Emberwing input: keyboard stick, rudder, throttle and mouse steering.
"use strict";
EW.makeInput = function makeInput(canvas, onAction) {
  const keys = {};
  const input = { climb: false, dive: false, left: false, right: false,
    rudderLeft: false, rudderRight: false, throttleUp: false,
    throttleDown: false, boost: false, mouseX: 0, mouseY: 0, mouseOn: false };

  function refresh() {
    input.climb = !!(keys.ArrowUp || keys.KeyW);
    input.dive = !!(keys.ArrowDown || keys.KeyS);
    input.left = !!keys.ArrowLeft;
    input.right = !!keys.ArrowRight;
    input.rudderLeft = !!keys.KeyA;
    input.rudderRight = !!keys.KeyD;
    input.throttleUp = !!(keys.ShiftLeft || keys.ShiftRight || keys.Equal);
    input.throttleDown = !!(keys.ControlLeft || keys.ControlRight || keys.Minus);
    input.boost = !!keys.Space;
  }
  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    keys[e.code] = true; refresh();
    EW.audio && EW.audio.unlock();
    onAction(e.code);
  });
  window.addEventListener("keyup", (e) => { keys[e.code] = false; refresh(); });
  canvas.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width - 0.5) * 1.6;
    input.mouseY = (0.5 - (e.clientY - r.top) / r.height) * 1.3;
    input.mouseOn = true;
  });
  canvas.addEventListener("pointerleave", () => {
    input.mouseX = 0; input.mouseY = 0; input.mouseOn = false;
  });
  canvas.addEventListener("pointerdown", () => { EW.audio && EW.audio.unlock(); onAction("Enter"); });
  return input;
};
