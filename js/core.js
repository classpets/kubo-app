/* ============================================================
   KUBO 2027 · core: data, saving, helpers, sounds, pop-ups
   Every room file uses these. Read this file first.
   ============================================================ */
const C = window.KUBO;
const STORE_KEY = "kubo-2027-v2";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
/* A colour from saved data, checked so a changed backup file can't inject page code */
const col = (c, d = "#3F6FC4") => /^#[0-9a-f]{3,8}$/i.test(String(c || "")) ? c : d;
/* The person's own words: English mode leaves them alone unless they match a built-in phrase exactly */
const u = s => `<span data-u>${esc(s)}</span>`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const img = (n, cls = "", alt = "") => `<img src="img/${n}.webp" class="${cls}" alt="${esc(alt)}" draggable="false" loading="lazy">`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sum = a => a.reduce((t, x) => t + (+x || 0), 0);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- dates (add ?today=2027-03-21 to the address to test any day) ---------- */
const params = new URLSearchParams(location.search);
const qsToday = params.get("today");
function now() {
  const d = new Date();
  if (qsToday && /^\d{4}-\d\d-\d\d$/.test(qsToday)) { const [y, m, dd] = qsToday.split("-").map(Number); d.setFullYear(y, m - 1, dd); const h = params.get("hour"); if (h) d.setHours(+h, 0, 0, 0); }
  return d;
}
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const today = () => iso(now());
const toDate = s => new Date(s + "T00:00:00");
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const MONTHS = ["Enero", "Pebrero", "Marso", "Abril", "Mayo", "Hunyo", "Hulyo", "Agosto", "Setyembre", "Oktubre", "Nobyembre", "Disyembre"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Linggo", "Lunes", "Martes", "Miyerkules", "Huwebes", "Biyernes", "Sabado"];
const DAY1 = ["L", "L", "M", "M", "H", "B", "S"];
const DAY3 = ["Lin", "Lun", "Mar", "Miy", "Huw", "Biy", "Sab"];
const day1 = i => (S && S.settings.lang === "en" ? ["S", "M", "T", "W", "T", "F", "S"] : DAY1)[i];
const niceDate = s => { const d = toDate(s); return `${DAYS[d.getDay()]}, ${MON_EN[d.getMonth()]} ${d.getDate()}`; };
const shortDate = s => { const d = toDate(s); return `${MON_EN[d.getMonth()]} ${d.getDate()}`; };
const fmtTime = t => { if (!t) return ""; const [h, m] = t.split(":").map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`; };

/* ---------- the saved planner (one record, works offline) ---------- */
const DEFAULT_SELFCARE = ["Uminom ng gamot o vitamins", "Mag-stretch ng 5 minuto", "Maglakad ng 10 minuto", "Tumawag o mag-message sa pamilya", "Skincare o ligo", "Matulog bago mag-11"];
const fresh = () => ({
  v: 2, created: new Date().toISOString(),
  profile: { name: "", planner: "Ang Kubo Ko", currency: "PHP", onboarded: false, life: "", paydays: [15, 30] },
  goals: [],
  settings: { theme: "kubo", mode: "day", sound: true, music: false, song: "umaga", sfxVol: 80, musicVol: 60, lang: "tl", fx: { on: false, cur: "PHP", rate: 0 }, notify: { bills: true, events: true, water: false }, lastBackup: null, waterGoal: 8 },
  plan: { tier: "free", key: "" },
  char: { tone: 3, look: "body", hair: "hair-short-tousled", face: "face-happy", pet: "cat", preset: "neutral" },
  tasks: [], restDays: {}, pantry: {}, meals: {},
  events: [], notes: [],
  habits: [], habitLog: {}, water: {}, selfcare: DEFAULT_SELFCARE.map(t => ({ id: uid(), t })), selfLog: {},
  routines: { morning: [{ id: uid(), t: "Magdasal o mag-isip ng 1 pasasalamat" }, { id: uid(), t: "Ayusin ang higaan" }, { id: uid(), t: "Almusal" }], night: [{ id: uid(), t: "Ihanda ang damit bukas" }, { id: uid(), t: "Isulat ang 3 nagawa ngayon" }, { id: uid(), t: "Ibaba ang phone 30 min bago matulog" }] },
  routineLog: {}, moods: {},
  money: [], salary: { amount: 0, split: { needs: 50, wants: 20, ipon: 20, padala: 10 } },
  jars: [], debts: [], padala: [], boxes: [], bills: [],
  checkins: {}, seenBadges: {}, demo: false
});
let S;
function loadState() {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e) {}
  S = deepMerge(fresh(), saved || {});
  checkPlan(); migrateChar();
}
function deepMerge(base, add) {
  for (const k in add) {
    if (add[k] && typeof add[k] === "object" && !Array.isArray(add[k]) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) deepMerge(base[k], add[k]);
    else base[k] = add[k];
  }
  return base;
}
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
    catch (e) { toast("Puno na ang storage. Please download a backup in Settings."); }
  }, 120);
}
function saveNow() { clearTimeout(saveT); try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {} }
addEventListener("pagehide", saveNow);
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}

/* ---------- Free vs Premium ---------- */
const RANK = { free: 0, pro: 1, plus: 2 };
/* ---------- Premium keys ----------
   Keys live in Kaye's Google Sheet. Activating sends the key once to the Kubo key checker (a Google Apps Script),
   which answers with a licence signed by a private key that only the script has. Every time Kubo opens it checks
   that signature with the public key in config.js, offline. Nobody can make a working licence without the private key,
   so an edited backup or browser storage can't switch Premium on. */
const KEY_RE = /^(KUBO|KPLUS)-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
const b64u = s => { s = String(s).replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(s + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0)); };
let pubKeyP = null, planTest = false;
const pubKey = () => pubKeyP = pubKeyP || crypto.subtle.importKey("spki", b64u(C.license.publicKey), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
async function verifyLicence(tok) {
  try {
    const [p, sig] = String(tok || "").split("."); if (!p || !sig) return null;
    if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", await pubKey(), b64u(sig), new TextEncoder().encode(p))) return null;
    const d = JSON.parse(new TextDecoder().decode(b64u(p)));
    return d && d.app === "kubo" && +d.y === C.year && (d.t === "pro" || d.t === "plus") ? d : null;
  } catch (e) { return null; }
}
function deviceId() { let id = ""; try { id = localStorage.getItem("kubo-device") || ""; if (!id) { id = uid() + uid(); localStorage.setItem("kubo-device", id); } } catch (e) { id = "nostore"; } return id; }
/* Quick check while the page loads: Premium needs a key and a licence. The signature check follows right after. */
function checkPlan() { if (!S.plan || S.plan.tier === "free") return; if (!(S.plan.token && KEY_RE.test(S.plan.key || ""))) S.plan = { tier: "free", key: "" }; }
async function verifyPlan() {
  if (planTest || !S.plan || S.plan.tier === "free") return;
  const d = await verifyLicence(S.plan.token);
  if (d && d.k === S.plan.key && d.t === S.plan.tier) return recheckPlan();
  S.plan = { tier: "free", key: "" }; saveNow(); render();
}
/* Once a day, when online, a light check-in: the Sheet updates "Last Used" and says if the key is still good (Kaye can mark it "revoked"). No internet: nothing changes. */
async function recheckPlan() {
  if (!C.license.url || !navigator.onLine || (S.plan.checked && Date.now() - S.plan.checked < 864e5)) return;
  try {
    const r = await (await fetch(`${C.license.url}?check=1&key=${encodeURIComponent(S.plan.key)}&device=${deviceId()}`)).json();
    if (r && r.ok) { S.plan.checked = Date.now(); save(); }
    else if (r && (r.error === "revoked" || r.error === "notfound")) { S.plan = { tier: "free", key: "" }; saveNow(); render(); toast("Your Premium key is no longer active. Message " + esc(C.instagramHandle) + " if this is a mistake."); }
  } catch (e) {}
}
const KEY_ERRORS = { notfound: "Hindi mahanap ang key na 'yan. Check the letters and dashes, then try again.", revoked: "This key has been turned off. Message " + C.instagramHandle + " for help.", limit: "This key is already used on too many devices. Move Kubo with a backup file instead (Settings → Backup), or message " + C.instagramHandle + "." };
async function activateKey(raw) {
  const key = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
  if (!KEY_RE.test(key)) return toast("Hindi tama ang key. It looks like KUBO-AB12-CD34-XY9Z.");
  if (!C.license.url) return toast("Key activation isn't switched on yet. Please message " + esc(C.instagramHandle) + ".");
  if (!navigator.onLine) return toast("Kailangan ng internet para i-activate. Connect once, then Kubo works offline again.");
  toast("Checking your key…");
  let r; try { r = await (await fetch(`${C.license.url}?key=${encodeURIComponent(key)}&device=${deviceId()}`)).json(); } catch (e) { return toast("Couldn't reach the key checker. Check your internet and try again."); }
  if (!r || !r.ok) return toast(esc(KEY_ERRORS[r && r.error] || "Something went wrong checking the key. Try again in a minute."));
  const d = await verifyLicence(r.token);
  if (!d || d.k !== key) return toast("Something went wrong checking the key. Try again in a minute.");
  S.plan = { tier: d.t, key, token: r.token, checked: Date.now() }; saveNow(); return d.t;
}
const premium = () => RANK[S.plan.tier] >= 1;
const tierName = t => ({ free: "Libre", pro: C.plans.pro.name, plus: C.plans.plus.name }[t]);
const lockIcon = `<span class="lock" aria-label="Premium">${img("action-lock", "lk", "")}</span>`;
function lockCard(title, what, compact = false) {
  return `<div class="lockcard ${compact ? "compact" : ""}">${img("action-lock", "lockimg")}<div><b>${esc(title)}</b><p>${esc(what)}</p></div><button class="btn gold sm" data-act="go" data-to="premium">See Premium</button></div>`;
}
/* Free plan: show a lock on anything that will ask for Premium when tapped */
const lockIf = cond => cond ? " " + lockIcon : "";
function gate(feature) { if (premium()) return true; upsell(feature); return false; }
function upsell(feature) {
  modal(`<div class="upsell">${img("parol-3-glowing", "upimg")}<h2>Premium yan!</h2><p>${esc(feature)} is part of Kubo Premium. One payment of <b>${C.plans.pro.price}</b> unlocks everything for all of ${C.year}.</p>
  <div class="row gap"><button class="btn" data-act="go" data-to="premium">See what's included</button><button class="btn ghost" data-act="close">Not now</button></div></div>`);
}

/* ---------- money ---------- */
const CURRENCIES = [["PHP", "Philippine peso", "₱"], ["USD", "US dollar", "$"], ["SAR", "Saudi riyal", "SR"], ["AED", "UAE dirham", "AED"], ["QAR", "Qatari riyal", "QR"], ["KWD", "Kuwaiti dinar", "KD"], ["SGD", "Singapore dollar", "S$"], ["HKD", "Hong Kong dollar", "HK$"], ["JPY", "Japanese yen", "¥"], ["KRW", "Korean won", "₩"], ["TWD", "Taiwan dollar", "NT$"], ["THB", "Thai baht", "฿"], ["MYR", "Malaysian ringgit", "RM"], ["CAD", "Canadian dollar", "C$"], ["AUD", "Australian dollar", "A$"], ["NZD", "New Zealand dollar", "NZ$"], ["GBP", "British pound", "£"], ["EUR", "Euro", "€"], ["BHD", "Bahraini dinar", "BD"], ["OMR", "Omani rial", "OMR"], ["ILS", "Israeli shekel", "₪"], ["MOP", "Macau pataca", "MOP$"], ["CNY", "Chinese yuan", "¥"], ["IDR", "Indonesian rupiah", "Rp"], ["VND", "Vietnamese dong", "₫"], ["INR", "Indian rupee", "₹"], ["CHF", "Swiss franc", "CHF"], ["NOK", "Norwegian krone", "kr"], ["SEK", "Swedish krona", "kr"], ["DKK", "Danish krone", "kr"], ["BND", "Brunei dollar", "B$"]];
const money = (n, opts = {}) => {
  const cur = S.profile.currency || "PHP";
  const v = Math.round((n || 0) * 100) / 100, dp = opts.cents || v % 1 ? 2 : 0;
  try { return new Intl.NumberFormat("en-PH", { style: "currency", currency: cur, currencyDisplay: "narrowSymbol", minimumFractionDigits: dp, maximumFractionDigits: dp }).format(v); }
  catch (e) { return v.toFixed(dp) + " " + cur; }
};
/* Premium: the same amount in a second currency, at the rate you typed in */
const fxOn = () => premium() && S.settings.fx && S.settings.fx.on && S.settings.fx.rate > 0;
function moneyIn(n, cur) { try { return new Intl.NumberFormat("en-PH", { style: "currency", currency: cur, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 }).format(n || 0); } catch (e) { return Math.round(n || 0) + " " + cur; } }
const fx = n => fxOn() ? `<small class="fx">≈ ${moneyIn((n || 0) * S.settings.fx.rate, S.settings.fx.cur)}</small>` : "";
const pct = (a, b) => b > 0 ? clamp(Math.round(a / b * 100), 0, 100) : 0;

/* sound effects and music live in audio.js */

/* ---------- toast, modal, confirm ---------- */
let toastT;
function toast(msg, art) {
  const t = $("#toast"); t.innerHTML = (art ? img(art, "toastart") : "") + `<span>${msg}</span>`; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3200);
}
let modalReturn = null;
function modal(html, wide = false) {
  const m = $("#modal"); modalReturn = document.activeElement;
  $(".sheet", m).className = "sheet" + (wide ? " wide" : ""); $(".sheet", m).innerHTML = `<button class="x" data-act="close" aria-label="Close">×</button>` + html; m.hidden = false;
  const f = $("input:not([type=hidden]),select,textarea", m) || $("button:not(.x)", m); if (f) setTimeout(() => f.focus(), 60);
}
function closeModal() { $("#modal").hidden = true; if (modalReturn && modalReturn.focus) modalReturn.focus(); }
let confirmFn = null;
function ask(question, yesLabel, fn, danger = false) {
  confirmFn = fn;
  modal(`<h2>${esc(question)}</h2><div class="row gap end"><button class="btn ghost" data-act="close">Cancel</button><button class="btn ${danger ? "red" : ""}" data-act="confirm-yes">${esc(yesLabel)}</button></div>`);
}

