/* FORM: HOME RULES. Every number Home uses, in one place. Change a number, save, upload.
   Home reads only from here. Wording is neutral on purpose: "Suggested", never "you must". */
window.RULES = {

  // ---- 1. TRAINING LOAD (session-RPE method) ----
  // Session load = minutes × effort (1–10). Weekly load = last 7 days. Chronic load = last 28 days ÷ 4.
  // Load ratio = weekly ÷ chronic.
  ratioLow: 0.8,                 // below this: "Room to add a session"
  ratioHigh: 1.3,                // above this: "High. Suggested: easy day"
  minDaysForRatio: 21,           // need this many logged days (of the last 28) before the ratio is shown
  ratioNote: 'Load ratio is a guide, not an exact rule.',

  // ---- 2. SLEEP DEBT ----
  sleepTarget: 8,                // hours a night
  sleepTargetAfterHard: 9,       // hours the night after a hard day
  debtNights: 7,                 // nights counted
  debtOk: 3,                     // 0–3 hrs: fine
  debtHigh: 6,                   // 3–6 hrs: skill or easy day. Over 6: easy or rest day.
  // Debt = sum of (target − actual) over the last 7 logged nights. Extra sleep pays debt back. Never below 0.

  // ---- 3. HARD-DAY SPACING ----
  hardEffort: 7,                 // a session at effort 7+ makes it a hard day
  hardGapHours: 48,              // minimum hours between hard days
  workNights: [1, 3, 6],         // 0 = Mon … 6 = Sun. Late shifts ending 1am (Tue, Thu, Sun). Blueprint → Week overrides this.
  defaultEndTime: 18 * 60,       // if a session has no time logged, assume it ended at 6pm
  nextDayStart: 6 * 60,          // a day "starts" at 6am when working out the next hard day

  // ---- REST DAY ----
  restAfterDays: 6,              // 6+ days in a row without a rest day: suggested Rest
  restMaxEffort: 2,              // a day only counts as rest if no session above this effort was logged

  // ---- 4. RECOVERY TIME PER SESSION (part of the session time) ----
  warmupMin: 10,
  cooldownMin: 10,
  stretchMin: 5,                 // 10 + 10 + 5 = 25 min recovery work per session

  // ---- 5. SKILL DOSE (deliberate practice) ----
  skillMaxMin: 60,               // max focused skill work per day
  successLow: 60,                // below 60% twice: "Make it easier"
  successHigh: 80,               // above 80% twice: "Make it harder"
  setSize: 10,

  // ---- 6. FUEL ----
  mealsTrainingDay: 4,           // 3 meals + 1 after training
  mealsRestDay: 3,

  // ---- PLANNED WEEK (used when Blueprint → Week isn't set) ----
  weekPlan: ['skill', 'easy', 'strength', 'skill', 'easy', 'skill', 'rest'],   // Mon … Sun

  // ---- WHAT EACH DAY TYPE LOOKS LIKE ----
  // {skill} = your Improve skill from Blueprint → Focus. min = minutes of the main work (recovery time is added on top).
  days: {
    skill:    { name: 'Skill', effort: 7, main: 50,
                steps: ['Warm-up {warm} min', '{skill}: 4 sets of 10, target 6–8 per set', '6 × 20yd sprints, 2 min rest', 'Cooldown + stretch {cool} min'] },
    strength: { name: 'Strength', effort: 7, main: 40,
                steps: ['Warm-up {warm} min', 'Skill touch 10 min', 'Lifting: trap bar 4 × 4, split squat 3 × 6, Nordics 3 × 4', 'Cooldown + stretch {cool} min'] },
    easy:     { name: 'Easy', effort: 3, main: 20, noWarm: true,
                steps: ['Warm-up: mobility 15 min', 'Light touches 20 min, effort 3–4', 'Cooldown: easy stretch 5 min', 'Sleep target tonight: {sleep} hrs'], total: 40 },
    rest:     { name: 'Rest', effort: 0, main: 0, noWarm: true,
                steps: ['No training. A walk is optional', 'Recovery: 10+ min guided (optional)', 'Sleep target tonight: {sleep} hrs'], total: 0 },
  },

  // ---- FOCUS SESSIONS (when you've picked your 2 priorities) ----
  // Home only shows a session for one of your 2 priorities. Training days alternate between them.
  // Hard or easy still comes from the rules above (load, sleep, 48 hrs between hard days). Rest days stay rest.
  // {focus} = the priority's name. Key = the pillar (speed, fin, drib, pass, def, aerial, gk, gkdist, move, iq, mind). 'any' = every other pillar.
  focusSessions: {
    // Speed / explosive training: sprints first (fresh), then gym. Gym = power lifts, low reps, full rest.
    speed: { effort: 8, main: 55, steps: ['Warm-up {warm} min: A-skips, B-skips, 3 build-up runs', 'Acceleration: 6 × 10yd, 90s rest', 'Sprints: 4 × 20yd, 2 min rest', 'Top speed: 3 flying 20s, 3–4 min rest', 'Gym, explosive: trap bar jumps 4 × 3, box jumps 3 × 5, split squat 3 × 6', 'Cooldown + stretch {cool} min'],
             easy: ['Warm-up: mobility 15 min', 'Sprint technique 20 min: wall drills, A-skips. No max sprints', 'Cooldown: easy stretch 5 min', 'Sleep target tonight: {sleep} hrs'] },
    drib:  { effort: 6, main: 45, steps: ['Warm-up {warm} min', 'Ball mastery 10 min: toe taps, sole rolls, inside-outside', 'Close control: 5 × 60s inside a 5 × 5 yd box', 'Turns: 20 each side (drag-back, Cruyff, inside and outside cut)', 'First touch off a wall: 20 clean, then juggling 5 min', 'Cooldown + stretch {cool} min'] },
    move:  { effort: 7, main: 40, steps: ['Warm-up {warm} min', 'Runs in behind: 6 reps off a partner or wall pass', 'Check short, then spin: 3 sets of 5', 'Blindside runs: 2 sets of 5 around a cone defender', 'Cooldown + stretch {cool} min'] },
    iq:    { effort: 5, main: 40, steps: ['Warm-up {warm} min', 'Scanning: check your shoulder before every first touch, 4 sets of 10', 'Watch 20 min of a pro in your position, note 2 things', 'Cooldown + stretch {cool} min'] },
    mind:  { effort: 6, main: 40, steps: ['Warm-up {warm} min', 'Picture 3 good actions before you start (2 min)', 'Your hardest drill: 4 sets of 10. Note how you react to misses', 'Cooldown + stretch {cool} min'] },
    any:   { effort: 7, main: 45, steps: ['Warm-up {warm} min', '{focus}: 4 sets of 10, target 6–8 per set', '{focus} under pressure: 2 sets of 10 with a timer or defender', 'Cooldown + stretch {cool} min'],
             easy: ['Warm-up: mobility 15 min', 'Light {focus} work 20 min, effort 3–4', 'Cooldown: easy stretch 5 min', 'Sleep target tonight: {sleep} hrs'] },
  },
  focusEasyTotal: 40,

  // ---- TODAY'S PRIORITIES (a quiet line on the Today card: what isn't logged yet) ----
  // Each item shows only after its time (24h clock, minutes) and disappears once it's logged.
  priorities: { sleep: 0, breakfast: 10 * 60, lunch: 14 * 60 + 30, dinner: 20 * 60 + 30, session: 19 * 60, recovery: 19 * 60 },

  // ---- PUSH REMINDER ----
  pushDefaultTime: '09:00',      // a notification at this time if last night's sleep isn't logged yet (once a day)

  // ---- RECOVERY ----
  // Counts anywhere (home, field, gym, studio). Only counts if 10+ min AND done with the in-app timer.
  recoveryMinMin: 10,
  recoveryTypes: ['Home stretch', 'Yoga class', 'Swim', 'Sauna', 'Massage', 'Foam roll'],
  restDayRecovery: ['Yoga class', 'Swim', 'Physio'],   // on rest days these can count as the recovery session (optional)
  // Guided stretch: each stretch 30 sec per side, the timer moves on by itself. 2 rounds = 10 min.
  stretchRoutine: [['Hips', 2], ['Hamstrings', 2], ['Quads', 2], ['Calves', 2], ['Groin', 1]],   // [name, sides]
  stretchSec: 30,
  groinSec: 60,
  stretchRounds: 2,
};
