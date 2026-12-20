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

**[Install](#-installation)** &nbsp;·&nbsp; **[Quick start](#-quick-start)** &nbsp;·&nbsp; **[What you get](#-what-you-get)** &nbsp;·&nbsp; **[How it works](#-how-it-works)** &nbsp;·&nbsp; **[On stage](#-on-stage)**

</div>

---

## 📦 Installation

### 1. Check you have

- **git**
- **Node.js 22+** with npm
- **Chromium or Chrome**, for the screenshot checks. If the binary is not called `chromium`, set `CHROME`, for example
  `export CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`

### 2. Install for your agent

**Claude Code**

```sh
git clone https://github.com/Skan22/flydeck ~/.claude/skills/flydeck
```

For a single project, clone into `.claude/skills/flydeck` inside that project instead.

**Other coding agents**

| Agent | Clone into |
|---|---|
| [Codex](https://developers.openai.com/codex/skills) | `~/.agents/skills/flydeck` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `~/.agents/skills/flydeck` or `~/.gemini/skills/flydeck` |
| [OpenCode](https://opencode.ai/docs/skills) | `~/.agents/skills/flydeck` or `~/.claude/skills/flydeck` |
| [Cursor](https://cursor.com/docs/skills) | `~/.claude/skills/flydeck` |
| Any other agent with a shell | Any folder, then tell it: `Read <folder>/SKILL.md and follow it.` |

```sh
git clone https://github.com/Skan22/flydeck ~/.agents/skills/flydeck
```

Folders come from each agent's documentation. Flydeck itself has only been tested with Claude Code.

### 3. Or let your agent install it

Paste this into the agent:

```text
Install the flydeck skill from https://github.com/Skan22/flydeck.
Clone it into the folder where you load personal skills, as "flydeck".
Check that Node.js is version 22 or newer, then read its SKILL.md and tell me how to start it.
```

### 4. Check it works

From the folder you cloned into (here, the Claude Code one):

```sh
node ~/.claude/skills/flydeck/scripts/new-deck.mjs /tmp/flydeck-check
node ~/.claude/skills/flydeck/scripts/build.mjs /tmp/flydeck-check/deck.html
```

The last command should print `wrote /tmp/flydeck-check/deck.offline.html`. The first build downloads the pinned packages in
[`scripts/deps.json`](scripts/deps.json) into `~/.cache/flydeck`, so it needs a network connection.

Restart your agent if the skill does not show up.

### Update or remove

```sh
git -C ~/.claude/skills/flydeck pull     # update
rm -rf ~/.claude/skills/flydeck ~/.cache/flydeck     # remove
```

## 🚀 Quick start

In Claude Code:

```
/flydeck a 5-minute pitch for <your project>
```

In other agents, ask for the deck and name the skill: `Use flydeck to make a 5-minute pitch for <your project>.`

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

Developed on Linux. macOS and Windows are untested.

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
