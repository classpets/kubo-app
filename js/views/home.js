/* ============================================================
   BAHAY · the dashboard: today at a glance
   ============================================================ */
function skyArt() { const h = now().getHours(); return isNight() ? "sky-night" : h >= 16 && h < 18 ? "sky-sunset" : "sky-day"; }
function companionLine() {
  const d = today(), ts = S.tasks.filter(t => t.date === d), late = billsOverdue(), name = S.profile.name || "kaibigan";
  if (late.length) return [`Uy ${name}, ${late.length === 1 ? `overdue na ang ${late[0].name}` : `${late.length} bills ang overdue`}! Bayaran na natin?`, "baul"];
  if (S.restDays[d]) return ["Rest day ngayon. Hinga muna, okay lang magpahinga.", "kwarto"];
  if (!checkedIn(d)) return [`${greet()}, ${name}! Check in na para may bagong piraso ang kubo natin.`, null];
  const gl = goalLine(); if (gl && (isPayday(d) || !ts.length || now().getHours() % 2 === 0)) return gl;
  if (isPayday(d)) return ["Sweldo day! Hulugan na natin ang alkansya bago ang lahat.", "baul"];
  if (ts.length && ts.every(t => t.done)) return [`Luto na ang ${ulamOf(d)[1]}! Lahat ng task, tapos. Proud ako sa'yo.`, "kusina"];
  if (ts.length) return [`${ts.filter(t => !t.done).length} task pa sa kaldero. Kaya natin 'to!`, "kusina"];
  return ["Ano'ng plano natin today? Maglagay tayo ng task sa Kusina.", "kusina"];
}
function heroScene() {
  const stage = kuboStage(), d = today(), ts = S.tasks.filter(t => t.date === d), allDone = ts.length && ts.every(t => t.done);
  const [line, room] = companionLine();
  const n = now(), m = n.getFullYear() === C.year ? n.getMonth() : null;
  return `<div class="hero">
    <div class="stage">
      ${img(skyArt(), "sky", "")}
      ${isNight() ? `<div class="flies">${img("deco-firefly", "ff a")}${img("deco-firefly", "ff b")}${img("deco-firefly", "ff c")}</div>` : `${img("deco-cloud-s", "cloud c1", "")}${img("deco-cloud-m", "cloud c2", "")}`}
      ${img("field-cut", "field", "")}
      <div class="ground"></div>
      ${img("kubo-lot-" + stage, "kubo", `Your kubo, stage ${stage} of 8`)}
      <div class="companion">${charImg({}, "comp")}</div>
      ${petImg("pet")}
    </div>
    <div class="bubble">${esc(line)}${room ? ` <button class="link" data-act="go" data-to="${room}">Tara</button>` : ""}</div>
    <div class="herochip">${m !== null ? `${img(PARTS[m][2], "")}<span><b>${MONTHS[m]}: ${PARTS[m][0]}</b><small>${Math.min(monthCount(C.year, m), C.checkinsPerMonth)}/${C.checkinsPerMonth} check-ins</small></span>` : `${img("month-01-jan-lupa", "")}<span><b>Warm-up</b><small>Your kubo starts Jan 1, ${C.year}</small></span>`}</div>
  </div>`;
}
function checkinBox() {
  const d = today();
  if (checkedIn(d)) return `<div class="checked">${img("action-done", "")}<div><b>Checked in today</b><small>${streak()}-day streak · ${Object.keys(S.checkins).length} check-ins total</small></div></div>`;
  return `<div class="checkin"><b>Kumusta ka today? Tap to check in:</b><div class="moods sm">${MOODS.map(([f, n]) => `<button class="mood" data-act="checkin" data-f="${f}">${charImg({ face: f, head: true }, "moodface", n)}<small>${n}</small></button>`).join("")}</div></div>`;
}
VIEWS.home = () => {
  const d = today(), ts = tasksOn(d), done = ts.filter(t => t.done).length, mm = monthMoney(ym(now()));
  const habitsDone = S.habits.filter(h => habitDone(h, d)).length, w = S.water[d] || 0;
  const upcoming = S.events.filter(e => e.date >= d).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))).slice(0, 5);
  const vb = visibleBills(), np = nextPayday();
  return `
  <div class="grid home-grid">
    <section class="card span8 herocard">${heroScene()}</section>
    <section class="card span4 today-card">
      <h2>Ngayong araw</h2>
      ${checkinBox()}
      <button class="btn xs ghost restbtn" data-act="rest-today">${img("duyan-hammock", "bi")} ${S.restDays[d] ? "Rest day ngayon · tap to end" : "Pahinga muna? Mark rest day"}</button>
      <ul class="glance">
        <li data-act="go" data-to="kusina" role="button" tabindex="0">${img("nav-kitchen-pot", "")}<span>Tasks</span><b>${done}/${ts.length}</b></li>
        <li data-act="go" data-to="sala" role="button" tabindex="0">${img("nav-calendar", "")}<span>Events today</span><b>${eventsOn(d).length}</b></li>
        <li data-act="go" data-to="kwarto" role="button" tabindex="0">${img("nav-sleep-pillow", "")}<span>Habits</span><b>${habitsDone}/${S.habits.length}</b></li>
        <li data-act="go" data-to="kwarto" role="button" tabindex="0">${img("glass-of-water", "")}<span>Tubig</span><b>${w}/${S.settings.waterGoal}</b></li>
        <li data-act="go" data-to="baul" role="button" tabindex="0">${img("nav-savings-chest", "")}<span>Natira this month</span><b class="${mm.natira < 0 ? "neg" : ""}">${money(mm.natira)}</b></li>
      </ul>
    </section>
    <section class="card span4">
      <div class="cardhead"><h2>Kusina</h2><button class="link" data-act="go" data-to="kusina">Open</button></div>
      <div class="row gap mini-pot">${potScene(d, "mini")}</div>
      ${taskForm(d, true)}
      <ul class="tasks compact">${ts.slice(0, 6).map(t => taskRow(t)).join("") || `<li class="empty">Wala pang task today.</li>`}</ul>
    </section>
    <section class="card span4">
      <div class="cardhead"><h2>Sala</h2><button class="btn xs" data-act="ev-new" data-d="${d}">${img("action-add", "bi")} Event${lockIf(evFull(d))}</button></div>
      <ul class="evlist compact">${upcoming.map(e => `<li style="--c:${col(e.color)}"><div><b>${esc(e.title)}</b><small>${e.date === d ? "Today" : shortDate(e.date)}${e.time ? " · " + fmtTime(e.time) : ""}${e.place ? " · " + esc(e.place) : ""}</small></div></li>`).join("") || `<li class="empty">Walang paparating na lakad.</li>`}</ul>
      ${HOLIDAYS[d] ? `<p class="holtag">${img("deco-banderitas", "")} ${esc(HOLIDAYS[d])}</p>` : ""}
    </section>
    <section class="card span4">
      <div class="cardhead"><h2>Kwarto</h2><button class="link" data-act="go" data-to="kwarto">Open</button></div>
      <ul class="checks">${S.habits.map(h => `<li style="--c:${col(h.color)}"><button class="tick sm" role="checkbox" aria-checked="${habitDone(h, d)}" data-act="habit-tick" data-id="${h.id}" data-d="${d}">${habitDone(h, d) ? img("action-done", "") : ""}</button>${u(h.name)}<small>${habitStreak(h)}🔥</small></li>`).join("") || `<li class="empty">Add a habit in the Kwarto.</li>`}</ul>
      <div class="waterline"><span>Tubig</span><div class="drops">${[...Array(S.settings.waterGoal)].map((_, i) => `<button class="drop ${i < w ? "on" : ""}" data-act="water" data-n="${i + 1}" aria-label="${i + 1} glasses"></button>`).join("")}</div></div>
    </section>
    <section class="card span6">
      <div class="cardhead"><h2>Baul ngayong ${MONTHS[now().getMonth()]}</h2><button class="link" data-act="go" data-to="baul">Open</button></div>
      <div class="money3"><div class="in"><small>Kita</small><b>${money(mm.kita)}</b>${fx(mm.kita)}</div><div class="out"><small>Gastos</small><b>${money(mm.gastos)}</b>${fx(mm.gastos)}</div><div><small>Natira</small><b class="${mm.natira < 0 ? "neg" : ""}">${money(mm.natira)}</b>${fx(mm.natira)}</div></div>
      ${np ? `<p class="muted small">${img("money-peso-coin", "inl")} Next sweldo: <b>${np === d ? "Today!" : niceDate(np)}</b></p>` : ""}
      <div class="jars mini">${S.jars.slice(0, 3).map(j => `<div class="jar">${img(ALK[jarStage(j) - 1], "", "")}<b>${esc(j.name)}</b><div class="bar"><i style="width:${pct(j.saved, j.goal)}%"></i></div><small>${pct(j.saved, j.goal)}%</small></div>`).join("")}</div>
    </section>
    <section class="card span6">
      <div class="cardhead"><h2>Bayarin</h2><button class="link" data-act="btab" data-t="bayarin">All bills</button></div>
      ${vb.map(billCard).join("") || `<p class="muted">Add your kuryente, tubig, upa at wifi in the Baul.</p>`}
    </section>
    <section class="card span12">
      <div class="cardhead"><h2>Silip sa ${C.year}</h2><small class="muted">Ganito mabubuo ang kubo mo, buwan-buwan</small></div>
      ${yearPreview()}
    </section>
  </div>`;
};
/* Year preview: what the kubo looks like at the end of each month. View-only. */
function monthState(m) {
  const n = now(), y = n.getFullYear(), cur = y === C.year ? n.getMonth() : y < C.year ? -1 : 12;
  return monthCount(C.year, m) >= C.checkinsPerMonth ? "done" : m === cur ? "now" : m < cur ? "past" : "soon";
}
function yearPreview() {
  const lbl = { done: "Buo na", now: "Ngayon", past: "Lumipas", soon: "Silip lang" };
  return `<div class="yearprev">${PARTS.map((p, m) => { const st = monthState(m); return `<button class="ymonth ${st}" data-act="ymonth" data-m="${m}">
    <span class="ykubo">${img("kubo-lot-" + (1 + Math.floor((m + 1) * 7 / 12)), "", "")}</span>
    <b>${MONTHS[m].slice(0, 3)}</b><small>${img(p[2], "ypart", "")}${esc(p[0])}</small><i>${st === "soon" ? "🔒 " : ""}${lbl[st]}</i></button>`; }).join("")}</div>`;
}
on("ymonth", el => {
  const m = +el.dataset.m, p = PARTS[m], st = monthState(m), stage = 1 + Math.floor((m + 1) * 7 / 12);
  modal(`<h2>${MONTHS[m]}: ${esc(p[0])}</h2>
    <div class="ybig">${img("kubo-lot-" + stage, "", `Kubo by the end of ${MONTHS[m]}`)}</div>
    <p>${img(p[2], "inl")} Ngayong ${MONTHS[m]}, idadagdag ang <b>${esc(p[0])}</b> (${esc(p[1].toLowerCase())}). Mag-check in ng ${C.checkinsPerMonth} araw para mabuo ito.</p>
    <p class="muted small">${st === "soon" ? `Silip lang muna. Mabubuksan ito sa ${MONTHS[m]} 1, ${C.year}.` : st === "done" ? "Buo na ang piraso na ito. Ang galing mo!" : st === "now" ? `${Math.min(monthCount(C.year, m), C.checkinsPerMonth)}/${C.checkinsPerMonth} check-ins na ngayong buwan.` : "Lumipas na ang buwan na ito."}</p>`);
});
on("rest-today", () => {
  const d = today();
  if (S.restDays[d]) delete S.restDays[d]; else { S.restDays[d] = true; toast("Rest day. Pahinga ka muna, deserve mo yan.", "duyan-hammock"); }
  save(); checkBadges(); refresh();
});
on("checkin", el => {
  const d = today(); S.checkins[d] = el.dataset.f; S.moods[d] = el.dataset.f; save(); sfx("cheer"); burstAt(el);
  const n = now(), m = n.getMonth();
  if (n.getFullYear() === C.year && monthCount(C.year, m) === C.checkinsPerMonth) toast(`Buo na ang ${PARTS[m][0]} ngayong ${MONTHS[m]}! Nadagdag sa kubo mo.`, PARTS[m][2]);
  else toast(`Checked in! ${streak()}-day streak.`, "action-done");
  checkBadges(); refresh();
});
