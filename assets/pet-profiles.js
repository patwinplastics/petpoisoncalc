(function () {
  'use strict';
  /* My pet: saves up to 3 pets (optional name, species, weight) in this browser
     (localStorage) so every calculator can fill in species and weight on open.
     Nothing is sent to PetPoisonCalc or anyone else. The only analytics event is
     an anonymous "pet_profile_used" with no name, weight, or species. This file
     never changes how any calculator scores a dose. */
  var form = document.getElementById('calcForm');
  if (!form) { return; }

  var KEY = 'ppc-pets-v1';
  var ACTIVE_KEY = 'ppc-pets-active-v1';
  var MAX = 3;
  var LB_PER_KG = 2.2046226218;
  var weight = document.getElementById('weightInput');
  var lbs = document.getElementById('unitLbs');
  var kg = document.getElementById('unitKg');
  var hasWeight = !!(weight && lbs && kg);
  var spDog = document.getElementById('spDog');
  var spCat = document.getElementById('spCat');
  var path = window.location.pathname;
  var pageSpecies = (spDog && spCat) ? 'both' : (/cat/.test(path) ? 'cat' : 'dog');
  var tracked = false;
  var appliedId = null;
  var clearedThisView = false;
  var canPrefill = hasWeight || pageSpecies === 'both';

  function storageOk() {
    try { window.localStorage.setItem(KEY + '-test', '1'); window.localStorage.removeItem(KEY + '-test'); return true; } catch (e) { return false; }
  }
  if (!storageOk()) { return; }

  function uid() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function round1(n) { return Math.round(n * 10) / 10; }
  function toLbs(p) { return p.unit === 'kg' ? round1(p.weight * LB_PER_KG) : p.weight; }
  function toKg(p) { return p.unit === 'kg' ? p.weight : round1(p.weight / LB_PER_KG); }
  function fmtBoth(p) { return toLbs(p) + ' lb (' + toKg(p) + ' kg)'; }
  function displayName(p) {
    if (p.name) { return p.name; }
    return p.species === 'cat' ? 'Cat' : 'Dog';
  }
  function currentUnit() {
    if (!hasWeight) { return saveUnit.value === 'kg' ? 'kg' : 'lbs'; }
    return kg.getAttribute('aria-pressed') === 'true' ? 'kg' : 'lbs';
  }
  function currentSpecies() {
    if (pageSpecies === 'both') { return spCat.getAttribute('aria-pressed') === 'true' ? 'cat' : 'dog'; }
    return pageSpecies;
  }
  function fits(p) {
    if (pageSpecies === 'both') { return true; }
    return p.species === pageSpecies;
  }
  function fromSeveral() {
    try { return new URLSearchParams(window.location.search).get('from') === 'several'; } catch (e) { return false; }
  }

  function normalize(p) {
    if (!p || !(p.weight > 0)) { return null; }
    var species = p.species === 'cat' ? 'cat' : 'dog';
    var unit = p.unit === 'kg' ? 'kg' : 'lbs';
    var name = String(p.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    return {
      id: p.id || uid(),
      name: name,
      species: species,
      weight: round1(p.weight),
      unit: unit,
      saved: p.saved || new Date().toISOString().slice(0, 10)
    };
  }
  function load() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(raw)) { return []; }
      var list = [];
      var dirty = raw.length > MAX;
      raw.forEach(function (p) {
        var n = normalize(p);
        if (!n) { dirty = true; return; }
        if (!p.id || p.id !== n.id) { dirty = true; }
        list.push(n);
      });
      list = list.slice(0, MAX);
      if (dirty) { save(list); }
      return list;
    } catch (e) { return []; }
  }
  function save(list) {
    try { window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX))); return true; } catch (e) { return false; }
  }
  function loadActive() {
    try { return window.localStorage.getItem(ACTIVE_KEY) || ''; } catch (e) { return ''; }
  }
  function saveActive(id) {
    try { if (id) { window.localStorage.setItem(ACTIVE_KEY, id); } else { window.localStorage.removeItem(ACTIVE_KEY); } } catch (e) { /* ignore */ }
  }
  function track() {
    if (tracked) { return; }
    tracked = true;
    try { if (typeof window.gtag === 'function') { window.gtag('event', 'pet_profile_used'); } } catch (e) { /* ignore */ }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e; }

  var box = el('div', 'pet-profiles');
  box.setAttribute('role', 'region');
  box.setAttribute('aria-labelledby', 'petProfilesTitle');

  var using = el('div', 'pet-using');
  using.hidden = true;
  using.setAttribute('role', 'status');
  using.setAttribute('aria-live', 'polite');
  var usingText = el('p', 'pet-using-text');
  usingText.id = 'petUsingNote';
  using.appendChild(usingText);
  var usingActions = el('div', 'pet-using-actions');
  var changeBtn = el('button', 'pet-link-btn', 'Change');
  changeBtn.type = 'button';
  changeBtn.setAttribute('aria-controls', 'petProfilesPanel');
  var clearBtn = el('button', 'pet-link-btn', 'Clear');
  clearBtn.type = 'button';
  clearBtn.setAttribute('aria-label', 'Clear saved pet from this calculator');
  usingActions.appendChild(changeBtn);
  usingActions.appendChild(clearBtn);
  using.appendChild(usingActions);
  box.appendChild(using);

  var panel = el('div', 'pet-profiles-panel');
  panel.id = 'petProfilesPanel';
  var head = el('div', 'pet-profiles-head');
  var title = el('span', 'field-label pet-profiles-title', 'My pet');
  title.id = 'petProfilesTitle';
  head.appendChild(title);
  var addBtn = el('button', 'pet-link-btn', 'Save a pet');
  addBtn.type = 'button';
  addBtn.setAttribute('aria-expanded', 'false');
  addBtn.setAttribute('aria-controls', 'petSaveForm');
  head.appendChild(addBtn);
  panel.appendChild(head);

  var chips = el('div', 'pet-chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Saved pets');
  panel.appendChild(chips);

  var saveForm = el('div', 'pet-save-form');
  saveForm.id = 'petSaveForm';
  saveForm.hidden = true;
  saveForm.innerHTML =
    '<div class="pet-save-row">' +
      '<label class="pet-save-field" for="petNameInput"><span>Pet name (optional)</span><input type="text" id="petNameInput" maxlength="24" autocomplete="off" /></label>' +
      '<label class="pet-save-field" for="petSpeciesInput"><span>Species</span><select id="petSpeciesInput"><option value="dog">Dog</option><option value="cat">Cat</option></select></label>' +
      '<label class="pet-save-field" for="petWeightInput"><span>Weight</span><input type="number" id="petWeightInput" inputmode="decimal" min="0" step="0.1" /></label>' +
      '<div class="pet-save-field"><span id="petUnitLabel">Unit</span><div class="unit-toggle pet-unit-toggle" role="group" aria-labelledby="petUnitLabel"><button type="button" id="petUnitLbs" aria-pressed="true">lbs</button><button type="button" id="petUnitKg" aria-pressed="false">kg</button></div></div>' +
      '<button type="button" class="pet-save-btn" id="petSaveBtn">Save</button>' +
    '</div>';
  panel.appendChild(saveForm);

  var status = el('p', 'field-hint pet-status');
  status.setAttribute('aria-live', 'polite');
  panel.appendChild(status);
  panel.appendChild(el('p', 'field-hint pet-privacy', 'Saved only in this browser on this device. Nothing is sent to PetPoisonCalc or anyone else. Always double-check the weight before calculating.'));
  box.appendChild(panel);

  var anchor = hasWeight ? weight.closest('.field-group') : form.querySelector('.field-group');
  if (anchor && anchor.parentNode) { anchor.parentNode.insertBefore(box, anchor); }
  else { form.insertBefore(box, form.firstChild); }

  var nameInput = saveForm.querySelector('#petNameInput');
  var speciesInput = saveForm.querySelector('#petSpeciesInput');
  var saveWeight = saveForm.querySelector('#petWeightInput');
  var saveLbs = saveForm.querySelector('#petUnitLbs');
  var saveKg = saveForm.querySelector('#petUnitKg');
  var saveUnit = { value: 'lbs' };
  speciesInput.value = currentSpecies();

  function setSaveUnit(unit) {
    saveUnit.value = unit === 'kg' ? 'kg' : 'lbs';
    saveLbs.setAttribute('aria-pressed', saveUnit.value === 'lbs' ? 'true' : 'false');
    saveKg.setAttribute('aria-pressed', saveUnit.value === 'kg' ? 'true' : 'false');
  }
  saveLbs.addEventListener('click', function () { setSaveUnit('lbs'); });
  saveKg.addEventListener('click', function () { setSaveUnit('kg'); });

  function fillSaveForm() {
    speciesInput.value = currentSpecies();
    if (hasWeight && parseFloat(weight.value) > 0) {
      saveWeight.value = weight.value;
      setSaveUnit(currentUnit());
    } else if (!saveWeight.value) {
      setSaveUnit('lbs');
    }
  }

  function setUsingNote(p) {
    using.hidden = false;
    usingText.textContent = '';
    usingText.appendChild(document.createTextNode('Using saved pet: ' + displayName(p) + ', ' + fmtBoth(p) + '. '));
    panel.hidden = true;
    changeBtn.setAttribute('aria-expanded', 'false');
  }
  function hideUsingNote() {
    using.hidden = true;
    usingText.textContent = '';
    panel.hidden = false;
  }

  function applySpecies(p) {
    if (pageSpecies !== 'both') { return; }
    var btn = p.species === 'cat' ? spCat : spDog;
    if (btn && btn.getAttribute('aria-pressed') !== 'true') { btn.click(); }
  }
  function applyWeight(p) {
    if (!hasWeight) { return; }
    (p.unit === 'kg' ? kg : lbs).click();
    weight.value = String(p.weight);
    weight.dispatchEvent(new Event('input', { bubbles: true }));
    weight.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function apply(p, auto) {
    if (!fits(p)) {
      status.classList.add('pet-warn');
      status.textContent = displayName(p) + ' is saved as a ' + (p.species === 'cat' ? 'cat' : 'dog') + ', but this calculator is for ' + (pageSpecies === 'cat' ? 'cats' : 'dogs') + ' only. Call ASPCA Animal Poison Control at (888) 426-4435 or Pet Poison Helpline at (855) 764-7661 now.';
      return;
    }
    appliedId = p.id;
    clearedThisView = false;
    saveActive(p.id);
    applySpecies(p);
    applyWeight(p);
    chips.querySelectorAll('.pet-chip').forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-id') === p.id ? 'true' : 'false');
    });
    status.classList.remove('pet-warn');
    status.textContent = '';
    setUsingNote(p);
    track();
    if (!auto) { changeBtn.focus(); }
  }

  function clearPrefill() {
    appliedId = null;
    clearedThisView = true;
    if (hasWeight) {
      weight.value = '';
      weight.dispatchEvent(new Event('input', { bubbles: true }));
      if (lbs.getAttribute('aria-pressed') !== 'true') { lbs.click(); }
    }
    if (pageSpecies === 'both' && spDog && spDog.getAttribute('aria-pressed') !== 'true') { spDog.click(); }
    hideUsingNote();
    render();
    status.classList.remove('pet-warn');
    status.textContent = 'Cleared. Enter a weight to calculate, or tap a saved pet.';
    if (hasWeight) { weight.focus(); }
  }

  function render() {
    var list = load();
    chips.innerHTML = '';
    addBtn.textContent = list.length ? 'Save another pet' : 'Save a pet';
    addBtn.hidden = list.length >= MAX;
    if (!list.length) {
      chips.appendChild(el('p', 'field-hint pet-empty', 'Save your pet once. Every calculator can fill in species and weight next time. Name is optional. Up to 3 pets.'));
      return;
    }
    list.forEach(function (p) {
      var wrap = el('span', 'pet-chip-wrap');
      var b = el('button', 'pet-chip');
      b.type = 'button';
      b.setAttribute('data-id', p.id);
      b.setAttribute('aria-pressed', appliedId === p.id ? 'true' : 'false');
      b.appendChild(el('strong', null, displayName(p)));
      b.appendChild(el('span', null, (p.species === 'cat' ? 'Cat' : 'Dog') + ', ' + fmtBoth(p)));
      b.addEventListener('click', function () { apply(p, false); });
      var x = el('button', 'pet-chip-remove', '\u00d7');
      x.type = 'button';
      x.setAttribute('aria-label', 'Remove ' + displayName(p) + ' from this device');
      x.addEventListener('click', function () {
        var next = load().filter(function (o) { return o.id !== p.id; });
        save(next);
        if (loadActive() === p.id) { saveActive(next[0] ? next[0].id : ''); }
        if (appliedId === p.id) {
          appliedId = null;
          hideUsingNote();
        }
        status.classList.remove('pet-warn');
        status.textContent = displayName(p) + ' removed from this device.';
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
      fillSaveForm();
      status.classList.remove('pet-warn');
      status.textContent = 'Name is optional. Confirm species and weight, then tap Save.';
      nameInput.focus();
    }
  });

  changeBtn.addEventListener('click', function () {
    panel.hidden = false;
    changeBtn.setAttribute('aria-expanded', 'true');
    var first = chips.querySelector('.pet-chip');
    if (first) { first.focus(); }
    else { addBtn.focus(); }
  });
  clearBtn.addEventListener('click', clearPrefill);

  saveForm.querySelector('#petSaveBtn').addEventListener('click', function () {
    var name = nameInput.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    var w = parseFloat(saveWeight.value);
    if (!(w > 0) && hasWeight) { w = parseFloat(weight.value); }
    status.classList.remove('pet-warn');
    if (!(w > 0)) { status.textContent = 'Enter a weight greater than 0, then tap Save.'; saveWeight.focus(); return; }
    var list = load();
    var species = speciesInput.value === 'cat' ? 'cat' : 'dog';
    var unit = saveUnit.value === 'kg' ? 'kg' : 'lbs';
    var existing = null;
    if (name) {
      list.forEach(function (o) { if (o.name && o.name.toLowerCase() === name.toLowerCase()) { existing = o; } });
    }
    if (!existing && list.length >= MAX) { status.textContent = 'You can save up to 3 pets. Remove one first.'; return; }
    var pet = {
      id: existing ? existing.id : uid(),
      name: name,
      species: species,
      weight: round1(w),
      unit: unit,
      saved: new Date().toISOString().slice(0, 10)
    };
    list = list.filter(function (o) { return o.id !== pet.id; });
    list.push(pet);
    if (!save(list)) { status.textContent = 'Could not save. Your browser may be blocking storage.'; return; }
    nameInput.value = '';
    saveWeight.value = '';
    saveForm.hidden = true;
    addBtn.setAttribute('aria-expanded', 'false');
    render();
    apply(pet, false);
    status.textContent = displayName(pet) + ' saved on this device (' + fmtBoth(pet) + ').';
  });
  nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveForm.querySelector('#petSaveBtn').click(); } });
  saveWeight.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveForm.querySelector('#petSaveBtn').click(); } });

  if (hasWeight) {
    weight.addEventListener('input', function (e) {
      if (!e.isTrusted || !appliedId) { return; }
      var p = load().filter(function (o) { return o.id === appliedId; })[0];
      if (!p) { return; }
      var sameUnit = currentUnit() === p.unit;
      var sameWeight = String(round1(parseFloat(weight.value) || 0)) === String(p.weight);
      if (!sameUnit || !sameWeight) {
        appliedId = null;
        hideUsingNote();
        render();
      }
    });
  }

  render();
  panel.hidden = false;

  if (canPrefill && !clearedThisView && !fromSeveral()) {
    var pets = load().filter(fits);
    var weightEmpty = !hasWeight || !weight.value;
    if (pets.length && weightEmpty) {
      var active = loadActive();
      var pick = pets.filter(function (p) { return p.id === active; })[0] || pets[0];
      apply(pick, true);
    }
  }
})();
