/* ============================================================
   SALA · calendar (month, week, day), events and notes,
   plus Google / Apple calendar links and .ics files.
   ============================================================ */
/* Philippine holidays for 2027. Fixed dates by law, plus Holy Week from Easter (28 Mar 2027).
   Movable Islamic holidays are announced by Malacañang each year, so check the official proclamation. */
const HOLIDAYS = {
  "2027-01-01": "New Year's Day", "2027-02-06": "Chinese New Year", "2027-02-25": "EDSA Anniversary", "2027-03-25": "Maundy Thursday", "2027-03-26": "Good Friday", "2027-03-27": "Black Saturday",
  "2027-04-09": "Araw ng Kagitingan", "2027-05-01": "Labor Day", "2027-06-12": "Independence Day", "2027-08-21": "Ninoy Aquino Day", "2027-08-30": "National Heroes Day",
  "2027-11-01": "All Saints' Day", "2027-11-02": "All Souls' Day", "2027-11-30": "Bonifacio Day", "2027-12-08": "Immaculate Conception", "2027-12-24": "Christmas Eve", "2027-12-25": "Christmas Day", "2027-12-30": "Rizal Day", "2027-12-31": "Last day of the year",
  "2026-12-24": "Christmas Eve", "2026-12-25": "Christmas Day", "2026-12-30": "Rizal Day", "2026-12-31": "Last day of the year"
};
const EV_COLORS = [["#D6453D", "Pula"], ["#F2A33A", "Mangga"], ["#4C9A5C", "Dahon"], ["#3F6FC4", "Asul"], ["#B9853F", "Nipa"]];
const NOTE_COLORS = ["#FFE9A8", "#FFD3C9", "#D8F0D2", "#D4E4FA", "#F7F1E5"];
let salaMonth = null, salaView = "month", salaDay = null;

const eventsOn = d => S.events.filter(e => e.date === d).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
const isPayday = d => { const x = toDate(d), last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); return (S.profile.paydays || []).some(p => Math.min(p, last) === x.getDate()); };
const billsOn = d => { const x = toDate(d), last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); return S.bills.filter(b => Math.min(b.dueDay, last) === x.getDate()); };
/* Free plan: notes made this month (a note keeps the month it was first made, even after edits) */
const noteMonth = no => (no.made || no.date || "").slice(0, 7);
const notesThisMonth = () => S.notes.filter(no => noteMonth(no) === today().slice(0, 7)).length;
const notesFull = () => !premium() && notesThisMonth() >= C.free.notesPerMonth;
const evFull = d => { const x = toDate(d); return !premium() && eventsInMonth(x.getFullYear(), x.getMonth()) >= C.free.eventsPerMonth; };
function eventsInMonth(y, m) { const pre = `${y}-${pad(m + 1)}`; return S.events.filter(e => e.date.startsWith(pre)).length; }

