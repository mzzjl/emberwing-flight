// Emberwing sound: tiny WebAudio synth -- engine hum, ring chime, thud.
"use strict";
EW.audio = (() => {
  let ctx = null, engineOsc = null, engineGain = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const c = ensure(); if (!c) return;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(g).connect(c.destination);
    osc.start(); osc.stop(c.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    engine(on) {
      const c = ensure(); if (!c) return;
      if (on && !engineOsc) {
        engineOsc = c.createOscillator(); engineGain = c.createGain();
        engineOsc.type = "sawtooth"; engineOsc.frequency.value = 72;
        engineGain.gain.value = 0.018;
        engineOsc.connect(engineGain).connect(c.destination);
        engineOsc.start();
      } else if (!on && engineOsc) {
        engineOsc.stop(); engineOsc = null; engineGain = null;
      }
    },
    setThrottle(t) { if (engineOsc) engineOsc.frequency.value = 62 + t * 58; },
    chime() { tone(880, 0.22, "sine", 0.08); setTimeout(() => tone(1318, 0.3, "sine", 0.07), 90); },
    thud() { tone(120, 0.25, "triangle", 0.1, 55); },
  };
})();
