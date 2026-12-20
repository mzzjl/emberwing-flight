// Emberwing: Dawn Ring Run -- missions, palettes and tuning constants.
"use strict";
const EW = window.EW = {};

EW.W = 1280;
EW.H = 720;
EW.HORIZON = 302;

EW.MISSIONS = [
  {
    id: 1, name: "Dawn Ring Run", rings: 8, ringRadius: 74, fuel: 100,
    wind: 0, length: 5600, brief: "Thread 8 dawn rings, then land at Ember Field.",
    sky: ["#2c4a7c", "#7fb0d8", "#f6c177"], ground: ["#7fae56", "#5d8f43", "#c9b458"],
    sun: "#ffd98a", fog: "rgba(246,193,119,0.20)",
  },
  {
    id: 2, name: "Canyon Mail", rings: 10, ringRadius: 58, fuel: 88,
    wind: 14, length: 6800, brief: "Low mail run: 10 tight rings in gusting canyon wind.",
    sky: ["#3a5a86", "#93c2dd", "#f2d5a0"], ground: ["#b0894f", "#8a6a3e", "#d9b878"],
    sun: "#fff0b8", fog: "rgba(242,213,160,0.18)",
  },
  {
    id: 3, name: "Last Light Landing", rings: 6, ringRadius: 66, fuel: 62,
    wind: 6, length: 4800, brief: "Dusk, short fuel: 6 rings and a clean landing before dark.",
    sky: ["#1d2447", "#5a4a7c", "#e88a5a"], ground: ["#4c6b4a", "#38523c", "#8a7a4a"],
    sun: "#ff9a5c", fog: "rgba(232,138,90,0.22)",
  },
];

EW.TUNING = {
  minSpeed: 42, maxSpeed: 196, stallSpeed: 58, cruiseThrottle: 0.62,
  climbRate: 96, turnRate: 26, lateralRate: 150, gravitySink: 14,
  fuelBurn: 0.55, boostBurn: 2.4, ringScore: 250, ringFuel: 3,
  landingScore: 600, softLandingSink: 26,
};

EW.CONTROLS = [
  "Arrows / mouse  steer and climb      A / D  rudder",
  "Shift / Ctrl  throttle up / down     Space  boost",
  "C  cockpit / chase camera            P  pause     R  restart",
  "1 / 2 / 3  choose mission            Enter  take off",
];
