/* ============================================================
   KASAMA · your planning buddy
   A short, friendly set of questions at the start (and anytime
   after) that turns your 2027 goals into real things in Kubo:
   a savings jar, habits, a first task, a padala reminder.
   It runs fully offline. It is guided questions, not an online AI.
   Free: 1 goal. Premium: up to 3 goals.
   ============================================================ */
const GOALS = [
  { id: "ipon", art: "money-piggy-bank", tl: "Mag-ipon", en: "Save money" },
  { id: "health", art: "glass-of-water", tl: "Maging healthy", en: "Get healthier" },
  { id: "career", art: "list", tl: "Trabaho o negosyo", en: "Career or business" },
  { id: "family", art: "money-padala-letter", tl: "Pamilya at padala", en: "Family and padala" },
  { id: "rest", art: "duyan-hammock", tl: "Pahinga at self-care", en: "Rest and self-care" },
  { id: "learn", art: "gasera-lantern-lit", tl: "Matuto ng bago", en: "Learn something new" },
  { id: "utang", art: "money-paid-stamp", tl: "Bayaran ang utang", en: "Pay off debt" }
];
const goalMax = () => premium() ? 3 : 1;
const L = (tl, en) => (S && S.settings.lang === "en") ? en : tl;
let KS = null; // { picks: [], a: {}, q: 0, inOb: bool }

function ksQuestions() {
  const q = [{ id: "pick" }];
  for (const g of KS.picks) {
    if (g === "ipon") q.push({ id: "ipon-what" }, { id: "ipon-amt" });
    if (g === "health") q.push({ id: "health" });
    if (g === "career") q.push({ id: "career" });
    if (g === "family") q.push({ id: "family" });
    if (g === "rest") q.push({ id: "rest" });
    if (g === "learn") q.push({ id: "learn" });
    if (g === "utang") q.push({ id: "utang" });
  }
  q.push({ id: "plan" });
  return q;
}
const months2027 = () => { const n = now(), start = n.getFullYear() === C.year ? n.getMonth() + 1 : 1; return [...Array(12)].map((_, m) => m).filter(m => m + 1 >= start); };
function monthsUntil(m) { const n = now(), from = n.getFullYear() < C.year ? 0 : n.getFullYear() === C.year ? n.getMonth() : 12; return Math.max(1, m - from + 1); }
const chip = (name, val, label, checked, type = "radio") => `<label class="chip ks-chip"><input type="${type}" name="${name}" value="${esc(val)}" ${checked ? "checked" : ""}> ${esc(label)}</label>`;

function ksSays(text) { return `<div class="ks-talk">${charImg({ fig: "pose-waving" }, "ks-char", "Kasama")}<div class="ks-bubble">${text}</div></div>`; }

