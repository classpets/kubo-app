/* ============================================================
   KUBO 2027 · the character
   Builds the companion from Kaye's art in the browser:
   the outfit or pose, recoloured to the chosen skin tone,
   then the face, then the hair on top.
   ============================================================ */
const TONES = [[246, 198, 162], [228, 168, 114], [228, 162, 108], [222, 156, 84], [210, 138, 66], [192, 120, 66], [160, 96, 56]];
const TONE_NAMES = ["Kayumangging-puti", "Light", "Light medium", "Kayumanggi", "Tan", "Morena", "Deep"];
const LOOKS = [
  ["body", "Pambahay"], ["outfit-teen-casual", "Teen casual"], ["outfit-office-worker", "Office"], ["outfit-casual-shoulder-bag", "Lakad"],
  ["outfit-student-uniform", "Estudyante"], ["outfit-nurse", "Nurse"], ["outfit-call-center-agent", "Call center"], ["outfit-seafarer", "Seafarer"],
  ["outfit-chef", "Chef"], ["outfit-construction-worker", "Construction"], ["outfit-housekeeper", "Housekeeper"], ["outfit-vendor-apron", "Tindera"],
  ["outfit-barong-tagalog", "Barong"], ["outfit-filipiniana", "Filipiniana"],
  ["accessory-salakot-hat", "Salakot"], ["accessory-sampaguita-garland", "Sampaguita"], ["accessory-bayong-bag", "Bayong"], ["accessory-piggy-bank", "Alkansya buddy"], ["accessory-parol-lantern", "Parol"], ["accessory-crown", "Korona"]
];
/* Hairstyles shown for each gender. The first 4 of each are free (see config.js). */
const GENDER_HAIR = {
  girl: ["hair-bob", "hair-ponytail", "hair-long-straight", "hair-bun", "hair-long-wavy", "hair-curly", "hijab", "none"],
  boy: ["hair-short-tousled", "hair-short-side-swept", "hair-buzz-cut", "hair-curly"]
};
const HAIRS = [["none", "Kalbo"], ["hair-short-tousled", "Gulo-gulo"], ["hair-bob", "Bob"], ["hair-ponytail", "Ponytail"], ["hair-buzz-cut", "Semi-kal"], ["hair-short-side-swept", "Side swept"], ["hair-bun", "Bun"], ["hair-long-straight", "Mahaba"], ["hair-long-wavy", "Wavy"], ["hair-curly", "Kulot"], ["hijab", "Hijab"]];
const FACES = [["face-happy", "Masaya"], ["face-lashes", "Lashes"], ["face-freckles", "Pekas"], ["face-beauty-mark", "Nunal"], ["face-round-glasses", "Bilog na salamin"], ["face-square-glasses", "Square na salamin"], ["face-smiling-eyes-closed", "Ngiting pikit"]];
const EXPRESSIONS = [["", "Same as my face"], ["face-happy", "Masaya"], ["ex-excited", "Excited"], ["ex-laughing", "Tawa"], ["ex-starry-eyed", "Starry"], ["face-calm", "Kalmado"], ["ex-stressed", "Stressed"], ["ex-sad-teary", "Malungkot"], ["ex-sleeping", "Tulog"]];
const PETS = [["none", "Wala"], ["cat", "Pusa"], ["dog", "Aso"], ["carabao", "Kalabaw"], ["rooster", "Manok"], ["tarsier", "Tarsier"]];
const GENDERS = [
  ["girl", "Babae", { hair: "hair-long-straight", face: "face-lashes" }],
  ["boy", "Lalaki", { hair: "hair-short-side-swept", face: "face-happy" }]
];
const gender = () => S.char.gender === "boy" ? "boy" : "girl";
/* Pick a gender: keep the hair and face if they still fit, otherwise use that gender's starting look */
function setGender(g) {
  const G = GENDERS.find(x => x[0] === g) || GENDERS[0];
  S.char.gender = G[0];
  if (G[0] === "boy" && GIRL_ONLY.includes(S.char.look)) S.char.look = "body";
  if (!GENDER_HAIR[G[0]].includes(S.char.hair) || !canUse("hair", S.char.hair)) S.char.hair = G[2].hair;
  if (!S.char.face || S.char.face === GENDERS.find(x => x[0] !== G[0])[2].face) S.char.face = G[2].face;
}
const HEADWEAR = ["accessory-salakot-hat", "accessory-crown"];
const HATS = ["accessory-salakot-hat", "outfit-chef", "outfit-seafarer", "outfit-construction-worker", "outfit-call-center-agent"];

