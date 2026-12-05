/* FORM: SPEED SESSION RULES. Plain numbers you can change. */
window.SPEED_RULES = {
  // How many speed sessions a week a new plan starts with (the user can pick 1, 2 or 3).
  defaultSessionsPerWeek: 2,

  // Which sessions you get each week, in order.
  rotation: { 1: ['A', 'B'], 2: ['A', 'B'], 3: ['A', 'B', 'A'] },   // 1 a week alternates A one week, B the next

  // Rest timer (seconds) after each sprint.
  restShortSprint: 120,   // after 10–20 yard sprints
  restFlying: 210,        // after flying 20s

  // Stop rule: 2 sprints in a row this much slower than today's best = sprints done for today.
  stopSlowerPercent: 3,

  // Max yards of all-out sprinting in one session.
  maxSprintYards: 200,

  // Feeling "OK, not great" before a session cuts sprints and lifting sets by this much.
  okDayCutPercent: 33,

  // Offer a retest every this many weeks.
  retestWeeks: 4,

  // While paused, a gentle "Ready to come back?" every this many days.
  pauseCheckDays: 3,
};
