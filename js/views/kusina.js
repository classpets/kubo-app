/* ============================================================
   KUSINA · daily tasks. Every finished task drops an ingredient
   into the kaldero. Finish them all and the ulam is served.
   ============================================================ */
const INGR = [["sampalok-tamarind", "Sampalok"], ["kamatis-tomato", "Kamatis"], ["sibuyas-onion", "Sibuyas"], ["gabi-taro", "Gabi"], ["labanos-radish", "Labanos"], ["sitaw-string-beans", "Sitaw"], ["kangkong", "Kangkong"], ["liempo-with-shrimp", "Liempo at hipon"]];
const DISH = [["sinigang", "Sinigang"], ["adobo", "Adobo"], ["tinola", "Tinola"], ["pancit", "Pancit"], ["kare-kare", "Kare-kare"], ["sinangag-with-egg", "Sinangag at itlog"], ["lechon-kawali", "Lechon kawali"], ["arroz-caldo", "Arroz caldo"]];
const CATS = [["trabaho", "Trabaho", "#3F6FC4"], ["bahay", "Bahay", "#B9853F"], ["pamilya", "Pamilya", "#D6453D"], ["sarili", "Sarili", "#4C9A5C"], ["iba", "Iba pa", "#F2A33A"]];
const catOf = id => CATS.find(c => c[0] === id) || CATS[4];
let kDay = null;

const tasksOn = d => S.tasks.filter(t => t.date === d).sort((a, b) => (a.done - b.done) || ((b.star ? 1 : 0) - (a.star ? 1 : 0)) || (a.at || 0) - (b.at || 0));
/* The ulam is served only while every task that day is done */
function syncMeal(d) { const ts = S.tasks.filter(t => t.date === d); if (ts.length && ts.every(t => t.done)) S.meals[d] = S.meals[d] || ulamOf(d)[0]; else delete S.meals[d]; }
const leftovers = () => S.tasks.filter(t => !t.done && t.date < today());
function ulamOf(d) { const n = Math.floor(toDate(d).getTime() / 864e5); return DISH[((n % DISH.length) + DISH.length) % DISH.length]; }
function potStage(d) {
  const ts = S.tasks.filter(t => t.date === d);
  if (S.restDays[d] && !ts.length) return 1;
  if (!ts.length) return 1;
  const r = ts.filter(t => t.done).length / ts.length;
  return r >= 1 ? 4 : r >= .5 ? 3 : r > 0 ? 2 : 1;
}
const POT = ["pot-1-lid-closed", "pot-2-lid-lifting", "pot-3-simmering", "pot-4-served-with-ladle"];
const POT_LABEL = ["Sarado pa ang kaldero", "Nag-iinit na", "Kumukulo na!", "Luto na! Kain na tayo"];

function potScene(d, size = "") {
  const st = potStage(d), ts = S.tasks.filter(t => t.date === d), done = ts.filter(t => t.done).length;
  return `<div class="potscene ${size} st${st}">
    ${st >= 2 ? `<div class="flame">${img("stove-flame-1", "f1")}${img("stove-flame-2", "f2")}${img("stove-flame-3", "f3")}</div>` : ""}
    ${img(POT[st - 1], "pot", POT_LABEL[st - 1])}
    ${st >= 3 ? `<div class="steam">${img("steam-1", "s1")}${img("steam-2", "s2")}${img("steam-3", "s3")}</div>` : ""}
    <div class="potlabel"><b>${ts.length ? `${done} of ${ts.length} luto na` : S.restDays[d] ? "Rest day" : "Walang laman pa"}</b><span>${POT_LABEL[st - 1]}</span></div>
  </div>`;
}

