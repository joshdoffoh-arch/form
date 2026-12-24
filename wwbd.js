/* =====================================================================
   FORM: WHAT WOULD BRYAN DO?
   Bryan Mbeumo's day from "I Survived 24 Hours With a Pro Football Player" (Browney, YouTube).
   A floating button on every screen opens it. Three tabs:
     His day   · everything from the video, in order
     Copy it   · his day turned into steps you can tick off today (saved on this phone)
     Lost?     · tap what you're feeling, get what Bryan would do
   Edit the words in WWBD below. Nothing here touches your score.
   ===================================================================== */
(function () {
const WWBD = {
  who: 'Bryan Mbeumo · Man United forward · 5 ft 7 · left-footed',
  where: 'Marbella, Spain. His own "pre-preseason" before going back to United. Hot weather. Sponsored video, so it was planned and filmed, not a random day.',

  // ---- HIS DAY, IN ORDER ----
  day: [
    { t: 'Breakfast', icon: '🍳', lines: ['Avocado toast', 'Salmon', 'Poached eggs'],
      why: 'Carbs, protein and fats before training. Real food, nothing fancy.' },
    { t: 'Gym activation + mobility', icon: '🔥', lines: ['Wakes the body up before the ball', 'Mobility for hips, hamstrings, ankles'],
      why: 'He never goes straight onto the pitch cold.' },
    { t: 'Pitch session', icon: '⚽', lines: ['Accelerations (short, fast first steps)', 'Rondos', 'Passing drills', 'Finishing', 'Coordination work', 'Competitive small-sided game to finish'],
      why: 'Less tactical than United training. Sharpness, touches and speed of decisions.' },
    { t: 'Fuel during training', icon: '🥤', lines: ['Carb + electrolyte drinks during the session', 'Sometimes a carb gel before matches'],
      why: 'Lots of running in the heat. The drinks top up, they don\'t replace food.' },
    { t: 'MMA session (in a cage)', icon: '🥊', lines: ['Coach: David, ex-French special forces crisis negotiator', 'Starts with protecting the ball from an opponent', 'Then the ball goes and it becomes real combat training'],
      why: 'Balance, making space, and keeping focus on the ball while someone is on you. Strong on the ball, calm in contact.' },
    { t: 'Lunch', icon: '🍠', lines: ['Vegetables', 'Mashed sweet potato', 'Tuna', 'Fruit'],
      why: 'Simple: carbs, lean protein, veg.' },
    { t: 'Recovery block', icon: '🧊', lines: ['Hammam (steam room)', 'Ice bath', 'Long physio treatment', 'Electric-glove massage (no proof this one works, so skip it)'],
      why: 'Recovery is a full part of his day, not an afterthought.' },
    { t: 'Switch off', icon: '🎮', lines: ['FIFA', 'A football challenge to end the day (he won)', 'Outside football: anime, video games, piano, chess'],
      why: 'He relaxes on purpose. He says he likes learning new things and plays piano almost every day.' },
  ],

  // ---- HOW HE EATS ----
  eating: [
    'Three main meals a day, sometimes a snack.',
    'A private chef handles it. He doesn\'t count calories.',
    'He was about 81–82 kg and wanted 79–80 kg over 3–4 weeks. A small, slow cut, not a crash diet.',
  ],

  // ---- WHAT TO TAKE FROM IT ----
  lessons: [
    'Strength has to show up in football: balance, body position and control under pressure count more than gym numbers.',
    'Fitness doesn\'t replace thinking fast. The YouTuber could do every drill but couldn\'t keep up with the pros\' decisions.',
    'Structured meals and simple food beat diets and supplements.',
    'Carbs and electrolytes help on long, hot sessions.',
    'Training, eating and recovering every day matters more than any one big workout.',
  ],

  // ---- COPY IT: YOUR BRYAN DAY (tick off) ----
  copy: [
    { id: 'bf',   t: 'Breakfast like Bryan',    d: 'Eggs + toast + a protein (salmon, or whatever you have). Before you train.' },
    { id: 'act',  t: 'Activation + mobility',   d: 'Your FORM warm-up: jog, leg swings, lunges, A-skips, B-skips, build-ups. 10–15 min.' },
    { id: 'acc',  t: 'Accelerations',           d: 'Your 10-yard sprints: 4 reps, full rest (2 min). Fast first steps.' },
    { id: 'fin',  t: 'Finishing',               d: 'Pick one skill from your Blueprint (weak-foot or first-time finishing). 10 reps a set, count them.' },
    { id: 'grp',  t: 'Rondos / small-sided game', d: 'Only on days you train with people (NextStar, team). Play quick, decide quick.' },
    { id: 'drink',t: 'Drink during the session', d: 'Water + electrolytes. Carbs too if it\'s long or hot.' },
    { id: 'con',  t: 'Strong on the ball',      d: 'Bryan\'s MMA idea, solo version: shield the ball from a friend, or 3 × 30s holding the ball while someone pushes on you.' },
    { id: 'lunch',t: 'Lunch like Bryan',        d: 'Veg + sweet potato (or rice) + tuna/chicken + fruit.' },
    { id: 'rec',  t: 'Recovery block',          d: 'Cooldown + 10 min stretch. Cold shower or ice bath if you have one.' },
    { id: 'off',  t: 'Switch off',              d: 'Do something you enjoy. Rest is part of training.' },
  ],

  // ---- LOST? ----
  lost: [
    { q: 'I don\'t feel like training', a: ['Bryan doesn\'t start with the hard part. He starts with activation and mobility.', 'Do just the warm-up. 10 minutes. Then decide.', 'Most days, once you\'re warm, you\'ll keep going.'] },
    { q: 'I feel behind / too old', a: ['You called yourself a late bloomer. Bryan was playing Ligue 2 at Troyes before Brentford, then United.', 'His day isn\'t magic. It\'s breakfast, a sharp session, food, recovery, rest. You can do every part of it.', 'Do today\'s Bryan day. That\'s the whole job.'] },
    { q: 'I trained hard yesterday', a: ['Bryan gives recovery a full block: steam, ice bath, physio.', 'Today: easy session or rest, 20 min mobility, good food, early night.', 'Recovery is training.'] },
    { q: 'I ate badly', a: ['No crash diet. Bryan\'s cut was 2 kg over 3–4 weeks.', 'Next meal: protein + carbs + veg. Back on it. That\'s all.'] },
    { q: 'I get pushed off the ball', a: ['That\'s why Bryan did MMA: balance, space, eyes on the ball under contact.', 'Add shielding work and your Copenhagen planks and split squats.', 'Low centre, arm out, ball on the far foot.'] },
    { q: 'I\'m slow to decide in games', a: ['That was the gap the YouTuber hit with the pros: fit enough, too slow in the head.', 'Rondos and small-sided games train it. Check your shoulder before the ball comes.'] },
    { q: 'Nobody to train with', a: ['Do the solo parts: activation, 10-yard sprints, finishing reps, shielding against a wall or cone.', 'Save rondos for NextStar days.'] },
  ],

  sources: [
    ['Men\'s Fitness: Bryan Mbeumo training routine', 'https://mensfitnessonline.com.au/bryan-mbeumo-training-routine/'],
    ['Man United: Bryan Mbeumo on music and piano', 'https://www.manutd.com/en/news/detail/bryan-mbeumo-explains-his-love-of-music-and-piano'],
  ],
};
window.WWBD = WWBD;

const e = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const KEY = () => 'form-wwbd-' + dayKey();
function getTicks() { try { return JSON.parse(localStorage.getItem(KEY()) || '{}'); } catch (x) { return {}; } }
function setTicks(t) { try { localStorage.setItem(KEY(), JSON.stringify(t)); } catch (x) {} }
let tab = 'day', openQ = -1;

function dayHTML() {
  return `<p class="wb-where">${e(WWBD.where)}</p>
    <div class="wb-tl">${WWBD.day.map((s, i) => `<div class="wb-step"><div class="wb-dot"><span>${s.icon}</span>${i < WWBD.day.length - 1 ? '<i></i>' : ''}</div>
      <div class="wb-body"><small>${String(i + 1).padStart(2, '0')}</small><b>${e(s.t)}</b>
        <ul>${s.lines.map(l => `<li>${e(l)}</li>`).join('')}</ul><p>${e(s.why)}</p></div></div>`).join('')}</div>
    <div class="wb-card"><small>HOW HE EATS</small><ul>${WWBD.eating.map(l => `<li>${e(l)}</li>`).join('')}</ul></div>
    <div class="wb-card"><small>WHAT TO TAKE FROM IT</small><ul>${WWBD.lessons.map(l => `<li>${e(l)}</li>`).join('')}</ul></div>
    <div class="wb-src"><small>SOURCES</small>${WWBD.sources.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${e(n)}</a>`).join('')}
      <span>Sleep, wake-up time and dinner weren't shown in the video, so they're not here.</span></div>`;
}
function copyHTML() {
  const T = getTicks(), n = WWBD.copy.filter(c => T[c.id]).length, pct = Math.round(n / WWBD.copy.length * 100);
  return `<div class="wb-prog"><div><b>${n}/${WWBD.copy.length}</b><span>of Bryan's day done today</span></div><div class="wb-bar"><i style="width:${pct}%"></i></div></div>
    <div class="wb-list">${WWBD.copy.map(c => `<button class="wb-tick ${T[c.id] ? 'on' : ''}" onclick="wbTick('${c.id}')"><em>${T[c.id] ? '✓' : ''}</em><div><b>${e(c.t)}</b><span>${e(c.d)}</span></div></button>`).join('')}</div>
    <p class="wb-fine">Saved on this phone, resets each day. Doesn't change your FORM score.</p>`;
}
function lostHTML() {
  return `<p class="wb-where">Tap what's going on.</p>
    <div class="wb-lost">${WWBD.lost.map((l, i) => `<button class="wb-q ${openQ === i ? 'on' : ''}" onclick="wbQ(${i})"><b>${e(l.q)}</b><em>${openQ === i ? '−' : '+'}</em>
      ${openQ === i ? `<ul>${l.a.map(x => `<li>${e(x)}</li>`).join('')}</ul>` : ''}</button>`).join('')}</div>`;
}
function render() {
  const el = document.getElementById('wbSheet'); if (!el) return;
  el.innerHTML = `<div class="wb-grab"></div>
    <div class="wb-head"><div><small>WHAT WOULD</small><b>Bryan do?</b><span>${e(WWBD.who)}</span></div><button class="wb-x" onclick="wbClose()">✕</button></div>
    <div class="wb-tabs">${[['day', 'His day'], ['copy', 'Copy it'], ['lost', 'Lost?']].map(([id, n]) => `<button class="${tab === id ? 'on' : ''}" onclick="wbTab('${id}')">${n}</button>`).join('')}</div>
    <div class="wb-in">${tab === 'day' ? dayHTML() : tab === 'copy' ? copyHTML() : lostHTML()}</div><div style="height:30px"></div>`;
}
function wbOpen(t) { if (t) tab = t; render(); document.getElementById('wbOv').classList.add('open'); document.getElementById('wbSheet').classList.add('open'); document.getElementById('wbSheet').scrollTop = 0; }
function wbClose() { document.getElementById('wbOv').classList.remove('open'); document.getElementById('wbSheet').classList.remove('open'); }
function wbTab(t) { tab = t; openQ = -1; render(); document.getElementById('wbSheet').scrollTop = 0; }
function wbTick(id) { const T = getTicks(); T[id] = !T[id]; setTicks(T); render(); }
function wbQ(i) { openQ = openQ === i ? -1 : i; render(); }

function mount() {
  if (document.getElementById('wbBtn')) return;
  const b = document.createElement('button'); b.id = 'wbBtn'; b.className = 'wb-btn'; b.setAttribute('aria-label', 'What would Bryan do?');
  b.innerHTML = '<span>WWBD</span>'; b.onclick = () => wbOpen();
  const ov = document.createElement('div'); ov.id = 'wbOv'; ov.className = 'wb-ov'; ov.onclick = wbClose;
  const sh = document.createElement('div'); sh.id = 'wbSheet'; sh.className = 'wb-sheet';
  document.body.append(b, ov, sh);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
Object.assign(window, { wbOpen, wbClose, wbTab, wbTick, wbQ });
})();