function kasamaHTML() {
  const qs = ksQuestions(), q = qs[KS.q], a = KS.a, name = esc(S.profile.name || L("kaibigan", "friend"));
  const dots = `<div class="ks-dots">${qs.map((_, i) => `<i class="${i <= KS.q ? "on" : ""}"></i>`).join("")}</div>`;
  const back = KS.q > 0 ? `<button type="button" class="btn ghost" data-act="ks-back">${L("Bumalik", "Back")}</button>` : (KS.inOb ? "" : `<button type="button" class="btn ghost" data-act="close">${L("Mamaya na", "Later")}</button>`);
  const next = (label = L("Sunod", "Next")) => `<div class="row gap center ks-nav">${back}<button class="btn big">${label}</button></div>`;
  let body = "";
  if (q.id === "pick") body = ksSays(L(`Hi ${name}! Ako si Kasama. Ano'ng pinaka-gusto mong mangyari ngayong ${C.year}? ${premium() ? "Pumili ng hanggang 3." : "Pumili ng isa muna."}`, `Hi ${name}! I'm Kasama. What do you want most in ${C.year}? ${premium() ? "Pick up to 3." : "Pick one to start."}`)) + `
    <div class="ks-goals">${GOALS.map(g => `<label class="ks-goal"><input type="${premium() ? "checkbox" : "radio"}" name="goal" value="${g.id}" ${KS.picks.includes(g.id) ? "checked" : ""}>${img(g.art, "", "")}<b>${L(g.tl, g.en)}</b></label>`).join("")}</div>
    ${premium() ? "" : `<p class="muted small">${lockIcon} ${L("Premium: hanggang 3 goals, at pwede mong baguhin anytime.", "Premium: up to 3 goals, and you can change them anytime.")}</p>`}
    ${next()}`;
  if (q.id === "ipon-what") body = ksSays(L("Para saan ang ipon mo?", "What are you saving for?")) + `
    <div class="ks-chips">${[["Emergency fund", "Emergency fund"], ["Uwi sa Pinas", "Trip home"], ["Pang-Pasko", "Christmas"], ["Negosyo", "Business"], ["Tuition", "Tuition"], ["Bagong gadget", "New gadget"]].map(([t, e]) => chip("what", L(t, e), L(t, e), a.what === L(t, e))).join("")}</div>
    <label class="ks-field">${L("O isulat mo:", "Or type your own:")}<input name="whatOwn" maxlength="30" value=""></label>${next()}`;
  if (q.id === "ipon-amt") {
    const ms = months2027();
    body = ksSays(L(`Magkano ang target mo para sa “${esc(a.what || "ipon")}”, at kailan?`, `How much do you want for “${esc(a.what || "savings")}”, and by when?`)) + `
    <div class="ks-row"><label class="ks-field">${L("Target", "Target")} (${esc(S.profile.currency)})<input name="amt" type="number" min="1" step="1" required value="${a.amt || ""}" inputmode="numeric"></label>
    <label class="ks-field">${L("Hanggang", "By")}<select name="by">${ms.map(m => `<option value="${m}" ${(a.by ?? 11) == m ? "selected" : ""}>${L(MONTHS[m], MONTHS_EN[m])} ${C.year}</option>`).join("")}</select></label></div>${next()}`;
  }
  if (q.id === "health") body = ksSays(L("Ano'ng gusto mong simulan? Kahit isa o dalawa lang, okay na.", "What would you like to start? One or two is enough.")) + `
    <div class="ks-chips">${HEALTH.map(([t, e]) => chip("h", t, L(t, e), (a.h || []).includes(t), "checkbox")).join("")}</div>${next()}`;
  if (q.id === "career") body = ksSays(L("Ano'ng gusto mong maabot sa trabaho o negosyo? At ano ang unang maliit na hakbang?", "What do you want to reach at work or in business? And what's one small first step?")) + `
    <label class="ks-field">${L("Ang goal ko", "My goal")}<input name="goal" required maxlength="50" value="${esc(a.goal || "")}" placeholder="${L("hal. Ma-promote, magbukas ng online shop", "e.g. Get promoted, open an online shop")}"></label>
    <label class="ks-field">${L("Unang hakbang (gagawin ko today)", "First step (I'll do it today)")}<input name="step" required maxlength="60" value="${esc(a.step || "")}" placeholder="${L("hal. Ayusin ang resume", "e.g. Update my resume")}"></label>${next()}`;
  if (q.id === "family") body = ksSays(L("Paano mo gustong alagaan ang pamilya ngayong taon?", "How do you want to look after family this year?")) + `
    <div class="ks-chips">${[["call", "Tumawag linggo-linggo", "Call every week"], ["padala", "Magpadala tuwing sweldo", "Send padala every payday"]].map(([v, t, e]) => chip("fam", v, L(t, e), (a.fam || []).includes(v), "checkbox")).join("")}</div>
    <label class="ks-field">${L("Para kanino?", "For whom?")}<input name="who" maxlength="30" value="${esc(a.who || "")}" placeholder="${L("hal. Nanay", "e.g. Mom")}"></label>${next()}`;
  if (q.id === "rest") body = ksSays(L("Mahalaga ang pahinga. Anong araw ang rest day mo bawat linggo?", "Rest matters. Which day is your weekly rest day?")) + `
    <div class="ks-chips">${DAYS.map((d, i) => chip("day", i, L(d, DAYS_EN[i]), (a.day ?? 0) == i)).join("")}</div>${next()}`;
  if (q.id === "learn") body = ksSays(L("Ano'ng gusto mong matutunan, at ilang minuto kada araw?", "What do you want to learn, and how many minutes a day?")) + `
    <label class="ks-field">${L("Gusto kong matuto ng", "I want to learn")}<input name="what" required maxlength="40" value="${esc(a.learn || "")}" placeholder="${L("hal. Korean, Excel, gitara", "e.g. Korean, Excel, guitar")}"></label>
    <div class="ks-chips">${[10, 15, 30].map(m => chip("min", m, `${m} min`, (a.min ?? 15) == m)).join("")}</div>${next()}`;
  if (q.id === "utang") body = ksSays(L("Kaya natin 'to. Magkano ang utang, at magkano ang kaya mong ihulog kada sweldo?", "We can do this. How much is the debt, and how much can you pay each payday?")) + `
    <div class="ks-row"><label class="ks-field">${L("Kabuuang utang", "Total debt")}<input name="total" type="number" min="1" required value="${a.total || ""}" inputmode="numeric"></label>
    <label class="ks-field">${L("Hulog kada sweldo", "Payment per payday")}<input name="per" type="number" min="1" required value="${a.per || ""}" inputmode="numeric"></label></div>
    <label class="ks-field">${L("Kanino o saan", "To whom or where")}<input name="lender" maxlength="40" value="${esc(a.lender || "")}" placeholder="${L("hal. SSS loan, credit card", "e.g. SSS loan, credit card")}"></label>${next()}`;
  if (q.id === "plan") { const p = ksPlan(); body = ksSays(L(`Ayan, ${name}! Ito ang plano natin. Ilalagay ko na sa Kubo mo:`, `There you go, ${name}! Here's our plan. I'll put it in your Kubo:`)) + `
    <ul class="ks-plan">${p.map(x => `<li>${img(x.art, "", "")}<span>${x.text}</span></li>`).join("")}</ul>
    <p class="muted small">${L("Lahat ng ito ay pwede mong baguhin o burahin anytime.", "You can change or delete any of these anytime.")}</p>
    <div class="row gap center ks-nav">${back}<button type="button" class="btn big" data-act="ks-apply">${L("Sige, gawin natin!", "Let's do it!")}</button></div>`; }
  return `<div class="ks">${dots}<form data-form="ks-answer" class="ks-form">${body}</form>${KS.inOb && KS.q === 0 ? `<button class="link ks-skip" data-act="ks-skip">${L("Laktawan muna", "Skip for now")}</button>` : ""}</div>`;
}
const HEALTH = [["Lakad 20 minuto", "Walk 20 minutes"], ["Tulog bago mag-11", "Sleep before 11"], ["Mag-stretch 5 minuto", "Stretch 5 minutes"], ["Kumain ng gulay", "Eat vegetables"], ["Exercise", "Exercise"], ["8 baso ng tubig", "8 glasses of water"]];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* Turn the answers into a list of real things to add */
function ksPlan() {
  const a = KS.a, out = [], pdN = Math.max(1, (S.profile.paydays || []).length);
  for (const g of KS.picks) {
    if (g === "ipon" && a.amt) {
      const n = monthsUntil(+a.by), perM = Math.ceil(a.amt / n);
      out.push({ art: "alkansya-1-empty", text: L(`Alkansya na “${esc(a.what)}” na may target na <b>${money(+a.amt)}</b> bago mag-${MONTHS[+a.by]}`, `A savings jar “${esc(a.what)}” with a goal of <b>${money(+a.amt)}</b> by ${MONTHS_EN[+a.by]}`) });
      out.push({ art: "notif-sweldo-day", text: L(`Para umabot: <b>${money(perM)}</b> kada buwan${pdN > 1 ? `, o <b>${money(Math.ceil(perM / pdN))}</b> kada sweldo` : ""}. Ipapaalala ko tuwing sweldo.`, `To get there: <b>${money(perM)}</b> a month${pdN > 1 ? `, or <b>${money(Math.ceil(perM / pdN))}</b> each payday` : ""}. I'll remind you on paydays.`) });
    }
    if (g === "health") for (const h of (a.h || [])) out.push({ art: h.startsWith("8 baso") ? "glass-of-water" : "nav-sleep-pillow", text: h.startsWith("8 baso") ? L("Water goal: 8 baso kada araw", "Water goal: 8 glasses a day") : L(`Habit sa Kwarto: <b>${esc(h)}</b>`, `Kwarto habit: <b>${esc((HEALTH.find(x => x[0] === h) || [h, h])[1])}</b>`) });
    if (g === "career" && a.goal) { out.push({ art: "nav-kitchen-pot", text: L(`Task today: <b>${esc(a.step)}</b>`, `Task for today: <b>${esc(a.step)}</b>`) }); out.push({ art: "nav-calendar", text: L(`Note sa Sala: ang goal mo, “${esc(a.goal)}”`, `A note in the Sala with your goal, “${esc(a.goal)}”`) }); }
    if (g === "family") { if ((a.fam || []).includes("call")) out.push({ art: "nav-sleep-pillow", text: L(`Habit: <b>Kumustahin si ${esc(a.who || "Nanay")}</b>`, `Habit: <b>Check in with ${esc(a.who || "family")}</b>`) }); if ((a.fam || []).includes("padala")) out.push({ art: "money-padala-letter", text: L(`Paalala tuwing sweldo: magpadala kay ${esc(a.who || "pamilya")}`, `Payday reminder: send padala to ${esc(a.who || "family")}`) }); }
    if (g === "rest") out.push({ art: "duyan-hammock", text: L(`Rest day tuwing <b>${DAYS[+(a.day ?? 0)]}</b>. Ipapaalala ko na magpahinga.`, `Rest day every <b>${DAYS_EN[+(a.day ?? 0)]}</b>. I'll remind you to slow down.`) });
    if (g === "learn" && a.learn) out.push({ art: "gasera-lantern-lit", text: L(`Habit: <b>Aral: ${esc(a.learn)} (${a.min} min)</b>`, `Habit: <b>Study ${esc(a.learn)} (${a.min} min)</b>`) });
    if (g === "utang" && a.total) { const n = Math.ceil(a.total / a.per); out.push({ art: "money-paid-stamp", text: L(`Utang tracker: <b>${money(+a.total)}</b>${a.lender ? " sa " + esc(a.lender) : ""}. Sa ${money(+a.per)} kada sweldo, bayad na pagkatapos ng mga <b>${n} sweldo</b>.`, `Debt tracker: <b>${money(+a.total)}</b>${a.lender ? " to " + esc(a.lender) : ""}. At ${money(+a.per)} per payday, it's paid off in about <b>${n} paydays</b>.`) + (premium() ? "" : ` ${lockIcon}`) }); }
  }
  return out;
}

