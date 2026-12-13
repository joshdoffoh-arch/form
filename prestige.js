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
  if (!S.level) S.level = S.results.length ? 'pro' : 'amateur';   // people already ranked keep the numbers they had
  S.banners = S.banners || []; return S; };
function applyLevel() {
  const l = LV[SPX().level] || LV.pro;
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
  const S = SPX(), O = spOverall(), atS = O && O.L.r === 6, nx = nextLvl(S.level);
  if (atS && !nx && !S.worldClass) { S.worldClass = todayKey(); savePrefs(); }
  return `<div class="pr-strip">
    <button class="pr-cmp" onclick="prLevelPick()"><small>COMPARED TO</small><b>${lvlName(S.level)}</b><span>S = 40 yd ${fortyS(S.level)}s · change</span></button>
    ${speedBanners() ? `<div class="pr-bans">${speedBanners()}</div>` : ''}
    ${atS && nx ? `<button class="pr-go" onclick="prSpeed()"><b>You're S. Prestige?</b><span>Move up to ${lvlName(nx)} and climb again. You keep a Prestige ${ROMAN[S.banners.length + 1]} banner.</span></button>` : ''}
    ${atS && !nx ? `<div class="pr-top"><b>World class</b><span>S at Pro level is the top. Nothing above it.</span></div>` : ''}
  </div>`;
}
function prSpeed() {
  const S = SPX(), nx = nextLvl(S.level); if (!nx) return;
  askConfirm(`Prestige to ${lvlName(nx)}?`, `Your results stay. Your rank is worked out again against ${lvlName(nx)} numbers, so it drops back down. You keep a Prestige ${ROMAN[S.banners.length + 1]} banner for good.`, 'Prestige', () => {
    S.banners.push({ n: S.banners.length + 1, lvl: S.level, date: todayKey() }); S.level = nx; applyLevel();
    prAfterChange(); showToast(`Prestige ${ROMAN[S.banners.length]} · now ${lvlName(nx)}`);
  });
}
function prLevelPick() {
  const S = SPX(), box = $('#planUp');
  box.innerHTML = `<div class="pu-card td"><small>WHO DO YOU COMPARE YOURSELF TO?</small>
    <p class="pr-p">Pick where you are now, not where you want to be. Ranks F to S use these numbers. Reach S and you can Prestige up.</p>
    <div class="pr-lvls">${ORDER.map(id => `<button class="${S.level === id ? 'on' : ''}" onclick="prSetLevel('${id}')"><b>${LV[id].name}</b><span>${esc(LV[id].who)}</span><em>S = 40 yd ${fortyS(id)}s</em></button>`).join('')}</div>
    <p class="pr-fine">Changing this here doesn't give a banner. Only Prestige does.</p>
    <button class="text-link" onclick="$('#planUp').classList.remove('open')">Close</button></div>`;
  box.classList.add('open');
}
function prSetLevel(id) { SPX().level = id; applyLevel(); $('#planUp').classList.remove('open'); prAfterChange(); showToast(`Compared to ${lvlName(id)}`); }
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
  try { const h = document.querySelector('#spdIn .sp-hero'); if (h && !document.querySelector('#spdIn .pr-strip')) h.insertAdjacentHTML('afterend', speedStrip()); } catch (e) { console.error(e); }
  return r; };
const _td = openTestDetail;
openTestDetail = function () { const r = _td.apply(this, arguments);
  const n = document.querySelector('#planUp .ld-note'); if (n) n.textContent = `Compared to ${lvlName(SPX().level)}. ${LV[SPX().level].who}.`;
  return r; };
const _rp = renderPlan;
renderPlan = function () { const r = _rp.apply(this, arguments);
  try { const P = prefs.plan; if (P) P.pillars.forEach((pl, pi) => {
    const box = document.getElementById('plp' + pi); if (!box || box.querySelector('.pr-pl')) return;
    let inner = '';
    if (isSpeedPillar(pl)) { const b = speedBanners(); inner = `<span class="pr-lv">vs ${lvlName(SPX().level)}</span>${b}`; }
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

Object.assign(window, { prSpeed, prLevelPick, prSetLevel, prPillar, prLevelName: () => lvlName(SPX().level) });
applyLevel();
try { spdSyncGrade(); renderAll(); } catch (e) {}
})();
