(function () {
  'use strict';
  /* "Signs you notice" log for calculator pages.
     After a result shows, owners can tap a sign (vomiting, tremors, and so on) the moment they see it.
     The clock time is saved, and if the "When did it happen?" time is set, the log also shows how long
     after eating it started. Vets and poison control ask exactly this, and in a panic it is easy to lose.
     Tapping a red-flag sign (seizure, collapse, trouble breathing) shows a go-now emergency box.
     Everything is kept only in this browser (localStorage) for 48 hours and then dropped. You can clear
     it at any time. Nothing is sent to PetPoisonCalc or anyone else. The only thing recorded is one
     anonymous "symptom_log_used" analytics event per page view, with no sign names and no times.
     This file never changes how any calculator scores a dose. */
  var form = document.getElementById('calcForm');
  var banner = document.getElementById('resultBanner');
  var actions = document.getElementById('actionBlock');
  if (!form || !banner || !actions) { return; }

  var KEY = 'ppc-signs-v1:' + location.pathname;
  var MAX_AGE = 48 * 60 * 60 * 1000;
  // [id, label, red flag]
  var SIGNS = [
    ['vomit', 'Vomiting', 0],
    ['diarrhea', 'Diarrhea', 0],
    ['drool', 'Drooling', 0],
    ['shake', 'Shaking or tremors', 0],
    ['wobbly', 'Wobbly or weak', 0],
    ['restless', 'Restless or hyper', 0],
    ['sleepy', 'Very sleepy', 0],
    ['noeat', 'Not eating', 0],
    ['gums', 'Pale or yellow gums', 0],
    ['seizure', 'Seizure', 1],
    ['collapse', 'Collapsed or will not wake', 1],
    ['breath', 'Trouble breathing', 1]
  ];
  var tracked = false;

  function label(id) { for (var i = 0; i < SIGNS.length; i++) { if (SIGNS[i][0] === id) { return SIGNS[i][1]; } } return ''; }
  function isRed(id) { for (var i = 0; i < SIGNS.length; i++) { if (SIGNS[i][0] === id) { return !!SIGNS[i][2]; } } return false; }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.items && s.items.length && Date.now() - s.items[s.items.length - 1].t < MAX_AGE) { return s; }
    } catch (e) { /* storage blocked */ }
    return { items: [] };
  }
  function save() {
    try {
      if (state.items.length) { localStorage.setItem(KEY, JSON.stringify(state)); } else { localStorage.removeItem(KEY); }
    } catch (e) { /* storage blocked: the log still works until the page is closed */ }
  }
  function track() {
    if (tracked) { return; }
    tracked = true;
    try { if (typeof window.gtag === 'function') { window.gtag('event', 'symptom_log_used'); } } catch (e) { /* ignore */ }
  }
  function clock(t) {
    var d = new Date(t), n = new Date();
    var s = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    if (d.toDateString() !== n.toDateString()) { s += ' ' + d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
    return s;
  }
  function since(t) {
    var ing = typeof window.PetPoisonCalcIngestTime === 'function' ? window.PetPoisonCalcIngestTime() : null;
    if (!ing || t < ing.t) { return ''; }
    var m = Math.round((t - ing.t) / 60000), txt;
    if (m < 60) { txt = m + ' min'; } else { var h = Math.floor(m / 60), r = m % 60; txt = h + ' hr' + (h > 1 ? 's' : '') + (r ? ' ' + r + ' min' : ''); }
    return (ing.atLeast ? 'at least ' : '') + txt + ' after eating';
  }
  function line(it) {
    var s = since(it.t);
    return label(it.id) + ' at ' + clock(it.t) + (s ? ' (' + s + ')' : '');
  }

  var css = document.createElement('style');
  css.textContent =
    '.sign-log{margin:var(--space-4) 0 0;padding:var(--space-4);border:1px solid var(--color-border);border-radius:var(--radius-md);background:var(--color-surface-offset);color:var(--color-text);text-align:left}' +
    '.sign-log-title{margin:0 0 var(--space-2);font-size:var(--text-base)}' +
    '.sign-log-optional{font-size:var(--text-xs);font-weight:600;color:var(--color-text-muted);margin-left:var(--space-2)}' +
    '.sign-log-hint{margin:0 0 var(--space-3);font-size:var(--text-sm);color:var(--color-text-muted)}' +
    '.sign-log-chips{display:flex;flex-wrap:wrap;gap:var(--space-2);margin:0 0 var(--space-3)}' +
    '.sign-log-chips button{min-height:44px;padding:var(--space-2) var(--space-3);border:1.5px solid var(--color-border);border-radius:var(--radius-full);background:var(--color-surface);color:var(--color-text);font:inherit;font-size:var(--text-sm);font-weight:600;cursor:pointer}' +
    '.sign-log-chips button.red{border-color:var(--color-error,#b42318);color:var(--color-error,#b42318)}' +
    '.sign-log-chips button:focus-visible{outline:3px solid var(--color-primary);outline-offset:2px}' +
    '.sign-log-list{margin:0 0 var(--space-3);padding:0;list-style:none;font-size:var(--text-sm)}' +
    '.sign-log-list[hidden],.sign-log-alert[hidden]{display:none}' +
    '.sign-log-list li{display:flex;align-items:center;justify-content:space-between;gap:var(--space-2);padding:var(--space-1) 0;border-bottom:1px solid var(--color-border);font-weight:700}' +
    '.sign-log-list button{min-width:44px;min-height:44px;border:none;background:none;color:var(--color-text-muted);font:inherit;font-size:var(--text-lg);cursor:pointer}' +
    '.sign-log-alert{margin:0 0 var(--space-3);padding:var(--space-3);border:2px solid var(--color-error,#b42318);border-radius:var(--radius-md);background:var(--color-surface);font-size:var(--text-sm)}' +
    '.sign-log-alert strong{display:block;color:var(--color-error,#b42318);font-size:var(--text-base);margin-bottom:var(--space-1)}' +
    '.sign-log-alert a{display:inline-block;white-space:nowrap;font-weight:700;margin-right:var(--space-3)}' +
    '.sign-log-foot{display:flex;flex-wrap:wrap;align-items:center;gap:var(--space-3)}' +
    '.sign-log-clear{min-height:44px;padding:0 var(--space-4);border:none;background:none;color:var(--color-primary);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer}' +
    '.sign-log-privacy{flex:1 1 14rem;font-size:var(--text-xs);color:var(--color-text-muted)}' +
    '@media print{.sign-log-hint,.sign-log-chips,.sign-log-foot,.sign-log-list button{display:none}}';
  document.head.appendChild(css);

  var box = document.createElement('section');
  box.className = 'sign-log';
  box.setAttribute('aria-labelledby', 'signLogTitle');
  var chips = SIGNS.map(function (s) {
    return '<button type="button" data-sign="' + s[0] + '"' + (s[2] ? ' class="red"' : '') + '>+ ' + s[1] + '</button>';
  }).join('');
  box.innerHTML =
    '<h4 class="sign-log-title" id="signLogTitle">Signs You Notice <span class="sign-log-optional">Optional</span></h4>' +
    '<p class="sign-log-hint">Tap a sign when you see it. The time is saved so you can tell the vet exactly when it started and how long after eating.</p>' +
    '<div class="sign-log-alert" id="signLogAlert" role="alert" hidden><strong>This is an emergency sign. Go to the nearest emergency vet now.</strong>' +
    'Call on the way if you can: <a href="tel:8884264435">ASPCA (888) 426-4435</a><a href="https://www.google.com/maps/search/?api=1&amp;query=24%20hour%20emergency%20vet" target="_blank" rel="noopener noreferrer" data-er-vet="sign-log">Find a 24/7 emergency vet</a></div>' +
    '<div class="sign-log-chips" role="group" aria-label="Add a sign you see">' + chips + '</div>' +
    '<ul class="sign-log-list" id="signLogList" aria-live="polite"></ul>' +
    '<div class="sign-log-foot"><button type="button" class="sign-log-clear" id="signLogClear">Clear Signs</button>' +
    '<span class="sign-log-privacy">Saved only on this device for 48 hours. Nothing is sent anywhere. Copy result and Share with my vet include these signs.</span></div>';
  var after = banner.querySelector('.call-log') || banner.querySelector('.share-result') || actions;
  after.parentNode.insertBefore(box, after.nextSibling);

  var list = box.querySelector('#signLogList');
  var alertBox = box.querySelector('#signLogAlert');
  var state = load();

  function render() {
    list.innerHTML = '';
    state.items.forEach(function (it, i) {
      var li = document.createElement('li');
      var span = document.createElement('span');
      span.textContent = line(it);
      var del = document.createElement('button');
      del.type = 'button';
      del.setAttribute('aria-label', 'Remove ' + label(it.id) + ' at ' + clock(it.t));
      del.textContent = '\u00d7';
      del.addEventListener('click', function () { state.items.splice(i, 1); save(); render(); });
      li.appendChild(span);
      li.appendChild(del);
      list.appendChild(li);
    });
    list.hidden = !state.items.length;
    alertBox.hidden = !state.items.some(function (it) { return isRed(it.id); });
  }

  box.querySelector('.sign-log-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-sign]');
    if (!b) { return; }
    state.items.push({ id: b.getAttribute('data-sign'), t: Date.now() });
    save();
    render();
    track();
  });
  box.querySelector('#signLogClear').addEventListener('click', function () { state.items = []; save(); render(); });
  setInterval(function () { if (state.items.length) { render(); } }, 60000);
  render();

  // Used by share-result.js so the copied or shared summary includes the signs.
  window.PetPoisonCalcSignLines = function () { return state.items.map(line); };
})();
