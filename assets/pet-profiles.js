(function () {
  'use strict';
  /* My pets: saves a pet's name, species, and weight in this browser (localStorage) so
     calculators can fill in the weight. Nothing is sent to PetPoisonCalc or anyone else.
     Existing saved pets (ppc-pets-v1, up to 8) keep working. The last used pet is filled
     in on open when it matches this calculator. A dog weight is never applied on a
     cat-only calculator, or the reverse. This file never changes calculator math. */
  var form = document.getElementById('calcForm');
  if (!form) { return; }

  var KEY = 'ppc-pets-v1';
  var LAST_KEY = 'ppc-pets-last-v1';
  var MAX = 8;
  var LB_PER_KG = 2.2046226218;
  var weight = document.getElementById('weightInput');
  var lbs = document.getElementById('unitLbs');
  var kg = document.getElementById('unitKg');
  var hasWeight = !!(weight && lbs && kg);
  var spDog = document.getElementById('spDog');
  var spCat = document.getElementById('spCat');
  var path = window.location.pathname;
  var pageSpecies = (spDog && spCat) ? 'both' : (/cat/.test(path) ? 'cat' : 'dog');
  if (!hasWeight && pageSpecies !== 'both') { return; }

  var group = hasWeight ? weight.closest('.field-group') : form.querySelector('.field-group');
  if (!group) { return; }

  function storageOk() {
    try { window.localStorage.setItem(KEY + '-test', '1'); window.localStorage.removeItem(KEY + '-test'); return true; } catch (e) { return false; }
  }
  if (!storageOk()) { return; }

  function load() {
    try {
      var list = JSON.parse(window.localStorage.getItem(KEY) || '[]');
      return Array.isArray(list) ? list.filter(function (p) { return p && p.name && p.weight > 0; }) : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  function loadLast() {
    try { return window.localStorage.getItem(LAST_KEY) || ''; } catch (e) { return ''; }
  }
  function saveLast(name) {
    try { if (name) { window.localStorage.setItem(LAST_KEY, name); } else { window.localStorage.removeItem(LAST_KEY); } } catch (e) { /* ignore */ }
  }
  function currentUnit() { return hasWeight && kg.getAttribute('aria-pressed') === 'true' ? 'kg' : 'lbs'; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }
  function round1(n) { return Math.round(n * 10) / 10; }
  function toLbs(p) { return p.unit === 'kg' ? round1(p.weight * LB_PER_KG) : p.weight; }
  function toKg(p) { return p.unit === 'kg' ? p.weight : round1(p.weight / LB_PER_KG); }
  function fmt(p) { return p.weight + ' ' + p.unit; }
  function fmtBoth(p) { return toLbs(p) + ' lb (' + toKg(p) + ' kg)'; }
  function fits(p) { return pageSpecies === 'both' || p.species === pageSpecies; }
  function fromSeveral() {
    try { return new URLSearchParams(window.location.search).get('from') === 'several'; } catch (e) { return false; }
  }
  function track() {
    if (track.done) { return; }
    track.done = true;
    try { if (typeof window.gtag === 'function') { window.gtag('event', 'pet_profile_used'); } } catch (e) { /* ignore */ }
  }

  var box = el('div', 'pet-profiles');
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'My saved pets');

  var using = el('div', 'pet-using');
  using.hidden = true;
  using.setAttribute('role', 'status');
  using.setAttribute('aria-live', 'polite');
  var usingText = el('p', 'pet-using-text');
  usingText.id = 'petUsingNote';
  using.appendChild(usingText);
  var clearBtn = el('button', 'pet-link-btn', 'Clear');
  clearBtn.type = 'button';
  clearBtn.setAttribute('aria-label', 'Clear the saved pet filled in on this calculator');
  using.appendChild(clearBtn);
  box.appendChild(using);

  var head = el('div', 'pet-profiles-head');
  head.appendChild(el('span', 'field-label pet-profiles-title', 'My pets'));
  var addBtn = el('button', 'pet-link-btn', 'Save a pet');
  addBtn.type = 'button';
  addBtn.setAttribute('aria-expanded', 'false');
  addBtn.setAttribute('aria-controls', 'petSaveForm');
  if (!hasWeight) { addBtn.hidden = true; }
  head.appendChild(addBtn);
  box.appendChild(head);
  var chips = el('div', 'pet-chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Saved pets');
  box.appendChild(chips);

  var saveForm = el('div', 'pet-save-form');
  saveForm.id = 'petSaveForm';
  saveForm.hidden = true;
  saveForm.innerHTML =
    '<div class="pet-save-row">' +
      '<label class="pet-save-field" for="petNameInput"><span>Pet name</span><input type="text" id="petNameInput" maxlength="24" autocomplete="off" placeholder="e.g. Biscuit" /></label>' +
      '<label class="pet-save-field" for="petSpeciesInput"><span>Species</span><select id="petSpeciesInput"><option value="dog">Dog</option><option value="cat">Cat</option></select></label>' +
      '<button type="button" class="pet-save-btn" id="petSaveBtn">Save</button>' +
    '</div>';
  box.appendChild(saveForm);
  var status = el('p', 'field-hint pet-status');
  status.setAttribute('aria-live', 'polite');
  box.appendChild(status);
  box.appendChild(el('p', 'field-hint pet-privacy', 'Saved only in this browser on this device. Nothing is sent to PetPoisonCalc or anyone else. Always double-check the weight before calculating.'));
  group.parentNode.insertBefore(box, group);

  var nameInput = saveForm.querySelector('#petNameInput');
  var speciesInput = saveForm.querySelector('#petSpeciesInput');
  if (pageSpecies === 'cat') { speciesInput.value = 'cat'; }
  if (pageSpecies === 'both' && spCat.getAttribute('aria-pressed') === 'true') { speciesInput.value = 'cat'; }

  var appliedName = null;

  function setUsingNote(p) {
    using.hidden = false;
    usingText.textContent = 'Using saved pet: ' + p.name + ', ' + fmtBoth(p) + '.';
  }
  function hideUsingNote() {
    using.hidden = true;
    usingText.textContent = '';
  }

  function warnWrongSpecies(p) {
    status.innerHTML = '';
    status.appendChild(document.createTextNode(p.name + ' is saved as a ' + (p.species === 'cat' ? 'cat' : 'dog') + ', but this calculator is for ' + (pageSpecies === 'cat' ? 'cats' : 'dogs') + ' only. Cats and dogs can react very differently. Call ASPCA Animal Poison Control at '));
    var a = el('a', null, '(888) 426-4435'); a.href = 'tel:8884264435';
    status.appendChild(a);
    status.appendChild(document.createTextNode(' or Pet Poison Helpline at '));
    var a2 = el('a', null, '(855) 764-7661'); a2.href = 'tel:8557647661';
    status.appendChild(a2);
    status.appendChild(document.createTextNode(' now.'));
    status.classList.add('pet-warn');
  }

  function apply(p, auto) {
    chips.querySelectorAll('.pet-chip').forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-name') === p.name ? 'true' : 'false'); });
    if (!fits(p)) {
      warnWrongSpecies(p);
      return;
    }
    if (hasWeight) {
      (p.unit === 'kg' ? kg : lbs).click();
      weight.value = p.weight;
      weight.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (pageSpecies === 'both') { (p.species === 'cat' ? spCat : spDog).click(); }
    appliedName = p.name;
    saveLast(p.name);
    status.classList.remove('pet-warn');
    status.textContent = (auto ? 'Filled in from ' : 'Using ') + p.name + "'s saved weight (" + fmt(p) + '). Update it if it has changed.';
    setUsingNote(p);
    track();
  }

  function clearPrefill() {
    appliedName = null;
    if (hasWeight) {
      weight.value = '';
      weight.dispatchEvent(new Event('input', { bubbles: true }));
      if (lbs.getAttribute('aria-pressed') !== 'true') { lbs.click(); }
      weight.focus();
    }
    if (pageSpecies === 'both' && spDog && spDog.getAttribute('aria-pressed') !== 'true') { spDog.click(); }
    hideUsingNote();
    chips.querySelectorAll('.pet-chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    status.classList.remove('pet-warn');
    status.textContent = 'Cleared. Enter a weight to calculate, or tap a saved pet.';
  }

  function render() {
    var list = load();
    chips.innerHTML = '';
    if (!list.length) {
      chips.appendChild(el('p', 'field-hint pet-empty', hasWeight ? 'Save your pet once and every calculator can fill in the weight with one tap.' : 'Save a pet on a calculator that asks for weight. This page can then fill in the species.'));
      return;
    }
    list.forEach(function (p) {
      var wrap = el('span', 'pet-chip-wrap');
      var b = el('button', 'pet-chip');
      b.type = 'button';
      b.setAttribute('data-name', p.name);
      b.setAttribute('aria-pressed', appliedName === p.name ? 'true' : 'false');
      b.appendChild(el('strong', null, p.name));
      b.appendChild(el('span', null, (p.species === 'cat' ? 'Cat' : 'Dog') + ', ' + fmtBoth(p)));
      b.addEventListener('click', function () { apply(p, false); });
      var x = el('button', 'pet-chip-remove', '\u00d7');
      x.type = 'button';
      x.setAttribute('aria-label', 'Remove ' + p.name);
      x.addEventListener('click', function () {
        save(load().filter(function (o) { return o.name !== p.name; }));
        if (loadLast() === p.name) { saveLast(''); }
        if (appliedName === p.name) { appliedName = null; hideUsingNote(); }
        status.classList.remove('pet-warn');
        status.textContent = p.name + ' removed from this device.';
        render();
      });
      wrap.appendChild(b);
      wrap.appendChild(x);
      chips.appendChild(wrap);
    });
  }

  addBtn.addEventListener('click', function () {
    saveForm.hidden = !saveForm.hidden;
    addBtn.setAttribute('aria-expanded', saveForm.hidden ? 'false' : 'true');
    if (!saveForm.hidden) {
      status.classList.remove('pet-warn');
      status.textContent = 'Enter the weight below first, then name your pet and tap Save.';
      nameInput.focus();
    }
  });
  clearBtn.addEventListener('click', clearPrefill);

  saveForm.querySelector('#petSaveBtn').addEventListener('click', function () {
    if (!hasWeight) { return; }
    var name = nameInput.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    var w = parseFloat(weight.value);
    status.classList.remove('pet-warn');
    if (!(w > 0)) { status.textContent = 'Enter your pet\u2019s weight in the weight box first, then tap Save.'; weight.focus(); return; }
    if (!name) { status.textContent = 'Enter a name for your pet.'; nameInput.focus(); return; }
    var list = load().filter(function (o) { return o.name.toLowerCase() !== name.toLowerCase(); });
    if (list.length >= MAX) { status.textContent = 'You can save up to ' + MAX + ' pets. Remove one first.'; return; }
    var pet = { name: name, species: speciesInput.value === 'cat' ? 'cat' : 'dog', weight: Math.round(w * 10) / 10, unit: currentUnit(), saved: new Date().toISOString().slice(0, 10) };
    list.push(pet);
    if (!save(list)) { status.textContent = 'Could not save. Your browser may be blocking storage.'; return; }
    nameInput.value = '';
    saveForm.hidden = true;
    addBtn.setAttribute('aria-expanded', 'false');
    render();
    apply(pet, false);
    status.textContent = name + ' saved on this device (' + fmt(pet) + '). Next time, this pet can fill in automatically.';
  });
  nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveForm.querySelector('#petSaveBtn').click(); } });

  if (hasWeight) {
    weight.addEventListener('input', function (e) {
      if (!e.isTrusted || !appliedName) { return; }
      var p = load().filter(function (o) { return o.name === appliedName; })[0];
      if (!p) { return; }
      if (currentUnit() !== (p.unit === 'kg' ? 'kg' : 'lbs') || String(p.weight) !== String(weight.value)) {
        appliedName = null;
        hideUsingNote();
        render();
      }
    });
  }

  render();

  if (!fromSeveral() && (!hasWeight || !weight.value)) {
    var pets = load();
    var lastName = loadLast();
    var last = null;
    pets.forEach(function (p) { if (p.name === lastName) { last = p; } });
    if (last) {
      if (fits(last)) { apply(last, true); }
      else { warnWrongSpecies(last); }
    } else if (pets.length === 1 && fits(pets[0])) {
      apply(pets[0], true);
    }
  }
})();