/* ---------- confetti and coins (Premium animation) ---------- */
let fxCtx, parts = [], raf = 0;
const CONF = ["#F2B33D", "#F2A33A", "#D6453D", "#4C9A5C", "#1E5A73", "#3F6FC4"];
function burst(x, y, n = 40, coins = false) {
  if (reduceMotion || !premium()) return;
  const fx = $("#fx"); fxCtx = fxCtx || fx.getContext("2d");
  fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio;
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 10, vy: -Math.random() * 11 - 3, r: coins ? 8 : 4 + Math.random() * 4, c: coins ? "#F2B33D" : CONF[i % CONF.length], a: 1, s: Math.random() * 6, coin: coins });
  if (!raf) fxLoop();
}
function fxLoop() {
  const d = devicePixelRatio, ctx = fxCtx; ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.a > .02 && p.y < innerHeight + 30);
  for (const p of parts) {
    p.vy += .36; p.x += p.vx; p.y += p.vy; p.a -= .011; p.s += .2;
    ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
    if (p.coin) { ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * Math.abs(Math.cos(p.s)) + 1, p.r, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#8A5A12"; ctx.lineWidth = 1.5; ctx.stroke(); }
    else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.s); ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore(); }
  }
  raf = parts.length ? requestAnimationFrame(fxLoop) : (ctx.clearRect(0, 0, innerWidth, innerHeight), 0);
}
const burstAt = (el, coins) => { const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 }; burst(r.left + r.width / 2, r.top + r.height / 2, coins ? 24 : 46, coins); };

