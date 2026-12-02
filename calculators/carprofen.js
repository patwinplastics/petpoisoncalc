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

  /* Thresholds, mg carprofen per kg body weight, single acute ingestion.
     Dogs (ASPCA Animal Poison Control Center case data, reported in Mensching and Volmer,
     "Managing acute carprofen toxicosis in dogs and cats", Veterinary Medicine / dvm360, 2009):
     fairly severe stomach and gut signs may be seen above 20 mg/kg; treatment to protect the
     kidneys (IV fluids) is recommended at 40 mg/kg and above; liver enzyme changes from about
     40 mg/kg and more serious liver effects above 100 mg/kg; seizures, stupor, and coma reported
     from 281 mg/kg. Buseman et al., J Vet Emerg Crit Care 2022, repeats the 20 and 40 mg/kg
     figures. Pet Poison Helpline gives about 10 mg per lb (22 mg/kg) as a typical toxic dose,
     so the lower ASPCA number is used.
     Cats (same ASPCA source): 4 mg/kg and above expected to cause more than mild stomach signs,
     8 mg/kg and above may cause acute kidney failure, and one 25 mg tablet is potentially serious.
     Because published cases may not show the true lowest harmful dose, any amount a cat eats is
     treated as an emergency. */
  var DOG_GI_MG_KG = 20;
  var DOG_RENAL_MG_KG = 40;
  var DOG_LIVER_MG_KG = 100;
  var DOG_NEURO_MG_KG = 281;
  var CAT_GI_MG_KG = 4;
  var CAT_RENAL_MG_KG = 8;

  var species = 'dog';
  segGroup([$('spDog'), $('spCat')], function (b) { species = b.getAttribute('data-v'); });

  var strength = 100;
  segGroup([$('str25'), $('str75'), $('str100'), $('strCustom')], function (b) {
    var mg = b.getAttribute('data-mg');
    $('customMgWrap').style.display = mg === 'custom' ? '' : 'none';
    strength = mg === 'custom' ? 'custom' : parseFloat(mg);
  });

  function calcDog(mgKg, highRisk) {
    var tier = mgKg >= DOG_RENAL_MG_KG ? 'emergency' : (mgKg >= DOG_GI_MG_KG ? 'urgent' : 'caution');
    var bumped = false;
    if (highRisk && tier === 'urgent') { tier = 'emergency'; bumped = true; }
    else if (highRisk && tier === 'caution') { tier = 'urgent'; bumped = true; }
    return { tier: tier, bumped: bumped };
  }

  var COPY = {
    cat: {
      label: 'Emergency: act now',
      headline: 'Treat any carprofen a cat eats as an emergency.',
      detail: 'Cats clear carprofen slowly and have a narrow margin of safety. ASPCA Animal Poison Control data show more than mild stomach signs from 4 mg per kg (about 1.8 mg per lb) and possible kidney failure from 8 mg per kg (about 3.6 mg per lb), and a single 25 mg tablet is potentially serious for a cat. Call animal poison control or an emergency vet now.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the bottle or blister pack so the vet can confirm strength and count' }]
    },
    emergency: {
      label: 'Emergency: act now',
      headline: 'This estimated dose is in the range linked to kidney injury in dogs.',
      detail: 'The estimated dose is at or above 40 mg per kg body weight (about 18 mg per lb). At this level ASPCA Animal Poison Control recommends IV fluids to protect the kidneys, in addition to stomach protection, and liver values can start to change. Do not wait for symptoms. Call animal poison control or an emergency vet immediately and plan to have your dog seen in person right away.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Head to the nearest emergency vet', sub: 'Bring the bottle so the vet can confirm strength and count' }]
    },
    urgent: {
      label: 'Urgent: contact a professional now',
      headline: 'This estimated dose is in the range linked to stomach ulcers and bleeding.',
      detail: 'The estimated dose is at or above 20 mg per kg body weight (about 9 mg per lb), where ASPCA Animal Poison Control data show fairly severe stomach and gut signs can occur. Treatment works best when started early, before signs appear. Call poison control or your veterinarian now.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Call or message your regular veterinarian', sub: 'If after hours, use one of the hotlines above first' }]
    },
    caution: {
      label: 'Contact a professional now',
      headline: 'This estimated dose is below the lowest documented overdose threshold for dogs, but an extra dose of carprofen is not considered safe.',
      detail: 'The estimated dose is under 20 mg per kg (about 9 mg per lb). Liver problems from carprofen can happen at any dose in some dogs, and published case numbers may not show the lowest dose that can cause harm. Call poison control or your vet now to confirm, do not give the next scheduled dose until they say so, and watch for vomiting, black stool, or reduced appetite over the next several days.',
      actions: [ACT_ASPCA, ACT_PPH, { primary: false, tel: null, title: 'Monitor closely for the next few days', sub: 'Vomiting, black or tarry stool, yellow gums, or changes in thirst or urination warrant a vet visit' }]
    }
  };

  $('calcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = parseFloat($('weightInput').value);
    var count = parseFloat($('countInput').value);
    var mg = strength === 'custom' ? parseFloat($('customMgInput').value) : strength;
    var ok = showError('weightError', !(w > 0));
    ok = showError('countError', !(count > 0)) && ok;
    ok = showError('customMgError', !(mg > 0)) && ok;
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }
    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var total = mg * count, mgKg = total / kg, extra = '', key;
    if (species === 'cat') {
      key = 'cat';
      if (mgKg >= CAT_RENAL_MG_KG) { extra = 'This estimate is at or above 8 mg/kg (about 3.6 mg per lb), a level where ASPCA data show acute kidney failure in cats.'; }
      else if (mgKg >= CAT_GI_MG_KG) { extra = 'This estimate is at or above 4 mg/kg (about 1.8 mg per lb), where ASPCA data show more than mild stomach signs in cats.'; }
    } else {
      var r = calcDog(mgKg, $('riskFactor').checked);
      key = r.tier;
      if (r.bumped) {
        var base = COPY[r.tier];
        var bumpedCopy = { label: base.label, actions: base.actions };
        if (r.tier === 'emergency') {
          bumpedCopy.headline = 'Because of your dog\'s higher-risk factors, treat this dose as an emergency.';
          bumpedCopy.detail = 'The estimated dose is at or above 20 mg per kg (about 9 mg per lb), where ASPCA Animal Poison Control data show fairly severe stomach and gut signs, and your dog has a higher-risk factor. Do not wait for symptoms. Call animal poison control or an emergency vet immediately.';
        } else {
          bumpedCopy.headline = 'Because of your dog\'s higher-risk factors, treat this dose as urgent.';
          bumpedCopy.detail = 'The estimated dose is under 20 mg per kg (about 9 mg per lb), the lowest documented overdose level for healthy dogs, but your dog has a higher-risk factor and can be harmed at lower doses. Call poison control or your veterinarian now, and do not give the next scheduled dose until they say so.';
        }
        key = 'bumped';
        COPY.bumped = bumpedCopy;
        extra = 'This result was raised one level because older dogs, dogs with kidney, liver, or stomach problems, and dogs on other NSAIDs or steroids are at higher risk of stomach ulcers and kidney injury.';
      }
      if (mgKg >= DOG_NEURO_MG_KG) {
        extra = (extra ? extra + ' ' : '') + 'This estimate is at or above 281 mg/kg (about 127 mg per lb), a level where seizures, stupor, and coma have been reported in dogs. Go to an emergency vet now.';
      } else if (mgKg >= DOG_LIVER_MG_KG) {
        extra = (extra ? extra + ' ' : '') + 'This estimate is above 100 mg/kg (about 45 mg per lb), where more serious liver injury has been reported in dogs.';
      }
    }
    render(key === 'cat' ? 'emergency' : (key === 'bumped' ? r.tier : key), COPY[key], extra, mgKg.toFixed(1) + ' mg/kg', Math.round(total) + ' mg');
  });
})();
