/* ============================================================
   KWARTO · habits, water, self-care, routines, mood, progress
   ============================================================ */
const HABIT_COLORS = ["#4C9A5C", "#3F6FC4", "#D6453D", "#F2A33A", "#B9853F", "#1E5A73"];
const MOODS = [["ex-excited", "Masaya"], ["face-happy", "Okay"], ["face-calm", "Kalmado"], ["ex-stressed", "Stressed"], ["ex-sad-teary", "Malungkot"]];
const weekDates = () => { const t = today(), d = toDate(t).getDay(); return [...Array(7)].map((_, i) => addDays(t, i - d)); };
const habitDone = (h, d) => (S.habitLog[d] || []).includes(h.id);
function habitStreak(h) { let d = today(), n = 0; if (!habitDone(h, d)) d = addDays(d, -1); while (habitDone(h, d) && n < 999) { n++; d = addDays(d, -1); } return n; }
function dayScore(d) {
  const parts = [];
  if (S.habits.length) parts.push(S.habits.filter(h => habitDone(h, d)).length / S.habits.length);
  parts.push(Math.min(1, (S.water[d] || 0) / S.settings.waterGoal));
  if (S.selfcare.length) parts.push((S.selfLog[d] || []).length / S.selfcare.length);
  return Math.round(sum(parts) / parts.length * 100);
}

