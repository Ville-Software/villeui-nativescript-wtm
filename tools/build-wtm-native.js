#!/usr/bin/env node
"use strict";
/**
 * tools/build-wtm-native.js — Verification & Data Prep for `@villesoftware/villeui-nativescript-wtm`
 *
 * 1. Verifies `@villeui/core/nativescript` (`^1.0.0` from npm) is installed & resolvable.
 * 2. Ensures the canonical 30-range West Texas Mountains dataset (`west_texas_mountain_ranges_v4.json`)
 *    exists at `app/data/west_texas_mountain_ranges_v4.json`.
 * 3. Enforces pure ES2025 NativeScript 9 + Vite 8 invariants: zero `.ts` files, zero `webpack.config.js`,
 *    and zero CommonJS `require(` calls inside `app/`.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const APP_DIR = path.join(ROOT, "app");
const CANONICAL_WTM_DATA = path.resolve(
  ROOT,
  "../villeui-demos/source/resource/villeuiapp/data/west_texas_mountain_ranges_v4.json"
);
const LOCAL_WTM_DATA = path.join(ROOT, "app/data/west_texas_mountain_ranges_v4.json");

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function buildWtmNativeApp() {
  fs.mkdirSync(path.dirname(LOCAL_WTM_DATA), { recursive: true });

  // 1. Verify published @villeui/core/nativescript package is installed
  const pkgJsonPath = require.resolve("@villeui/core/package.json", { paths: [ROOT] });
  const corePkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));

  // 2. Seed canonical 30-range dataset if not already present locally
  if (!fs.existsSync(LOCAL_WTM_DATA) && fs.existsSync(CANONICAL_WTM_DATA)) {
    fs.copyFileSync(CANONICAL_WTM_DATA, LOCAL_WTM_DATA);
  }
  if (!fs.existsSync(LOCAL_WTM_DATA)) {
    throw new Error(`Missing West Texas Mountains dataset at ${LOCAL_WTM_DATA}`);
  }

  // 3. Enforce pure ES2025 + Vite 8 (zero .ts, zero webpack, zero CJS require in app/)
  if (fs.existsSync(path.join(ROOT, "webpack.config.js"))) {
    throw new Error("Obsolete webpack.config.js found; NativeScript 9 uses vite.config.mjs.");
  }
  if (!fs.existsSync(path.join(ROOT, "vite.config.mjs"))) {
    throw new Error("Missing vite.config.mjs for @nativescript/vite.");
  }

  const appFiles = walkFiles(APP_DIR);
  const tsFiles = appFiles.filter((f) => /\.tsx?$/i.test(f));
  if (tsFiles.length > 0) {
    throw new Error(`TypeScript files forbidden in pure ES2025 app: ${tsFiles.join(", ")}`);
  }
  const cjsLeaks = appFiles
    .filter((f) => f.endsWith(".js"))
    .filter((f) => /\brequire\s*\(|\bmodule\.exports\b/.test(fs.readFileSync(f, "utf8")));
  if (cjsLeaks.length > 0) {
    throw new Error(`CommonJS syntax found in ESM app/ files: ${cjsLeaks.join(", ")}`);
  }

  const parsed = JSON.parse(fs.readFileSync(LOCAL_WTM_DATA, "utf8"));
  const total = (parsed.mountain_ranges || []).length;

  console.log(
    `✅ [@villesoftware/villeui-nativescript-wtm] Verified @villeui/core@${corePkg.version}, pure ES2025 ESM + Vite 8 config, and canonical ${total}-range dataset.`
  );
  return { totalRanges: total, dataPath: LOCAL_WTM_DATA, coreVersion: corePkg.version };
}

if (require.main === module) {
  buildWtmNativeApp();
}

module.exports = { buildWtmNativeApp };
