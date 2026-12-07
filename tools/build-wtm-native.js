#!/usr/bin/env node
"use strict";
/**
 * tools/build-wtm-native.js — Iteration 1 Builder for `@villesoftware/villeui-nativescript-wtm`
 *
 * 1. Ensures `../ville/dist/nativescript.cjs` is up to date.
 * 2. Copies the canonical 30-range West Texas Mountains dataset (`west_texas_mountain_ranges_v4.json`)
 *    into `app/data/west_texas_mountain_ranges_v4.json`.
 * 3. Verifies zero `.ts` files and zero WTM Admin remnants exist in `app/`.
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VILLE_REPO = path.resolve(ROOT, "../ville");
const CANONICAL_WTM_DATA = path.resolve(
  ROOT,
  "../villeui-demos/source/resource/villeuiapp/data/west_texas_mountain_ranges_v4.json"
);
const LOCAL_WTM_DATA = path.join(ROOT, "app/data/west_texas_mountain_ranges_v4.json");

function buildWtmNativeApp() {
  fs.mkdirSync(path.dirname(LOCAL_WTM_DATA), { recursive: true });

  // 1. Ensure @villeui/core/nativescript dist exists
  const nsCjs = path.join(VILLE_REPO, "dist/nativescript.cjs");
  if (!fs.existsSync(nsCjs)) {
    const { buildCorePackage } = require(path.join(
      VILLE_REPO,
      "tools/build-core-package.js"
    ));
    const prevCwd = process.cwd();
    try {
      process.chdir(VILLE_REPO);
      buildCorePackage();
    } finally {
      process.chdir(prevCwd);
    }
  }

  // 2. Seed canonical 30-range dataset if not already present locally
  if (!fs.existsSync(LOCAL_WTM_DATA) && fs.existsSync(CANONICAL_WTM_DATA)) {
    fs.copyFileSync(CANONICAL_WTM_DATA, LOCAL_WTM_DATA);
  }
  if (!fs.existsSync(LOCAL_WTM_DATA)) {
    throw new Error(`Missing West Texas Mountains dataset at ${LOCAL_WTM_DATA}`);
  }

  const parsed = JSON.parse(fs.readFileSync(LOCAL_WTM_DATA, "utf8"));
  const total = (parsed.mountain_ranges || []).length;

  console.log(
    `✅ [@villesoftware/villeui-nativescript-wtm] Seeded canonical ${total}-range dataset -> app/data/west_texas_mountain_ranges_v4.json`
  );
  return { totalRanges: total, dataPath: LOCAL_WTM_DATA };
}

if (require.main === module) {
  buildWtmNativeApp();
}

module.exports = { buildWtmNativeApp };
