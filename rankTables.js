/* FORM: SPEED RANK TABLES. Change any number here; the app reads this file when it starts.
   Rank = how fast you are. Nothing else. Sessions and streaks never raise it, only better results do.
   Ranks go F → E → D → C → B → A → S.  S = elite (Tyreek Hill level). Phone / hand-timed numbers. */
window.RANK_TABLES = {
  ranks: ['F', 'E', 'D', 'C', 'B', 'A', 'S'],

  // cuts = the 6 borders between F|E|D|C|B|A|S.
  //   lower: true  (times)  → F if slower than cuts[0], E down to cuts[1], … A down to cuts[5], S if faster than cuts[5]
  //   lower: false (higher is better) → F below cuts[0], E from cuts[0], … S from cuts[5]
  tests: {
    forty: { name: '40-yard dash',            short: '40 yd',     unit: 's',   lower: true,  cuts: [5.40, 5.10, 4.90, 4.75, 4.60, 4.46] }, // F >5.40 · E 5.10–5.40 · D 4.90–5.09 · C 4.75–4.89 · B 4.60–4.74 · A 4.46–4.59 · S ≤4.45
    ten:   { name: '10-yard split',           short: '10 yd',     unit: 's',   lower: true,  cuts: [1.95, 1.85, 1.78, 1.72, 1.67, 1.62] }, // F >1.95 · E 1.85–1.95 · D 1.78–1.84 · C 1.72–1.77 · B 1.67–1.71 · A 1.62–1.66 · S ≤1.61
    fly:   { name: 'Top speed (flying 20)',   short: 'Top speed', unit: 'mph', lower: false, cuts: [17.0, 18.5, 19.5, 20.5, 21.5, 22.5] }, // mph = 40.91 ÷ your flying-20 time
    broad: { name: 'Broad jump',              short: 'Broad',     unit: 'm',   lower: false, cuts: [2.10, 2.35, 2.50, 2.62, 2.73, 2.85] }, // F <2.10 · … · S ≥2.85
    vert:  { name: 'Vertical jump',           short: 'Vertical',  unit: 'cm',  lower: false, cuts: [45, 53, 59, 65, 71, 78] },             // F <45 · … · S ≥78
  },

  // Overall rank: weighted average of the 5 tests.
  weights: { forty: 0.25, fly: 0.25, ten: 0.20, broad: 0.15, vert: 0.15 },

  // Points: F = 0, then +1 per sub-level (E3 = 1, E2 = 2, E1 = 3 … A1 = 15). S is worth this many:
  sPoints: 18,

  // The 3 sprint tests. Overall can't be more than one rank above your lowest sprint rank,
  // and overall S needs all 3 at S.
  sprintTests: ['forty', 'ten', 'fly'],

  // A new rank counts when you hit it in this many different sessions (or once on a Test Day).
  confirmSessions: 2,

  // A result more than this much better than your best in one go asks "Recheck your video?" first.
  recheckPercent: 5,

  // No result for this many weeks → small "rusty" tag. Ranks never drop for time off.
  rustyWeeks: 8,

  // ---- WHO YOU COMPARE YOURSELF TO (prestige) ----
  // Same F → S ranks, different numbers. Reach S, then Prestige: you move up a level, your rank is
  // worked out again against the harder numbers (so it drops back down), and you keep a banner.
  // At Pro, S is the top. No more prestige: you get the World class banner instead.
  // 'pro' uses the tests' cuts above.
  levelOrder: ['amateur', 'semi', 'pro'],
  levels: {
    amateur: { name: 'Amateur', who: 'Sunday league, starting out', cuts: {
      forty: [6.40, 6.15, 5.95, 5.75, 5.58, 5.41],   // S = 40 yd 5.40 or faster
      ten:   [2.40, 2.28, 2.18, 2.10, 2.02, 1.96],
      fly:   [13.0, 14.2, 15.2, 16.0, 16.8, 17.5],
      broad: [1.50, 1.70, 1.85, 1.97, 2.08, 2.18],
      vert:  [28, 33, 38, 42, 46, 50] } },
    semi:    { name: 'Semi-pro', who: 'Academy, college, semi-pro', cuts: {
      forty: [5.90, 5.60, 5.38, 5.18, 5.00, 4.86],   // S = 40 yd 4.85 or faster
      ten:   [2.15, 2.05, 1.97, 1.90, 1.84, 1.78],
      fly:   [15.0, 16.3, 17.3, 18.2, 19.1, 20.0],
      broad: [1.80, 2.00, 2.15, 2.28, 2.40, 2.52],
      vert:  [36, 42, 47, 52, 57, 62] } },
    pro:     { name: 'Pro', who: 'Professional. S = elite, Tyreek Hill level' },   // S = 40 yd 4.45 or faster
  },

  // Typo guard: results past these limits are blocked.
  impossible: { forty: 4.10, ten: 1.30, fly: 27, broad: 3.70, vert: 110 },
};
