/**
 * NativeScript Entry Point (`app/app.js`) for the West Texas Mountains (WTM Enthusiast)
 * Mobile Companion powered by `@villeui/core/nativescript`.
 */
const fs = require("fs");
const path = require("path");
const nsCorePkg = require("../../ville/dist/nativescript.cjs");
const { createWtmNativeApp } = require("./WtmNativeApp");

function bootWtmNativeScriptApp(nativeScriptCoreModule) {
  const dataPath = path.join(__dirname, "data/west_texas_mountain_ranges_v4.json");
  const dataset = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  const appInstance = createWtmNativeApp(nsCorePkg, dataset, nativeScriptCoreModule);

  if (
    nativeScriptCoreModule &&
    nativeScriptCoreModule.Application &&
    typeof nativeScriptCoreModule.Application.run === "function"
  ) {
    nativeScriptCoreModule.Application.run({
      create: () => {
        const page = new nativeScriptCoreModule.Page();
        page.content = appInstance.renderRootTree();
        return page;
      }
    });
  }

  return appInstance;
}

module.exports = { bootWtmNativeScriptApp };