/* Google Calendar "add" link and .ics files: no sign-in, no Google review needed */
const gstamp = (d, t) => d.replace(/-/g, "") + (t ? "T" + t.replace(":", "") + "00" : "");
function gcalLink(e) {
  let dates;
  if (e.time) { const end = e.end || addMinutes(e.time, 60); dates = `${gstamp(e.date, e.time)}/${gstamp(e.date, end)}`; }
  else dates = `${gstamp(e.date)}/${gstamp(addDays(e.date, 1))}`;
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates, details: (e.note || "") + "\n\nAdded from Kubo 2027", location: e.place || "" });
  return "https://calendar.google.com/calendar/render?" + q.toString();
}
function addMinutes(t, n) { const [h, m] = t.split(":").map(Number); const x = h * 60 + m + n; return `${pad(Math.min(23, Math.floor(x / 60)))}:${pad(x % 60)}`; }
const icsEsc = s => String(s || "").replace(/[\\;,]/g, c => "\\" + c).replace(/\n/g, "\\n");
function icsEvent(e) {
  const lines = ["BEGIN:VEVENT", `UID:${e.id}@kubo2027`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`];
  if (e.time) { lines.push(`DTSTART:${gstamp(e.date, e.time)}`, `DTEND:${gstamp(e.date, e.end || addMinutes(e.time, 60))}`); }
  else lines.push(`DTSTART;VALUE=DATE:${gstamp(e.date)}`, `DTEND;VALUE=DATE:${gstamp(addDays(e.date, 1))}`);
  lines.push(`SUMMARY:${icsEsc(e.title)}`);
  if (e.place) lines.push(`LOCATION:${icsEsc(e.place)}`);
  if (e.note) lines.push(`DESCRIPTION:${icsEsc(e.note)}`);
  if (e.remind && e.time) lines.push("BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(e.title)}`, "END:VALARM");
  lines.push("END:VEVENT"); return lines.join("\r\n");
}
const icsWrap = body => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Kubo 2027//EN\r\nCALSCALE:GREGORIAN\r\n${body}\r\nEND:VCALENDAR\r\n`;
/* Google exports timed events in UTC (ending in Z): turn those into this device's local time */
function icsTime(v) {
  const date = `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}`;
  if (v.length < 13) return { date, time: "" };
  if (/Z$/.test(v)) { const d = new Date(Date.UTC(+v.slice(0, 4), +v.slice(4, 6) - 1, +v.slice(6, 8), +v.slice(9, 11), +v.slice(11, 13))); return { date: iso(d), time: `${pad(d.getHours())}:${pad(d.getMinutes())}` }; }
  return { date, time: `${v.slice(9, 11)}:${v.slice(11, 13)}` };
}
function parseICS(text) {
  const out = [], unf = text.replace(/\r?\n[ \t]/g, "");
  for (const block of unf.split("BEGIN:VEVENT").slice(1)) {
    const get = k => { const m = block.match(new RegExp("^" + k + "[^:\\n]*:(.*)$", "m")); return m ? m[1].trim().replace(/\\n/g, "\n").replace(/\\([,;\\])/g, "$1") : ""; };
    const st = get("DTSTART"); if (!st) continue;
    const s = icsTime(st), en = get("DTEND"), date = s.date, time = s.time, end = en.length >= 13 ? icsTime(en).time : "";
    out.push({ id: uid(), title: get("SUMMARY") || "Event", date, time, end, place: get("LOCATION"), note: get("DESCRIPTION"), color: "#3F6FC4" });
  }
  return out;
}

