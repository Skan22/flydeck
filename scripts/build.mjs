// usage: node scripts/build.mjs /abs/deck.html [/abs/out.html]
// Bundles a deck project into ONE offline HTML file (the way the original decks shipped):
//  - pkg:NAME/path hrefs resolve to the pinned packages in scripts/deps.json (installed once into ~/.cache/flydeck)
//  - every stylesheet is inlined; fonts/icons become data URIs (woff2 only)
//  - <script type="module" src="main.js"> is bundled with esbuild (bare imports resolve to the same pinned packages)
//  - local <img src> become data URIs. Videos and other media stay in media/ next to the output.
// --dev skips minification.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, resolve, join, extname } from "node:path";
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const args = process.argv.slice(2), dev = args.includes("--dev"), [src, outArg] = args.filter(a => !a.startsWith("--"));
if (!src) { console.error("usage: node build.mjs deck.html [out.html] [--dev]"); process.exit(1); }
const srcDir = dirname(resolve(src)), out = outArg || resolve(src).replace(/\.html$/, ".offline.html");
const deps = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "deps.json"), "utf8"));

// 1. pinned packages -> cache
const cache = join(homedir(), ".cache", "flydeck"), nm = join(cache, "node_modules");
mkdirSync(cache, { recursive: true });
const missing = Object.entries(deps).filter(([n, v]) => { try { return JSON.parse(readFileSync(join(nm, n, "package.json"), "utf8")).version !== v; } catch { return true; } });
if (missing.length) { console.log("installing", missing.map(([n, v]) => `${n}@${v}`).join(" "));
  writeFileSync(join(cache, "package.json"), JSON.stringify({ private: true, dependencies: deps }, null, 2)); // declare ALL pins, or npm prunes the rest
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: cache, stdio: "inherit" }); }

let html = readFileSync(src, "utf8");
const MIME = { ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".gif": "image/gif" };
const dataUri = f => `data:${MIME[extname(f).toLowerCase()] || "application/octet-stream"};base64,${readFileSync(f).toString("base64")}`;
function inlineCss(css, base) {
  css = css.replace(/src:\s*([^;]+);/g, (all, list) => { const parts = list.split(/,(?=\s*url\()/), w2 = parts.filter(p => /\.woff2/.test(p)); return `src: ${(w2.length ? w2 : parts).join(",").trim()};`; });
  return css.replace(/url\(\s*["']?(?!data:|https?:|#)([^"')]+?)(#[^"')]*)?["']?\s*\)/g, (all, rel) => { const f = resolve(base, rel); return existsSync(f) ? `url("${dataUri(f)}")` : all; });
}
// 2. stylesheets
html = html.replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (tag, href) => {
  const f = href.startsWith("pkg:") ? join(nm, href.slice(4)) : resolve(srcDir, href);
  if (!existsSync(f)) { console.warn("kept (not found):", href); return tag; }
  return `<style>\n${inlineCss(readFileSync(f, "utf8"), dirname(f))}\n</style>`; });
// 3. the module script, bundled
const { build } = await import(pathToFileURL(join(nm, "esbuild/lib/main.js")).href);
const mod = html.match(/<script type="module" src="([^"]+)"><\/script>/);
if (!mod) throw new Error('no <script type="module" src="main.js"></script> in ' + src);
const res = await build({ entryPoints: [resolve(srcDir, mod[1])], bundle: true, format: "esm", minify: !dev, write: false, legalComments: "none",
  target: "es2022", logLevel: "warning", nodePaths: [nm] });
const js = res.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
html = html.replace(mod[0], () => `<script type="module">${js}</script>`);
// 4. local images -> data URIs (video and audio stay external)
html = html.replace(/(<img\b[^>]*\bsrc=")(?!data:|https?:)([^"]+)"/g, (all, pre, rel) => { const f = resolve(srcDir, rel); return existsSync(f) ? `${pre}${dataUri(f)}"` : all; });

writeFileSync(out, html);
console.log(`wrote ${out} (${(html.length / 1048576).toFixed(1)} MB)`);
const net = [...html.matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1]);
if (net.length) console.log("still loads from the network:", [...new Set(net)].slice(0, 6).join(" "));
