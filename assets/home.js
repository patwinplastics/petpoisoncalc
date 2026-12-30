(function () {
  'use strict';
  // Seasonal banners: show only between data-start and data-end (MM-DD, inclusive, local date).
  var today = new Date();
  var md = ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
  Array.prototype.forEach.call(document.querySelectorAll('.seasonal-banner[data-start][data-end]'), function (b) {
    if (md >= b.getAttribute('data-start') && md <= b.getAttribute('data-end')) { b.hidden = false; }
  });
  // Seasonal quick-pick chips: same idea, but a range may wrap past New Year (e.g. 11-04 to 01-06).
  Array.prototype.forEach.call(document.querySelectorAll('.eat-chip[data-start][data-end]'), function (c) {
    var a = c.getAttribute('data-start'), z = c.getAttribute('data-end');
    if (a <= z ? (md >= a && md <= z) : (md >= a || md <= z)) { c.hidden = false; }
  });
})();
(function () {
  'use strict';
  var input = document.getElementById('calcFilter');
  var grid = document.getElementById('calcGrid');
  var status = document.getElementById('calcFilterStatus');
  var form = document.getElementById('calcSearchForm');
  if (!input || !grid) { return; }
  function track(name, params) {
    try { if (typeof window.gtag === 'function') { window.gtag('event', name, params); } } catch (e) { /* ignore */ }
  }
  // Extra search words so common product and brand names find the right card.
  var KEYWORDS = {
    'chocolate': 'cocoa brownie candy bar baking dark milk halloween trick treat christmas holiday fudge gelt cookie cookies oreo oreos chip sandwich chocolate hershey hersheys reese reeses m&m m&ms',
    'grapes-raisins': 'raisin currant sultana trail mix fruit fruitcake stollen mince pie christmas',
    'xylitol': 'gum sugar-free mint peanut butter birch sugar candy trident ice breakers icebreakers orbit mentos pur extra',
    'onions-garlic': 'onion garlic leek chive shallot powder allium',
    'ibuprofen': 'advil motrin nsaid pain pill medicine',
    'naproxen': 'aleve naprosyn anaprox midol naproxen sodium nsaid pain pill medicine',
    'aspirin': 'bayer bufferin ecotrin excedrin baby low-dose 81 acetylsalicylic salicylate nsaid pain pill medicine cat',
    'marijuana-thc': 'weed cannabis pot edible gummy thc cbd brownie',
    'lily-cats': 'lily lilies flower plant pollen vase cat daylily easter bouquet christmas holiday',
    'acetaminophen': 'tylenol paracetamol pain pill medicine cold flu cat nyquil dayquil excedrin',
    'macadamia-nuts': 'nut nuts cookie',
    'rat-poison': 'mouse rodent bait rodenticide d-con dcon bromethalin warfarin tomcat',
    'nicotine': 'cigarette butt cigar tobacco smoking vape vaping e-cigarette e-liquid juul pod gum lozenge patch pouch zyn velo on! rogue snuff chew nicorette',
    'bromethalin': 'rat mouse poison rodent bait block pellet rodenticide tomcat d-con',
    'grapes-raisins-cat': 'grape raisin currant sultana fruit kitten',
    'antifreeze': 'coolant radiator ethylene glycol engine car garage puddle leak drip snow globe brake fluid de-icer deicer winter prestone peak cabin toilet rv',
    'caffeine': 'coffee espresso coffee grounds coffee beans k-cup pod tea energy drink red bull monster redbull pre-workout preworkout caffeine pill no-doz vivarin diet pill guarana soda cola mocha latte matcha green tea black tea stimulant methylxanthine',
    'salt-ice-melt': 'salt rock salt ice melt icemelt ice-melt de-icer deicer sidewalk driveway snow winter paws calcium chloride magnesium chloride potassium chloride urea halite sea salt kosher table salt dough ornament playdough play-doh play dough christmas craft morton safe paw',
    'alcohol': 'alcohol beer wine liquor vodka rum whiskey tequila gin cocktail eggnog punch margarita ethanol booze drunk hand sanitizer purell mouthwash listerine vanilla extract',
    'bread-dough': 'bread dough raw dough yeast pizza dough roll rolls sourdough starter proofing rising bake baking',
    'vitamin-d': 'vitamin d vitamin d3 d2 cholecalciferol supplement multivitamin gummy gummies softgel drops calcium calcipotriene calcitriol psoriasis cream dovonex',
    'iron': 'iron pill iron supplement ferrous sulfate fumarate gluconate prenatal vitamin multivitamin anemia oxygen absorber',
    'adhd-medication': 'adhd add adderall vyvanse ritalin concerta focalin dexedrine amphetamine methylphenidate stimulant prescription pill medicine',
    'carprofen': 'carprofen rimadyl novox vetprofen carprieve rovera levafen quellin dog arthritis pain pill chewable chew nsaid prescription vet medicine joint',
    'sago-palm': 'sago palm cycad cycas coontie cardboard palm plant seed nut houseplant',
    'camphor': 'camphor vicks vaporub vapor rub vapo rub vapo-rub chest rub tiger balm campho-phenique camphophenique carmex menthol eucalyptus balm ointment liniment muscle rub arthritis rub cold cough congestion',
    'essential-oils': 'essential oil oils tea tree oil melaleuca ti tree wintergreen sweet birch methyl salicylate pennyroyal eucalyptus peppermint mint pine cinnamon cassia clove citrus limonene orange lemon ylang lavender diffuser reed diffuser aromatherapy oil burner potpourri natural flea remedy cat',
    'ivermectin': 'ivermectin heartgard zimecterin duramectin bimectin ivomec horse paste dewormer wormer horse poop mdr1 collie avermectin heartworm equell herding australian shepherd sheltie',
    'nutmeg': 'nutmeg spice eggnog pumpkin pie myristicin whole nutmeg ground nutmeg holiday baking',
    'cinnamon': 'cinnamon cassia cinnamon roll rolls powder stick sticks pumpkin spice oil'
  };
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.calc-picker-card'));
  cards.forEach(function (card) {
    var m = (card.getAttribute('href') || '').match(/calculators\/([a-z-]+)\.html/);
    card.setAttribute('data-search', (card.textContent + ' ' + (m ? KEYWORDS[m[1]] || '' : '')).toLowerCase());
  });
  // Guides and pages for things that have no calculator of their own (holiday plants, decorations,
  // costs). Matching runs in this browser only; the typed text is never sent anywhere by this code.
  var GUIDES = [
    ['./guides/holiday-hazards-pets.html', 'Holiday Pet Hazards: Thanksgiving to New Year', 'holiday holidays christmas xmas tree tree water poinsettia mistletoe holly amaryllis tinsel ribbon string ornament ornaments decorations potpourri candle candles battery batteries turkey ham bone bones fat fruitcake thanksgiving new year gelt nutmeg cinnamon eggnog pumpkin pie'],
    ['./guides/dog-ate-nutmeg.html', 'My Dog or Cat Ate Nutmeg', 'nutmeg eggnog pumpkin pie spice myristicin'],
    ['./guides/dog-ate-cinnamon.html', 'My Dog or Cat Ate Cinnamon', 'cinnamon cassia cinnamon roll rolls powder oil'],
    ['./guides/super-bowl-party-pet-hazards.html', 'Super Bowl Party Pet Hazards', 'super bowl superbowl big game game day gameday football playoff playoffs party wings chicken wing wings bones bone ribs guacamole guac avocado pit dip dips salsa nachos chips pretzels snack snacks beer seltzer jello shots'],
    ['./guides/valentines-day-pet-hazards.html', "Valentine's Day Pet Hazards", 'valentine valentines valentine\'s day roses rose flowers flower bouquet tulip tulips baby breath candy box chocolates heart wine champagne gift gifts'],
    ['./guides/easter-spring-pet-hazards.html', 'Easter and Spring Pet Hazards', 'easter spring lily lilies easter lily chocolate bunny bunnies egg eggs basket grass plastic xylitol birch sugar hot cross bun buns raisin currant tulip daffodil hyacinth bulb bulbs sago fertilizer mulch cocoa bait rodent'],
    ['./guides/july-4th-summer-pet-hazards.html', 'July 4th and Summer Pet Hazards', 'july 4th july4 fourth independence day summer fireworks firework sparkler sparklers glow stick glowstick glow sticks sunscreen zinc oxide bug spray deet insect repellent citronella algae blue green pond lake fertilizer pool chemical chlorine corn cob skewer bbq barbecue cookout'],
    ['./guides/halloween-candy-pets.html', 'My Dog Ate Halloween Candy', 'halloween candy wrapper wrappers glow stick glowstick glow sticks trick treat battery batteries'],
    ['./guides/can-dogs-eat-cranberries.html', 'Can Dogs and Cats Eat Cranberries?', 'cranberry cranberries cranberry sauce dried cranberries craisins'],
    ['./guides/pet-poison-control-cost.html', 'Pet Poison Control: Numbers, Cost, and When to Call', 'poison control phone number hotline helpline aspca cost fee price free call 888 855'],
    ['./guides/pet-emergency-costs-insurance-telehealth.html', 'Pet Insurance, Emergency Vet Costs, and Vet Telehealth', 'insurance emergency vet cost costs bill price telehealth online vet'],
    ['./pages/poison-proofing-checklist.html', 'Pet Poison-Proofing Checklist', 'prevent prevention pet proof proofing checklist fertilizer slug snail bait cabinet trash'],
    ['./pages/brand-lookup.html', 'Brand and Product Lookup', 'brand brands lookup product products wrapper box advil zyn tomcat tylenol']
  ];
  GUIDES.forEach(function (g) { g.push((g[1] + ' ' + g[2]).toLowerCase().split(/[^a-z0-9]+/)); });
  function guideHits(words) {
    if (!words.length) { return []; }
    return GUIDES.filter(function (g) {
      return words.every(function (w) { return g[3].some(function (t) { return t.indexOf(w) === 0; }); });
    }).slice(0, 3);
  }
  var css = document.createElement('style');
  css.textContent = '.eat-nomatch{margin-top:var(--space-3);padding:var(--space-4);border:2px solid var(--color-error,#b42318);border-radius:var(--radius-md);background:var(--color-surface)}' +
    '.eat-nomatch-title{font-weight:800;margin:0 0 var(--space-2)}.eat-nomatch p{margin:0 0 var(--space-3)}' +
    '.eat-nomatch-actions{display:flex;flex-wrap:wrap;gap:var(--space-2);margin:0 0 var(--space-3)}' +
    '.eat-nomatch-actions a{display:inline-flex;align-items:center;min-height:44px;padding:var(--space-2) var(--space-4);border-radius:var(--radius-md);border:2px solid var(--color-primary);font-weight:700;text-decoration:none}' +
    '.eat-nomatch-actions a.primary{background:var(--color-primary);color:var(--color-text-inverse)}' +
    '.eat-guides{margin:var(--space-2) 0 0}.eat-guides-label{font-weight:700;margin:0 0 var(--space-1)}.eat-guides ul{margin:0;padding-left:var(--space-5)}.eat-guides li{margin:var(--space-1) 0}.eat-guides a{font-weight:700}';
  document.head.appendChild(css);
  var ER_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('24 hour emergency vet');
  function guideList(hits, label) {
    var box = document.createElement('div'); box.className = 'eat-guides';
    var l = document.createElement('p'); l.className = 'eat-guides-label'; l.textContent = label; box.appendChild(l);
    var ul = document.createElement('ul');
    hits.forEach(function (g) {
      var li = document.createElement('li'); var a = document.createElement('a');
      a.href = g[0]; a.textContent = g[1] + ' \u2192'; a.setAttribute('data-guide-hit', '1');
      li.appendChild(a); ul.appendChild(li);
    });
    box.appendChild(ul); return box;
  }
  // Shown when no calculator matches, so the search never dead-ends in an emergency.
  function noMatchCard(q, hits) {
    var box = document.createElement('div'); box.className = 'eat-nomatch'; box.setAttribute('role', 'alert');
    var img = document.createElement('img'); img.className = 'no-results-mascot'; img.src = './assets/mascot.svg?v=2026102003'; img.width = 88; img.height = 64; img.alt = '';
    box.appendChild(img);
    var t = document.createElement('p'); t.className = 'eat-nomatch-title';
    t.textContent = 'We do not have a calculator for \u201c' + q.slice(0, 60) + '\u201d yet.';
    box.appendChild(t);
    var p = document.createElement('p');
    p.textContent = 'If you are not sure how dangerous it is, treat it as an emergency and call now. Have the package or label ready, plus your pet\u2019s weight and the time it happened.';
    box.appendChild(p);
    var acts = document.createElement('div'); acts.className = 'eat-nomatch-actions';
    acts.innerHTML = '<a class="primary" href="tel:8884264435">Call ASPCA Poison Control (888) 426-4435</a>' +
      '<a href="tel:8557647661">Call Pet Poison Helpline (855) 764-7661</a>' +
      '<a href="' + ER_URL + '" target="_blank" rel="noopener noreferrer" data-er-vet="home-search">Find a 24/7 Emergency Vet Near Me</a>';
    box.appendChild(acts);
    var fee = document.createElement('p'); fee.className = 'field-hint'; fee.textContent = 'Both hotlines are open 24/7. A consultation fee may apply. The map link opens Google Maps; we never see your location.';
    box.appendChild(fee);
    if (hits.length) { box.appendChild(guideList(hits, 'These guides may help:')); }
    var brand = document.createElement('p'); brand.style.margin = 'var(--space-3) 0 0';
    brand.innerHTML = '<a href="./pages/brand-lookup.html">Searching a brand name? Try Brand Lookup &rarr;</a>';
    box.appendChild(brand);
    var m = document.createElement('p'); m.style.margin = 'var(--space-3) 0 0';
    m.innerHTML = '<a href="./pages/ate-several-things.html">Ate more than one thing? Check several at once &rarr;</a>';
    box.appendChild(m);
    return box;
  }
  // Ambiguous words: when the query is exactly one of these, open the most common culprit first.
  var PREFER = { 'gum': 'xylitol', 'sugar free gum': 'xylitol', 'sugar-free gum': 'xylitol', 'mint': 'xylitol', 'mints': 'xylitol', 'candy': 'chocolate', 'brownie': 'chocolate', 'brownies': 'chocolate', 'cookie': 'chocolate', 'cookies': 'chocolate', 'oreo': 'chocolate', 'oreos': 'chocolate', 'chocolate chip': 'chocolate', 'sandwich cookie': 'chocolate', 'rat poison': 'rat-poison', 'mouse poison': 'rat-poison', 'pill': 'ibuprofen', 'pills': 'ibuprofen' };
  var top = null;
  function titleOf(card) { var h = card.querySelector('h3'); return h ? h.textContent.trim() : ''; }
  // Filter the cards and pick the best match: a hit in the card title beats a keyword-only hit.
  function update() {
    var q = input.value.trim().toLowerCase();
    var words = q ? q.split(/\s+/) : [];
    var shown = 0, best = null, bestScore = -1;
    cards.forEach(function (card) {
      var match = !q || words.every(function (w) { return card.getAttribute('data-search').indexOf(w) !== -1; });
      card.hidden = !match;
      card.classList.remove('is-top-match');
      if (match) {
        shown++;
        if (q) {
          var t = titleOf(card).toLowerCase();
          var slug = ((card.getAttribute('href') || '').match(/calculators\/([a-z-]+)\.html/) || [])[1];
          var score = PREFER[q] === slug ? 4 : t.indexOf(q) === 0 ? 3 : (words.every(function (w) { return t.indexOf(w) !== -1; }) ? 2 : 1);
          if (score > bestScore) { best = card; bestScore = score; }
        }
      }
    });
    top = best;
    var hits = guideHits(words);
    topGuide = hits.length ? hits[0] : null;
    if (!q) {
      status.textContent = '';
    } else if (shown === 0) {
      status.textContent = '';
      status.appendChild(noMatchCard(input.value.trim(), hits));
    } else {
      top.classList.add('is-top-match');
      status.textContent = 'Best match: ' + titleOf(top) + '. Press Check Risk to open it' + (shown > 1 ? ', or pick from the ' + shown + ' matches below.' : '.');
      if (hits.length) { status.appendChild(guideList(hits, 'Also see:')); }
    }
  }
  var topGuide = null;
  input.addEventListener('input', update);
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      update();
      var q = input.value.trim();
      if (!q) {
        status.textContent = 'Type what your pet ate, or tap an item below.';
        input.focus();
        return;
      }
      if (top) {
        track('home_search_go', { query: q.slice(0, 40).toLowerCase(), calculator: top.getAttribute('href') });
        window.location.href = top.getAttribute('href');
      } else if (topGuide) {
        track('home_search_guide_go', { guide: topGuide[0] });
        window.location.href = topGuide[0];
      } else {
        track('home_search_no_match', { query: q.slice(0, 40).toLowerCase() });
        var call = status.querySelector('.eat-nomatch-actions a');
        if (call) { call.focus(); }
      }
    });
  }
  status.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-guide-hit]') : null;
    if (a) { track('home_search_guide_click', { guide: a.getAttribute('href') }); }
  });
  Array.prototype.forEach.call(document.querySelectorAll('.eat-chip'), function (chip) {
    chip.addEventListener('click', function () { track('home_chip_click', { calculator: chip.getAttribute('href') }); });
  });
})();
