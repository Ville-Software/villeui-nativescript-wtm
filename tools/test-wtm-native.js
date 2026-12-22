#!/usr/bin/env node
"use strict";
/**
 * tools/test-wtm-native.js — Ville UI v1.0.0 (`Guadalupe`) NativeScript 9 + Vite 8 WTM Enthusiast Verification Suite
 * (`npm run test:ns`).
 *
 * Verifies all 6 requirements in headless Node.js against the published `@villeui/core/nativescript` ESM runtime:
 *   1. Canonical 30-range West Texas Mountains dataset loaded & strictly WTM Enthusiast persona (zero Admin screens).
 *   2. `@villeui/core/nativescript` (`enableNativeScriptMode`, `renderNativeTree`) materializes native
 *      NativeScript Views (`TabView`, `FlexboxLayout`, `GridLayout`, `TextField`, `TextView`, `Switch`,
 *      `Slider`, `Progress`, `Button`, `ListView`, `Label`).
 *   3. Live Search (`"Guadalupe"`), Public Park Access `Switch`, and Minimum Elevation `Slider` reactively
 *      filter the 30 ranges.
 *   4. Selecting a range (`"chisos_mountains"` / Emory Peak), toggling **Mark Range as Summited**, and saving
 *      an Enthusiast **Field Note** reactively updates the `ProgressBar` and `SummitLogScreen` via `.bind()`.
 *   5. Metric/Imperial `Switch` reactively updates elevation labels (`8,751 ft` <-> `2,667 m`).
 *   6. NativeScript `"tap"` event translation fires cleanly on `ville.native.Element`.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");

async function runWtmNativeTestSuite() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI NATIVESCRIPT 9 + VITE 8 WTM ENTHUSIAST TEST SUITE");
  console.log("======================================================================");

  const { buildWtmNativeApp } = require(path.join(ROOT, "tools/build-wtm-native.js"));
  buildWtmNativeApp();

  const nsCorePkg = await import("@villeui/core/nativescript");
  const { bootWtmNativeScriptApp } = await import(
    pathToFileURL(path.join(ROOT, "app/boot.js")).href
  );

  const app = bootWtmNativeScriptApp();
  const { store, screens } = app;

  // 1. Canonical 30-range dataset & WTM Enthusiast-only persona
  assert.strictEqual(
    store.getAllRanges().length,
    30,
    "All 30 canonical West Texas Mountain Ranges loaded"
  );
  assert.strictEqual(
    store.getPersona(),
    "WTM Enthusiast",
    "Persona is strictly WTM Enthusiast (no Admin role)"
  );
  const appFiles = fs.readdirSync(path.join(ROOT, "app/screens"));
  assert.ok(
    !appFiles.some((f) => f.toLowerCase().includes("admin")),
    "Zero Admin screens in WTM Enthusiast companion"
  );
  console.log(
    "✅ [1/6] Canonical 30-range dataset loaded & WTM Enthusiast-only scope verified (0 Admin screens)."
  );

  // 2. NativeScript View tree materialization across all 3 screens
  const exploreTree = app.renderExploreTree();
  assert.strictEqual(exploreTree.viewType, "FlexboxLayout");
  assert.strictEqual(exploreTree.flexDirection, "column");
  assert.ok(
    exploreTree.children.some((c) => c.viewType === "Progress"),
    "ExploreScreen renders NativeScript Progress view"
  );
  assert.ok(
    exploreTree.children.some((c) => c.viewType === "TextField"),
    "ExploreScreen renders NativeScript TextField view"
  );
  assert.ok(
    exploreTree.children.some((c) => c.viewType === "Switch"),
    "ExploreScreen renders NativeScript Switch view"
  );
  assert.ok(
    exploreTree.children.some((c) => c.viewType === "Slider"),
    "ExploreScreen renders NativeScript Slider view"
  );
  assert.ok(
    exploreTree.children.some((c) => c.viewType === "ListView"),
    "ExploreScreen renders NativeScript ListView view"
  );

  const detailTree = app.renderDetailTree();
  assert.ok(
    detailTree.children.some((c) => c.viewType === "GridLayout"),
    "RangeDetailScreen renders NativeScript GridLayout"
  );
  assert.ok(
    detailTree.children.some((c) => c.viewType === "TextView"),
    "RangeDetailScreen renders NativeScript TextView for Field Notes"
  );
  assert.ok(
    detailTree.children.some((c) => c.viewType === "Button"),
    "RangeDetailScreen renders NativeScript Button for Save Field Note"
  );

  const rootTree = app.renderRootTree();
  assert.strictEqual(rootTree.viewType, "TabView", "Root shell maps to NativeScript TabView");
  console.log(
    "✅ [2/6] @villeui/core/nativescript materialized TabView, FlexboxLayout, GridLayout, Progress, TextField, TextView, Switch, Slider, Button & ListView."
  );

  // 3. Live Search, Public Access Switch & Min Elevation Slider filtering
  screens.explore.getSearchField().setValue("Guadalupe Peak");
  assert.strictEqual(
    store.getFilteredRanges().length,
    1,
    "Search 'Guadalupe Peak' narrows to 1 range (Guadalupe Mountains)"
  );
  screens.explore.getSearchField().setValue("Guadalupe");
  assert.strictEqual(
    store.getFilteredRanges().length,
    2,
    "Search 'Guadalupe' matches both Guadalupe Mountains and Delaware Mountains (Guadalupe Pass)"
  );
  screens.explore.getSearchField().setValue("");

  screens.explore.getPublicSwitch().setValue(true);
  const publicCount = store.getFilteredRanges().length;
  assert.ok(
    publicCount > 0 && publicCount < 30,
    `Public Park Access Switch filters to ${publicCount} publicly protected ranges`
  );

  screens.explore.getElevationSlider().setValue(7500);
  const highPublicCount = store.getFilteredRanges().length;
  assert.ok(
    highPublicCount > 0 && highPublicCount < publicCount,
    `Min Elevation Slider (7,500 ft) narrows to ${highPublicCount} high sky-island parks`
  );
  screens.explore.getPublicSwitch().setValue(false);
  screens.explore.getElevationSlider().setValue(4000);
  assert.strictEqual(store.getFilteredRanges().length, 30, "Resetting filters restores all 30 ranges");
  console.log(
    `✅ [3/6] Live search, Public Park Access Switch (${publicCount} parks) & Elevation Slider (${highPublicCount} >= 7,500 ft) verified.`
  );

  // 4. Range selection, Summit Log Switch & Enthusiast Field Note persistence
  screens.explore.selectRangeById("chisos_mountains");
  assert.strictEqual(
    screens.detail.getRangeTitle().getText(),
    "Chisos Mountains",
    "Selecting chisos_mountains updates RangeDetailScreen title"
  );
  assert.ok(
    screens.detail.getPeakSummary().getText().includes("Emory Peak"),
    "RangeDetailScreen displays Emory Peak"
  );

  const initialCount = store.getSummitedCount();
  screens.detail.getSummitSwitch().setValue(true);
  assert.strictEqual(
    store.getSummitedCount(),
    initialCount + 1,
    "Toggling Summit Switch increments summitedCount"
  );
  const updatedExploreTree = app.renderExploreTree();
  const progressNode = updatedExploreTree.children.find((c) => c.viewType === "Progress");
  assert.strictEqual(
    progressNode.value,
    Math.round(((initialCount + 1) / 30) * 100),
    "NativeScript Progress view reflects reactive .bind() summitProgressPct"
  );

  screens.detail.getNoteInput().setValue("South Rim views over the Chihuahuan Desert were crystal clear.");
  assert.strictEqual(screens.detail.saveCurrentNote(), true, "Save Field Note succeeds");
  assert.strictEqual(
    store.getFieldNotes("chisos_mountains").length,
    1,
    "Field note stored for chisos_mountains"
  );
  console.log(
    "✅ [4/6] Range selection (Chisos Mountains), Mark as Summited Switch (.bind() -> ProgressBar) & Field Notes verified."
  );

  // 5. Metric / Imperial unit switch updates elevations reactively
  screens.summitLog.getMetricSwitch().setValue(true);
  assert.ok(
    screens.detail.getPeakSummary().getText().includes("2,385 m"),
    "Metric Switch converts Emory Peak elevation to 2,385 m"
  );
  assert.ok(
    screens.summitLog.getKpiHighest().getValue().includes("2,667 m"),
    "SummitLogScreen KPI converts Guadalupe Peak elevation to 2,667 m"
  );
  screens.summitLog.getMetricSwitch().setValue(false);
  assert.ok(
    screens.detail.getPeakSummary().getText().includes("7,825 ft"),
    "Imperial Switch restores Emory Peak elevation to 7,825 ft"
  );
  console.log(
    "✅ [5/6] Metric/Imperial Switch reactively converts peak elevations (7,825 ft <-> 2,385 m) across screens."
  );

  // 6. NativeScript "tap" event translation on ville.native.Element
  const nativeBtn = new nsCorePkg.NativeElement("button");
  let tapCount = 0;
  nativeBtn.addListener("click", () => {
    tapCount++;
  });
  nativeBtn.emitNativeEvent("tap");
  assert.strictEqual(tapCount, 1, "NativeScript 'tap' event invokes DOM 'click' listener");
  console.log(
    "✅ [6/6] NativeScript 'tap' -> 'click' event bridge verified on ville.native.Element."
  );

  console.log("======================================================================");
  console.log("🎉 VILLE UI NATIVESCRIPT 9 + VITE 8 WTM ENTHUSIAST 100% VERIFIED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runWtmNativeTestSuite().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}

module.exports = { runWtmNativeTestSuite };
