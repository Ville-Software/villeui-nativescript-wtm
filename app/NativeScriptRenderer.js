/**
 * Live `@nativescript/core` View Mounter for Ville UI (`app/NativeScriptRenderer.js`).
 *
 * Translates a live `ville.ui.core.Widget` hierarchy into real `@nativescript/core`
 * iOS (`UIKit`) and Android (`android.view.View`) views with two-way reactive
 * property & event synchronization.
 */

/**
 * Mounts a single Ville UI widget into a real `@nativescript/core` View instance
 * and wires reactive listeners so property changes update the native view live.
 *
 * @param {Object} widget Ville UI widget instance.
 * @param {Object} nsCore `@nativescript/core` module export.
 * @returns {Object} Materialized `@nativescript/core` View instance.
 */
export function mountWidget(widget, nsCore) {
  const cn = (widget && widget.classname) || "";

  // 1. Typography: Title (`<h1>`–`<h6>` -> Label)
  if (cn === "ville.ui.typography.Title") {
    const label = new nsCore.Label();
    const order = typeof widget.getOrder === "function" ? widget.getOrder() : 2;
    label.text = (typeof widget.getText === "function" ? widget.getText() : "") || "";
    label.textWrap = true;
    label.className = `wtm-title wtm-title-${order}`;
    widget.addListener("changeText", (e) => {
      label.text = e.getData() != null ? String(e.getData()) : "";
    });
    return label;
  }

  // 2. Typography: Text (`<p>` -> Label)
  if (cn === "ville.ui.typography.Text") {
    const label = new nsCore.Label();
    label.text = (typeof widget.getText === "function" ? widget.getText() : "") || "";
    label.textWrap = true;
    label.className = "wtm-text";
    widget.addListener("changeText", (e) => {
      label.text = e.getData() != null ? String(e.getData()) : "";
    });
    return label;
  }

  // 3. Basic Label (`ville.ui.basic.Label` -> Label)
  if (cn === "ville.ui.basic.Label") {
    const label = new nsCore.Label();
    label.text = (typeof widget.getValue === "function" ? widget.getValue() : "") || "";
    label.textWrap = true;
    label.className = "wtm-label";
    widget.addListener("changeValue", (e) => {
      label.text = e.getData() != null ? String(e.getData()) : "";
    });
    return label;
  }

  // 4. Progress Bar (`ville.ui.indicator.ProgressBar` -> Progress)
  if (cn === "ville.ui.indicator.ProgressBar") {
    const progress = new nsCore.Progress();
    progress.maxValue =
      typeof widget.getMaximum === "function" ? Number(widget.getMaximum() || 100) : 100;
    progress.value =
      typeof widget.getValue === "function" ? Number(widget.getValue() || 0) : 0;
    progress.className = "wtm-progress";
    widget.addListener("changeValue", (e) => {
      progress.value = Number(e.getData() || 0);
    });
    return progress;
  }

  // 5. TextField (`ville.ui.form.TextField` -> TextField)
  if (cn === "ville.ui.form.TextField") {
    const input = new nsCore.TextField();
    input.text = (typeof widget.getValue === "function" ? widget.getValue() : "") || "";
    input.hint =
      (typeof widget.getPlaceholder === "function" ? widget.getPlaceholder() : "") || "";
    input.className = "wtm-input";
    input.autocorrect = false;

    let syncing = false;
    input.on("textChange", (args) => {
      if (syncing) return;
      syncing = true;
      widget.setValue(args.value != null ? String(args.value) : "");
      syncing = false;
    });
    widget.addListener("changeValue", (e) => {
      if (syncing) return;
      const next = e.getData() != null ? String(e.getData()) : "";
      if (input.text !== next) {
        syncing = true;
        input.text = next;
        syncing = false;
      }
    });
    return input;
  }

  // 6. TextArea (`ville.ui.form.TextArea` -> TextView)
  if (cn === "ville.ui.form.TextArea") {
    const textView = new nsCore.TextView();
    textView.text = (typeof widget.getValue === "function" ? widget.getValue() : "") || "";
    textView.hint =
      (typeof widget.getPlaceholder === "function" ? widget.getPlaceholder() : "") || "";
    textView.className = "wtm-textarea";

    let syncing = false;
    textView.on("textChange", (args) => {
      if (syncing) return;
      syncing = true;
      widget.setValue(args.value != null ? String(args.value) : "");
      syncing = false;
    });
    widget.addListener("changeValue", (e) => {
      if (syncing) return;
      const next = e.getData() != null ? String(e.getData()) : "";
      if (textView.text !== next) {
        syncing = true;
        textView.text = next;
        syncing = false;
      }
    });
    return textView;
  }

  // 7. Switch (`ville.ui.form.Switch` -> GridLayout[Label, Switch])
  if (cn === "ville.ui.form.Switch") {
    const row = new nsCore.GridLayout();
    row.columns = "*, auto";
    row.rows = "auto";
    row.className = "wtm-switch-row";

    const caption = new nsCore.Label();
    caption.text =
      (typeof widget.getLabel === "function" ? widget.getLabel() : "") || "";
    caption.textWrap = true;
    caption.verticalAlignment = "middle";
    caption.className = "wtm-switch-label";
    nsCore.GridLayout.setColumn(caption, 0);
    nsCore.GridLayout.setRow(caption, 0);

    const toggle = new nsCore.Switch();
    toggle.checked =
      typeof widget.getValue === "function" ? Boolean(widget.getValue()) : false;
    toggle.verticalAlignment = "middle";
    toggle.className = "wtm-switch";
    nsCore.GridLayout.setColumn(toggle, 1);
    nsCore.GridLayout.setRow(toggle, 0);

    let syncing = false;
    toggle.on("checkedChange", (args) => {
      if (syncing) return;
      syncing = true;
      widget.setValue(Boolean(args.value));
      syncing = false;
    });
    widget.addListener("changeValue", (e) => {
      if (syncing) return;
      const next = Boolean(e.getData());
      if (toggle.checked !== next) {
        syncing = true;
        toggle.checked = next;
        syncing = false;
      }
    });

    row.addChild(caption);
    row.addChild(toggle);
    return row;
  }

  // 8. Slider (`ville.ui.form.Slider` -> Slider)
  if (cn === "ville.ui.form.Slider") {
    const slider = new nsCore.Slider();
    slider.minValue =
      typeof widget.getMinimum === "function" ? Number(widget.getMinimum() || 0) : 0;
    slider.maxValue =
      typeof widget.getMaximum === "function" ? Number(widget.getMaximum() || 100) : 100;
    slider.value =
      typeof widget.getValue === "function" ? Number(widget.getValue() || 0) : 0;
    slider.className = "wtm-slider";

    let syncing = false;
    slider.on("valueChange", (args) => {
      if (syncing) return;
      syncing = true;
      widget.setValue(Math.round(Number(args.value)));
      syncing = false;
    });
    widget.addListener("changeValue", (e) => {
      if (syncing) return;
      const next = Number(e.getData() || 0);
      if (Math.round(slider.value) !== Math.round(next)) {
        syncing = true;
        slider.value = next;
        syncing = false;
      }
    });
    return slider;
  }

  // 9. Button (`ville.ui.form.Button` -> Button)
  if (cn === "ville.ui.form.Button") {
    const btn = new nsCore.Button();
    btn.text = (typeof widget.getLabel === "function" ? widget.getLabel() : "Button") || "Button";
    btn.className = "wtm-button";
    btn.on("tap", () => {
      widget.fireEvent("execute");
    });
    return btn;
  }

  // 10. SimpleList (`ville.ui.list.SimpleList` -> ListView)
  if (cn === "ville.ui.list.SimpleList") {
    const listView = new nsCore.ListView();
    listView.className = "wtm-list";
    listView.height = 380;

    const getItems = () =>
      typeof widget.getItems === "function" ? widget.getItems() : [];

    listView.items = getItems();

    listView.on("itemLoading", (args) => {
      const items = listView.items || [];
      const item = items[args.index];
      let cell = args.view;
      if (!cell) {
        cell = new nsCore.Label();
        cell.textWrap = true;
        cell.className = "wtm-list-item";
        args.view = cell;
      }
      cell.text = item ? item.label || String(item) : "";
    });

    listView.on("itemTap", (args) => {
      const items = listView.items || [];
      const item = items[args.index];
      if (!item) return;
      if (typeof widget.setValue === "function") {
        widget.setValue(item.value);
      }
      widget.fireDataEvent("itemClick", {
        index: args.index,
        item,
        value: item.value
      });
    });

    // Intercept future `setItems()` calls so the native ListView updates live
    const origSetItems = widget.setItems.bind(widget);
    widget.setItems = function patchedSetItems(items) {
      const res = origSetItems(items);
      listView.items = widget.getItems();
      if (typeof listView.refresh === "function") {
        listView.refresh();
      }
      return res;
    };

    return listView;
  }

  // 11. SimpleGrid (`ville.ui.layout.SimpleGrid` -> GridLayout)
  if (cn === "ville.ui.layout.SimpleGrid") {
    const grid = new nsCore.GridLayout();
    grid.columns = "*, *";
    grid.rows = "auto";
    grid.className = "wtm-grid";

    const children =
      typeof widget._getChildren === "function"
        ? widget._getChildren()
        : typeof widget.getChildren === "function"
        ? widget.getChildren()
        : [];

    children.forEach((child, idx) => {
      const childView = mountWidget(child, nsCore);
      if (childView) {
        childView.className = `${childView.className || ""} wtm-kpi-card`.trim();
        nsCore.GridLayout.setColumn(childView, idx % 2);
        nsCore.GridLayout.setRow(childView, Math.floor(idx / 2));
        grid.addChild(childView);
      }
    });
    return grid;
  }

  // 12. Default Container (`VStack`, `Screen`, `Box` -> StackLayout)
  const stack = new nsCore.StackLayout();
  stack.orientation = "vertical";
  stack.className = "wtm-screen";

  const children =
    typeof widget._getChildren === "function"
      ? widget._getChildren()
      : typeof widget.getChildren === "function"
      ? widget.getChildren()
      : [];

  for (let i = 0; i < children.length; i++) {
    const childView = mountWidget(children[i], nsCore);
    if (childView) {
      stack.addChild(childView);
    }
  }
  return stack;
}

