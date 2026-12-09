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

  /* Camphor (Vicks VapoRub, Tiger Balm, Campho-Phenique, pure camphor).
     No published dose of camphor is known to be harmless for dogs or cats, and we could not cite a
     veterinary threshold (Pet Poison Helpline: call immediately for any exposure; El Bahri, Vet Times
     2021: signs within 30 to 60 minutes, cats likely more sensitive). Following PetPoisonCalc's rule
     for uncited thresholds, EVERY amount for both species is an Emergency. The dose is still
     calculated so the owner can tell poison control an exact number.
     Context only (human data, Manoguerra et al., Clinical Toxicology 2006): poison centers refer
     people to an emergency department above 30 mg/kg. This number never lowers the result.
     Product strengths are from the DailyMed Drug Facts labels: Vicks VapoRub 4.8% camphor,
     Tiger Balm Red Extra Strength 11%, Campho-Phenique 10.8%. "Not sure" uses 11%, the most
     allowed in US over-the-counter camphor products. */
  var HUMAN_REFERRAL_MG_KG = 30;

  var species = 'dog';
  segGroup([$('spDog'), $('spCat')], function (b) { species = b.getAttribute('data-v'); });

  var product = { id: 'prodVicks', pct: 4.8 };
  segGroup([$('prodVicks'), $('prodTiger'), $('prodCampho'), $('prodPure'), $('prodOther'), $('prodUnsure')], function (b) {
    var p = b.getAttribute('data-pct');
    $('customPctWrap').style.display = p === 'custom' ? '' : 'none';
    product = { id: b.id, pct: p === 'custom' ? 'custom' : parseFloat(p) };
  });

  var gPerUnit = 1;
  var amtBtns = [$('amtG'), $('amtOz'), $('amtTsp'), $('amtTbsp')];
  amtBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      amtBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      gPerUnit = parseFloat(b.getAttribute('data-g'));
      $('amountUnitLabel').textContent = b.textContent;
    });
  });

  var EXTRA_BY_PRODUCT = {
    prodVicks: 'Vicks VapoRub also contains eucalyptus oil and menthol, which can add drooling, vomiting, and diarrhea.',
    prodTiger: 'This product also contains 10% menthol. Tell poison control the full label.',
    prodCampho: 'This product also contains 4.7% phenol. Tell poison control the full label.',
    prodPure: 'Pure camphor is far stronger than any rub. Go to an emergency vet now and call on the way.',
    prodUnsure: 'Because the product is unknown, the dose was estimated at 11% camphor. Bring the container if you can find it.'
  };

  var COPY = {
    dog: {
      label: 'Emergency: act now',
      headline: 'Treat any amount of camphor or Vicks VapoRub as an emergency.',
      detail: 'No published dose of camphor is known to be harmless for dogs, and signs such as vomiting, tremors, and seizures can start within 30 to 60 minutes. Call animal poison control or an emergency vet now, even if your dog seems fine. Do not make your dog vomit unless a vet tells you to.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the jar or tube so the vet can read the label' }]
    },
    cat: {
      label: 'Emergency: act now',
      headline: 'Treat any camphor a cat eats or licks as an emergency.',
      detail: 'Cats are thought to be more sensitive than dogs because their livers break down camphor and essential oils such as eucalyptus slowly. Signs such as drooling, vomiting, tremors, and seizures can start within 30 to 60 minutes. Call animal poison control or an emergency vet now. Do not make your cat vomit unless a vet tells you to.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the jar or tube so the vet can read the label' }]
    }
  };

  $('calcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = parseFloat($('weightInput').value);
    var rawAmt = $('amountInput').value.trim();
    var amt = rawAmt === '' ? null : parseFloat(rawAmt);
    var pct = product.pct === 'custom' ? parseFloat($('customPctInput').value) : product.pct;
    var ok = showError('weightError', !(w > 0));
    ok = showError('amountError', amt !== null && !(amt > 0)) && ok;
    ok = showError('customPctError', !(pct > 0 && pct <= 100)) && ok;
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }
    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var extra = EXTRA_BY_PRODUCT[product.id] || '';
    var dose1 = 'Amount not entered', dose2 = 'Amount not entered';
    if (amt !== null) {
      var mg = amt * gPerUnit * 1000 * pct / 100;
      var mgKg = mg / kg;
      dose1 = (mgKg >= 100 ? Math.round(mgKg) : mgKg.toFixed(1)) + ' mg/kg';
      dose2 = Math.round(mg).toLocaleString('en-US') + ' mg';
      if (mgKg > HUMAN_REFERRAL_MG_KG) {
        extra = (extra ? extra + ' ' : '') + 'This estimate is over 30 mg per kg (about 14 mg per lb), the amount at which US poison centers send a person to the emergency room. Pets have no published cutoff, so do not wait.';
      }
    } else {
      extra = (extra ? extra + ' ' : '') + 'You did not enter an amount. That is fine: the advice is the same for any amount.';
    }
    render('emergency', COPY[species], extra, dose1, dose2);
  });
})();