function monthGrid(y, m) {
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay(), t = today();
  let cells = "";
  for (let i = 0; i < lead; i++) cells += `<div class="dcell blank"></div>`;
  for (let d = 1; d <= days; d++) {
    const ds = `${y}-${pad(m + 1)}-${pad(d)}`, evs = eventsOn(ds), tk = S.tasks.filter(x => x.date === ds), hol = HOLIDAYS[ds], bills = billsOn(ds), pd = isPayday(ds);
    cells += `<button class="dcell ${ds === t ? "today" : ""} ${ds === salaDay ? "sel" : ""} ${hol ? "hol" : ""} ${checkedIn(ds) ? "ci" : ""}" data-act="sala-day" data-d="${ds}" aria-label="${niceDate(ds)}: ${evs.length} events${hol ? ", " + hol : ""}">
      <span class="dn">${d}</span>
      ${hol ? `<span class="holname">${esc(hol)}</span>` : ""}
      <span class="evs">${evs.slice(0, 3).map(e => `<i style="--c:${col(e.color)}">${u(e.title)}</i>`).join("")}${evs.length > 3 ? `<i class="more">+${evs.length - 3}</i>` : ""}</span>
      <span class="marks">${tk.length ? `<em class="tk">${tk.filter(x => x.done).length}/${tk.length}</em>` : ""}${bills.length ? img("bill", "mk", "bill due") : ""}${pd ? img("money-peso-coin", "mk", "sweldo") : ""}</span>
    </button>`;
  }
  return `<div class="mgrid">${DAY3.map(x => `<div class="dow">${x}</div>`).join("")}${cells}</div>`;
}
function weekGrid(anchor) {
  const a = toDate(anchor), start = addDays(anchor, -a.getDay());
  let cols = "";
  for (let i = 0; i < 7; i++) {
    const ds = addDays(start, i), evs = eventsOn(ds), tk = S.tasks.filter(x => x.date === ds);
    cols += `<div class="wcol ${ds === today() ? "today" : ""}"><button class="whead" data-act="sala-day" data-d="${ds}"><b>${DAY3[i]}</b><span>${toDate(ds).getDate()}</span></button>
      ${HOLIDAYS[ds] ? `<div class="wev hol">${esc(HOLIDAYS[ds])}</div>` : ""}
      ${evs.map(e => `<button class="wev" style="--c:${col(e.color)}" data-act="ev-edit" data-id="${e.id}"><small>${e.time ? fmtTime(e.time) : "Buong araw"}</small>${u(e.title)}</button>`).join("")}
      ${tk.map(t => `<div class="wtask ${t.done ? "done" : ""}">${t.done ? "✓" : "○"} ${u(t.title)}</div>`).join("")}
      ${isPayday(ds) ? `<div class="wev pay">Sweldo day</div>` : ""}${billsOn(ds).map(b => `<div class="wev bill">${u(b.name)} due</div>`).join("")}
    </div>`;
  }
  return `<div class="wgrid">${cols}</div>`;
}
/* Day view: the hours of one day, with all-day items, tasks, bills and sweldo on top */
function dayGrid(ds) {
  const evs = eventsOn(ds), allDay = evs.filter(e => !e.time), timed = evs.filter(e => e.time), tk = S.tasks.filter(x => x.date === ds);
  const first = Math.min(7, ...timed.map(e => +e.time.slice(0, 2))), last = Math.max(21, ...timed.map(e => +(e.end || e.time).slice(0, 2)));
  let hours = "";
  for (let h = first; h <= last; h++) {
    const here = timed.filter(e => +e.time.slice(0, 2) === h);
    hours += `<div class="dhour"><span class="hl">${fmtTime(pad(h) + ":00")}</span><div class="hs">${here.map(e => `<button class="wev" style="--c:${col(e.color)}" data-act="ev-edit" data-id="${e.id}"><small>${fmtTime(e.time)}${e.end ? "–" + fmtTime(e.end) : ""}</small>${u(e.title)}${e.place ? ` · ${u(e.place)}` : ""}</button>`).join("")}</div></div>`;
  }
  return `<div class="dgrid">
    <div class="dtop">${HOLIDAYS[ds] ? `<div class="wev hol">${esc(HOLIDAYS[ds])}</div>` : ""}${isPayday(ds) ? `<div class="wev pay">Sweldo day</div>` : ""}${billsOn(ds).map(b => `<div class="wev bill">${u(b.name)} due</div>`).join("")}
      ${allDay.map(e => `<button class="wev" style="--c:${col(e.color)}" data-act="ev-edit" data-id="${e.id}"><small>Buong araw</small>${u(e.title)}</button>`).join("")}
      ${tk.map(t => `<div class="wtask ${t.done ? "done" : ""}">${t.done ? "✓" : "○"} ${u(t.title)}</div>`).join("")}</div>
    ${hours}</div>`;
}
function dayPanel(ds) {
  const evs = eventsOn(ds);
  return `<div class="daypanel">
    <div class="cardhead"><h3>${niceDate(ds)}</h3><button class="btn sm" data-act="ev-new" data-d="${ds}">${img("action-add", "bi")} Event${lockIf(evFull(ds))}</button></div>
    ${HOLIDAYS[ds] ? `<p class="holtag">${img("deco-banderitas", "")} ${esc(HOLIDAYS[ds])}</p>` : ""}
    ${isPayday(ds) ? `<p class="paytag">${img("notif-sweldo-day", "")} Sweldo day!</p>` : ""}
    ${billsOn(ds).map(b => `<p class="paytag">${img("bill", "")} ${u(b.name)} due · ${money(b.amount)}</p>`).join("")}
    <ul class="evlist">${evs.map(e => `<li style="--c:${col(e.color)}"><div><b>${esc(e.title)}</b><small>${e.time ? fmtTime(e.time) + (e.end ? "–" + fmtTime(e.end) : "") : "Buong araw"}${e.place ? " · " + u(e.place) : ""}</small>${e.note ? `<p>${u(e.note)}</p>` : ""}</div>
      <div class="evbtns"><a class="btn xs ghost" href="${gcalLink(e)}" target="_blank" rel="noopener">+ Google</a><button class="btn xs ghost" data-act="ev-ics" data-id="${e.id}">+ Apple</button><button class="btn xs ghost" data-act="ev-edit" data-id="${e.id}">Edit</button></div></li>`).join("") || `<li class="empty">Walang lakad. Free day!</li>`}</ul>
  </div>`;
}

