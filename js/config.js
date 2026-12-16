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

  // Premium keys live in Kaye's Google Sheet (KUBO-XXXX-XXXX-XXXX or KPLUS-XXXX-XXXX-XXXX).
  // url: the Apps Script web app address (ends in /exec). Paste it here after deploying the script.
  // publicKey: checks licences offline. It is safe to show; only the Apps Script has the matching private key.
  license: {
    url: "https://script.google.com/macros/s/AKfycbz6KMiuwq9AdVsuW1egs0qaEpEsR0uYM-yIvDHAIh6kqEznwYrwqKcMsDKPOP6puaLv/exec",
    publicKey: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxTAQ7kr+AJUE8ZSeVotPSkpPcxwKBAeBnRDuRWL94ldrS2DiE0iMze0PIVVAvssVyjoZDySIgvzSLFR5L4lzlOhNBy0aAuDSOJaAvqz/e8bhEPmarMPP0WsdZmwE+PrLHVdw3M9y7JD0X853Iyr6ytUaCaDAp++pGSq6S/60iBpjFIQXhFS2hP1+GzDbmxQ46vPEIkWFepljZg3d2i6+ZErHRezRnCVC+QR9gLrM60oStIOyGZds8CSjpBUEXB7AgCJg+Ebv7EwDr0UHAC0vBoNU+pTpMQtFkCOPrt//u6MtL3ayvNLg/Epi6lDle7W/NKipmbKAaDmyAAq3lrRuXwIDAQAB"
  },

  // ---- What the FREE version gets. Premium is unlimited. ----
  free: {
    tasksPerDay: 10,     // Kusina tasks per day
    eventsPerMonth: 10,  // Sala events per month
    notesPerMonth: 10,   // Sala fridge notes made per month
    habits: 3,           // Kwarto habits
    jars: 3,             // Baul savings jars
    bills: 2,            // Baul bills
    // 4 free hairstyles for each gender
    hair: {
      girl: ["hair-bob", "hair-ponytail", "hair-long-straight", "hair-bun"],
      boy: ["hair-short-tousled", "hair-short-side-swept", "hair-buzz-cut", "hair-curly"]
    },
    // the everyday look plus 6 top Filipino work outfits
    outfits: ["body", "outfit-office-worker", "outfit-nurse", "outfit-call-center-agent", "outfit-seafarer", "outfit-construction-worker", "outfit-housekeeper"],
    pets: ["cat", "dog", "carabao", "rooster", "tarsier"],
    faces: ["face-happy", "face-lashes"],
    expressions: "all"
  },

  // Check-ins needed to finish one month's part of the kubo
  checkinsPerMonth: 20
};
