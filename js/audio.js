/* ============================================================
   KUBO 2027 · sound effects and music
   Everything is made in code with the Web Audio clock, so it
   works offline, needs no licensed audio, and every note lands
   exactly on the beat. Three original songs:
     1. Umaga sa Kubo   (free)     bright bamboo marimba
     2. Hapon sa Bukid  (Premium)  slow guitar-like plucks and bells
     3. Gabi ng Parol   (Premium)  soft lullaby for night time
   ============================================================ */
let AC = null, MASTER = null, SFXBUS = null, MUSBUS = null, VERB = null;
function audio() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(AC.destination);
    MASTER = AC.createGain(); MASTER.gain.value = .9; MASTER.connect(comp);
    // small room reverb, made from decaying noise
    VERB = AC.createConvolver(); const len = AC.sampleRate * 1.8, ir = AC.createBuffer(2, len, AC.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    VERB.buffer = ir; const wet = AC.createGain(); wet.gain.value = .22; VERB.connect(wet).connect(MASTER);
    SFXBUS = AC.createGain(); SFXBUS.connect(MASTER); SFXBUS.connect(VERB);
    MUSBUS = AC.createGain(); MUSBUS.connect(MASTER); MUSBUS.connect(VERB);
  }
  if (AC.state === "suspended") AC.resume();
  SFXBUS.gain.value = (S.settings.sfxVol ?? 80) / 100;
  MUSBUS.gain.value = (S.settings.musicVol ?? 60) / 100 * .9;
  return AC;
}
let NOISE = null;
function noiseBuf() { if (!NOISE) { const a = audio(); NOISE = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NOISE; }
function env(g, t, a, peak, dec) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); }
function osc(type, f, t, dur, peak, dest, a = .005) { const A = audio(), o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); env(g, t, a, peak, dur); o.connect(g).connect(dest); o.start(t); o.stop(t + a + dur + .05); return o; }

/* ---------- instruments ---------- */
const INST = {
  // bamboo marimba: warm sine plus a quick, bright overtone and a soft mallet click
  marimba(f, t, v, dest) { osc("sine", f, t, .5, v, dest); osc("sine", f * 4, t, .06, v * .35, dest); osc("triangle", f * 2, t, .12, v * .15, dest); },
  // bell / kulintang gong: inharmonic partials ringing out
  bell(f, t, v, dest) { osc("sine", f, t, 1.4, v, dest, .002); osc("sine", f * 2.76, t, .5, v * .35, dest, .002); osc("sine", f * 5.4, t, .2, v * .15, dest, .002); },
  // plucked string (kudyapi-like): bright saw softened by a closing filter
  pluck(f, t, v, dest) {
    const A = audio(), o = A.createOscillator(), fl = A.createBiquadFilter(), g = A.createGain();
    o.type = "sawtooth"; o.frequency.value = f; fl.type = "lowpass"; fl.Q.value = 2;
    fl.frequency.setValueAtTime(f * 7, t); fl.frequency.exponentialRampToValueAtTime(f * 1.2, t + .35);
    env(g, t, .003, v, .7); o.connect(fl).connect(g).connect(dest); o.start(t); o.stop(t + .8);
  },
  // soft pad for chords
  pad(fs, t, dur, v, dest) {
    const A = audio(), fl = A.createBiquadFilter(), g = A.createGain(); fl.type = "lowpass"; fl.frequency.value = 1100;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    fl.connect(g).connect(dest);
    for (const f of fs) for (const det of [-6, 6]) { const o = A.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.detune.value = det; o.connect(fl); o.start(t); o.stop(t + dur + .05); }
  },
  bass(f, t, v, dest) { osc("triangle", f, t, .45, v, dest, .01); osc("sine", f / 2, t, .4, v * .6, dest, .01); },
  // shaker and woodblock
  shaker(t, v, dest) { const A = audio(), s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseBuf(); fl.type = "bandpass"; fl.frequency.value = 7000; fl.Q.value = 1.2; env(g, t, .004, v, .05); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * .5, .1); },
  block(t, v, dest, f = 900) { const o = osc("sine", f, t, .07, v, dest, .001); o.frequency.exponentialRampToValueAtTime(f * .55, t + .06); },
  swoosh(t, v, dest, up = true) { const A = audio(), s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); s.buffer = noiseBuf(); fl.type = "bandpass"; fl.Q.value = 3; fl.frequency.setValueAtTime(up ? 500 : 3000, t); fl.frequency.exponentialRampToValueAtTime(up ? 3000 : 500, t + .22); env(g, t, .06, v, .18); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * .5, .3); }
};
const N = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI note number to Hz

