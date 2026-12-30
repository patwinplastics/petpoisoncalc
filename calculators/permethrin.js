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

  /* Permethrin and other pyrethroids. No pet mg/kg cutoff is published.
     ASPCA APCC: dog spot-ons generally contain 45% or 65% permethrin; dips 3% or more.
     Blank spot-on math uses 65%, the high end. Blank dip math shows no assumed dose
     because 3% is only a minimum. AAFP: marketed cat products contain less than 0.1%.
     Signs often start within a few hours but can be delayed up to 72 hours. */
  var DEFAULT_SPOT_PCT = 65;
  var ONSET = 'Signs often start within a few hours but can be delayed up to 72 hours.';

  var species = 'cat';
  segGroup([$('spDog'), $('spCat')], function (b) {
    species = b.getAttribute('data-v');
    $('dogHint').hidden = species !== 'dog';
    $('catHint').hidden = species !== 'cat';
  });

  var product = 'spot';
  function productButtons() { return [$('pSpot'), $('pDip'), $('pDog'), $('pHouse'), $('pCat'), $('pUnk')]; }
  function showProductFields() {
    var needsAmt = product === 'spot' || product === 'dip' || product === 'house' || product === 'catprod';
    $('amountWrap').style.display = needsAmt ? '' : 'none';
    $('concWrap').style.display = needsAmt ? '' : 'none';
    $('dogContactHint').hidden = product !== 'treated';
  }
  segGroup(productButtons(), function (b) {
    product = b.getAttribute('data-v');
    showProductFields();
  });

  var signs = 'none';
  segGroup([$('sgNone'), $('sgMild'), $('sgSevere')], function (b) {
    signs = b.getAttribute('data-v');
  });

  var ACT_ER = { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the tube, box, or a photo of the label' };
  var ACT_VET = { primary: false, tel: null, title: 'Call or message your regular veterinarian', sub: 'If after hours, use one of the hotlines above first' };
  var ACT_WATCH = { primary: false, tel: null, title: 'Monitor closely and keep poison control on speed dial', sub: 'Tremors, seizures, trouble walking, twitching, or heavy drooling warrant an emergency visit' };

  var COPY = {
    caution: {
      label: 'Contact Vet / Monitor Closely',
      headline: 'Call and describe the product and any signs.',
      detail: 'Call your veterinarian or poison control. ' + ONSET + ' Watch for twitching, tremors, trouble walking, or seizures.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
    },
    urgent: {
      label: 'Urgent (Call Vet or Poison Control Now)',
      headline: 'This exposure needs a professional check now.',
      detail: 'Call a veterinarian or poison control now. Do not wait for signs. ' + ONSET,
      actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
    },
    emergency: {
      label: 'Emergency (Go to an Emergency Vet Now)',
      headline: 'This permethrin exposure is treated as an emergency.',
      detail: 'Go to an emergency vet now and call poison control on the way. Do not wait for symptoms. ' + ONSET + ' Merck lists salivation, vomiting, tremors, seizures, weakness, and trouble breathing after pyrethroid poisoning.',
      actions: [ACT_ASPCA, ACT_PPH, ACT_ER]
    }
  };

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
    var needsAmt = product === 'spot' || product === 'dip' || product === 'house' || product === 'catprod';
    var ml = NaN;
    var unknownAmt = false;
    if (needsAmt) {
      if ($('amountInput').value === '') {
        unknownAmt = true;
        showError('amountError', false);
      } else {
        var a = parseFloat($('amountInput').value);
        ok = showError('amountError', !(a > 0)) && ok;
        if (a > 0) { ml = a; }
      }
    } else {
      showError('amountError', false);
    }

    var pctRaw = $('concInput').value;
    var pctEntered = parseFloat(pctRaw);
    var concBad = needsAmt && pctRaw !== '' && (!(pctEntered > 0) || pctEntered > 100);
    ok = showError('concError', concBad) && ok;
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }

    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var lb = kg / 0.453592;
    var pct = NaN;
    var pctNote = '';
    if (pctEntered > 0 && pctEntered <= 100) {
      pct = pctEntered;
    } else if (product === 'spot') {
      pct = DEFAULT_SPOT_PCT;
      pctNote = ' Concentration was left blank, so this estimate uses 65%, the high end of the 45% or 65% figures ASPCA APCC gives for dog permethrin spot-ons. Check the label.';
    }

    var extra = ' Weight used: ' + (Math.round(lb * 10) / 10) + ' lb (' + (Math.round(kg * 100) / 100) + ' kg).';
    var dose1 = 'See notes';
    var dose2 = unknownAmt ? 'Amount unknown' : 'Amount not entered';
    if (ml > 0 && pct > 0) {
      var mg = ml * 1000 * (pct / 100);
      var mgKg = mg / kg;
      dose1 = fmtDose(mgKg) + ' mg/kg';
      dose2 = fmtMg(mg) + ' permethrin from ' + ml + ' mL at ' + pct + '%';
      extra += ' Math treats 1 mL as about 1,000 mg of product, then multiplies by the percent. That is an estimate for the call, not a lab measurement.' + pctNote;
    } else if (ml > 0) {
      dose1 = 'Volume only';
      dose2 = ml + ' mL (percent not entered)';
      extra += product === 'dip'
        ? ' ASPCA APCC says dog dips often contain 3% or more permethrin. That 3% figure is a minimum, so no assumed dose is shown. Enter the percent from the label if you have it.'
        : ' Enter the percent from the label if you have it. The urgency tier does not depend on a mg/kg cutoff, because none is published for dogs or cats.';
    } else if (product === 'treated') {
      dose1 = 'Contact exposure';
      dose2 = 'Amount transferred unknown';
    } else {
      extra += ' The urgency tier uses product type and species because no pet mg/kg cutoff is published.';
    }

    var concentrated = product === 'spot' || product === 'dip' || product === 'treated' || product === 'house' || product === 'unk';
    var chewed = $('chewedTube') && $('chewedTube').checked;
    var extraDose = $('extraDose') && $('extraDose').checked;
    var tier = 'caution';
    var copy = COPY.caution;

    if (signs === 'severe' || (species === 'cat' && signs === 'mild')) {
      tier = 'emergency';
      extra += species === 'cat' && signs === 'mild'
        ? ' Twitching or drooling in a cat can be an early sign of permethrin poisoning.'
        : ' Tremors, seizures, or trouble walking need emergency care now.';
    } else if (species === 'cat' && concentrated) {
      tier = 'emergency';
      extra += ' For a cat, any exposure to a concentrated dog-labeled permethrin product, a household pyrethroid, a recently treated dog, or an unknown product is treated as an emergency.';
    } else if (species === 'cat' && product === 'catprod' && pctEntered >= 0.1) {
      tier = 'emergency';
      extra += ' AAFP says marketed cat products contain less than 0.1% permethrin. A cat product at 0.1% or more is treated as an emergency.';
    } else if (species === 'cat' && product === 'catprod' && chewed) {
      tier = 'urgent';
      extra += ' A cat that chewed or swallowed a flea tube needs a call now.';
      copy = COPY.urgent;
    } else if (species === 'cat' && product === 'catprod') {
      tier = 'caution';
      extra += ' AAFP says marketed cat products contain less than 0.1% permethrin. Call if the cat drools, twitches, hides, or seems unwell.';
      copy = {
        label: COPY.caution.label,
        headline: 'A cat-labeled product still needs a call if anything seems off.',
        detail: 'Call your veterinarian or poison control. ' + ONSET,
        actions: COPY.caution.actions
      };
    } else if (species === 'dog' && chewed) {
      tier = 'urgent';
      extra += ' A dog that chewed or swallowed a flea tube needs a professional check now. The carrier liquid can also cause stomach upset.';
      copy = {
        label: COPY.urgent.label,
        headline: 'A chewed or swallowed flea tube needs a call now.',
        detail: COPY.urgent.detail,
        actions: COPY.urgent.actions
      };
    } else if (species === 'dog' && product === 'house') {
      tier = 'urgent';
      extra += ' A dog exposed to a household or yard pyrethroid spray needs a call now. Keep the label ready.';
      copy = {
        label: COPY.urgent.label,
        headline: 'Household or yard spray exposure needs a call now.',
        detail: COPY.urgent.detail,
        actions: COPY.urgent.actions
      };
    } else if (species === 'dog' && product === 'catprod') {
      tier = 'urgent';
      extra += ' Pet Poison Helpline says dogs exposed to cat flea products can drool, vomit, or have diarrhea. Call now.';
      copy = {
        label: COPY.urgent.label,
        headline: 'A dog that got a cat-labeled flea product needs a call now.',
        detail: COPY.urgent.detail,
        actions: COPY.urgent.actions
      };
    } else if (species === 'dog' && (product === 'unk' || product === 'treated' || extraDose || signs === 'mild')) {
      tier = 'urgent';
      extra += product === 'unk'
        ? ' The product is unknown, so this calculator uses the urgent tier.'
        : (product === 'treated'
          ? ' Contact with another pet treated with a concentrated flea product needs a call now.'
          : (extraDose
            ? ' An extra tube, the wrong size, or more than one flea product on the same dog needs a call now.'
            : ' Pet Poison Helpline says dogs more often show a tingling feeling, scratching, or drooling. Those signs still need a professional check.'));
    } else if (species === 'dog') {
      tier = 'caution';
      extra += ' Pet Poison Helpline says severe pyrethroid signs are less common in dogs than in cats. Call if the dog twitches, drools, or seems unwell.';
      copy = {
        label: COPY.caution.label,
        headline: 'Call and describe the dog product and any signs.',
        detail: 'Call your veterinarian or poison control. Pet Poison Helpline says dogs more often show a tingling feeling, scratching, or drooling after a permethrin product. ' + ONSET,
        actions: COPY.caution.actions
      };
    }

    extra += ' Merck Veterinary Manual: there is no specific antidote. Do not make your pet vomit unless a veterinarian or poison control tells you to. Poison control may advise a bath. Do not bathe a pet that is tremoring or seizing unless they tell you to.';

    if (tier === 'emergency') {
      copy = COPY.emergency;
      if (species === 'cat' && concentrated) {
        copy = {
          label: COPY.emergency.label,
          headline: 'Any concentrated permethrin exposure in a cat is an emergency.',
          detail: 'Go to an emergency vet now and call poison control on the way. ASPCA says permethrin should never be used on cats. Boland and Angles found no link between the amount applied and how sick a cat became. Do not wait for symptoms. ' + ONSET,
          actions: COPY.emergency.actions
        };
      }
    } else if (tier === 'urgent' && copy === COPY.caution) {
      copy = COPY.urgent;
    }
    render(tier, copy, extra.trim(), dose1, dose2);
  });
})();
