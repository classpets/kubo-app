/* ============================================================
   AKO · character customization
   ============================================================ */
let akoTab = "look";
const AKO_TABS = [["look", "Itsura"], ["tone", "Kulay ng balat"], ["hair", "Buhok"], ["face", "Mukha"], ["outfit", "Damit"], ["acc", "Accessories"], ["expr", "Expression"], ["pet", "Alaga"], ["pose", "Pose"]];
function tile(kind, id, label, art, on) {
  const ok = canUse(kind, id), why = ok ? "" : lockReason(kind, id);
  return `<button class="tile ${on ? "on" : ""} ${ok ? "" : "locked"}" data-act="ako-pick" data-k="${kind}" data-id="${id}" aria-pressed="${on}" title="${esc(why)}">
    <span class="tart">${art}</span><b>${esc(label)}</b>${ok ? "" : `<small>${lockIcon}${esc(why)}</small>`}</button>`;
}
VIEWS.ako = () => {
  const c = S.char, outfits = LOOKS.filter(l => !l[0].startsWith("accessory-")), accs = LOOKS.filter(l => l[0].startsWith("accessory-"));
  let body = "";
  if (akoTab === "look") body = PRESETS.map(([id, label, p]) => `<button class="tile ${c.preset === id ? "on" : ""}" data-act="ako-preset" data-id="${id}">${charImg({ fig: p.look, hair: p.hair, face: p.face, acc: "" }, "tchar")}<b>${label}</b>${presetLocked(p) ? `<small>${lockIcon}Some parts Premium</small>` : ""}</button>`).join("") + `<p class="muted small full">Every option works with every body. “Boy” and “girl” are just starting looks; mix anything you like.</p>`;
  if (akoTab === "tone") body = TONES.map((t, i) => `<button class="tile ${c.tone === i ? "on" : ""}" data-act="ako-pick" data-k="tone" data-id="${i}"><span class="tart">${charImg({ tone: i, fig: "body" }, "tchar")}</span><b>${TONE_NAMES[i]}</b></button>`).join("");
  if (akoTab === "hair") body = HAIRS.map(([id, n]) => tile("hair", id, n, id === "none" ? img("face-shape-round", "") : img(id, ""), c.hair === id)).join("");
  if (akoTab === "face") body = FACES.map(([id, n]) => tile("face", id, n, img(id, ""), c.face === id)).join("");
  if (akoTab === "outfit") body = outfits.map(([id, n]) => tile("look", id, n, img(id === "body" ? "skin" + (c.tone + 1) : id, ""), c.look === id)).join("");
  if (akoTab === "acc") body = tile("acc", "none", "Wala", img("action-clear", ""), !c.acc) + accs.map(([id, n]) => tile("look", id, n, img(id, ""), c.acc === id)).join("") + `<p class="muted small full">Accessories go on top of any outfit or pose. Tap one to wear it, tap Wala to take it off.</p>`;
  if (akoTab === "expr") body = EXPRESSIONS.map(([id, n]) => `<button class="tile ${(c.expr || "") === id ? "on" : ""} ${!id || premium() ? "" : "locked"}" data-act="ako-expr" data-id="${id}"><span class="tart">${id ? img(id, "") : img("action-today", "")}</span><b>${n}</b>${!id || premium() ? "" : `<small>${lockIcon}Premium</small>`}</button>`).join("");
  if (akoTab === "pet") body = PETS.map(([id, n]) => tile("pet", id, n, id === "none" ? img("action-clear", "") : img(id + "-happy", ""), c.pet === id)).join("");
  if (akoTab === "pose") body = POSES.map(([id, n]) => tile("pose", id, n, charImg(id ? { fig: id } : {}, "tchar"), (c.pose || "") === id)).join("") + `<p class="muted small full">Your pose shows on the dashboard. Pick Wala to show your outfit there instead. The rooms show you doing that room's activity, with your same face, hair, skin and accessory.</p>`;
  return `
  <div class="grid ako-grid">
    <section class="card span4 akoprev">
      <div class="stage">${img(isNight() ? "sky-night" : "sky-day", "sky", "")}${charImg(akoTab === "pose" && c.pose && canUse("pose", c.pose) ? { fig: c.pose } : {}, "bigchar")}${petImg("pet")}</div>
      <h1>${esc(S.profile.name || "Ako")}</h1>
      <p class="muted">${TONE_NAMES[c.tone]} · ${(HAIRS.find(h => h[0] === c.hair) || ["", "—"])[1]} · ${(LOOKS.find(l => l[0] === c.look) || ["", "Pambahay"])[1]}${c.acc ? " · " + (LOOKS.find(l => l[0] === c.acc) || ["", ""])[1] : ""}</p>
      ${premium() ? "" : `<p class="muted small">${lockIcon} Free: all skin tones, 3 hairstyles, 2 outfits and the cat. Earn rewards in Hagdan, or go Premium for everything.</p>`}
    </section>
    <section class="card span8">
      <nav class="tabs inner">${AKO_TABS.map(([id, n]) => `<button class="${akoTab === id ? "on" : ""}" data-act="ako-tab" data-t="${id}">${n}</button>`).join("")}</nav>
      <div class="tiles">${body}</div>
    </section>
  </div>`;
};
on("ako-tab", el => { akoTab = el.dataset.t; refresh(); });
on("ako-pick", el => {
  const k = el.dataset.k, id = el.dataset.id;
  if (k === "tone") { S.char.tone = +id; save(); sfx("pop"); return refresh(); }
  if (!canUse(k, id)) { const r = rewardFor(k, id); if (r && !earned(r)) return toast(`Locked: ${esc(r.how)} to earn this${r.free ? "" : " (Premium)"}.`, "action-lock"); return upsell("This item"); }
  if (k === "acc" || (k === "look" && id.startsWith("accessory-"))) { S.char.acc = id === "none" || S.char.acc === id ? "" : id; S.char.preset = ""; save(); sfx("pop"); return refresh(); }
  const field = { hair: "hair", face: "face", look: "look", pet: "pet", pose: "pose" }[k];
  S.char[field] = id; S.char.preset = ""; if (k === "face") S.char.expr = ""; save(); sfx("pop"); refresh();
});
const presetLocked = p => Object.entries(p).some(([k, v]) => !canUse(k, v));
on("ako-preset", el => {
  const p = PRESETS.find(x => x[0] === el.dataset.id), skipped = [];
  for (const [k, v] of Object.entries(p[2])) { if (canUse(k, v)) S.char[k] = v; else skipped.push(k === "look" ? "outfit" : k); }
  S.char.preset = p[0]; save(); sfx("pop"); refresh();
  if (skipped.length) toast(`Your ${skipped.join(" and ")} stayed the same: the ${p[1]} ${skipped.join(" and ")} is Premium.`, "action-lock");
});
on("ako-expr", el => { if (el.dataset.id && !gate("Choosing an expression")) return; S.char.expr = el.dataset.id; save(); refresh(); });
