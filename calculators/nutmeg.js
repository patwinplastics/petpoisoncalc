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

  /* Nutmeg (Myristica fragrans). Thresholds used here, never labeled as a safe dose:
     ASPCA APCC and Pet Poison Helpline describe problems after large or very large
     amounts, and they do not publish a mg/kg cutoff for dogs or cats. Because no
     Merck, ASPCA, or Pet Poison Helpline number exists for a lower tier of plain
     nutmeg, any amount of ground nutmeg, whole nutmeg, or nutmeg oil is treated
     as Emergency.
     Recipe foods (pumpkin pie, eggnog, cookies): Pet Poison Helpline says the
     small amount of nutmeg used in recipes is very unlikely to cause serious
     toxicity. Those exposures use Contact Vet / Monitor Closely unless a mix-in
     such as xylitol, chocolate, raisins, or alcohol is present.
     USDA FoodData Central SR Legacy 171326: 1 tsp ground nutmeg = 2.2 g,
     1 tbsp = 7.0 g. Used only to convert household measures to mg, mg/kg, and mg/lb.
     IPCS Poisons Information Monograph 355: in cats, 24 mg nutmeg oil per kg
     body weight (about 11 mg/lb) was lethal. Any nutmeg oil is Emergency. */
  var TSP_G = 2.2;
  var TBSP_G = 7.0;
  var WHOLE_G = 5.0;
  var OIL_CAT_MG_KG = 24;

  var species = 'dog';
  segGroup([$('spDog'), $('spCat')], function (b) {
    species = b.getAttribute('data-v');
    $('dogHint').hidden = species !== 'dog';
    $('catHint').hidden = species !== 'cat';
  });

  var form = 'ground';
  function formButtons() { return [$('fGround'), $('fWhole'), $('fFood'), $('fOil')]; }
  function showFormFields() {
    $('groundWrap').style.display = form === 'ground' ? '' : 'none';
    $('wholeWrap').style.display = form === 'whole' ? '' : 'none';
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

  var wholeUnit = 'nuts';
  var wholeBtns = [$('wNuts'), $('wGram')];
  wholeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      wholeBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      wholeUnit = b.getAttribute('data-u');
      $('wholeUnitLabel').textContent = wholeUnit === 'nuts' ? 'nuts' : 'grams';
    });
  });

  var foodKnown = 'unknown';
  segGroup([$('foodUnk'), $('foodTsp')], function (b) {
    foodKnown = b.getAttribute('data-v');
    $('foodAmtWrap').style.display = foodKnown === 'tsp' ? '' : 'none';
  });

  var ACT_ER = { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the jar, package, recipe, or leftover food' };
  var ACT_VET = { primary: false, tel: null, title: 'Call or message your regular veterinarian', sub: 'If after hours, use one of the hotlines above first' };
  var ACT_WATCH = { primary: false, tel: null, title: 'Monitor closely and keep poison control on speed dial', sub: 'Vomiting, agitation, a racing heart, stumbling, or odd behavior warrant an emergency visit' };

  var COPY = {
    caution: {
      label: 'Contact Vet / Monitor Closely',
      headline: 'This looks like a recipe-food exposure, not a spice-jar exposure, but it is not a safe result.',
      detail: 'Call your veterinarian or poison control now. Pet Poison Helpline says the small amount of nutmeg used in recipes is very unlikely to cause serious toxicity, though mild stomach upset can occur. Pumpkin pie, eggnog, cookies, and similar foods can also hide xylitol, chocolate, raisins, alcohol, or a lot of fat. Watch for vomiting, diarrhea, agitation, a fast heart rate, or unusual behavior. Signs of nutmeg toxicity can last up to 48 hours.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
    },
    urgent: {
      label: 'Urgent (Call Vet or Poison Control Now)',
      headline: 'This exposure needs a professional check now.',
      detail: 'Call a veterinarian or poison control now. Do not wait for signs.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
    },
    emergency: {
      label: 'Emergency (Go to an Emergency Vet Now)',
      headline: 'This nutmeg exposure is treated as an emergency.',
      detail: 'Go to an emergency vet now and call poison control on the way. ASPCA Animal Poison Control and Pet Poison Helpline do not publish a mg/kg cutoff for nutmeg in dogs or cats, so any amount of ground nutmeg, whole nutmeg, or nutmeg oil is treated as an emergency here. Signs can include vomiting, dry mouth, agitation, dilated or constricted pupils, a fast heart rate, trouble walking, hallucinations, high blood pressure, high body temperature, and seizures. Do not wait for symptoms.',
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
    var oilMl = NaN;
    var unknownFood = false;
    var unknownOil = false;

    if (form === 'ground') {
      var gAmt = parseFloat($('groundInput').value);
      ok = showError('amountError', !(gAmt > 0)) && ok;
      if (gAmt > 0) { grams = gramsFromGround(gAmt); }
    } else if (form === 'whole') {
      var nAmt = parseFloat($('wholeInput').value);
      ok = showError('amountError', !(nAmt > 0)) && ok;
      if (nAmt > 0) { grams = wholeUnit === 'nuts' ? nAmt * WHOLE_G : nAmt; }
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
    var mixAlcohol = $('mixAlcohol').checked;
    var mixFat = $('mixFat').checked;

    var tier = 'emergency';
    var extra = '';
    var dose1 = 'See notes';
    var dose2 = 'Amount not entered';

    if (form === 'food' && !mixXylitol && !mixChoc && !mixRaisin && !mixAlcohol) {
      tier = 'caution';
    }
    if (mixXylitol) {
      tier = 'emergency';
      extra += ' Xylitol can drop blood sugar quickly in dogs. Use the xylitol calculator and treat this as an emergency.';
    }
    if (mixChoc) {
      extra += ' Chocolate adds a separate theobromine risk. Use the chocolate calculator too.';
      if (tier === 'caution') { tier = 'urgent'; }
    }
    if (mixRaisin) {
      extra += ' Raisins can cause kidney injury in dogs. Use the grapes and raisins calculator too.';
      if (tier === 'caution') { tier = 'urgent'; }
    }
    if (mixAlcohol) {
      extra += ' Alcohol in eggnog or desserts is absorbed quickly. Use the alcohol calculator too.';
      if (tier === 'caution') { tier = 'urgent'; }
    }
    if (mixFat) {
      extra += ' Rich, fatty baked goods can cause vomiting, diarrhea, and pancreatitis. Tell poison control how much food was eaten.';
    }

    if (form === 'oil') {
      tier = 'emergency';
      extra += ' Nutmeg essential oil is a concentrated product. IPCS reports that 24 mg nutmeg oil per kg (about 11 mg/lb) was lethal in cats. Any oil exposure is an emergency, especially for cats.';
      if (oilMl > 0) {
        dose2 = oilMl + ' mL oil (volume only; this page does not convert oil to milligrams)';
        dose1 = 'Oil: any amount';
      } else {
        dose1 = 'Oil: any amount';
        dose2 = unknownOil ? 'Amount unknown' : 'Amount not entered';
      }
    } else if (grams > 0) {
      var mg = grams * 1000;
      var mgKg = mg / kg;
      dose1 = fmtDose(mgKg) + ' mg/kg';
      dose2 = fmtMg(mg) + ' (' + (Math.round(grams * 10) / 10) + ' g spice)';
      extra += ' Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg).';
    } else if (unknownFood) {
      dose1 = 'Recipe food';
      dose2 = 'Spice amount unknown';
      extra += ' Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg). If the pet ate the spice jar or a large amount of leftover spice, switch to ground nutmeg or whole nutmeg.';
    }

    if (form === 'ground' || form === 'whole') {
      extra += ' USDA lists 1 teaspoon of ground nutmeg as 2.2 g and 1 tablespoon as 7.0 g. Whole nutmeg is counted as 5 g each, the low end of the 5 to 15 g range IPCS gives for 1 to 3 nutmegs. If you weighed the nuts, enter grams.';
    }
    if (form === 'food' && foodKnown === 'tsp') {
      extra += ' The teaspoon estimate is a rough kitchen guess, not a measured lab value. Pet Poison Helpline still says recipe amounts are very unlikely to cause serious nutmeg toxicity.';
    }
    if (species === 'cat') {
      extra += ' Cats can be exposed to nutmeg in holiday food and spice jars too. Call even if the cat seems fine.';
    }
    extra += ' This calculator never labels a result as safe.';

    var copy = COPY[tier];
    if (tier === 'urgent' && form === 'food') {
      copy = {
        label: COPY.urgent.label,
        headline: 'The food may contain another toxin besides nutmeg.',
        detail: 'Call a veterinarian or poison control now. Chocolate, raisins, or alcohol in the same food can be more urgent than the nutmeg itself. Have the recipe or package ready.',
        actions: COPY.urgent.actions
      };
    }
    render(tier, copy, extra.trim(), dose1, dose2);
  });
})();
