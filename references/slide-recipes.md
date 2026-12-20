# Slide recipes: mechanisms, not slides

These are the fiddly bits worth not rediscovering. Each is a *mechanism*; the layout, copy, proportions, colours and what it depicts are yours.
Adapt them to the content; do not paste a whole slide. Positions are absolute px on the 1920×1080 canvas (margins 110–140).

## Page furniture

```html
<section data-cam="problem" data-ch="1" data-section="Part I — The problem">   <!-- data-calm | data-calm="strong" | data-static | data-appendix | data-k="hook" -->
  <div class="frame"><div class="eyebrow" data-in data-scramble>01 · The problem</div>
    <h2 class="display" data-in>Plain clause, <span class="muted">quiet clause,</span> <em>the turn.</em></h2></div>
  …content, absolutely positioned…
  <aside class="notes">[0:40–1:15] "Spoken script." (click) "Next sentence." Sources: …</aside>
</section>
```

A **line-reveal** title: `<h2><span class="mask"><span>First line</span></span><span class="mask"><span>second line</span></span></h2>`.
A **chapter divider** (optional, used when a talk has parts): giant outlined numeral `-webkit-text-stroke:1.5px color-mix(in srgb,var(--accent) 45%,transparent); color:transparent; font-size:620px`, a mono part label, a line-reveal title, then a camera flight to a hero object.

## Marching-arrow pipeline, one node lit per click

```css
.step { position:relative }
.step:not(:last-child)::after { content:""; position:absolute; top:50%; right:-48px; width:36px; height:3px;
  background:repeating-linear-gradient(90deg,var(--accent) 0 8px,transparent 8px 14px); background-size:14px 3px; animation:dash .6s linear infinite }
@keyframes dash { to { background-position:14px 0 } }
.step.on { background:var(--accent); color:var(--on-accent) }
```
Mark nodes `data-lit`, add one `<span class="fragment" data-fx="lit" data-to="1">` per click (parts.js lights the first n+1).

## Ring with a comet (a loop / feedback)

```html
<svg viewBox="0 0 840 840"><path data-comet-path d="M420 120 A280 280 0 1 1 419.9 120" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
  <circle data-comet-dot r="7" fill="var(--accent)" opacity="0"/></svg>
```
Position the stage nodes around it (`left/top` px) and give them `data-lit`.

## Many → one (convergence)

Nodes on a circle: `transform: rotate(var(--a)) translateX(300px) rotate(calc(-1 * var(--a)))` with `--a` per node. Spokes are quadratic SVG paths from each node toward the
centre, drawn with `strokeDashoffset` on the click; the core scales in with `back.out(1.8)`. Use it only when the claim really is "scattered → one".

## State per click (behaviour over time, failure, takeover)

The strongest slide type in Deck B. One diagram of nodes + links; each click changes which links are live/dead and swaps one narration line.

```js
// main.js
FX.state = { show(el) { setState(el.closest("section"), +el.dataset.to); }, hide(el) { setState(el.closest("section"), +el.dataset.to - 1); } };
function setState(sec, n) {   // classes drive everything: .live .dead .stby on links/nodes, .on on the nth narration line
  sec.querySelectorAll("[data-s]").forEach(line => line.classList.toggle("on", +line.dataset.s === n));
  sec.querySelectorAll("[data-live]").forEach(x => x.classList.toggle("live", x.dataset.live.split(",").includes(String(n))));
}
```
Links are SVG paths with `stroke-dasharray` + `@keyframes flow { to { stroke-dashoffset: -48px } }` while `.live`; `.dead` dims and strikes them.

## A paired-bar comparison and a hero number

```html
<div class="num" style="font-size:124px"><span data-count data-to="78">78</span><small>%</small></div>
<span class="chip c1">Measured · held-out set</span>               <!-- say where the number comes from: Measured / Simulated / Estimated / Demo -->
<div class="bar"><label>Baseline</label><div class="track"><i data-bar data-w="3.3"></i></div><em>2.6 %</em></div>
<div class="bar hot"><label>Ours</label><div class="track"><i data-bar data-w="100"></i></div><em>78 %</em></div>
```

## The signature motif (derive it from the product, then repeat it)

A single visual device taken from what the product does, drawn once as a component and re-used on the cover, the hook, video frames and the HUD.
Deck B: detection reticle. Deck A: pulse line. Examples of the *kind* of thing: a tracking reticle (vision), a waveform (audio), a ticket stub notch
(booking), a cursor and caret (developer tools), a route line with waypoints (logistics), a ruler tick scale (measurement). Pick one; make it
cheap to place (`.reticle` with four corner `::before/::after` borders); reuse it in at least three places.

## A real image bleeding into the page

```css
.photo { position:absolute; right:0; top:0; bottom:0; width:1180px; -webkit-mask-image:linear-gradient(90deg,transparent,#000 38%); mask-image:linear-gradient(90deg,transparent,#000 38%) }
.photo img { width:100%; height:100%; object-fit:cover; filter:grayscale(.85) brightness(.55) contrast(1.15) }   /* dark deck; lighten for a light deck */
```
Lay the signature motif over the subject of the photo. Put the punchline on a click (`data-fx="punch"` effect: earlier lines to .28 opacity, motif turns to its alert colour).

## Real screens and video

- Screens: a 3D carousel (`.carousel` in parts.js) when there are 4–8 screens in a sequence; a tilted tall screenshot (`transform:rotateY(-8deg)`) with 3–4 callouts whose leader lines are `::before` bars and whose highlight boxes pulse (`.pulse`) when clicked.
- Video: frame it (rounded, 1px line, deep shadow). `<video data-autoplay muted loop playsinline>` plays only while its slide is shown and restarts each time; use `controls` for a demo you narrate.
- Phone mock: a rounded 390×820 shell with the real app UI inside (status bar, island, tab bar) when the deliverable is a notification or a mobile flow.

## Staircase / road for a plan

Steps positioned by `left: calc(var(--i) * Npx); bottom: calc(var(--i) * Mpx)` so the plan literally climbs; each is a fragment with a rise-and-scale entrance. A road: a 2 px line scaled from 0 to 1 on entry with milestone pins that scale up as the line passes.

## Ranked reasons (ledger)

Hairline-separated rows: `grid-template-columns: 90px 600px 1fr 280px` for index · claim · explanation · stat. No cards. Good for "why", "difficulties", "lessons".