VIEWS.kwarto = () => {
  const t = today(), wk = weekDates(), w = S.water[t] || 0, goal = S.settings.waterGoal;
  const sc = S.selfLog[t] || [], rl = S.routineLog[t] || { morning: [], night: [] };
  const last7 = [...Array(7)].map((_, i) => addDays(t, i - 6));
  const atLimit = !premium() && S.habits.length >= C.free.habits;
  const routine = (k, title, art) => `<div class="routine"><h3>${img(art, "ri")} ${title}</h3><ul class="checks">${S.routines[k].map(r => `<li><button class="tick sm" role="checkbox" aria-checked="${(rl[k] || []).includes(r.id)}" data-act="routine-tick" data-k="${k}" data-id="${r.id}">${(rl[k] || []).includes(r.id) ? img("action-done", "") : ""}</button>${u(r.t)}</li>`).join("")}</ul>
    <form class="addrow sm" data-form="routine-add"><input type="hidden" name="k" value="${k}"><input name="t" placeholder="Add a step" maxlength="60" required aria-label="Add a step to ${title}"><button class="btn icon sm" aria-label="Add">${img("action-add", "")}</button></form></div>`;
  return `
  <section class="banner room-kwarto">
    ${img(roomBg("kwarto"), "bannerbg", "")}
    <div class="bannertxt"><h1>Kwarto</h1><p>Habits, pahinga at pag-aalaga sa sarili.</p></div>
    <div class="roomstage">${isNight() ? `<div class="rsbed">${charImg({ face: "ex-sleeping" }, "bchar")}<span class="kumot"></span></div>` : `<div class="rschar">${charImg({ fig: "pose-resting-with-tea", face: S.moods[today()] || undefined }, "bchar")}</div>`}</div>
  </section>
  <div class="grid kwarto-grid">
    <section class="card span8">
      <div class="cardhead"><h2>Habits ngayong linggo</h2><button class="btn sm" data-act="habit-new">${img("action-add", "bi")} Habit${lockIf(atLimit)}</button></div>
      ${atLimit ? `<p class="muted small">${lockIcon} Free plan tracks ${C.free.habits} habits. Premium is unlimited.</p>` : ""}
      <div class="habits">
        <div class="hrow head"><span></span>${wk.map(d => `<span class="${d === t ? "today" : ""}">${day1(toDate(d).getDay())}<small>${toDate(d).getDate()}</small></span>`).join("")}<span>Streak</span></div>
        ${S.habits.map(h => `<div class="hrow" style="--c:${col(h.color)}"><button class="hname link" data-act="habit-edit" data-id="${h.id}">${u(h.name)}</button>${wk.map(d => `<button class="hcell ${habitDone(h, d) ? "on" : ""} ${d > t ? "future" : ""}" role="checkbox" aria-checked="${habitDone(h, d)}" aria-label="${esc(h.name)} on ${niceDate(d)}" data-act="habit-tick" data-id="${h.id}" data-d="${d}" ${d > t ? "disabled" : ""}></button>`).join("")}<span class="hstreak">${habitStreak(h)}🔥</span></div>`).join("") || `<p class="empty">Wala pang habit. Start with one small thing, like “Lakad 10 min”.</p>`}
      </div>
    </section>
    <section class="card span4 water">
      <div class="cardhead"><h2>Tubig</h2><small class="muted">${w} of ${goal} baso</small></div>
      <div class="glasses">${[...Array(goal)].map((_, i) => `<button class="glass ${i < w ? "filled" : ""}" data-act="water" data-n="${i + 1}" aria-label="${i + 1} glasses">${img("glass-of-water", "", "")}</button>`).join("")}</div>
      <div class="bar"><i style="width:${pct(w, goal)}%"></i></div>
      <div class="row gap"><button class="btn sm" data-act="water-step" data-n="1">+1 baso</button><button class="btn sm ghost" data-act="water-step" data-n="-1">−1</button></div>
    </section>
    <section class="card span6">
      <div class="cardhead"><h2>Self-care checklist</h2><small class="muted">${sc.length}/${S.selfcare.length} today</small></div>
      <ul class="checks">${S.selfcare.map(s => `<li><button class="tick sm" role="checkbox" aria-checked="${sc.includes(s.id)}" data-act="self-tick" data-id="${s.id}">${sc.includes(s.id) ? img("action-done", "") : ""}</button>${u(s.t)}<button class="del" data-act="self-del" data-id="${s.id}" aria-label="Remove">×</button></li>`).join("")}</ul>
      <form class="addrow sm" data-form="self-add"><input name="t" placeholder="Add your own" maxlength="60" required aria-label="Add self-care item"><button class="btn icon sm" aria-label="Add">${img("action-add", "")}</button></form>
    </section>
    <section class="card span6">
      <div class="cardhead"><h2>Kumusta ka today?</h2></div>
      <div class="moods">${MOODS.map(([f, n]) => `<button class="mood ${S.moods[t] === f ? "on" : ""}" data-act="mood" data-f="${f}">${charImg({ face: f, head: true }, "moodface", n)}<small>${n}</small></button>`).join("")}</div>
      <div class="moodweek">${last7.map(d => `<span title="${niceDate(d)}">${S.moods[d] ? charImg({ face: S.moods[d], head: true }, "moodface", "") : "<i></i>"}<small>${day1(toDate(d).getDay())}</small></span>`).join("")}</div>
    </section>
    <section class="card span8">
      <div class="cardhead"><h2>Daily routines</h2>${premium() ? "" : `<span class="tag">${lockIcon} Premium</span>`}</div>
      ${premium() ? `<div class="routines">${routine("morning", "Umaga", "deco-sun")}${routine("night", "Gabi", "deco-moon")}</div>` : lockCard("Morning and night routines", "Build gentle routines for umaga and gabi, tick them off each day.")}
    </section>
    <section class="card span4">
      <div class="cardhead"><h2>Progress</h2><small class="muted">last 7 days</small></div>
      <div class="bars">${last7.map(d => { const s = dayScore(d); return `<div class="b"><em>${s}%</em><i style="height:${Math.max(4, s)}%"></i><small>${day1(toDate(d).getDay())}</small></div>`; }).join("")}</div>
      <p class="muted small">Habits, water and self-care combined.</p>
    </section>
  </div>`;
};
function habitForm(h) {
  return `<h2>${h.id ? "Edit habit" : "Bagong habit"}</h2><form data-form="habit-save" class="stack"><input type="hidden" name="id" value="${h.id || ""}">
  <label>Habit<input name="name" required maxlength="40" value="${esc(h.name || "")}" placeholder="e.g. Magbasa ng 10 pages"></label>
  <fieldset class="colors"><legend>Color</legend>${HABIT_COLORS.map(c => `<label class="cdot" style="--c:${c}"><input type="radio" name="color" value="${c}" ${(h.color || HABIT_COLORS[0]) === c ? "checked" : ""}><span></span></label>`).join("")}</fieldset>
  <div class="row gap end">${h.id ? `<button type="button" class="btn red ghost" data-act="habit-del" data-id="${h.id}">Delete</button>` : ""}<button class="btn">Save</button></div></form>`;
}
on("habit-new", () => { if (!premium() && S.habits.length >= C.free.habits) return upsell(`More than ${C.free.habits} habits`); modal(habitForm({})); });
on("habit-edit", el => modal(habitForm(S.habits.find(h => h.id === el.dataset.id))));
onForm("habit-save", d => { if (d.id) Object.assign(S.habits.find(h => h.id === d.id), { name: d.name.trim(), color: d.color }); else S.habits.push({ id: uid(), name: d.name.trim(), color: d.color }); save(); closeModal(); refresh(); });
on("habit-del", el => ask("Delete this habit and its history?", "Delete", () => { S.habits = S.habits.filter(h => h.id !== el.dataset.id); save(); refresh(); }, true));
on("habit-tick", el => {
  const d = el.dataset.d, id = el.dataset.id, l = S.habitLog[d] = S.habitLog[d] || [];
  const i = l.indexOf(id); if (i >= 0) { l.splice(i, 1); sfx("undo"); } else { l.push(id); sfx("ok"); if (d === today() && !S.checkins[d]) S.checkins[d] = "auto"; }
  save(); checkBadges(); refresh();
});
/* Tapping a glass fills up to it (tap the last full one again to empty it). +1 and −1 always add or remove one. */
function setWater(n, el) {
  const goal = S.settings.waterGoal, was = S.water[today()] || 0;
  S.water[today()] = clamp(n, 0, Math.max(goal, was)); save(); sfx("water");
  if (S.water[today()] === S.settings.waterGoal && was < S.settings.waterGoal) { toast("Hydrated! Kumpleto ang tubig today.", "glass-of-water"); burstAt(el); }
  refresh();
}
on("water", el => { const n = +el.dataset.n, was = S.water[today()] || 0; setWater(n === was ? n - 1 : n, el); });
on("water-step", el => setWater((S.water[today()] || 0) + +el.dataset.n, el));
on("self-tick", el => { const l = S.selfLog[today()] = S.selfLog[today()] || [], i = l.indexOf(el.dataset.id); i >= 0 ? l.splice(i, 1) : l.push(el.dataset.id); sfx(i >= 0 ? "undo" : "ok"); save(); refresh(); });
onForm("self-add", d => { S.selfcare.push({ id: uid(), t: d.t.trim() }); save(); refresh(); });
on("self-del", el => { S.selfcare = S.selfcare.filter(s => s.id !== el.dataset.id); save(); refresh(); });
on("mood", el => { S.moods[today()] = el.dataset.f; if (!S.checkins[today()]) S.checkins[today()] = el.dataset.f; save(); sfx("pop"); checkBadges(); refresh(); });
on("routine-tick", el => { const k = el.dataset.k, l = S.routineLog[today()] = S.routineLog[today()] || { morning: [], night: [] }; l[k] = l[k] || []; const i = l[k].indexOf(el.dataset.id); i >= 0 ? l[k].splice(i, 1) : l[k].push(el.dataset.id); sfx("ok"); save(); refresh(); });
onForm("routine-add", d => { S.routines[d.k].push({ id: uid(), t: d.t.trim() }); save(); refresh(); });
