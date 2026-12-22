# Ville UI NativeScript 9 WTM Demo (`@villesoftware/villeui-nativescript-wtm`)

NativeScript 9 + Vite 8 (`@nativescript/vite`) iOS & Android mobile companion for the **West Texas Mountains (30 Trans-Pecos Ranges)** powered by published **`@villeui/core/nativescript`** (`^1.0.0`, `ville.native.Element`).

## Pure ES2025 Native ESM + Vite 8 (Zero TypeScript, Zero Webpack)

Built 100% in pure ES2025 `.js` + JSDoc (zero `.ts` files, zero Webpack, zero WTM Admin controls), running directly on NativeScript 9's native V8 ESM runtime and Vite 8 HMR (`vite.config.mjs` + `nativescript.config.js`), showcasing universal Ville UI `.bind()` reactive data binding compiled directly to NativeScript Views:

- **`ExploreScreen` (`app/screens/ExploreScreen.js`)**:
  - Reactive Summit Log `ProgressBar` (`Progress`) bound via `store.bind("summitProgressPct", ...)`
  - Live Search `TextField`, **Public Park Access Only** `Switch`, and **Minimum Peak Elevation** `Slider` (4,000–8,751 ft)
  - Filtered 30-range Trans-Pecos `SimpleList` (`ListView`)
- **`RangeDetailScreen` (`app/screens/RangeDetailScreen.js`)**:
  - Highest peak specs, counties, protected area status (`SimpleGrid` → `GridLayout`), geology, and wildlife
  - Interactive **Mark Range as Summited** `Switch` synchronized reactively to the Summit Log
  - Personal **Field Notes** `TextArea` (`TextView`) + **Save Field Note** `Button`
- **`SummitLogScreen` (`app/screens/SummitLogScreen.js`)**:
  - Personal WTM Enthusiast summit completion KPIs (`SimpleGrid` + `ProgressBar`)
  - Imperial (`ft`) ↔ Metric (`m`) elevation unit `Switch`
  - Logged summits `SimpleList` (`ListView`)

## Commands

```bash
# Install published @villeui/core (^1.0.0), NativeScript 9.2, and @nativescript/vite (Vite 8)
npm install

# Run all 6 headless NativeScript View, ES2025 ESM & reactivity verification gates
npm run test:ns

# Run with Vite 8 zero-restart HMR on iOS Simulator or connected device
npm run dev:ios
npm run dev:android
```