/**
 * Mounts the root `WtmNativeApp` (`TabView` with Explore, Range Details, and Summit Log)
 * onto a `@nativescript/core` `Page`.
 *
 * @param {Object} appInstance Return value of `createWtmNativeApp()`.
 * @param {Object} nsCore `@nativescript/core` module export.
 * @returns {Object} Root `@nativescript/core` `Page` ready for `Application.run()`.
 */
export function mountNativeScriptRoot(appInstance, nsCore) {
  const page = new nsCore.Page();

  const actionBar = new nsCore.ActionBar();
  actionBar.title = "West Texas Mountains";
  actionBar.className = "wtm-action-bar";
  page.actionBar = actionBar;

  const nsTabView = new nsCore.TabView();
  nsTabView.className = "wtm-tabview";

  const villeTabView = appInstance.tabView;
  const villePages =
    typeof villeTabView.getChildren === "function" ? villeTabView.getChildren() : [];

  const screenList = [
    { title: "Explore", widget: appInstance.screens.explore },
    { title: "Range Details", widget: appInstance.screens.detail },
    { title: "Summit Log", widget: appInstance.screens.summitLog }
  ];

  const tabItems = screenList.map((entry, idx) => {
    const item = new nsCore.TabViewItem();
    const vp = villePages[idx];
    item.title =
      (vp && typeof vp.getLabel === "function" && vp.getLabel()) || entry.title;

    const scroll = new nsCore.ScrollView();
    scroll.content = mountWidget(entry.widget, nsCore);
    item.view = scroll;
    return item;
  });

  nsTabView.items = tabItems;

  // Sync Ville TabView selection -> NativeScript TabView selectedIndex
  let syncingTab = false;
  if (typeof villeTabView.addListener === "function") {
    villeTabView.addListener("changeSelection", (e) => {
      if (syncingTab) return;
      const selected = e.getData && e.getData()[0];
      const idx = villePages.indexOf(selected);
      if (idx >= 0 && nsTabView.selectedIndex !== idx) {
        syncingTab = true;
        nsTabView.selectedIndex = idx;
        syncingTab = false;
      }
    });
  }

  // Sync NativeScript TabView tab tap -> Ville TabView selection
  nsTabView.on("selectedIndexChanged", (args) => {
    if (syncingTab) return;
    const idx = Number(args.newIndex);
    if (villePages[idx] && typeof villeTabView.setSelection === "function") {
      syncingTab = true;
      villeTabView.setSelection([villePages[idx]]);
      syncingTab = false;
    }
  });

  page.content = nsTabView;
  return page;
}
