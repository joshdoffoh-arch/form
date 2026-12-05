/* FORM: EXERCISES & SESSIONS.
   Each exercise: id (also the video file name: videos/<id>.mp4), name, a one-line tip,
   sets × reps, rest in seconds, and video fields:
     video: your own clip (videos/<id>.mp4 is used automatically if it exists)
     youtube: backup YouTube link, youtubeStart: second to start at (leave '' if not checked)
   kind: warm | jump | sprint | lift | power | prehab | mob   (sprint + lift sets are cut on "OK" days)
   test: if set, numbers you type here also count toward that speed test. */
window.EXERCISES = {
  // ---- warm-up (10 min, always first) ----
  jog:         { name: 'Easy jog',          tip: 'Slow and relaxed. Just get warm.',                 kind: 'warm', time: 120 },
  leg_swings:  { name: 'Leg swings',        tip: 'Front-to-back, then side-to-side. 10 each leg.',  kind: 'warm', time: 60 },
  lunges:      { name: 'Walking lunges',    tip: 'Long steps, knee just above the ground.',          kind: 'warm', time: 60 },
  a_skip:      { name: 'A-skips',           tip: 'Knee up, toe up, punch the ground under you.',     kind: 'warm', time: 60 },
  b_skip:      { name: 'B-skips',           tip: 'Like A-skips, then kick the leg out and paw it back.', kind: 'warm', time: 60 },
  build_ups:   { name: 'Build-up runs',     tip: '3 runs: 60%, then 80%, then 90%. Walk back.',      kind: 'warm', time: 180 },

  // ---- session A: first steps + legs ----
  broad_jump:  { name: 'Broad jump',        tip: 'Swing your arms, jump far, land on both feet. Full reset each rep.', kind: 'jump', sets: 2, reps: 3, restSec: 60, test: 'broad', unit: 'm' },
  sprint_10:   { name: '10-yard sprints',   tip: 'From a 2-point stance. Lean, push, drive the arms.', kind: 'sprint', sets: 4, reps: 1, restSec: 120, yards: 10 },
  sprint_20:   { name: '20-yard sprints',   tip: 'Fast first steps, stay low for 5 yards, then run tall.', kind: 'sprint', sets: 3, reps: 1, restSec: 120, yards: 20 },
  trap_bar:    { name: 'Trap bar deadlift or squat', tip: 'Heavy, but leave 2–3 reps in the tank.',  kind: 'lift', sets: 4, reps: 4, restSec: 150 },
  split_squat: { name: 'Bulgarian split squat', tip: 'Back foot on a bench. 6 each leg.',             kind: 'lift', sets: 3, reps: 6, restSec: 90 },
  nordic:      { name: 'Nordic curls',      tip: 'Lower yourself as slowly as you can. Catch with your hands.', kind: 'prehab', sets: 3, reps: 4, restSec: 90 },
  calf_raise:  { name: 'Calf raises',       tip: 'Slow up, slow down. Pause at the top.',            kind: 'prehab', sets: 2, reps: 12, restSec: 45 },
  copenhagen:  { name: 'Copenhagen plank',  tip: 'Top leg on a bench. 20 seconds each side.',        kind: 'prehab', sets: 2, reps: '20s', restSec: 45 },

  // ---- session B: top speed + power ----
  mini_hurdles:{ name: 'Mini-hurdle runs',  tip: 'Quick, light steps over each one. 2 × 20 yards.',  kind: 'warm', sets: 2, reps: 1, restSec: 60 },
  vert_jump:   { name: 'Standing vertical jumps', tip: 'No run-up. Jump as high as you can. Log your best.', kind: 'jump', sets: 2, reps: 3, restSec: 60, test: 'vert', unit: 'cm' },
  flying_20:   { name: 'Flying 20s',        tip: 'Build up for 20 yards, then sprint 20. Time the second part.', kind: 'sprint', sets: 4, reps: 1, restSec: 210, yards: 20, test: 'fly', unit: 's' },
  sprint_40:   { name: '40-yard sprint (timed)', tip: 'One all-out 40. Film it and time it.',         kind: 'sprint', sets: 1, reps: 1, restSec: 180, yards: 40, test: 'forty', unit: 's' },
  band_jumps:  { name: 'Band-resisted jumps', tip: 'Bands anchored to heavy dumbbells either side, across your waist. Jump high. After each set: 2 jumps with no bands.', kind: 'power', sets: 3, reps: 5, restSec: 90 },
  box_jump:    { name: 'Box jumps',         tip: 'Land soft. Step down, never jump down.',           kind: 'power', sets: 3, reps: 4, restSec: 90 },
  bounds:      { name: 'Bounds',            tip: 'Long, springy strides. 5 each leg.',               kind: 'power', sets: 3, reps: 5, restSec: 90 },
  med_ball:    { name: 'Med ball throws',   tip: 'Explode from the hips. Full reset each throw.',    kind: 'power', sets: 3, reps: 3, restSec: 60 },
  sl_rdl:      { name: 'Single-leg RDL',    tip: 'Hips back, flat back, slow. 6 each leg.',          kind: 'lift', sets: 3, reps: 6, restSec: 60 },
  ham_bridge:  { name: 'Hamstring bridge hold', tip: 'Heel on a bench, hips up. 20 seconds each side.', kind: 'prehab', sets: 3, reps: '20s', restSec: 45 },

  // ---- easy session ----
  runs_70:     { name: '30-yard runs at 70%', tip: 'Smooth and relaxed. Not a sprint.',              kind: 'sprint', sets: 4, reps: 1, restSec: 60, yards: 30, easy: true },
  ham_stretch: { name: 'Hamstring stretch', tip: 'Leg on a low step, flat back, lean forward. 45 seconds each leg.', kind: 'mob', time: 90 },
  hip_stretch: { name: 'Hip flexor stretch', tip: 'Half kneel, squeeze the back glute, lean forward. 45 seconds each side.', kind: 'mob', time: 90 },
  groin_stretch:{ name: 'Groin stretch',    tip: 'Sit, soles together, gently press the knees down. 60 seconds.', kind: 'mob', time: 60 },
  calf_stretch:{ name: 'Calf stretch',      tip: 'Hands on a wall, back leg straight, heel down. 45 seconds each.', kind: 'mob', time: 90 },
  mobility:    { name: 'Mobility flow',     tip: 'Hips, hamstrings, calves, ankles. 5 minutes, slow.', kind: 'mob', time: 300 },
};
// Every exercise gets its video fields (fill them in above or here).
for (const id in window.EXERCISES) Object.assign(window.EXERCISES[id], { id, video: '', youtube: '', youtubeStart: 0 }, window.EXERCISES[id]);

window.WARMUP = ['jog', 'leg_swings', 'lunges', 'a_skip', 'b_skip', 'build_ups'];
window.SESSIONS = {
  A:    { name: 'Session A', sub: 'First steps + legs', min: 60, items: ['broad_jump', 'sprint_10', 'sprint_20', 'trap_bar', 'split_squat', 'nordic', 'calf_raise', 'copenhagen'] },
  B:    { name: 'Session B', sub: 'Top speed + power',  min: 50, items: ['mini_hurdles', 'vert_jump', 'flying_20', 'sprint_40', 'band_jumps', 'box_jump', 'bounds', 'med_ball', 'sl_rdl', 'ham_bridge'] },
  stretch: { name: 'Stretch session', sub: 'Sick day: stretch, keep the streak', min: 15, items: ['mobility', 'ham_stretch', 'hip_stretch', 'groin_stretch', 'calf_stretch'], noWarmup: true },
  easy: { name: 'Easy session', sub: 'Light runs + mobility', min: 30, items: ['runs_70', 'mobility', 'calf_raise', 'ham_bridge'] },
};
