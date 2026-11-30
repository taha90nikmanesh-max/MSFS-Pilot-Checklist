(() => {
  "use strict";
  const data = window.hangarChecklistData || {};
  const aircraftSelect = document.getElementById("aircraft");
  const checklist = document.getElementById("checklist");
  const search = document.getElementById("search");
  const storageKey = "msfs-pilot-checklist-progress-v1";
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (_) { progress = {}; }
  const aircraft = Object.entries(data).map(([id, plane]) => ({id, ...plane}));
  const totalItems = plane => (plane.phases || []).reduce((n, phase) => n + (phase.groups || []).reduce((m, group) => m + (group.items || []).length, 0), 0);
  aircraft.sort((a,b) => (a.model || "").localeCompare(b.model || ""));
  aircraft.forEach(plane => {
    const option = document.createElement("option");
    option.value = plane.id;
    option.textContent = plane.model || ("Aircraft " + plane.id);
    aircraftSelect.append(option);
  });
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch (_) {} }
  function isDone(id) { return Boolean(progress[id]); }
  function updateProgress(plane) {
    const all = [];
    (plane.phases || []).forEach(p => (p.groups || []).forEach(g => (g.items || []).forEach(i => all.push(i))));
    const done = all.filter(i => isDone(i.id)).length;
    document.getElementById("progress-count").textContent = done + " / " + all.length;
    document.getElementById("progress-percent").textContent = (all.length ? Math.round(done/all.length*100) : 0) + "% completed";
    document.getElementById("progress-fill").style.width = (all.length ? done/all.length*100 : 0) + "%";
    document.getElementById("phase-count").textContent = (plane.phases || []).length + " phases";
  }
  function render() {
    const plane = aircraft.find(p => p.id === aircraftSelect.value) || aircraft[0];
    if (!plane) { checklist.textContent = "No checklist data found."; return; }
    document.getElementById("aircraft-addon").textContent = plane.addon || plane.variant || "Microsoft Flight Simulator 2020";
    checklist.replaceChildren();
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    (plane.phases || []).forEach((phase, phaseIndex) => {
      const details = document.createElement("details");
      details.className = "phase";
      if (phaseIndex === 0) details.open = true;
      const summary = document.createElement("summary");
      const title = document.createElement("span");
      title.textContent = phase.title || ("Phase " + (phaseIndex + 1));
      const count = document.createElement("span");
      const phaseItems = (phase.groups || []).flatMap(g => g.items || []);
      const phaseDone = phaseItems.filter(i => isDone(i.id)).length;
      count.className = "phase-count";
      count.textContent = phaseDone + "/" + phaseItems.length;
      summary.append(title, count);
      details.append(summary);
      (phase.groups || []).forEach(group => {
        const matches = (group.items || []).filter(item => {
          const haystack = [item.label,item.action,item.info,group.title,phase.title].join(" ").toLowerCase();
          return !query || haystack.includes(query);
        });
        if (!matches.length) return;
        const groupTitle = document.createElement("div");
        groupTitle.className = "group-title";
        groupTitle.textContent = group.title || "Checklist";
        details.append(groupTitle);
        matches.forEach(item => {
          visible++;
          const row = document.createElement("label");
          row.className = "item" + (isDone(item.id) ? " done" : "");
          const checkbox = document.createElement("input");
          checkbox.type = "checkbox";
          checkbox.checked = isDone(item.id);
          checkbox.addEventListener("change", () => {
            progress[item.id] = checkbox.checked;
            if (!checkbox.checked) delete progress[item.id];
            save(); render();
          });
          const body = document.createElement("span");
          body.className = "item-body";
          const name = document.createElement("span");
          name.className = "item-label";
          name.textContent = item.label || "Checklist item";
          body.append(name);
          if (item.action) {
            const action = document.createElement("span");
            action.className = "item-action";
            action.textContent = item.action;
            body.append(action);
          }
          if (item.info) {
            const info = document.createElement("div");
            info.className = "item-info";
            info.textContent = item.info;
            body.append(info);
          }
          row.append(checkbox, body);
          details.append(row);
        });
      });
      if (details.querySelector(".item")) checklist.append(details);
    });
    if (!visible) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "No matching checklist items.";
      checklist.append(empty);
    }
    updateProgress(plane);
  }
  aircraftSelect.addEventListener("change", render);
  search.addEventListener("input", render);
  document.getElementById("reset").addEventListener("click", () => {
    const plane = aircraft.find(p => p.id === aircraftSelect.value);
    if (!plane || !window.confirm("Reset all checklist progress for " + plane.model + "?")) return;
    (plane.phases || []).forEach(p => (p.groups || []).forEach(g => (g.items || []).forEach(i => delete progress[i.id])));
    save(); render();
  });
  if (aircraft.length) render();
  else checklist.textContent = "Checklist data could not be loaded.";
})();
