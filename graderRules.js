/* FORM: GRADER RULES. Checks that stop accidental wrong numbers. */
window.GRADER_RULES = {
  // A real 10-yard split is about 35–40% of the 40-yard time from the same run.
  // Outside this range = probably a timing mistake → "These two times don't match up. Recheck your video?"
  SPLIT_RATIO_MIN: 0.33,
  SPLIT_RATIO_MAX: 0.42,

  // Grading modes (Settings → Grading mode)
  // Personal: everyone starts at F. Rank = how much you've improved on YOUR first test (percent):
  //   E 1% · D 2% · C 3.5% · B 5% · A 7% · S 10%   (times faster, jumps further/higher)
  personalSteps: [1, 2, 3.5, 5, 7, 10],
  // Level: the tables in rankTables.js are Pro. Other levels are this much easier.
  levels: { pro: { name: 'Pro', easier: 0 }, college: { name: 'College / semi-pro', easier: 0.03 }, hs: { name: 'High school', easier: 0.06 }, youth: { name: 'Youth', easier: 0.10 } },

  // Reference marks shown on top speed
  topSpeedRefs: [['Mbappé', 23.6], ['Tyreek Hill', 23.2]],
};