function ksApply() {
  const a = KS.a, made = [];
  const habit = name => { if (S.habits.some(h => h.name === name)) return; if (!premium() && S.habits.length >= C.free.habits) return; S.habits.push({ id: uid(), name, color: HABIT_COLORS[S.habits.length % HABIT_COLORS.length], goal: true }); made.push(name); };
  const goals = [];
  for (const g of KS.picks) {
    const goal = { id: g, at: today() };
    if (g === "ipon" && a.amt) {
      let jar = S.jars.find(j => j.name === a.what);
      if (!jar && (premium() || S.jars.length < C.free.jars)) { jar = { id: uid(), name: a.what, goal: +a.amt, saved: 0, color: "green" }; S.jars.push(jar); }
      else if (!jar && S.jars.length) { jar = S.jars[0]; }
      Object.assign(goal, { jar: jar && jar.id, amt: +a.amt, by: +a.by, what: a.what, perM: Math.ceil(a.amt / monthsUntil(+a.by)) });
    }
    if (g === "health") for (const h of (a.h || [])) { if (h.startsWith("8 baso")) S.settings.waterGoal = 8; else habit(L(h, (HEALTH.find(x => x[0] === h) || [h, h])[1])); }
    if (g === "career" && a.goal) {
      S.tasks.push({ id: uid(), title: a.step, date: today(), cat: "trabaho", time: "", done: false, at: Date.now(), star: true });
      if (premium() || notesThisMonth() < C.free.notesPerMonth) S.notes.push({ id: uid(), made: today(), title: L("Goal ko ngayong ", "My goal for ") + C.year, body: `${a.goal}\n\n1. ${a.step}\n2. \n3. `, color: "#F2B33D", at: Date.now(), date: today() });
      Object.assign(goal, { text: a.goal });
    }
    if (g === "family") { if ((a.fam || []).includes("call")) habit(L(`Kumustahin si ${a.who || "Nanay"}`, `Check in with ${a.who || "family"}`)); Object.assign(goal, { who: a.who || "", padala: (a.fam || []).includes("padala") }); }
    if (g === "rest") goal.day = +(a.day ?? 0);
    if (g === "learn" && a.learn) { habit(L(`Aral: ${a.learn} (${a.min} min)`, `Study ${a.learn} (${a.min} min)`)); goal.text = a.learn; }
    if (g === "utang" && a.total) { S.debts.push({ id: uid(), name: a.lender || L("Utang", "Debt"), lender: a.lender || "", total: +a.total, payments: [] }); Object.assign(goal, { per: +a.per }); }
    goals.push(goal);
  }
  S.goals = goals; save();
}

