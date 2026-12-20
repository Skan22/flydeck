# Designing the world (write `world.js` fresh for every deck)

The 3D world is not a background. In both source decks it is **a diorama of the thing the talk is about**, and the camera's
movement from slide to slide is part of the argument.

- Deck A (business analytics): columns raised on the regions of the product's market, heights = a per-area signal; a tower; arcs between places.
- Deck B (hardware monitoring): the watched things scattered on a point floor; devices floating over it; the camera flies down to one device on each divider.

Neither world would make sense behind the other's talk. If yours would, it is a template.

## The method (do it on paper first; ten minutes)

**1. Name the subject's physical reality.** Where does the thing happen, and what stands in that place? List 6–10 nouns from the real world of the
project, not from the software. (A booking platform for performers: a stage, a venue floor, a crowd, spotlights, speakers, a poster wall, a calendar.
A hospital triage tool: beds, corridors, monitors. A logistics tool: depots, trucks, routes.) If the project is purely abstract (a compiler, a protocol),
the nouns are its data structures made spatial: tokens in a stream, nodes in a graph, a stack, a queue.

**2. Choose the floor.** What does the world rest on? A real outline (use real coordinates → `gridPoints` + `inside`), a room plan, a sheet of dots (`lattice`),
a water plane, a stage. The floor sets the scale and tells the audience where they are.

**3. Choose the population.** One kind of small thing, many of them, via `instanced()`: audience heads, animals, columns, parcels, packets, leaves.
Give it a **per-item value** (a height, a colour, a brightness) that means something real, so the field can *show a metric rising* when the story gets tense.

**4. Choose 3–7 heroes.** Distinct, recognisable, hand-built objects (a mic stand, a camera, a server rack). Build them from primitives, line art
(`gizmo`) with a lit `core`, or load a real `.glb` from the project (`loadGLB`). They float/bob slightly. Each chapter divider flies the camera to a different one.
A hero should be something a viewer can name in one word.

**5. Choose the flows.** What moves between things? Money, requests, alerts, people. Draw them as `arc()`s with sparks; they carry the plot.

**6. Choose the weather.** `particles()` that suit the place: dust indoors, embers near heat, snow, pollen, data motes.

**7. Define 4–8 mood dials, each tied to the story.** `heat` = how bad the problem is; `calm` = resolved; `signal` = how much of the system is lit.
`update({t, dt, mood})` reads them. Each shot sets some of them. The deck's emotional arc is a path through the dial values.

**8. Write the shot list, one named shot per slide role.** Name them for meaning (`hook`, `problem`, `how`, `proof`, `ask`), not geometry. For each:
position `p`, target `t`, `roll` (±3–9°, **alternate the sign between neighbouring slides**), `fov` (34–44), `orbit` (0 on text slides, ≤.02 on hero shots),
`side` (pushes the subject into the right half), and the mood overrides `s`. Use `shotAround(target, {dist,h,az,side})` for close-ups on heroes.
Sequence them so successive slides change side of the world, height, or distance: the flight is what the audience feels.

**9. Keep the world out of the text.** Text sits left. Put the visual mass right or low. Dense slides get `data-calm`; use `side`; check every screenshot.

## world.js skeleton (shape only; the content is yours)

```js
import { THREE, rng, noise2, gridPoints, inside, instanced, lattice, gizmo, core, arc, particles, pulseRings, shotAround, loadGLB } from "./engine/prims.js";
export default {
  fog: .02,
  bloom: null,                      // { strength:.6, radius:.45, threshold:.3 } for dark worlds with glowing things
  build({ scene, color, reduced }) {
    const R = rng(7);
    // 1 floor …  2 population …  3 heroes …  4 flows …  5 weather …  (all topic-specific; add each to `scene`)
    const mood = { /* dial: resting value */ };
    const shots = { /* name: { p, t, roll, fov, orbit, side, s:{dial: value} } */ };
    return { mood, shots, update({ t, dt, mood }) { /* animate; read mood.* */ } };
  },
};
```

Colours come from the deck's tokens (`color("--accent")`, `color("--c1")`, `color("--paper")`) so the world always matches the page.
Budget: ≤ ~6,000 instances, device pixel ratio ≤ 1.5 (the engine already caps it).

## Worked sketches (to show the *kind* of thinking; do not reuse)

| Project | Floor | Population (value) | Heroes | Flows | Dial that carries the story |
|---|---|---|---|---|---|
| Performer booking marketplace | a venue floor plan | audience heads (energy rising as a booking confirms) | stage, mic stand, speaker stack, poster wall | request arcs from a calendar to the stage | `energy` |
| Warehouse robotics | a floor grid with aisle lines | pallets (fill level) | picking arm, conveyor, charging dock | route arcs for robots | `congestion` |
| Language-learning app | an open-book plane | letter glyph sprites (mastery) | speech bubble, flashcard, headphones | words travelling to a "memory" node | `fluency` |
| Network intrusion detector | a topology of hosts | packets (threat score) | firewall wall, sensor, SOC console | attack path arcs | `threat` |
| Crop-monitoring drones | a farm outline from GPS | plants (stress) | drone, soil probe, weather mast | telemetry arcs to a hub | `stress` |

Notice what repeats: the *structure* (floor → population with a meaningful value → heroes → flows → weather → dials → shots). Nothing else.

## Pitfalls

- Re-using columns, hexes, a lattice tower or floating icosahedra because they are in the engine docs. They are examples of primitives, not of worlds.
- A world with no value-bearing population: it becomes wallpaper. The population must be able to show a number changing.
- Heroes you cannot name in one word.
- Camera shots that only differ by a few degrees.
- Putting the visual mass behind the headline.
- A bloom pass on a light page (it greys everything). Bloom is for dark worlds with emissive heroes.