/* ---------- actions: buttons say data-act="name", rooms register what it does ---------- */
const ACT = {}, FORMS = {};
const VIEWS = {}, AFTER = {};  /* each room adds its page here */
const on = (name, fn) => { ACT[name] = fn; };
const onForm = (name, fn) => { FORMS[name] = fn; };
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (!el) { if (e.target.id === "modal") closeModal(); return; }
  const fn = ACT[el.dataset.act]; if (!fn) return;
  e.preventDefault(); fn(el, e);
});
document.addEventListener("change", e => {
  const el = e.target.closest("[data-change]"); if (!el) return;
  const fn = ACT[el.dataset.change]; if (fn) fn(el, e);
});
document.addEventListener("submit", e => {
  const f = e.target.closest("form[data-form]"); if (!f) return;
  e.preventDefault();
  let fd; try { fd = new FormData(f, e.submitter); } catch (err) { fd = new FormData(f); if (e.submitter && e.submitter.name) fd.append(e.submitter.name, e.submitter.value); }
  const data = Object.fromEntries(fd.entries());
  const fn = FORMS[f.dataset.form]; if (fn) fn(data, f);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#modal").hidden) closeModal();
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-act][role=button],[data-act][role=checkbox]")) { e.preventDefault(); e.target.click(); }
});
on("close", closeModal);
on("confirm-yes", () => { const f = confirmFn; confirmFn = null; closeModal(); if (f) f(); });

