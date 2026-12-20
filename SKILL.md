---
name: flydeck
description: Use when asked to make a presentation, pitch, jury or defense deck, keynote or talk slides as HTML on any topic and it should feel cinematic: a live three.js world behind reveal.js slides, a camera that flies between named shots, scrambled eyebrows, line-reveal headings, count-ups, one idea per click, real screenshots and video, one offline HTML file. The world, palette, motif and slide visuals are designed fresh from the topic each time; nothing is a template.
---

# Flydeck

You are designing a deck, not filling one in. **This skill deliberately contains no sample deck, no default world and no slide catalogue.**
Two source decks (Deck A, Deck B) share a *machinery* and a *way of designing*; everything people see (the world, the
palette, the recurring motif, the slide visuals) was invented from each deck's own subject. Reproducing their visuals with new words is the failure mode.
Read `references/style-system.md` first: it separates what is constant from what is invented, with evidence.

## What the engine gives you (`engine/`, copied into each project)

| File | Does | Content? |
|---|---|---|
| `stage.js` | camera, 2.4 s flights between named shots, mood tweening, optional bloom, render loop | none: asks `world.js` |
| `prims.js` | verbs for building a world: `lights`, `terrain`, `sky`, `mergeGeometries`, `instanced`, `gridPoints`+`inside`, `lattice`, `gizmo`, `core`, `arc`, `particles`, `pulseRings`, `loadGLB`, `shotAround` | none |
| `deck.js` | reveal.js setup, HUD, entrances (line-reveal, blur-up, scramble, count-up, bars, path draw), click effects, per-slide hooks, video follow-the-slide | none |
| `parts.js` *(optional)* | carousel, depth stack, `lit` highlighter, path + comet, in-slide 3D graph | mechanics only |
| `base.css` / `parts.css` | layers, HUD, type atoms, fragments, opt-in film features. Reads tokens | no palette, no layouts |

## Workflow (do the steps in order; the early ones are where the quality comes from)

**0. Gather.** Topic, audience, language, time slot, venue (bright room or dark), and every real asset the project has: screenshots, screen recordings,
photos, device renders, logos, a `.glb`. Real artefacts beat illustrations. If assets are missing, say so; do not paint placeholders into the final deck.

**1. Write the brief** (in your reply or a `brief.md`; short). One sentence claim; the ask/decision; the story as beats, each with: *claim · the relationship inside it
(sequence? loop? many→one? before/after? over time?) · visual idea · clicks · shot name · seconds*. Open inside a situation or claim, not a title. End on one concrete ask or a callback.
Pick the **signature motif** (derived from what the product does) and the **world concept** (step 3 below). Check the beats against the rules in `style-system.md` §3 and §4.

**2. Scaffold and design the system.** `node <skill>/scripts/new-deck.mjs /abs/project [lang]` creates the shell. Then write `deck.css`:
choose light or dark *for this room and subject*; one accent for the hot element/ask plus a hue per recurring thread, **each hue meaning one thing**; a text-safe `-ink` shade of each;
optional film features (`class="fx-grain fx-scan fx-corners fx-live"` on `<html>`). Fonts default to the variable Hubot/Mona/Martian Mono family (the source decks' voice); change only with a reason.

**3. Design the world.** Write `world.js` from the topic following `references/world-design.md` (floor → population with a meaningful value → 3–7 nameable heroes → flows → weather → mood dials → named shots).
It must be a diorama of the *subject*. If it could sit behind a different talk, redo it.
It must also meet the **quality bar** there: lit, shadowed, shaped and layered. The first render is a draft.

**4. Write the slides** in `deck.html`. For each beat draw the relationship it describes (`style-system.md` §3; mechanisms in `references/slide-recipes.md`).
Use the entrance vocabulary on everything (`data-in`, `data-scramble`, `data-count`, `data-bar`, `data-draw`, `.mask`). One click = one idea (`.fragment`; `data-fx` for GSAP effects).
Add custom effects/hooks in `main.js` (`FX.name`, `SLIDES.key`). For a diagram whose parts appear in a chosen order, tag parts `data-at="k"` and add one `<span class="fragment" data-fx="at" data-to="n">` per click (parts.js lights every part with k ≤ n). If the engine changes, run `new-deck.mjs --sync` so the project's copy matches. Add speaker notes with a time range, the script and sources. Label every number with where it comes from.
Chapter dividers are optional. Use them only when the talk has parts, and fly the camera to a hero.

**5. Verify like a presenter.** First run the **world review** (`world-design.md`): screenshot with `WORLD=1` and fix until every shot passes.
Then the slides: `node <skill>/scripts/build.mjs /abs/project/deck.html` → `deck.offline.html` (add `--dev` while iterating), then
`node <skill>/scripts/snap.mjs file:///abs/project/deck.offline.html /tmp/shots all` (presses Space through the deck and saves each slide's end state as `s01.png`…; prints page errors; `OFFLINE=1` blocks the network; pass cumulative press counts instead of `all` to capture mid-click states).
Look at every screenshot: overlaps, text outside 1920×1080, world clutter behind text, a headline that is a template sentence, a missing asset. Then run the **swap test**
(`style-system.md` §4) on the world and on every slide. Fix before showing.

**6. Ship.** The single `deck.offline.html` plus the `media/` folder (videos stay external). Keys: → / Space next, ← back, S notes window, F fullscreen, Esc overview.

## Hard rules

- The background is refined and realistic by default: never ship a world of flat unlit primitives, and never skip the world review.
- Never carry over a world, motif, slide order, headline shape or layout from another deck, including the examples in this skill's references.
- Every slide's visual must be a drawing of that slide's claim. A card grid is allowed only when the content really is a set of parallel items.
- The camera shot names describe meaning (`hook`, `fail`, `cost`), not geometry. Neighbouring slides alternate roll sign and side of the world.
- Number provenance is visible on the slide (measured / simulated / estimated / demo) and sources are in the notes.
- Text stays left and legible; the world's visual mass stays right or low; dense slides are `data-calm`.
- One hot element per slide (`.pulse`). Bloom only on dark worlds.
- Respect `prefers-reduced-motion` (the engine does). Keep instances ≲ 6,000.

## Files

`references/style-system.md` (evidence + decision rules + template tells) · `references/world-design.md` (method) · `references/slide-recipes.md` (mechanisms) · `references/worked-example.md` (one derivation, for the process only) ·
`scripts/new-deck.mjs` (`--sync` re-copies the engine into a project after the skill changes), `build.mjs`, `snap.mjs`, `deps.json` (pinned packages, installed once into `~/.cache/flydeck`).