/* Who can wear what: free list in config, earned rewards marked free, or Premium */
function rewardFor(kind, item) { return REWARDS.find(r => r.kind === kind && r.item === item); }
const GIRL_ONLY = ["outfit-office-worker", "outfit-housekeeper", "outfit-filipiniana", "outfit-student-uniform"];
const BOY_FREE = ["outfit-chef", "outfit-barong-tagalog"]; // so boys also get 6 free work outfits
const looksFor = g => LOOKS.filter(([id]) => !id.startsWith("accessory-") && !(g === "boy" && GIRL_ONLY.includes(id)));
function canUse(kind, item) {
  if (item === "none" || item === "" || kind === "expr") return true;
  const F = C.free;
  const list = { hair: (F.hair[gender()] || []), look: F.outfits, pet: F.pets, face: F.faces }[kind] || [];
  if (list.includes(item)) return true;
  if (kind === "look" && gender() === "boy" && BOY_FREE.includes(item)) return true;
  if (premium()) { const r = rewardFor(kind, item); return !r || earned(r); }
  const r = rewardFor(kind, item); return !!(r && r.free && earned(r));
}
function lockReason(kind, item) {
  const r = rewardFor(kind, item);
  if (r && !earned(r)) return `Reward: ${r.how}` + (r.free ? "" : " · Premium");
  return "Premium";
}

