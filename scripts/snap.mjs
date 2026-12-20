// usage: node scripts/snap.mjs file:///abs/deck.offline.html <outdir> all            one screenshot per slide, taken AFTER all its clicks (s01.png, s02.png, …)
//        node scripts/snap.mjs file:///abs/deck.offline.html <outdir> <n> <n> …      screenshots after n cumulative Space presses (k<n>.png), for mid-click states
// Presses Space like a presenter, so clicks/effects run exactly as on stage. Prints page errors (none = clean).
// env: OFFLINE=1 blocks all network · EVAL='js' prints a page expression after each shot (the deck is window.deck) · PORT=9333 · CHROME=/path/to/chrome
//      WORLD=1 hides slides, HUD and wash, to judge the 3D world on its own
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
const [url, out, ...args] = process.argv.slice(2), PORT = process.env.PORT || 9333;
mkdirSync(out, { recursive: true });
const chrome = spawn(process.env.CHROME || "chromium", ["--headless=new", "--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
  "--hide-scrollbars", "--window-size=1920,1080", `--remote-debugging-port=${PORT}`, "--user-data-dir=" + out + "/prof",
  ...(process.env.OFFLINE ? ["--host-resolver-rules=MAP * ~NOTFOUND"] : []), "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50 && !targets; i++) { await sleep(200); try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); } catch {} }
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.onopen = r);
let id = 0; const pending = new Map(), errors = [];
ws.onmessage = e => { const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value ?? a.description).join(" ")); };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expression => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: url + "#/0" }); await sleep(5000);
if (process.env.WORLD) await ev("document.head.insertAdjacentHTML('beforeend','<style>.reveal,.hud,.wash,.grain,.scanline{opacity:0!important}#stage{opacity:1!important}</style>')");
const key = t => send("Input.dispatchKeyEvent", { type: t, key: " ", code: "Space", windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 });
const press = async () => { await key("keyDown"); await key("keyUp"); await sleep(700); };
const shot = async name => { await sleep(3500); const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${out}/${name}.png`, Buffer.from(data, "base64"));
  if (process.env.EVAL) console.log(name, JSON.stringify(await ev(process.env.EVAL))); };

if (args[0] === "all") {
  const total = await ev("deck.getTotalSlides()"); let n = 0;
  for (;;) {
    while (await ev("deck.availableFragments().next")) await press();      // all clicks of this slide
    n++; await shot("s" + String(n).padStart(2, "0"));
    if (await ev("deck.isLastSlide() && !deck.availableFragments().next") || n >= total) break;
    await press();                                                          // on to the next slide
  }
} else {
  let pressed = 0;
  for (const h of args.map(Number)) { while (pressed < h) { await press(); pressed++; } await shot("k" + String(h).padStart(2, "0")); }
}
console.log(errors.length ? "PAGE ERRORS:\n" + errors.join("\n") : "no page errors");
ws.close(); chrome.kill();
