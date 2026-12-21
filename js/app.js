/* ============================================================
   KUBO 2027 · the shell: menu, pages, first-time setup
   ============================================================ */
const NAV = [
  ["home", "Bahay", "Dashboard", "logo-icon"],
  ["hagdan", "Hagdan", "Progress", "nav-goals-ladder"],
  ["kusina", "Kusina", "Tasks", "nav-kitchen-pot"],
  ["sala", "Sala", "Calendar & notes", "nav-calendar"],
  ["kwarto", "Kwarto", "Habits & self-care", "nav-sleep-pillow"],
  ["baul", "Baul", "Money", "nav-savings-chest"]
];
let route = "home";

function greet() { const h = now().getHours(); return h < 12 ? "Magandang umaga" : h < 18 ? "Magandang hapon" : "Magandang gabi"; }

function shell() {
  const r = route;
  const link = ([id, fil, en, icon]) => `<a href="#${id}" class="nv ${r === id ? "on" : ""}" ${r === id ? 'aria-current="page"' : ""}>${img(icon, "nvi")}<span><b>${fil}</b><small>${en}</small></span></a>`;
  return `
  <aside class="side" aria-label="Rooms">
    <a class="brand" href="#home">${img("logo-side", "brandimg", "Kubo")}${img("logo-icon", "brandicon", "Kubo")}<span class="year">${C.year}</span></a>
    <nav class="rooms">${NAV.map(link).join("")}</nav>
    <div class="side-foot">
      <a href="#ako" class="nv ${r === "ako" ? "on" : ""}"><span class="nvi av">${charImg({ head: true }, "avmini", "")}</span><span><b>Ako</b><small>Character</small></span></a>
      <a href="#settings" class="nv ${r === "settings" ? "on" : ""}">${img("action-hammer", "nvi")}<span><b>Settings</b><small>Backup & more</small></span></a>
      ${premium() ? `<div class="tierpill">${img("parol-2-lit", "")}<span>${tierName(S.plan.tier)}</span></div>` : `<a href="#premium" class="getpro">${img("parol-3-glowing", "")}<span><b>Get Premium</b><small>${C.plans.pro.price} one-time</small></span></a>`}
    </div>
  </aside>
  <header class="top">
    <a class="brand-m" href="#home">${img("logo-side", "brandimg", "Kubo")}</a>
    <div class="hello"><b>${greet()}${S.profile.name ? ", " + esc(S.profile.name) : ""}!</b><small>${niceDate(today())} · ${u(S.profile.planner)}</small></div>
    <div class="top-actions">
      <button class="iconbtn" data-act="toggle-mode" aria-label="Switch day or night${premium() ? "" : " (Premium)"}">${img(isNight() ? "deco-moon" : "deco-sun", "")}${premium() ? "" : `<span class="lockdot">${lockIcon}</span>`}</button>
      <button class="iconbtn music ${musicPlaying() ? "on" : ""}" data-act="toggle-music" aria-label="Music ${S.settings.music ? "on" : "off"}"><span>${S.settings.music ? "♫" : "♪"}</span></button>
      <button class="iconbtn sound" data-act="toggle-sound" aria-label="Sound ${S.settings.sound ? "on" : "off"}"><span>${S.settings.sound ? "🔊" : "🔈"}</span></button>
      <a class="avbtn" href="#ako" aria-label="Your character">${charImg({ head: true }, "avtop", "")}</a>
      <a class="iconbtn m-only" href="#settings" aria-label="Settings">${img("action-hammer", "")}</a>
    </div>
  </header>
  <main id="main" tabindex="-1"><div class="page page-${r}">${(VIEWS[r] || VIEWS.home)()}</div>
    <footer class="foot">${esc(C.brand)} by ${esc(C.creator)} · <a href="${C.instagram}" target="_blank" rel="noopener">${esc(C.instagramHandle)}</a>${S.demo ? ` · <b>Sample data</b> <button class="link" data-act="clear-demo">Clear sample data</button>` : ""}</footer>
  </main>
  <nav class="bottom" aria-label="Rooms">${NAV.map(([id, fil, , icon]) => `<a href="#${id}" class="${r === id ? "on" : ""}" ${r === id ? 'aria-current="page"' : ""}>${img(icon, "")}<span>${fil}</span></a>`).join("")}</nav>`;
}

function applyLook() {
  const b = document.body;
  b.dataset.theme = premium() ? S.settings.theme : "kubo";
  b.classList.toggle("night", isNight());
  b.classList.toggle("anim", premium() && !reduceMotion);
  b.classList.toggle("is-premium", premium());
  $('meta[name="theme-color"]').content = isNight() ? "#14201B" : "#1F4D3A";
}

