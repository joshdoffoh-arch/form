/* =====================================================================
   FORM: PRESTIGE + WHO YOU COMPARE YOURSELF TO
   Speed: pick a level (Amateur / Semi-pro / Pro). Ranks F → S use that level's numbers (rankTables.js).
   Reach S → Prestige: you move up a level, your rank is worked out again against harder numbers,
   and you keep a banner. At Pro, S = World class banner (the top, no more prestige).
   Other pillars on My plan: reach S (mastered) → Prestige: grade back to D, banner kept. 3 banners max.
   Saved: prefs.speed.level, prefs.speed.banners [{n, lvl, date}], pillar.prestige, pillar.banners
   ===================================================================== */
(function () {
const RTX = window.RANK_TABLES; if (!RTX || !RTX.levels) return;
const ORDER = RTX.levelOrder, LV = RTX.levels, ROMAN = ['', 'I', 'II', 'III'];
const PRO_CUTS = {}; Object.keys(RTX.tests).forEach(id => PRO_CUTS[id] = RTX.tests[id].cuts.slice());

const SPX = () => { const S = prefs.speed || (prefs.speed = {}); S.results = S.results || [];
  S.banners = S.banners || []; return S; };   // S.level is unset until you pick it (you must pick before ranks show)
const curLvl = () => SPX().level || 'pro';
function applyLevel() {
  const l = LV[curLvl()] || LV.pro;
  Object.keys(RTX.tests).forEach(id => RTX.tests[id].cuts = (l.cuts && l.cuts[id]) ? l.cuts[id].slice() : PRO_CUTS[id].slice());
}
const lvlName = id => (LV[id] || LV.pro).name;
const nextLvl = id => ORDER[ORDER.indexOf(id) + 1] || null;
const fortyS = id => { const c = (LV[id].cuts && LV[id].cuts.forty) || PRO_CUTS.forty; return (c[5] - 0.01).toFixed(2); };

/* ---------- speed banners ---------- */
function speedBanners() {
  const S = SPX(), out = S.banners.map(b => `<span class="pr-ban">PRESTIGE ${ROMAN[b.n] || b.n}</span>`);
  if (S.worldClass) out.push('<span class="pr-ban pr-wc">WORLD CLASS</span>');
  return out.join('');
}
function speedStrip() {
  const S = SPX(), O = spOverall(), atS = O && O.L.r === 6, nx = nextLvl(curLvl());
  if (atS && !nx && !S.worldClass) { S.worldClass = todayKey(); savePrefs(); }
  return `<div class="pr-strip">
    <button class="pr-cmp" onclick="prLevelPick()"><small>COMPARED TO</small><b>${lvlName(S.level)}</b><span>S = 40 yd ${fortyS(S.level)}s · change</span></button>
    ${speedBanners() ? `<div class="pr-bans">${speedBanners()}</div>` : ''}
    ${atS && nx ? `<button class="pr-go" onclick="prSpeed()"><b>You're S. Prestige?</b><span>Move up to ${lvlName(nx)} and climb again. You keep a Prestige ${ROMAN[S.banners.length + 1]} banner.</span></button>` : ''}
    ${atS && !nx ? `<div class="pr-top"><b>World class</b><span>S at Pro level is the top. Nothing above it.</span></div>` : ''}
  </div>`;
}
function prSpeed() {
  const S = SPX(), nx = nextLvl(curLvl()); if (!nx) return;
  askConfirm(`Prestige to ${lvlName(nx)}?`, `Speed resets to D. Your old times are kept in your history but stop counting. Do the speed test against ${lvlName(nx)} numbers to rank up again. You keep a Prestige ${ROMAN[S.banners.length + 1]} banner for good.`, 'Prestige', () => {
    S.banners.push({ n: S.banners.length + 1, lvl: curLvl(), date: todayKey() });
    S.archive = (S.archive || []).concat(S.results.map(r => ({ ...r, lvl: curLvl() }))); S.results = [];
    S.level = nx; applyLevel(); S.shownRank = 0;
    try { (prefs.plan && prefs.plan.pillars || []).forEach(pl => { if (isSpeedPillar(pl)) pl.grade = 0; }); } catch (e) {}
    savePrefs(); renderAll(); showToast(`Prestige ${ROMAN[S.banners.length]} · speed back to D`);
  });
}
function lvlButtons() { const S = SPX(); return `<div class="pr-lvls">${ORDER.map(id => `<button class="${S.level === id ? 'on' : ''}" onclick="prSetLevel('${id}')"><b>${LV[id].name}</b><span>${esc(LV[id].who)}</span><em>S = 40 yd ${fortyS(id)}s</em></button>`).join('')}</div>`; }
function prLevelPick() {
  const box = $('#planUp');
  box.innerHTML = `<div class="pu-card td"><small>WHO DO YOU COMPARE YOURSELF TO?</small>
    <p class="pr-p">Pick where you are now, not where you want to be. Ranks F to S use these numbers. Reach S and you can Prestige up.</p>
    ${lvlButtons()}
    <p class="pr-fine">Changing this here doesn't give a banner. Only Prestige does.</p>
    <button class="text-link" onclick="$('#planUp').classList.remove('open')">Close</button></div>`;
  box.classList.add('open');
}
// must pick a level before the Speed tab shows anything
const pickGate = () => `<div class="view-title">Speed</div><div class="pr-gate"><small>BEFORE YOU START</small><b>Which level are you at?</b>
  <p class="pr-p">Pick where you are now. Your speed rank (F to S) is measured against this level. Reach S and you can Prestige up a level. Pro is the top.</p>${lvlButtons()}</div>`;
function prSetLevel(id) { SPX().level = id; SPX().picked = true; applyLevel(); $('#planUp').classList.remove('open'); prAfterChange(); showToast(`Compared to ${lvlName(id)}`); }
function prAfterChange() {
  const S = SPX(), O = spOverall();
  if (O) S.shownRank = O.L.r === 6 ? 16 : O.L.r === 0 ? 0 : (O.L.r - 1) * 3 + (4 - O.L.sub);   // no fake "rank up" pop-up
  try { spdSyncGrade(); } catch (e) {}
  savePrefs(); renderAll();
}

/* ---------- other pillars (My plan) ---------- */
function pillarBanners(pl) {
  const n = pl.prestige || 0, out = [];
  for (let i = 1; i <= Math.min(n, 2); i++) out.push(`<span class="pr-ban">PRESTIGE ${ROMAN[i]}</span>`);
  if (pl.master) out.push('<span class="pr-ban pr-wc">MASTER</span>');
  return out.join('');
}
function prPillar(pi) {
  const pl = prefs.plan.pillars[pi], n = (pl.prestige || 0) + 1;
  askConfirm(`Prestige ${pl.name}?`, `Grade goes back to D and every block empties. You keep a Prestige ${ROMAN[n]} banner for good.`, 'Prestige', () => {
    pl.prestige = n; pl.grade = 0; pl.acts.forEach(a => a.marks = 0); savePrefs(); renderAll(); showToast(`${pl.name}: Prestige ${ROMAN[n]}`);
  });
}

/* ---------- hook in ---------- */
const _rs = renderSpeed;
renderSpeed = function () { const r = _rs.apply(this, arguments);
  try { const el = document.querySelector('#spdIn'); if (!el) return r;
    if (!SPX().picked) { el.innerHTML = pickGate(); return r; }
    if (el.querySelector('.pr-strip')) return r;
    const h = el.querySelector('.sp-hero'), z = el.querySelector('.sp0');
    if (h) h.insertAdjacentHTML('afterend', speedStrip());
    else if (z) z.insertAdjacentHTML('beforebegin', speedStrip() + (SPX().banners.length ? `<p class="pr-p">After your Prestige, speed is back at D. Do the test against ${lvlName(curLvl())} numbers to rank up.</p>` : ''));
  } catch (e) { console.error(e); }
  return r; };
const _td = openTestDetail;
openTestDetail = function () { const r = _td.apply(this, arguments);
  const n = document.querySelector('#planUp .ld-note'); if (n) n.textContent = `Compared to ${lvlName(curLvl())}. ${LV[curLvl()].who}.`;
  return r; };
const _rp = renderPlan;
renderPlan = function () { const r = _rp.apply(this, arguments);
  try { const P = prefs.plan; if (P) P.pillars.forEach((pl, pi) => {
    const box = document.getElementById('plp' + pi); if (!box || box.querySelector('.pr-pl')) return;
    let inner = '';
    if (isSpeedPillar(pl)) { const b = speedBanners(); inner = SPX().picked ? `<span class="pr-lv">vs ${lvlName(curLvl())}</span>${b}` : `<button class="pr-pgo" onclick="showView('speed')">Pick your speed level</button>`; }
    else {
      if (pl.grade >= 4 && pl.acts.every(a => (a.marks || 0) >= MARKS_TO_FILL)) {
        if ((pl.prestige || 0) >= 2) { if (!pl.master) { pl.master = todayKey(); savePrefs(); } }
        else inner += `<button class="pr-pgo" onclick="prPillar(${pi})">S reached · Prestige</button>`;
      }
      inner = pillarBanners(pl) + inner;
    }
    if (inner) box.querySelector('.pl-ph').insertAdjacentHTML('afterend', `<div class="pr-pl">${inner}</div>`);
  }); } catch (e) { console.error(e); }
  return r; };

/* ---------- ONE-TIME RESET (v127): every pillar back to D, self grades back to D.
   Speed is left alone: it comes from your real test numbers. A copy of the old grades is kept in prefs.gradeBackup. ---------- */
function resetGradesOnce() {
  const P = prefs.plan; if (!P || !P.pillars || prefs.gradeReset1) return;
  prefs.gradeBackup = { date: todayKey(), pillars: P.pillars.map(pl => ({ name: pl.name, grade: pl.grade, acts: pl.acts.map(a => ({ sg: a.sg, marks: a.marks })) })) };
  P.pillars.forEach(pl => { if (isSpeedPillar(pl)) return; pl.grade = 0; pl.acts.forEach(a => { a.marks = 0; a.sg = 0; }); });
  prefs.gradeReset1 = todayKey(); savePrefs();
}
try { resetGradesOnce(); } catch (e) { console.error(e); }
// renamed pillar: "Dribbling at speed" is now "Ball control"
try { const P = prefs.plan; if (P && P.pillars && P.pillars.some(pl => pl.name === 'Dribbling at speed')) { P.pillars.forEach(pl => { if (pl.name === 'Dribbling at speed') pl.name = 'Ball control'; }); savePrefs(); } } catch (e) {}

/* ---------- MARKS ONLY COUNT FOR THE LAST 7 DAYS ----------
   You can't log Dec 7 to a pillar on Dec 13+. Nothing from before the grade reset counts either. */
const okDay = k => k >= addDays(todayKey(), -6) && (!prefs.gradeReset1 || k >= prefs.gradeReset1);
let okToast = 0;
const _ma = markAct;
markAct = function (pi, ai, k, on) {
  if (on && !okDay(k)) { if (Date.now() - okToast > 3000) { okToast = Date.now(); showToast('Too old: only the last 7 days count'); } return; }
  return _ma.apply(this, arguments);
};
// one-time clean-up (v131): marks only from days since the reset, every non-speed pillar stays at D
try { const P = prefs.plan; if (P && P.pillars && prefs.gradeReset1 && !prefs.gradeReset2) {
  P.pillars.forEach(pl => { if (isSpeedPillar(pl)) return; pl.grade = 0;
    pl.acts.forEach(a => { a.marks = Math.min(MARKS_TO_FILL, (a.days || []).filter(d => d >= prefs.gradeReset1).length); }); });
  prefs.gradeReset2 = todayKey(); savePrefs(); } } catch (e) { console.error(e); }

// D rank finishing renamed (v132): existing plans keep their marks, days and grades, only names change
try { const P = prefs.plan, OLD = ['Placement reps', 'Weak-foot reps', 'First-time reps', '1v1 reps', 'Finishing drill score', 'Eye test'];
  const fin = P && P.pillars && P.pillars.find(pl => pl.name === 'Finishing');
  if (fin && !prefs.finNames1 && typeof PILLAR_LIB !== 'undefined') {
    PILLAR_LIB.fin[1].forEach(([skill, n], i) => { const a = fin.acts[i]; if (a && OLD.includes(a.skill)) { a.skill = skill; a.n = n; } });
    prefs.finNames1 = 1; savePrefs(); } } catch (e) { console.error(e); }

// Ball control rebuilt (v134): the 6 old tasks (circuit, quick feet, match stats) replaced. Grade kept, marks start fresh.
try { const P = prefs.plan, bc = P && P.pillars && P.pillars.find(pl => pl.name === 'Ball control' || pl.name === 'Dribbling at speed');
  if (bc && !prefs.ballCtl1 && typeof pillarFromLib === 'function') {
    const fresh = pillarFromLib('drib'); bc.name = 'Ball control'; bc.acts = fresh.acts; prefs.ballCtl1 = 1; savePrefs(); } } catch (e) { console.error(e); }

Object.assign(window, { prSpeed, prLevelPick, prSetLevel, prPillar, prLevelName: () => lvlName(curLvl()) });
applyLevel();
try { spdSyncGrade(); renderAll(); } catch (e) {}
})();
