/* ============================================================
   HAGDAN · progress and the way around the house.
   12 rungs, one per month. Each month you check in enough,
   a new part of the kubo goes up.
   ============================================================ */
const ROOMS_MAP = [
  ["kusina", "Kusina", "Tasks, kaldero, ulam ng araw", () => { const ts = S.tasks.filter(t => t.date === today()); return ts.length ? `${ts.filter(t => t.done).length}/${ts.length} tasks done` : "No tasks yet today"; }],
  ["sala", "Sala", "Calendar, events, notes", () => `${S.events.filter(e => e.date >= today()).length} upcoming events`],
  ["kwarto", "Kwarto", "Habits, tubig, self-care", () => `${S.water[today()] || 0}/${S.settings.waterGoal} baso ng tubig`],
  ["baul", "Baul", "Pera, ipon, utang, padala", () => { const l = billsOverdue().length; return l ? `${l} bill overdue!` : `${money(monthMoney(ym(now())).natira)} natira`; }]
];
VIEWS.hagdan = () => {
  const n = now(), cur = n.getFullYear() === C.year ? n.getMonth() : n.getFullYear() < C.year ? -1 : 12, t = totals(), stage = kuboStage();
  const rung = (p, m) => {
    const c = monthCount(C.year, m), done = c >= C.checkinsPerMonth, st = done ? "done" : m === cur ? "now" : m < cur ? "missed" : "later";
    return `<li class="rung ${st}">${img(p[2], "ri", p[0])}<div><b>${MONTHS[m]}</b><span>${p[0]} <small>(${p[1]})</small></span><div class="bar"><i style="width:${pct(c, C.checkinsPerMonth)}%"></i></div><small>${Math.min(c, C.checkinsPerMonth)}/${C.checkinsPerMonth}${done ? " · Buo na!" : st === "now" ? " · this month" : ""}</small></div></li>`;
  };
  return `
  <section class="banner room-hagdan">
    ${img(isNight() ? "sky-night" : "sky-day", "bannerbg", "")}
    <div class="hag-scene">${img("field-cut", "field", "")}${img("lupa-wide", "lupa", "")}${img("kubo-lot-" + stage, "kubo", `Kubo stage ${stage} of 8`)}</div>
    <div class="bannertxt"><h1>Hagdan</h1><p>Ang progress mo, baitang por baitang. ${monthsDone()} of 12 months built.</p></div>
  </section>
  <div class="grid hagdan-grid">
    ${goalsCard()}
    <div class="stat span3">${img("action-today", "")}<small>Streak</small><b>${streak()} araw</b></div>
    <div class="stat span3">${img("action-done", "")}<small>Check-ins</small><b>${Object.keys({ ...S.checkins, ...S.restDays }).length}</b></div>
    <div class="stat span3">${img("nav-kitchen-pot", "")}<small>Tasks tapos</small><b>${t.tasksDone}</b></div>
    <div class="stat span3">${img("money-piggy-bank", "")}<small>Naipon</small><b>${money(t.saved)}</b></div>
    <section class="card span7">
      <div class="cardhead"><h2>12 baitang ng ${C.year}</h2><small class="muted">${C.checkinsPerMonth} check-ins builds a month</small></div>
      ${cur === -1 ? `<p class="note-inline">${img("kubo-stage-1", "")} Warm-up muna! Your kubo starts on January 1, ${C.year}. Check in now to build the habit.</p>` : ""}
      <ol class="ladder-list">${PARTS.map(rung).join("")}</ol>
    </section>
    <section class="card span5">
      <h2>Mga kuwarto</h2>
      <div class="roommap">${ROOMS_MAP.map(([id, nm, what, st]) => `<a class="roomlink" href="#${id}">${img(`bg-${id}-${isNight() ? "night" : "day"}-sm`, "rthumb", "")}<span><b>${nm}</b><small>${what}</small><em>${esc(st())}</em></span></a>`).join("")}</div>
    </section>
    <section class="card ${REWARDS.length ? "span6" : "span12"}">
      <h2>Mga badge</h2>
      <div class="badges">${BADGES.map(b => { const got = b.test(t); return `<div class="badge ${got ? "got" : ""}">${img(b.art, "", b.name)}<b>${b.name}</b><small>${got ? "Nakuha mo na!" : b.how}</small></div>`; }).join("")}</div>
    </section>
    ${REWARDS.length ? "" : "<!--"}<section class="card span6">
      <h2>Rewards na pwedeng i-unlock</h2>
      <ul class="rewards">${REWARDS.map(r => { const e = earned(r), wear = e && (r.free || premium()); const art = r.kind === "pet" ? r.item + "-happy" : r.item; return `<li class="${e ? "got" : ""}">${img(art, "", r.label)}<div><b>${esc(r.label)}</b><small>${e ? (wear ? "Earned! Wear it in Ako" : "Earned! Premium to wear it") : r.how}</small></div>${e ? (wear ? `<a class="btn xs" href="#ako">Wear</a>` : `<button class="btn xs gold" data-act="go" data-to="premium">Unlock</button>`) : lockIcon}</li>`; }).join("")}</ul>
    </section>${REWARDS.length ? "" : "-->"}
  </div>`;
};
