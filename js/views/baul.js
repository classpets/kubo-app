/* ============================================================
   BAUL · money: kita at gastos, sweldo, alkansya jars, bills,
   utang, padala, balikbayan box goals, reports
   ============================================================ */
const OUT_CATS = ["Pagkain", "Pamasahe", "Bills", "Upa", "Load", "Padala", "Utang", "Shopping", "Kalusugan", "Iba pa"];
const IN_CATS = ["Sweldo", "Raket / sideline", "Bonus", "Regalo", "Iba pa"];
const JAR_COLORS = ["green", "blue", "yellow", "orange", "red"];
const BILL_KINDS = {
  kuryente: { name: "Kuryente", on: "bumbilya-on", off: "bumbilya-off", late: "notif-kuryente-overdue", paid: "notif-kuryente-paid", pose: "pose-brownout-with-candle", line: "Brownout alert! Nagdilim ang kubo. Bayaran na ang kuryente bago maputulan." },
  tubig: { name: "Tubig", on: "gripo-on-running", off: "gripo-off-dripping", late: "notif-tubig-overdue", paid: "notif-tubig-paid", pose: "pose-panic-with-tabo", line: "Walang tubig! Tabo na lang ang natitira. Bayaran na ang tubig." },
  wifi: { name: "WiFi", on: "wifi-router-on", off: "wifi-router-off", late: "notif-wifi-overdue", paid: "notif-wifi-paid", pose: "pose-panic-with-tabo", line: "Offline ka na! Walang signal, walang scroll. Bayaran na ang WiFi." },
  upa: { name: "Upa", on: "notif-upa-paid", off: "pinto-door-knock", late: "notif-upa-overdue", paid: "notif-upa-paid", pose: "pose-panic-with-tabo", line: "Tok tok tok! Kumakatok na ang landlord. Bayaran na ang upa." },
  iba: { name: "Iba pa", on: "notif-other-bill-paid", off: "notif-other-bill-overdue", late: "notif-other-bill-overdue", paid: "notif-other-bill-paid", pose: "pose-panic-with-tabo", line: "May bill na lampas na sa due date. Asikasuhin na natin." }
};
const BAUL_TABS = [["buod", "Buod"], ["galaw", "Kita at gastos"], ["sweldo", "Sweldo"], ["alkansya", "Alkansya"], ["bayarin", "Bayarin"], ["utang", "Utang", 1], ["padala", "Padala", 1], ["balikbayan", "Balikbayan box", 1], ["ulat", "Ulat", 1]];
let baulTab = "buod", baulMonth = null;

const curYM = () => baulMonth || ym(now());
function monthMoney(key = curYM()) {
  const rows = S.money.filter(m => m.date.startsWith(key));
  const kita = sum(rows.filter(r => r.type === "in").map(r => r.amount)), gastos = sum(rows.filter(r => r.type === "out").map(r => r.amount));
  const byCat = {}; rows.filter(r => r.type === "out").forEach(r => byCat[r.cat] = (byCat[r.cat] || 0) + r.amount);
  return { rows, kita, gastos, natira: kita - gastos, byCat };
}
const visibleBills = () => premium() ? S.bills : S.bills.slice(0, C.free.bills);
function billStatus(b) {
  const d = now(), k = ym(d), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), due = Math.min(b.dueDay, last);
  if (b.paid && b.paid[k]) return "paid";
  if (d.getDate() > due) return "overdue";
  if (due - d.getDate() <= 3) return "soon";
  return "ok";
}
const billsOverdue = () => visibleBills().filter(b => billStatus(b) === "overdue");
const jarStage = j => j.broken ? 6 : j.goal <= 0 ? 1 : (r => r >= 1 ? 5 : r >= .6 ? 4 : r >= .25 ? 3 : r > 0 ? 2 : 1)(j.saved / j.goal);
const ALK = ["alkansya-1-empty", "alkansya-2-few-coins", "alkansya-3-some-coins", "alkansya-4-mostly-full", "alkansya-5-full", "alkansya-6-broken-open"];
function catBars(byCat, total) {
  const rows = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  return rows.length ? `<div class="catbars">${rows.map(([c, v]) => `<div class="cb"><span>${esc(c)}</span><div class="bar"><i style="width:${pct(v, total)}%"></i></div><b>${money(v)}</b></div>`).join("")}</div>` : `<p class="muted">Wala pang gastos ngayong buwan.</p>`;
}
const monthPicker = () => { const [y, m] = curYM().split("-").map(Number); return `<div class="daynav"><button class="btn xs ghost" data-act="bmonth" data-n="-1" aria-label="Previous month">‹</button><b class="mlabel">${MONTHS[m - 1]} ${y}</b><button class="btn xs ghost" data-act="bmonth" data-n="1" aria-label="Next month">›</button></div>`; };

