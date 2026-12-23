(function () {
  'use strict';
  /* "Don't know the weight?" helper. When a visitor cannot weigh their pet in an emergency, they
     can pick a size band and the calculator fills in the LOW end of that band. A lighter weight
     gives a higher dose per kg or lb, so the result errs on the cautious side. Nothing is stored
     and nothing is sent anywhere except an anonymous analytics event with the band name (no weight,
     no other inputs). This file never changes how any calculator scores a dose. */
  var weight = document.getElementById('weightInput');
  var lbs = document.getElementById('unitLbs');
  if (!weight || !lbs) { return; }
  var spDog = document.getElementById('spDog');
  var spCat = document.getElementById('spCat');
  var fixedSpecies = (spDog && spCat) ? null : (/cat/.test(window.location.pathname) ? 'cat' : 'dog');

  // [id, label, range shown, lbs used (low end of the band)]
  var BANDS = {
    dog: [
      ['dog-toy', 'Toy dog', '4 to 12 lb', 4],
      ['dog-small', 'Small dog', '12 to 25 lb', 12],
      ['dog-medium', 'Medium dog', '25 to 50 lb', 25],
      ['dog-large', 'Large dog', '50 to 90 lb', 50],
      ['dog-giant', 'Giant dog', 'over 90 lb', 90]
    ],
    cat: [
      ['cat-kitten', 'Kitten', '2 to 6 lb', 2],
      ['cat-small', 'Small or slim cat', '6 to 9 lb', 6],
      ['cat-average', 'Average cat', '9 to 12 lb', 9],
      ['cat-large', 'Large cat', 'over 12 lb', 12]
    ]
  };

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function species() {
    if (fixedSpecies) { return fixedSpecies; }
    return spCat.getAttribute('aria-pressed') === 'true' ? 'cat' : 'dog';
  }

  var wrap = el('div', 'weight-helper');
  var toggle = el('button', 'pet-link-btn', 'Don\u2019t know the weight? Pick a size');
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'weightHelperPanel');
  wrap.appendChild(toggle);
  var panel = el('div', 'weight-helper-panel');
  panel.id = 'weightHelperPanel';
  panel.hidden = true;
  var chips = el('div', 'pet-chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Pick your pet\u2019s size');
  panel.appendChild(chips);
  var status = el('p', 'field-hint');
  status.setAttribute('aria-live', 'polite');
  status.style.marginTop = '8px';
  panel.appendChild(status);
  wrap.appendChild(panel);

  var picked = null;
  function render() {
    chips.innerHTML = '';
    BANDS[species()].forEach(function (b) {
      var w = el('span', 'pet-chip-wrap');
      var btn = el('button', 'pet-chip');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', picked === b[0] ? 'true' : 'false');
      btn.appendChild(el('strong', null, b[1]));
      btn.appendChild(el('span', null, b[2]));
      btn.addEventListener('click', function () { pick(b); });
      w.appendChild(btn);
      chips.appendChild(w);
    });
  }
  function pick(b) {
    picked = b[0];
    lbs.click();
    weight.value = b[3];
    weight.dispatchEvent(new Event('input', { bubbles: true }));
    status.textContent = 'Using ' + b[3] + ' lb, the low end of ' + b[1].toLowerCase() + ' (' + b[2] + '). A lower weight gives a more cautious result. If you learn the real weight, type it in above.';
    render();
    try { if (typeof window.gtag === 'function') { window.gtag('event', 'weight_helper_used', { band: b[0] }); } } catch (e) { /* ignore */ }
  }
  toggle.addEventListener('click', function () {
    var open = panel.hidden;
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { render(); }
  });
  if (!fixedSpecies) {
    var spDogNormal = document.getElementById('spDogNormal');
    [spDog, spDogNormal, spCat].forEach(function (b) {
      if (!b) { return; }
      b.addEventListener('click', function () {
        if (picked && picked.indexOf(species()) !== 0) { picked = null; status.textContent = ''; }
        if (!panel.hidden) { render(); }
      });
    });
  }
  weight.addEventListener('input', function (e) {
    if (e.isTrusted && picked) { picked = null; status.textContent = ''; if (!panel.hidden) { render(); } }
  });

  var hint = document.getElementById('weightHint');
  var anchor = hint || (weight.closest('.input-row') || weight.parentNode);
  anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
})();
