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

  /* Ivermectin (horse dewormer paste, livestock 1% solution, dog heartworm chewables).
     Thresholds used here, never labeled as a safe dose:
     Dogs, MDR1 / herding breed or not sure (conservative default):
       below 0.05 mg/kg (0.023 mg/lb) = Contact Vet / Monitor Closely
       0.05 to under 0.1 mg/kg (0.023 to under 0.045 mg/lb) = Urgent
       0.1 mg/kg (0.045 mg/lb) and above = Emergency
       Clinical toxicosis in MDR1-sensitive dogs is reported starting at 0.1 mg/kg
       (American College of Veterinary Pharmacists: as little as 0.1 mg/kg / 0.04 mg/lb).
       Heartworm preventative dose is about 0.006 mg/kg (0.0027 mg/lb).
     Dogs, DNA-tested MDR1 normal:
       below 0.5 mg/kg (0.23 mg/lb) = Contact Vet / Monitor Closely
       0.5 to under 2.0 mg/kg (0.23 to under 0.91 mg/lb) = Urgent
       2.0 mg/kg (0.91 mg/lb) and above = Emergency
       ACVP: most dogs may show signs at doses greater than 2 mg/kg (0.9 mg/lb).
     Cats:
       below 0.15 mg/kg (0.068 mg/lb) = Contact Vet / Monitor Closely
       0.15 to under 0.3 mg/kg (0.068 to under 0.14 mg/lb) = Urgent
       0.3 mg/kg (0.14 mg/lb) and above = Emergency
       ACVP: clinical signs in cats reported at 0.3 to 0.4 mg/kg (0.1 mg/lb).
     Product strengths:
       Equine 1.87% paste = 18.7 mg/g. One 250 lb horse notch is counted as 22.7 mg.
       One full 6.08 g tube is about 113.7 mg.
       1% livestock injectable / oral solution = 10 mg/mL.
       Heartgard-style dog chewables: 0.068, 0.136, or 0.272 mg. */
  var PASTE_MG_PER_G = 18.7;
  var PASTE_MG_PER_NOTCH = 22.7;
  var LIVESTOCK_MG_PER_ML = 10;
  var HW_MG_KG = 0.006;

  var MDR1_URGENT = 0.05;
  var MDR1_EMERG = 0.1;
  var NORM_URGENT = 0.5;
  var NORM_EMERG = 2.0;
  var CAT_URGENT = 0.15;
  var CAT_EMERG = 0.3;

  var species = 'mdr1';
  function speciesButtons() { return [$('spDog'), $('spDogNormal'), $('spCat')]; }
  segGroup(speciesButtons(), function (b) {
    species = b.getAttribute('data-v');
    $('mdr1Hint').hidden = species !== 'mdr1';
    $('normalHint').hidden = species !== 'normal';
    $('catHint').hidden = species !== 'cat';
  });

  var product = 'paste';
  function productButtons() { return [$('pPaste'), $('pLive'), $('pHw'), $('pCustom')]; }
  function showProductFields() {
    $('pasteWrap').style.display = product === 'paste' ? '' : 'none';
    $('liveWrap').style.display = product === 'live' ? '' : 'none';
    $('hwWrap').style.display = product === 'hw' ? '' : 'none';
    $('customWrap').style.display = product === 'custom' ? '' : 'none';
  }
  segGroup(productButtons(), function (b) {
    product = b.getAttribute('data-v');
    showProductFields();
  });

  var pasteUnit = 'notch';
  var pasteBtns = [$('amtNotch'), $('amtGram')];
  pasteBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      pasteBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      pasteUnit = b.getAttribute('data-u');
      $('pasteUnitLabel').textContent = pasteUnit === 'notch' ? 'notches' : 'grams';
      $('pasteHint').textContent = pasteUnit === 'notch'
        ? 'Each 250 lb horse notch is counted as about 22.7 mg of ivermectin. A full 6.08 g tube is about 113.7 mg (about 5 notches). If you cannot tell, use the higher number.'
        : 'Equine 1.87% paste holds 18.7 mg of ivermectin per gram. A full tube is about 6.08 g (about 113.7 mg). If you cannot tell, use the higher number.';
    });
  });

  var hwMg = 0.068;
  segGroup([$('hw68'), $('hw136'), $('hw272')], function (b) {
    hwMg = parseFloat(b.getAttribute('data-mg'));
  });

  var customUnit = 'mg';
  var customBtns = [$('custMg'), $('custMcg')];
  customBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      customBtns.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      customUnit = b.getAttribute('data-u');
      $('customUnitLabel').textContent = customUnit;
    });
  });

  function fmtDose(mgKg) {
    if (mgKg >= 10) { return String(Math.round(mgKg * 10) / 10); }
    if (mgKg >= 1) { return mgKg.toFixed(2); }
    if (mgKg >= 0.01) { return mgKg.toFixed(3); }
    return String(Number(mgKg.toPrecision(2)));
  }
  function fmtTotal(mg) {
    if (mg >= 10) { return (Math.round(mg * 10) / 10).toLocaleString('en-US') + ' mg'; }
    if (mg >= 1) { return (Math.round(mg * 100) / 100) + ' mg'; }
    return (Math.round(mg * 1000) / 1000) + ' mg (' + Math.round(mg * 1000) + ' mcg)';
  }

  var ACT_ER = { primary: false, tel: null, title: 'Go to the nearest emergency vet', sub: 'Bring the tube, bottle, or box so the vet can read the label' };
  var ACT_VET = { primary: false, tel: null, title: 'Call or message your regular veterinarian', sub: 'If after hours, use one of the hotlines above first' };
  var ACT_WATCH = { primary: false, tel: null, title: 'Monitor closely and keep poison control on speed dial', sub: 'Dilated pupils, stumbling, drooling, tremors, or unusual sleepiness warrant an emergency visit' };

  var COPY = {
    mdr1: {
      caution: {
        label: 'Contact Vet / Monitor Closely',
        headline: 'This estimated dose is below 0.05 mg/kg (0.023 mg/lb) for an MDR1-sensitive or untested dog, but it is not a safe result.',
        detail: 'Call your veterinarian or poison control now, especially if the product was not prescribed or you are unsure of the amount. The usual heartworm preventative dose is about 0.006 mg/kg (0.0027 mg/lb). Even a small extra amount can matter in a Collie, Australian Shepherd, Shetland Sheepdog, or other herding breed, and in any dog whose MDR1 status is unknown. Watch for dilated pupils, stumbling, drooling, or unusual sleepiness.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
      },
      urgent: {
        label: 'Urgent (Call Vet or Poison Control Now)',
        headline: 'This estimated dose is in the 0.05 to under 0.1 mg/kg (0.023 to under 0.045 mg/lb) range for an MDR1-sensitive or untested dog.',
        detail: 'Call a veterinarian or poison control now. Clinical toxicosis in MDR1-sensitive dogs is reported starting at 0.1 mg/kg (0.045 mg/lb), so this range is already close to that level. Do not wait for signs. Have the product label ready.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
      },
      emergency: {
        label: 'Emergency (Go to an Emergency Vet Now)',
        headline: 'This estimated dose is at or above 0.1 mg/kg (0.045 mg/lb), the level where clinical toxicosis is reported in MDR1-sensitive dogs.',
        detail: 'Go to an emergency vet now and call poison control on the way. Signs can include dilated pupils, stumbling, drooling, tremors, temporary blindness, seizures, and coma. Do not wait for symptoms. MDR1-sensitive dogs include Collies, Australian Shepherds, Shetland Sheepdogs, Old English Sheepdogs, Border Collies, German Shepherds, Longhaired Whippets, Silken Windhounds, McNabs, and mixed herding breeds.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_ER]
      }
    },
    normal: {
      caution: {
        label: 'Contact Vet / Monitor Closely',
        headline: 'This estimated dose is below 0.5 mg/kg (0.23 mg/lb) for a DNA-tested MDR1-normal dog, but it is not a safe result.',
        detail: 'Call your veterinarian or poison control now. Switch to the MDR1 / Herding Breed or Not Sure option unless this dog has been DNA-tested MDR1 normal. Unprescribed ivermectin, horse paste, livestock solution, and extra heartworm chewables still need a professional check. Watch for dilated pupils, stumbling, drooling, or unusual sleepiness.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
      },
      urgent: {
        label: 'Urgent (Call Vet or Poison Control Now)',
        headline: 'This estimated dose is in the 0.5 to under 2.0 mg/kg (0.23 to under 0.91 mg/lb) range for a DNA-tested MDR1-normal dog.',
        detail: 'Call a veterinarian or poison control now. Clinical toxicosis in non-sensitive dogs is reported above 2 mg/kg (0.91 mg/lb). If this dog has not been DNA-tested MDR1 normal, switch to the conservative MDR1 option and treat the result as more urgent. Do not wait for signs.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
      },
      emergency: {
        label: 'Emergency (Go to an Emergency Vet Now)',
        headline: 'This estimated dose is at or above 2.0 mg/kg (0.91 mg/lb), the level where clinical toxicosis is reported in non-sensitive dogs.',
        detail: 'Go to an emergency vet now and call poison control on the way. The American College of Veterinary Pharmacists says signs of toxicosis in most dogs may be seen at doses greater than 2 mg/kg (0.9 mg/lb). Signs can include dilated pupils, stumbling, drooling, tremors, temporary blindness, seizures, and coma. If you are not sure this dog was DNA-tested MDR1 normal, use the conservative MDR1 option.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_ER]
      }
    },
    cat: {
      caution: {
        label: 'Contact Vet / Monitor Closely',
        headline: 'This estimated dose is below 0.15 mg/kg (0.068 mg/lb) for a cat, but it is not a safe result.',
        detail: 'Call your veterinarian or poison control now. Kittens are more sensitive, and any livestock or horse-paste exposure warrants an immediate call, even if the cat seems fine. Watch for dilated pupils, stumbling, drooling, tremors, or unusual sleepiness.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_WATCH]
      },
      urgent: {
        label: 'Urgent (Call Vet or Poison Control Now)',
        headline: 'This estimated dose is in the 0.15 to under 0.3 mg/kg (0.068 to under 0.14 mg/lb) range for a cat.',
        detail: 'Call a veterinarian or poison control now. Clinical toxicosis in cats is reported at 0.3 to 0.4 mg/kg (0.14 to 0.18 mg/lb). Kittens can react at lower doses. Do not wait for signs. Any horse paste or livestock ivermectin is especially concerning.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_VET]
      },
      emergency: {
        label: 'Emergency (Go to an Emergency Vet Now)',
        headline: 'This estimated dose is at or above 0.3 mg/kg (0.14 mg/lb), the level where clinical toxicosis is reported in cats.',
        detail: 'Go to an emergency vet now and call poison control on the way. The American College of Veterinary Pharmacists reports clinical signs of toxicosis in cats at 0.3 to 0.4 mg/kg (0.14 to 0.18 mg/lb). Signs can include dilated pupils, stumbling, drooling, tremors, temporary blindness, seizures, and coma. Kittens are more sensitive.',
        actions: [ACT_ASPCA, ACT_PPH, ACT_ER]
      }
    }
  };

  function tierFor(mgKg) {
    if (species === 'cat') {
      return mgKg >= CAT_EMERG ? 'emergency' : (mgKg >= CAT_URGENT ? 'urgent' : 'caution');
    }
    if (species === 'normal') {
      return mgKg >= NORM_EMERG ? 'emergency' : (mgKg >= NORM_URGENT ? 'urgent' : 'caution');
    }
    return mgKg >= MDR1_EMERG ? 'emergency' : (mgKg >= MDR1_URGENT ? 'urgent' : 'caution');
  }

  function totalMg() {
    if (product === 'paste') {
      var amt = parseFloat($('pasteInput').value);
      if (!(amt > 0)) { return NaN; }
      return pasteUnit === 'notch' ? amt * PASTE_MG_PER_NOTCH : amt * PASTE_MG_PER_G;
    }
    if (product === 'live') {
      var ml = parseFloat($('liveInput').value);
      return ml > 0 ? ml * LIVESTOCK_MG_PER_ML : NaN;
    }
    if (product === 'hw') {
      var n = parseFloat($('hwCount').value);
      return n > 0 ? n * hwMg : NaN;
    }
    var raw = parseFloat($('customInput').value);
    if (!(raw > 0)) { return NaN; }
    return customUnit === 'mcg' ? raw / 1000 : raw;
  }

  $('calcForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var w = parseFloat($('weightInput').value);
    var total = totalMg();
    var ok = showError('weightError', !(w > 0));
    ok = showError('amountError', !(total > 0)) && ok;
    if (!ok) { $('resultsWrap').classList.remove('visible'); return; }
    var kg = state.weightUnit === 'lbs' ? w * 0.453592 : w;
    var mgKg = total / kg;
    var key = species === 'cat' ? 'cat' : (species === 'normal' ? 'normal' : 'mdr1');
    var tier = tierFor(mgKg);
    var extra = '';
    if (product === 'paste') {
      extra += 'Horse dewormer paste is 1.87% ivermectin (18.7 mg per gram). One 250 lb horse notch is counted as about 22.7 mg, and a full 6.08 g tube is about 113.7 mg.';
    } else if (product === 'live') {
      extra += '1% livestock ivermectin holds 10 mg per mL. A small squirt can be a large dose for a dog or cat.';
    } else if (product === 'hw') {
      extra += 'Dog heartworm chewables hold far less ivermectin than horse paste. Pet Poison Helpline notes that 1 or 2 extra tablets are less likely to cause concern in non-sensitive breeds, but a larger number, a chew meant for a bigger dog, or any extra chew in an MDR1-sensitive dog still needs a call.';
    }
    if (mgKg <= HW_MG_KG * 1.5 && product === 'hw') {
      extra += ' This estimate is near the usual heartworm preventative dose of about 0.006 mg/kg (0.0027 mg/lb). Still call if the chew was unprescribed or you are unsure of the amount.';
    }
    if (species === 'normal') {
      extra += ' Use this DNA-tested option only if this dog has been DNA-tested MDR1 normal. Otherwise switch to MDR1 / Herding Breed or Not Sure.';
    }
    if (species === 'cat' && (product === 'paste' || product === 'live')) {
      extra += ' Any horse paste or livestock ivermectin a cat or kitten got into warrants an immediate call, even if the estimated dose looks low.';
    }
    if (species === 'cat') {
      extra += ' Kittens are more sensitive than adult cats.';
    }
    if (species === 'mdr1') {
      extra += ' This calculator defaults to the conservative MDR1 setting because herding breeds and untested dogs can react at much lower doses.';
    }
    render(tier, COPY[key][tier], extra.trim(), fmtDose(mgKg) + ' mg/kg', fmtTotal(total));
  });
})();