function billCard(b) {
  const k = BILL_KINDS[b.kind] || BILL_KINDS.iba, st = billStatus(b);
  const art = st === "paid" ? k.paid : st === "overdue" ? k.late : st === "soon" ? "notif-due-soon" : k.on;
  return `<div class="bill st-${st}">
    ${img(art, "billart", "")}
    <div class="bt"><b>${esc(b.name)}</b><small>Due every ${ordinal(b.dueDay)}<span class="sep"> · </span><span class="amt">${money(b.amount)}</span></small>
    <span class="bst">${{ paid: "Bayad na ✓", overdue: "Lampas na sa due!", soon: "Malapit na ang due", ok: "Okay pa" }[st]}</span></div>
    ${st === "paid" ? `<button class="btn xs ghost" data-act="bill-unpay" data-id="${b.id}">Undo</button>` : `<button class="btn sm" data-act="bill-pay" data-id="${b.id}">Bayad na</button>`}
    <button class="del" data-act="bill-edit" data-id="${b.id}" aria-label="Edit bill">✎</button>
  </div>`;
}
function funnyScene(b) {
  const k = BILL_KINDS[b.kind] || BILL_KINDS.iba;
  return `<div class="scene kind-${b.kind}">${img(k.off, "sceneprop", "")}${charImg({ fig: k.pose }, "scenepose", "")}<div class="bubble">${esc(k.line)}</div><button class="btn sm" data-act="bill-pay" data-id="${b.id}">Bayaran na</button></div>`;
}
const ordinal = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");

