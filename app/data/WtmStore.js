/**
 * Reactive WTM Enthusiast Data Store (`wtm.native.data.WtmStore`).
 *
 * Manages the canonical 30 West Texas (Trans-Pecos) Mountain Ranges dataset
 * strictly for the WTM Enthusiast mobile persona:
 *  - Live search query, Public Park Access toggle, and Minimum Elevation filter
 *  - Active selected range & unit preference (`ft` vs. `m`)
 *  - Personal Summit Log (visited/summited range IDs + completion %)
 *  - Per-range Enthusiast Field Notes
 *
 * Intentionally excludes all WTM Admin controls (no dataset importer, no admin
 * table editor, no role switcher) per Iteration 1 scope.
 */
function defineWtmStore(core) {
  const { qx, ville } = core;
  if (qx.Class.isDefined("wtm.native.data.WtmStore")) {
    return qx.Class.getByName("wtm.native.data.WtmStore");
  }

  return qx.Class.define("wtm.native.data.WtmStore", {
    extend: qx.core.Object,

    events: {
      /** Fired whenever filtered ranges list changes (`data`: Array<Object>). */
      changeFilteredRanges: "qx.event.type.Data",
      /** Fired whenever the Enthusiast's summit log changes (`data`: `{ count, total, percent }`). */
      changeSummitLog: "qx.event.type.Data",
      /** Fired whenever a field note is added for a range (`data`: `{ rangeId, notes }`). */
      changeFieldNotes: "qx.event.type.Data"
    },

    properties: {
      /** Active persona (strictly WTM Enthusiast in Iteration 1). */
      persona: {
        check: "String",
        init: "WTM Enthusiast"
      },

      /** Live text filter across range name, peak name, county, and wildlife. */
      searchQuery: {
        check: "String",
        init: "",
        apply: "_recomputeFiltered",
        event: "changeSearchQuery"
      },

      /** When true, filters to ranges with public park / protected area access. */
      publicAccessOnly: {
        check: "Boolean",
        init: false,
        apply: "_recomputeFiltered",
        event: "changePublicAccessOnly"
      },

      /** Minimum highest-peak elevation filter in feet (`4000`–`8751`). */
      minElevationFt: {
        check: "Number",
        init: 4000,
        apply: "_recomputeFiltered",
        event: "changeMinElevationFt"
      },

      /** Currently selected mountain range ID (defaults to `"guadalupe_mountains"`). */
      selectedRangeId: {
        check: "String",
        init: "guadalupe_mountains",
        event: "changeSelectedRangeId"
      },

      /** Whether elevations display in meters (`true`) or feet (`false`). */
      useMetric: {
        check: "Boolean",
        init: false,
        event: "changeUseMetric"
      },

      /** Number of ranges logged as summited/visited by the WTM Enthusiast. */
      summitedCount: {
        check: "Integer",
        init: 0,
        event: "changeSummitedCount"
      },

      /** Summit completion percentage (`0`–`100`) bound directly to `ProgressBar.value`. */
      summitProgressPct: {
        check: "Number",
        init: 0,
        event: "changeSummitProgressPct"
      }
    },

    construct(datasetJson) {
      this.base(arguments);
      const ranges = (datasetJson && datasetJson.mountain_ranges) || [];
      this.__allRanges = ranges.slice();
      this.__filteredRanges = ranges.slice();
      this.__summitedIds = new Set(["guadalupe_mountains"]);
      this.__fieldNotesByRange = {
        guadalupe_mountains: [
          "McKittrick Canyon maples were vibrant in late autumn; Guadalupe Peak trailhead winds picked up near the false summit."
        ]
      };
      this._syncSummitMetrics();
    },

    members: {
      /** @type {Array<Object>} @private */
      __allRanges: null,

      /** @type {Array<Object>} @private */
      __filteredRanges: null,

      /** @type {Set<string>} @private */
      __summitedIds: null,

      /** @type {Object<string, string[]>} @private */
      __fieldNotesByRange: null,

      getAllRanges() {
        return this.__allRanges.slice();
      },

      getFilteredRanges() {
        return this.__filteredRanges.slice();
      },

      getRangeById(rangeId) {
        return this.__allRanges.find((r) => r.id === rangeId) || null;
      },

      getSelectedRange() {
        return this.getRangeById(this.getSelectedRangeId()) || this.__allRanges[0] || null;
      },

      formatElevation(peakObj) {
        if (!peakObj) return "";
        if (this.getUseMetric()) {
          return `${Number(peakObj.elevation_m || 0).toLocaleString("en-US")} m`;
        }
        return `${Number(peakObj.elevation_ft || 0).toLocaleString("en-US")} ft`;
      },

      isSummited(rangeId) {
        return this.__summitedIds.has(rangeId);
      },

      setRangeSummited(rangeId, summited) {
        if (!this.getRangeById(rangeId)) return;
        if (summited) {
          this.__summitedIds.add(rangeId);
        } else {
          this.__summitedIds.delete(rangeId);
        }
        this._syncSummitMetrics();
      },

      getSummitedRanges() {
        return this.__allRanges.filter((r) => this.__summitedIds.has(r.id));
      },

      getFieldNotes(rangeId) {
        return (this.__fieldNotesByRange[rangeId] || []).slice();
      },

      addFieldNote(rangeId, noteText) {
        const clean = String(noteText || "").trim();
        if (!clean || !this.getRangeById(rangeId)) return false;
        if (!this.__fieldNotesByRange[rangeId]) {
          this.__fieldNotesByRange[rangeId] = [];
        }
        this.__fieldNotesByRange[rangeId].unshift(clean);
        this.fireDataEvent("changeFieldNotes", {
          rangeId,
          notes: this.getFieldNotes(rangeId)
        });
        return true;
      },

      _syncSummitMetrics() {
        const total = Math.max(1, this.__allRanges.length);
        const count = this.__summitedIds.size;
        const pct = Math.round((count / total) * 100);
        this.setSummitedCount(count);
        this.setSummitProgressPct(pct);
        this.fireDataEvent("changeSummitLog", {
          count,
          total: this.__allRanges.length,
          percent: pct
        });
      },

      _recomputeFiltered() {
        const q = String(this.getSearchQuery() || "").trim().toLowerCase();
        const publicOnly = this.getPublicAccessOnly();
        const minElev = Number(this.getMinElevationFt() || 0);

        this.__filteredRanges = this.__allRanges.filter((r) => {
          const elev = Number(r.highest_peak && r.highest_peak.elevation_ft) || 0;
          if (elev < minElev) return false;
          if (publicOnly && (!r.protected_areas || r.protected_areas.length === 0)) {
            return false;
          }
          if (!q) return true;
          const haystack = [
            r.name,
            r.highest_peak && r.highest_peak.name,
            (r.counties || []).join(" "),
            (r.nearest_towns || []).join(" "),
            (r.notable_wildlife || []).join(" "),
            r.summary
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        });

        this.fireDataEvent("changeFilteredRanges", this.__filteredRanges.slice());
      }
    }
  });
}

module.exports = { defineWtmStore };