/* ---------- day / night ---------- */
function isNight() {
  if (!premium()) return false;
  const m = S.settings.mode;
  if (m === "night") return true;
  if (m === "auto") { const h = now().getHours(); return h >= 18 || h < 6; }
  return false;
}
const roomBg = room => `bg-${room}-${isNight() ? "night" : "day"}`;

/* ---------- check-ins, streaks, the kubo growing ---------- */
function checkedIn(d) { return !!(S.checkins[d] || S.restDays[d]); }
function streak() {
  let d = today(), n = 0;
  if (!checkedIn(d)) d = addDays(d, -1);
  while (checkedIn(d) && n < 999) { n++; d = addDays(d, -1); }
  return n;
}
function monthCount(y, m) { const pre = `${y}-${pad(m + 1)}-`; return Object.keys({ ...S.checkins, ...S.restDays }).filter(k => k.startsWith(pre)).length; }
function monthsDone() { let n = 0; for (let m = 0; m < 12; m++) if (monthCount(C.year, m) >= C.checkinsPerMonth) n++; return n; }
function kuboStage() { return 1 + Math.floor(monthsDone() * 7 / 12); }
const PARTS = [["Lupa", "Land", "month-01-jan-lupa"], ["Kawayan", "Bamboo posts", "month-02-feb-kawayan"], ["Sahig", "Floor", "month-03-mar-sahig"], ["Sawali", "Woven walls", "month-04-apr-sawali"], ["Bintana", "Window", "month-05-may-bintana"], ["Pinto", "Door", "month-06-jun-pinto"], ["Bubong nipa", "Nipa roof", "month-07-jul-bubong-nipa"], ["Hagdan", "Ladder", "month-08-aug-hagdan"], ["Gulayan", "Vegetable garden", "month-09-sep-gulayan"], ["Bakod", "Fence", "month-10-oct-bakod"], ["Ilaw", "Light", "month-11-nov-ilaw"], ["Parol", "Star lantern", "month-12-dec-parol"]];
function totals() {
  return {
    tasksDone: S.tasks.filter(t => t.done).length,
    checkins: Object.keys(S.checkins).length,
    saved: sum(S.jars.map(j => j.saved)),
    meals: Object.keys(S.meals).length,
    padala: S.padala.length,
    debtsPaid: S.debts.filter(d => debtPaid(d) >= d.total && d.total > 0).length
  };
}
const debtPaid = d => sum((d.payments || []).map(p => p.amt));

