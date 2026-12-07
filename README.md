# Ville UI NativeScript WTM Demo (`@villesoftware/villeui-nativescript-wtm`)

NativeScript iOS & Android mobile companion for the **West Texas Mountains (30 Trans-Pecos Ranges)** powered by **`@villeui/core/nativescript`** (`ville.native.Element`).

## Iteration 1 Scope — WTM Enthusiast Only

Built 100% in pure ES2025 `.js` + JSDoc (zero TypeScript `.ts` files, zero WTM Admin screens or dataset management controls), showcasing universal Ville UI `.bind()` reactive data binding compiled directly to NativeScript Views:

- **`ExploreScreen` (`app/screens/ExploreScreen.js`)**:
  - Reactive Summit Log `ProgressBar` (`Progress`) bound via `store.bind("summitProgressPct", ...)`
  - Live Search `TextField`, **Public Park Access Only** `Switch`, and **Minimum Peak Elevation** `Slider` (4,000–8,751 ft)
  - Filtered 30-range Trans-Pecos `SimpleList` (`ListView`)
- **`RangeDetailScreen` (`app/screens/RangeDetailScreen.js`)**:
  - Highest peak specs, counties, protected area status (`SimpleGrid` $\rightarrow$ `GridLayout`), geology, and wildlife
  - Interactive **Mark Range as Summited** `Switch` synchronized reactively to the Summit Log
  - Personal **Field Notes** `TextArea` (`TextView`) + **Save Field Note** `Button`
- **`SummitLogScreen` (`app/screens/SummitLogScreen.js`)**:
  - Personal WTM Enthusiast summit completion KPIs (`SimpleGrid` + `ProgressBar`)
  - Imperial (`ft`) $\leftrightarrow$ Metric (`m`) elevation unit `Switch`
  - Logged summits `SimpleList` (`ListView`)

## Commands

```bash
# Seed the canonical 30-range dataset and run all 6 NativeScript View & reactivity verification gates
npm run test:ns
```
