// usage: node scripts/new-deck.mjs /abs/project-dir [lang]
//        node scripts/new-deck.mjs --sync /abs/project-dir      re-copy engine/ into an existing project (do this after the skill's engine changes; deck files are never touched)
// Creates an EMPTY deck project: the engine copied in, plus a bare shell. There are no sample slides and no default
// world on purpose: deck.css, world.js and the slides are written from the topic (see SKILL.md, steps 1-4).
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2), sync = argv[0] === "--sync";
const [dirArg, lang = "en"] = sync ? argv.slice(1) : argv;
if (!dirArg) { console.error("usage: node new-deck.mjs /abs/project-dir [lang]"); process.exit(1); }
const dir = resolve(dirArg);
if (sync) { cpSync(join(root, "engine"), join(dir, "engine"), { recursive: true }); console.log("engine synced into", dir); process.exit(0); }
if (existsSync(join(dir, "deck.html"))) { console.error("deck.html already exists in", dir, "- refusing to overwrite"); process.exit(1); }
mkdirSync(join(dir, "media"), { recursive: true });
cpSync(join(root, "engine"), join(dir, "engine"), { recursive: true });

writeFileSync(join(dir, "deck.html"), `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>TITLE · Live (N min)</title>
<!-- pkg:NAME/path is resolved by scripts/build.mjs from the pinned packages in scripts/deps.json -->
<link rel="stylesheet" href="pkg:reveal.js/dist/reveal.css" />
<link rel="stylesheet" href="pkg:@phosphor-icons/web/src/light/style.css" />
<link rel="stylesheet" href="pkg:@fontsource-variable/mona-sans/wdth.css" />
<link rel="stylesheet" href="pkg:@fontsource-variable/hubot-sans/wdth.css" />
<link rel="stylesheet" href="pkg:@fontsource-variable/martian-mono/wdth.css" />
<link rel="stylesheet" href="pkg:@fontsource-variable/manrope/index.css" />
<link rel="stylesheet" href="engine/base.css" />
<link rel="stylesheet" href="engine/parts.css" />
<link rel="stylesheet" href="deck.css" />
</head>
<body>
<canvas id="stage" aria-hidden="true"></canvas>
<div class="wash" aria-hidden="true"></div>
<div class="scanline" aria-hidden="true"></div>
<div class="grain" aria-hidden="true"></div>

<div class="hud" aria-hidden="true">
  <div class="corner c-tl"></div><div class="corner c-tr"></div><div class="corner c-bl"></div><div class="corner c-br"></div>
  <div class="top">
    <div class="brand"><i class="ph-light ph-ICON"></i><span>BRAND</span><small>/ descriptor</small><span class="live"><i></i>Live</span></div>
    <nav class="rail"><!-- <span data-ch="1"><i>01</i>Name</span> … one per chapter --></nav>
  </div>
  <div class="section"></div>
  <div class="count"></div>
</div>

<div class="reveal"><div class="slides">
<!-- slides: one <section data-cam="shot" data-ch="N" data-section="…"> each. Write them from the story, not from a catalogue. -->
</div></div>

<script type="module" src="main.js"></script>
</body>
</html>
`);

writeFileSync(join(dir, "deck.css"), `/* deck.css — DESIGN THIS FROM THE TOPIC (SKILL.md step 2). The values below are deliberately bland placeholders. */
:root {
  --bg: #f2f2f2; --bg-2: #e6e6e6; --paper: #f7f7f7;
  --ink: #111; --ink-2: #333; --ink-3: #777; --line: #d8d8d8; --hair: #e6e6e6;
  --card: #fff; --card-solid: #fff; --shadow: 0 10px 30px rgba(0,0,0,.08); --radius: 22px;
  --accent: #555; --accent-ink: #333; --accent-soft: #eee; --on-accent: #fff;
  --c1: #888; --c1-ink: #555; --c1-soft: #eee;  --c2: #888; --c2-ink: #555; --c2-soft: #eee;  --c3: #888; --c3-ink: #555; --c3-soft: #eee;
  --f-display: "Mona Sans Variable", system-ui, sans-serif; --f-wide: "Hubot Sans Variable", system-ui, sans-serif;
  --f-body: "Manrope Variable", system-ui, sans-serif; --f-mono: "Martian Mono Variable", ui-monospace, monospace;
  --wash: none;
}
/* slide layouts and the deck's own signature motif go below */
`);

writeFileSync(join(dir, "world.js"), `// world.js — WRITE THIS FROM THE TOPIC (SKILL.md step 3, references/world-design.md). This stub only proves the engine runs.
import { THREE, lattice } from "./engine/prims.js";
export default {
  fog: .02,
  build({ scene, color }) {
    scene.add(lattice({ w: 80, d: 80, step: 2, color: color("--ink-3"), opacity: .5 })); // REPLACE: the floor of the subject's real world
    return {
      mood: {},
      shots: { rest: { p: [0, 14, 28], t: [0, 0, 0], fov: 40 } }, // REPLACE: one named shot per slide role
      update() {},
    };
  },
};
`);

writeFileSync(join(dir, "main.js"), `import { createStage } from "./engine/stage.js";
import { startDeck, FX, SLIDES } from "./engine/deck.js";
import "./engine/parts.js";            // optional: carousel, depth, lit, comet, graph3d (delete if unused)
import world from "./world.js";
// import { GRAPHS } from "./engine/parts.js";   // GRAPHS.myId = { nodes, edges, bloom? } for <div class="graph3d" data-graph="myId">
// FX.myEffect = { show(el, instant) {}, hide(el) {} };       // custom click effects for this deck
// SLIDES.myKey = { enter(sec) {}, leave(sec) {} };           // custom per-slide behaviour (<section data-k="myKey">)

const stage = createStage(document.getElementById("stage"), world, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
startDeck({ stage });
`);
console.log("created", dir, "\nnext: write deck.css (tokens), world.js (the topic's world), slides in deck.html, then node scripts/build.mjs", join(dir, "deck.html"));
