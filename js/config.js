/* ============================================================
   KUBO 2027 · settings you can change without coding
   Change a value, save, re-upload, then bump VERSION in sw.js.
   ============================================================ */
window.KUBO = {
  brand: "Kubo 2027",
  year: 2027,
  tagline: "Build your home while you build your life.",
  taglineFil: "Kahit malayo, may binubuo.",
  creator: "Kaye",
  instagram: "https://instagram.com/kayeinbkk",
  instagramHandle: "@kayeinbkk",

  // Where "Get Premium" sends people (Gumroad / Payhip / GCash form).
  buyUrl: "https://instagram.com/kayeinbkk",

  // Prices shown on the Premium screen. One-time payment, valid for all of 2027.
  plans: {
    pro:  { name: "Premium",      price: "₱199", abroad: "US$4" },
    plus: { name: "Premium Plus", price: "₱299", abroad: "US$6" }
  },

  // License keys. Keep these salts secret and identical to keygen.html.
  // Premium key: KUBO-AB12-CD34-XXXX   Premium Plus key: KPLUS-AB12-CD34-XXXX
  keys: {
    pro:  { prefix: "KUBO",  salt: "kubo-pro-002a7585be42d597" },
    plus: { prefix: "KPLUS", salt: "kubo-plus-e7533566ff3a5624" }
  },

  // ---- What the FREE version gets. Premium is unlimited. ----
  free: {
    tasksPerDay: 5,      // Kusina tasks per day
    eventsPerMonth: 10,  // Sala events per month
    notes: 3,            // Sala notes
    habits: 3,           // Kwarto habits
    jars: 1,             // Baul savings jars
    bills: 2,            // Baul bills
    hair: ["hair-short-tousled", "hair-bob", "hair-ponytail"],
    outfits: ["body", "outfit-teen-casual", "outfit-office-worker"],
    pets: ["cat"],
    faces: ["face-happy", "face-lashes"],
    poses: ["pose-standing", "pose-waving"]
  },

  // Check-ins needed to finish one month's part of the kubo
  checkinsPerMonth: 20
};
