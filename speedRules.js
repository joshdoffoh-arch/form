/* FORM: SPEED SESSION RULES. Plain numbers you can change. */
window.SPEED_RULES = {
  // How many speed sessions a week a new plan starts with (the user can pick 1, 2 or 3).
  defaultSessionsPerWeek: 2,

  // Which sessions you get each week, in order.
  rotation: { 1: ['A', 'B'], 2: ['A', 'B'], 3: ['A', 'B', 'A'] },   // 1 a week alternates A one week, B the next

  // Offer a retest every this many weeks.
  retestWeeks: 4,

  // While paused, a gentle "Ready to come back?" every this many days.
  pauseCheckDays: 3,
};