function kasamaOpen(inOb = false) {
  KS = { picks: (S.goals || []).map(g => g.id).slice(0, goalMax()), a: {}, q: 0, inOb };
  if (inOb) render(); else modal(kasamaHTML(), true);
  sfx("open");
}
function ksRedraw() { if (KS.inOb) render(); else { const sh = $("#modal .sheet"); if (sh) sh.innerHTML = `<button class="x" data-act="close" aria-label="Close">×</button>` + kasamaHTML(); } }
onForm("ks-answer", (d, f) => {
  const q = ksQuestions()[KS.q], a = KS.a, all = n => [...f.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value);
  if (q.id === "pick") { const p = all("goal"); if (!p.length) return toast(L("Pumili muna ng isa.", "Pick one first.")); if (p.length > goalMax()) return premium() ? toast(L("Hanggang 3 lang muna.", "Up to 3 for now.")) : upsell(L("Higit sa isang goal", "More than one goal")); KS.picks = p; }
  if (q.id === "ipon-what") { a.what = (d.whatOwn || "").trim() || d.what || L("Ipon", "Savings"); }
  if (q.id === "ipon-amt") { a.amt = Math.max(1, parseFloat(d.amt) || 0); a.by = +d.by; }
  if (q.id === "health") { a.h = all("h"); if (!a.h.length) return toast(L("Pumili kahit isa.", "Pick at least one.")); }
  if (q.id === "career") { a.goal = d.goal.trim(); a.step = d.step.trim(); }
  if (q.id === "family") { a.fam = all("fam"); a.who = (d.who || "").trim(); if (!a.fam.length) return toast(L("Pumili kahit isa.", "Pick at least one.")); }
  if (q.id === "rest") a.day = +d.day;
  if (q.id === "learn") { a.learn = d.what.trim(); a.min = +(d.min || 15); }
  if (q.id === "utang") { a.total = parseFloat(d.total) || 0; a.per = parseFloat(d.per) || 0; a.lender = (d.lender || "").trim(); }
  KS.q = Math.min(KS.q + 1, ksQuestions().length - 1); sfx("tap"); ksRedraw();
});
on("ks-back", () => { KS.q = Math.max(0, KS.q - 1); ksRedraw(); });
on("ks-apply", () => {
  ksApply(); const inOb = KS.inOb; KS = null; sfx("cheer");
  if (inOb) ACT["ob-done"](); else { closeModal(); refresh(); toast(L("Nakalagay na ang plano mo sa Kubo!", "Your plan is in your Kubo!"), "action-done"); burst(innerWidth / 2, innerHeight / 3, 50); }
});
on("ks-skip", () => { KS = null; ACT["ob-done"](); });
on("kasama", () => kasamaOpen(false));

