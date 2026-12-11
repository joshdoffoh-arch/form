/* FORM: THE RONALDO BLUEPRINT. How every session, day and week is built.
   Plain numbers and words you can change. The app reads everything from here.
   The 4 habits: recovery is training · intentional sacrifice · deliberate practice · self-reflection. */
window.BLUEPRINT = {

  // ---- DAY TYPES ----
  // hard: counts as a hard day (no two hard days in a row).
  // blocks: which session blocks show, in the fixed order below. min/max = minutes.
  dayTypes: {
    skill:    { name: 'Skill + Speed', short: 'Skill', hard: true,  legs: 'Fresh legs, light physical',
                blocks: { warm: 1, skill: [20, 40], speed: 1, phys: 'light', cool: 1, fuel: 1, jrnl: 1 } },
    strength: { name: 'Strength',      short: 'Str',   hard: true,  legs: 'Heavy legs. No long finishing today',
                blocks: { warm: 1, skill: [10, 10], phys: 'lift', cool: 1, fuel: 1, jrnl: 1 } },
    easy:     { name: 'Easy',          short: 'Easy',  hard: false, legs: 'Recovery',
                blocks: { warm: 1, skill: 'light', cool: 1, fuel: 0, jrnl: 1 } },
    rest:     { name: 'Rest',          short: 'Rest',  hard: false, legs: 'Full rest',
                blocks: { rest: 1 } },
  },

  // ---- THE FIXED ORDER OF EVERY SESSION ----
  blocks: [
    { id: 'warm',  name: 'Warm-up (dynamic)',  time: '10–15 min', note: 'Dynamic before, static holds after.',
      list: ['Easy jog', 'Leg swings', 'Walking lunges', 'A-skips', 'B-skips', '3 build-up runs'] },
    { id: 'skill', name: 'Deliberate block',   time: '20–40 min', note: 'Done fresh. One skill, one goal, every rep counted.' },
    { id: 'speed', name: 'Speed block',        time: '10–15 min', note: 'Sprints with full rest.' },
    { id: 'phys',  name: 'Physical block',     time: '15–30 min', note: 'Always after skill work, never before.' },
    { id: 'cool',  name: 'Cooldown + stretch', time: '10 min',    note: 'Easy jog, then static holds, 30s each.',
      list: ['Easy jog 2–3 min', 'Hips 30s each side', 'Hamstrings 30s each leg', 'Quads 30s each leg', 'Calves 30s each leg'] },
    { id: 'fuel',  name: 'Refuel',             time: 'within ~1 hr', note: 'Tick when you ate after training.' },
    { id: 'jrnl',  name: 'Journal',            time: '1 min',     note: '3 lines. What you did, what worked, one change.' },
  ],
  restDay: { name: 'Walk + 10 min mobility', time: 'optional', note: 'Full rest is fine too. Rest is training.' },

  // A session only counts as Complete when BOTH of these are ticked.
  mustTick: ['warm', 'cool'],

  // ---- THE WEEK ----
  // 0 = Monday … 6 = Sunday. Edit in the app (Blueprint → Week) or here.
  weekTemplate: ['skill', 'easy', 'strength', 'skill', 'easy', 'skill', 'rest'],
  workNights: [1, 3, 6],          // late shifts (Tue, Thu, Sun) that end at 1am
  shiftEnds: '01:00',
  afternoon: [0, 2],              // Mon + Wed come after a shift night, so those hard sessions run in the afternoon
  lightWeekEvery: 4,              // every 4th week is light
  lightWeekVolume: 0.5,           // about half the volume
  minRestDays: 1,                 // at least 1 rest day a week

  // ---- DELIBERATE PRACTICE (Anders Ericsson) ----
  // Effortful, focused, limited. About 1 hour a day is the useful dose. It only works with full recovery.
  repsPerSet: 10,
  sweetSpot: [60, 80],            // aim for 60–80% success
  setsToJudge: 2,                 // 2 sets in a row above 80 = too easy, below 60 = too hard
  qualityDropPoints: 20,          // a set 20+ points below your first set = suggest "Quality dropped"
  dailyCapMin: 60,                // max deliberate practice per day
  focusWeeks: 4,                  // a focus block lasts 4 weeks: 1 skill to Improve, up to 2 to Maintain
  maxMaintain: 2,

  // Skill library (presets). over/release = the safe "overload, then release" pair:
  // 1 set overloaded, then 1–2 sets released. No ankle weights (joint and injury risk).
  skills: {
    weakfin:  { name: 'Weak-foot finishing',      goal: '7/10 weak-foot finishes into the marked corner', cue: 'Plant foot beside the ball',
                over: 'Two-touch max, from a tighter angle', release: 'Normal angle, take your time' },
    firstfin: { name: 'First-time finishing',     goal: '7/10 first-time finishes off a cutback', cue: 'Open your hips before the ball arrives',
                over: 'Faster service, smaller target', release: 'Normal service, full goal' },
    onevone:  { name: '1v1 finishing vs keeper',  goal: '6/10 scored vs the keeper', cue: 'Look at the keeper, not the ball',
                over: 'Defender chasing from behind', release: 'No chaser' },
    headers:  { name: 'Headers',                   goal: '7/10 headers on target', cue: 'Eyes open, attack the ball',
                over: 'Jump with a partner leaning on you', release: 'Free jump' },
    dribble:  { name: 'Dribbling at speed',        goal: '8/10 clean runs through the gates', cue: 'Touch every stride, eyes up',
                over: 'Tighter gates, 1 touch per gate', release: 'Normal gates' },
    crossing: { name: 'Crossing',                  goal: '7/10 crosses into the target zone', cue: 'Lock the ankle, strike through the middle',
                over: 'Cross on the run with a defender closing', release: 'Cross from a standing start' },
    halfturn: { name: 'First touch on the half-turn', goal: '8/10 clean half-turns away from pressure', cue: 'Open your body, check your shoulder',
                over: 'Defender on your back, one-touch to turn', release: 'No defender' },
  },
  pressure: ['Timer', 'Defender', 'Consequence for misses'],

  // Overload → release pairs for speed and power (shown in the speed block)
  speedPairs: [
    'Resisted sprints (band, sled or partner) → then 1–2 free sprints right after',
    'Band-resisted jumps (your DIY VertiMax) → then 2 free jumps',
  ],

  // ---- RECOVERY BUDGET ----
  sleepTarget: 8,                 // hours
  sleepTargetHard: 9,             // on hard days
  shortNight: 7,                  // under this = short night
  bedtime: '23:00',               // your target bedtime (change it in the app)
  wake: '07:00',
  notes: [
    'The basics give most of the benefit: sleep, warm-up, cooldown, food. No fancy gear needed.',
    'Rule of thumb: about 25 min of recovery work per session, plus a full night\'s sleep.',
  ],
  food: ['Breakfast', 'Lunch', 'Dinner', 'Recovery snack'],   // 'Recovery snack' shows as "Post-training snack"

  // ---- JOINT PAIN ----
  painLimit: 3,                   // 3 times in 14 days = "Get this checked by a physio."
  painWindowDays: 14,

  // ---- PRE-SEASON (Sam Martin: dominate your pre-season) ----
  preseasonWeeks: 8,              // 6–8 weeks
  fitnessFirstWeeks: 2,           // weeks 1–2: conditioning and speed first, short skill touches only
  fiveRs: ['Reps', 'Refuel', 'Recover', 'Rest', 'Read'],
};