/* ---------- image compositing ---------- */
const imgCache = {}, charCache = {};
const cleanCache = {};
function cleanHair(hi, n) {
  if (cleanCache[n]) return cleanCache[n];
  const c = document.createElement("canvas"); c.width = hi.width; c.height = hi.height; const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(hi, 0, 0); defringe(x, hi.width, hi.height, 5);
  // hair is dark: any pale, greyish pixel still touching the see-through edge is leftover sticker outline
  const d = x.getImageData(0, 0, hi.width, hi.height), p = d.data, w = hi.width, W4 = w * 4;
  for (let k = 0; k < 4; k++) {
    const kill = [];
    for (let y = 1; y < hi.height - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
      const i = y * W4 + xx * 4; if (p[i + 3] < 30) continue;
      const mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]);
      if ((p[i] + p[i + 1] + p[i + 2]) / 3 < 140 || mx - mn > 70) continue;
      if (p[i - 1] < 40 || p[i + 7] < 40 || p[i - W4 + 3] < 40 || p[i + W4 + 3] < 40) kill.push(i);
    }
    if (!kill.length) break; for (const i of kill) p[i + 3] = 0;
  }
  x.putImageData(d, 0, 0); return cleanCache[n] = c;
}
function loadArt(n) {
  if (!imgCache[n]) imgCache[n] = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = `img/${n}.webp`; });
  return imgCache[n];
}
const isGrey = (r, g, b, a) => a > 0 && Math.max(r, g, b) - Math.min(r, g, b) <= 30 && (r + g + b) / 3 > 150 && (r + g + b) / 3 < 235;
const isPeach = (r, g, b, a) => a > 0 && r > 215 && g > 150 && g < 220 && b > 100 && b < 185 && r - b > 55;
function recolorPx(ctx, w, h, test, base, tone) {
  const d = ctx.getImageData(0, 0, w, h), p = d.data;
  if (test !== isGrey) {
    for (let i = 0; i < p.length; i += 4) if (test(p[i], p[i + 1], p[i + 2], p[i + 3])) {
      p[i] = Math.min(255, tone[0] * p[i] / base[0]); p[i + 1] = Math.min(255, tone[1] * p[i + 1] / base[1]); p[i + 2] = Math.min(255, tone[2] * p[i + 2] / base[2]);
    }
    return ctx.putImageData(d, 0, 0);
  }
  // Grey outfit drawings: skin is light grey, but so are white shirts and shoes, and the art is a little noisy.
  // Pixel by pixel that left white specks in the neck and skin-coloured specks on white shoes.
  // So group the light areas between outlines, and recolour an area only if it is mostly skin grey.
  const N = w * h, light = new Uint8Array(N), seen = new Uint8Array(N), bl = (base[0] + base[1] + base[2]) / 3;
  for (let k = 0; k < N; k++) {
    const i = k * 4, mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]);
    if (p[i + 3] > 100 && (p[i] + p[i + 1] + p[i + 2]) / 3 > 140 && mx - mn <= 42) light[k] = 1;
  }
  // flood each light area, joining only neighbours of a similar colour, so grey skin and a white collar split apart
  // skin grey is a little warm (red over blue); white cloth is brighter
  const skinish = (r, g, b) => { const m = (r + g + b) / 3; return m > 150 && m < 228 && r >= b && r - b <= 40 && g - b <= 16; }; // cream cloth is yellower (green well over blue)
  const comp = new Int32Array(N).fill(-1), areas = [], stack = [];
  const near = (i, j) => Math.abs(p[i] - p[j]) + Math.abs(p[i + 1] - p[j + 1]) + Math.abs(p[i + 2] - p[j + 2]) < 40;
  for (let k0 = 0; k0 < N; k0++) {
    if (!light[k0] || seen[k0]) continue;
    const id = areas.length, area = []; let skinPx = 0; stack.push(k0); seen[k0] = 1;
    while (stack.length) {
      const k = stack.pop(), i = k * 4; area.push(k); comp[k] = id;
      if (skinish(p[i], p[i + 1], p[i + 2])) skinPx++;
      const x = k % w;
      for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (n >= 0 && n < N && light[n] && !seen[n] && near(i, n * 4)) { seen[n] = 1; stack.push(n); }
    }
    areas.push({ area, skin: skinPx / area.length >= .5 });
  }
  // small specks take the side of what surrounds them
  for (const A of areas) {
    if (A.area.length > 40) continue; let sk = 0, other = 0;
    for (const k of A.area) { const x = k % w; for (const n of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (n >= 0 && n < N && comp[n] !== comp[k]) { if (comp[n] >= 0 && areas[comp[n]].skin) sk++; else if (light[n]) other++; } }
    if (sk > other) A.skin = true; else if (other > sk) A.skin = false;
  }
  for (const A of areas) if (A.skin) for (const k of A.area) {
    const i = k * 4, f = Math.min(1.05, ((p[i] + p[i + 1] + p[i + 2]) / 3) / bl);
    p[i] = Math.min(255, tone[0] * f); p[i + 1] = Math.min(255, tone[1] * f); p[i + 2] = Math.min(255, tone[2] * f);
  }
  ctx.putImageData(d, 0, 0);
}
/* The art has a light "sticker" outline around each piece. Stacked pieces (hair over body) show it as pale lines,
   so peel off light, greyish pixels that touch the transparent edge, a few pixels deep. */
function defringe(c, w, h, passes = 4) { if (window.NODEF) return;
  const d = c.getImageData(0, 0, w, h), p = d.data, W4 = w * 4;
  for (let k = 0; k < passes; k++) {
    const kill = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * W4 + x * 4; if (!p[i + 3]) continue;
      const mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]);
      if (mn < 170 || mx - mn > 50) continue;
      if (p[i - 1] < 60 || p[i + 7] < 60 || p[i - W4 + 3] < 60 || p[i + W4 + 3] < 60) kill.push(i);
    }
    if (!kill.length) break; for (const i of kill) p[i + 3] = 0;
  }
  c.putImageData(d, 0, 0);
}
/* The face drawings leave a pale sliver between each ear and the head: paint it skin. Only the outer sides
   of the face box are touched, so eye shine and glasses stay white. */