function render() {
  applyLook();
  document.body.dataset.route = route;
  if (!S.profile.onboarded && !S.demo) { $("#app").innerHTML = onboarding(); return; }
  const y = scrollY;
  $("#app").innerHTML = shell();
  if (AFTER[route]) AFTER[route]();
  if (render.keepScroll) scrollTo(0, y); render.keepScroll = false;
}
/* Re-render without jumping to the top (after ticking a box, etc.) */
function refresh() { render.keepScroll = true; render(); }

function go(r) { if (location.hash !== "#" + r) location.hash = r; else { route = r; render(); } }
on("go", el => { closeModal(); go(el.dataset.to); });
addEventListener("hashchange", () => {
  const r = location.hash.slice(1) || "home";
  route = VIEWS[r] ? r : "home"; render(); scrollTo(0, 0); sfx("page");
  const m = $("#main"); if (m) m.focus({ preventScroll: true });
});
on("toggle-sound", () => { S.settings.sound = !S.settings.sound; save(); refresh(); if (S.settings.sound) sfx("pop"); });
on("toggle-music", () => { S.settings.music = !S.settings.music; save(); S.settings.music ? musicStart() : musicStop(); refresh(); if (S.settings.music) toast(`♫ ${currentSong().name}${premium() ? "" : ". Premium has 2 more songs."}`); });
on("toggle-mode", () => {
  if (!gate("Night mode")) return;
  S.settings.mode = isNight() ? "day" : "night"; save(); refresh();
});
on("clear-demo", () => ask("Clear the sample data and start fresh?", "Clear it", () => {
  const keep = { settings: S.settings, plan: S.plan };
  S = deepMerge(fresh(), keep); OB.step = 0; S.demo = false; S.profile.onboarded = false; saveNow(); render(); toast("Sample data cleared. Simulan na natin!");
}, true));