function taskRow(t, opts = {}) {
  const c = catOf(t.cat);
  return `<li class="task ${t.done ? "done" : ""}" style="--cat:${c[2]}">
    <button class="tick" role="checkbox" aria-checked="${t.done}" data-act="task-toggle" data-id="${t.id}" aria-label="${t.done ? "Mark not done" : "Mark done"}: ${esc(t.title)}">${t.done ? img("action-done", "") : ""}</button>
    <div class="tt"><span class="tname">${esc(t.title)}</span><small><i class="dot"></i>${c[1]}${t.time ? " · " + fmtTime(t.time) : ""}${opts.showDate ? " · " + shortDate(t.date) : ""}${t.done && t.ing ? ` · nakuha: ${INGR.find(i => i[0] === t.ing)?.[1] || ""}` : ""}</small></div>
    <button class="star ${t.star ? "on" : ""}" data-act="task-star" data-id="${t.id}" aria-label="Priority">★</button>
    ${opts.leftover ? `<button class="btn xs" data-act="task-move" data-id="${t.id}" aria-label="Move to today">→ Today</button>` : ""}
    <button class="del" data-act="task-edit" data-id="${t.id}" aria-label="Edit task: time, day, name">✎</button>
    <button class="del" data-act="task-del" data-id="${t.id}" aria-label="Delete task">×</button>
  </li>`;
}
function taskForm(d, compact = false) {
  const n = S.tasks.filter(t => t.date === d).length, full = !premium() && n >= C.free.tasksPerDay;
  if (full) return lockCard(`Free plan: ${C.free.tasksPerDay} tasks a day`, "Premium gives you unlimited tasks, categories and leftovers.", true);
  return `<form class="addrow" data-form="task-add">
    <input name="title" placeholder="Ano'ng lulutuin today? (add a task)" maxlength="90" required aria-label="New task">
    ${compact ? "" : `<select name="cat" aria-label="Category">${CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join("")}</select>`}
    <input type="time" name="time" aria-label="Time (optional)" title="Time (optional)">
    <input type="hidden" name="date" value="${d}">
    <button class="btn icon" aria-label="Add task">${img("action-add", "")}</button>
  </form>`;
}