VIEWS.sala = () => {
  const n = now(), base = salaMonth || { y: n.getFullYear(), m: n.getMonth() };
  salaDay = salaDay || today();
  const notes = [...S.notes].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.at - a.at);
  const atLimit = notesFull();
  return `
  <section class="banner room-sala">
    ${img(roomBg("sala"), "bannerbg", "")}
    <div class="bannertxt"><h1>Sala</h1><p>Calendar, lakad at notes ng buong bahay.</p></div>
    ${isNight() ? "" : `<div class="roomstage"><div class="rschar">${charImg({ fig: "pose-resting-with-tea" }, "bchar")}</div></div>`}
  </section>
  <div class="grid sala-grid">
    <section class="card span8">
      <div class="cardhead">
        <div class="seg" role="tablist">${[["month", "Month"], ["week", "Week"], ["day", "Day"]].map(([v, n]) => `<button role="tab" class="${salaView === v ? "on" : ""}" data-act="sala-view" data-v="${v}" aria-selected="${salaView === v}">${n}</button>`).join("")}</div>
        <h2 class="mtitle">${salaView === "month" ? `${MONTHS[base.m]} ${base.y}` : salaView === "week" ? `Week of ${shortDate(addDays(salaDay, -toDate(salaDay).getDay()))}` : niceDate(salaDay)}</h2>
        <div class="daynav"><button class="btn xs ghost" data-act="sala-nav" data-n="-1" aria-label="Previous">‹</button><button class="btn xs ghost" data-act="sala-nav" data-n="0">Today</button><button class="btn xs ghost" data-act="sala-nav" data-n="1" aria-label="Next">›</button></div>
      </div>
      ${salaView === "month" ? monthGrid(base.y, base.m) : salaView === "week" ? weekGrid(salaDay) : dayGrid(salaDay)}
      <p class="legend"><span><i class="lg ci"></i>check-in</span><span><i class="lg hol"></i>holiday</span><span>${img("bill", "mk")} bill due</span><span>${img("money-peso-coin", "mk")} sweldo</span><span><em class="tk">2/3</em> tasks</span></p>
    </section>
    <section class="card span4">${dayPanel(salaDay)}</section>
    <section class="card span12 notes-card">
      <div class="cardhead"><h2>Notes sa ref</h2><div class="row gap">
        <button class="btn sm" data-act="note-new">${img("action-add", "bi")} New note${lockIf(atLimit)}</button></div></div>
      ${atLimit ? `<p class="muted small">${lockIcon} Free plan: ${C.free.notesPerMonth} new notes a month. Premium is unlimited.</p>` : ""}
      <div class="notes">${notes.map(no => `<article class="note" style="--n:${col(no.color, NOTE_COLORS[0])}"><button class="pin ${no.pin ? "on" : ""}" data-act="note-pin" data-id="${no.id}" aria-label="Pin note">📌</button><h3>${esc(no.title || "Note")}</h3><p>${esc(no.body).replace(/\n/g, "<br>")}</p><footer><small>${shortDate(no.date || today())}</small><button class="link" data-act="note-edit" data-id="${no.id}">Edit</button></footer></article>`).join("") || `<div class="empty">${img("refrigerator-door-sticky-notes", "")}<span>Wala pang note. Lists, ideas, reminders para sa sarili.</span></div>`}</div>
    </section>
    <section class="card span12">
      <div class="cardhead"><h2>Google & Apple Calendar</h2></div>
      <p>Each event has <b>+ Google</b> (opens Google Calendar with the event filled in) and <b>+ Apple</b> (downloads a calendar file your iPhone or Mac opens). You can also move everything at once:</p>
      <div class="row gap wrap"><button class="btn ghost" data-act="ics-all">Export all events (.ics)</button><label class="btn ghost filebtn">Import from Google (.ics)<input type="file" accept=".ics,text/calendar" data-change="ics-import" hidden></label></div>
      <p class="muted small">To get your Google events into Kubo: Google Calendar on a computer → Settings → Import & export → Export, unzip, then import the .ics here.</p>
    </section>
  </div>`;
};
on("sala-day", el => { salaDay = el.dataset.d; refresh(); if (innerWidth < 760) setTimeout(() => $(".daypanel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); });
on("sala-view", el => { salaView = el.dataset.v; refresh(); });
on("sala-nav", el => {
  const n = +el.dataset.n, t = now();
  if (salaView === "week" || salaView === "day") { salaDay = n === 0 ? today() : addDays(salaDay, n * (salaView === "week" ? 7 : 1)); const d = toDate(salaDay); salaMonth = { y: d.getFullYear(), m: d.getMonth() }; }
  else if (n === 0) { salaMonth = null; salaDay = today(); }
  else { const b = salaMonth || { y: t.getFullYear(), m: t.getMonth() }; const d = new Date(b.y, b.m + n, 1); salaMonth = { y: d.getFullYear(), m: d.getMonth() }; }
  refresh();
});
function eventForm(e) {
  return `<h2>${e.id ? "Edit event" : "Bagong lakad"}</h2>
  <form data-form="ev-save" class="stack">
    <input type="hidden" name="id" value="${e.id || ""}">
    <label>What<input name="title" required maxlength="80" value="${esc(e.title || "")}" placeholder="e.g. Kaarawan ni Nanay"></label>
    <div class="row2"><label>Date<input type="date" name="date" required value="${e.date}"></label><label>Start<input type="time" name="time" value="${e.time || ""}"></label><label>End<input type="time" name="end" value="${e.end || ""}"></label></div>
    <label>Where<input name="place" maxlength="80" value="${esc(e.place || "")}"></label>
    <label>Notes<textarea name="note" rows="2" maxlength="400">${esc(e.note || "")}</textarea></label>
    <fieldset class="colors"><legend>Color</legend>${EV_COLORS.map(([c, n], i) => `<label class="cdot" style="--c:${c}"><input type="radio" name="color" value="${c}" ${(e.color || EV_COLORS[3][0]) === c ? "checked" : ""}><span>${n}</span></label>`).join("")}</fieldset>
    <label class="check"><input type="checkbox" name="remind" ${e.remind ? "checked" : ""}> Remind me 30 minutes before (while Kubo is open)</label>
    <div class="row gap end">${e.id ? `<button type="button" class="btn red ghost" data-act="ev-del" data-id="${e.id}">Delete</button>` : ""}<button class="btn">Save</button></div>
  </form>`;
}
on("ev-new", el => {
  const d = el.dataset.d || today(), dd = toDate(d);
  if (!premium() && eventsInMonth(dd.getFullYear(), dd.getMonth()) >= C.free.eventsPerMonth) return upsell(`More than ${C.free.eventsPerMonth} events a month`);
  modal(eventForm({ date: d }));
});
on("ev-edit", el => { const e = S.events.find(x => x.id === el.dataset.id); if (e) modal(eventForm(e)); });
onForm("ev-save", d => {
  const old = d.id && S.events.find(x => x.id === d.id), dd0 = toDate(d.date);
  if (!premium() && (!old || old.date.slice(0, 7) !== d.date.slice(0, 7)) && eventsInMonth(dd0.getFullYear(), dd0.getMonth()) >= C.free.eventsPerMonth) return upsell(`More than ${C.free.eventsPerMonth} events a month`);
  const data = { title: d.title.trim(), date: d.date, time: d.time, end: d.end, place: d.place.trim(), note: d.note.trim(), color: d.color || "#3F6FC4", remind: !!d.remind };
  if (d.id) Object.assign(S.events.find(x => x.id === d.id), data); else S.events.push({ id: uid(), ...data });
  salaDay = d.date; const dd = toDate(d.date); salaMonth = { y: dd.getFullYear(), m: dd.getMonth() };
  save(); closeModal(); sfx("ok"); refresh(); toast("Naka-save sa Sala.", "nav-calendar");
});
on("ev-del", el => ask("Delete this event?", "Delete", () => { S.events = S.events.filter(x => x.id !== el.dataset.id); save(); refresh(); }, true));
on("ev-ics", el => { const e = S.events.find(x => x.id === el.dataset.id); download(`${e.title.replace(/[^\w]+/g, "-")}.ics`, icsWrap(icsEvent(e)), "text/calendar"); });
on("ics-all", () => { if (!S.events.length) return toast("Wala pang events to export."); download(`kubo-2027-events.ics`, icsWrap(S.events.map(icsEvent).join("\r\n")), "text/calendar"); toast(`${S.events.length} events exported. Open the file to add them to your calendar.`); });
on("ics-import", el => {
  const f = el.files[0]; if (!f) return;
  f.text().then(t => { const evs = parseICS(t); const have = new Set(S.events.map(e => e.date + e.time + e.title)); const add = evs.filter(e => !have.has(e.date + e.time + e.title)); S.events.push(...add); save(); refresh(); toast(`${add.length} event${add.length === 1 ? "" : "s"} imported${evs.length - add.length ? `, ${evs.length - add.length} already here` : ""}.`); });
});
function noteForm(no) {
  return `<h2>${no.id ? "Edit note" : "Bagong note"}</h2><form data-form="note-save" class="stack"><input type="hidden" name="id" value="${no.id || ""}">
  <label>Title<input name="title" maxlength="60" value="${esc(no.title || "")}"></label>
  <label>Note<textarea name="body" rows="6" maxlength="2000" required>${esc(no.body || "")}</textarea></label>
  <fieldset class="colors"><legend>Paper</legend>${NOTE_COLORS.map(c => `<label class="cdot" style="--c:${c}"><input type="radio" name="color" value="${c}" ${(no.color || NOTE_COLORS[0]) === c ? "checked" : ""}><span></span></label>`).join("")}</fieldset>
  <div class="row gap end">${no.id ? `<button type="button" class="btn red ghost" data-act="note-del" data-id="${no.id}">Delete</button>` : ""}<button class="btn">Save</button></div></form>`;
}
on("note-new", () => { if (notesFull()) return upsell(`More than ${C.free.notesPerMonth} notes a month`); modal(noteForm({})); });
on("note-edit", el => modal(noteForm(S.notes.find(x => x.id === el.dataset.id))));
onForm("note-save", d => { const data = { title: d.title.trim(), body: d.body, color: d.color, at: Date.now(), date: today() }; if (d.id) Object.assign(S.notes.find(x => x.id === d.id), data); else { if (notesFull()) return upsell(`More than ${C.free.notesPerMonth} notes a month`); S.notes.push({ id: uid(), made: today(), ...data }); } save(); closeModal(); refresh(); });
on("note-del", el => ask("Delete this note?", "Delete", () => { S.notes = S.notes.filter(x => x.id !== el.dataset.id); save(); refresh(); }, true));
on("note-pin", el => { const n = S.notes.find(x => x.id === el.dataset.id); n.pin = !n.pin; save(); refresh(); });
