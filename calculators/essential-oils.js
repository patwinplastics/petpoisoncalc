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

  /* Essential oils (tea tree, wintergreen and sweet birch, pennyroyal, eucalyptus, peppermint, others).
     No dose of a concentrated essential oil is known to be harmless for dogs or cats (Merck Veterinary
     Manual 2025; Pet Poison Helpline; ASPCA 2022: concentrated tea tree oil may cause problems with
     only 7 or 8 drops). Following PetPoisonCalc's rule for uncited thresholds, EVERY result for both
     species is an Emergency. The dose is still calculated so the owner can tell poison control an
     exact number.
     Context only, never lowers the result:
     - Tea tree oil 1.9 to 2.6 mL/kg may be fatal (American College of Veterinary Pharmacists).
     - Wintergreen oil is about 98% methyl salicylate; 5 mL is equal to about 7,052.5 mg of aspirin
       (Pet Poison Helpline webinar handout 2019), so 1 mL is about 1,410 mg aspirin equivalent.
     Volume: 20 drops = 1 mL, 1 teaspoon = 5 mL (common estimates; droppers vary). */
  var TEA_TREE_FATAL_ML_KG = 1.9;
  var ASPIRIN_MG_PER_ML_WINTERGREEN = 1410.5;

  var species = 'dog';
  segGroup([$('spDog'), $('spCat')], function (b) { species = b.getAttribute('data-v'); });

  var oil = 'tea';
  segGroup([$('oilTea'), $('oilWint'), $('oilPenny'), $('oilEuc'), $('oilOther'), $('oilUnsure')], function (b) { oil = b.getAttribute('data-oil'); });

  var strength = 100;
  segGroup([$('strPure'), $('strDil'), $('strUnsure')], function (b) {
    var p = b.getAttribute('data-pct');
    $('customPctWrap').style.display = p === 'custom' ? '' : 'none';
    strength = p === 'custom' ? 'custom' : parseFloat(p);
  });

  var route = 'mouth';
  segGroup([$('rtMouth'), $('rtSkin'), $('rtAir')], function (b) { route = b.getAttribute('data-rt'); });

  var mlPerUnit = 0.05;
  var amtBtns = [$('amtDrop'), $('amtMl'), $('amtTsp')];
  amtBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      amtBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      mlPerUnit = parseFloat(b.getAttribute('data-ml'));
      $('amountUnitLabel').textContent = b.textContent;
    });
  });

  var EXTRA_BY_OIL = {
    tea: 'With tea tree oil, signs often start 2 to 12 hours later and can last up to 3 days, so a pet that seems fine now still needs a call.',
    wint: 'Wintergreen and sweet birch oils are mostly methyl salicylate, the same family as aspirin. They can cause vomiting, stomach bleeding, and kidney or liver injury. Go to an emergency vet now and call on the way.',
    penny: 'Pennyroyal oil can cause liver failure, sometimes with bleeding, after it is swallowed or put on the skin. Go to an emergency vet now and call on the way.',
    euc: 'Eucalyptus and peppermint oils are on Pet Poison Helpline\'s list of oils known to poison pets, and cats are especially sensitive to them.',
    other: 'Pine, cinnamon, clove, citrus, and ylang ylang oils are on Pet Poison Helpline\'s list of oils known to poison cats, and some also harm dogs. Read the full label to poison control, including every oil in a blend.',
    unsure: 'Because the oil is unknown, treat it like the most dangerous oils. Bring the bottle if you can find it.'
  };

  var ACT_ER = { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the bottle so the vet can read the label' };
  var COPY = {
    dog: {
      mouth: { headline: 'Treat any essential oil your dog swallowed or licked as an emergency.', detail: 'No amount of a concentrated essential oil is known to be harmless for dogs. Call animal poison control or an emergency vet now, even if your dog seems fine. Do not make your dog vomit: oil can be breathed into the lungs.' },
      skin: { headline: 'Treat concentrated oil on your dog\'s skin or fur as an emergency.', detail: 'Essential oils soak in through the skin, and your dog may lick them off. Call animal poison control now and ask how to wash it off (often a mild dish soap and water). Watch for wobbly walking, weakness, trembling, or a low body temperature.' },
      air: { headline: 'Move your dog into fresh air now, then call poison control.', detail: 'Breathing in oil from a diffuser or spray can irritate the nose and airways. Call animal poison control or your vet now. Go to an emergency vet if your dog is coughing, wheezing, breathing hard, drooling, or wobbly, or if signs do not stop quickly in fresh air.' }
    },
    cat: {
      mouth: { headline: 'Treat any essential oil a cat swallows or licks as an emergency.', detail: 'Cats are more sensitive than dogs because their livers are low in an enzyme that clears many oil compounds. Call animal poison control or an emergency vet now, even if your cat seems fine. Do not make your cat vomit: oil can be breathed into the lungs.' },
      skin: { headline: 'Treat any essential oil on a cat\'s skin or fur as an emergency.', detail: 'Cats groom oil off their fur, so a skin exposure is also a swallowed one, and their livers clear oils slowly. Call animal poison control now and ask how to wash it off (often a mild dish soap and water). Watch for drooling, wobbly walking, trembling, or a low body temperature.' },
      air: { headline: 'Move your cat into fresh air now, then call poison control.', detail: 'Strong scents can make cats drool, vomit, cough, or struggle to breathe. Coughing in a cat can look like a hairball attempt. Call animal poison control or your vet now, and go to an emergency vet if any breathing signs do not stop quickly in fresh air.' }
    }
  };

  function fmt(v) {
    if (v >= 10) { return String(Math.round(v)); }
    return String(Number(v.toPrecision(2)));
  }

  $('calcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = parseFloat($('weightInput').value);
    var rawAmt = $('amountInput').value.trim();
    var amt = rawAmt === '' ? null : parseFloat(rawAmt);
    var pct = strength === 'custom' ? parseFloat($('customPctInput').value) : strength;
    var ok = showError('weightError', !(w > 0));
    ok = showError('amountError', amt !== null && !(amt > 0)) && ok;
    ok = showError('customPctError', !(pct > 0 && pct <= 100)) && ok;
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }
    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var extra = EXTRA_BY_OIL[oil] || '';
    if (strength === 100 && $('strUnsure').getAttribute('aria-pressed') === 'true') {
      extra += ' The strength is unknown, so the dose was counted as 100% oil.';
    }
    var dose1 = 'Amount not entered', dose2 = 'Amount not entered';
    if (amt !== null) {
      var ml = amt * mlPerUnit * pct / 100;
      var mlKg = ml / kg;
      var drops = Math.round(ml * 20);
      dose1 = fmt(mlKg) + ' mL/kg';
      dose2 = fmt(ml) + ' mL (about ' + drops.toLocaleString('en-US') + (drops === 1 ? ' drop)' : ' drops)');
      if (oil === 'tea' && mlKg >= TEA_TREE_FATAL_ML_KG) {
        extra += ' This estimate is at or above 1.9 mL per kg (about 0.9 mL per lb), an amount the American College of Veterinary Pharmacists says may be fatal. Go to an emergency vet now.';
      }
      if (oil === 'wint') {
        var asp = ml * ASPIRIN_MG_PER_ML_WINTERGREEN / kg;
        extra += ' This is about ' + fmt(asp) + ' mg of aspirin per kg (' + fmt(asp * 0.453592) + ' mg per lb) of body weight.';
      }
      if (route === 'air') {
        extra += ' For a diffuser or spray, the amount in the bottle is not what your pet breathed in, so tell poison control how long it ran and how close your pet was.';
      }
    } else {
      extra += ' You did not enter an amount. That is fine: the advice is the same for any amount.';
    }
    var c = COPY[species][route];
    render('emergency', { label: 'Emergency: act now', headline: c.headline, detail: c.detail, actions: [ACT_ASPCA, ACT_PPH, ACT_ER] }, extra.trim(), dose1, dose2);
  });
})();
