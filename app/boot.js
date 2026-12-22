/**
 * Shared Bootstrap Helper (`app/boot.js`) for the West Texas Mountains (WTM Enthusiast)
 * Mobile Companion powered by `@villeui/core/nativescript`.
 *
 * Used by both `app/app.js` (NativeScript iOS/Android runtime) and
 * `tools/test-wtm-native.js` (headless Node.js verification).
 */

// Polyfill standard microtask/frame globals missing in older NativeScript Preview runtimes
const _g =
  typeof globalThis !== "undefined"
    ? globalThis
    : typeof global !== "undefined"
    ? global
    : {};
if (typeof _g.queueMicrotask !== "function") {
  _g.queueMicrotask = (fn) => Promise.resolve().then(fn);
}
if (typeof _g.requestAnimationFrame !== "function") {
  _g.requestAnimationFrame = (fn) => setTimeout(() => fn(Date.now()), 16);
}
if (typeof _g.cancelAnimationFrame !== "function") {
  _g.cancelAnimationFrame = (id) => clearTimeout(id);
}

import * as nsCorePkg from "@villeui/core/nativescript";
import dataset from "./data/west_texas_mountain_ranges_v4.json" with { type: "json" };
import { createWtmNativeApp } from "./WtmNativeApp.js";
import { mountNativeScriptRoot } from "./NativeScriptRenderer.js";

function formatError(err) {
  if (!err) return "Unknown error";
  return err.stack ? `${err.message || err}\n${err.stack}` : String(err);
}

function createErrorPage(nsCore, title, err) {
  const page = new nsCore.Page();
  const stack = new nsCore.StackLayout();
  stack.padding = 16;
  const heading = new nsCore.Label();
  heading.text = title;
  heading.textWrap = true;
  heading.style.fontWeight = "bold";
  heading.style.color = "#b91c1c";
  const details = new nsCore.TextView();
  details.text = formatError(err);
  details.editable = false;
  details.style.fontSize = 12;
  stack.addChild(heading);
  stack.addChild(details);
  page.content = stack;
  return page;
}

export function bootWtmNativeScriptApp(nativeScriptCoreModule) {
  const isRealNativeScript =
    nativeScriptCoreModule &&
    nativeScriptCoreModule.Application &&
    typeof nativeScriptCoreModule.Application.run === "function";

  if (isRealNativeScript && typeof nativeScriptCoreModule.Application.on === "function") {
    nativeScriptCoreModule.Application.on("uncaughtError", (args) => {
      const err = args && (args.ios || args.android || args.error || args);
      console.error("[WTM UNCAUGHT ERROR]", formatError(err));
    });
  }

  let appInstance = null;
  try {
    appInstance = createWtmNativeApp(nsCorePkg, dataset, nativeScriptCoreModule);
  } catch (err) {
    console.error("[WTM INIT ERROR]", formatError(err));
    if (isRealNativeScript) {
      nativeScriptCoreModule.Application.run({
        create: () => createErrorPage(nativeScriptCoreModule, "WTM Init Error", err)
      });
      return null;
    }
    throw err;
  }

  if (isRealNativeScript) {
    if (typeof nativeScriptCoreModule.Application.setCssFileName === "function") {
      nativeScriptCoreModule.Application.setCssFileName("app.css");
    }
    nativeScriptCoreModule.Application.run({
      create: () => {
        try {
          if (typeof nativeScriptCoreModule.TabView === "function") {
            return mountNativeScriptRoot(appInstance, nativeScriptCoreModule);
          }
          const page = new nativeScriptCoreModule.Page();
          page.content = appInstance.renderRootTree();
          return page;
        } catch (err) {
          console.error("[WTM RENDER ERROR]", formatError(err));
          return createErrorPage(nativeScriptCoreModule, "WTM Render Error", err);
        }
      }
    });
  }

  return appInstance;
}
