/* =====================================================================
   FORM: THE RONALDO BLUEPRINT. How every session, day and week is built.
   An add-on: it sits on top of the app and never changes the screens you already have.
   - Home gets ONE small card (under "+ Log activity"). Tap it to open the Blueprint.
   - Settings gets a BLUEPRINT section.
   Rules and numbers live in blueprintRules.js.
   Saved:
     prefs.bp  = { start, week[7], work[], bed, wake, nudge, focus{start,imp,mnt[]}, skills{}, pre{on,start,game,kill[]},
                   rev{weekKey:{best,lesson}}, easy{day:reason}, pm{day:1}, over{day:type}, pain[] }   (syncs)
     db[day].bp = { ticks{}, sk, goal, cue, press[], ovr, sets[{r[],note,mode}], cur[], t0, t1, qd, pain, ended,
                    entry, j{worked,change}, partner, read }                                          (syncs)
   ===================================================================== */
(function () {
const R = window.BLUEPRINT;
if (!R) return;
const BPB = () => { const B = prefs.bp || (prefs.bp = {});
  if (!B.week) B.week = [...R.weekTemplate];
  if (!B.work) B.work = (typeof spPlan === 'function' && spPlan() && spPlan().late && spPlan().late.length) ? [...spPlan().late] : [...R.workNights];
  if (!B.start) B.start = weekStart(todayKey());
  if (!B.pmDow) B.pmDow = [...(R.afternoon || [])];
  B.focus = B.focus || { start: weekStart(todayKey()), imp: null, mnt: [] };
  B.skills = B.skills || {}; B.rev = B.rev || {}; B.easy = B.easy || {}; B.pm = B.pm || {}; B.over = B.over || {}; B.pain = B.pain || [];
  B.pre = B.pre || { on: false, start: null, game: '', kill: [] };
  return B; };
const dowOf = k => (fromIso(k).getDay() + 6) % 7;                 // 0 = Monday
const dayBp = k => { db[k] = db[k] || blankDay(); return db[k].bp || (db[k].bp = { ticks: {} }); };
const peekBp = k => (db[k] && db[k].bp) || { ticks: {} };
const bpSave = () => { save(); };
const skillsAll = () => { const B = BPB(), out = {}; for (const id in R.skills) out[id] = { id, ...R.skills[id], ...(B.skills[id] || {}) };
  for (const id in B.skills) if (!out[id]) out[id] = { id, ...B.skills[id] }; for (const id in out) if (out[id].gone) delete out[id]; return out; };
const SKILL_CATS = { weakfin: ['fin', 'weak'], firstfin: ['fin'], onevone: ['fin'], headers: [], dribble: ['drib'], crossing: ['pass'], halfturn: ['touch'] };
const pctOf = s => s.r.length ? Math.round(s.r.filter(Boolean).length / s.r.length * 100) : 0;
const hm = t => { const [h, m] = String(t || '').split(':').map(Number); return isFinite(h) ? h * 60 + (m || 0) : null; };

/* ---------- 1. DAY TYPE for any day (template + rules) ---------- */
function bpWeekNo(k) { const B = BPB(), s = B.focus.start || B.start; const n = Math.floor((fromIso(weekStart(k)) - fromIso(weekStart(s))) / 864e5 / 7); return n < 0 ? 1 : (n % R.lightWeekEvery) + 1; }
function bpPre(k) { const P = BPB().pre; if (!P.on || !P.start) return null; const w = Math.floor((fromIso(k) - fromIso(P.start)) / 864e5 / 7) + 1;
  if (w < 1 || w > R.preseasonWeeks) return null; return { week: w, fitness: w <= R.fitnessFirstWeeks }; }
function bpType(k) {
  const B = BPB(), dow = dowOf(k), y = addDays(k, -1); let id = B.over[k] || B.week[dow] || 'easy', reason = '';
  const shiftLast = B.work.includes(dowOf(y));
  if (B.easy[k]) { if (R.dayTypes[id].hard) reason = B.easy[k]; id = R.dayTypes[id].hard ? 'easy' : id; }
  else if (!B.over[k] && R.dayTypes[id].hard && shiftLast && !B.pm[k] && !B.pmDow.includes(dow)) { reason = 'Morning after a late shift, so this morning is Easy. Or move the hard session to the afternoon.'; id = 'easy'; }
  const wn = bpWeekNo(k);
  return { id, T: R.dayTypes[id], reason, wn, light: wn === R.lightWeekEvery, pre: bpPre(k), shiftLast, shiftTonight: B.work.includes(dow), moved: !!B.pm[k] || (shiftLast && R.dayTypes[B.week[dow]].hard && B.pmDow.includes(dow)), planned: B.week[dow] };
}
// weekly rules: warnings for the template
function bpWeekWarn(week, work, pm) {
  const W = [], hard = i => R.dayTypes[week[(i + 7) % 7]].hard;
  for (let i = 0; i < 7; i++) {
    if (hard(i) && hard(i + 1)) W.push(`${DOW[i]} and ${DOW[(i + 1) % 7]} are both hard. Put an Easy or Rest day between.`);
    if (hard(i) && work.includes((i + 6) % 7) && !(pm || []).includes(i)) W.push(`${DOW[i]} is the morning after a late shift. It turns Easy unless you move it to the afternoon.`);
  }
  if (week.filter(t => t === 'rest').length < R.minRestDays) W.push('You need at least 1 Rest day a week.');
  return W;
}

/* ---------- 2. THE SESSION in the fixed order ---------- */
function bpRows(k) {
  const D = bpType(k), b = D.T.blocks, half = D.light ? ' (light week: half)' : '';
  if (b.rest) return [{ id: 'rest', name: R.restDay.name, time: R.restDay.time, note: R.restDay.note, opt: true }];
  const base = id => R.blocks.find(x => x.id === id), rows = [];
  const warm = base('warm'); rows.push({ ...warm });
  if (b.skill === 'light') rows.push({ id: 'skill', name: 'Light touches or pickup', time: '15–30 min', note: 'Low effort. Enjoy the ball. No scoring today.', light: true });
  else if (D.pre && D.pre.fitness && D.id === 'skill') rows.push({ id: 'skill', name: 'Short skill touch', time: '10 min', note: `Pre-season week ${D.pre.week}: fitness first. Short touches only.`, deliberate: true, cap: 10 });
  else if (b.skill) { const [a, z] = b.skill, S = base('skill');
    rows.push({ ...S, name: a === z ? 'Short skill touch' : S.name, time: a === z ? `${a} min` : `${D.light ? Math.round(a / 2) : a}–${D.light ? Math.round(z / 2) : z} min${half}`,
      note: a === z ? 'Heavy-leg day: a short touch only. No long finishing.' : S.note, deliberate: true, cap: D.light ? Math.round(z / 2) : z }); }
  if (b.speed) rows.push({ ...base('speed'), time: base('speed').time + half, pairs: R.speedPairs });
  if (b.phys === 'lift') rows.push({ ...base('phys'), name: 'Lifting', time: base('phys').time + half });
  else if (b.phys === 'light') rows.push({ ...base('phys'), name: D.pre && D.pre.fitness ? 'Conditioning' : 'Light physical', time: D.pre && D.pre.fitness ? '20–30 min' : '10–15 min', opt: !(D.pre && D.pre.fitness) });
  const cool = base('cool'); rows.push({ ...cool, name: D.id === 'easy' ? 'Cooldown + mobility' : cool.name });
  if (b.fuel) rows.push({ ...base('fuel') });
  rows.push({ ...base('jrnl') });
  return rows;
}
const snackOn = k => getDay(k).entries.some(e => e.cat === 'meal' && e.type === 'Recovery snack');
const speedOnDay = k => getDay(k).entries.some(e => e.cat === 'train' && (e.kind === 'Speed' || /speed/i.test(e.type)) && !e.bp);
function bpTicked(k, id) {
  const s = peekBp(k);
  if (id === 'fuel') return snackOn(k);
  if (id === 'jrnl') return !!(s.j && ((s.j.worked || '').trim() || (s.j.change || '').trim()));
  if (id === 'speed') return !!s.ticks.speed || speedOnDay(k);
  return !!s.ticks[id];
}
const bpComplete = k => { if (bpType(k).id === 'rest') return false; return R.mustTick.every(id => bpTicked(k, id)); };
function bpProgress(k) { const rows = bpRows(k), n = rows.filter(r => bpTicked(k, r.id)).length; return { n, of: rows.length, rows }; }

// when a session becomes Complete it is logged as a training session (so it counts everywhere else in FORM)
function bpSyncEntry(k) {
  const s = dayBp(k), d = db[k], D = bpType(k), on = bpComplete(k);
  const has = s.entry && d.entries.find(e => e.id === s.entry);
  if (on && !has) {
    const sk = s.sk && skillsAll()[s.sk], mins = Math.round(((s.t1 || 0) - (s.t0 || 0)) / 60000);
    const min = 12 + (D.id === 'easy' ? 20 : (mins > 0 && mins < 120 ? mins : (D.id === 'strength' ? 10 : 30))) + (D.T.blocks.speed && bpTicked(k, 'speed') && !speedOnDay(k) ? 12 : 0) + (bpTicked(k, 'phys') ? 20 : 0) + 10;
    const cats = [...(sk ? SKILL_CATS[s.sk] || [] : []), ...(D.id === 'skill' ? ['speed'] : []), ...(D.id === 'strength' ? ['str'] : [])];
    const e = { id: uid(), cat: 'train', type: D.T.name + ' session', t: k === todayKey() ? Math.max(0, Math.round(nowMin() / 5) * 5 - min) : 17 * 60, min, rpe: D.id === 'easy' ? 3 : 7, cats, bp: true };
    if (sk) e.note = `${sk.name} ${bpScore(s) || ''}`.trim();
    d.entries.push(e); d.rest = false; s.entry = e.id; return 'added';
  }
  if (!on && has) { d.entries = d.entries.filter(e => e.id !== s.entry); s.entry = null; return 'removed'; }
  return '';
}
function bpTick(k, id) {
  if (id === 'fuel') { const d = db[k] = db[k] || blankDay(), i = d.entries.findIndex(e => e.cat === 'meal' && e.type === 'Recovery snack');
    if (i >= 0) d.entries.splice(i, 1); else d.entries.push({ id: uid(), cat: 'meal', type: 'Recovery snack', t: k === todayKey() ? Math.round(nowMin() / 5) * 5 : null }); }
  else if (id === 'jrnl') return bpGo('j');
  else { const s = dayBp(k); s.ticks[id] = !s.ticks[id]; if (id === 'speed' && speedOnDay(k)) s.ticks.speed = true; }
  const ch = bpSyncEntry(k); bpSave(); bpDraw(); renderAll();
  if (ch === 'added') showToast('✓ Session complete. Added to your log');
  else if (ch === 'removed') showToast('Not complete: warm-up and cooldown are both needed');
}

/* ---------- 3. DELIBERATE BLOCK ---------- */
function bpScore(s) { const all = (s.sets || []).flatMap(x => x.r); if (!all.length) return ''; return `${Math.round(all.filter(Boolean).length / all.length * 10)}/10`; }
function bpJudge(s) {
  const sets = s.sets || [], n = R.setsToJudge, last = sets.slice(-n).map(pctOf), [lo, hi] = R.sweetSpot;
  let msg = '', kind = '';
  if (last.length === n && last.every(p => p > hi)) { msg = 'Too easy. Add pressure, distance or speed.'; kind = 'up'; }
  else if (last.length === n && last.every(p => p < lo)) { msg = 'Too hard. Simplify it.'; kind = 'down'; }
  else if (sets.length) { const p = pctOf(sets[sets.length - 1]); msg = p >= lo && p <= hi ? `${p}%: in the sweet spot (${lo}–${hi}%).` : p > hi ? `${p}%: a bit easy.` : `${p}%: a bit hard.`; }
  const drop = sets.length >= 2 && !s.qd && pctOf(sets[sets.length - 1]) <= pctOf(sets[0]) - R.qualityDropPoints;
  return { msg, kind, drop };
}
const bpMinsToday = s => s.t0 ? Math.round(((s.t1 || Date.now()) - s.t0) / 60000) : 0;
function bpLastChange(skId, beforeK) {          // "one thing to change next time" from the last session of this skill
  for (let i = 1; i <= 60; i++) { const k = addDays(beforeK, -i), s = db[k] && db[k].bp; if (s && s.sk === skId && s.j && (s.j.change || '').trim()) return { k, text: s.j.change.trim() }; }
  return null;
}
function bpRep(hit) {
  const k = bpK, s = dayBp(k); if (s.t1) return;
  if (!s.t0) s.t0 = Date.now();
  if (!s.sk) s.sk = BPB().focus.imp || null;
  s.cur = s.cur || []; s.cur.push(hit ? 1 : 0);
  if (s.cur.length >= R.repsPerSet) { const mode = bpSetMode(s); s.sets = s.sets || []; s.sets.push({ r: s.cur, note: '', mode }); s.cur = []; bpAsk = true; }
  bpSave(); bpDraw();
}
function bpUndo() { const s = dayBp(bpK); if (s.cur && s.cur.length) s.cur.pop(); else if (s.sets && s.sets.length) { s.cur = s.sets.pop().r; s.cur.pop(); } bpAsk = false; bpSave(); bpDraw(); }
function bpSetMode(s) { if (!s.ovr) return ''; const n = (s.sets || []).length; return n % 3 === 0 ? 'over' : 'rel'; }   // 1 overloaded, then 2 released, repeat
function bpEndSkill(why) {
  const k = bpK, s = dayBp(k);
  if (s.cur && s.cur.length) { s.sets = s.sets || []; s.sets.push({ r: s.cur, note: '', mode: bpSetMode(s) }); s.cur = []; }
  s.t1 = Date.now(); if (why === 'qd') s.qd = true; s.ticks.skill = true;
  bpSyncEntry(k); bpSave(); bpView = 'today'; bpDraw(); renderAll();
  showToast(why === 'qd' ? 'Quality\'s gone, skill work done for today 👍' : `✓ Skill block done${bpScore(s) ? ' · ' + bpScore(s) : ''}`);
}

/* ---------- 5. RECOVERY % (boxes ticked ÷ boxes due) ---------- */
function bpRecovery(k) {
  const D = bpType(k), d = getDay(k), boxes = [];
  const sl = D.T.hard ? R.sleepTargetHard : R.sleepTarget;
  boxes.push({ id: 'sleep', name: `Sleep ${sl}+ hrs`, ok: d.sleepSet && d.sleep >= sl });
  if (D.id !== 'rest') {
    boxes.push({ id: 'warm', name: 'Warm-up', ok: bpTicked(k, 'warm') });
    boxes.push({ id: 'cool', name: 'Cooldown + stretch', ok: bpTicked(k, 'cool') });
    if (D.T.blocks.fuel) boxes.push({ id: 'fuel', name: 'Ate after training', ok: snackOn(k) });
  } else boxes.push({ id: 'restd', name: 'Rest day kept', ok: !d.entries.some(e => e.cat === 'train' && (e.rpe || 0) >= 6) });
  const mains = new Set(d.entries.filter(e => e.cat === 'meal' && MAIN_MEALS.includes(e.type)).map(e => e.type)).size;
  boxes.push({ id: 'meals', name: '3 meals + 1 snack', ok: mains >= 3 && snackOn(k) });
  const ok = boxes.filter(b => b.ok).length;
  return { boxes, ok, pct: Math.round(ok / boxes.length * 100) };
}
function bpFood(type) { const k = bpK, d = db[k] = db[k] || blankDay(), i = d.entries.findIndex(e => e.cat === 'meal' && e.type === type);
  if (i >= 0) d.entries.splice(i, 1); else d.entries.push({ id: uid(), cat: 'meal', type, t: k === todayKey() ? Math.round(nowMin() / 5) * 5 : null });
  bpSyncEntry(k); bpSave(); bpDraw(); renderAll(); }

/* ---------- 6. SLEEP ---------- */
function bpSleepDefaults(k) { const c = ci(k), y = ci(addDays(k, -1)), B = BPB(); return { bed: c.bed || y.bed || B.bed || R.bedtime, wake: c.wake || y.wake || B.wake || R.wake }; }
function bpHours(bed, wake) { const b = hm(bed), w = hm(wake); if (b == null || w == null) return 0; let m = w - b; if (m <= 0) m += 1440; return Math.round(m / 60 * 4) / 4; }
function bpSaveSleep() {
  const k = bpK, bed = $('#bpBed').value, wake = $('#bpWake').value, h = bpHours(bed, wake);
  if (!h) return showToast('Pick both times');
  const d = db[k] = db[k] || blankDay(); d.sleep = h; d.sleepSet = true; d.ci = d.ci || {}; d.ci.bed = bed; d.ci.wake = wake;
  bpSave(); bpDraw(); renderAll(); showToast(`✓ ${h}h sleep saved`);
}
function bpWeekendSleep() {        // the night before a day is saved on that day: Sat + Sun mornings = Fri + Sat nights
  const wk = [], we = [], mon = [];
  for (let i = 1; i <= 28; i++) { const k = addDays(todayKey(), -i), d = db[k]; if (!d || !d.sleepSet) continue; const w = dowOf(k);
    (w === 5 || w === 6 ? we : wk).push(d.sleep); if (w === 0) mon.push(d.sleep); }
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
  return { wk: avg(wk), we: avg(we), n: wk.length + we.length };
}

/* ---------- 8. JOINT PAIN ---------- */
function bpPain() {
  askConfirm('Knees burning or joint pain?', 'The session ends now and tomorrow becomes an Easy day.', 'End session', () => {
    const k = bpK, s = dayBp(k), B = BPB(); s.pain = true; s.ended = true; if (s.t0 && !s.t1) s.t1 = Date.now();
    B.pain = [...new Set([...B.pain, k])].filter(x => x >= addDays(todayKey(), -60));
    B.easy[addDays(k, 1)] = 'Joint pain yesterday, so today is Easy.';
    bpSave(); savePrefs(); bpDraw(); renderAll();
    showToast(bpPainCount() >= R.painLimit ? 'Get this checked by a physio.' : 'Session ended. Tomorrow is Easy.');
  });
}
const bpPainCount = () => BPB().pain.filter(x => x > addDays(todayKey(), -R.painWindowDays)).length;

/* ---------- 9. PRE-SEASON: the 5 Rs ---------- */
function bp5R(k) {
  const d = getDay(k), s = peekBp(k), mains = new Set(d.entries.filter(e => e.cat === 'meal' && MAIN_MEALS.includes(e.type)).map(e => e.type)).size;
  return [
    ['Reps', bpComplete(k) || d.entries.some(e => e.cat === 'train')],
    ['Refuel', mains >= 3],
    ['Recover', bpTicked(k, 'cool') || d.entries.filter(e => e.cat === 'mob').reduce((a, e) => a + (e.min || 0), 0) >= 10],
    ['Rest', d.sleepSet && d.sleep >= R.sleepTarget],
    ['Read', !!s.read],
  ];
}
function bpRead() { const s = dayBp(bpK); s.read = !s.read; bpSave(); bpDraw(); renderBpCard(); }
const bpCountdown = () => { const g = BPB().pre.game; if (!BPB().pre.on || !g) return null; const n = Math.round((fromIso(g) - fromIso(todayKey())) / 864e5); return n >= 0 ? n : null; };

/* =====================================================================
   SCREENS
   ===================================================================== */
let bpView = 'today', bpK = todayKey(), bpOpenRow = null, bpAsk = false, bpQ = '', bpEditId = null, bpTab = 'today';
function bpOpen(view, k) {
  if (!document.getElementById('bpSet')) document.body.insertAdjacentHTML('beforeend', '<div class="plan-set bp-set" id="bpSet"><div class="plan-set-in" id="bpIn"></div></div>');
  BPB(); bpK = k || (typeof sel !== 'undefined' ? sel : todayKey()); bpView = view || 'today'; if (['today', 'week', 'focus', 'jrnl', 'pre'].includes(bpView)) bpTab = bpView;
  bpDraw(); const el = $('#bpSet'); el.classList.add('open'); el.scrollTop = 0;
}
function bpClose() { const el = $('#bpSet'); if (el) el.classList.remove('open'); bpAsk = false; renderAll(); }
function bpGo(v) { bpView = v; if (['today', 'week', 'focus', 'jrnl', 'pre'].includes(v)) bpTab = v; bpAsk = false; bpDraw(); const el = $('#bpSet'); if (el) el.scrollTop = 0; }
function bpDraw() {
  const el = $('#bpIn'); if (!el || !$('#bpSet')) return;
  const tabs = [['today', 'Today'], ['week', 'Week'], ['focus', 'Focus'], ['jrnl', 'Journal'], ...(BPB().pre.on ? [['pre', 'Pre-season']] : [])];
  const sub = !['today', 'week', 'focus', 'jrnl', 'pre'].includes(bpView);
  const top = sub ? `<div class="ps-top"><button class="bp-x" onclick="bpGo('${bpTab}')">‹ Back</button><span></span><button class="bp-x" onclick="bpClose()">✕</button></div>`
    : `<div class="ps-top"><span class="bp-ttl">BLUEPRINT</span><span></span><button class="bp-x" onclick="bpClose()">✕</button></div>
       <div class="bp-tabs">${tabs.map(([id, n]) => `<button class="${bpView === id ? 'on' : ''}" onclick="bpGo('${id}')">${n}</button>`).join('')}</div>`;
  const body = { today: bpTodayHTML, week: bpWeekHTML, focus: bpFocusHTML, jrnl: bpJrnlHTML, pre: bpPreHTML, skill: bpSkillHTML, j: bpJHTML, rev: bpRevHTML, edit: bpEditHTML, typepick: bpTypePickHTML }[bpView] || bpTodayHTML;
  el.innerHTML = top + body();
}
const tickI = on => `<i class="bp-tk ${on ? 'bp-ok' : ''}">${on ? '✓' : ''}</i>`;

// ---- TODAY ----
function bpTodayHTML() {
  const k = bpK, D = bpType(k), s = peekBp(k), P = bpProgress(k), rec = bpRecovery(k), d = getDay(k), B = BPB();
  const isToday = k === todayKey(), notes = [];
  if (D.reason) notes.push(D.reason);
  if (D.shiftLast) notes.push('Late shift last night. Sleep in. Aim for 8 hrs (about 2am–10am).');
  if (D.shiftTonight && isToday) notes.push(`Work tonight till ${R.shiftEnds.replace(/^0/, '')}am. Tomorrow morning is Easy.`);
  if (d.sleepSet && d.sleep < R.shortNight) notes.push('Short night. Take a nap if you can, and keep today Easy or skill-only.');
  if (D.light) notes.push(`Week ${R.lightWeekEvery} of ${R.lightWeekEvery}: light week. About half the volume.`);
  const dow = dowOf(k), strict = !!D.pre, eve = !isToday || nowMin() >= 17 * 60;
  if ((dow === 4 || dow === 5 || strict) && eve) notes.push(`Bedtime ${B.bed || R.bedtime}, same as weekdays${strict ? `. Wake ${B.wake || R.wake}, every day this pre-season` : ''}.`);
  if (B.nudge !== false && (dow === 4 || dow === 5) && eve) notes.push('Is this going to help me?');
  const ch = s.sk ? bpLastChange(s.sk, k) : (B.focus.imp ? bpLastChange(B.focus.imp, k) : null);
  const pains = bpPainCount();
  const movable = !D.moved && D.shiftLast && R.dayTypes[D.planned].hard && !B.easy[k] && !B.over[k];
  return `<div class="bp-day">
      <div><small>${isToday ? 'TODAY' : esc(noteDate(k)).toUpperCase()} · ${DOW_LONG[dow].toUpperCase()}</small><b>${D.T.name}</b><span>${esc(D.T.legs)}${D.moved ? ' · afternoon session' : ''}${D.pre ? ` · Pre-season week ${D.pre.week}` : ''}</span></div>
      <div class="bp-ring" style="--p:${rec.pct}%"><b>${rec.pct}%</b><small>Recovery</small></div></div>
    ${notes.map(n => `<p class="bp-note">${esc(n)}</p>`).join('')}
    ${movable ? `<button class="bp-link" onclick="BPset('pm', '${k}')">Move the ${R.dayTypes[D.planned].name} session to the afternoon instead ›</button>` : ''}
    <div class="bp-chg"><button class="bp-link" onclick="bpGo('typepick')">Change today's day type ›</button></div>
    ${ch ? `<div class="bp-carry"><small>LAST TIME YOU SAID · ${esc(noteDate(ch.k))}</small><b>${esc(ch.text)}</b></div>` : ''}
    ${s.ended ? `<div class="bp-stop">Session ended (joint pain). Tomorrow is Easy.${pains >= R.painLimit ? ' <b>Get this checked by a physio.</b>' : ''}</div>` : ''}
    <div class="bp-h"><span>SESSION</span><em>${D.id === 'rest' ? '' : bpComplete(k) ? '<b class="bp-done">✓ Complete</b>' : `${P.n}/${P.of} · Complete needs warm-up + cooldown`}</em></div>
    <div class="bp-rows">${P.rows.map((r, i) => { const on = bpTicked(k, r.id), open = bpOpenRow === r.id;
      const det = [r.note ? `<p>${esc(r.note)}</p>` : '', r.list ? `<ul>${r.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
        r.pairs ? `<p class="bp-sm"><b>Overload → release</b></p><ul>${r.pairs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '',
        r.id === 'speed' ? `<button class="bp-mini" onclick="bpClose(); startSpeedSession()">Open the guided speed session ›</button>${speedOnDay(k) ? '<p class="bp-sm">Speed session logged today ✓</p>' : ''}` : '',
        r.id === 'fuel' ? '<p class="bp-sm">Ticking this also ticks "Post-training snack" below.</p>' : ''].join('');
      const act = r.deliberate ? `<button class="bp-go" onclick="bpGo('skill')">${s.t1 ? (bpScore(s) || 'Done') : s.t0 ? 'Continue' : 'Start'}</button>`
        : r.id === 'jrnl' ? `<button class="bp-go" onclick="bpGo('j')">${on ? 'Edit' : 'Write'}</button>` : '';
      return `<div class="bp-row ${on ? 'bp-on' : ''} ${open ? 'open' : ''}">
        <div class="bp-rh"><button class="bp-tb" onclick="bpTick('${k}', '${r.id}')" aria-label="Tick">${tickI(on)}</button>
          <button class="bp-rt" onclick="bpOpenRow = bpOpenRow === '${r.id}' ? null : '${r.id}'; bpDraw()"><small>${i + 1}</small><div><b>${esc(r.name)}${r.opt ? ' <em>optional</em>' : ''}</b><span>${esc(r.time)}${r.id === 'warm' ? ' · Dynamic before, static holds after' : ''}</span></div></button>${act}</div>
        ${open && det ? `<div class="bp-det">${det}</div>` : ''}</div>`; }).join('')}</div>
    ${BPB().pre.on && D.pre ? `<div class="bp-partner"><span>Trained with</span><input value="${esc(s.partner || '')}" placeholder="Training partner" onchange="BPset('partner', this.value)"></div>` : ''}
    ${D.id !== 'rest' && !s.ended && isToday ? '<button class="bp-pain" onclick="bpPain()">Knees burning / joint pain</button>' : ''}

    <div class="bp-h"><span>RECOVERY BUDGET</span><em>${rec.ok}/${rec.boxes.length} · ${rec.pct}%</em></div>
    <div class="bp-boxes">${rec.boxes.map(b => `<div class="${b.ok ? 'bp-on' : ''}">${tickI(b.ok)}<span>${esc(b.name)}</span></div>`).join('')}</div>
    <div class="bp-h"><span>FOOD</span><em>tap to tick</em></div>
    <div class="bp-food">${R.food.map(t => { const on = d.entries.some(e => e.cat === 'meal' && e.type === t); return `<button class="${on ? 'bp-on' : ''}" onclick="bpFood('${t}')">${tickI(on)}<span>${t === 'Recovery snack' ? 'Post-training snack' : t}</span></button>`; }).join('')}</div>
    ${bpSleepHTML(k)}
    ${D.pre ? bp5RHTML(k) : ''}
    ${dow === 6 ? `<button class="bp-big" onclick="bpGo('rev')">Sunday review · 2 min ›</button>` : ''}
    <div class="bp-fine">${R.notes.map(esc).join('<br>')}</div>`;
}
function bpSleepHTML(k) {
  const d = getDay(k), df = bpSleepDefaults(k), h = bpHours(df.bed, df.wake);
  return `<div class="bp-h"><span>SLEEP</span><em>${d.sleepSet ? `${d.sleep}h logged` : 'not logged yet'}</em></div>
    <div class="bp-sleep"><label><span>Bedtime</span><input type="time" id="bpBed" value="${df.bed}" oninput="bpSlPrev()"></label>
      <label><span>Woke up</span><input type="time" id="bpWake" value="${df.wake}" oninput="bpSlPrev()"></label>
      <div class="bp-slh"><b id="bpSlH">${h}h</b><small>target ${bpType(k).T.hard ? R.sleepTargetHard : R.sleepTarget}+</small></div></div>
    <button class="bp-mini wide" onclick="bpSaveSleep()">Save sleep</button>`;
}
function bpSlPrev() { const h = bpHours($('#bpBed').value, $('#bpWake').value), el = $('#bpSlH'); if (el) el.textContent = h + 'h'; }
function bp5RHTML(k) {
  const r = bp5R(k), n = bpCountdown();
  return `<div class="bp-h"><span>THE 5 Rs</span><em>${r.filter(x => x[1]).length}/5${n != null ? ` · ${n} days to the first game` : ''}</em></div>
    <div class="bp-5r">${r.map(([nm, on]) => nm === 'Read' ? `<button class="${on ? 'bp-on' : ''}" onclick="bpRead()">${tickI(on)}<span>Read 10 min</span></button>` : `<div class="${on ? 'bp-on' : ''}">${tickI(on)}<span>${nm}</span></div>`).join('')}</div>`;
}
function bpTypePickHTML() {
  const k = bpK, B = BPB(), cur = bpType(k).id;
  return `<h2 class="ps-h">Today's day type</h2><p class="ps-p">Only changes ${esc(noteDate(k).toLowerCase())}. Your week stays the same.</p>
    <div class="bp-pick">${Object.entries(R.dayTypes).map(([id, T]) => `<button class="${cur === id ? 'on' : ''}" onclick="BPset('over', '${id}')"><b>${T.name}</b><span>${esc(T.legs)}</span></button>`).join('')}</div>
    ${B.over[k] || B.easy[k] || B.pm[k] ? `<button class="bp-link" onclick="BPset('reset')">Back to the plan for today ›</button>` : ''}`;
}

// ---- DELIBERATE BLOCK ----
function bpSkillHTML() {
  const k = bpK, s = peekBp(k), B = BPB(), SK = skillsAll(), row = bpRows(k).find(r => r.id === 'skill') || { cap: 40 };
  const choices = [B.focus.imp, ...(B.focus.mnt || [])].filter(id => id && SK[id]);
  if (!choices.length && !s.sk) return `<h2 class="ps-h">Pick your focus first</h2><p class="ps-p">Choose 1 skill to Improve for the next ${R.focusWeeks} weeks. The block uses it.</p><button class="go bp-gb" onclick="bpGo('focus')">Pick my focus</button>`;
  const id = s.sk || choices[0], sk = SK[id] || { name: 'Skill', goal: '', cue: '' };
  if (!s.sk && db[k]) { const x = dayBp(k); x.sk = id; }
  const goal = s.goal ?? sk.goal, cue = s.cue ?? sk.cue, cur = s.cur || [], sets = s.sets || [], J = bpJudge(s), mins = bpMinsToday(s), ch = bpLastChange(id, k);
  const mode = s.ovr ? bpSetMode(s) : '', ended = !!s.t1;
  return `<h2 class="ps-h">${esc(sk.name)}</h2>
    ${choices.length > 1 && !sets.length && !cur.length ? `<div class="bp-chips">${choices.map(c => `<button class="${c === id ? 'on' : ''}" onclick="BPset('sk', '${c}')">${esc(SK[c].name)}${c === B.focus.imp ? ' · Improve' : ' · Maintain'}</button>`).join('')}</div>` : ''}
    ${ch ? `<div class="bp-carry"><small>CHANGE FROM LAST TIME</small><b>${esc(ch.text)}</b></div>` : ''}
    <label class="bp-fld"><span>GOAL</span><input value="${esc(goal)}" onchange="BPset('goal', this.value)"></label>
    <label class="bp-fld"><span>ONE CUE</span><input value="${esc(cue)}" onchange="BPset('cue', this.value)"></label>
    <div class="bp-tg">${R.pressure.map(p => `<button class="${(s.press || []).includes(p) ? 'on' : ''}" onclick="BPset('press', '${p}')">${esc(p)}</button>`).join('')}
      ${sk.over ? `<button class="${s.ovr ? 'on' : ''}" onclick="BPset('ovr')">Overload → Release</button>` : ''}</div>
    ${s.ovr && sk.over ? `<p class="bp-sm">Set ${sets.length + 1}: <b>${mode === 'over' ? 'OVERLOAD' : 'RELEASE'}</b> · ${esc(mode === 'over' ? sk.over : sk.release)}</p>` : ''}
    <div class="bp-timer"><span>${mins} min</span><small>${mins >= R.dailyCapMin ? `${R.dailyCapMin} min cap reached today. Stop here.` : mins >= row.cap ? `Past ${row.cap} min. Wrap it up.` : `Cap ${row.cap} min · phone away`}</small></div>
    ${ended ? `<div class="bp-res"><b>${bpScore(s) || '—'}</b><span>${s.qd ? "Quality's gone, skill work done for today 👍" : 'Skill block done'}</span></div>
      <button class="bp-link" onclick="BPset('reopen')">Reopen the block ›</button>`
    : `<div class="bp-set"><div class="bp-dots">${Array.from({ length: R.repsPerSet }, (_, i) => `<i class="${i < cur.length ? (cur[i] ? 'bp-hit' : 'bp-miss') : ''}"></i>`).join('')}</div>
        <small>Set ${sets.length + 1} · rep ${Math.min(cur.length + 1, R.repsPerSet)} of ${R.repsPerSet}</small></div>
      <div class="bp-yn"><button class="bp-no" onclick="bpRep(0)">✗</button><button class="bp-yes" onclick="bpRep(1)">✓</button></div>
      <button class="bp-link" onclick="bpUndo()">Undo last rep</button>`}
    ${J.msg ? `<p class="bp-judge ${J.kind}">${esc(J.msg)}</p>` : ''}
    ${J.drop && !ended ? `<div class="bp-drop">Your score fell ${R.qualityDropPoints}+ points from set 1. Quality dropped?<button onclick="bpEndSkill('qd')">End skill work</button></div>` : ''}
    ${bpAsk && sets.length && !ended ? `<label class="bp-fld"><span>CHANGE ONE THING? (OPTIONAL)</span><input placeholder="e.g. strike lower" onchange="BPset('note', this.value)"></label>` : ''}
    ${sets.length ? `<div class="bp-sets">${sets.map((x, i) => `<div><b>Set ${i + 1}</b><span>${x.r.filter(Boolean).length}/${x.r.length}</span><em>${pctOf(x)}%</em>${x.mode ? `<small>${x.mode === 'over' ? 'overload' : 'release'}</small>` : ''}${x.note ? `<small>${esc(x.note)}</small>` : ''}</div>`).join('')}</div>` : ''}
    ${ended ? '' : `<div class="bp-two"><button class="bp-qd" onclick="bpEndSkill('qd')">Quality dropped</button><button class="go bp-gb" onclick="bpEndSkill()">Finish block</button></div>`}
    <p class="bp-fine">Aim for ${R.sweetSpot[0]}–${R.sweetSpot[1]}% success. Vary it once the basic rep is solid: angles, distances, service.</p>`;
}

// ---- JOURNAL (after a session) ----
function bpJHTML() {
  const k = bpK, s = peekBp(k), sk = s.sk && skillsAll()[s.sk], j = s.j || {};
  const auto = sk ? `${sk.name}${bpScore(s) ? ' ' + bpScore(s) : ''}` : bpType(k).T.name;
  return `<h2 class="ps-h">Journal</h2><p class="ps-p">3 lines. One line each.</p>
    <div class="bp-fld ro"><span>1 · GOAL + SCORE</span><b>${esc(auto)}</b></div>
    <label class="bp-fld"><span>2 · WHAT WORKED</span><input id="bpJw" value="${esc(j.worked || '')}"></label>
    <label class="bp-fld"><span>3 · ONE THING TO CHANGE NEXT TIME</span><input id="bpJc" value="${esc(j.change || '')}"></label>
    <button class="go bp-gb" onclick="bpSaveJ()">Save</button>`;
}
function bpSaveJ() { const k = bpK, s = dayBp(k); s.j = { worked: $('#bpJw').value.trim(), change: $('#bpJc').value.trim(), at: Date.now() };
  bpSyncEntry(k); bpSave(); bpGo('today'); renderAll(); showToast('✓ Journal saved'); }

// ---- SUNDAY REVIEW ----
function bpWeekStats(ws) {
  let done = 0, sl = [], scores = [], rec = [];
  for (let i = 0; i < 7; i++) { const k = addDays(ws, i); if (k > todayKey()) break; const d = db[k], s = d && d.bp;
    if (bpComplete(k)) done++; if (d && d.sleepSet) sl.push(d.sleep); if (s && s.sk && bpScore(s)) scores.push(`${DOW[i]} ${skillsAll()[s.sk] ? skillsAll()[s.sk].name : ''} ${bpScore(s)}`); if (d) rec.push(bpRecovery(k).pct); }
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
  return { done, sleep: avg(sl), scores, rec: avg(rec) };
}
function bpRevHTML() {
  const ws = weekStart(bpK), W = bpWeekStats(ws), r = BPB().rev[ws] || {};
  return `<h2 class="ps-h">Sunday review</h2><p class="ps-p">2 minutes. Reflect on good weeks too, not just bad ones.</p>
    <div class="bp-stats"><div><b>${W.done}</b><small>sessions complete</small></div><div><b>${W.sleep ?? '—'}${W.sleep ? 'h' : ''}</b><small>sleep average</small></div><div><b>${W.rec ?? '—'}${W.rec != null ? '%' : ''}</b><small>recovery</small></div></div>
    ${W.scores.length ? `<div class="bp-h"><span>THIS WEEK'S SCORES</span></div><div class="bp-list">${W.scores.map(x => `<div>${esc(x)}</div>`).join('')}</div>` : ''}
    <label class="bp-fld"><span>BEST MOMENT THIS WEEK</span><input id="bpRb" value="${esc(r.best || '')}"></label>
    <label class="bp-fld"><span>BIGGEST LESSON</span><input id="bpRl" value="${esc(r.lesson || '')}"></label>
    <button class="go bp-gb" onclick="bpSaveRev('${ws}')">Save review</button>`;
}
function bpSaveRev(ws) { BPB().rev[ws] = { best: $('#bpRb').value.trim(), lesson: $('#bpRl').value.trim(), at: Date.now() }; savePrefs(); bpGo('jrnl'); showToast('✓ Review saved'); }

// ---- JOURNAL LIST (the belief bank) ----
function bpJrnlHTML() {
  const items = [], SK = skillsAll(), B = BPB();
  Object.keys(db).forEach(k => { const s = db[k] && db[k].bp; if (!s) return; const j = s.j || {}; if (!(j.worked || j.change || (s.sets || []).length)) return;
    items.push({ k, kind: 's', title: `${s.sk && SK[s.sk] ? SK[s.sk].name : bpType(k).T.name}${bpScore(s) ? ' ' + bpScore(s) : ''}`, lines: [j.worked && 'Worked: ' + j.worked, j.change && 'Change: ' + j.change].filter(Boolean) }); });
  Object.entries(B.rev).forEach(([ws, r]) => items.push({ k: addDays(ws, 6), kind: 'r', title: 'Weekly review', lines: [r.best && 'Best: ' + r.best, r.lesson && 'Lesson: ' + r.lesson].filter(Boolean) }));
  items.sort((a, b) => a.k < b.k ? 1 : -1);
  const q = bpQ.toLowerCase(), list = q ? items.filter(x => (x.title + ' ' + x.lines.join(' ')).toLowerCase().includes(q)) : items;
  return `<p class="ps-p bp-pp">Your belief bank: proof you're improving.</p>
    <input class="bp-search" placeholder="Search your journal" value="${esc(bpQ)}" oninput="bpQ = this.value; bpListOnly()">
    <button class="bp-big" onclick="bpK = todayKey(); bpGo('rev')">This week's review ›</button>
    <div id="bpJl">${bpJList(list)}</div>`;
}
function bpJList(list) { return list.length ? list.map(x => `<div class="bp-je ${x.kind === 'r' ? 'bp-rv' : ''}"><small>${esc(noteDate(x.k))}</small><b>${esc(x.title)}</b>${x.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>`).join('') : '<p class="bp-fine">Nothing yet. Finish a session and write your 3 lines.</p>'; }
function bpListOnly() { const t = bpQ; const html = bpJrnlHTML(); const tmp = document.createElement('div'); tmp.innerHTML = html; const el = $('#bpJl'); if (el) el.innerHTML = tmp.querySelector('#bpJl').innerHTML; bpQ = t; }

// ---- WEEK ----
function bpWeekHTML() {
  const B = BPB(), W = bpWeekWarn(B.week, B.work, B.pmDow), ws = weekStart(todayKey()), sl = bpWeekendSleep(), wn = bpWeekNo(todayKey());
  return `<p class="ps-p bp-pp">Week ${wn} of ${R.lightWeekEvery}${wn === R.lightWeekEvery ? ' · light week (about half the volume)' : ''}. Tap a day to change its type. Tap the moon for a late work night. A hard day after a shift runs in the afternoon, or turns Easy.</p>
    <div class="bp-week">${B.week.map((t, i) => { const k = addDays(ws, i), D = bpType(k), done = bpComplete(k);
      return `<div class="bp-wd ${k === todayKey() ? 'now' : ''}"><b>${DOW[i]}</b>
        <button class="bp-wt t-${t}" onclick="BPset('cycle', ${i})">${R.dayTypes[t].name}${D.id !== t ? `<small>→ ${D.T.name} this week</small>` : ''}</button>
        ${R.dayTypes[t].hard && B.work.includes((i + 6) % 7) ? `<button class="bp-pmb ${B.pmDow.includes(i) ? 'on' : ''}" onclick="BPset('pmdow', ${i})">${B.pmDow.includes(i) ? 'Afternoon' : 'Morning'}</button>` : ''}
        <span class="bp-wdone">${done ? '✓' : ''}</span>
        <button class="bp-moon ${B.work.includes(i) ? 'on' : ''}" onclick="BPset('work', ${i})" aria-label="Late work night">☾</button></div>`; }).join('')}</div>
    ${W.length ? `<div class="bp-warn">${W.map(w => `<p>${esc(w)}</p>`).join('')}</div>` : '<p class="bp-ok2">✓ Week follows the rules: no two hard days in a row, a rest day, no hard morning after a shift.</p>'}
    <button class="bp-link" onclick="BPset('tpl')">Reset to the default week ›</button>
    <div class="bp-h"><span>SLEEP: WEEKEND VS WEEKDAY</span><em>last 4 weeks</em></div>
    ${sl.n ? `<div class="bp-stats"><div><b>${sl.wk ?? '—'}${sl.wk ? 'h' : ''}</b><small>weekday nights</small></div><div><b>${sl.we ?? '—'}${sl.we ? 'h' : ''}</b><small>Fri + Sat nights</small></div></div>
      ${sl.wk && sl.we && sl.wk - sl.we >= 0.5 ? '<p class="bp-note">Weekends are costing you sleep. Keep the same bedtime on Friday and Saturday.</p>' : ''}` : '<p class="bp-fine">Log sleep for a week to see this.</p>'}
    <div class="bp-h"><span>SETTINGS</span></div>
    <div class="pf-set">
      <label class="bp-setrow"><span>Bedtime target</span><input type="time" value="${B.bed || R.bedtime}" onchange="BPset('bed', this.value)"></label>
      <label class="bp-setrow"><span>Wake target</span><input type="time" value="${B.wake || R.wake}" onchange="BPset('wake', this.value)"></label>
      <button onclick="BPset('nudge')">"Is this going to help me?" weekend nudge<span>${B.nudge === false ? 'Off' : 'On'}</span></button>
      <button onclick="bpGo('pre')">Pre-season mode<span>${B.pre.on ? 'On ›' : 'Off ›'}</span></button>
    </div>
    <p class="bp-fine">Rules: never heavy legs and long finishing on the same day · no two hard days in a row · at least 1 rest day · no hard morning after a late shift · every ${R.lightWeekEvery}th week is light.</p>`;
}

// ---- FOCUS ----
function bpFocusHTML() {
  const B = BPB(), F = B.focus, SK = skillsAll(), wn = bpWeekNo(todayKey()), endK = addDays(F.start, R.focusWeeks * 7 - 1), over = todayKey() > endK;
  return `<p class="ps-p bp-pp">Don't train 10 things. For ${R.focusWeeks} weeks: <b>1 skill to Improve</b> and up to <b>${R.maxMaintain} to Maintain</b> (once a week). Everything else is Off. Max ${R.dailyCapMin} min of deliberate practice a day.</p>
    <div class="bp-blk"><small>THIS BLOCK</small><b>Week ${Math.min(wn, R.focusWeeks)} of ${R.focusWeeks}</b><span>${esc(noteDate(F.start))} → ${esc(noteDate(endK))}</span></div>
    ${over ? `<div class="bp-drop">This block is finished. Pick next block's skills.<button onclick="BPset('newblock')">Start a new block</button></div>` : ''}
    <div class="bp-skl">${Object.values(SK).map(sk => { const st = F.imp === sk.id ? 'imp' : (F.mnt || []).includes(sk.id) ? 'mnt' : 'off';
      return `<div class="bp-sk s-${st}"><button class="bp-skm" onclick="bpEditId = '${sk.id}'; bpGo('edit')"><b>${esc(sk.name)}</b><span>${esc(sk.goal || '')}</span>${sk.over ? `<em>Overload → Release</em>` : ''}</button>
        <div class="bp-st">${[['imp', 'Improve'], ['mnt', 'Maintain'], ['off', 'Off']].map(([v, n]) => `<button class="${st === v ? 'on' : ''}" onclick="BPset('focus', '${sk.id}', '${v}')">${n}</button>`).join('')}</div></div>`; }).join('')}</div>
    <button class="bp-big" onclick="bpEditId = null; bpGo('edit')">+ Add a skill</button>`;
}
function bpEditHTML() {
  const sk = bpEditId ? skillsAll()[bpEditId] || {} : {};
  return `<h2 class="ps-h">${bpEditId ? 'Edit skill' : 'New skill'}</h2>
    ${[['n', 'NAME', sk.name], ['g', 'GOAL (A NUMBER)', sk.goal], ['c', 'ONE CUE', sk.cue], ['o', 'OVERLOAD SET (OPTIONAL)', sk.over], ['r', 'RELEASE SET (OPTIONAL)', sk.release]].map(([id, l, v]) => `<label class="bp-fld"><span>${l}</span><input id="bpE${id}" value="${esc(v || '')}"></label>`).join('')}
    <button class="go bp-gb" onclick="bpSaveSkill()">Save</button>
    ${bpEditId ? `<button class="bp-link danger" onclick="BPset('delskill', '${bpEditId}')">Remove this skill</button>` : ''}`;
}
function bpSaveSkill() {
  const v = id => $('#bpE' + id).value.trim(), name = v('n'); if (!name) return showToast('Give it a name');
  const id = bpEditId || 'c' + uid(); BPB().skills[id] = { ...(BPB().skills[id] || {}), name, goal: v('g'), cue: v('c'), over: v('o'), release: v('r') };
  savePrefs(); bpGo('focus'); showToast('✓ Saved');
}

// ---- PRE-SEASON ----
function bpPreHTML() {
  const B = BPB(), P = B.pre, D = bpPre(todayKey()), n = bpCountdown();
  return `<h2 class="ps-h" style="margin-top:4px">Pre-season mode</h2><p class="ps-p">${R.preseasonWeeks} weeks to dominate your pre-season. Weeks 1–${R.fitnessFirstWeeks}: fitness first, short skill touches. Week ${R.fitnessFirstWeeks + 1}+: skill work back in.</p>
    <button class="bp-big ${P.on ? 'bp-onb' : ''}" onclick="BPset('pre')">${P.on ? '✓ Pre-season is ON · tap to turn off' : 'Turn pre-season on'}</button>
    ${P.on ? `<div class="bp-stats"><div><b>${D ? D.week : '—'}</b><small>week of ${R.preseasonWeeks}</small></div><div><b>${n ?? '—'}</b><small>days to first game</small></div></div>
    <div class="pf-set"><label class="bp-setrow"><span>Started</span><input type="date" value="${P.start || ''}" onchange="BPset('prestart', this.value)"></label>
      <label class="bp-setrow"><span>First game or trial</span><input type="date" value="${P.game || ''}" onchange="BPset('game', this.value)"></label></div>
    <p class="bp-fine">The 5 Rs show on Home every day: Reps · Refuel · Recover · Rest · Read. Same bed and wake times all 7 days.</p>
    <div class="bp-h"><span>KILL LIST</span><em>players or standards you're chasing</em></div>
    <div class="bp-kill">${(P.kill || []).map((x, i) => `<div class="${x.done ? 'bp-on' : ''}"><button class="bp-tb" onclick="BPset('killdone', ${i})">${tickI(x.done)}</button><div><b>${esc(x.name)}</b>${x.better ? `<span>Better at: ${esc(x.better)}</span>` : ''}${x.plan ? `<span>My plan: ${esc(x.plan)}</span>` : ''}</div><button class="bp-del" onclick="BPset('killdel', ${i})">✕</button></div>`).join('')}</div>
    <label class="bp-fld"><span>NAME OR STANDARD</span><input id="bpKn" placeholder="e.g. our right winger"></label>
    <label class="bp-fld"><span>WHAT THEY'RE BETTER AT</span><input id="bpKb"></label>
    <label class="bp-fld"><span>MY PLAN</span><input id="bpKp"></label>
    <button class="bp-mini wide" onclick="BPset('killadd')">Add to kill list</button>` : ''}`;
}

// one place for every small change
function BPset(what, a, b) {
  const B = BPB(), k = bpK;
  if (what === 'over') { if (a === B.week[dowOf(k)]) delete B.over[k]; else B.over[k] = a; delete B.easy[k]; bpView = 'today'; }
  else if (what === 'reset') { delete B.over[k]; delete B.easy[k]; delete B.pm[k]; bpView = 'today'; }
  else if (what === 'pm') B.pm[a] = 1;
  else if (what === 'cycle') { const ids = Object.keys(R.dayTypes); B.week[a] = ids[(ids.indexOf(B.week[a]) + 1) % ids.length]; }
  else if (what === 'work') B.work = B.work.includes(a) ? B.work.filter(x => x !== a) : [...B.work, a].sort();
  else if (what === 'tpl') { B.week = [...R.weekTemplate]; B.work = [...R.workNights]; B.pmDow = [...(R.afternoon || [])]; }
  else if (what === 'pmdow') B.pmDow = B.pmDow.includes(a) ? B.pmDow.filter(x => x !== a) : [...B.pmDow, a];
  else if (what === 'bed') B.bed = a; else if (what === 'wake') B.wake = a;
  else if (what === 'nudge') B.nudge = B.nudge === false;
  else if (what === 'focus') { const F = B.focus; F.mnt = (F.mnt || []).filter(x => x !== a); if (F.imp === a) F.imp = null;
    if (b === 'imp') { if (F.imp) F.mnt = [...F.mnt, F.imp].slice(-R.maxMaintain); F.imp = a; F.mnt = F.mnt.filter(x => x !== a); }
    if (b === 'mnt') { if (F.mnt.length >= R.maxMaintain) { showToast(`Max ${R.maxMaintain} to Maintain`); } else F.mnt.push(a); } }
  else if (what === 'newblock') B.focus = { start: weekStart(todayKey()), imp: B.focus.imp, mnt: B.focus.mnt || [] };
  else if (what === 'delskill') { if (R.skills[a]) B.skills[a] = { ...(B.skills[a] || {}), gone: true }; else delete B.skills[a];
    if (B.focus.imp === a) B.focus.imp = null; B.focus.mnt = (B.focus.mnt || []).filter(x => x !== a); bpView = 'focus'; }
  else if (what === 'pre') { B.pre.on = !B.pre.on; if (B.pre.on && !B.pre.start) B.pre.start = weekStart(todayKey()); }
  else if (what === 'prestart') B.pre.start = a || weekStart(todayKey());
  else if (what === 'game') B.pre.game = a;
  else if (what === 'killadd') { const n = $('#bpKn').value.trim(); if (!n) return showToast('Type a name'); (B.pre.kill = B.pre.kill || []).push({ name: n, better: $('#bpKb').value.trim(), plan: $('#bpKp').value.trim(), done: false }); }
  else if (what === 'killdone') { const x = B.pre.kill[a]; x.done = !x.done; if (x.done) showToast(`✓ Passed: ${x.name}`); }
  else if (what === 'killdel') B.pre.kill.splice(a, 1);
  else {   // things saved on the day
    const s = dayBp(k);
    if (what === 'sk') s.sk = a; else if (what === 'goal') s.goal = a; else if (what === 'cue') s.cue = a; else if (what === 'partner') s.partner = a;
    else if (what === 'press') s.press = (s.press || []).includes(a) ? s.press.filter(x => x !== a) : [...(s.press || []), a];
    else if (what === 'ovr') s.ovr = !s.ovr;
    else if (what === 'note') { const L = (s.sets || [])[s.sets.length - 1]; if (L) L.note = a; bpAsk = false; }
    else if (what === 'reopen') { s.t1 = null; s.qd = false; }
    bpSave(); bpDraw(); return;
  }
  savePrefs(); bpDraw(); renderAll();
}

/* ---------- HOME CARD (one small card under "+ Log activity") ---------- */
function renderBpCard() {
  const old = $('#bpCard'); if (old) old.remove(); return;   // no card on Home: open the Blueprint from Settings
  let el = $('#bpCard');
  if (!el) { const log = document.querySelector('#todayView .home-log'); if (!log) return; log.insertAdjacentHTML('afterend', '<div id="bpCard"></div>'); el = $('#bpCard'); }
  if (!me()) { el.innerHTML = ''; return; }
  const k = typeof sel !== 'undefined' ? sel : todayKey(), D = bpType(k), P = bpProgress(k), rec = bpRecovery(k), done = bpComplete(k), n = bpCountdown();
  el.innerHTML = `<button class="bp-card" onclick="bpOpen()">
      <div class="bp-c1"><small>BLUEPRINT${k === todayKey() ? '' : ' · ' + esc(noteDate(k)).toUpperCase()}</small><b>${D.T.name}${D.light ? ' <em>light week</em>' : ''}</b>
        <span>${D.id === 'rest' ? 'Rest is training' : done ? '✓ Session complete' : `${P.n}/${P.of} done · open session`}</span></div>
      <div class="bp-c2" style="--p:${rec.pct}%"><b>${rec.pct}%</b><small>recovery</small></div><em class="bp-c3">›</em>
    </button>${D.pre ? `<div class="bp-c5">${bp5R(k).map(([nm, on]) => `<span class="${on ? 'bp-on' : ''}">${nm}</span>`).join('')}${n != null ? `<b>${n}d to game</b>` : ''}</div>` : ''}`;
}

/* ---------- hook into the app without changing anything that's there ---------- */
const _renderToday = renderToday;
renderToday = function () { const r = _renderToday.apply(this, arguments); try { renderBpCard(); } catch (e) { console.error(e); } return r; };
const _renderSettings = renderSettings;
renderSettings = function () { const r = _renderSettings.apply(this, arguments);
  try { const el = $('#setIn'); if (el && !el.querySelector('.bp-sets-sec')) { const first = el.querySelector('.sec-lbl'); const B = BPB();
    first.insertAdjacentHTML('beforebegin', `<div class="bp-sets-sec"><div class="sec-lbl"><span>BLUEPRINT</span></div><div class="pf-set">
      <button onclick="bpOpen('week')">Ronaldo Blueprint: week & rules<span>›</span></button>
      <button onclick="bpOpen('focus')">Focus skills<span>${B.focus.imp && skillsAll()[B.focus.imp] ? esc(skillsAll()[B.focus.imp].name) + ' ›' : 'Pick ›'}</span></button>
      <button onclick="bpOpen('pre')">Pre-season mode<span>${B.pre.on ? 'On' : 'Off'} ›</span></button></div><div style="height:22px"></div></div>`); } } catch (e) { console.error(e); }
  return r; };

Object.assign(window, { bpOpen, bpClose, bpGo, bpDraw, bpTick, bpRep, bpUndo, bpEndSkill, bpFood, bpSaveSleep, bpSlPrev, bpPain, bpRead, bpSaveJ, bpSaveRev, bpSaveSkill, BPset, renderBpCard, bpListOnly, bpType, bpComplete, bpRecovery });
Object.defineProperty(window, 'bpOpenRow', { get: () => bpOpenRow, set: v => { bpOpenRow = v; } });
Object.defineProperty(window, 'bpQ', { get: () => bpQ, set: v => { bpQ = v; } });
Object.defineProperty(window, 'bpEditId', { get: () => bpEditId, set: v => { bpEditId = v; } });
Object.defineProperty(window, 'bpK', { get: () => bpK, set: v => { bpK = v; } });
window.bpTypePickHTML = bpTypePickHTML;
try { renderBpCard(); } catch (e) { console.error(e); }
})();
