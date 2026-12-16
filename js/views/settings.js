/* ============================================================
   SETTINGS · planner, look, sound, notifications, backup,
   moving to another device, export, Premium
   ============================================================ */
const THEMES = [["kubo", "Kubo", "#1F4D3A", "Leaf green and bamboo"], ["parol", "Parol", "#D6453D", "Tomato red and parol gold"], ["dagat", "Dagat", "#1E5A73", "Sea blue and cream"], ["mangga", "Mangga", "#F2A33A", "Mango orange and leaf"]];
const backupAge = () => S.settings.lastBackup ? Math.floor((Date.now() - new Date(S.settings.lastBackup)) / 864e5) : null;
const needsBackup = () => (S.tasks.length + S.money.length + S.events.length) > 5 && (backupAge() === null || backupAge() >= 7);
function backupBlob() { return JSON.stringify({ app: "kubo-2027", v: 2, exported: new Date().toISOString(), data: S }); }
const backupName = () => `kubo-2027-backup-${today()}.kubo`;

VIEWS.settings = () => {
  const s = S.settings, age = backupAge();
  const toggle = (k, label, sub, locked) => `<label class="switch ${locked ? "locked" : ""}"><input type="checkbox" data-change="set-toggle" data-k="${k}" ${k.split(".").reduce((o, x) => o[x], s) ? "checked" : ""} ${locked ? "disabled" : ""}><span class="sw"></span><span><b>${label}</b><small>${sub}</small></span>${locked ? lockIcon : ""}</label>`;
  let perm = "unsupported"; try { if ("Notification" in window) perm = Notification.permission; } catch (e) {}
  return `<div class="grid settings-grid">
    <section class="card span6"><h2>Planner</h2>
      <form class="stack" data-form="set-profile">
        <label>Your name<input name="name" maxlength="24" value="${esc(S.profile.name)}"></label>
        <label>Planner name<input name="planner" maxlength="32" value="${esc(S.profile.planner)}"></label>
        <label>Water goal (glasses a day)<input name="waterGoal" type="number" min="4" max="16" value="${s.waterGoal}"></label>
        <label class="check"><input type="checkbox" name="ofw" ${S.profile.ofw ? "checked" : ""}> OFW ako (show Padala and Balikbayan box in the Baul)</label>
        <button class="btn">Save</button>
      </form></section>
    <section class="card span6"><div class="cardhead"><h2>Itsura</h2>${premium() ? "" : `<span class="tag">${lockIcon} Premium</span>`}</div>
      <p class="label">Theme</p>
      <div class="themes">${THEMES.map(([id, n, c, d]) => `<button class="theme ${(premium() ? s.theme : "kubo") === id ? "on" : ""}" style="--c:${c}" data-act="set-theme" data-id="${id}"><i></i><b>${n}</b><small>${d}</small>${id !== "kubo" && !premium() ? lockIcon : ""}</button>`).join("")}</div>
      <p class="label">Day and night</p>
      <div class="seg">${[["day", "Araw"], ["night", "Gabi"], ["auto", "Auto (6 PM–6 AM)"]].map(([id, n]) => `<button class="${(premium() ? s.mode : "day") === id ? "on" : ""}" data-act="set-mode" data-id="${id}">${n}${id !== "day" && !premium() ? " " + lockIcon : ""}</button>`).join("")}</div>
    </section>
    <section class="card span6"><h2>Tunog</h2>
      ${toggle("sound", "Sound effects", "Little sounds when you tick, save or get paid")}
      <label class="slider"><span>Sound effects volume</span><input type="range" min="0" max="100" step="5" value="${s.sfxVol ?? 80}" data-change="set-vol" data-k="sfxVol" aria-label="Sound effects volume"></label>
      ${toggle("music", "Background music", "Original songs made for Kubo. Plays while Kubo is open.")}
      ${toggle("verse", "Bible verse when I open Kubo", "A verse of the day, then a jeepney ride home to your dashboard")}
      <label class="slider"><span>Music volume</span><input type="range" min="0" max="100" step="5" value="${s.musicVol ?? 60}" data-change="set-vol" data-k="musicVol" aria-label="Music volume"></label>
      <div class="songs">${SONGS.map(g => `<button class="song ${currentSong().id === g.id ? "on" : ""} ${songOk(g) ? "" : "locked"}" data-act="set-song" data-id="${g.id}"><b>${g.name}</b><small>${g.mood}</small>${songOk(g) ? "" : lockIcon}</button>`).join("")}</div>
    </section>
    <section class="card span6"><h2>Wika at pera</h2>
      <p class="label">Language</p>
      <div class="seg">${LANGS.map(([id, n]) => `<button class="${s.lang === id ? "on" : ""}" data-act="set-lang" data-id="${id}">${n}</button>`).join("")}</div>
      <p class="muted small">Room names like Kusina and Baul stay the same in every language. Your own tasks and notes are never changed.</p>
      <p class="label">Currency</p>
      <select data-change="set-cur" aria-label="Currency">${CURRENCIES.map(([c, n, sy]) => `<option value="${c}" ${c === S.profile.currency ? "selected" : ""}>${sy} ${n}</option>`).join("")}</select>
      <div class="fxbox ${premium() ? "" : "locked"}">
        <label class="switch ${premium() ? "" : "locked"}"><input type="checkbox" data-change="set-fx-on" ${premium() && s.fx.on ? "checked" : ""} ${premium() ? "" : "disabled"}><span class="sw"></span><span><b>Show a second currency</b><small>For OFWs: see every amount in pesos too, using your own rate</small></span>${premium() ? "" : lockIcon}</label>
        ${premium() && s.fx.on ? `<form class="fxrow" data-form="set-fx"><label>Second currency<select name="cur">${CURRENCIES.filter(c => c[0] !== S.profile.currency).map(([c, n, sy]) => `<option value="${c}" ${c === s.fx.cur ? "selected" : ""}>${sy} ${c}</option>`).join("")}</select></label><label>1 ${esc(S.profile.currency)} =<input name="rate" type="number" step="any" min="0" value="${s.fx.rate || ""}" required></label><button class="btn sm">Save rate</button></form><p class="muted small">Kubo works offline, so it can't look up live rates. Update the rate when it changes, for example from your remittance app.</p>` : ""}
      </div>
    </section>
    <section class="card span6"><h2>Paalala (notifications)</h2>
      ${toggle("notify.bills", "Bill reminders", "3 days before and on the due date")}
      ${toggle("notify.events", "Event reminders", "30 minutes before events marked “remind me”", !premium())}
      ${toggle("notify.water", "Water reminders", "Every 2 hours, 8 AM to 8 PM", !premium())}
      <p class="muted small">Reminders appear while Kubo is open. ${perm === "granted" ? "Phone or computer pop-ups are on." : perm === "denied" ? "Pop-ups are blocked in your browser settings." : perm === "unsupported" ? "This browser can't show pop-ups, so reminders show inside Kubo." : ""} For reminders when Kubo is closed, add events to Google or Apple Calendar from the Sala.</p>
      ${perm === "default" ? `<button class="btn ghost sm" data-act="notif-ask">Allow pop-up reminders</button>` : ""}
    </section>
    <section class="card span12 backup"><div class="cardhead"><h2>Backup at lipat-bahay</h2>${img("notif-backup", "hicon")}</div>
      <p>Your planner is saved <b>only on this device</b>, inside this browser. Nobody else can see it, not even us. That also means: <b>if this phone is lost or the browser data is cleared, your planner is gone</b> unless you have a backup.</p>
      <p class="${age === null || age >= 7 ? "warn" : "okay"}">${age === null ? "You haven't made a backup yet." : age === 0 ? "Last backup: today ✓" : `Last backup: ${age} day${age > 1 ? "s" : ""} ago${age >= 7 ? ". Time for a new one!" : " ✓"}`}</p>
      <div class="row gap wrap">
        <button class="btn" data-act="backup">${img("notif-backup", "bi")} Download backup</button>
        ${navigator.canShare ? `<button class="btn ghost" data-act="backup-share">Send to my other device</button>` : ""}
        <label class="btn ghost filebtn">Restore from backup<input type="file" accept=".kubo,.json,application/json" data-change="restore" hidden></label>
      </div>
      <details><summary>How to move Kubo to a new phone or laptop</summary><ol>
        <li>On your old device, tap <b>Download backup</b> (or <b>Send to my other device</b>). You get one file ending in <code>.kubo</code>.</li>
        <li>Send it to yourself: AirDrop, Messenger, Viber, email, or save it in Google Drive or iCloud Drive.</li>
        <li>On the new device, open Kubo, go to Settings, tap <b>Restore from backup</b>, and pick the file.</li>
        <li>Everything moves: tasks, calendar, habits, money, your character and your Premium.</li></ol>
        <p class="muted small">Kubo doesn't sync automatically between devices. Use one main device and move the file when you switch.</p></details>
    </section>
    <section class="card span6"><h2>Export</h2>
      <div class="stack">
        <button class="btn ghost" data-act="backup">Everything (backup file)</button>
        <button class="btn ghost" data-act="csv">Money as spreadsheet (CSV) ${premium() ? "" : lockIcon}</button>
        <button class="btn ghost" data-act="csv-tasks">Tasks and habits (CSV) ${premium() ? "" : lockIcon}</button>
        <button class="btn ghost" data-act="ics-all">Calendar events (.ics) ${premium() ? "" : lockIcon}</button>
      </div></section>
    <section class="card span6" id="plan"><h2>Plan mo</h2>
      <p>You're on <b>${tierName(S.plan.tier)}</b>${S.plan.key ? ` · key ${esc(S.plan.key.slice(0, 9))}…` : ""}.</p>
      ${premium() ? `<p class="muted">Salamat sa suporta! Everything is unlocked until 31 Dec ${C.year}.</p>` : `<button class="btn gold" data-act="go" data-to="premium">See Premium · ${C.plans.pro.price}</button>`}
      <form class="addrow" data-form="key"><input name="key" placeholder="KUBO-XXXX-XXXX-XXXX" aria-label="License key" autocapitalize="characters" spellcheck="false"><button class="btn">Activate</button></form>
    </section>
    <section class="card span6"><h2>I-install ang Kubo</h2>
      <p class="small"><b>iPhone / iPad:</b> open Kubo in Safari, tap Share, then <b>Add to Home Screen</b>.<br><b>Android:</b> Chrome menu ⋮, then <b>Install app</b>.<br><b>Laptop:</b> click the install icon at the right of the address bar.</p>
      ${deferredInstall ? `<button class="btn" data-act="install">Install Kubo</button>` : ""}
      <p class="muted small">Once installed, Kubo opens like an app and works without internet.</p>
    </section>
    <section class="card span6 danger"><h2>Burahin</h2>
      <p class="small">Erase everything on this device and start over. Download a backup first if you might want it back.</p>
      <button class="btn red ghost" data-act="erase">Erase everything</button>
      <p class="muted small">Kubo ${C.year} · version ${APP_VERSION}</p>
    </section>
  </div>`;
};
const APP_VERSION = "2.3.0";
onForm("set-profile", d => { S.profile.name = d.name.trim(); S.profile.planner = d.planner.trim() || "Ang Kubo Ko"; S.settings.waterGoal = clamp(parseInt(d.waterGoal) || 8, 4, 16); S.profile.ofw = !!d.ofw; save(); refresh(); toast("Saved."); });
on("set-toggle", el => {
  const path = el.dataset.k.split("."), last = path.pop(), o = path.reduce((x, k) => x[k], S.settings);
  o[last] = el.checked; save();
  if (el.dataset.k === "music") el.checked ? musicStart() : musicStop();
  refresh();
});
on("set-vol", el => { S.settings[el.dataset.k] = +el.value; save(); try { audio(); } catch (e) {} if (el.dataset.k === "sfxVol") sfx("ok"); });
on("set-song", el => { const g = SONGS.find(x => x.id === el.dataset.id); if (!songOk(g)) return upsell("More songs"); S.settings.song = g.id; S.settings.music = true; save(); musicRestart(); refresh(); });
on("set-cur", el => { S.profile.currency = el.value; if (S.settings.fx.cur === el.value) S.settings.fx.cur = el.value === "PHP" ? "USD" : "PHP"; save(); refresh(); toast("Currency saved."); });
on("set-fx-on", el => { S.settings.fx.on = el.checked; save(); refresh(); });
onForm("set-fx", d => { S.settings.fx.cur = d.cur; S.settings.fx.rate = parseFloat(d.rate) || 0; save(); refresh(); toast("Rate saved."); });
on("set-theme", el => { if (el.dataset.id !== "kubo" && !gate("Themes")) return; S.settings.theme = el.dataset.id; save(); refresh(); });
on("set-mode", el => { if (el.dataset.id !== "day" && !gate("Night mode")) return; S.settings.mode = el.dataset.id; save(); refresh(); });
on("notif-ask", () => Notification.requestPermission().then(() => refresh()));
on("backup", () => { download(backupName(), backupBlob()); S.settings.lastBackup = new Date().toISOString(); save(); refresh(); toast("Backup downloaded. Keep it somewhere safe, like Google Drive or iCloud.", "notif-backup"); });
on("backup-share", async () => {
  const file = new File([backupBlob()], backupName(), { type: "application/json" });
  try { if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "My Kubo backup" }); S.settings.lastBackup = new Date().toISOString(); save(); refresh(); } else { ACT.backup(); } } catch (e) {}
});
on("restore", el => {
  const f = el.files[0]; if (!f) return;
  f.text().then(t => {
    let j; try { j = JSON.parse(t); } catch (e) { return toast("That file isn't a Kubo backup."); }
    const data = j && j.app === "kubo-2027" ? j.data : (j && j.profile && j.tasks ? j : null);
    if (!data) return toast("That file isn't a Kubo backup.");
    ask(`Replace everything on this device with the backup from ${j.exported ? new Date(j.exported).toLocaleDateString() : "this file"}?`, "Restore", () => {
      const keepPlan = premium() && !(data.plan && RANK[data.plan.tier] >= 1) ? S.plan : null;
      S = deepMerge(fresh(), data); checkPlan(); migrateChar(); if (keepPlan && !premium()) S.plan = keepPlan; verifyPlan(); S.profile.onboarded = true; saveNow(); render(); toast("Restored! Welcome back sa Kubo mo.", "action-move-in");
    });
  });
  el.value = "";
});
on("csv-tasks", () => {
  if (!gate("CSV export")) return;
  const rows = [["Date", "Task", "Category", "Done"], ...S.tasks.map(t => [t.date, t.title, catOf(t.cat)[1], t.done ? "yes" : "no"]), [], ["Date", "Habits done", "Water", "Mood"]];
  const days = new Set([...Object.keys(S.habitLog), ...Object.keys(S.water), ...Object.keys(S.moods)]);
  [...days].sort().forEach(d => rows.push([d, (S.habitLog[d] || []).map(id => (S.habits.find(h => h.id === id) || {}).name).filter(Boolean).join("; "), S.water[d] || 0, (MOODS.find(m => m[0] === S.moods[d]) || ["", ""])[1]]));
  download(`kubo-2027-tasks-habits-${today()}.csv`, "﻿" + toCSV(rows), "text/csv");
});
onForm("key", async (d, f) => {
  const btn = f.querySelector("button"); if (btn) btn.disabled = true;
  const t = await activateKey(d.key); if (btn) btn.disabled = false; if (!t) return;
  sfx("cheer"); burst(innerWidth / 2, innerHeight / 3, 70); render(); toast(`Welcome to ${tierName(t)}! Everything is unlocked.`, "parol-3-glowing");
});
on("erase", () => ask("Erase your whole planner on this device? This can't be undone.", "Erase everything", () => { localStorage.removeItem(STORE_KEY); S = fresh(); saveNow(); OB.step = 0; location.hash = "home"; render(); }, true));
let deferredInstall = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; });
on("install", () => { if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } });

/* ---------- Premium page ---------- */
const FEATURES = [
  ["Dashboard, kubo that grows all year, daily check-in", 1, 1],
  ["Kusina: tasks a day", `${C.free.tasksPerDay}`, "Unlimited"],
  ["Kusina: kaldero, ingredients, ulam of the day, rest day", 1, 1],
  ["Kusina: leftovers from earlier days", 0, 1],
  ["Sala: month calendar, holidays, events", `${C.free.eventsPerMonth}/month`, "Unlimited"],
  ["Sala: month, week and day views", 1, 1],
  ["Sala: fridge notes", `${C.free.notesPerMonth}/month`, "Unlimited"],
  ["Google and Apple calendar add, import, export", 1, 1],
  ["Kwarto: habits", `${C.free.habits}`, "Unlimited"],
  ["Kwarto: water, self-care, mood, 7-day progress", 1, 1],
  ["Kwarto: morning and night routines", 0, 1],
  ["Baul: kita, gastos, sweldo split", 1, 1],
  ["Baul: savings jars (alkansya)", `${C.free.jars}`, "Unlimited"],
  ["Baul: bills with reminders", `${C.free.bills}`, "Unlimited"],
  ["Funny animated bill alerts", 0, 1],
  ["Utang tracker with Bayad na! stamp and debt-free date", 0, 1],
  ["Padala log and balikbayan box goals", 0, 1],
  ["Monthly reports and CSV export", 0, 1],
  ["Character: all skin tones", 1, 1],
  ["Character: all expressions and pets", 1, 1],
  ["Character: hairstyles", "4 per gender", "All"],
  ["Character: work outfits", `${C.free.outfits.length - 1}`, "All"],
  ["Character: accessories", "Earn in Hagdan", "All"],
  ["Animations: steam, flames, coins, confetti, flying letters", 0, 1],
  ["Background music", "1 song", "3 songs"],
  ["Night mode and themes", 0, 1],
  ["Kasama goal planner", "1 goal", "Up to 3 goals"],
  ["Languages (Taglish, English) and 25+ currencies", 1, 1],
  ["Second currency with your own rate (for OFWs)", 0, 1],
  ["Backup, restore and moving to a new device", 1, 1]
];
VIEWS.premium = () => {
  const cell = v => v === 1 ? "✓" : v === 0 ? "—" : esc(v);
  return `<div class="grid premium-grid">
    <section class="card span12 prohero">${img("parol-big-christmas", "proart", "")}<div><h1>Kubo Premium</h1><p class="lead">One payment of <b>${C.plans.pro.price}</b> (${C.plans.pro.abroad} abroad). No subscription. Everything unlocked for all of ${C.year}.</p>
      ${premium() ? `<p class="okay">You're on ${tierName(S.plan.tier)}. Salamat!</p>` : `<div class="row gap wrap"><a class="btn gold big" href="${C.buyUrl}" target="_blank" rel="noopener">Get Premium · ${C.plans.pro.price}</a><a class="btn ghost" href="#settings">I have a key</a></div>`}</div></section>
    <section class="card span8"><h2>Libre vs Premium</h2>
      <table class="compare"><thead><tr><th></th><th>Libre</th><th>Premium</th></tr></thead><tbody>${FEATURES.map(([f, a, b]) => `<tr><td>${esc(f)}</td><td>${cell(a)}</td><td class="p">${cell(b)}</td></tr>`).join("")}</tbody></table></section>
    <section class="card span4"><h2>Paano bumili</h2><ol class="small"><li>Tap <b>Get Premium</b> and pay by GCash, Maya, card or PayPal.</li><li>You'll get a key that looks like <code>KUBO-AB12-CD34-XY9Z</code>.</li><li>In Kubo, go to <b>Settings → Plan mo</b>, paste the key, tap <b>Activate</b>.</li></ol>
      <p class="muted small">Your key is saved inside your backup file, so Premium moves with you to a new device.</p>
      <form class="addrow" data-form="key"><input name="key" placeholder="Paste your key" aria-label="License key"><button class="btn">Activate</button></form></section>
  </div>`;
};

/* ---------- reminders while Kubo is open ---------- */
function notify(title, body, art) {
  const k = "kubo-n-" + title + body;
  try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); } catch (e) { if (notify.seen[k]) return; notify.seen[k] = 1; }
  if ("Notification" in window && Notification.permission === "granted") { try { new Notification(title, { body, icon: `img/${art || "logo-icon"}.webp` }); } catch (e) {} }
  toast(`<b>${esc(title)}</b> ${esc(body)}`, art);
}
function checkReminders() {
  if (!S || !S.profile.onboarded) return;
  const n = now(), d = today();
  if (S.settings.notify.bills) for (const b of visibleBills()) { const st = billStatus(b); if (st === "overdue") notify(`${b.name} overdue`, (BILL_KINDS[b.kind] || BILL_KINDS.iba).line, (BILL_KINDS[b.kind] || BILL_KINDS.iba).late); else if (st === "soon") notify(`${b.name} due soon`, `Due on the ${ordinal(b.dueDay)}: ${money(b.amount)}`, "notif-due-soon"); }
  if (premium() && S.settings.notify.events) for (const e of S.events.filter(e => e.date === d && e.remind && e.time)) { const [h, m] = e.time.split(":").map(Number), mins = h * 60 + m - (n.getHours() * 60 + n.getMinutes()); if (mins >= 0 && mins <= 30) notify(e.title, `Starts at ${fmtTime(e.time)}${e.place ? " · " + e.place : ""}`, "nav-calendar"); }
  if (premium() && S.settings.notify.water && n.getHours() >= 8 && n.getHours() <= 20 && n.getHours() % 2 === 0 && (S.water[d] || 0) < S.settings.waterGoal) notify("Inom ng tubig", `${S.water[d] || 0} of ${S.settings.waterGoal} glasses so far`, "glass-of-water");
  if (isPayday(d)) notify("Sweldo day!", "Hulugan na ang alkansya bago gumastos.", "notif-sweldo-day");
}
notify.seen = {};
function startReminders() { setTimeout(checkReminders, 2500); setInterval(checkReminders, 60000); }
