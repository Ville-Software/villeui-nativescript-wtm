/**
 * WTM Enthusiast NativeScript Mobile Companion Root Application (`wtm.native.Application`).
 *
 * Uses `@villeui/core/nativescript` (`enableNativeScriptMode`, `renderNativeTree`)
 * to mount the 3 WTM Enthusiast screens (`Explore`, `Range Details`, `Summit Log`)
 * inside a `ville.ui.tabview.TabView` (`TabView` on iOS & Android).
 */
const { defineWtmStore } = require("./data/WtmStore");
const { defineExploreScreen } = require("./screens/ExploreScreen");
const { defineRangeDetailScreen } = require("./screens/RangeDetailScreen");
const { defineSummitLogScreen } = require("./screens/SummitLogScreen");

function createWtmNativeApp(nsCorePkg, datasetJson, nativeScriptRuntime) {
  nsCorePkg.enableNativeScriptMode(nativeScriptRuntime || null);

  const WtmStore = defineWtmStore(nsCorePkg);
  const ExploreScreen = defineExploreScreen(nsCorePkg);
  const RangeDetailScreen = defineRangeDetailScreen(nsCorePkg);
  const SummitLogScreen = defineSummitLogScreen(nsCorePkg);

  const store = new WtmStore(datasetJson);
  const exploreScreen = new ExploreScreen(store);
  const detailScreen = new RangeDetailScreen(store);
  const summitLogScreen = new SummitLogScreen(store);

  const tabView = new nsCorePkg.TabView();
  const exploreTab = new nsCorePkg.TabPage("Explore");
  exploreTab.add(exploreScreen);

  const detailTab = new nsCorePkg.TabPage("Range Details");
  detailTab.add(detailScreen);

  const logTab = new nsCorePkg.TabPage("Summit Log");
  logTab.add(summitLogScreen);

  tabView.add(exploreTab, detailTab, logTab);

  exploreScreen.addListener("openRange", () => {
    if (typeof tabView.setSelection === "function") {
      tabView.setSelection([detailTab]);
    }
  });

  return {
    store,
    tabView,
    screens: {
      explore: exploreScreen,
      detail: detailScreen,
      summitLog: summitLogScreen
    },
    renderExploreTree() {
      return nsCorePkg.renderNativeTree(exploreScreen);
    },
    renderDetailTree() {
      return nsCorePkg.renderNativeTree(detailScreen);
    },
    renderSummitLogTree() {
      return nsCorePkg.renderNativeTree(summitLogScreen);
    },
    renderRootTree() {
      return nsCorePkg.renderNativeTree(tabView);
    }
  };
}

module.exports = { createWtmNativeApp };
