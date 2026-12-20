<div align="center">

# 🎬 flydeck

### Slides that fly through a world built from your story.

A [Claude Code](https://claude.com/claude-code) skill that designs HTML presentations with a **live three.js world** behind
reveal.js slides, and ships them as **one offline file**.

[![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-d97757?style=for-the-badge)](https://claude.com/claude-code)
[![three.js](https://img.shields.io/badge/three.js-0.170-000000?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![reveal.js](https://img.shields.io/badge/reveal.js-5.2-f2e142?style=for-the-badge&logo=revealdotjs&logoColor=black)](https://revealjs.com)
[![License: MIT](https://img.shields.io/badge/license-MIT-2fd8c5?style=for-the-badge)](LICENSE)

<br>

<img src=".github/assets/demo.avif" width="100%" alt="Animated demo deck: the camera flies over a 3D night forest as slides about a wildfire sensor network appear one click at a time">

<sub>A demo deck for <b>Emberline</b>, a made-up wildfire sensor network. Recorded from the running deck.</sub>

<br><br>

**[Quick start](#-quick-start)** &nbsp;·&nbsp; **[What you get](#-what-you-get)** &nbsp;·&nbsp; **[How it works](#-how-it-works)** &nbsp;·&nbsp; **[On stage](#-on-stage)**

</div>

---

## 🚀 Quick start

```sh
git clone https://github.com/Skan22/flydeck ~/.claude/skills/flydeck
```

Then, in Claude Code:

```
/flydeck a 5-minute pitch for <your project>
```

> [!TIP]
> Give it your real material: screenshots, screen recordings, photos, a `.glb` model. Real things beat illustrations.

## 🎞 Five slides, one world

The camera never cuts. It flies, and the world reacts to what you are saying.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/slide-1.jpg" alt="Cover slide over a quiet forest"><br><sub><b>The hook.</b> A quiet forest, one ember.</sub></td>
    <td width="50%"><img src=".github/assets/slide-2.jpg" alt="Comparison bars while the forest burns"><br><sub><b>The problem.</b> The fire spreads as the bars grow.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/slide-3.jpg" alt="Four-step pipeline above sensor posts linked by arcs"><br><sub><b>The mechanism.</b> One click lights one step.</sub></td>
    <td width="50%"><img src=".github/assets/slide-4.jpg" alt="Large 90 seconds figure beside a sensor post"><br><sub><b>The number.</b> Counted up, with its source on the slide.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src=".github/assets/slide-5.jpg" alt="Closing request over the protected valley"><br><sub><b>The ask.</b> The fire is out, the network is lit.</sub></td>
    <td width="50%" align="center"><h3>Your deck will look<br>nothing like this.</h3><sub>That is the point.</sub></td>
  </tr>
</table>

## ✨ What you get

| | |
|---|---|
| 🌍 **A world from your topic** | A diorama of the thing you are talking about, not a stock particle background |
| 🎥 **Camera as storytelling** | Named shots, 2.4 s flights, a mood that shifts with the argument |
| 🖱 **One idea per click** | Scrambled eyebrows, line-reveal headings, count-ups, drawn paths |
| 📐 **Visuals that explain** | Each slide draws its own claim: a pipeline, a loop, a comparison, a state diagram |
| 🔍 **Honest numbers** | Every figure labelled measured, simulated, estimated or demo |
| 📦 **One offline file** | No Wi-Fi needed on stage (videos sit next to it in `media/`) |

## 🧠 How it works

```mermaid
flowchart LR
    A([📝 Topic and assets]) --> B[Brief]
    B --> C[Palette and motif]
    C --> D[3D world]
    D --> E[Slides]
    E --> F{Screenshots clean?}
    F -- no --> E
    F -- yes --> G([🎬 deck.offline.html])
```

The repo holds an **engine** and a **design method**, not a template. There is no sample deck to copy, on purpose.

<details>
<summary><b>📁 What's inside</b></summary>

<br>

| Path | Holds |
|---|---|
| [`SKILL.md`](SKILL.md) | The workflow Claude follows |
| [`engine/`](engine) | Camera flights, 3D building blocks, deck runtime, base styles |
| [`references/`](references) | Style system, world design, slide mechanisms |
| [`scripts/`](scripts) | Create, build and screenshot a deck |

</details>

<details>
<summary><b>🛠 Use the scripts without Claude</b></summary>

<br>

```sh
node scripts/new-deck.mjs /abs/project                 # empty deck shell
node scripts/build.mjs /abs/project/deck.html          # -> deck.offline.html
node scripts/snap.mjs file:///abs/project/deck.offline.html /abs/shots all
```

</details>

## 📋 Requirements

- **Node.js 22+** with npm
- **Chromium or Chrome**, for the screenshot check. If the binary is not called `chromium`, set `CHROME`, for example
  `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`

Developed on Linux. macOS and Windows are untested.

The first build installs the pinned packages in [`scripts/deps.json`](scripts/deps.json) into `~/.cache/flydeck`.

## 🎤 On stage

| Key | Does |
|---|---|
| <kbd>→</kbd> <kbd>Space</kbd> | Next |
| <kbd>←</kbd> | Back |
| <kbd>S</kbd> | Speaker notes window |
| <kbd>F</kbd> | Fullscreen |
| <kbd>Esc</kbd> | Overview |

---

<div align="center">

[MIT](LICENSE) licensed. The packages a build pulls in (reveal.js, three.js, GSAP, fonts, icons) keep their own licenses.

**If it gets you through a presentation, leave a ⭐**

</div>