/* ---------- sound effects ---------- */
const SFX = {
  pop: (t, d) => INST.block(t, .35, d, 1000),
  tap: (t, d) => INST.block(t, .25, d, 1300),
  ok: (t, d) => { INST.marimba(N(79), t, .3, d); INST.marimba(N(86), t + .08, .3, d); },
  coin: (t, d) => { INST.bell(N(95), t, .16, d); INST.bell(N(100), t + .07, .18, d); },
  cheer: (t, d) => { [67, 71, 74, 79].forEach((n, i) => INST.marimba(N(n), t + i * .07, .28, d)); INST.bell(N(91), t + .3, .14, d); INST.shaker(t + .3, .12, d); INST.shaker(t + .38, .1, d); },
  water: (t, d) => { for (const [k, f] of [[0, 500], [.09, 700]]) { const o = osc("sine", f, t + k, .09, .28, d, .003); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + k + .08); } },
  undo: (t, d) => { INST.marimba(N(76), t, .25, d); INST.marimba(N(69), t + .08, .25, d); },
  alarm: (t, d) => { for (let i = 0; i < 3; i++) { const o = osc("square", 520, t + i * .22, .16, .07, d, .005); o.frequency.exponentialRampToValueAtTime(330, t + i * .22 + .15); } },
  page: (t, d) => INST.swoosh(t, .12, d),
  stamp: (t, d) => { const o = osc("sine", 140, t, .25, .5, d, .002); o.frequency.exponentialRampToValueAtTime(60, t + .2); INST.shaker(t, .25, d); },
  unlock: (t, d) => [72, 76, 79, 84, 88].forEach((n, i) => INST.bell(N(n), t + i * .06, .12, d)),
  open: (t, d) => { INST.marimba(N(74), t, .22, d); INST.marimba(N(79), t + .06, .22, d); }
};
function sfx(kind) {
  if (!S || !S.settings.sound) return;
  try { const a = audio(); (SFX[kind] || SFX.pop)(a.currentTime + .01, SFXBUS); } catch (e) {}
}

