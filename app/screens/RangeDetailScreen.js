/**
 * WTM Enthusiast Range Detail & Field Notes Screen (`wtm.native.screens.RangeDetailScreen`).
 *
 * Displays peak specs, counties, geology, wildlife, and public access for the
 * active Trans-Pecos mountain range, plus a reactive `Switch` to log a summit
 * and a `TextArea` (`TextView`) + `Button` to append personal Field Notes.
 */
function defineRangeDetailScreen(core) {
  const { qx, ville } = core;
  if (qx.Class.isDefined("wtm.native.screens.RangeDetailScreen")) {
    return qx.Class.getByName("wtm.native.screens.RangeDetailScreen");
  }

  return qx.Class.define("wtm.native.screens.RangeDetailScreen", {
    extend: ville.ui.layout.VStack,

    construct(store) {
      this.base(arguments, { gap: "sm", padding: 16 });
      this.__store = store;

      this.__rangeTitle = new ville.ui.typography.Title(2, "");
      this.__peakSummary = new ville.ui.typography.Text("");
      this.__metaGrid = new ville.ui.layout.SimpleGrid({ cols: 2 });
      this.__countiesLabel = new ville.ui.basic.Label("");
      this.__accessLabel = new ville.ui.basic.Label("");
      this.__metaGrid.add(this.__countiesLabel, this.__accessLabel);

      this.__descriptionText = new ville.ui.typography.Text("");
      this.__geologyText = new ville.ui.typography.Text("");
      this.__wildlifeText = new ville.ui.typography.Text("");

      // Enthusiast Summit Log Switch
      this.__summitSwitch = new ville.ui.form.Switch("Mark Range as Summited");
      this.__summitSwitch.addListener("changeValue", (e) => {
        const range = store.getSelectedRange();
        if (range) {
          store.setRangeSummited(range.id, Boolean(e.getData()));
        }
      });

      // Enthusiast Field Notes Composer
      this.__notesTitle = new ville.ui.typography.Title(3, "Personal Field Notes");
      this.__notesSummary = new ville.ui.typography.Text("");
      this.__noteInput = new ville.ui.form.TextArea("");
      this.__noteInput.setPlaceholder("Log trail conditions, wildlife sightings, or weather...");
      this.__saveNoteBtn = new ville.ui.form.Button("Save Field Note", { variant: "filled" });
      this.__saveNoteBtn.addListener("execute", () => this.saveCurrentNote());

      this.add(
        this.__rangeTitle,
        this.__peakSummary,
        this.__metaGrid,
        this.__descriptionText,
        this.__geologyText,
        this.__wildlifeText,
        this.__summitSwitch,
        this.__notesTitle,
        this.__notesSummary,
        this.__noteInput,
        this.__saveNoteBtn
      );

      store.addListener("changeSelectedRangeId", () => this.renderRange());
      store.addListener("changeUseMetric", () => this.renderRange());
      store.addListener("changeFieldNotes", () => this.renderRange());

      this.renderRange();
    },

    members: {
      __store: null,
      __rangeTitle: null,
      __peakSummary: null,
      __metaGrid: null,
      __countiesLabel: null,
      __accessLabel: null,
      __descriptionText: null,
      __geologyText: null,
      __wildlifeText: null,
      __summitSwitch: null,
      __notesTitle: null,
      __notesSummary: null,
      __noteInput: null,
      __saveNoteBtn: null,

      renderRange() {
        const range = this.__store.getSelectedRange();
        if (!range) return;

        const elevStr = this.__store.formatElevation(range.highest_peak);
        this.__rangeTitle.setText(range.name);
        this.__peakSummary.setText(
          `Highest Peak: ${range.highest_peak.name} (${elevStr})`
        );
        this.__countiesLabel.setValue(
          `Counties: ${(range.counties || []).join(", ")}`
        );
        const hasPublic = range.protected_areas && range.protected_areas.length > 0;
        this.__accessLabel.setValue(
          hasPublic
            ? `Protected: ${range.protected_areas[0]}`
            : "Access: Private Ranchland"
        );
        this.__descriptionText.setText(range.summary || "");
        this.__geologyText.setText(`Geology: ${range.geology || ""}`);
        this.__wildlifeText.setText(
          `Wildlife: ${(range.notable_wildlife || []).join(", ")}`
        );

        this.__summitSwitch.setValue(this.__store.isSummited(range.id));

        const notes = this.__store.getFieldNotes(range.id);
        this.__notesSummary.setText(
          notes.length > 0
            ? `${notes.length} note(s) logged — Latest: ${notes[0]}`
            : "No field notes logged for this range yet."
        );
      },

      saveCurrentNote() {
        const range = this.__store.getSelectedRange();
        const text = this.__noteInput.getValue();
        if (range && this.__store.addFieldNote(range.id, text)) {
          this.__noteInput.setValue("");
          return true;
        }
        return false;
      },

      getRangeTitle() {
        return this.__rangeTitle;
      },

      getPeakSummary() {
        return this.__peakSummary;
      },

      getSummitSwitch() {
        return this.__summitSwitch;
      },

      getNoteInput() {
        return this.__noteInput;
      },

      getSaveNoteButton() {
        return this.__saveNoteBtn;
      }
    }
  });
}

module.exports = { defineRangeDetailScreen };