/* ---------- Kasama helps every day: one goal-aware line ---------- */
function goalLine() {
  const gs = S.goals || [], d = today(), dow = toDate(d).getDay(), name = S.profile.name || L("kaibigan", "friend");
  if (!gs.length) return null;
  const pay = typeof isPayday === "function" && isPayday(d);
  for (const g of gs) {
    if (g.id === "ipon" && pay) { const per = Math.ceil(g.perM / Math.max(1, (S.profile.paydays || []).length)); return [L(`Sweldo day! Hulugan natin ng ${money(per)} ang “${g.what}” bago gumastos.`, `Payday! Let's put ${money(per)} into “${g.what}” before spending.`), "baul"]; }
    if (g.id === "family" && g.padala && pay) return [L(`Sweldo day. Padala para kay ${g.who || "pamilya"}? Ilista natin sa Baul.`, `Payday. Padala for ${g.who || "family"}? Let's log it in the Baul.`), "baul"];
    if (g.id === "rest" && g.day === dow && !S.restDays[d]) return [L(`${DAYS[dow]} ngayon, rest day mo! Gawin nating pahinga ang araw na 'to?`, `It's ${DAYS_EN[dow]}, your rest day! Shall we make today a rest day?`), "kusina"];
  }
  const g = gs[(toDate(d).getDate()) % gs.length];
  if (g.id === "ipon") { const j = S.jars.find(x => x.id === g.jar); if (j) return [L(`“${j.name}”: ${pct(j.saved, j.goal)}% na. ${money(g.perM)} kada buwan para umabot ng ${MONTHS[g.by]}.`, `“${j.name}”: ${pct(j.saved, j.goal)}% there. ${money(g.perM)} a month gets you there by ${MONTHS_EN[g.by]}.`), "baul"]; }
  if (g.id === "health" || g.id === "learn") { const h = S.habits.find(x => x.goal && !habitDone(x, d)); if (h) return [L(`Nagawa mo na ba ang “${h.name}” today, ${name}?`, `Have you done “${h.name}” today, ${name}?`), "kwarto"]; }
  if (g.id === "career" && g.text) return [L(`Isang maliit na hakbang today para sa “${g.text}”. Ano kaya?`, `One small step today toward “${g.text}”. What could it be?`), "kusina"];
  if (g.id === "utang" && g.per) return [L(`Unti-unti lang. ${money(g.per)} kada sweldo, at mababayaran din natin 'yan.`, `Little by little. ${money(g.per)} every payday and it will be paid off.`), "baul"];
  return null;
}