/* ---------- music ---------- */
// Each song: tempo, chords (MIDI notes, one per bar), a 4-bar melody of 8th notes (MIDI or 0 = rest),
// which instruments play, and whether it is free.
const SONGS = [
  { id: "umaga", name: "Umaga sa Kubo", mood: "Bright bamboo marimba", free: true, bpm: 96, lead: "marimba", leadVol: .16, perc: true, arp: false,
    chords: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]],
    melody: [
      [79, 0, 76, 74, 76, 0, 79, 81], [83, 0, 81, 79, 76, 0, 74, 0], [76, 79, 81, 0, 79, 76, 74, 72], [74, 0, 76, 0, 74, 0, 0, 0],
      [79, 81, 83, 0, 86, 0, 83, 81], [79, 0, 76, 0, 79, 81, 79, 0], [76, 74, 72, 0, 74, 76, 79, 0], [81, 0, 79, 0, 78, 0, 0, 0]] },
  { id: "hapon", name: "Hapon sa Bukid", mood: "Slow strings and bells", free: false, bpm: 78, lead: "pluck", leadVol: .15, perc: false, arp: true,
    chords: [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]],
    melody: [
      [0, 0, 76, 0, 79, 0, 76, 74], [72, 0, 0, 0, 74, 76, 0, 0], [77, 0, 76, 74, 72, 0, 69, 0], [71, 0, 74, 0, 0, 0, 0, 0],
      [0, 0, 79, 0, 81, 79, 76, 0], [72, 0, 76, 0, 79, 0, 0, 0], [77, 76, 74, 0, 72, 0, 74, 0], [79, 0, 0, 0, 0, 0, 0, 0]] },
  { id: "gabi", name: "Gabi ng Parol", mood: "Soft night lullaby", free: false, bpm: 62, lead: "bell", leadVol: .09, perc: false, arp: false,
    chords: [[52, 55, 59], [48, 52, 55], [43, 47, 50], [50, 54, 57]],
    melody: [
      [76, 0, 0, 79, 0, 0, 83, 0], [79, 0, 0, 0, 76, 0, 0, 0], [74, 0, 0, 76, 0, 0, 79, 0], [78, 0, 0, 0, 0, 0, 0, 0],
      [76, 0, 0, 79, 0, 0, 84, 0], [83, 0, 0, 79, 0, 0, 76, 0], [74, 0, 76, 0, 79, 0, 74, 0], [76, 0, 0, 0, 0, 0, 0, 0]] }
];
const songOk = s => s.free || premium();
const currentSong = () => { const s = SONGS.find(x => x.id === S.settings.song) || SONGS[0]; return songOk(s) ? s : SONGS[0]; };
let MUS = null; // { song, next, step, timer }
function musicStart() {
  if (MUS) return;
  try {
    const a = audio(), song = currentSong();
    MUS = { song, step: 0, next: a.currentTime + .15, timer: null, bus: a.createGain() };
    MUS.bus.gain.setValueAtTime(.0001, a.currentTime); MUS.bus.gain.exponentialRampToValueAtTime(1, a.currentTime + 1.5); MUS.bus.connect(MUSBUS);
    const eighth = 60 / song.bpm / 2;
    // Schedule a little ahead on the audio clock so timing never drifts
    const pump = () => {
      if (!MUS) return;
      while (MUS.next < audio().currentTime + .35) { playStep(MUS.song, MUS.step, MUS.next, MUS.bus, eighth); MUS.step = (MUS.step + 1) % (MUS.song.melody.length * 8); MUS.next += eighth; }
    };
    pump(); MUS.timer = setInterval(pump, 90);
  } catch (e) { MUS = null; }
}
function playStep(song, step, t, dest, eighth) {
  const bar = step >> 3, beat = step & 7, chord = song.chords[bar % song.chords.length];
  const note = song.melody[bar][beat]; if (note) INST[song.lead](N(note), t, song.leadVol, dest);
  if (beat === 0) { INST.pad(chord.map(n => N(n + 12)), t, eighth * 8, .045, dest); INST.bass(N(chord[0] - 12), t, .14, dest); }
  if (beat === 4 && song.id !== "gabi") INST.bass(N(chord[2] - 12), t, .1, dest);
  if (song.arp && beat % 2 === 1) INST.pluck(N(chord[(beat >> 1) % 3] + 12), t, .05, dest);
  if (song.perc) { INST.shaker(t, beat % 2 ? .05 : .08, dest); if (beat === 2 || beat === 6) INST.block(t, .08, dest, 700); }
  if (song.id === "gabi" && beat === 0 && bar % 2 === 0) INST.bell(N(chord[0] + 24), t + eighth * 4, .03, dest);
}
function musicStop() {
  if (!MUS) return; const m = MUS; MUS = null; clearInterval(m.timer);
  try { const t = audio().currentTime; m.bus.gain.cancelScheduledValues(t); m.bus.gain.setValueAtTime(m.bus.gain.value, t); m.bus.gain.exponentialRampToValueAtTime(.0001, t + .6); setTimeout(() => m.bus.disconnect(), 800); } catch (e) {}
}
function musicRestart() { musicStop(); if (S.settings.music) setTimeout(musicStart, 650); }
const musicPlaying = () => !!MUS;
