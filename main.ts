// Emberwing: Dawn Ring Run -- entry program for the make.fun flight
// game bounty. Node 22, standard library only. The playable game is
// the static site in game/ (index.html plus plain scripts, no network,
// no build step): a chase/cockpit flight game over a dawn valley --
// thread the rings, mind fuel and hull, land on runway 09.
// This program hands it in: it copies game/ and screenshots/ beside
// this file into the output directory and writes dossier.json, the
// summary the judge reads, using the kit's vendored library unchanged.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally by opening game/index.html in a desktop browser; the
// ?shot=cover|title|cockpit|landing presets render real states for
// screenshots: chase view with ring and runway ahead, the title and
// mission cards, the lit cockpit, and final approach to runway 09.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(
  `Emberwing handed in: game/, screenshots/ and dossier.json ` +
    `(${dossier.length} bytes) written to ${out}.`,
);
