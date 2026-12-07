/**
 * NativeScript 8/9 configuration (Pure ES2025 .js — zero TypeScript).
 */
module.exports = {
  id: "com.villesoftware.wtm",
  appPath: "app",
  appResourcesPath: "App_Resources",
  android: {
    v8Flags: "--expose_gc",
    markingMode: "none"
  },
  ios: {
    discardUncaughtJsExceptions: false
  }
};
