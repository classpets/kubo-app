/* ============================================================
   Sample data: lets a new visitor (or a screenshot) see Kubo
   lived-in. Clearly marked; one tap clears it.
   ============================================================ */
function loadDemo() {
  const t = today(), keepPlan = S.plan, keepSettings = S.settings;
  S = fresh(); S.plan = keepPlan; S.settings = Object.assign(S.settings, { mode: keepSettings.mode, theme: keepSettings.theme, sound: keepSettings.sound });
  S.demo = true;
  Object.assign(S.profile, { name: "Kaye", planner: "Kubo ni Kaye", currency: "PHP", onboarded: true, paydays: [15, 30] });
  S.profile.ofw = true;
  Object.assign(S.char, { tone: 3, look: "outfit-office-worker", gender: "girl", hair: "hair-bob", face: "face-lashes", pet: "cat" });
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const start = `${C.year}-01-01` <= t ? `${C.year}-01-01` : addDays(t, -20);
  // check-ins: most days since the start
  for (let d = start; d <= t; d = addDays(d, 1)) if (rnd() < .9 && d !== t) S.checkins[d] = MOODS[Math.floor(rnd() * 3)][0];
  // tasks: past days plus today
  const TT = [["Reply to client emails", "trabaho"], ["Grocery sa palengke", "bahay"], ["Video call kay Nanay", "pamilya"], ["Laba at plantsa", "bahay"], ["30-min walk", "sarili"], ["Finish weekly report", "trabaho"], ["Bayaran ang Meralco", "bahay"], ["Mag-review para sa exam", "sarili"], ["Linis ng ref", "bahay"], ["Send padala details", "pamilya"]];
  for (let i = 14; i >= 1; i--) { const d = addDays(t, -i); for (let k = 0; k < 3; k++) { const [title, cat] = TT[Math.floor(rnd() * TT.length)]; const done = rnd() < .85; const ing = done ? INGR[Math.floor(rnd() * 8)][0] : null; S.tasks.push({ id: uid(), title, cat, date: d, done, ing, at: i * 100 + k }); if (ing) S.pantry[ing] = (S.pantry[ing] || 0) + 1; } if (S.tasks.filter(x => x.date === d).every(x => x.done)) S.meals[d] = ulamOf(d)[0]; }
  [["Reply to client emails", "trabaho", true, "09:00"], ["Grocery sa palengke", "bahay", true, ""], ["Video call kay Nanay", "pamilya", false, "20:00"], ["30-min walk", "sarili", false, "17:30"], ["Finish weekly report", "trabaho", false, ""]].forEach(([title, cat, done, time], k) => S.tasks.push({ id: uid(), title, cat, date: t, done, time, ing: done ? INGR[k][0] : null, at: k, star: k === 4 }));
  // events and notes
  const ev = (o, title, time, color, place, note) => S.events.push({ id: uid(), title, date: addDays(t, o), time, end: time ? addMinutes(time, 60) : "", color, place: place || "", note: note || "", remind: !!time });
  ev(0, "Dentist appointment", "14:00", "#3F6FC4", "SM Clinic"); ev(1, "Team meeting", "10:00", "#4C9A5C", "Zoom"); ev(3, "Kaarawan ni Tita Baby", "", "#D6453D", "Bulacan", "Bring pancit");
  ev(5, "Padala day", "", "#F2A33A"); ev(8, "Yoga class", "18:30", "#4C9A5C", "Barangay hall"); ev(-2, "Coffee with Mia", "16:00", "#B9853F", "Kapihan"); ev(12, "Pay tuition ni bunso", "", "#D6453D");
  S.notes.push({ id: uid(), title: "Pasalubong list", body: "Dried mangoes\nOtap\nPolvoron\nChocolates para sa pamangkin", color: "#FFE9A8", pin: true, at: 3, date: t });
  S.notes.push({ id: uid(), title: "Goals ngayong taon", body: "Emergency fund 3 months\nBayaran ang credit card\nUmuwi sa Pasko", color: "#D8F0D2", at: 2, date: addDays(t, -5) });
  S.notes.push({ id: uid(), title: "Recipe ni Lola", body: "Sinigang: sampalok, kamatis, sibuyas, gabi, labanos, sitaw, kangkong.", color: "#FFD3C9", at: 1, date: addDays(t, -9) });
  // habits, water, self-care, moods
  S.habits = [{ id: "h1", name: "Magbasa ng 10 pages", color: "#3F6FC4" }, { id: "h2", name: "Lakad 10 minuto", color: "#4C9A5C" }, { id: "h3", name: "No milk tea", color: "#D6453D" }];
  for (let i = 20; i >= 0; i--) { const d = addDays(t, -i); S.habitLog[d] = S.habits.filter(() => rnd() < (i === 0 ? .5 : .75)).map(h => h.id); S.water[d] = i === 0 ? 5 : 4 + Math.floor(rnd() * 5); S.selfLog[d] = S.selfcare.filter(() => rnd() < .6).map(s => s.id); if (rnd() < .85) S.moods[d] = MOODS[Math.floor(rnd() * 4)][0]; }
  S.moods[t] = "ex-excited"; S.checkins[t] = "ex-excited";
  // money
  S.salary = { amount: 18500, split: { needs: 50, wants: 20, ipon: 20, padala: 10 } };
  const cats = [["Pagkain", 120, 450], ["Pamasahe", 40, 160], ["Load", 99, 299], ["Shopping", 200, 900], ["Kalusugan", 150, 600]];
  for (let i = 75; i >= 0; i--) {
    const d = addDays(t, -i), x = toDate(d);
    if (isPayday(d)) S.money.push({ id: uid(), type: "in", amount: 18500, cat: "Sweldo", note: "Sweldo", date: d, at: i });
    if (x.getDate() === 22) S.money.push({ id: uid(), type: "in", amount: 2500, cat: "Raket / sideline", note: "Online tutoring", date: d, at: i });
    if (rnd() < .8) { const [c, a, b] = cats[Math.floor(rnd() * cats.length)]; S.money.push({ id: uid(), type: "out", amount: Math.round(a + rnd() * (b - a)), cat: c, note: { Pagkain: "Jollibee", Pamasahe: "Jeep at MRT", Load: "GoSURF", Shopping: "Shopee", Kalusugan: "Mercury Drug" }[c], date: d, at: i }); }
    if (x.getDate() === 5) S.money.push({ id: uid(), type: "out", amount: 6500, cat: "Upa", note: "Upa sa apartment", date: d, at: i });
  }
  S.jars = [{ id: "j1", name: "Emergency fund", goal: 30000, saved: 18200, color: "green" }, { id: "j2", name: "Uwi sa Pasko", goal: 15000, saved: 6400, color: "yellow" }, { id: "j3", name: "Bagong laptop", goal: 40000, saved: 3500, color: "blue" }];
  S.bills = [
    { id: "b1", kind: "kuryente", name: "Meralco", amount: 2350, dueDay: Math.max(1, toDate(t).getDate() - 2), paid: {} },
    { id: "b2", kind: "tubig", name: "Maynilad", amount: 480, dueDay: Math.min(28, toDate(t).getDate() + 2), paid: {} },
    { id: "b3", kind: "wifi", name: "PLDT Fibr", amount: 1699, dueDay: 8, paid: { [ym(now())]: addDays(t, -1) } },
    { id: "b4", kind: "upa", name: "Upa", amount: 6500, dueDay: 5, paid: { [ym(now())]: addDays(t, -3) } }];
  S.debts = [{ id: "d1", name: "Credit card", lender: "BPI", total: 24000, payments: [{ amt: 3000, date: addDays(t, -60) }, { amt: 3000, date: addDays(t, -30) }, { amt: 4000, date: addDays(t, -2) }] }, { id: "d2", name: "Utang kay Ate", lender: "Ate Joy", total: 5000, payments: [{ amt: 2500, date: addDays(t, -40) }, { amt: 2500, date: addDays(t, -10) }] }];
  S.padala = [{ id: uid(), to: "Nanay", amount: 5000, via: "GCash", date: addDays(t, -12), note: "Pang-groceries" }, { id: uid(), to: "Bunso", amount: 2000, via: "GCash", date: addDays(t, -4), note: "Baon" }, { id: uid(), to: "Nanay", amount: 5000, via: "Remittance center", date: addDays(t, -42), note: "" }];
  S.boxes = [{ id: "x1", name: "Pasko box", budget: 12000, target: addDays(t, 40), items: [{ id: uid(), t: "Spam at corned beef", cost: 2400, done: true }, { id: uid(), t: "Chocolates", cost: 1800, done: true }, { id: uid(), t: "Sapatos ni Tatay", cost: 3200, done: false }, { id: uid(), t: "Lotion at sabon", cost: 1500, done: true }, { id: uid(), t: "Laruan ng pamangkin", cost: 1200, done: false }] }];
  S.seenBadges = {}; for (const b of BADGES) if (b.test(totals())) S.seenBadges[b.id] = t; for (const r of REWARDS) if (r.test(totals())) S.seenBadges["r-" + r.id] = t;
  saveNow();
}