function earFill(c, w, h, box, tone) {
  const [bx0, by0, bx1, by1] = box, cx = (bx0 + bx1) / 2, half = (bx1 - bx0) / 2, d = c.getImageData(0, 0, w, h), p = d.data;
  for (let y = Math.max(0, by0); y < Math.min(h, by1); y++) for (let x = 0; x < w; x++) {
    if (Math.abs(x - cx) < half * .72) continue;
    const i = (y * w + x) * 4; if (p[i + 3] < 120) continue;
    const mx = Math.max(p[i], p[i + 1], p[i + 2]), mn = Math.min(p[i], p[i + 1], p[i + 2]);
    if (mn > 175 && mx - mn < 65 && mx > 215) { p[i] = tone[0]; p[i + 1] = tone[1]; p[i + 2] = tone[2]; }
  }
  c.putImageData(d, 0, 0);
}
/* Little see-through holes left where pieces meet (inside the ears, at a hair parting): fill each hole that
   the outside can't reach with the colour around it (skin at the ears, hair at the parting). */
function fillHeadHoles(ctx, w, h, hb) {
  const y0 = Math.max(0, Math.floor(hb.headCy - hb.headH * .75)), y1 = Math.min(h, Math.ceil(hb.headCy + hb.headH * .6));
  const x0 = Math.max(0, Math.floor(hb.headCx - hb.headH)), x1 = Math.min(w, Math.ceil(hb.headCx + hb.headH));
  const W = x1 - x0, H = y1 - y0; if (W < 4 || H < 4) return;
  const d = ctx.getImageData(x0, y0, W, H), p = d.data, N = W * H, open = new Uint8Array(N), out = new Uint8Array(N), st = [];
  for (let k = 0; k < N; k++) if (p[k * 4 + 3] < 140) open[k] = 1;
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { const k = y * W + x; if (open[k] && !out[k]) { out[k] = 1; st.push(k); } }
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { const k = y * W + x; if (open[k] && !out[k]) { out[k] = 1; st.push(k); } }
  const nb = k => { const x = k % W; return [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W]; };
  while (st.length) { const k = st.pop(); for (const n of nb(k)) if (n >= 0 && n < N && open[n] && !out[n]) { out[n] = 1; st.push(n); } }
  const done = new Uint8Array(N);
  for (let k0 = 0; k0 < N; k0++) {
    if (!open[k0] || out[k0] || done[k0]) continue;
    const hole = [k0]; done[k0] = 1; let r = 0, g = 0, b = 0, c = 0;
    for (let j = 0; j < hole.length; j++) for (const n of nb(hole[j])) {
      if (n < 0 || n >= N) continue;
      if (open[n]) { if (!out[n] && !done[n]) { done[n] = 1; hole.push(n); } continue; }
      const i = n * 4; if ((p[i] + p[i + 1] + p[i + 2]) / 3 < 150) continue; // outlines and hair don't count r += p[i]; g += p[i + 1]; b += p[i + 2]; c++;
    }
    if (hole.length > hb.headH * hb.headH * .05) continue; // only small holes
    let cy = 0; for (const k of hole) cy += Math.floor(k / W); cy = y0 + cy / hole.length;
    if (hb.hair && cy < hb.headCy - hb.headH * .3) { const hc = parseInt(hb.hair.slice(1), 16); [r, g, b] = [hc >> 16, (hc >> 8) & 255, hc & 255]; } // above the forehead: hair
    else if (c) { r /= c; g /= c; b /= c; } else [r, g, b] = hb.tone; // ringed by outline only (inside an ear): skin
    for (const k of hole) { const i = k * 4; p[i] = r; p[i + 1] = g; p[i + 2] = b; p[i + 3] = 255; }
  }
  ctx.putImageData(d, x0, y0);
}
/* Boys' home clothes: the drawing's cream top and shorts become a blue t-shirt and dark shorts, so it doesn't read as a girl's crop top */
function boyHomeClothes(c, w, h) {
  const d = c.getImageData(0, 0, w, h), p = d.data;
  for (let y = Math.floor(h * .33); y < Math.floor(h * .66); y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (p[i + 3] < 100) continue;
    const r = p[i], g = p[i + 1], b = p[i + 2], m = (r + g + b) / 3;
    if (m < 170 || r - b > 70 || r < b) continue; // cream cloth only: not skin (much redder), not outline
    let edge = false; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || p[(yy * w + xx) * 4 + 3] < 100) edge = true; }
    if (edge) continue; // the pale sticker border around the figure stays (it is peeled off later)
    const f = m / 235, shirt = y < h * .535;
    const col = shirt ? [86, 140, 210] : [70, 78, 96];
    p[i] = col[0] * f; p[i + 1] = col[1] * f; p[i + 2] = col[2] * f;
  }
  c.putImageData(d, 0, 0);
}
/* Main colour of a hairstyle (average of its darker pixels), used to fill the scalp behind the face */
const hairTint = {};
function hairColor(hi, n) {
  if (hairTint[n]) return hairTint[n];
  let r = 0, g = 0, b = 0, k = 0;
  try {
    const c = document.createElement("canvas"); c.width = hi.width; c.height = hi.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(hi, 0, 0);
    const p = x.getImageData(0, 0, c.width, c.height).data;
    for (let i = 0; i < p.length; i += 16) { const l = p[i] + p[i + 1] + p[i + 2]; if (p[i + 3] > 200 && l > 90 && l < 420) { r += p[i]; g += p[i + 1]; b += p[i + 2]; k++; } }
  } catch (e) { }
  return hairTint[n] = k ? `rgb(${r / k | 0},${g / k | 0},${b / k | 0})` : "#4a2c1a";
}
/* Poses drawn with their own face: we only recolour the skin */
const SELF_FACE = ["pose-panic-with-tabo", "pose-relief-with-receipt", "pose-brownout-with-candle"];
/* Every character is drawn on a frame with the same margins, so sizes match from pose to pose */
/* Climbing poses draw the head off to the left of the body: move the head over the neck (share of head width) */
const HEAD_SHIFT = { "pose-climbing-ladder-1": .22, "pose-climbing-ladder-2": .22 };
const FRAME = { top: .3, side: .6 }; // top room fits the tallest hair (bun, ponytail) and the crown
function charKey(o) { return [o.fig, o.face, o.hair, o.tone, o.acc || "", o.head ? "h" : "", o.boy ? "b" : ""].join("|"); }
/* Returns a data URL (or, where pixels can't be read, a canvas) of the finished character. opts: {fig, face, hair, tone} */
async function drawChar(opts, plain) {
  const key = charKey(opts) + (plain ? "|p" : "");
  if (charCache[key]) return charCache[key];
  const M = window.ART_META, tone = TONES[opts.tone] || TONES[3];
  const recolor = plain ? () => {} : recolorPx;
  const fig = opts.fig === "body" || /^skin\d/.test(opts.fig) ? "skin1" : opts.fig;
  let fm = M.fig[fig];
  try {
    const fi = await loadArt(fig);
    const padTop = Math.round(fi.height * FRAME.top), padX = Math.round(fi.width * FRAME.side);
    let cv = document.createElement("canvas"), headBox = null; cv.width = fi.width + padX * 2; cv.height = fi.height + padTop;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    // 1. figure, recoloured to the chosen skin tone
    const f1 = document.createElement("canvas"); f1.width = fi.width; f1.height = fi.height; const c1 = f1.getContext("2d", { willReadFrequently: true });
    c1.drawImage(fi, 0, 0);
    if (fm && fm[6] === "g") recolor(c1, fi.width, fi.height, isGrey, [218, 206, 200], tone);
    else recolor(c1, fi.width, fi.height, isPeach, [250, 202, 162], tone);
    if (opts.boy && fig === "skin1") boyHomeClothes(c1, fi.width, fi.height);
    if (!plain) defringe(c1, fi.width, fi.height); // after recolouring, so light grey skin isn't mistaken for the outline
    if (fm && HEAD_SHIFT[fig]) {
      const [x0, y0, x1, y1] = fm, ecx = (x0 + x1) / 2 - 5, ecy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 13, ry = (y1 - y0) / 2 + 7, dx = Math.round((x1 - x0) * HEAD_SHIFT[fig]);
      const head = document.createElement("canvas"); head.width = f1.width; head.height = f1.height; const hc = head.getContext("2d");
      hc.beginPath(); hc.ellipse(ecx, ecy, rx, ry, 0, 0, Math.PI * 2); hc.clip(); hc.drawImage(f1, 0, 0);
      // clear the old spot, a little wider on the left so the ear that stayed behind goes too
      c1.save(); c1.beginPath(); c1.ellipse(ecx - 8, ecy, rx + 10, ry + 2, 0, 0, Math.PI * 2); c1.clip(); c1.clearRect(0, 0, f1.width, f1.height); c1.restore();
      c1.drawImage(head, dx, 0); fm = [x0 + dx, y0, x1 + dx, y1, ...fm.slice(4)];
    }
    if (fm && opts.face && !SELF_FACE.includes(fig)) {
      // take away the drawing's own head (ears and pale edge too): the face art brings its own head and ears,
      // so two sets of ears don't leave a gap. Hats and the neck stay.
      const [x0, y0, x1, y1] = fm, w = x1 - x0, h = y1 - y0;
      c1.save(); c1.beginPath(); c1.rect(0, 0, f1.width, y1 - h * (fig === "outfit-call-center-agent" ? -.02 : .12)); c1.clip();
      c1.beginPath(); c1.ellipse((x0 + x1) / 2, (y0 + y1) / 2, w * (fig === "outfit-call-center-agent" ? .98 : .8), h * .62, 0, 0, Math.PI * 2);
      if (HATS.includes(fig)) c1.rect((x0 + x1) / 2 - w * .85, 0, w * 1.7, (y0 + y1) / 2); // the outfit's own hat goes too, so the hair always sits the same way
      c1.clip(); c1.clearRect(0, 0, f1.width, f1.height); c1.restore();
    }
    ctx.drawImage(f1, padX, padTop);
    if (fm && opts.face && !SELF_FACE.includes(fig)) {
      // the head: interior of the head shape, ears left out. Hats cut the top, so width sets the size too.
      const [hx0, hy0, hx1, hy1] = fm;
      const headH = Math.max(hy1 - hy0, (hx1 - hx0) / 0.95), headCx = padX + (hx0 + hx1) / 2, headCy = padTop + hy1 - headH / 2;
      headBox = { headH, headCx, headCy, tone };
      // 2. face: its round shape is fitted to the head
      const fc = await loadArt(opts.face), fmeta = M.face[opts.face] || [0, 0, fc.width, fc.height];
      const [bx0, by0, bx1, by1] = fmeta, s = headH / (by1 - by0);
      const f2 = document.createElement("canvas"); f2.width = fc.width; f2.height = fc.height; const c2 = f2.getContext("2d", { willReadFrequently: true });
      c2.drawImage(fc, 0, 0); recolor(c2, fc.width, fc.height, isPeach, [250, 188, 138], tone); if (!plain) { defringe(c2, fc.width, fc.height); earFill(c2, fc.width, fc.height, fmeta, tone); }
      ctx.drawImage(f2, headCx - (bx0 + bx1) / 2 * s, headCy - (by0 + by1) / 2 * s, fc.width * s, fc.height * s);
      // 3. hair: the face opening matches the face width and sits on the chin line.
      //    Long hair goes behind the body; only the part around the head is drawn in front of the face.
      if (opts.hair && opts.hair !== "none") {
        const hm = M.hair[opts.hair], hatFit = false, salakot = false;
        if (hm) {
          const hi0 = await loadArt(opts.hair), hi = plain ? hi0 : cleanHair(hi0, opts.hair), s2 = headH / (hm[2] - hm[0]), chin = headCy + headH / 2;
          const hx = headCx - (hm[0] + hm[2]) / 2 * s2, hy = chin - hm[3] * s2, hw = hi.width * s2, hh = hi.height * s2;
          // Under a hat (the outfit's own, or the salakot) only the hair below the brim shows
          const brim = hatFit ? headCy - headH * .22 : salakot ? headCy - headH * .3 : -1e9;
          if (opts.hair === "hijab") {
            // a hijab wraps the head and neck: drawn whole, over the body and face, with the face showing through its opening
            const hj = document.createElement("canvas"); hj.width = hi.width; hj.height = hi.height; const hjc = hj.getContext("2d", { willReadFrequently: true });
            hjc.drawImage(hi, 0, 0); if (!plain) defringe(hjc, hi.width, hi.height, 2);
            ctx.drawImage(hj, hx, hy, hw, hh);
          } else {
          const top = document.createElement("canvas"); top.width = cv.width; top.height = cv.height; const tc = top.getContext("2d");
          tc.drawImage(cv, 0, 0); // figure + face so far
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.save(); ctx.beginPath(); ctx.rect(0, Math.max(0, brim), cv.width, cv.height); ctx.clip();
          if (opts.hair !== "hair-buzz-cut" && !hatFit) { ctx.fillStyle = hairColor(hi, opts.hair); ctx.beginPath(); ctx.ellipse(headCx, headCy - headH * .05, headH * .47, headH * .64, 0, Math.PI, Math.PI * 2); ctx.fill(); headBox.hair = ctx.fillStyle; } // scalp, so no gap shows between hairline and face
          ctx.drawImage(hi, hx, hy, hw, hh); ctx.restore(); // hair behind
          ctx.drawImage(top, 0, 0); // body and face over it
          if (!hatFit && opts.hair !== "hair-buzz-cut") {
            ctx.save(); ctx.beginPath(); ctx.rect(0, Math.max(0, brim), cv.width, cv.height); ctx.clip();
            ctx.beginPath(); ctx.ellipse(headCx, headCy - headH * .08, headH * .64, headH * .66, 0, 0, Math.PI * 2); ctx.clip();
            ctx.drawImage(hi, hx, hy, hw, hh); ctx.restore(); // hair framing the face
          }
          }
        }
      }

      // 4. accessory on top, sized and placed by matching its drawing's head to this figure's head
      const am = false; // accessories were removed in 2.5.0 // no salakot or crown over a hard hat or chef hat
      if (am) {
        const ai = await loadArt("acc-" + opts.acc.replace(/^accessory-/, "")), aH = Math.max(am[3] - am[1], (am[2] - am[0]) / 0.95), s3 = headH / aH;
        const aCx = (am[0] + am[2]) / 2, aCy = am[3] - aH / 2;
        ctx.drawImage(ai, headCx - aCx * s3, headCy - aCy * s3, ai.width * s3, ai.height * s3);
      }
    }
    if (headBox && !plain) fillHeadHoles(ctx, cv.width, cv.height, headBox);
    // small round pictures (menu, top bar): a square around the head, face in the middle
    if (opts.head && headBox) {
      const side = Math.round(headBox.headH * 1.75), t = document.createElement("canvas"); t.width = t.height = side;
      t.getContext("2d").drawImage(cv, headBox.headCx - side / 2, headBox.headCy - side * .47, side, side, 0, 0, side, side); cv = t;
    } else
    // trim empty side margins evenly so the figure stays centred
    try {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data, w = cv.width; let minX = w, maxX = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 8) { const x = (i >> 2) % w; if (x < minX) minX = x; if (x > maxX) maxX = x; }
      const c = w / 2, half = Math.ceil(Math.max(c - minX, maxX - c)) + 4;
      if (half < c) { const t = document.createElement("canvas"); t.width = half * 2; t.height = cv.height; t.getContext("2d").drawImage(cv, c - half, 0, half * 2, cv.height, 0, 0, half * 2, cv.height); cv = t; }
    } catch (e) { }
    let url;
    try { url = cv.toDataURL("image/png"); } catch (e) { url = cv; }
    charCache[key] = url; return url;
  } catch (e) {
    // Some sandboxed previews block reading pixels. Draw again without recolouring and hand back the canvas itself.
    if (!plain && e && e.name === "SecurityError") return drawChar(opts, true);
    return `img/${fig}.webp`;
  }
}
/* Older saves kept an accessory in place of the outfit: move it to its own slot */
function migrateChar() {
  if (S.char.look && S.char.look.startsWith("accessory-")) S.char.look = "body";
  S.char.acc = ""; // no more accessories
  delete S.char.pose; delete S.char.preset; // poses now only show inside the rooms
  if (!S.char.gender) S.char.gender = GENDER_HAIR.boy.slice(0, 3).includes(S.char.hair) ? "boy" : "girl";
  if (S.char.gender === "boy") { if (GIRL_ONLY.includes(S.char.look)) S.char.look = "body"; if (!GENDER_HAIR.boy.includes(S.char.hair)) S.char.hair = GENDER_HAIR.boy[0]; }
  S.char.v3 = 1;
  // Kubo used to be for OFWs only: people already set up keep their Padala and Balikbayan tabs
  if (!S.v4) { if (S.profile.onboarded) S.profile.ofw = true; S.v4 = 1; }
}
/* Pick the face for the moment: auto expression from the person's day */
function moodFace() {
  if (S.char.expr) return S.char.expr;
  const d = today(), todays = S.tasks.filter(t => t.date === d);
  if (S.restDays[d]) return "face-calm";
  if (todays.length && todays.every(t => t.done)) return "ex-starry-eyed";
  if (S.checkins[d]) return S.char.face || "face-happy";
  return S.char.face || "face-happy";
}
/* Placeholder <img> that fills itself in once drawn */
function charImg(opts = {}, cls = "char", alt = "Your Kubo character") {
  /* The face you chose shows everywhere. Only the dashboard companion (opts.mood) changes face with your day,
     and only while Expression is set to Auto. */
  const o = { fig: opts.fig || S.char.look || "body", face: opts.face || (opts.mood ? moodFace() : S.char.expr || S.char.face || "face-happy"), hair: opts.hair ?? S.char.hair, tone: opts.tone ?? S.char.tone, acc: "", head: !!opts.head, boy: (opts.gender || gender()) === "boy" };
  if (!opts.preview && !canUse("look", o.fig) && !/^pose-/.test(o.fig)) o.fig = "body"; // locked outfits still show in their own tile
  const id = "c" + uid(), hit = charCache[charKey(o)];
  if (typeof hit === "string") return `<img id="${id}" class="${cls} ready" alt="${esc(alt)}" src="${hit}">`;
  drawChar(o).then(url => {
    const el = document.getElementById(id); if (!el) return;
    if (typeof url === "string") { el.src = url; el.classList.add("ready"); return; }
    const c = document.createElement("canvas"); c.width = url.width; c.height = url.height; c.getContext("2d").drawImage(url, 0, 0);
    c.id = id; c.className = el.className + " ready"; c.setAttribute("role", "img"); c.setAttribute("aria-label", el.alt); el.replaceWith(c);
  });
  return `<img id="${id}" class="${cls}" alt="${esc(alt)}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">`;
}
const petImg = (cls = "pet", happy = true) => S.char.pet && S.char.pet !== "none" && canUse("pet", S.char.pet) ? img(`${S.char.pet}-${happy ? "happy" : "normal"}`, cls, "Your pet") : "";