VIEWS.kusina = () => {
  const d = kDay || today(), ts = tasksOn(d), rest = !!S.restDays[d], dish = ulamOf(d), served = S.meals[d];
  const left = leftovers();
  const pantry = INGR.map(([k, n]) => `<div class="ing ${S.pantry[k] ? "" : "none"}">${img(k, "", n)}<b>${S.pantry[k] || 0}</b><small>${n}</small></div>`).join("");
  return `
  <section class="banner room-kusina">
    ${img(roomBg("kusina"), "bannerbg", "")}
    <div class="bannertxt"><h1>Kusina</h1><p>Today's to-do. Bawat tapos na task, may sangkap sa kaldero.</p></div>
  </section>
  <div class="grid kusina-grid">
    <section class="card span8">
      <div class="cardhead"><h2>${d === today() ? "Ngayong araw" : niceDate(d)}</h2>
        <div class="daynav"><button class="btn xs ghost" data-act="kday" data-n="-1" aria-label="Previous day">‹</button><button class="btn xs ghost" data-act="kday" data-n="0">Today</button><button class="btn xs ghost" data-act="kday" data-n="1" aria-label="Next day">›</button></div></div>
      ${rest ? `<div class="restnote">${charImg({ fig: "pose-napping-in-hammock" }, "restchar")}<div><b>Rest day ngayon.</b><p>Walang pressure. Your streak is safe and your kubo still grows. Pahinga ka muna.</p><button class="btn xs ghost" data-act="rest-toggle">End rest day</button></div></div>` : ""}
      ${taskForm(d)}
      <ul class="tasks">${ts.map(t => taskRow(t)).join("") || `<li class="empty">${img("list", "")}<span>Wala pang task. Add one above, kahit maliit lang.</span></li>`}</ul>
      ${left.length && d === today() ? (premium() ? `<h3 class="sub">Tira-tira (${left.length} unfinished from before${left.length > 5 ? ", showing 5" : ""})</h3><ul class="tasks">${left.slice(0, 5).map(t => taskRow(t, { leftover: true, showDate: true })).join("")}</ul>` : `<p class="muted small">${lockIcon} ${left.length} unfinished task${left.length > 1 ? "s" : ""} from earlier days. Premium shows leftovers so nothing gets lost.</p>`) : ""}
    </section>
    <section class="card span4 ulam ${served ? "served" : ""}">
      <h2>Ulam ng araw</h2>
      <div class="dish">${img(dish[0], "dishimg", dish[1])}</div>
      <p class="dishname">${dish[1]}</p>
      <p class="muted">${served ? "Naihain na! Masarap ang araw mo." : ts.length ? "Ihahain kapag tapos na lahat ng task." : "Add tasks to start cooking."}</p>
    </section>
    <section class="card span6">
      <div class="cardhead"><h2>Bilao ng sangkap</h2><small class="muted">Ingredient rewards</small></div>
      <div class="pantry">${pantry}</div>
    </section>
    <section class="card span6 restcard">
      <div class="cardhead"><h2>Rest day</h2></div>
      <div class="row gap">${img("duyan-hammock", "resticon", "")}<div><p>Pagod? Mark today as a rest day. It still counts as a check-in, so your streak and your kubo keep going.</p>
      <button class="btn ${rest ? "ghost" : ""}" data-act="rest-toggle">${rest ? "Back to work mode" : "Pahinga muna today"}</button>
      <p class="muted small restcount">Rest days this month: ${Object.keys(S.restDays).filter(k => k.startsWith(ym(now()))).length}</p></div></div>
    </section>
  </div>`;
};
on("kday", el => { const n = +el.dataset.n; kDay = n === 0 ? null : addDays(kDay || today(), n); refresh(); });
onForm("task-add", (d, f) => {
  const title = (d.title || "").trim(); if (!title) return;
  if (!premium() && S.tasks.filter(t => t.date === d.date).length >= C.free.tasksPerDay) return upsell("More than " + C.free.tasksPerDay + " tasks a day");
  S.tasks.push({ id: uid(), title, date: d.date || today(), cat: d.cat || "iba", time: d.time || "", done: false, at: Date.now() });
  syncMeal(d.date || today()); save(); sfx("pop"); refresh(); const inp = $('form[data-form="task-add"] input[name=title]'); if (inp) inp.focus();
});
function toggleTask(id, el) {
  const t = S.tasks.find(x => x.id === id); if (!t) return;
  t.done = !t.done;
  if (t.done) {
    const n = S.tasks.filter(x => x.done).length;
    t.ing = INGR[n % INGR.length][0]; S.pantry[t.ing] = (S.pantry[t.ing] || 0) + 1; t.doneAt = Date.now();
    if (!S.checkins[today()] && t.date === today()) S.checkins[today()] = "auto";
    const ts = S.tasks.filter(x => x.date === t.date);
    if (ts.every(x => x.done) && !S.meals[t.date]) { S.meals[t.date] = ulamOf(t.date)[0]; setTimeout(() => { sfx("cheer"); burstAt(el); toast(`Luto na ang ${ulamOf(t.date)[1]}! Lahat ng task, tapos.`, ulamOf(t.date)[0]); }, 150); }
    else { sfx("ok"); toast(`+1 ${INGR.find(i => i[0] === t.ing)[1]} sa kaldero`, t.ing); }
  } else {
    if (t.ing && S.pantry[t.ing]) S.pantry[t.ing]--; t.ing = null;
    if (S.meals[t.date] && !S.tasks.filter(x => x.date === t.date).every(x => x.done)) delete S.meals[t.date];
    sfx("undo");
  }
  save(); checkBadges(); refresh();
}
on("task-toggle", el => toggleTask(el.dataset.id, el));
on("task-edit", el => {
  const t = S.tasks.find(x => x.id === el.dataset.id); if (!t) return;
  modal(`<h2>Edit task</h2><form data-form="task-save" class="stack">
    <input type="hidden" name="id" value="${t.id}">
    <label>Task<input name="title" value="${esc(t.title)}" maxlength="90" required></label>
    <div class="row gap wrap"><label>Day<input type="date" name="date" value="${t.date}" required></label><label>Time<input type="time" name="time" value="${t.time || ""}"></label></div>
    <label>Category<select name="cat">${CATS.map(c => `<option value="${c[0]}" ${c[0] === t.cat ? "selected" : ""}>${c[1]}</option>`).join("")}</select></label>
    <div class="row gap end"><button type="button" class="btn ghost" data-act="close">Cancel</button><button class="btn">Save</button></div></form>`);
});
onForm("task-save", d => {
  const t = S.tasks.find(x => x.id === d.id); if (!t) return closeModal();
  const was = t.date; t.title = d.title.trim() || t.title; t.date = d.date || t.date; t.time = d.time || ""; t.cat = d.cat || t.cat;
  syncMeal(was); syncMeal(t.date); save(); closeModal(); refresh(); toast("Task saved", "action-done");
});
on("task-star", el => { const t = S.tasks.find(x => x.id === el.dataset.id); if (t) { t.star = !t.star; save(); refresh(); } });
on("task-del", el => { const i = S.tasks.findIndex(x => x.id === el.dataset.id); if (i >= 0) { const t = S.tasks.splice(i, 1)[0]; syncMeal(t.date); save(); refresh(); toast(`Deleted “${esc(t.title)}”. <button class="link" data-act="task-undo">Undo</button>`); lastDeleted = t; } });
let lastDeleted = null;
on("task-undo", () => { if (lastDeleted) { S.tasks.push(lastDeleted); syncMeal(lastDeleted.date); lastDeleted = null; save(); refresh(); } });
on("task-move", el => { const t = S.tasks.find(x => x.id === el.dataset.id); if (t) { const was = t.date; t.date = today(); syncMeal(was); syncMeal(t.date); save(); refresh(); toast("Moved to today"); } });
on("rest-toggle", () => {
  const d = kDay || today();
  if (!S.restDays[d] && d > today()) return toast("Rest days count as check-ins, so you can only mark today or a past day.");
  if (S.restDays[d]) delete S.restDays[d]; else { S.restDays[d] = true; toast("Rest day. Pahinga ka muna, deserve mo yan.", "duyan-hammock"); }
  save(); checkBadges(); refresh();
});
