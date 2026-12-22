/**
 * NativeScript 9 + Vite 8 configuration (Pure ES2025 .js — zero TypeScript, zero Webpack).
 */
module.exports = {
  id: "com.villesoftware.wtm",
  appPath: "app",
  appResourcesPath: "App_Resources",
  bundler: "vite",
  bundlerConfigPath: "vite.config.mjs",
  android: {
    v8Flags: "--expose_gc",
    markingMode: "none"
  },
  ios: {
    discardUncaughtJsExceptions: false
  }
};