/* ---------- first-time setup (4 short steps) ---------- */
const OB_GOALS = [["ipon", "Mag-ipon"], ["utang", "Mabayaran ang utang"], ["bahay", "Magpagawa o mag-ayos ng bahay"], ["oras", "Ayusin ang oras ko"], ["sarili", "Alagaan ang sarili"], ["pamilya", "Makasama ang pamilya"]];
let OB = { step: 0 };
function onboarding() {
  const s = OB.step;
  if (s === 4 && KS) return `<div class="ob"><div class="obcard card wide">${kasamaHTML()}</div></div>`;
  const dots = `<div class="obdots">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= s ? "on" : ""}"></i>`).join("")}</div>`;
  let body = "";
  if (s === 0) body = `
    ${img("kubo-lot-8", "obhero", "A finished bahay kubo")}
    <h1>Welcome sa Kubo ${C.year}</h1>
    <p class="lead">${esc(C.tagline)}<br><i>${esc(C.taglineFil)}</i></p>
    <p>Every day you check in, a piece of your kubo gets built. Tasks cook in the Kusina, plans live in the Sala, rest happens in the Kwarto, and your ipon stays safe in the Baul.</p>
    <div class="seg langpick" role="group" aria-label="Language">${LANGS.map(([id, n]) => `<button class="${S.settings.lang === id ? "on" : ""}" data-act="set-lang" data-id="${id}">${n}</button>`).join("")}</div>
    <div class="row gap center"><button class="btn big" data-act="ob-next">Simulan natin</button><button class="btn ghost" data-act="ob-demo">Look around with sample data</button></div>`;
  if (s === 1) body = `
    <h2>Kilalanin muna kita</h2>
    <form data-form="ob-name" class="stack">
      <label>Your name or nickname<input name="name" required maxlength="24" value="${esc(S.profile.name)}" autocomplete="given-name"></label>
      <label>Name your planner<input name="planner" maxlength="32" value="${esc(S.profile.planner)}"></label>
      <label class="check obofw"><input type="checkbox" name="ofw" ${S.profile.ofw ? "checked" : ""}> <span><b>OFW ako</b><small>Working abroad? We'll add padala and balikbayan box tools. Not an OFW? No problem, you still build your kubo.</small></span></label>
      <label class="check obofw"><input type="checkbox" name="verse" ${S.settings.verse ? "checked" : ""}> <span><b>Bible verse araw-araw</b><small>Show a verse of the day each time you open Kubo. You can turn it off in Settings.</small></span></label>
      <fieldset class="paydays"><legend>Ano'ng goals mo this year? Pick any.</legend>
        ${OB_GOALS.map(([id, n]) => `<label class="chip"><input type="checkbox" name="goal" value="${id}" ${(S.profile.goals || []).includes(id) ? "checked" : ""}> ${n}</label>`).join("")}
      </fieldset>
      <button class="btn big">Next</button>
    </form>`;
  if (s === 2) body = `
    <h2>Pera mo, paano binibilang?</h2>
    <form data-form="ob-money" class="stack">
      <label>Currency<select name="currency">${CURRENCIES.map(([c, n, sy]) => `<option value="${c}" ${c === S.profile.currency ? "selected" : ""}>${sy} ${n}</option>`).join("")}</select></label>
      <fieldset class="paydays"><legend>Sweldo days (you can change these later)</legend>
        <label class="chip"><input type="radio" name="pd" value="15,30" checked> 15th & 30th</label>
        <label class="chip"><input type="radio" name="pd" value="30"> Every 30th</label>
        <label class="chip"><input type="radio" name="pd" value="15"> Every 15th</label>
        <label class="chip"><input type="radio" name="pd" value=""> Not regular</label>
      </fieldset>
      <button class="btn big">Next</button>
    </form>`;
  if (s === 3) body = `
    <h2>Ito ka sa Kubo</h2>
    <div class="obchar">${charImg({}, "obcharimg")}</div>
    <div class="pickrow" role="radiogroup" aria-label="Skin tone">${TONES.map((t, i) => `<button class="swatch ${S.char.tone === i ? "on" : ""}" style="--c:rgb(${t})" data-act="ob-tone" data-i="${i}" aria-label="${TONE_NAMES[i]}"></button>`).join("")}</div>
    <div class="pickrow">${GENDERS.map(([id, label]) => `<button class="chip ${gender() === id ? "on" : ""}" data-act="ob-gender" data-id="${id}">${label}</button>`).join("")}</div>
    <p class="muted small">You can change hair, clothes, pets and more anytime in Ako.</p>
    <button class="btn big" data-act="ob-kasama">Next</button>`;
  return `<div class="ob"><div class="obcard card">${dots}${body}</div></div>`;
}
on("ob-next", () => { OB.step++; render(); });
on("ob-kasama", () => { OB.step = 4; kasamaOpen(true); });
on("ob-demo", () => { loadDemo(); location.hash = "home"; render(); toast("This is sample data. Clear it anytime from the bottom of any page."); });
onForm("ob-name", (d, f) => { S.profile.name = d.name.trim(); S.profile.planner = d.planner.trim() || "Ang Kubo Ko"; S.profile.ofw = !!d.ofw; S.settings.verse = !!d.verse; S.profile.goals = [...f.querySelectorAll("[name=goal]:checked")].map(x => x.value); OB.step = 2; save(); render(); });
onForm("ob-money", d => { S.profile.currency = d.currency; S.profile.paydays = d.pd ? d.pd.split(",").map(Number) : []; OB.step = 3; save(); render(); });
on("ob-tone", el => { S.char.tone = +el.dataset.i; save(); render(); });
on("ob-gender", el => { setGender(el.dataset.id); save(); render(); });
on("ob-done", () => { S.profile.onboarded = true; save(); sfx("cheer"); location.hash = "home"; render(); toast(`Welcome home, ${esc(S.profile.name)}! Check in today to lay your first piece.`, "kubo-stage-1"); });

/* ---------- start ---------- */
loadState();
/* ?demo shows sample data only to someone new, so a shared link can never wipe a real planner */
if (params.has("demo") && !S.demo && !S.profile.onboarded) loadDemo();
/* Test switches for screenshots, only on your own laptop (localhost) */
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if (LOCAL && params.has("premium")) { S.plan.tier = "pro"; planTest = true; }
if (LOCAL && params.has("free")) S.plan.tier = "free";
if (LOCAL && params.get("mode")) S.settings.mode = params.get("mode");
route = (location.hash.slice(1) && VIEWS[location.hash.slice(1)]) ? location.hash.slice(1) : "home";
render();
verseSplash();
verifyPlan();
document.documentElement.lang = S.settings.lang === "en" ? "en" : "fil";
// Browsers only allow sound after your first tap, so music waits for it
if (S.settings.music && !params.has("quiet")) addEventListener("pointerdown", () => musicStart(), { once: true });
try { if ("serviceWorker" in navigator && location.protocol !== "file:" && !params.has("nosw")) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {}
if (!(LOCAL && params.has("quiet"))) startReminders();
