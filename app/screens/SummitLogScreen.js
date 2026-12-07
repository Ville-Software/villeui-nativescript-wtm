/**
 * WTM Enthusiast Personal Summit Log & Preferences Screen (`wtm.native.screens.SummitLogScreen`).
 *
 * Tracks the Enthusiast's summit completion across all 30 Trans-Pecos mountain ranges
 * (`ProgressBar`, `SimpleGrid` KPIs, `Switch` for Metric vs. Imperial units, and `SimpleList`).
 */
function defineSummitLogScreen(core) {
  const { qx, ville } = core;
  if (qx.Class.isDefined("wtm.native.screens.SummitLogScreen")) {
    return qx.Class.getByName("wtm.native.screens.SummitLogScreen");
  }

  return qx.Class.define("wtm.native.screens.SummitLogScreen", {
    extend: ville.ui.layout.VStack,

    construct(store) {
      this.base(arguments, { gap: "md", padding: 16 });
      this.__store = store;

      this.__title = new ville.ui.typography.Title(2, "My WTM Summit Log");
      this.__personaNote = new ville.ui.typography.Text(
        "Persona: WTM Enthusiast (Mobile Field Companion)"
      );

      this.__kpiGrid = new ville.ui.layout.SimpleGrid({ cols: 2 });
      this.__kpiSummited = new ville.ui.basic.Label("");
      this.__kpiHighest = new ville.ui.basic.Label("");
      this.__kpiGrid.add(this.__kpiSummited, this.__kpiHighest);

      this.__progressBar = new ville.ui.indicator.ProgressBar();
      store.bind("summitProgressPct", this.__progressBar, "value");

      this.__metricSwitch = new ville.ui.form.Switch("Display Elevations in Meters (m)");
      this.__metricSwitch.setValue(store.getUseMetric());
      this.__metricSwitch.addListener("changeValue", (e) => {
        store.setUseMetric(Boolean(e.getData()));
      });

      this.__loggedList = new ville.ui.list.SimpleList();

      this.add(
        this.__title,
        this.__personaNote,
        this.__kpiGrid,
        this.__progressBar,
        this.__metricSwitch,
        this.__loggedList
      );

      store.addListener("changeSummitLog", () => this.refreshLog());
      store.addListener("changeUseMetric", () => this.refreshLog());

      this.refreshLog();
    },

    members: {
      __store: null,
      __title: null,
      __personaNote: null,
      __kpiGrid: null,
      __kpiSummited: null,
      __kpiHighest: null,
      __progressBar: null,
      __metricSwitch: null,
      __loggedList: null,

      refreshLog() {
        const summited = this.__store.getSummitedRanges();
        const total = this.__store.getAllRanges().length;
        this.__kpiSummited.setValue(`Summited: ${summited.length} / ${total}`);

        if (summited.length > 0) {
          const highest = summited.reduce((best, curr) =>
            (curr.highest_peak.elevation_ft || 0) > (best.highest_peak.elevation_ft || 0)
              ? curr
              : best
          );
          this.__kpiHighest.setValue(
            `Highest: ${highest.highest_peak.name} (${this.__store.formatElevation(
              highest.highest_peak
            )})`
          );
        } else {
          this.__kpiHighest.setValue("Highest: None logged yet");
        }

        if (typeof this.__loggedList.setItems === "function") {
          this.__loggedList.setItems(
            summited.map((r) => ({
              id: r.id,
              label: `✓ ${r.name} (${this.__store.formatElevation(r.highest_peak)})`,
              model: r.id
            }))
          );
        }
      },

      getMetricSwitch() {
        return this.__metricSwitch;
      },

      getKpiSummited() {
        return this.__kpiSummited;
      },

      getKpiHighest() {
        return this.__kpiHighest;
      },

      getProgressBar() {
        return this.__progressBar;
      }
    }
  });
}

module.exports = { defineSummitLogScreen };
