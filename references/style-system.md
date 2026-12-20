# The style system: what is constant, what is invented per topic

Reverse-engineered from two decks made by the same generator: **Deck A** (a business-analytics pitch, light, 5 chapters) and
**Deck B** (a hardware monitoring system, dark, 4 parts + backup). Every claim below was checked in their source.
The decks look very different. What they share is a way of designing; the visuals themselves were rebuilt for each subject.

## 1. Constant: the machinery (this is what `engine/` implements)

| Rule | Deck A | Deck B |
|---|---|---|
| Layer stack: 3D canvas → readability wash → reveal.js on a fixed 1920×1080 canvas → persistent HUD | yes | yes |
| Every slide names a camera shot; change of slide = a 2.4 s `power3.inOut` flight; dense slides dim the world | `data-cam`, `data-calm` | `data-cam`, `data-dim` |
| Shot names say what the slide is about, not where the camera is | `engine`, `user`, `system`, `playbook` | `hook`, `problem`, `trad`, `how`, `diff`, `fail`, `cost`, `impact` |
| Eyebrow (mono, caps, rule, scrambled in) + headline whose second clause is the accent | yes | yes (+ a muted middle clause) |
| Entrance: blur-up stagger; numbers count up; bars grow; strokes draw on | y34/blur10/.95 s | y30/blur6/.9 s |
| One click = one idea; speaker notes carry a time range and the spoken script | `[SPEAKER 2 · ≈43 s]` | `[3:08–3:43]` |
| Numbers are labelled with where they come from | a note on honest figures, sources in notes | `REAL` / `SIM` / `CODE` chips |
| Variable fonts with a width axis; mono for every label | Hubot / Mona / Martian Mono (+ Manrope) | Hubot / Mona / Martian Mono |
| One accent for the ask/hot element + a hue per recurring thread, each with one meaning | T1–T4 colours | legend: one hue per data source, control path and alert |
| Real artefacts, not illustrations | the actual app, footage, hardware render | app screenshots in a 3D carousel, video, a render of the device, a real phone alert UI |
| Opens inside a situation or a claim, never on a bare title | an unexplained symptom, stated as a claim | a timestamped moment from the product's own feed |
| Closes on one concrete ask or a callback | a go signal + a time-boxed pilot | a callback that turns the opening problem around |

## 2. Invented per topic (this is what you must NOT copy)

| Decision | Deck A | Deck B | Why it differed |
|---|---|---|---|
| **The world** | columns raised on the **real regions of the market** the product serves, a tower, arcs between places | **3D models of the things the system watches** on a point floor, the watching devices floating above | each is a diorama of the thing the product operates on |
| **Signature motif** (returns across slides) | a **pulse line** (customer health) | a **detection reticle** (corner brackets: cover scan, hook lock, video frames, HUD corners, REC dot) | taken from what the product *does* |
| Atmosphere | warm light paper, white cards | near-black, glass cards, grain, scanline, bloom | hardware/vision story vs business story |
| Palette | orange + blue/green/ink | green + blue/amber/red | each hue carries that deck's own meaning |
| Structure | 5 chapters, a rail in the HUD | 4 parts with outlined-number dividers, backup appendix | length and audience |
| Slide visuals | 12 slides | **63 slide-specific style blocks** across 26 slides (see below) | each slide draws its own idea |
| Language, length, speakers | 3 speakers, ≈4.6 min of notes | one voice, 5 min, timed to the second | the brief |

Deck B's slide visuals were each built for their content: behaviour mini-simulations (dots that huddle, spread, line a wall, circle a point, one odd one out),
a wiring diagram whose connections go live/dead per click as the controller crashes, a before/after gap matrix with ✓/✗, a layered stack, a donut + business-model canvas,
a phone mock showing the real alert, a roadmap whose line fills, a digital-twin video. None of these is reusable as-is.
**That is the style: every slide's visual is the mechanism it describes.**

## 3. Decision rules: content shape → visual

Ask of every beat: *what is the relationship in this claim?* Then draw that relationship.

| Relationship in the claim | Draw it as | Click script |
|---|---|---|
| steps in order | pipeline of nodes, marching dashed arrows | one node lights per click |
| a loop / feedback | ring with a comet; stages around it | each click lights the next stage |
| many sources → one result | scattered nodes whose spokes converge on a core | one click draws the spokes in |
| architecture / data flow | in-slide 3D graph, packets travelling the edges | one stage of edges per click, caption swaps |
| behaviour over time, failure modes | a state diagram whose links go live/dead | one state per click, with a one-line narration |
| baseline vs ours | paired bars, ours coloured | bars grow on entry |
| a single decisive number | hero count-up + provenance chip + one comparison | on entry |
| the product itself | the real screenshots (3D carousel / tilted + callouts) or the real video framed | one screen per click |
| zoom levels (country → site) | depth stack | one level per click |
| ranked reasons | hairline rows: index · claim · explanation · stat | on entry |
| composition / cost | donut + legend | on entry |
| a plan over time | rising steps or a road whose line fills | one milestone per click |
| comparison of actors on capabilities | matrix of ✓ / ✗ / ~ | wipe to the gap |
| where / what the situation looks like | a real photo bleeding in, signature motif laid over it | punchline click dims the rest |

## 4. Tells that a deck is a template with new words (reject these)

- The world is generic (a field of columns, a tower, floating wire solids) instead of the subject's own objects.
- A recurring motif that has nothing to do with the product (a heartbeat line on a web app, a radar on a booking site).
- The slide order matches the last deck: cover → hook → divider → four cards → big name → pipeline → six numbers → carousel.
- A 3–4 card row used for every list.
- Camera shots named `survey`, `angle`, `top` (generic) instead of named for the slide's meaning.
- The same sentence shapes in headlines ("Three questions. Three engines.").
- Placeholder screenshots; a hero number with nothing to compare to.
- **Swap test:** move a slide into a deck about a different subject. If only the words need changing, the visual is not yet built from the content.
