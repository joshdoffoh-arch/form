/* FORM: PUSH REMINDER (phone notifications)
   Turn on in Settings → Reminders. The phone gets a notification at your time if last night's
   sleep isn't logged yet (once a day). The sending is done by a small Supabase function (form-push).
   Saved: prefs.push = { on, time }  ·  Supabase table form_push (one row per phone). */
(function () {
const VAPID = 'BPPsYHOD-l_CLV97D8NDROrvMmZHUDgr21HV-cYyNj0CEBZj-EXaA7MXPmoqeY9sz6pKd5AS-ZmvPxfIrzx5a-E';
const P = () => prefs.push || (prefs.push = { on: false, time: (window.RULES && RULES.pushDefaultTime) || '09:00' });
const u8 = b => { const s = (b + '='.repeat((4 - b.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/'), r = atob(s); return Uint8Array.from(r, c => c.charCodeAt(0)); };
async function pushSave(on) {
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (on && !sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(VAPID) });
  if (!sub) return true;
  const j = sub.toJSON();
  const { error } = await sb.from('form_push').upsert({ user_id: authUser.id, endpoint: j.endpoint, sub: j, time: P().time, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, on }, { onConflict: 'endpoint' });
  if (error) { console.error(error); showToast(/relation|does not exist|schema cache/i.test(error.message) ? 'Reminders aren\'t set up on the server yet' : 'Couldn\'t save the reminder'); return false; }
  return true;
}
async function pushToggle() {
  const p = P();
  if (!p.on) {
    if (typeof sb === 'undefined' || !sb || !authUser) return showToast('Sign in first');
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return showToast(navigator.standalone ? 'Update your iPhone to use notifications' : 'Open FORM from your Home Screen icon first');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return showToast('Notifications are off. iPhone Settings → FORM → Notifications');
    try { if (!(await pushSave(true))) return; } catch (e) { console.error(e); return showToast('Couldn\'t turn on notifications'); }
    p.on = true; savePrefs(); showToast(`✓ Reminder on · ${p.time} if sleep isn't logged`);
  } else { p.on = false; savePrefs(); try { await pushSave(false); } catch (e) {} showToast('Reminder off'); }
  renderSettings();
}
async function pushTime(v) { P().time = v || P().time; savePrefs(); if (P().on) { try { await pushSave(true); } catch (e) {} } showToast(`Reminder time ${P().time}`); }
async function pushTest() {
  try { const reg = await navigator.serviceWorker.ready; await reg.showNotification('FORM', { body: 'Sleep not logged yet for today.', icon: 'icons/icon-192.png', data: { url: './index.html?full=1&log=sleep' } }); }
  catch (e) { showToast('Couldn\'t show a test notification'); }
}
// Settings row
const _rs = renderSettings;
renderSettings = function () { const r = _rs.apply(this, arguments);
  try { const el = $('#setIn'), first = el && el.querySelector('.sec-lbl'); if (first && !el.querySelector('.pu-sec')) { const p = P();
    first.insertAdjacentHTML('beforebegin', `<div class="pu-sec"><div class="sec-lbl"><span>NOTIFICATIONS</span></div><div class="pf-set">
      <button onclick="pushToggle()">Sleep reminder<span>${p.on ? 'On' : 'Off'} ›</span></button>
      ${p.on ? `<label class="bp-setrow"><span>Time</span><input type="time" value="${p.time}" onchange="pushTime(this.value)"></label><button onclick="pushTest()">Send a test notification<span>›</span></button>` : ''}
    </div><p class="hg-fine" style="margin:8px 4px 0">Once a day, only if last night's sleep isn't logged yet.</p><div style="height:18px"></div></div>`); } } catch (e) { console.error(e); }
  return r; };
// tapping the notification opens FORM on the sleep screen
if (/[?&]log=sleep/.test(location.search)) {
  setTimeout(() => { try { sel = todayKey(); showView('today'); renderAll(); openSheet('sleep'); } catch (e) {} }, 400);
  try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]log=sleep/, '').replace(/^&/, '?')); } catch (e) {}
}
Object.assign(window, { pushToggle, pushTime, pushTest });
})();
