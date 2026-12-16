/* ============================================================
   KUBO 2027 · languages
   Kubo is written in Taglish (the default). Choosing English
   swaps every Tagalog phrase on screen for English, using the
   word list in lang-en.js. Room names (Kusina, Sala, Kwarto,
   Baul, Hagdan) stay as names in both languages.
   Free and Premium both get every language.
   ============================================================ */
const LANGS = [["tl", "Taglish"], ["en", "English"]];
const T_EN = window.KUBO_EN || { exact: {}, patterns: [], words: {} };
const T_WORDS = new RegExp("(^|[^\\p{L}])(" + Object.keys(T_EN.words || {}).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?=$|[^\\p{L}])", "gu");
const tKey = s => s.replace(/\s+/g, " ").trim();
function tr(s, exactOnly) {
  const k = tKey(s); if (!k) return null;
  if (T_EN.exact[k] != null) return T_EN.exact[k];
  if (exactOnly) return null;
  for (const [re, to] of T_EN.patterns) if (re.test(k)) return k.replace(re, to);
  const w = k.replace(T_WORDS, (m, pre, word) => pre + T_EN.words[word]);
  return w !== k ? w : null;
}
function translateNode(root) {
  if (!S || S.settings.lang !== "en" || !root) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName) || n.parentNode.isContentEditable ? 2 : 1 });
  const nodes = []; if (root.nodeType === 3) nodes.push(root); else while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest("[data-user], .tname, .note, .hname, .evlist b, .bt b, .txns b, .jar b, .rung span, input, option[data-user]")) continue; const t = tr(n.nodeValue, !!(n.parentNode && n.parentNode.closest && n.parentNode.closest("[data-u]"))); if (t != null) { const lead = n.nodeValue.match(/^\s*/)[0], trail = n.nodeValue.match(/\s*$/)[0]; n.nodeValue = lead + t + trail; } }
  if (root.querySelectorAll) for (const el of root.querySelectorAll("[placeholder],[aria-label],[title]")) for (const a of ["placeholder", "aria-label", "title"]) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t != null) el.setAttribute(a, t); } }
}
new MutationObserver(ms => { if (!S || S.settings.lang !== "en") return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) translateNode(n); })
  .observe(document.documentElement, { childList: true, subtree: true });
on("set-lang", el => { S.settings.lang = el.dataset.id; document.documentElement.lang = S.settings.lang === "en" ? "en" : "fil"; save(); sfx("tap"); render(); });
