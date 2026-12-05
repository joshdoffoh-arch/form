/* FORM: RECOVERY RANK RULES. Change any number; the app reads this file when it starts.
   Recovery rank = real habits over the last 28 days (sleep, food, rest, prehab).
   Weakest link: you only have a grade if you meet EVERY requirement for it.
   It never affects your speed rank, and speed never affects it. */
window.RECOVERY_RULES = {
  windowDays: 28,      // the rolling window everything is measured over
  minDays: 14,         // fewer check-in days than this = Unranked
  dropAfterDays: 3,    // a rank only drops after being below it this many days in a row
  sPlusWindows: 3,     // S+ = S requirements met at the end of this many 28-day windows in a row (12 weeks)

  grades: ['F', 'E', 'D', 'C', 'B', 'A', 'S', 'S+'],

  // One row per requirement. null = no requirement for that grade.   E      D      C      B      A      S      S+
  req: {
    days:       { label: 'Days logged',          unit: 'of 28',  more: true,  t: [14,    16,    18,    20,    22,    25,    27] },   // check-ins done out of 28
    sleepAvg:   { label: 'Sleep average',        unit: 'h',      more: true,  t: [6.0,   6.5,   7.0,   7.25,  7.5,   8.0,   8.25] }, // mean hours on logged nights
    pct7:       { label: '7h+ nights',           unit: '%',      more: true,  t: [25,    40,    55,    70,    80,    90,    95] },   // % of the 28 days with 7+ hours
    bed:        { label: 'Bedtime consistency',  unit: 'min',    more: false, t: [null,  120,   90,    75,    60,    45,    30] },   // average minutes away from your usual bedtime
    meals3:     { label: '3-meal days',          unit: '%',      more: true,  t: [40,    55,    70,    80,    90,    95,    100] },  // % of the 28 days with 3+ meals
    restWeeks:  { label: 'Rest weeks',           unit: 'of 4',   more: true,  t: [1,     2,     3,     4,     4,     4,     4] },    // weeks with at least 1 rest or easy day
    prehab:     { label: 'Prehab days a week',   unit: '/wk',    more: true,  t: [0.5,   1,     1.5,   2,     3,     3,     4] },    // mobility/prehab days ÷ 4
    sickTrain:  { label: 'Trained while sick',   unit: 'days',   more: false, t: [3,     2,     1,     0,     0,     0,     0] },    // max days with sick = yes AND training logged
    injuryFree: { label: 'Injury-free streak',   unit: 'days',   more: true,  t: [null,  null,  null,  null,  30,    60,    120] },  // days since you last said "injured"
  },
};
