/* =====================================================================
   FORM: HOME GUIDE. A calm, numbers-based Home.
   Every number comes from rulesConfig.js. The old Home parts are hidden (not deleted),
   so all saved data and every other tab stay the same.
   Saved: prefs.home = { over: { day: type } }  ·  recovery timer entries: db[day].entries (cat 'mob', guided: true)
   ===================================================================== */
(function () {
const H = window.RULES; if (!H) return;
const HP = () => prefs.home || (prefs.home = { over: {} });
const dowOf = k => (fromIso(k).getDay() + 6) % 7;
const dayMs = (k, min) => fromIso(k).getTime() + min * 60000;
const trainEntries = k => getDay(k).entries.filter(e => e.cat === 'train' || e.cat === 'rehab');
const workNights = () => (prefs.bp && prefs.bp.work) || H.workNights;
const afterShift = k => workNights().includes(dowOf(addDays(k, -1)));
const r1 = n => Math.round(n * 10) / 10;
const fmtN = n => Math.round(n).toLocaleString();
const BPR = window.BLUEPRINT;

/* ---------- 1. TRAINING LOAD ---------- */
function loadInfo(k) {
  let week = 0, all = 0, logged = 0;
  for (let i = 0; i < 28; i++) { const d = addDays(k, -i), l = loadOfKey(d); if (i < 7) week += l; all += l; if (db[d] && hasData(db[d])) logged++; }
  const chronic = all / 4, ok = logged >= H.minDaysForRatio && chronic > 0, ratio = ok ? week / chronic : null;
  const label = ratio == null ? `Baseline: ${logged} of ${H.minDaysForRatio} days logged` : ratio < H.ratioLow ? 'Room to add a session' : ratio <= H.ratioHigh ? 'On target' : 'High. Suggested: easy day';
  return { week, chronic, ratio, label, logged };
}
/* ---------- 2. SLEEP DEBT ---------- */
const isHard = k => trainEntries(k).some(e => (e.rpe || 0) >= H.hardEffort);
function sleepInfo(k) {
  const nights = []; let sum = 0;
  for (let i = H.debtNights - 1; i >= 0; i--) { const d = addDays(k, -i), day = db[d], target = isHard(addDays(d, -1)) ? H.sleepTargetAfterHard : H.sleepTarget;
    const got = day && day.sleepSet ? day.sleep : null; if (got != null) sum += target - got; nights.push({ d, got, target }); }
  const debt = Math.max(0, r1(sum));
  return { debt, nights, label: debt <= H.debtOk ? 'Fine' : debt <= H.debtHigh ? 'Suggested: skill or easy day, nap if possible' : 'Suggested: easy or rest day' };
}
/* ---------- 3. HARD-DAY SPACING ---------- */
function lastHardEnd(beforeMs) {
  let best = null;
  for (let i = 0; i < 21; i++) { const d = addDays(iso(new Date(beforeMs)), -i);
    trainEntries(d).forEach(e => { if ((e.rpe || 0) < H.hardEffort) return; const end = dayMs(d, (e.t ?? H.defaultEndTime - (e.min || 0)) + (e.min || 0)); if (end <= beforeMs && (!best || end > best)) best = end; }); }
  return best;
}
function nextHard(nowMs) {
  const last = lastHardEnd(nowMs); let t = last ? last + H.hardGapHours * 3.6e6 : nowMs;
  if (t < nowMs) t = nowMs;
  for (let i = 0; i < 8; i++) { const k = iso(new Date(t)); if (!afterShift(k)) break; t = Math.max(t, dayMs(addDays(k, 1), H.nextDayStart)); }
  return { at: t, hours: Math.max(0, Math.ceil((t - nowMs) / 3.6e6)), last };
}
function daysSinceRest(k) {
  let n = 0;
  for (let i = 1; i <= 30; i++) { const d = addDays(k, -i); if (!trainEntries(d).some(e => (e.rpe || 0) > H.restMaxEffort)) break; n++; }
  return n;
}

/* ---------- TODAY'S SUGGESTION ---------- */
function suggest(k) {
  const now = Date.now(), isToday = k === todayKey();
  const judgeAt = isToday ? Math.max(now, dayMs(k, 17 * 60)) : dayMs(k, 17 * 60);   // judged at session time (5pm or now, whichever is later)
  const dayStart = dayMs(k, 0);
  const planned = ((prefs.bp && prefs.bp.week) || H.weekPlan)[dowOf(k)] || 'easy';
  const L = loadInfo(addDays(k, -1)), S = sleepInfo(k), last = lastHardEnd(dayStart), sinceH = last ? (judgeAt - last) / 3.6e6 : null, rest = daysSinceRest(k), shift = afterShift(k);
  const facts = [`Sleep debt ${S.debt} hrs`, sinceH == null ? 'no hard day in 3 weeks' : `last hard day ${Math.round(sinceH)} hrs ago`, L.ratio == null ? 'load ratio not ready' : `load ratio ${L.ratio.toFixed(2)}`, `${rest} day${rest === 1 ? '' : 's'} since rest`];
  const hard = id => id === 'skill' || id === 'strength';
  let id = planned, why = '';
  if (rest >= H.restAfterDays) { id = 'rest'; why = `${rest} days since last rest day`; }
  else if (S.debt > H.debtHigh) { id = 'rest'; why = `Sleep debt ${S.debt} hrs (over ${H.debtHigh})`; }
  else if (hard(planned)) {
    if (L.ratio != null && L.ratio > H.ratioHigh) { id = 'easy'; why = `Load ratio ${L.ratio.toFixed(2)} (over ${H.ratioHigh})`; }
    else if (S.debt > H.debtOk) { id = 'easy'; why = `Sleep debt ${S.debt} hrs (over ${H.debtOk})`; }
    else if (sinceH != null && sinceH < H.hardGapHours) { id = 'easy'; why = `Last hard day ${Math.round(sinceH)} hrs ago (under ${H.hardGapHours})`; }
    else if (shift) { id = 'easy'; why = 'Morning after a late shift'; }
  }
  const key = why.split(' ').slice(0, 2).join(' ').toLowerCase(), dup = { 'sleep debt': 'Sleep debt', 'load ratio': 'load ratio', 'last hard': 'last hard' }[key] || (/since last rest/.test(why) ? 'since rest' : null);
  const facts2 = dup ? facts.filter(f => !f.includes(dup)) : facts;
  facts.length = 0; facts.push(...facts2);
  const over = HP().over[k], fo = over === 'f0' || over === 'f1' ? +over[1] : null;
  const fa = focusAuto(k), fOn = !!focusList();
  const xo = over && over[0] === 'x' ? +over.slice(1) : null;
  if (fOn && xo != null && prefs.plan.pillars[xo]) {   // an extra session in another area (not a priority)
    return { id: id === 'rest' ? (why ? 'easy' : 'skill') : id, auto: id, planned, over: true, why, facts, L, S, rest, shift, focus: null, focusAuto: fa, extra: xo };
  }
  if (fOn) {   // focus mode: only your 2 priorities. Picking one on a rule-rest day makes it the easy version
    // you picked a priority on a rest day: planned rest = full session, rest because of a rule (fatigue) = easy version
    const f = fo != null ? fo : fa, fid = fo != null && id === 'rest' ? (why ? 'easy' : 'skill') : (over && fo == null && over !== 'rest' ? over : id);
    return { id: fid, auto: id, planned, over: fo != null && (fo !== fa || id === 'rest'), why, facts, L, S, rest, shift, focus: f, focusAuto: fa };
  }
  return { id: over || id, auto: id, planned, over: !!over, why, facts, L, S, rest, shift };
}
function skillName() {
  const B = prefs.bp, id = B && B.focus && B.focus.imp; if (!id || !BPR) return 'Skill work';
  const sk = { ...(BPR.skills[id] || {}), ...((B.skills || {})[id] || {}) }; return sk.name || 'Skill work';
}
/* ---------- YOUR GOALS -> THE SESSION ----------
   The goals survey is "My plan" (goal, position, 6 pillars you grade yourself on).
   Skill sessions work on your WEAKEST training pillar, and inside it the skill you graded lowest
   (ties: the one you've done least lately). Match-only and film-only actions are skipped. */
const GOAL_TRAIN = ['fin', 'drib', 'pass', 'def', 'aerial', 'gk', 'gkdist'];
// THIS MONTH'S PRIORITIES: you pick 1–3 of your pillars each month. Sessions work on the weakest of those.
// A priorities block lasts 8, 10 or 12 weeks (you pick). When it ends, you pick again.
const blockOn = () => { const P = prefs.plan, b = P && P.block; return b && todayKey() < addDays(b.start, b.weeks * 7) ? b : null; };
// priorities saved the old way (by month, v125) or with Recovery & diet / 3 picks: cleaned up into one block
function prioMigrate() {
  const P = prefs.plan; if (!P || !P.pillars) return;
  if (!P.block && P.months) { const m = P.months[todayKey().slice(0, 7)] || Object.values(P.months).pop(); if (m && m.length) { P.block = { start: todayKey(), weeks: 8, picks: m.slice() }; savePrefs(); } }
  const b = P.block; if (!b || !b.picks) return;
  const clean = b.picks.filter(i => P.pillars[i] && !isBody(P.pillars[i])).slice(0, 2);
  if (clean.length !== b.picks.length) { b.picks = clean; savePrefs(); }
}
const prios = () => { const b = blockOn(); return b && b.picks.length ? b.picks : null; };
const blockWeek = b => Math.floor((fromIso(todayKey()) - fromIso(b.start)) / (7 * 864e5)) + 1;
const pillarKey = pl => { if (typeof isSpeedPillar === 'function' && isSpeedPillar(pl)) return 'speed'; if (typeof PILLAR_LIB === 'undefined') return null; for (const key in PILLAR_LIB) if (PILLAR_LIB[key][0] === pl.name) return key; return null; };
// your 2 priorities as [{pi, name, key}], or null if not picked
function focusList() {
  const pr = prios(), P = prefs.plan; if (!pr || !P) return null;
  const L = pr.map(pi => P.pillars[pi] && { pi, name: P.pillars[pi].name, key: pillarKey(P.pillars[pi]) }).filter(Boolean);
  return L.length === 2 ? L : null;
}
// training days in the week alternate: 1st priority, 2nd, 1st … (rest days skipped)
function focusAuto(k) {
  const wk = (prefs.bp && prefs.bp.week) || H.weekPlan, d = dowOf(k); let n = 0;
  for (let i = 0; i < d; i++) if (wk[i] !== 'rest') n++;
  return n % 2;
}
function goalPick() {
  const P = prefs.plan; if (!P || !P.pillars || typeof PILLAR_LIB === 'undefined') return null;
  const keyOf = {}; Object.entries(PILLAR_LIB).forEach(([key, v]) => keyOf[v[0]] = key);
  const selfG = pl => { const g = pl.acts.filter(a => a.sg != null); return g.length ? g.reduce((x, a) => x + a.sg, 0) / g.length : 0; };
  let cands = P.pillars.map((pl, pi) => ({ pl, pi, key: keyOf[pl.name] })).filter(c => GOAL_TRAIN.includes(c.key));
  const pr = prios(), mine = pr ? cands.filter(c => pr.includes(c.pi)) : [];
  if (mine.length) cands = mine;
  if (!cands.length) return null;
  cands.sort((a, b) => (a.pl.grade - b.pl.grade) || (selfG(a.pl) - selfG(b.pl)) || (a.pi - b.pi));
  const c = cands[0], acts = c.pl.acts.map((a, ai) => ({ a, ai })).filter(x => !/match|film/i.test(x.a.n));
  if (!acts.length) return null;
  const recent = a => (a.days || []).filter(d => d > addDays(todayKey(), -14)).length;
  acts.sort((x, y) => ((x.a.sg ?? -1) - (y.a.sg ?? -1)) || (recent(x.a) - recent(y.a)) || (x.ai - y.ai));
  const x = acts[0];
  return { goal: P.goal || '', pillar: c.pl.name, grade: GRADES[c.pl.grade], pi: c.pi, ai: x.ai, skill: x.a.skill, act: x.a.n };
}
function plan(id, G) {
  const F = focusList();
  if (F && G && G.extra != null) { const pl = prefs.plan.pillars[G.extra]; return focusPlan({ pi: G.extra, name: pl.name, key: pillarKey(pl) }, id === 'easy'); }
  if (F && G && G.focus != null && id !== 'rest') return focusPlan(F[G.focus], id === 'easy');
  const D = H.days[id], rec = H.warmupMin + H.cooldownMin + H.stretchMin;
  const total = D.total != null ? D.total : D.main + rec, g = goalPick();
  const fill = t => t.replace('{warm}', H.warmupMin).replace('{cool}', H.cooldownMin + H.stretchMin).replace('{skill}', skillName()).replace('{sleep}', H.sleepTarget);
  const steps = D.steps.map(fill);
  if (g && id === 'skill') steps[1] = D.steps[1].replace('{skill}', g.pillar);   // the real workout, aimed at your priority
  // a chart action is only added if you choose it ("+ Chart action" on the Today card)
  let cIdx = null;
  if (g && (id === 'skill' || id === 'strength') && (HP().chart || {})[sel]) { steps.splice(steps.length - 1, 0, `From your chart: ${g.act}`); cIdx = steps.length - 2; }
  const pr = prios(), spdPr = pr && prefs.plan.pillars.some((pl, pi) => pr.includes(pi) && typeof isSpeedPillar === 'function' && isSpeedPillar(pl));
  if (spdPr && id === 'skill') steps[2] = 'Speed (your priority): 6 × 20yd sprints + 2 flying 20s, full rest';
  return { name: D.name, total, effort: D.effort, steps, goal: cIdx != null ? { ...g, idx: cIdx } : null, g: g && (id === 'skill' || id === 'strength') ? g : null };
}
function chartPick(pi) {   // the chart action for this pillar you graded lowest (not match/film ones)
  const P = prefs.plan, pl = P && P.pillars[pi]; if (!pl || (typeof isSpeedPillar === 'function' && isSpeedPillar(pl))) return null;
  const acts = pl.acts.map((a, ai) => ({ a, ai })).filter(x => !/match|film/i.test(x.a.n)); if (!acts.length) return null;
  const recent = a => (a.days || []).filter(d => d > addDays(todayKey(), -14)).length;
  acts.sort((x, y) => ((x.a.sg ?? -1) - (y.a.sg ?? -1)) || (recent(x.a) - recent(y.a)) || (x.ai - y.ai));
  return { pillar: pl.name, grade: GRADES[pl.grade], pi, ai: acts[0].ai, skill: acts[0].a.skill, act: acts[0].a.n };
}
function focusPlan(f, easy) {
  const T = H.focusSessions[f.key] || H.focusSessions.any, rec = H.warmupMin + H.cooldownMin + H.stretchMin;
  const src = easy ? (T.easy || H.focusSessions.any.easy) : T.steps;
  const steps = src.map(t => t.replace('{warm}', H.warmupMin).replace('{cool}', H.cooldownMin + H.stretchMin).replace(/\{focus\}/g, f.name).replace('{sleep}', H.sleepTarget));
  const g = chartPick(f.pi); let cIdx = null;
  if (g && !easy && (HP().chart || {})[sel]) { steps.splice(steps.length - 1, 0, `From your chart: ${g.act}`); cIdx = steps.length - 2; }
  return { name: f.name + (easy ? ' · easy' : ''), total: easy ? H.focusEasyTotal : T.main + rec, effort: easy ? 3 : T.effort, steps,
    focusKey: f.key, goal: cIdx != null ? { ...g, idx: cIdx } : null, g: easy ? null : g };
}
const mealsOnDay = k => getDay(k).entries.filter(e => e.cat === 'meal').length;
// recovery minutes = every recovery / mobility / rehab entry logged that day (timer or typed in).
// The SAME number the Recovery tab shows, so Home and the tab always agree.
function recoveryMin(k, restDay) {
  return getDay(k).entries.reduce((a, e) => e.cat === 'mob' || e.cat === 'rehab' ? a + (e.min || 0) : a, 0);
}
// TODAY'S LOG at a glance: everything logged on this day, as small chips under the 4 cards
function hgLogHTML(k) {
  const d = getDay(k), chips = [];
  if (d.sleepSet) chips.push(['s', `Sleep ${r1(d.sleep)} h`, "openSheet('sleep')"]);
  d.entries.slice().sort((a, b) => (a.t ?? 9999) - (b.t ?? 9999)).forEach(e => {
    if (e.cat === 'train') chips.push(['t', `${e.type.replace(/ session$/, '')} ${e.min || 0} min`, "openSheet('train')"]);
    else if (e.cat === 'mob' || e.cat === 'rehab') chips.push(['r', `${e.type} ${e.min || 0} min`, "showView('rec')"]);
  });
  if (d.calSet) chips.push(['f', (d.cal || 0).toLocaleString() + ' kcal', "openSheet('fuel')"]);
  if (d.water) chips.push(['w', 'Water 2L+', "openSheet('fuel')"]);
  return `<div class="hg-log"><small>${k === todayKey() ? 'LOGGED TODAY' : 'LOGGED'}</small>${chips.length ? chips.map(([c, t, fn]) => `<button class="hg-lc ${c}" onclick="${fn}">${esc(t)}</button>`).join('') : '<span>Nothing yet. Tap + Log activity.</span>'}</div>`;
}

/* =====================================================================
   HOME
   ===================================================================== */
function renderHome() {
  const tv = $('#todayView'); if (!tv) return;
  try { prioMigrate(); } catch (e) {}
  let el = $('#hgHome');   // the mix: your old Home stays, the guide sits right under "+ Log activity"
  tv.classList.add('hg-mix');
  hgPartsRender(sel);
  if (!el) { const pa = $('#hgParts'); if (!pa) return; pa.insertAdjacentHTML('afterend', '<div id="hgHome"></div>'); el = $('#hgHome'); }
  hgStreakLine(sel);
  // tapping today's row explains how the DAILY % is worked out (the weekly ring is explained right under it)
  const dayRow = $('#csDay'); if (dayRow && !dayRow.dataset.hg) { dayRow.dataset.hg = 1; dayRow.onclick = hgHow; dayRow.style.cursor = 'pointer';
    dayRow.insertAdjacentHTML('beforeend', '<em class="cs-how" aria-label="How today\'s % works">›</em>'); }
  const k = sel, isToday = k === todayKey(), G = suggest(k), P = plan(G.id, G), now = Date.now(), F = focusList();
  const L = loadInfo(k), S = sleepInfo(k), N = nextHard(isToday ? now : dayMs(k, 12 * 60));
  const logged = trainEntries(k).filter(e => entryLoad(e) > 0), lload = logged.reduce((a, e) => a + entryLoad(e), 0);
  const meals = mealsOnDay(k), mealT = G.id === 'rest' ? H.mealsRestDay : H.mealsTrainingDay, rec = recoveryMin(k, G.id === 'rest');
  const max = Math.max(L.week, L.chronic * 1.5, 1), nd = new Date(N.at);
  el.innerHTML = `<div class="hg-card">
      <small>${isToday ? "TODAY'S PLAN" : k === addDays(todayKey(), -1) ? "YESTERDAY'S PLAN" : 'PLAN · ' + esc(noteDate(k)).toUpperCase()} · ${G.over ? 'YOUR CHOICE' : 'SUGGESTED'}</small>
      <b class="hg-t">${P.name}${P.total ? ` · ${P.total} min` : ''}</b>
      <p class="hg-why">${esc(F ? (G.over ? `${G.extra != null ? 'Extra session, your pick.' : 'You picked this.'} Suggested was ${G.auto === 'rest' ? 'Rest' : F[G.focusAuto].name}.` : G.why ? G.why + '. ' : G.id === 'rest' ? 'Planned rest day. ' : '') : G.over ? `You picked this. Suggested was ${H.days[G.auto].name}.` : G.why ? G.why + '. ' : `Planned ${H.days[G.planned].name}. `)}${G.over ? '' : esc(G.facts.join(' · '))}</p>
      ${hgWeekHTML(k, G.id)}
      ${isToday ? hgPrioHTML(k, G.id) : ''}
      ${hgGoalHTML(P)}
      ${hgOpen.steps ? `<ol class="hg-steps">${P.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
      ${hgOpen.chg ? (F ? `<p class="hg-free">Your call. Train anything, or rest. Whatever you log counts.</p><div class="hg-ovr hg-ovr2">${F.map((f, i) => `<button class="${G.id !== 'rest' && G.extra == null && G.focus === i ? 'on' : ''}" onclick="hgOver('f${i}')">${esc(f.name)}</button>`).join('')}<button class="${G.id === 'rest' ? 'on' : ''}" onclick="hgOver('rest')">Rest</button></div>
        <div class="hg-oth"><span>Something else:</span>${prefs.plan.pillars.map((pl, i) => F.some(f => f.pi === i) || isBody(pl) ? '' : `<button class="${G.extra === i ? 'on' : ''}" onclick="hgOver('x${i}')">${esc(pl.name)}</button>`).join('')}</div>` : `<div class="hg-ovr">${Object.keys(H.days).map(id => `<button class="${G.id === id ? 'on' : ''}" onclick="hgOver('${id}')">${H.days[id].name}</button>`).join('')}</div>`) : ''}
      <div class="hg-lnk">${P.steps.length ? `<button onclick="hgTog('steps')">${hgOpen.steps ? 'Hide steps' : `See the ${P.steps.length} steps`}</button>` : ''}<button onclick="hgTog('chg')">${hgOpen.chg ? 'Done' : 'Do something else'}</button>${P.g ? `<button onclick="hgChart('${k}')">${(HP().chart || {})[k] ? '− Chart action' : '+ Chart action'}</button>` : ''}</div>
      <div class="hg-btns"><button class="hg-go" onclick="hgStart()">${G.id === 'rest' ? 'Start recovery timer' : logged.length ? 'Start another session' : 'Start'}</button>${G.id !== 'rest' ? '<button class="hg-rec" onclick="hgRecovery()">Recovery timer</button>' : ''}</div>
    </div>
`;
  let row = $('#hgRow'); if (!row) { const bal = $('#balance'); (bal || el).insertAdjacentHTML('afterend', '<div id="hgRow"></div>'); row = $('#hgRow'); }
  hgMoreRender(k);
  row.innerHTML = `<div class="hg-row">
      <button class="hg-mt" onclick="hgInfo()"><small>LOAD RATIO</small><b>${L.ratio == null ? '—' : L.ratio.toFixed(2)}</b>
        <div class="hg-bar"><i style="width:${Math.min(100, L.week / max * 100)}%"></i><em style="left:${Math.min(100, L.chronic / max * 100)}%"></em></div>
        <span>${esc(L.ratio == null ? `Baseline ${L.logged}/${H.minDaysForRatio} days` : L.label.replace('High. Suggested: easy day', 'High'))}</span></button>
      <div class="hg-mt"><small>NEXT HARD</small><b>${N.hours === 0 ? 'Now' : DOW[dowOf(iso(nd))]}</b><div class="hg-sp"></div>
        <span>${N.hours === 0 ? 'Allowed now' : `in ${N.hours} hrs`}</span></div>
    </div>`;
}
// one quiet line: what your goals make this session about (or a nudge to fill them in)
function hgGoalHTML(P) {
  if (!prefs.plan) return `<button class="hg-goal hg-goal-set" onclick="openPlanSetup(true)"><b>Fill in your goals (1 min)</b><span>Your sessions get built around them: your position, your goal, your weakest skills.</span></button>`;
  prioMigrate();
  const pr = focusList() ? prios() : null;
  if (!pr) return `<button class="hg-goal hg-goal-set" onclick="hgPrioPick()"><b>Pick your priorities (30 sec)</b><span>Choose 2 things to work on for the next 8 to 12 weeks. Your sessions follow them.</span></button>`;
  if (focusList()) return '';   // the week strip above already shows your priorities (tap it to change)
  const b = blockOn(), names = pr.map(i => prefs.plan.pillars[i] && prefs.plan.pillars[i].name).filter(Boolean).join(' · ');
  const g = P.g || goalPick();
  return `<button class="hg-goal" onclick="hgPrioPick()"><small>PRIORITIES · WEEK ${blockWeek(b)} OF ${b.weeks}</small><span>${esc(names)}${focusList() ? '' : g ? ` · ${P.g ? 'today' : 'next skill day'}: <b>${esc(g.pillar)}</b>` : ''}</span></button>`;
}
function hgPrioPick() {
  const P = prefs.plan; if (!P) return openPlanSetup(true);
  const b = blockOn();
  if (!(hs && hs.kind === 'prio')) hs = { kind: 'prio', title: 'PRIORITIES', pick: (prios() || []).filter(i => P.pillars[i] && !isBody(P.pillars[i])), weeks: b ? b.weeks : 8 };
  const cur = hs.pick;
  hgSheet(`<h2 class="ps-h">Your priorities</h2>
    <p class="ps-p">Pick 2. Skill sessions work on the weaker of the two. Recovery & diet is always on (blue), so it isn't a pick. When the block ends, you pick again.</p>
    <div class="hg-pp">${P.pillars.map((pl, i) => isBody(pl) ? `<div class="hg-must"><span><b>${esc(pl.name)}</b><small>grade ${GRADES[pl.grade]}</small></span><em>Always on</em></div>` : `<button class="${cur.includes(i) ? 'on' : ''}" onclick="hgPrioTap(${i})"><span><b>${esc(pl.name)}</b><small>grade ${GRADES[pl.grade]}</small></span><i>${cur.includes(i) ? '✓' : ''}</i></button>`).join('')}</div>
    <div class="hg-h">HOW LONG</div>
    <div class="hg-wk">${[8, 10, 12].map(w => `<button class="${hs.weeks === w ? 'on' : ''}" onclick="hgPrioWeeks(${w})">${w} weeks</button>`).join('')}</div>
    ${b ? `<p class="hg-fine">You're in week ${blockWeek(b)} of ${b.weeks}. Saving keeps the same start date.</p>` : ''}
    <button class="go hg-gb" onclick="hgPrioSave()">Save</button>
    <button class="text-link" onclick="hgClose(); showView('plan')">Open my plan</button>`);
}
const isBody = pl => typeof PILLAR_LIB !== 'undefined' && pl.name === PILLAR_LIB.body[0];
function hgPrioWeeks(w) { hs.weeks = w; hgPrioPick(); }
function hgPrioTap(i) { const p = hs.pick; if (p.includes(i)) hs.pick = p.filter(x => x !== i); else if (p.length >= 2) return showToast('2 max. Untick one first'); else p.push(i); hgPrioPick(); }
function hgPrioSave() {
  if (hs.pick.length !== 2) return showToast('Pick 2');
  const P = prefs.plan, b = blockOn(); P.block = { start: b ? b.start : todayKey(), weeks: hs.weeks, picks: hs.pick.slice() }; savePrefs(); hgClose(); showToast(`Priorities set for ${hs.weeks} weeks`);
}
const hgOpen = { steps: false, chg: false, wk: false };   // everything starts folded: the plan is a suggestion, not orders
function hgTog(w) { hgOpen[w] = !hgOpen[w]; renderHome(); }
// THIS WEEK, in one line: how many of each session and which days
function hgWeekHTML(k, todayId) {
  // THE WEEK AT A GLANCE: what each day is + done / missed / today / upcoming / rest.
  const wk = (prefs.bp && prefs.bp.week) || H.weekPlan, td = dowOf(k), DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const F = focusList(), short = n => n.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(), b = blockOn(), mon = addDays(k, -td), now = todayKey();
  let n = 0, planned = 0, doneN = 0;
  const WPC = weekPlanCount(k);
  const cells = wk.map((id, i) => {
    const kd = addDays(mon, i);
    let lab, cls;
    if (id === 'rest') { lab = F ? 'REST' : 'Rest'; cls = 'r'; }
    else if (F) { const f = n++ % 2, AB = { speed: 'SPD', drib: 'BALL', fin: 'FIN', pass: 'PASS', def: 'DEF', move: 'MOVE', iq: 'IQ', aerial: 'AIR', gk: 'GK', mind: 'MIND' }; lab = AB[F[f].key] || short(F[f].name); cls = 'p' + f; }
    else { lab = { skill: 'Skill', strength: 'Strength', easy: 'Easy' }[id] || id; cls = id === 'easy' ? 'e' : 'p0'; }
    const trained = WPC.days[i].st === 'done';   // same count as the Consistency ring (weekPlanCount)
    let st = 'u', mark = '';
    if (id === 'rest') { st = 'rs'; mark = kd <= now ? '·' : ''; }
    else { planned++; if (trained) { st = 'd'; mark = '✓'; doneN++; } else if (kd < now) { st = 'm'; mark = '✗'; } else if (kd === now) { st = 't'; mark = 'Today'; } else mark = ''; }
    return `<div class="hg-wd ${cls} hg-s-${st} ${i === td ? 'now' : ''}"><small>${DN[i]}</small><b>${esc(lab)}</b><em>${mark}</em></div>`;
  });
  const head = F && b ? `PRIORITIES · WEEK ${blockWeek(b)} OF ${b.weeks}` : 'THIS WEEK';
  return `<button class="hg-wkl" onclick="hgTog('wk')"><small>${head} · ${doneN}/${planned} DONE</small><span>${hgOpen.wk ? 'Hide week' : 'See week'}</span></button>${hgOpen.wk ? `<div class="hg-wks">${cells.join('')}</div>
    ${F ? `<div class="hg-wkey"><span><i class="p0"></i>${esc(F[0].name)}</span><span><i class="p1"></i>${esc(F[1].name)}</span><button onclick="hgPrioPick()">Change priorities</button></div>` : ''}` : ''}`;
}
// ONE rule everywhere: a day is "on track" when its consistency is 60%+. Streak and week use the same rule.
const onTrack = key => hasData(db[key]) && score(db[key], key) >= GOOD_DAY;
function hgStreakLine(k) {
  const el = $('#streak'); if (!el) return;
  const now = todayKey(), mon = addDays(k, -dowOf(k)), end = k < now ? addDays(mon, 6) < now ? addDays(mon, 6) : now : now;
  let good = 0, days = 0; for (let d = mon; d <= end; d = addDays(d, 1)) { days++; if (onTrack(d)) good++; }
  const st = currentStreak();
  el.innerHTML = `<div><b>${good}/${days}</b> on track</div><div>${st ? `🔥 <b>${st}-day</b> streak` : 'No streak yet'}</div>`;
}
function hgChart(k) { const h = HP(); h.chart = h.chart || {}; if (h.chart[k]) delete h.chart[k]; else h.chart[k] = true; savePrefs(); renderHome(); }
function hgDismiss(k) { const h = HP(); h.dis = h.dis || {}; h.dis[k] = true; savePrefs(); renderHome(); }
/* ---------- PERSONAL BESTS · LAST 30 DAYS · INSIGHTS (only from what you logged) ---------- */
function hgMoreRender(k) {
  let el = $('#hgMore'); if (!el) { const pc = $('#planCard'); if (!pc) return; pc.insertAdjacentHTML('afterend', '<div id="hgMore"></div>'); el = $('#hgMore'); }
  el.innerHTML = hgPBHTML() + hgHeatHTML() + hgInsightHTML();
}
function longestStreak() {
  const keys = Object.keys(db).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x)).sort(); let best = 0, cur = 0, prev = null;
  keys.forEach(x => { if (onTrack(x)) { cur = prev && addDays(prev, 1) === x ? cur + 1 : 1; prev = x; best = Math.max(best, cur); } else { cur = 0; prev = null; } });
  return best;
}
function hgPBHTML() {
  const out = [];
  try { const S = spd(), all = [...S.results, ...(S.archive || [])].filter(r => isFinite(r.value) && !r.unverified);
    SP_TESTS.forEach(id => { const rs = all.filter(r => r.testId === id); if (!rs.length) return;
      const b = rs.reduce((m, r) => spBetter(id, r.value, m.value) ? r : m, rs[0]);
      out.push(`<div><small>${esc(spT(id).short)}</small><b>${spFmt(id, b.value)}${spU(id)}</b><span>${noteDate(b.date)}</span></div>`); }); } catch (e) {}
  const ls = longestStreak(); if (ls) out.push(`<div><small>Longest streak</small><b>${ls} day${ls > 1 ? 's' : ''}</b><span>60%+ days</span></div>`);
  if (!out.length) return '';
  return `<div class="hg-sec"><div class="hg-sh">PERSONAL BESTS</div><div class="hg-pb">${out.join('')}</div></div>`;
}
function hgHeatHTML() {
  const now = todayKey(), cells = []; let good = 0, logged = 0;
  for (let i = 29; i >= 0; i--) { const x = addDays(now, -i), d = db[x];
    if (!hasData(d)) { cells.push(`<i class="h0" title="${x}"></i>`); continue; }
    logged++; const sc = score(d, x); if (sc >= GOOD_DAY) good++;
    cells.push(`<i class="${sc >= GOOD_DAY ? 'h3' : sc >= 30 ? 'h2' : 'h1'}${x === now ? ' hn' : ''}" title="${x}: ${sc}%"></i>`); }
  return `<div class="hg-sec"><div class="hg-sh">LAST 30 DAYS <span>${good} of 30 days on track</span></div><div class="hg-heat">${cells.join('')}</div>
    <div class="hg-hk"><span><i class="h3"></i>60%+</span><span><i class="h2"></i>30–59%</span><span><i class="h1"></i>under 30%</span><span><i class="h0"></i>nothing logged</span></div></div>`;
}
function hgInsightHTML() {
  const now = todayKey(), wk = (prefs.bp && prefs.bp.week) || H.weekPlan, ins = [];
  let plan = 0, done = 0, restHard = 0;
  for (let i = 1; i <= 14; i++) { const x = addDays(now, -i), id = wk[dowOf(x)], tr = trainEntries(x).some(e => entryLoad(e) > 0);
    if (id === 'rest') { if (isHard(x)) restHard++; } else { plan++; if (tr) done++; } }
  if (done || Object.keys(db).length > 7) ins.push(`You trained on <b>${done} of ${plan}</b> planned training days in the last 2 weeks.`);
  if (restHard) ins.push(`<b>${restHard}</b> hard session${restHard > 1 ? 's' : ''} on a rest day in the last 2 weeks. Rest days only count when you rest.`);
  const nights = []; for (let i = 0; i < 7; i++) { const d = db[addDays(now, -i)]; if (d && d.sleepSet) nights.push(d.sleep); }
  if (nights.length >= 3) { const avg = nights.reduce((a, b) => a + b, 0) / nights.length; ins.push(`Sleep: <b>${r1(avg)} hrs</b> average over ${nights.length} logged nights (target ${H.sleepTarget}).`); }
  try { const S = spd(); for (const id of SP_TESTS) { const rs = S.results.filter(r => r.testId === id && isFinite(r.value) && !r.unverified).sort((a, b) => a.date < b.date ? -1 : 1);
    if (rs.length < 2) continue; const best = rs.reduce((m, r) => spBetter(id, r.value, m.value) ? r : m, rs[0]);
    if (best !== rs[0]) { ins.push(`${esc(spT(id).short)}: <b>${spFmt(id, rs[0].value)}${spU(id)}</b> first test, <b>${spFmt(id, best.value)}${spU(id)}</b> best.`); break; } } } catch (e) {}
  if (!ins.length) return '';
  return `<div class="hg-sec"><div class="hg-sh">INSIGHTS <span>from what you logged</span></div><ul class="hg-ins">${ins.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul></div>`;
}
// what isn't logged yet today (only items whose time has come). Tap one to log it.
function hgPrioHTML(k, id) {
  const P = H.priorities, t = nowMin(), d = getDay(k), has = type => d.entries.some(e => e.cat === 'meal' && e.type === type), out = [];
  if (!d.sleepSet && t >= P.sleep) out.push(['Sleep', "openSheet('sleep')"]);
  if (t >= P.dinner && !d.calSet) out.push(['Calories', "openSheet('fuel')"]);
  const sess = id !== 'rest' && !trainEntries(k).some(e => entryLoad(e) > 0) && !(HP().dis || {})[k];
  if (id === 'rest' && t >= P.recovery && recoveryMin(k, true) < H.recoveryMinMin) out.push(['Recovery', 'hgRecovery()']);
  if (!out.length && !sess) return '';
  return `<div class="hg-prio"><span>To do:</span>${sess ? `<span class="hg-sess"><button onclick="hgStart()">Session</button><button class="hg-dx" onclick="hgDismiss('${k}')" aria-label="Dismiss">✕</button></span>` : ''}${out.map(([n, fn]) => `<button onclick="${fn}">${n}</button>`).join('')}</div>`;
}
/* ---------- THE % BREAKDOWN: what makes up today's consistency %, and how it's worked out ---------- */
function hgPartsRender(k) {
  // exactly 4 cards. Each opens its own section. Recovery is tracked in minutes, not graded.
  let el = $('#hgParts'); if (!el) { const st = $('#csHero') || $('#streak'); if (!st) return; st.insertAdjacentHTML('afterend', '<div id="hgParts"></div>'); el = $('#hgParts'); }
  const d = getDay(k), p = parts(d, k), G = suggest(k), rest = G.id === 'rest';
  const done = trainEntries(k).some(e => entryLoad(e) > 0), meals = mealsOnDay(k), mealT = rest ? H.mealsRestDay : H.mealsTrainingDay;
  const recM = recoveryMin(k, rest);
  const card = (n, v, sub, fn, cls) => `<button class="${cls || ''}" onclick="${fn}"><small>${n}</small><b>${v}</b><span>${sub}</span></button>`;
  el.innerHTML = `<div class="hg-parts">
    ${card('Recovery', recM + ' min', `target ${H.recoveryMinMin}+`, "showView('rec')", recM >= H.recoveryMinMin ? 'ok' : '')}
    ${card('Training', done ? 'Done' : rest ? 'Rest' : 'To do', done ? `${trainEntries(k).filter(e => entryLoad(e) > 0).length} session${trainEntries(k).filter(e => entryLoad(e) > 0).length > 1 ? 's' : ''}` : rest ? 'rest day' : 'planned', "openSheet('train')", done ? 'ok' : '')}
    ${card('Nutrition', d.calSet ? (d.cal || 0).toLocaleString() : '—', 'kcal', "openSheet('fuel')", d.calSet && d.cal >= calGoal() ? 'ok' : '')}
    ${card('Sleep', d.sleepSet ? r1(d.sleep) + ' h' : '—', `target ${H.sleepTarget} h`, "openSheet('sleep')", d.sleepSet && d.sleep >= H.sleepTarget ? 'ok' : '')}
  </div>` + hgLogHTML(k);
}
function hgHow() {
  const k = sel, d = getDay(k), p = parts(d, k), w = MODE_WEIGHTS[p.mode], sp = sleepPenalty(d, k), total = score(d, k);
  const row = (n, pct, pts, how) => `<div class="hg-hw"><div><b>${n}</b><span>${how}</span></div><em>${pct}</em><small>${pts}</small></div>`;
  const pts = c => `${Math.round(Math.min(1, p[c]) * w[c])} of ${Math.round(w[c])} pts`;
  const lines = [];
  if (w.mob != null) lines.push(row('Recovery', Math.round(Math.min(1, p.mob) * 100) + '%', pts('mob'), `${p.recMin} of ${p.mobTarget} min recovery work (stretching, foam roll, naps).${p.need.why ? ` ${p.mobTarget} min because of a heavy day ${p.need.why}.` : ''}`));
  if (w.train == null && w.rehab == null) lines.push(row('Training', 'Rest', '', `No training logged, so today counts as a recovery day. Training isn't scored.`));
  if (w.train != null) lines.push(row('Training', Math.round(Math.min(1, p.train) * 100) + '%', pts('train'), `${p.trainMin} of ${TRAIN_MIN_TARGET} min of training.`));
  if (w.rehab != null) lines.push(row('Rehab', Math.round(Math.min(1, p.rehab) * 100) + '%', pts('rehab'), `${p.rehabMin} of 30 min rehab.`));
  if (w.fuel != null) lines.push(row('Eating', Math.round(Math.min(1, p.fuel) * 100) + '%', pts('fuel'), getDay(k).calSet ? `${(getDay(k).cal || 0).toLocaleString()} of ${calGoal().toLocaleString()} calories, and water.` : `${p.meals} of 3 meals${p.rf ? `, water, and eating within 2 hrs after your session (${p.rf.ok ? 'done' : 'not yet'})` : ' and water'}.`));
  lines.push(row('Sleep', !d.sleepSet ? '—' : sp.total ? '−' + sp.total + '%' : 'OK', '', !d.sleepSet ? 'Not logged. Sleep never adds points.' : sp.total ? `${sp.totalH}h. Short sleep takes ${sp.total}% off the whole day${sp.debt ? ` (incl. ${sp.debt}% for sleep debt)` : ''}.` : `${sp.totalH}h. No points taken off.`));
  hs = { title: "HOW TODAY'S % WORKS" };
  hgSheet(`<div class="hg-tot"><b>${total}%</b><span>${p.mode === 'rest' ? 'Recovery day: recovery and eating count 50/50' : p.mode === 'injured' ? 'Injury mode: rehab, recovery and eating count equally' : 'Training day: recovery, training and eating count a third each'}</span></div>
    <div class="hg-hws">${lines.join('')}</div>
    <p class="hg-fine">${GOOD_DAY}%+ counts as a good day and keeps your streak going.</p>
    <div class="hg-h">HOW THE NUMBERS AGREE</div>
    <ol class="hg-alg"><li>A day is <b>on track</b> at ${GOOD_DAY}%+. The streak is on-track days in a row. "This week" counts on-track days from Monday to today.</li>
      <li><b>Sessions done</b> (the week strip) counts planned training days that have a session logged. Rest days never count as sessions, so extra training on a rest day isn't rewarded. The big <b>Consistency</b> ring on Home is this count ÷ your weekly target (your planned training days).</li>
      <li><b>Speed rank</b> is separate: it only moves with real test times.</li></ol>
    <div class="hg-h">HOW TODAY'S SUGGESTION IS PICKED</div>
    <ol class="hg-alg">
      <li><b>Load</b> = minutes × effort (1–10) for every session. Last 7 days ÷ your usual week (last 28 days ÷ 4) = load ratio. Under ${H.ratioLow}: room to add. ${H.ratioLow}–${H.ratioHigh}: on target. Over ${H.ratioHigh}: high.</li>
      <li><b>Sleep debt</b> = hours under ${H.sleepTarget} (${H.sleepTargetAfterHard} after a hard day), added up over ${H.debtNights} nights.</li>
      <li><b>Rest</b> if ${H.restAfterDays}+ days since a rest day, or sleep debt over ${H.debtHigh} hrs.</li>
      <li><b>Easy</b> if load ratio over ${H.ratioHigh}, sleep debt over ${H.debtOk} hrs, under ${H.hardGapHours} hrs since the last hard day (effort ${H.hardEffort}+), or the morning after a late shift.</li>
      <li>Otherwise <b>your planned day</b>. Every session = warm-up ${H.warmupMin} + main work + cooldown ${H.cooldownMin} + stretch ${H.stretchMin} min.</li>
      <li><b>With 2 priorities picked, every session is one of them.</b> Training days take turns: 1st priority, 2nd, 1st… Hard or easy still follows the rules above.</li>
      <li><b>The main work comes from your goals</b> (My plan): your priorities (8 to 12 weeks) first, then the lowest-graded skill pillar, and inside it the skill you graded lowest. Tap "+ Chart action" to add one of your chart actions to the session; tick it and it counts toward that pillar's grade.</li>
    </ol>
    <p class="hg-fine">${H.ratioNote} All numbers can be changed in rulesConfig.js.</p>`);
}
function hgOver(id) { const o = HP().over, G = suggest(sel);
  if (id[0] === 'x') { if (o[sel] === id) delete o[sel]; else o[sel] = id; }
  else if (id === 'f0' || id === 'f1') { if (G.auto !== 'rest' && G.focusAuto === +id[1]) delete o[sel]; else o[sel] = id; }
  else if (G.auto === id) delete o[sel]; else o[sel] = id;
  savePrefs(); renderHome(); }
function hgInfo() {
  askConfirm('Load ratio', `Session load = minutes × effort. Last 7 days ÷ your usual week (last 28 days ÷ 4). Under ${H.ratioLow}: room to add a session. ${H.ratioLow}–${H.ratioHigh}: on target. Over ${H.ratioHigh}: high. ${H.ratioNote}`, 'OK', () => {});
}

/* =====================================================================
   SESSION (Start)
   ===================================================================== */
let hs = null;
function hgSheet(html) {
  if (!$('#hgSet')) document.body.insertAdjacentHTML('beforeend', '<div class="plan-set hg-set" id="hgSet"><div class="plan-set-in" id="hgIn"></div></div>');
  $('#hgIn').innerHTML = `<div class="ps-top"><span class="hg-ttl">${hs && hs.title ? esc(hs.title) : ''}</span><span></span><button class="hg-x" onclick="hgClose()">✕</button></div>` + html;
  $('#hgSet').classList.add('open');
}
function hgClose() { hgStopTick(); hs = null; const el = $('#hgSet'); if (el) el.classList.remove('open'); renderAll(); }
function hgStart() {
  const G = suggest(sel); if (G.id === 'rest') return hgRecovery();
  const P = plan(G.id, G); hs = { kind: 'sess', id: G.id, title: P.name.toUpperCase(), P, done: [], min: P.total, eff: P.effort, t0: Date.now() };
  hgSessDraw();
}
function hgSessDraw() {
  const P = hs.P, canCount = !!window.bpOpen && hs.id !== 'easy' && !['speed', 'iq', 'move'].includes(P.focusKey);
  hgSheet(`<h2 class="ps-h">${P.name}</h2><p class="ps-p">${P.total} min · effort ${P.effort} · includes ${H.warmupMin + H.cooldownMin + H.stretchMin} min warm-up, cooldown and stretch</p>
    <div class="hg-sl">${P.steps.map((s, i) => `<div class="${hs.done.includes(i) ? 'hg-ok' : ''}"><button class="hg-tick" onclick="hgStep(${i})"><i>${hs.done.includes(i) ? '✓' : i + 1}</i><span>${esc(s)}</span></button>
      ${i === 1 && canCount ? `<button class="hg-sm" onclick="bpOpen('skill')">Count reps</button>` : ''}${/cooldown|stretch|Mobility/i.test(s) ? `<button class="hg-sm" onclick="hgRecovery('Home stretch')">Guided stretch</button>` : ''}</div>`).join('')}</div>
    <div class="hg-h">WHEN YOU'RE DONE</div>
    <div class="hg-fin"><label><span>Minutes</span><input type="number" inputmode="numeric" id="hgMin" value="${hs.min}" oninput="hgMinIn(this.value)"></label>
      <div><span>Effort (1–10)</span><div class="hg-eff">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class="${hs.eff === n ? 'on' : ''}" onclick="hgEff(${n})">${n}</button>`).join('')}</div></div></div>
    <p class="hg-fine">Session load = minutes × effort = <b id="hgLoad">${hs.min * hs.eff}</b></p>
    <button class="go hg-gb" onclick="hgFinish()">Save session</button>`);
}
function hgMinIn(v) { hs.min = +v || 0; const el = $('#hgLoad'); if (el) el.textContent = hs.min * hs.eff; }
function hgStep(i) { hs.done = hs.done.includes(i) ? hs.done.filter(x => x !== i) : [...hs.done, i]; hs.min = +($('#hgMin') || {}).value || hs.min; hgSessDraw(); }
function hgEff(n) { hs.eff = n; hs.min = +($('#hgMin') || {}).value || hs.min; hgSessDraw(); }
function hgFinish() {
  const min = Math.round(+$('#hgMin').value); if (!(min > 0)) return showToast('Type the minutes');
  const k = sel, d = db[k] = db[k] || blankDay(), t = k === todayKey() ? Math.max(0, Math.round(nowMin() / 5) * 5 - min) : H.defaultEndTime - min;
  const FC = { speed: ['speed'], fin: ['fin'], drib: ['drib', 'mast'], pass: ['pass'], aerial: ['core'] };
  const cats = hs.P.focusKey ? (FC[hs.P.focusKey] || []) : hs.id === 'skill' ? ['speed'] : hs.id === 'strength' ? ['str'] : [];
  d.entries.push({ id: uid(), cat: 'train', type: hs.P.name + ' session', t, min, rpe: hs.eff, cats, guide: true });
  if (hs.id !== 'easy') d.rest = false;
  if (hs.P.goal && hs.done.includes(hs.P.goal.idx) && typeof markAct === 'function') { try { markAct(hs.P.goal.pi, hs.P.goal.ai, k, true); savePrefs(); } catch (e) { console.error(e); } }
  save(); const load = min * hs.eff; hgClose(); showToast(`Saved · load ${load}`);
}

/* =====================================================================
   RECOVERY TIMER (counts only at 10+ min, done with this timer)
   ===================================================================== */
let hgTick = null;
const hgStopTick = () => { if (hgTick) clearInterval(hgTick); hgTick = null; };
function hgRecovery(type) {
  if (!type) { hs = { kind: 'pick', title: 'RECOVERY' };
    return hgSheet(`<h2 class="ps-h">Recovery</h2><p class="ps-p">Anywhere counts: home, field, gym, studio. It counts at ${H.recoveryMinMin}+ min with this timer.</p>
      <div class="hg-types">${H.recoveryTypes.map(t => `<button onclick="hgRecovery('${t}')"><b>${t}</b><span>${t === 'Home stretch' ? `Guided, moves on by itself · ${hgRoutineMin()} min` : 'Timer'}</span></button>`).join('')}</div>
      ${suggest(sel).id === 'rest' ? `<p class="hg-fine">On a rest day, a ${H.restDayRecovery.join(', ').replace(/, ([^,]*)$/, ' or $1').toLowerCase()} session can count as the day's recovery. Optional.</p>` : ''}`); }
  const back = hs && hs.kind === 'sess' ? hs : null;
  hs = { kind: 'rec', type, title: type.toUpperCase(), t0: Date.now(), paused: 0, pausedAt: null, back, steps: type === 'Home stretch' ? hgRoutine() : null };
  hgStopTick(); hgTick = setInterval(hgRecDraw, 500); hgRecDraw();
}
function hgRoutine() { const out = [];
  for (let r = 0; r < H.stretchRounds; r++) H.stretchRoutine.forEach(([n, sides]) => { if (sides === 2) { out.push([n + ' · left', H.stretchSec]); out.push([n + ' · right', H.stretchSec]); } else out.push([n, H.groinSec]); });
  return out; }
const hgRoutineMin = () => Math.round(hgRoutine().reduce((a, s) => a + s[1], 0) / 60);
const hgElapsed = () => { const r = hs; return ((r.pausedAt || Date.now()) - r.t0 - r.paused) / 1000; };
function hgRecDraw() {
  if (!hs || hs.kind !== 'rec') return hgStopTick();
  const sec = hgElapsed(), mins = Math.floor(sec / 60), ss = Math.floor(sec % 60), ok = sec >= H.recoveryMinMin * 60;
  let cur = '';
  if (hs.steps) { let t = 0, i = 0; for (; i < hs.steps.length; i++) { if (sec < t + hs.steps[i][1]) break; t += hs.steps[i][1]; }
    if (i >= hs.steps.length) { cur = `<div class="hg-st"><b>Routine done</b><span>Save it below</span></div>`; if (!hs.pausedAt) { hs.pausedAt = Date.now(); hgBuzz(); } }
    else { if (hs.si !== i) { if (hs.si != null) hgBuzz(); hs.si = i; } const left = Math.ceil(t + hs.steps[i][1] - sec), nx = hs.steps[i + 1];
      cur = `<div class="hg-st"><small>${i + 1} of ${hs.steps.length}</small><b>${esc(hs.steps[i][0])}</b><em>${left}s</em><span>${nx ? 'Next: ' + esc(nx[0]) : 'Last one'}</span></div>`; } }
  hgSheet(`${cur}<div class="hg-clock"><b>${mins}:${pad(ss)}</b><span class="${ok ? 'ok' : ''}">${ok ? '✓ Counts as recovery' : `Counts at ${H.recoveryMinMin}:00`}</span></div>
    <div class="hg-btns"><button class="hg-rec" onclick="hgPause()">${hs.pausedAt ? 'Resume' : 'Pause'}</button><button class="hg-go" onclick="hgRecSave()">Stop & save</button></div>`);
}
function hgBuzz() { try { navigator.vibrate && navigator.vibrate(250); } catch (e) {} }
function hgPause() { if (hs.pausedAt) { hs.paused += Date.now() - hs.pausedAt; hs.pausedAt = null; } else hs.pausedAt = Date.now(); hgRecDraw(); }
function hgRecSave() {
  const min = Math.floor(hgElapsed() / 60), type = hs.type, back = hs.back; hgStopTick();
  if (min < H.recoveryMinMin) { askConfirm(`${min} min: doesn't count yet`, `Recovery counts at ${H.recoveryMinMin}+ min with the timer.`, 'Keep going', () => { hgRecDraw(); hgTick = setInterval(hgRecDraw, 500); }); return; }
  const k = sel, d = db[k] = db[k] || blankDay(), name = { 'Home stretch': 'Stretching', 'Foam roll': 'Foam rolling' }[type] || type;
  d.entries.push({ id: uid(), cat: 'mob', type: name, rec: type, min, t: k === todayKey() ? Math.max(0, Math.round(nowMin() / 5) * 5 - min) : null, guided: true });
  save(); showToast(`✓ ${min} min recovery saved`);
  if (back) { hs = back; hgSessDraw(); } else hgClose();
}

/* ---------- hook in: Home is replaced on screen, nothing else changes ---------- */
const _rt = renderToday;
renderToday = function () { const r = _rt.apply(this, arguments); try { renderHome(); } catch (e) { console.error(e); } return r; };
// the old "yesterday, wrapped" score pop-up belongs to the old Home: close it
// the floating green button = your day recap. Give it a label so its purpose is obvious.
try { const bd = $('#buddy'); if (bd && !bd.querySelector('em')) { bd.insertAdjacentHTML('beforeend', '<em>Day recap</em>'); bd.classList.add('hg-bd'); } } catch (e) {}
Object.assign(window, { hgChart, hgPrioWeeks, hgTog, hgDismiss, hgPrioPick, hgPrioTap, hgPrioSave, hgHow, hgMinIn, hgStart, hgClose, hgOver, hgInfo, hgStep, hgEff, hgFinish, hgRecovery, hgPause, hgRecSave, renderHome, hgSuggest: suggest });
try { renderHome(); } catch (e) { console.error(e); }
})();
