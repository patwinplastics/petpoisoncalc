(function () {
  'use strict';
  // Theme toggle lives in /assets/shell.js.

  var ACT_ASPCA = { primary: true, tel: '8884264435', title: 'Call ASPCA Animal Poison Control', sub: '(888) 426-4435 · 24/7 · consultation fee applies' };
  var ACT_PPH = { primary: false, tel: '8557647661', title: 'Call Pet Poison Helpline', sub: '(855) 764-7661 · 24/7 · consultation fee applies' };

  function callBtnSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>';
  }
  function pinSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22c5.5-4 8-7.5 8-12A8 8 0 0 0 4 10c0 4.5 2.5 8 8 12Z"/><circle cx="12" cy="10" r="3"/></svg>';
  }
  function $(id) { return document.getElementById(id); }

  var state = { weightUnit: 'lbs' };
  function setUnit(u) {
    state.weightUnit = u;
    $('unitLbs').setAttribute('aria-pressed', u === 'lbs' ? 'true' : 'false');
    $('unitKg').setAttribute('aria-pressed', u === 'kg' ? 'true' : 'false');
    $('weightUnitLabel').textContent = u;
  }
  $('unitLbs').addEventListener('click', function () { setUnit('lbs'); });
  $('unitKg').addEventListener('click', function () { setUnit('kg'); });

  function segGroup(buttons, onPick) {
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        buttons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        onPick(b);
      });
    });
  }
  function showError(id, bad) { $(id).classList.toggle('visible', !!bad); return !bad; }

  function withLb(s) {
    var m = /^([0-9.,]+) ?([A-Za-z]+)\/kg(.*)$/.exec(String(s));
    if (!m) { return s; }
    var v = parseFloat(m[1].replace(/,/g, '')) * 0.453592, t;
    if (!(v > 0)) { return s; }
    if (v >= 10) { t = String(Math.round(v)); } else { t = String(Number(v.toPrecision(2))); }
    return s + '\n(' + t + ' ' + m[2] + '/lb)';
  }

  function render(tier, copy, detailExtra, dose1, dose2) {
    $('resultBanner').className = 'result-banner tier-' + tier;
    $('tierLabelText').textContent = copy.label;
    $('resultHeadline').textContent = copy.headline;
    $('resultDetail').textContent = copy.detail + (detailExtra ? ' ' + detailExtra : '');
    $('doseMgKg').textContent = withLb(dose1); $('doseMgKg').style.whiteSpace = 'pre-line';
    $('doseTotal').textContent = dose2;
    var block = $('actionBlock');
    block.innerHTML = '';
    copy.actions.forEach(function (a) {
      var el = document.createElement(a.tel ? 'a' : 'div');
      el.className = 'call-btn' + (a.primary ? ' primary-call' : '');
      if (a.tel) { el.href = 'tel:' + a.tel; }
      el.innerHTML = (a.tel ? callBtnSvg() : pinSvg()) + '<span><span class="call-title">' + a.title + '</span><span class="call-sub">' + a.sub + '</span></span>';
      block.appendChild(el);
    });
    $('resultsWrap').classList.add('visible');
    $('resultsWrap').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* Cinnamon spice, cassia, sticks, baked goods, and cinnamon oil.
     Thresholds used here, never labeled as a safe dose:
     Pet Poison Helpline: problems from cinnamon powder start at greater than
     1 teaspoon of powder for most pets. 1 tsp ground cinnamon = 2.6 g
     (USDA FoodData Central SR Legacy 171320), so the cited boundary is
     2,600 mg, or 2,600 mg divided by body weight in kg.
     At or below 1 tsp: Contact Vet / Monitor Closely.
     Greater than 1 tsp: Urgent. Pet Poison Helpline does not publish a second
     numeric cutoff for "large overdose," so powder above 1 tsp is Urgent
     unless the powder was inhaled or oil was involved.
     Cinnamon oil or cassia bark oil: Emergency at any amount. Merck lists
     cinnamon oil and cassia bark oil as potentially hepatotoxic. Pet Poison
     Helpline lists cinnamon oil as known to poison dogs and cats.
     Inhaled powder: Emergency. ASPCA APCC: inhaled cinnamon can cause
     coughing, trouble breathing, and pneumonia.
     Recipe foods: Pet Poison Helpline says small spice amounts in pumpkin
     spice foods usually will not be toxic. Contact Vet unless a mix-in is present.
     ASPCA lists Ceylon cinnamon (Cinnamomum zeylanicum) as non-toxic as a
     plant, but this calculator still never uses a safe tier. Grocery
     "cinnamon" is often cassia. */
  var TSP_G = 2.6;
  var TBSP_G = 7.8;
  var TSP_MG = 2600;

  var species = 'dog';
  segGroup([$('spDog'), $('spCat')], function (b) {
    species = b.getAttribute('data-v');
    $('dogHint').hidden = species !== 'dog';
    $('catHint').hidden = species !== 'cat';
  });

  var form = 'ground';
  function formButtons() { return [$('fGround'), $('fCassia'), $('fStick'), $('fFood'), $('fOil')]; }
  function showFormFields() {
    $('groundWrap').style.display = (form === 'ground' || form === 'cassia') ? '' : 'none';
    $('stickWrap').style.display = form === 'stick' ? '' : 'none';
    $('foodWrap').style.display = form === 'food' ? '' : 'none';
    $('oilWrap').style.display = form === 'oil' ? '' : 'none';
  }
  segGroup(formButtons(), function (b) {
    form = b.getAttribute('data-v');
    showFormFields();
  });

  var groundUnit = 'tsp';
  var groundBtns = [$('gTsp'), $('gTbsp'), $('gGram')];
  groundBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      groundBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      groundUnit = b.getAttribute('data-u');
      $('groundUnitLabel').textContent = groundUnit === 'tsp' ? 'tsp' : (groundUnit === 'tbsp' ? 'tbsp' : 'grams');
    });
  });

  var foodKnown = 'unknown';
  segGroup([$('foodUnk'), $('foodTsp')], function (b) {
    foodKnown = b.getAttribute('data-v');
    $('foodAmtWrap').style.display = foodKnown === 'tsp' ? '' : 'none';
  });

  var ACT_ER = { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the jar, oil bottle, package, or leftover food' };
  var ACT_VET = { primary: false, tel: null, title: 'Call or message your regular veterinarian', sub: 'If after hours, use one of the hotlines above first' };
  var ACT_WATCH = { primary: false, tel: null, title: 'Monitor closely and keep poison control on speed dial', sub: 'Vomiting, coughing, trouble breathing, weakness, or a racing heart warrant an emergency visit' };

  var COPY = {
    caution: {
      label: 'Contact Vet / Monitor Closely',
      headline: 'This estimated amount is at or below the 1 teaspoon powder level Pet Poison Helpline uses, but it is not a safe result.',
      detail: 'Call your veterinarian or poison control now. Pet Poison Helpline says cinnamon powder problems in most pets start above 1 teaspoon. ASPCA Animal Poison Control says small exposures may cause mild stomach upset. Cinnamon can also irritate the mouth. Watch for vomiting, drooling, coughing, or unusual quietness.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
    },
    urgent: {
      label: 'Urgent (Call Vet or Poison Control Now)',
      headline: 'This estimated amount is above 1 teaspoon of cinnamon powder, the level where Pet Poison Helpline says problems start for most pets.',
      detail: 'Call a veterinarian or poison control now. Larger amounts of cinnamon powder can cause vomiting, diarrhea, low blood sugar, mouth and lung irritation, changes in heart rate, and liver problems. Do not wait for signs. Have the jar or recipe ready.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
    },
    emergency: {
      label: 'Emergency (Go to an Emergency Vet Now)',
      headline: 'This cinnamon exposure is treated as an emergency.',
      detail: 'Go to an emergency vet now and call poison control on the way. Cinnamon oil, cassia oil, inhaled cinnamon powder, and xylitol in the same food are emergencies. Do not make the pet vomit unless a professional tells you to. Merck notes that vomiting should not be induced after essential oil exposure because of aspiration risk.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_ER]
    }
  };

  function gramsFromGround(amt) {
    if (groundUnit === 'tsp') { return amt * TSP_G; }
    if (groundUnit === 'tbsp') { return amt * TBSP_G; }
    return amt;
  }
  function fmtMg(mg) {
    if (mg >= 100) { return Math.round(mg).toLocaleString('en-US') + ' mg'; }
    if (mg >= 10) { return (Math.round(mg * 10) / 10) + ' mg'; }
    return (Math.round(mg * 100) / 100) + ' mg';
  }
  function fmtDose(mgKg) {
    if (mgKg >= 100) { return String(Math.round(mgKg)); }
    if (mgKg >= 10) { return String(Math.round(mgKg * 10) / 10); }
    if (mgKg >= 1) { return mgKg.toFixed(2); }
    return String(Number(mgKg.toPrecision(2)));
  }

  $('calcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = parseFloat($('weightInput').value);
    var ok = showError('weightError', !(w > 0));
    var grams = NaN;
    var unknownFood = false;
    var unknownOil = false;
    var oilMl = NaN;
    var inhaled = $('wasInhaled').checked;

    if (form === 'ground' || form === 'cassia') {
      var gAmt = parseFloat($('groundInput').value);
      ok = showError('amountError', !(gAmt > 0)) && ok;
      if (gAmt > 0) { grams = gramsFromGround(gAmt); }
    } else if (form === 'stick') {
      var sAmt = parseFloat($('stickInput').value);
      ok = showError('amountError', !(sAmt > 0)) && ok;
    } else if (form === 'food') {
      if (foodKnown === 'tsp') {
        var fAmt = parseFloat($('foodInput').value);
        ok = showError('amountError', !(fAmt > 0)) && ok;
        if (fAmt > 0) { grams = fAmt * TSP_G; }
      } else {
        unknownFood = true;
        showError('amountError', false);
      }
    } else {
      var oAmt = parseFloat($('oilInput').value);
      if ($('oilInput').value === '') {
        unknownOil = true;
        showError('amountError', false);
      } else {
        ok = showError('amountError', !(oAmt > 0)) && ok;
        if (oAmt > 0) { oilMl = oAmt; }
      }
    }
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }

    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var lb = kg / 0.453592;
    var mixXylitol = $('mixXylitol').checked;
    var mixChoc = $('mixChoc').checked;
    var mixRaisin = $('mixRaisin').checked;
    var mixFat = $('mixFat').checked;

    var tier = 'caution';
    var extra = '';
    var dose1 = 'See notes';
    var dose2 = 'Amount not entered';
    var tspEq = grams > 0 ? grams / TSP_G : NaN;

    if (form === 'oil' || inhaled || mixXylitol) {
      tier = 'emergency';
    } else if (form === 'stick') {
      tier = 'caution';
    } else if (form === 'food' && unknownFood) {
      tier = 'caution';
    } else if (grams > 0) {
      if (form === 'food') {
        tier = tspEq > 1 ? 'urgent' : 'caution';
      } else {
        tier = (grams * 1000) > TSP_MG ? 'urgent' : 'caution';
      }
    }

    if (mixChoc && tier === 'caution') { tier = 'urgent'; }
    if (mixRaisin && tier === 'caution') { tier = 'urgent'; }

    if (form === 'oil') {
      extra += ' Cinnamon oil and cassia bark oil are concentrated. Merck lists both as potentially hepatotoxic. Pet Poison Helpline lists cinnamon oil as known to poison dogs and cats. Use the essential oils calculator as well. Any amount is an emergency, especially for cats.';
      dose1 = 'Oil: any amount';
      dose2 = oilMl > 0 ? (oilMl + ' mL oil') : (unknownOil ? 'Amount unknown' : 'Amount not entered');
    } else if (inhaled) {
      extra += ' ASPCA Animal Poison Control says inhaled cinnamon can cause coughing, trouble breathing, and pneumonia. Pet Poison Helpline says inhaled powder can cause coughing, choking, trouble breathing, and bronchospasm.';
    }

    if (grams > 0) {
      var mg = grams * 1000;
      var mgKg = mg / kg;
      dose1 = fmtDose(mgKg) + ' mg/kg';
      dose2 = fmtMg(mg) + ' (' + (Math.round(grams * 10) / 10) + ' g spice, about ' + (Math.round(tspEq * 100) / 100) + ' tsp)';
      extra += ' Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg). The cited 1 teaspoon boundary is 2.6 g, which is ' + fmtDose(TSP_MG / kg) + ' mg/kg (' + fmtDose((TSP_MG / kg) * 0.453592) + ' mg/lb) for this pet.';
    } else if (form === 'stick') {
      dose1 = 'Cinnamon stick';
      dose2 = $('stickInput').value + ' stick(s)';
      extra += ' No published mg/kg dose exists for cinnamon sticks. Chewing can irritate the mouth. Call and describe how much was chewed or swallowed. Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg).';
    } else if (unknownFood) {
      dose1 = 'Recipe food';
      dose2 = 'Spice amount unknown';
      extra += ' Pet Poison Helpline says the small amounts of cinnamon in pumpkin spice foods usually will not be toxic. Still call. Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg).';
    }

    if (form === 'cassia') {
      extra += ' Grocery cinnamon is often cassia. Merck flags cassia bark oil as potentially hepatotoxic. This page uses the same 1 teaspoon powder boundary for cassia spice because no separate cassia-spice mg/kg cutoff is published by Merck, ASPCA, or Pet Poison Helpline.';
    }
    if (mixXylitol) { extra += ' Xylitol can drop blood sugar quickly in dogs. Use the xylitol calculator.'; }
    if (mixChoc) { extra += ' Chocolate adds a separate theobromine risk. Use the chocolate calculator too.'; }
    if (mixRaisin) { extra += ' Raisins can cause kidney injury in dogs. Use the grapes and raisins calculator too.'; }
    if (mixFat) { extra += ' Cinnamon rolls and other rich baked goods can cause vomiting, diarrhea, and pancreatitis from butter, sugar, and fat.'; }
    if (species === 'cat') {
      extra += ' Cats are more sensitive to essential oils because they lack enough glucuronyl transferase. Any cinnamon oil on fur or in the mouth is an emergency.';
    }
    extra += ' USDA lists 1 teaspoon of ground cinnamon as 2.6 g and 1 tablespoon as 7.8 g. This calculator never labels a result as safe.';

    var copy = COPY[tier];
    if (tier === 'caution' && form === 'food') {
      copy = {
        label: COPY.caution.label,
        headline: 'This looks like a recipe-food exposure, but it is not a safe result.',
        detail: 'Call your veterinarian or poison control now. Pet Poison Helpline says the small amounts of cinnamon in pumpkin spice foods usually will not be toxic, but stomach upset is still possible. Check the food for xylitol, raisins, chocolate, and a lot of butter or fat.',
        actions: COPY.caution.actions
      };
    }
    if (tier === 'caution' && form === 'stick') {
      copy = {
        label: COPY.caution.label,
        headline: 'Chewing a cinnamon stick can irritate the mouth, and this is not a safe result.',
        detail: 'Call your veterinarian or poison control now. Pet Poison Helpline lists cinnamon sticks left in cider cups as a way pets get exposed. Watch for drooling, pawing at the mouth, vomiting, or coughing.',
        actions: COPY.caution.actions
      };
    }
    render(tier, copy, extra.trim(), dose1, dose2);
  });
})();
