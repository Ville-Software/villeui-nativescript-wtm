import { defineConfig } from "vite";
import { javascriptConfig } from "@nativescript/vite/javascript";

/**
 * Pure ES2025 Vite 8 configuration for NativeScript 9 (`@nativescript/vite`).
 * Zero TypeScript, zero Webpack.
 */
export default defineConfig(({ mode }) => javascriptConfig({ mode }));