/* ---------- badges and unlockable rewards ---------- */
const BADGES = [
  { id: "first", art: "badge-nipa-hut-sunshine", name: "Unang araw", how: "Check in for the first time", test: t => t.checkins >= 1 },
  { id: "week", art: "badge-fireflies-night", name: "Pitong gabi", how: "Reach a 7-day streak", test: () => streak() >= 7 },
  { id: "ipon", art: "badge-rain-and-rice", name: "Unang ipon", how: "Put money in a savings jar", test: t => t.saved > 0 },
  { id: "ulam", art: "badge-mango", name: "Luto na!", how: "Finish all tasks in one day", test: t => t.meals >= 1 },
  { id: "fiesta", art: "badge-fiesta-banderitas", name: "Fiesta", how: "Finish 30 tasks", test: t => t.tasksDone >= 30 },
  { id: "month", art: "badge-birthday-pancit", name: "Buo ang buwan", how: `Finish one month's part of the kubo (${C.checkinsPerMonth} check-ins)`, test: () => monthsDone() >= 1 },
  { id: "bills", art: "badge-parol-star", name: "Bayad lahat", how: "Pay every bill this month", test: () => S.bills.length > 0 && S.bills.every(b => b.paid && b.paid[ym(now())]) },
  { id: "kubo", art: "badge-fireworks", name: "Buo ang kubo", how: "Finish all 12 months", test: () => monthsDone() >= 12 }
];
const REWARDS = [
  { id: "dog", kind: "pet", item: "dog", label: "Aso (dog)", how: "3-day streak", free: true, test: () => streak() >= 3 },
  { id: "curly", kind: "hair", item: "hair-curly", label: "Kulot na buhok", how: "Finish 10 tasks", free: true, test: t => t.tasksDone >= 10 },
  { id: "salakot", kind: "look", item: "accessory-salakot-hat", label: "Salakot", how: "Serve your first ulam", test: t => t.meals >= 1 },
  { id: "sampaguita", kind: "look", item: "accessory-sampaguita-garland", label: "Sampaguita garland", how: "7-day streak", test: () => streak() >= 7 },
  { id: "bayong", kind: "look", item: "accessory-bayong-bag", label: "Bayong bag", how: "Save in a jar", test: t => t.saved > 0 },
  { id: "piggy", kind: "look", item: "accessory-piggy-bank", label: "Alkansya buddy", how: "Fill a jar to its goal", test: () => S.jars.some(j => j.goal > 0 && j.saved >= j.goal) },
  { id: "rooster", kind: "pet", item: "rooster", label: "Manok (rooster)", how: "Log your first padala", test: t => t.padala >= 1 },
  { id: "carabao", kind: "pet", item: "carabao", label: "Kalabaw", how: "30 check-ins", test: t => t.checkins >= 30 },
  { id: "tarsier", kind: "pet", item: "tarsier", label: "Tarsier", how: "Pay off a debt", test: t => t.debtsPaid >= 1 },
  { id: "parol", kind: "look", item: "accessory-parol-lantern", label: "Parol lantern", how: "Finish a month's kubo part", test: () => monthsDone() >= 1 },
  { id: "crown", kind: "look", item: "accessory-crown", label: "Korona", how: "Finish 100 tasks", test: t => t.tasksDone >= 100 }
];
const earned = r => r.test(totals());
function checkBadges() {
  const t = totals(); let got = null;
  for (const b of BADGES) if (!S.seenBadges[b.id] && b.test(t)) { S.seenBadges[b.id] = today(); got = b; }
  for (const r of REWARDS) if (!S.seenBadges["r-" + r.id] && r.test(t)) { S.seenBadges["r-" + r.id] = today(); got = got || { name: r.label, art: null, reward: r }; }
  if (got) { save(); setTimeout(() => { toast(got.reward ? `Bagong reward: <b>${esc(got.name)}</b>! Find it in Ako.` : `Bagong badge: <b>${esc(got.name)}</b>!`, got.art || "action-unlock"); sfx("cheer"); burst(innerWidth / 2, innerHeight / 3, 50); }, 500); }
}

/* ---------- downloads ---------- */
function download(name, text, type = "application/json") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
const csvCell = v => /[",\n]/.test(String(v ?? "")) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? "");
const toCSV = rows => rows.map(r => r.map(csvCell).join(",")).join("\n");
