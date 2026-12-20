/* =====================================================================
   FORM: RECOVERY TAB. Tracked, not graded.
   No recovery score or rank here: resting should never feel like losing.
   Shows: today's recovery advice · sleep (7 nights) · recovery & mobility work · water · daily check-in · history.
   The old recovery-rank code stays in index.html (not deleted), it just isn't shown.
   ===================================================================== */
(function () {
const H = window.RULES; if (!H || typeof renderRecovery !== 'function') return;
const DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dowOf = k => (fromIso(k).getDay() + 6) % 7;
const r1 = n => Math.round(n * 10) / 10;
const last = n => [...Array(n)].map((_, i) => addDays(todayKey(), -(n - 1 - i)));   // oldest → today
const day = k => db[k] || null;
const recEntries = k => (day(k) ? day(k).entries : []).filter(e => e.cat === 'mob' || e.cat === 'rehab');
const recMinOn = k => recEntries(k).reduce((a, e) => a + (e.min || 0), 0);
const trainedHard = k => !!day(k) && day(k).entries.some(e => e.cat === 'train' && (e.rpe || 0) >= H.hardEffort);

/* ---------- 1. today's advice (from the same rules Home uses) ---------- */
function adviceHTML() {
  const k = todayKey(), G = window.hgSuggest ? window.hgSuggest(k) : null, id = G ? G.id : 'easy';
  const yHard = trainedHard(addDays(k, -1)), sleepT = yHard ? H.sleepTargetAfterHard : H.sleepTarget;
  let head, lines;
  if (id === 'rest') { head = 'Rest day'; lines = ['No training today. Rest is part of training.', `Optional: ${H.recoveryMinMin}+ min stretch, a walk, or a swim.`, `Sleep target tonight: ${sleepT} hrs.`]; }
  else if (id === 'easy') { head = 'Easy day'; lines = [G && G.why ? G.why + '.' : 'Keep it light today.', `Do ${H.recoveryMinMin}+ min recovery work after.`, `Sleep target tonight: ${sleepT} hrs.`]; }
  else { head = 'Training day'; lines = [`After the session: cooldown ${H.cooldownMin} min + stretch ${H.stretchMin} min.`, `Aim for ${H.recoveryMinMin}+ min recovery work today.`, `Sleep target tonight: ${yHard ? H.sleepTargetAfterHard : H.sleepTarget} hrs.`]; }
  const today = recEntries(k), tm = recMinOn(k);
  return `<div class="rt-card rt-adv"><small>TODAY</small><b>${head}</b>
    <div class="rt-today"><b>${tm} min</b><span>recovery logged today</span>${today.map(e => `<em>${esc(e.type)} ${e.min || 0} min</em>`).join('')}</div>
    <ul>${lines.map(l => `<li>${esc(l)}</li>`).join('')}</ul>
    <div class="rt-btns"><button class="rt-go" onclick="openSheet('mob')">+ Log recovery</button><button class="rt-go2" onclick="hgRecovery()">Start timer</button></div></div>`;
}

/* ---------- 2. sleep, last 7 nights ---------- */
function sleepHTML() {
  const ks = last(7), vals = ks.map(k => day(k) && day(k).sleepSet ? +day(k).sleep : null), got = vals.filter(v => v != null);
  const avg = got.length ? got.reduce((a, b) => a + b, 0) / got.length : null, T = H.sleepTarget;
  const W = 300, Hh = 90, lo = 5, hi = 10, y = v => Hh - 8 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo) * (Hh - 20), x = i => 14 + i * (W - 28) / 6;
  const pts = vals.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
  const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<button class="rt-card rt-sleep" onclick="openSheet('sleep')"><small>SLEEP · 7 NIGHTS</small>
    <div class="rt-big">${avg == null ? '<b>—</b><span>no nights logged yet</span>' : `<b>${r1(avg)}</b><span>hrs average · target ${T} · ${got.length} of 7 logged</span>`}</div>
    <svg viewBox="0 0 ${W} ${Hh}" preserveAspectRatio="none" class="rt-ch">
      <line x1="0" x2="${W}" y1="${y(T)}" y2="${y(T)}" class="rt-tg"/>
      ${pts.length > 1 ? `<path d="${path}" class="rt-ln"/>` : ''}
      ${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="rt-dt"/>`).join('')}
    </svg>
    <div class="rt-days">${ks.map((k, i) => `<span>${DN[dowOf(k)][0]}<em>${vals[i] == null ? '—' : r1(vals[i])}</em></span>`).join('')}</div></button>`;
}

/* ---------- 3. recovery & mobility work, last 7 days ---------- */
function workHTML() {
  const ks = last(7), mins = ks.map(recMinOn), total = mins.reduce((a, b) => a + b, 0), max = Math.max(H.recoveryMinMin * 2, ...mins);
  const counted = ks.reduce((a, k) => a + recEntries(k).filter(e => (e.min || 0) >= H.recoveryMinMin).length, 0);
  const byType = {}; ks.forEach(k => recEntries(k).forEach(e => { const t = e.rec || e.type || 'Recovery'; byType[t] = (byType[t] || 0) + (e.min || 0); }));
  const types = Object.entries(byType).sort((a, b) => b[1] - a[1]);
  return `<div class="rt-card"><small>RECOVERY & MOBILITY · 7 DAYS</small>
    <div class="rt-big"><b>${total}</b><span>min · ${counted} session${counted === 1 ? '' : 's'} of ${H.recoveryMinMin}+ min</span></div>
    <div class="rt-bars">${ks.map((k, i) => `<div><i style="height:${Math.max(3, mins[i] / max * 56)}px" class="${mins[i] >= H.recoveryMinMin ? 'ok' : mins[i] ? '' : 'z'}"></i><span>${DN[dowOf(k)][0]}</span></div>`).join('')}</div>
    ${types.length ? `<div class="rt-types">${types.map(([t, m]) => `<span><b>${esc(t)}</b>${m} min</span>`).join('')}</div>` : '<p class="rt-none">Nothing logged this week. The recovery timer logs it for you.</p>'}
  </div>`;
}

/* ---------- 4. water ---------- */
function waterHTML() {
  const ks = last(7), hit = ks.filter(k => day(k) && day(k).water).length, k = todayKey(), on = !!(day(k) && day(k).water);
  return `<div class="rt-card"><small>WATER · 2 LITRES A DAY</small>
    <div class="rt-row"><div class="rt-big"><b>${hit}/7</b><span>days hit</span></div>
      <button class="rt-tog ${on ? 'on' : ''}" onclick="rtWater()">${on ? '✓ Today: 2L+' : 'Today: tap when done'}</button></div>
    <div class="rt-dots">${ks.map(x => `<span class="${day(x) && day(x).water ? 'on' : ''}"><i></i>${DN[dowOf(x)][0]}</span>`).join('')}</div></div>`;
}
function rtWater() { const k = todayKey(), keep = sel; sel = k; editDay(d => d.water = !d.water); sel = keep; renderRecovery(); }

/* ---------- 5. history, last 14 days ---------- */
function historyHTML() {
  const ks = last(14).reverse();
  const rows = ks.map(k => { const d = day(k), rest = !!d && !d.entries.some(e => e.cat === 'train');
    if (!d || (!d.sleepSet && !recMinOn(k) && !d.water)) return `<div class="rt-h z"><b>${noteDate(k)}</b><span>nothing logged</span></div>`;
    return `<div class="rt-h"><b>${noteDate(k)}</b><span>${d.sleepSet ? r1(d.sleep) + ' h sleep' : '— sleep'}</span><span>${recMinOn(k)} min recovery</span><span>${d.water ? 'water ✓' : ''}</span>${rest ? '<em>rest</em>' : ''}</div>`; });
  return `<div class="rt-card"><small>HISTORY · 14 DAYS</small><div class="rt-hist">${rows.join('')}</div></div>`;
}

/* ---------- the tab ---------- */
renderRecovery = function () {
  const el = $('#recIn'); if (!el) return;
  el.innerHTML = `<div class="view-title">Recovery</div><p class="rt-sub">Tracked, not graded. Rest is part of training.</p>
    ${adviceHTML()}${sleepHTML()}${workHTML()}${waterHTML()}
    <div class="pl-sec">Daily check-in</div>${typeof checkinHTML === 'function' ? checkinHTML() : ''}
    ${historyHTML()}<div style="height:40px"></div>`;
};
// no rank-up pop-ups: recovery isn't graded any more
try { recRankUpCheck = function () {}; } catch (e) {}
Object.assign(window, { rtWater });
})();
