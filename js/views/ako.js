/* ============================================================
   AKO · character customization
   ============================================================ */
let akoTab = "look";
const AKO_TABS = [["look", "Babae o lalaki"], ["tone", "Kulay ng balat"], ["hair", "Buhok"], ["face", "Mukha"], ["outfit", "Damit"], ["acc", "Accessories"], ["expr", "Expression"], ["pet", "Alaga"]];
function tile(kind, id, label, art, on) {
  const ok = canUse(kind, id), why = ok ? "" : lockReason(kind, id);
  return `<button class="tile ${on ? "on" : ""} ${ok ? "" : "locked"}" data-act="ako-pick" data-k="${kind}" data-id="${id}" aria-pressed="${on}" title="${esc(why)}">
    <span class="tart">${art}</span><b>${esc(label)}</b>${ok ? "" : `<small>${lockIcon}${esc(why)}</small>`}</button>`;
}
VIEWS.ako = () => {
  const c = S.char, g = gender(), outfits = LOOKS.filter(l => !l[0].startsWith("accessory-")), accs = LOOKS.filter(l => l[0].startsWith("accessory-"));
  const freeOut = outfits.filter(([id]) => canUse("look", id)), paidOut = outfits.filter(([id]) => !canUse("look", id));
  let body = "";
  if (akoTab === "look") body = GENDERS.map(([id, label, p]) => `<button class="tile ${g === id ? "on" : ""}" data-act="ako-gender" data-id="${id}" aria-pressed="${g === id}"><span class="tart">${charImg({ hair: g === id ? c.hair : p.hair, face: g === id ? c.face : p.face }, "tchar")}</span><b>${label}</b></button>`).join("") + `<p class="muted small full">This picks which hairstyles you see. Every outfit, face and accessory works with both.</p>`;
  if (akoTab === "tone") body = TONES.map((t, i) => `<button class="tile ${c.tone === i ? "on" : ""}" data-act="ako-pick" data-k="tone" data-id="${i}"><span class="tart">${charImg({ tone: i, fig: "body" }, "tchar")}</span><b>${TONE_NAMES[i]}</b></button>`).join("");
  if (akoTab === "hair") body = GENDER_HAIR[g].map(id => tile("hair", id, (HAIRS.find(h => h[0] === id) || ["", id])[1], id === "none" ? img("face-shape-round", "") : img(id, ""), c.hair === id)).join("");
  if (akoTab === "face") body = FACES.map(([id, n]) => tile("face", id, n, img(id, ""), c.face === id)).join("");
  if (akoTab === "outfit") body = [...freeOut, ...paidOut].map(([id, n]) => tile("look", id, n, img(id === "body" ? "skin" + (c.tone + 1) : id, ""), c.look === id)).join("");
  if (akoTab === "acc") body = tile("acc", "none", "Wala", img("action-clear", ""), !c.acc) + accs.map(([id, n]) => HATS.includes(c.look) && HEADWEAR.includes(id) ? `<button class="tile locked" data-act="ako-pick" data-k="look" data-id="${id}"><span class="tart">${img(id, "")}</span><b>${esc(n)}</b><small>May sombrero na ang damit mo</small></button>` : tile("look", id, n, img(id, ""), c.acc === id)).join("") + `<p class="muted small full">Accessories go on top of any outfit. Tap one to wear it, tap Wala to take it off.${HATS.includes(c.look) ? " Your outfit already has its own hat, so the Salakot and Korona wait until you pick another outfit." : ""}</p>`;
  if (akoTab === "expr") body = EXPRESSIONS.map(([id, n]) => `<button class="tile ${(c.expr || "") === id ? "on" : ""}" data-act="ako-expr" data-id="${id}"><span class="tart">${id ? charImg({ face: id, head: true }, "tchar head") : img("action-today", "")}</span><b>${n}</b></button>`).join("");
  if (akoTab === "pet") body = PETS.map(([id, n]) => tile("pet", id, n, id === "none" ? img("action-clear", "") : img(id + "-happy", ""), c.pet === id)).join("") + `<p class="muted small full">Your pet stays with you on the dashboard.</p>`;
  return `
  <div class="grid ako-grid">
    <section class="card span4 akoprev">
      <div class="stage plain">${charImg({}, "bigchar")}${petImg("pet")}</div>
      <h1>${u(S.profile.name || "Ako")}</h1>
      <p class="muted">${GENDERS.find(x => x[0] === g)[1]} · ${TONE_NAMES[c.tone]} · ${(HAIRS.find(h => h[0] === c.hair) || ["", "—"])[1]} · ${(LOOKS.find(l => l[0] === c.look) || ["", "Pambahay"])[1]}${c.acc ? " · " + (LOOKS.find(l => l[0] === c.acc) || ["", ""])[1] : ""}</p>
      ${premium() ? "" : `<p class="muted small">${lockIcon} Free: all skin tones, 4 hairstyles, ${C.free.outfits.length - 1} work outfits, every expression and every pet. Earn accessories in Hagdan, or go Premium for everything.</p>`}
    </section>
    <section class="card span8">
      <nav class="tabs inner">${AKO_TABS.map(([id, n]) => `<button class="${akoTab === id ? "on" : ""}" data-act="ako-tab" data-t="${id}">${n}</button>`).join("")}</nav>
      <div class="tiles">${body}</div>
    </section>
  </div>`;
};
on("ako-tab", el => { akoTab = el.dataset.t; refresh(); });
on("ako-gender", el => { setGender(el.dataset.id); save(); sfx("pop"); refresh(); });
on("ako-pick", el => {
  const k = el.dataset.k, id = el.dataset.id;
  if (k === "tone") { S.char.tone = +id; save(); sfx("pop"); return refresh(); }
  if (!canUse(k, id)) { const r = rewardFor(k, id); if (r && !earned(r)) return toast(`Locked: ${esc(r.how)} to earn this${r.free ? "" : " (Premium)"}.`, "action-lock"); return upsell("This item"); }
  if (HEADWEAR.includes(id) && HATS.includes(S.char.look)) return toast(`Your ${(LOOKS.find(l => l[0] === S.char.look) || ["", "outfit"])[1]} outfit has its own hat. Pick another outfit first to wear this.`, "action-lock");
  if (k === "look" && HATS.includes(id) && HEADWEAR.includes(S.char.acc)) { S.char.acc = ""; toast("This outfit has its own hat, so I took off your hat accessory."); }
  if (k === "acc" || (k === "look" && id.startsWith("accessory-"))) { S.char.acc = id === "none" || S.char.acc === id ? "" : id; save(); sfx("pop"); return refresh(); }
  const field = { hair: "hair", face: "face", look: "look", pet: "pet" }[k];
  S.char[field] = id; if (k === "face") S.char.expr = ""; save(); sfx("pop"); refresh();
});
on("ako-expr", el => { S.char.expr = el.dataset.id; save(); sfx("pop"); refresh(); });
