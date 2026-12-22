/**
 * WTM Enthusiast Explore Screen (`wtm.native.screens.ExploreScreen`).
 *
 * Maps 100% of its Ville UI widgets directly to NativeScript Views via
 * `@villeui/core/nativescript` (`FlexboxLayout`, `Label`, `Progress`, `TextField`,
 * `Switch`, `Slider`, `ListView`).
 */
export function defineExploreScreen(core) {
  const { qx, ville } = core;
  if (qx.Class.isDefined("wtm.native.screens.ExploreScreen")) {
    return qx.Class.getByName("wtm.native.screens.ExploreScreen");
  }

  return qx.Class.define("wtm.native.screens.ExploreScreen", {
    extend: ville.ui.layout.VStack,

    events: {
      /** Fired when the enthusiast selects a range to view details (`data`: rangeId). */
      openRange: "qx.event.type.Data"
    },

    construct(store) {
      this.base(arguments, { gap: "sm", padding: 16 });
      this.__store = store;

      // 1. Header & Reactive Summit Progress Bar
      this.__headerTitle = new ville.ui.typography.Title(2, "West Texas Mountains");
      this.__progressLabel = new ville.ui.typography.Text("");
      this.__progressBar = new ville.ui.indicator.ProgressBar();

      store.bind("summitProgressPct", this.__progressBar, "value");
      store.bind("summitedCount", this.__progressLabel, "text", {
        converter: (count) =>
          `WTM Enthusiast Summit Log: ${count} / ${store.getAllRanges().length} Ranges (${store.getSummitProgressPct()}%)`
      });

      // 2. Search & Filter Controls (`TextField`, `Switch`, `Slider`)
      this.__searchField = new ville.ui.form.TextField("");
      this.__searchField.setPlaceholder("Search 30 Trans-Pecos ranges, peaks, counties...");
      this.__searchField.addListener("changeValue", (e) => {
        store.setSearchQuery(e.getData() || "");
      });

      this.__publicSwitch = new ville.ui.form.Switch("Public Park Access Only");
      this.__publicSwitch.setValue(store.getPublicAccessOnly());
      this.__publicSwitch.addListener("changeValue", (e) => {
        store.setPublicAccessOnly(Boolean(e.getData()));
      });

      this.__elevLabel = new ville.ui.basic.Label("Minimum Peak Elevation: 4,000 ft");
      this.__elevSlider = new ville.ui.form.Slider();
      this.__elevSlider.set({ minimum: 4000, maximum: 8751, value: 4000 });
      this.__elevSlider.addListener("changeValue", (e) => {
        const val = Number(e.getData() || 4000);
        this.__elevLabel.setValue(`Minimum Peak Elevation: ${val.toLocaleString("en-US")} ft`);
        store.setMinElevationFt(val);
      });

      // 3. Filtered Ranges Count + NativeScript `ListView` (`SimpleList`)
      this.__countLabel = new ville.ui.basic.Label("");
      this.__rangeList = new ville.ui.list.SimpleList();
      this.__rangeList.addListener("itemClick", (e) => {
        const data = e && typeof e.getData === "function" ? e.getData() : null;
        const rangeId = (data && (data.value || (data.item && data.item.value))) || null;
        if (rangeId) {
          this.selectRangeById(rangeId);
        }
      });

      this.add(
        this.__headerTitle,
        this.__progressLabel,
        this.__progressBar,
        this.__searchField,
        this.__publicSwitch,
        this.__elevLabel,
        this.__elevSlider,
        this.__countLabel,
        this.__rangeList
      );

      store.addListener("changeFilteredRanges", () => this.refreshList());
      store.addListener("changeSummitLog", () => this.refreshList());
      store.addListener("changeUseMetric", () => this.refreshList());

      this.refreshList();
    },

    members: {
      __store: null,
      __headerTitle: null,
      __progressLabel: null,
      __progressBar: null,
      __searchField: null,
      __publicSwitch: null,
      __elevLabel: null,
      __elevSlider: null,
      __countLabel: null,
      __rangeList: null,

      refreshList() {
        const filtered = this.__store.getFilteredRanges();
        this.__countLabel.setValue(
          `Showing ${filtered.length} of ${this.__store.getAllRanges().length} Trans-Pecos Ranges`
        );

        const listItems = filtered.map((r) => {
          const check = this.__store.isSummited(r.id) ? "✓ " : "";
          const elev = this.__store.formatElevation(r.highest_peak);
          return {
            id: r.id,
            value: r.id,
            label: `${check}${r.name} — ${r.highest_peak.name} (${elev})`,
            model: r.id
          };
        });

        if (typeof this.__rangeList.setItems === "function") {
          this.__rangeList.setItems(listItems);
        }
      },

      selectRangeById(rangeId) {
        this.__store.setSelectedRangeId(rangeId);
        this.fireDataEvent("openRange", rangeId);
      },

      getSearchField() {
        return this.__searchField;
      },

      getPublicSwitch() {
        return this.__publicSwitch;
      },

      getElevationSlider() {
        return this.__elevSlider;
      },

      getProgressBar() {
        return this.__progressBar;
      },

      getCountLabel() {
        return this.__countLabel;
      }
    }
  });
}
