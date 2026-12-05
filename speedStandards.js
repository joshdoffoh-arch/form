/* FORM: Speed & Power standards. Edit the numbers here; the app reads them on start.
   bands: the 4 cut-offs between D | C | B | A | S
     lower-is-better tests (times):  D if above bands[0], C down to bands[1], B down to bands[2], A down to bands[3], S below bands[3]
     higher-is-better tests (jumps): D below bands[0], C from bands[0], B from bands[1], A from bands[2], S from bands[3]
   step: how much the next target moves each 2-week block.
   Phone / hand-timed footballer standards. Only compare phone times with phone times. */
window.SPEED_STANDARDS = {
  blockDays: 14,      // one block = 2 weeks, retest at the end
  recentDays: 42,     // your grade uses your best result from the last 6 weeks
  tests: [
    { id: 'forty',   name: '40-yard dash',     short: '40 yd',    unit: 's',  lower: true,  step: 0.05, bands: [5.10, 4.90, 4.70, 4.55],
      how: 'Phone on a tripod, or someone filming 240fps slo-mo side-on at the finish. Time from your first movement to your chest crossing the line. Same surface and shoes every test.' },
    { id: 'ten',     name: '10-yard split',    short: '10 yd',    unit: 's',  lower: true,  step: 0.02, bands: [1.85, 1.75, 1.68, 1.60],
      how: 'The first 10 yards of your 40. Film side-on at the 10-yard line (same run as the 40).' },
    { id: 'shuttle', name: '5-10-5 shuttle',   short: '5-10-5',   unit: 's',  lower: true,  step: 0.05, bands: [4.90, 4.70, 4.55, 4.40],
      how: '3 cones 5 yards apart. Start at the middle, sprint 5 one way and touch the line, 10 the other way and touch, then 5 back through the middle.' },
    { id: 'broad',   name: 'Standing broad jump', short: 'Broad',  unit: 'm',  lower: false, step: 0.05, bands: [2.30, 2.50, 2.65, 2.80],
      how: 'Two-foot take-off, two-foot landing. Measure to the back of the closest heel.' },
    { id: 'vert',    name: 'Vertical jump',    short: 'Vertical', unit: 'cm', lower: false, step: 2,    bands: [50, 58, 65, 72],
      how: 'Use a jump app (e.g. My Jump) the same way every time.' },
    { id: 'repeat',  name: 'Repeat sprints',   short: 'Repeat',   unit: 's',  lower: true,  step: 0.05, bands: [5.40, 5.15, 4.95, 4.80],
      how: '6 × 40 yards with 30s rest after each. Record your SLOWEST rep. Do this test last, it is the most tiring.' },
  ],
};