const TABS = {
  buod() {
    const mm = monthMoney(), ipon = sum(S.jars.map(j => j.saved)), utang = sum(S.debts.map(d => Math.max(0, d.total - debtPaid(d))));
    const vb = visibleBills();
    return `<div class="grid">
      <div class="stat span3 in">${img("money-income-up", "")}<small>Kita</small><b>${money(mm.kita)}</b>${fx(mm.kita)}</div>
      <div class="stat span3 out">${img("money-expense-down", "")}<small>Gastos</small><b>${money(mm.gastos)}</b>${fx(mm.gastos)}</div>
      <div class="stat span3 left">${img("money-peso-bill", "")}<small>Natira</small><b class="${mm.natira < 0 ? "neg" : ""}">${money(mm.natira)}</b>${fx(mm.natira)}</div>
      <div class="stat span3 save">${img("money-piggy-bank", "")}<small>Ipon (lahat ng jars)</small><b>${money(ipon)}</b>${fx(ipon)}</div>
      <section class="card span7"><div class="cardhead"><h2>Saan napunta ang pera</h2>${monthPicker()}</div>${catBars(mm.byCat, mm.gastos)}</section>
      <section class="card span5"><div class="cardhead"><h2>Bayarin</h2><button class="link" data-act="btab" data-t="bayarin">Lahat</button></div>${vb.map(billCard).join("") || `<p class="muted">No bills yet.</p>`}</section>
      <section class="card span7"><div class="cardhead"><h2>Alkansya</h2><button class="link" data-act="btab" data-t="alkansya">Lahat</button></div><div class="jars mini">${S.jars.map(j => `<div class="jar">${img(ALK[jarStage(j) - 1], "", "")}<b>${esc(j.name)}</b><small>${money(j.saved)} / ${money(j.goal)}</small><div class="bar"><i style="width:${pct(j.saved, j.goal)}%"></i></div></div>`).join("") || `<p class="muted">Gumawa ng unang alkansya sa Alkansya tab.</p>`}</div></section>
      <section class="card span5"><h2>Utang na natitira</h2>${premium() ? `<p class="big">${money(utang)}</p>${fx(utang)}<p class="muted">${S.debts.filter(d => d.total - debtPaid(d) > 0).length} active debts</p>` : lockCard("Debt tracker", "Track utang, payments and your debt-free date.", true)}</section>
    </div>`;
  },
  galaw() {
    const mm = monthMoney(), rows = [...mm.rows].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
    return `<div class="grid">
      <section class="card span5"><h2>Magdagdag</h2>
        <form class="stack" data-form="money-add">
          <div class="seg full"><label><input type="radio" name="type" value="out" checked><span>Gastos</span></label><label><input type="radio" name="type" value="in"><span>Kita</span></label></div>
          <label>Amount<input name="amount" type="number" inputmode="decimal" min="0" step="0.01" required placeholder="0.00"></label>
          <label>Category<select name="cat">${OUT_CATS.map(c => `<option>${c}</option>`).join("")}<optgroup label="Kita">${IN_CATS.map(c => `<option>${c}</option>`).join("")}</optgroup></select></label>
          <label>Note<input name="note" maxlength="60" placeholder="e.g. 7-Eleven, jeep, Meralco"></label>
          <label>Date<input name="date" type="date" value="${today()}" required></label>
          <button class="btn">Save</button>
        </form></section>
      <section class="card span7"><div class="cardhead"><h2>Galaw ng pera</h2>${monthPicker()}</div>
        <p class="sumline"><span class="in">+${money(mm.kita)}</span><span class="out">−${money(mm.gastos)}</span><span>= ${money(mm.natira)}</span></p>
        <ul class="txns">${rows.map(r => `<li class="${r.type}">${img(r.type === "in" ? "money-income-up" : "money-expense-down", "ti")}<div><b>${esc(r.note || r.cat)}</b><small>${shortDate(r.date)} · ${esc(r.cat)}</small></div><span class="amt">${r.type === "in" ? "+" : "−"}${money(r.amount)}</span><button class="del" data-act="money-del" data-id="${r.id}" aria-label="Delete">×</button></li>`).join("") || `<li class="empty">Wala pang galaw ngayong buwan.</li>`}</ul>
      </section></div>`;
  },
  sweldo() {
    const s = S.salary, sp = s.split, amt = s.amount || 0;
    const parts = [["needs", "Pangangailangan", "money-bills-checklist"], ["wants", "Gusto lang", "money-bibingka-share"], ["ipon", "Ipon", "money-piggy-bank"], ["padala", "Padala", "money-padala-letter"]];
    const next = nextPayday();
    return `<div class="grid">
      <section class="card span6"><h2>Sweldo setup</h2>
        <form class="stack" data-form="salary-save">
          <label>Sweldo per payday<input name="amount" type="number" min="0" step="0.01" value="${amt || ""}" placeholder="0.00"></label>
          <label>Paydays (day of month, comma separated)<input name="paydays" value="${(S.profile.paydays || []).join(", ")}" placeholder="15, 30"></label>
          <fieldset><legend>Hatian ng sweldo (%)</legend><div class="row4">${parts.map(([k, n]) => `<label>${n}<input name="${k}" type="number" min="0" max="100" value="${sp[k]}"></label>`).join("")}</div></fieldset>
          <button class="btn">Save</button>
        </form>
        ${next ? `<p class="muted">Next sweldo: <b>${niceDate(next)}</b></p>` : ""}
      </section>
      <section class="card span6 sweldo-split"><div class="cardhead"><h2>Pag dumating ang sweldo</h2>${img("notif-sweldo-day", "hicon")}</div>
        ${parts.map(([k, n, art]) => `<div class="splitrow">${img(art, "")}<span>${n}<small>${sp[k]}%</small></span><b>${money(amt * sp[k] / 100)}</b></div>`).join("")}
        <p class="muted small">Total: ${sum(Object.values(sp))}% ${sum(Object.values(sp)) !== 100 ? "(should add up to 100%)" : "✓"}</p>
        <button class="btn gold" data-act="sweldo-in" ${amt ? "" : "disabled"}>Sweldo na! Record it</button>
      </section></div>`;
  },
  alkansya() {
    const limit = !premium() && S.jars.length >= C.free.jars;
    return `<div class="cardhead pad"><h2>Mga alkansya</h2><button class="btn sm" data-act="jar-new">${img("action-add", "bi")} New jar${lockIf(limit)}</button></div>
    ${limit ? `<p class="muted small">${lockIcon} Free plan has ${C.free.jars} jar${C.free.jars === 1 ? "" : "s"}. Premium gives unlimited jars.</p>` : ""}
    <div class="jars">${S.jars.map(j => `<section class="card jar big">
      <div class="jarart">${img(ALK[jarStage(j) - 1], "alk", "")}${jarStage(j) < 6 ? img("jar-" + (JAR_COLORS.includes(j.color) ? j.color : "green"), "jarc", "") : ""}</div>
      <h3>${esc(j.name)}</h3><p class="big">${money(j.saved)}<small> / ${money(j.goal)}</small></p>${fx(j.saved)}
      <div class="bar"><i style="width:${pct(j.saved, j.goal)}%"></i></div>
      <p class="muted small">${j.goal > j.saved ? `${money(j.goal - j.saved)} to go` : j.broken ? "Nabasag na! Enjoy mo." : "Puno na! 🎉"}</p>
      <form class="addrow sm" data-form="jar-dep"><input type="hidden" name="id" value="${j.id}"><input name="amt" type="number" min="0" step="0.01" placeholder="Amount" required aria-label="Amount for ${esc(j.name)}"><button class="btn sm" name="dir" value="in">Hulog</button><button class="btn sm ghost" name="dir" value="out" formnovalidate>Kuha</button></form>
      <div class="row gap"><button class="link" data-act="jar-edit" data-id="${j.id}">Edit</button>${j.saved >= j.goal && j.goal > 0 && !j.broken ? `<button class="btn xs gold" data-act="jar-break" data-id="${j.id}">Basagin!</button>` : ""}</div>
    </section>`).join("") || `<div class="card empty">${img("alkansya-1-empty", "")}<span>Gumawa ng alkansya para sa pangarap mo: emergency fund, bakasyon, tuition.</span></div>`}</div>`;
  },
  bayarin() {
    const vb = visibleBills(), hidden = S.bills.length - vb.length, late = vb.filter(b => billStatus(b) === "overdue");
    return `<div class="grid">
      <section class="card span7"><div class="cardhead"><h2>Bayarin</h2><button class="btn sm" data-act="bill-new">${img("action-add", "bi")} Bill${lockIf(!premium() && S.bills.length >= C.free.bills)}</button></div>
        ${vb.map(billCard).join("") || `<p class="empty">Add your bills (kuryente, tubig, upa, wifi) and Kubo will remind you.</p>`}
        ${hidden > 0 ? `<p class="muted small">${lockIcon} ${hidden} more bill${hidden > 1 ? "s" : ""} hidden. Free plan tracks ${C.free.bills} bills.</p>` : !premium() && S.bills.length >= C.free.bills ? `<p class="muted small">${lockIcon} Free plan tracks ${C.free.bills} bills. Premium is unlimited.</p>` : ""}
      </section>
      <section class="card span5"><h2>Bill alerts</h2>
        ${late.length ? (premium() ? late.map(funnyScene).join("") : `<div class="scene static">${img((BILL_KINDS[late[0].kind] || BILL_KINDS.iba).late, "sceneprop", "")}<p><b>${late.length} bill${late.length > 1 ? "s" : ""} overdue.</b></p></div>${lockCard("Funny bill alerts", "Brownout, walang tubig, kumakatok na landlord: animated scenes that make you laugh, then pay.", true)}`)
        : `<div class="scene ok"><div class="bubble">Walang overdue! Ang galing mo.</div>${charImg({ face: "ex-laughing" }, "scenepose", "")}</div>`}
      </section></div>`;
  },
  utang() {
    if (!premium()) return lockCard("Utang tracker", "List every debt, log each payment, watch the balance drop, and get a Bayad na! stamp when it's done. Kubo estimates your debt-free date.");
    return `<div class="cardhead pad"><h2>Utang</h2><button class="btn sm" data-act="debt-new">${img("action-add", "bi")} Utang</button></div>
    <div class="grid">${S.debts.map(d => { const paid = debtPaid(d), left = Math.max(0, d.total - paid), done = left <= 0; return `<section class="card span6 debt ${done ? "done" : ""}">
      ${done ? img("stamp-bayad-na", "stamp", "Bayad na!") : ""}
      <div class="cardhead"><h3>${esc(d.name)}</h3><small class="muted">${esc(d.lender || "")}</small></div>
      <p class="big">${money(left)} <small>left of ${money(d.total)}</small></p>
      <div class="bar"><i style="width:${pct(paid, d.total)}%"></i></div>
      <p class="muted small">${done ? "Bayad na lahat. Wala ka nang utang dito!" : debtFree(d)}</p>
      ${done ? "" : `<form class="addrow sm" data-form="debt-pay"><input type="hidden" name="id" value="${d.id}"><input name="amt" type="number" min="0" step="0.01" placeholder="Payment" required aria-label="Payment"><button class="btn sm">Hulog</button></form>`}
      <details><summary>${(d.payments || []).length} payments</summary><ul class="mini">${(d.payments || []).map(p => `<li>${shortDate(p.date)} · ${money(p.amt)}</li>`).join("")}</ul></details>
      <button class="link" data-act="debt-del" data-id="${d.id}">Delete</button>
    </section>`; }).join("") || `<div class="card span12 empty">${img("money-bills-checklist", "")}<span>Walang utang na naka-list. Kung meron, ilista para makita ang progress.</span></div>`}</div>`;
  },
  padala() {
    if (!premium()) return lockCard("Padala log", "Log every padala to family, see monthly totals, and watch your airmail letter fly home.");
    const mon = S.padala.filter(p => p.date.startsWith(curYM()));
    return `<div class="grid">
      <section class="card span5 padala-form"><div class="cardhead"><h2>Magpadala</h2>${img("airmail-letter-1", "hicon")}</div>
        <form class="stack" data-form="padala-add">
          <label>Para kay<input name="to" required maxlength="40" placeholder="e.g. Nanay"></label>
          <label>Amount<input name="amount" type="number" min="0" step="0.01" required></label>
          <label>Via<select name="via"><option>GCash</option><option>Maya</option><option>Bank transfer</option><option>Remittance center</option><option>Cebuana / Palawan</option><option>Iba pa</option></select></label>
          <label>Date<input type="date" name="date" value="${today()}"></label>
          <label>Note<input name="note" maxlength="60" placeholder="e.g. Tuition ni bunso"></label>
          <button class="btn">Ipadala</button>
        </form></section>
      <section class="card span7"><div class="cardhead"><h2>Padala this month</h2>${monthPicker()}</div>
        <p class="big">${money(sum(mon.map(p => p.amount)))}</p>${fx(sum(mon.map(p => p.amount)))}
        <ul class="txns">${[...S.padala].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map(p => `<li>${img("money-padala-letter", "ti")}<div><b>${esc(p.to)}</b><small>${shortDate(p.date)} · ${esc(p.via)}${p.note ? " · " + esc(p.note) : ""}</small></div><span class="amt">${money(p.amount)}</span><button class="del" data-act="padala-del" data-id="${p.id}" aria-label="Delete">×</button></li>`).join("") || `<li class="empty">Wala pang padala na naka-log.</li>`}</ul>
      </section></div>`;
  },
  balikbayan() {
    if (!premium()) return lockCard("Balikbayan box goals", "Plan each box: list what goes inside, track the budget, and watch it get packed, sealed and shipped.");
    return `<div class="cardhead pad"><h2>Balikbayan box</h2><button class="btn sm" data-act="box-new">${img("action-add", "bi")} New box</button></div>
    <div class="grid">${S.boxes.map(b => { const items = b.items || [], done = items.filter(i => i.done).length, spent = sum(items.filter(i => i.done).map(i => i.cost)), full = items.length && done === items.length; const art = b.shipped ? "balikbayan-3-shaking" : full ? "balikbayan-2-sealed" : "balikbayan-1-open-packing"; return `<section class="card span6 box">
      <div class="row gap">${img(art, "boxart", "")}<div><h3>${esc(b.name)}</h3><p class="muted small">${b.target ? "Target: " + shortDate(b.target) + " · " : ""}${done}/${items.length} items · ${money(spent)} / ${money(b.budget || 0)}</p><div class="bar"><i style="width:${pct(done, items.length)}%"></i></div>
      <p class="bst">${b.shipped ? "Naipadala na! 📦✈️" : full ? "Sealed na, ready to ship" : "Nag-iimpake pa"}</p></div></div>
      <ul class="checks">${items.map(i => `<li><button class="tick sm" role="checkbox" aria-checked="${!!i.done}" data-act="box-tick" data-b="${b.id}" data-id="${i.id}">${i.done ? img("action-done", "") : ""}</button>${u(i.t)}<small>${i.cost ? money(i.cost) : ""}</small><button class="del" data-act="box-idel" data-b="${b.id}" data-id="${i.id}" aria-label="Remove">×</button></li>`).join("")}</ul>
      <form class="addrow sm" data-form="box-item"><input type="hidden" name="b" value="${b.id}"><input name="t" placeholder="Item (e.g. Spam, chocolates)" required maxlength="50" aria-label="Item"><input name="cost" type="number" min="0" step="0.01" placeholder="Cost" aria-label="Cost"><button class="btn icon sm" aria-label="Add">${img("action-add", "")}</button></form>
      <div class="row gap">${full && !b.shipped ? `<button class="btn sm gold" data-act="box-ship" data-id="${b.id}">Ipadala na!</button>` : ""}<button class="link" data-act="box-del" data-id="${b.id}">Delete box</button></div>
    </section>`; }).join("") || `<div class="card span12 empty">${img("balikbayan-1-open-packing", "")}<span>Planning a box for home? Start one here.</span></div>`}</div>`;
  },
  ulat() {
    if (!premium()) return lockCard("Monthly reports and CSV export", "See where your sweldo went, compare months, and download everything as a spreadsheet.");
    const mm = monthMoney(), months = [...Array(6)].map((_, i) => { const d = toDate(curYM() + "-01"); d.setMonth(d.getMonth() - 5 + i); return ym(d); });
    const mx = Math.max(1, ...months.map(k => Math.max(monthMoney(k).kita, monthMoney(k).gastos)));
    return `<div class="grid">
      <section class="card span7"><div class="cardhead"><h2>Ulat ng buwan</h2>${monthPicker()}</div>
        <p class="sumline"><span class="in">Kita ${money(mm.kita)}</span><span class="out">Gastos ${money(mm.gastos)}</span><span>Natira ${money(mm.natira)}</span></p>
        <p class="muted">Savings rate: <b>${mm.kita ? Math.round(mm.natira / mm.kita * 100) : 0}%</b> · Padala: <b>${money(sum(S.padala.filter(p => p.date.startsWith(curYM())).map(p => p.amount)))}</b></p>
        ${catBars(mm.byCat, mm.gastos)}</section>
      <section class="card span5"><h2>6 buwan</h2><div class="pairbars">${months.map(k => { const x = monthMoney(k); return `<div class="pb"><div class="pbb"><i class="in" style="height:${x.kita / mx * 100}%"></i><i class="out" style="height:${x.gastos / mx * 100}%"></i></div><small>${MON_EN[+k.slice(5) - 1]}</small></div>`; }).join("")}</div>
        <p class="legend"><span><i class="lg in"></i>Kita</span><span><i class="lg out"></i>Gastos</span></p>
        <button class="btn ghost" data-act="csv">Download CSV (all money)</button></section></div>`;
  }
};
function nextPayday() { const pds = S.profile.paydays || []; if (!pds.length) return null; for (let i = 0; i < 40; i++) { const d = addDays(today(), i); if (isPayday(d)) return d; } return null; }
function debtFree(d) {
  const left = d.total - debtPaid(d), ps = d.payments || [];
  if (ps.length < 1) return "Log a payment to see your debt-free date.";
  const first = toDate(ps.map(p => p.date).sort()[0]), months = Math.max(1, (now() - first) / (30.4 * 864e5)), perMonth = debtPaid(d) / months;
  const m = Math.ceil(left / perMonth), t = now(); t.setMonth(t.getMonth() + m);
  return `At ${money(perMonth)} a month, debt-free by about ${MON_EN[t.getMonth()]} ${t.getFullYear()}.`;
}

