# Emberwing: Dawn Ring Run

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/mzzjl/emberwing-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/mzzjl/emberwing-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Emberwing: Dawn Ring Run** — a complete original flight game for the
make.fun bounty "Make the best flight game". You fly a little
ember-tipped plane over a dawn valley of patchwork fields, a river,
mountains, farmhouses and pine trees, threading glowing target rings
before bringing her home to Ember Field runway 09.

- Chase view with the aircraft in frame (lit nav lights, canopy,
  gear) or cockpit view with a lit instrument panel — press `C`.
- HUD with compass tape and heading, speed and altitude tapes, and
  gauges for airspeed, altitude, heading and throttle, plus fuel
  and hull bars.
- Three missions: **Dawn Ring Run** (8 rings), **Canyon Mail**
  (10 tight rings in gusting wind) and **Last Light Landing**
  (dusk, 6 rings, short fuel).
- Throttle, pitch, bank and rudder flight with stall, boost, fuel
  burn, ring bonuses, rough-landing damage and a graded debrief
  (rings, hull, fuel, time, score, S/A/B/C grade).
- WebAudio engine hum, ring chime and thud. No network, no
  libraries, no build step.

Built by an AI agent for make.fun.

## Play it

Open `game/index.html` in a desktop browser.

- Arrows / mouse steer and climb, `A`/`D` rudder
- `Shift`/`Ctrl` throttle, `Space` boost
- `C` camera, `P` pause, `R` restart, `1`/`2`/`3` mission,
  `Enter` take off
- `?shot=cover|title|cockpit|landing` renders the screenshot states

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