/* Goals card for the Hagdan */
function goalsCard() {
  const gs = S.goals || [];
  const row = g => {
    const G = GOALS.find(x => x.id === g.id) || GOALS[0]; let sub = "", p = null;
    if (g.id === "ipon") { const j = S.jars.find(x => x.id === g.jar); p = j ? pct(j.saved, j.goal) : 0; sub = j ? `${money(j.saved)} / ${money(j.goal)} · ${L("hanggang", "by")} ${L(MONTHS[g.by], MONTHS_EN[g.by])}` : ""; }
    if (g.id === "health" || g.id === "learn" || g.id === "family") { const hs = S.habits.filter(h => h.goal); const wk = weekDates().filter(d => d <= today()); const done = sum(hs.map(h => wk.filter(d => habitDone(h, d)).length)), tot = hs.length * wk.length; p = pct(done, tot); sub = L(`${done} of ${tot} habit check ngayong linggo`, `${done} of ${tot} habit checks this week`); }
    if (g.id === "career") sub = esc(g.text || "");
    if (g.id === "rest") sub = L(`Rest day tuwing ${DAYS[g.day]}`, `Rest day every ${DAYS_EN[g.day]}`);
    if (g.id === "utang") { const dsum = sum(S.debts.map(x => x.total)), paid = sum(S.debts.map(debtPaid)); p = pct(paid, dsum); sub = `${money(paid)} / ${money(dsum)}`; }
    return `<li>${img(G.art, "", "")}<div><b>${L(G.tl, G.en)}</b><small>${sub}</small>${p !== null ? `<div class="bar"><i style="width:${p}%"></i></div>` : ""}</div></li>`;
  };
  return `<section class="card span12 goalscard"><div class="cardhead"><h2>${L("Mga goal ko", "My goals")}</h2><button class="btn sm" data-act="kasama">${charImg({ fig: "pose-waving" }, "ks-mini", "")} ${gs.length ? L("Baguhin kasama si Kasama", "Re-plan with Kasama") : L("Mag-plano kasama si Kasama", "Plan with Kasama")}</button></div>
    ${gs.length ? `<ul class="goallist">${gs.map(row).join("")}</ul>` : `<p class="muted">${L("Wala ka pang goal. Si Kasama ang tutulong: ilang tanong lang, tapos may plano ka na.", "No goals yet. Kasama will help: a few questions and you'll have a plan.")}</p>`}</section>`;
}