VIEWS.baul = () => `
  <section class="banner room-baul">
    ${img(roomBg("baul"), "bannerbg", "")}
    <div class="bannertxt"><h1>Baul</h1><p>Pera, ipon, utang at padala. Ligtas sa baul.</p></div>
    ${isNight() ? "" : `<div class="roomstage"><div class="rschar">${charImg({ fig: "pose-counting-coins" }, "bchar")}</div></div>`}
  </section>
  <nav class="tabs" aria-label="Baul sections">${BAUL_TABS.filter(([id]) => S.profile.ofw || !["padala", "balikbayan"].includes(id) || baulTab === id).map(([id, n, pro]) => `<button class="${baulTab === id ? "on" : ""}" data-act="btab" data-t="${id}" aria-pressed="${baulTab === id}">${n}${pro && !premium() ? " " + lockIcon : ""}</button>`).join("")}</nav>
  <div class="baul-body">${TABS[baulTab]()}</div>`;

on("btab", el => { baulTab = el.dataset.t; if (route !== "baul") go("baul"); else refresh(); });
on("bmonth", el => { const d = toDate(curYM() + "-01"); d.setMonth(d.getMonth() + +el.dataset.n); baulMonth = ym(d); refresh(); });
onForm("money-add", d => {
  const amt = Math.abs(parseFloat(d.amount)); if (!amt) return;
  const type = IN_CATS.includes(d.cat) && !OUT_CATS.includes(d.cat) && d.type === "out" ? "in" : d.type;
  S.money.push({ id: uid(), type, amount: amt, cat: d.cat, note: d.note.trim(), date: d.date || today(), at: Date.now() });
  save(); sfx(type === "in" ? "coin" : "pop"); refresh(); toast(type === "in" ? `+${money(amt)} kita` : `−${money(amt)} gastos`, type === "in" ? "money-income-up" : "money-expense-down");
});
on("money-del", el => { S.money = S.money.filter(m => m.id !== el.dataset.id); save(); refresh(); });
onForm("salary-save", d => {
  S.salary.amount = parseFloat(d.amount) || 0;
  S.profile.paydays = d.paydays.split(/[,\s]+/).map(Number).filter(n => n >= 1 && n <= 31).slice(0, 4);
  for (const k of ["needs", "wants", "ipon", "padala"]) S.salary.split[k] = clamp(parseInt(d[k]) || 0, 0, 100);
  save(); refresh(); toast("Sweldo setup saved.");
});
on("sweldo-in", el => {
  S.money.push({ id: uid(), type: "in", amount: S.salary.amount, cat: "Sweldo", note: "Sweldo", date: today(), at: Date.now() });
  save(); sfx("coin"); burstAt(el, true); refresh(); toast(`Sweldo recorded: ${money(S.salary.amount)}. Hulugan mo na ang alkansya!`, "notif-sweldo-day");
});
function jarForm(j) {
  return `<h2>${j.id ? "Edit alkansya" : "Bagong alkansya"}</h2><form class="stack" data-form="jar-save"><input type="hidden" name="id" value="${j.id || ""}">
  <label>Para saan?<input name="name" required maxlength="30" value="${esc(j.name || "")}" placeholder="e.g. Emergency fund"></label>
  <label>Goal<input name="goal" type="number" min="1" step="0.01" required value="${j.goal || ""}"></label>
  <fieldset class="colors"><legend>Jar</legend>${JAR_COLORS.map(c => `<label class="cdot jarpick"><input type="radio" name="color" value="${c}" ${(j.color || "green") === c ? "checked" : ""}>${img("jar-" + c, "", c)}</label>`).join("")}</fieldset>
  <div class="row gap end">${j.id ? `<button type="button" class="btn red ghost" data-act="jar-del" data-id="${j.id}">Delete</button>` : ""}<button class="btn">Save</button></div></form>`;
}
on("jar-new", () => { if (!premium() && S.jars.length >= C.free.jars) return upsell("More savings jars"); modal(jarForm({})); });
on("jar-edit", el => modal(jarForm(S.jars.find(j => j.id === el.dataset.id))));
onForm("jar-save", d => { const data = { name: d.name.trim(), goal: parseFloat(d.goal) || 0, color: d.color }; if (d.id) Object.assign(S.jars.find(j => j.id === d.id), data); else S.jars.push({ id: uid(), saved: 0, ...data }); save(); closeModal(); refresh(); });
on("jar-del", el => ask("Delete this jar? The amount saved will not be recorded anywhere else.", "Delete", () => { S.jars = S.jars.filter(j => j.id !== el.dataset.id); save(); refresh(); }, true));
onForm("jar-dep", (d, f) => {
  const j = S.jars.find(x => x.id === d.id), amt = Math.abs(parseFloat(d.amt)) || 0, dir = d.dir || "in";
  if (!amt) return;
  if (dir === "out") j.saved = Math.max(0, j.saved - amt); else { const was = j.saved; j.saved += amt; if (was < j.goal && j.saved >= j.goal) setTimeout(() => toast(`Puno na ang ${esc(j.name)}! 🎉`, "alkansya-5-full"), 200); }
  save(); sfx("coin"); burstAt(f, true); checkBadges(); refresh();
});
on("jar-break", el => { const j = S.jars.find(x => x.id === el.dataset.id); j.broken = true; save(); sfx("cheer"); burstAt(el, true); refresh(); toast("Basag na ang alkansya! Deserve mo 'to.", "alkansya-6-broken-open"); });
function billForm(b) {
  return `<h2>${b.id ? "Edit bill" : "Bagong bill"}</h2><form class="stack" data-form="bill-save"><input type="hidden" name="id" value="${b.id || ""}">
  <label>Type<select name="kind">${Object.entries(BILL_KINDS).map(([k, v]) => `<option value="${k}" ${b.kind === k ? "selected" : ""}>${v.name}</option>`).join("")}</select></label>
  <label>Name<input name="name" required maxlength="30" value="${esc(b.name || "")}" placeholder="e.g. Meralco"></label>
  <div class="row2"><label>Amount<input name="amount" type="number" min="0" step="0.01" value="${b.amount || ""}"></label><label>Due day<input name="dueDay" type="number" min="1" max="31" required value="${b.dueDay || ""}"></label></div>
  <div class="row gap end">${b.id ? `<button type="button" class="btn red ghost" data-act="bill-del" data-id="${b.id}">Delete</button>` : ""}<button class="btn">Save</button></div></form>`;
}
on("bill-new", () => { if (!premium() && S.bills.length >= C.free.bills) return upsell("More than " + C.free.bills + " bills"); modal(billForm({})); });
on("bill-edit", el => modal(billForm(S.bills.find(b => b.id === el.dataset.id))));
onForm("bill-save", d => { const data = { kind: d.kind, name: d.name.trim(), amount: parseFloat(d.amount) || 0, dueDay: clamp(parseInt(d.dueDay) || 1, 1, 31) }; if (d.id) Object.assign(S.bills.find(b => b.id === d.id), data); else S.bills.push({ id: uid(), paid: {}, ...data }); save(); closeModal(); refresh(); });
on("bill-del", el => ask("Delete this bill?", "Delete", () => { S.bills = S.bills.filter(b => b.id !== el.dataset.id); save(); refresh(); }, true));
on("bill-pay", el => {
  const b = S.bills.find(x => x.id === el.dataset.id); b.paid = b.paid || {}; b.paid[ym(now())] = today();
  if (b.amount) S.money.push({ id: uid(), type: "out", amount: b.amount, cat: "Bills", note: b.name, date: today(), at: Date.now(), bill: b.id });
  save(); sfx("coin"); checkBadges();
  if (premium()) { const st = $("#stamp"); st.innerHTML = img("stamp-bayad-na", "", "Bayad na!"); st.classList.remove("go"); void st.offsetWidth; st.classList.add("go"); burstAt(el, true); }
  refresh(); toast(`${esc(b.name)}: Bayad na!`, (BILL_KINDS[b.kind] || BILL_KINDS.iba).paid);
});
on("bill-unpay", el => { const b = S.bills.find(x => x.id === el.dataset.id); delete b.paid[ym(now())]; S.money = S.money.filter(m => !(m.bill === b.id && m.date.startsWith(ym(now())))); save(); refresh(); });
on("debt-new", () => modal(`<h2>Bagong utang</h2><form class="stack" data-form="debt-save"><label>Name<input name="name" required maxlength="40" placeholder="e.g. Loan sa SSS"></label><label>Kanino<input name="lender" maxlength="40"></label><label>Total amount<input name="total" type="number" min="1" step="0.01" required></label><button class="btn">Save</button></form>`));
onForm("debt-save", d => { S.debts.push({ id: uid(), name: d.name.trim(), lender: d.lender.trim(), total: parseFloat(d.total) || 0, payments: [] }); save(); closeModal(); refresh(); });
onForm("debt-pay", (d, f) => {
  const x = S.debts.find(y => y.id === d.id), amt = Math.abs(parseFloat(d.amt)) || 0; if (!amt) return;
  x.payments.push({ amt, date: today() }); S.money.push({ id: uid(), type: "out", amount: amt, cat: "Utang", note: x.name, date: today(), at: Date.now() });
  save(); sfx("coin");
  if (debtPaid(x) >= x.total) { const st = $("#stamp"); st.innerHTML = img("stamp-bayad-na", "", "Bayad na!"); st.classList.remove("go"); void st.offsetWidth; st.classList.add("go"); burstAt(f); toast(`Bayad na ang ${esc(x.name)}! Isang utang na lang ang bawas.`, "money-paid-stamp"); }
  checkBadges(); refresh();
});
on("debt-del", el => ask("Delete this debt and its payments?", "Delete", () => { S.debts = S.debts.filter(x => x.id !== el.dataset.id); save(); refresh(); }, true));
onForm("padala-add", (d, f) => {
  const amt = Math.abs(parseFloat(d.amount)) || 0; if (!amt) return;
  const pid = uid();
  S.padala.push({ id: pid, to: d.to.trim(), amount: amt, via: d.via, date: d.date || today(), note: d.note.trim() });
  S.money.push({ id: uid(), type: "out", amount: amt, cat: "Padala", note: "Padala kay " + d.to.trim(), date: d.date || today(), at: Date.now(), padala: pid });
  save(); sfx("cheer");
  const fl = $("#flyer"); fl.innerHTML = img("airmail-letter-2-flying", "", ""); fl.classList.remove("go"); void fl.offsetWidth; fl.classList.add("go");
  checkBadges(); refresh(); toast(`Naipadala kay ${esc(d.to)}: ${money(amt)}. Ingat sa biyahe, sulat!`, "airmail-letter-3-flying-away");
});
on("padala-del", el => { S.padala = S.padala.filter(p => p.id !== el.dataset.id); S.money = S.money.filter(m => m.padala !== el.dataset.id); save(); refresh(); });
on("box-new", () => modal(`<h2>Bagong balikbayan box</h2><form class="stack" data-form="box-save"><label>Name<input name="name" required maxlength="40" placeholder="e.g. Pasko box para sa pamilya"></label><div class="row2"><label>Budget<input name="budget" type="number" min="0" step="0.01"></label><label>Target ship date<input name="target" type="date"></label></div><button class="btn">Save</button></form>`));
onForm("box-save", d => { S.boxes.push({ id: uid(), name: d.name.trim(), budget: parseFloat(d.budget) || 0, target: d.target, items: [] }); save(); closeModal(); refresh(); });
onForm("box-item", d => { const b = S.boxes.find(x => x.id === d.b); b.items.push({ id: uid(), t: d.t.trim(), cost: parseFloat(d.cost) || 0, done: false }); save(); refresh(); });
on("box-tick", el => { const b = S.boxes.find(x => x.id === el.dataset.b), i = b.items.find(x => x.id === el.dataset.id); i.done = !i.done; save(); sfx(i.done ? "ok" : "undo"); refresh(); });
on("box-idel", el => { const b = S.boxes.find(x => x.id === el.dataset.b); b.items = b.items.filter(x => x.id !== el.dataset.id); save(); refresh(); });
on("box-ship", el => { const b = S.boxes.find(x => x.id === el.dataset.id); b.shipped = today(); save(); sfx("cheer"); burstAt(el); refresh(); toast("Naipadala na ang box! Sana makarating nang buo.", "balikbayan-3-shaking"); });
on("box-del", el => ask("Delete this box?", "Delete", () => { S.boxes = S.boxes.filter(x => x.id !== el.dataset.id); save(); refresh(); }, true));
on("csv", () => {
  if (!gate("CSV export")) return;
  const rows = [["Date", "Type", "Category", "Note", "Amount", "Currency"], ...[...S.money].sort((a, b) => a.date.localeCompare(b.date)).map(m => [m.date, m.type === "in" ? "Kita" : "Gastos", m.cat, m.note, m.amount, S.profile.currency])];
  download(`kubo-2027-money-${today()}.csv`, "﻿" + toCSV(rows), "text/csv"); toast("CSV downloaded. Open it in Excel or Google Sheets.");
});
