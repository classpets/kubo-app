/* ============================================================
   KUBO 2027 · verse of the day (optional, Settings → Verse)
   King James Version, which is in the public domain.
   One verse a day, the same all day.
   ============================================================ */
const VERSES = [
  ["Jeremiah 29:11", "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end."],
  ["Philippians 4:13", "I can do all things through Christ which strengtheneth me."],
  ["Proverbs 3:5", "Trust in the LORD with all thine heart; and lean not unto thine own understanding."],
  ["Psalm 46:1", "God is our refuge and strength, a very present help in trouble."],
  ["Isaiah 41:10", "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee."],
  ["Matthew 11:28", "Come unto me, all ye that labour and are heavy laden, and I will give you rest."],
  ["Psalm 23:1", "The LORD is my shepherd; I shall not want."],
  ["Joshua 1:9", "Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest."],
  ["Romans 8:28", "And we know that all things work together for good to them that love God, to them who are the called according to his purpose."],
  ["Proverbs 16:3", "Commit thy works unto the LORD, and thy thoughts shall be established."],
  ["Psalm 118:24", "This is the day which the LORD hath made; we will rejoice and be glad in it."],
  ["Lamentations 3:22–23", "His compassions fail not. They are new every morning: great is thy faithfulness."],
  ["Philippians 4:6", "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God."],
  ["1 Peter 5:7", "Casting all your care upon him; for he careth for you."],
  ["Isaiah 40:31", "They that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint."],
  ["Psalm 37:5", "Commit thy way unto the LORD; trust also in him; and he shall bring it to pass."],
  ["Galatians 6:9", "And let us not be weary in well doing: for in due season we shall reap, if we faint not."],
  ["Psalm 127:1", "Except the LORD build the house, they labour in vain that build it."],
  ["Proverbs 24:3", "Through wisdom is an house builded; and by understanding it is established."],
  ["Matthew 6:34", "Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself."],
  ["Psalm 121:1–2", "I will lift up mine eyes unto the hills, from whence cometh my help. My help cometh from the LORD, which made heaven and earth."],
  ["2 Corinthians 9:7", "Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver."],
  ["Hebrews 13:5", "Be content with such things as ye have: for he hath said, I will never leave thee, nor forsake thee."],
  ["Psalm 90:12", "So teach us to number our days, that we may apply our hearts unto wisdom."],
  ["Colossians 3:23", "And whatsoever ye do, do it heartily, as to the Lord, and not unto men."],
  ["Numbers 6:24", "The LORD bless thee, and keep thee."],
  ["Psalm 4:8", "I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety."],
  ["Proverbs 13:11", "Wealth gotten by vanity shall be diminished: but he that gathereth by labour shall increase."],
  ["John 14:27", "Peace I leave with you, my peace I give unto you. Let not your heart be troubled, neither let it be afraid."],
  ["Ecclesiastes 3:1", "To every thing there is a season, and a time to every purpose under the heaven."],
  ["Proverbs 21:5", "The thoughts of the diligent tend only to plenteousness; but of every one that is hasty only to want."]
];
function verseToday() { const d = toDate(today()), start = new Date(d.getFullYear(), 0, 1); return VERSES[Math.round((d - start) / 864e5) % VERSES.length]; }

/* A little jeepney for the ride home */
const JEEP_SVG = `<svg viewBox="0 0 120 60" aria-hidden="true"><rect x="8" y="16" width="96" height="28" rx="6" fill="#D6453D" stroke="#1d1d1b" stroke-width="3"/><rect x="18" y="8" width="76" height="10" rx="4" fill="#F2B33D" stroke="#1d1d1b" stroke-width="3"/><rect x="16" y="22" width="14" height="10" rx="2" fill="#cfe8f7" stroke="#1d1d1b" stroke-width="2"/><rect x="34" y="22" width="14" height="10" rx="2" fill="#cfe8f7" stroke="#1d1d1b" stroke-width="2"/><rect x="52" y="22" width="14" height="10" rx="2" fill="#cfe8f7" stroke="#1d1d1b" stroke-width="2"/><rect x="70" y="22" width="14" height="10" rx="2" fill="#cfe8f7" stroke="#1d1d1b" stroke-width="2"/><path d="M104 24 h10 v18 h-10z" fill="#9ab0bd" stroke="#1d1d1b" stroke-width="3"/><rect x="8" y="36" width="96" height="4" fill="#F2B33D"/><circle cx="30" cy="46" r="8" fill="#333" stroke="#1d1d1b" stroke-width="3"/><circle cx="86" cy="46" r="8" fill="#333" stroke="#1d1d1b" stroke-width="3"/><circle cx="30" cy="46" r="3" fill="#ccc"/><circle cx="86" cy="46" r="3" fill="#ccc"/><path d="M50 6 l6 -5 l6 5" fill="none" stroke="#F2B33D" stroke-width="3"/></svg>`;

/* Opening screen: a moment of loading, the verse, then a jeepney ride to the dashboard */
function verseSplash() {
  if (!S.settings.verse || !S.profile.onboarded || window.__verseShown) return;
  window.__verseShown = true;
  const [ref, text] = verseToday(), el = document.createElement("div");
  el.id = "versesplash"; el.className = "vsplash";
  el.innerHTML = `<div class="vcard">${img("logo-icon", "vlogo", "")}<div class="vload"><i></i><i></i><i></i></div>
    <div class="vbody" hidden><p class="vlabel">Verse of the day</p><blockquote>“${esc(text)}”</blockquote><p class="vref">${esc(ref)} (KJV)</p>
    <button class="btn big" data-act="verse-go">Tara na sa kubo ko</button></div>
    <div class="vride" hidden><div class="road"><div class="jeep">${JEEP_SVG}</div></div><p class="muted small">Byahe pauwi…</p></div></div>`;
  document.body.appendChild(el);
  setTimeout(() => { el.querySelector(".vload").hidden = true; el.querySelector(".vbody").hidden = false; el.classList.add("show"); }, 900);
}
on("verse-go", () => {
  const el = $("#versesplash"); if (!el) return;
  el.querySelector(".vbody").hidden = true; el.querySelector(".vride").hidden = false; el.classList.add("riding");
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 400); }, 1800);
});
