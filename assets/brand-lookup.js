(function () {
  'use strict';
  /* Brand and everyday product lookup. Matching runs in this browser only.
     Nothing typed here is sent anywhere. The optional analytics event records
     only the calculator slug after a tap, never the search text. */

  var CALCS = {
    ibuprofen: { name: 'Ibuprofen', href: '../calculators/ibuprofen.html', species: 'Dogs' },
    acetaminophen: { name: 'Acetaminophen', href: '../calculators/acetaminophen.html', species: 'Dogs & Cats' },
    naproxen: { name: 'Naproxen', href: '../calculators/naproxen.html', species: 'Dogs' },
    aspirin: { name: 'Aspirin', href: '../calculators/aspirin.html', species: 'Dogs & Cats' },
    nicotine: { name: 'Nicotine', href: '../calculators/nicotine.html', species: 'Dogs & Cats' },
    carprofen: { name: 'Carprofen', href: '../calculators/carprofen.html', species: 'Dogs & Cats' },
    'adhd-medication': { name: 'ADHD Medication', href: '../calculators/adhd-medication.html', species: 'Dogs & Cats' },
    bromethalin: { name: 'Bromethalin', href: '../calculators/bromethalin.html', species: 'Dogs & Cats' },
    'rat-poison': { name: 'Rat Poison', href: '../calculators/rat-poison.html', species: 'Dogs' },
    xylitol: { name: 'Xylitol', href: '../calculators/xylitol.html', species: 'Dogs' },
    camphor: { name: 'Camphor', href: '../calculators/camphor.html', species: 'Dogs & Cats' },
    antifreeze: { name: 'Antifreeze', href: '../calculators/antifreeze.html', species: 'Dogs & Cats' },
    chocolate: { name: 'Chocolate', href: '../calculators/chocolate.html', species: 'Dogs' },
    'salt-ice-melt': { name: 'Salt & Ice Melt', href: '../calculators/salt-ice-melt.html', species: 'Dogs & Cats' },
    'essential-oils': { name: 'Essential Oils', href: '../calculators/essential-oils.html', species: 'Dogs & Cats' },
    permethrin: { name: 'Permethrin', href: '../calculators/permethrin.html', species: 'Dogs & Cats' },
    caffeine: { name: 'Caffeine', href: '../calculators/caffeine.html', species: 'Dogs & Cats' },
    alcohol: { name: 'Alcohol', href: '../calculators/alcohol.html', species: 'Dogs & Cats' },
    iron: { name: 'Iron', href: '../calculators/iron.html', species: 'Dogs & Cats' },
    'vitamin-d': { name: 'Vitamin D', href: '../calculators/vitamin-d.html', species: 'Dogs & Cats' },
    'marijuana-thc': { name: 'Marijuana & THC', href: '../calculators/marijuana-thc.html', species: 'Dogs' },
    'onions-garlic': { name: 'Onions & Garlic', href: '../calculators/onions-garlic.html', species: 'Dogs' },
    'macadamia-nuts': { name: 'Macadamia Nuts', href: '../calculators/macadamia-nuts.html', species: 'Dogs' },
    'grapes-raisins': { name: 'Grapes & Raisins', href: '../calculators/grapes-raisins.html', species: 'Dogs' }
  };

  var LABEL = 'Check your package label; strengths vary.';

  /* Curated brand and household products mapped to existing calculators.
     Strengths are typical US label figures, never a dose for a pet. */
  var PRODUCTS = [
    { name: 'Advil', aliases: 'advil ibuprofen liqui gels', cat: 'human-meds', slug: 'ibuprofen', toxin: 'Ibuprofen', strength: 'Often 200 mg per tablet. ' + LABEL },
    { name: 'Motrin', aliases: 'motrin ib motrin ibuprofen', cat: 'human-meds', slug: 'ibuprofen', toxin: 'Ibuprofen', strength: 'Often 200 mg per tablet. ' + LABEL },
    { name: "Children's Motrin", aliases: 'childrens motrin infants ibuprofen liquid', cat: 'human-meds', slug: 'ibuprofen', toxin: 'Ibuprofen', strength: 'Liquid and chewable strengths vary. ' + LABEL },
    { name: "Infants' Advil", aliases: 'infants advil childrens advil ibuprofen liquid', cat: 'human-meds', slug: 'ibuprofen', toxin: 'Ibuprofen', strength: 'Infant and children liquid strengths vary. ' + LABEL },
    { name: 'Tylenol', aliases: 'tylenol acetaminophen paracetamol', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen', strength: 'Often 325 mg regular or 500 mg extra strength. ' + LABEL },
    { name: 'Tylenol Extra Strength', aliases: 'tylenol extra strength 500', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen', strength: 'Often 500 mg per caplet. ' + LABEL },
    { name: "Children's Tylenol", aliases: 'childrens tylenol acetaminophen liquid', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen', strength: 'Often 160 mg per 5 mL. ' + LABEL },
    { name: 'Excedrin', aliases: 'excedrin extra strength migraine', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen (often with aspirin and caffeine)', strength: 'Excedrin Extra Strength is often 250 mg acetaminophen plus aspirin and caffeine. ' + LABEL, note: 'Many Excedrin products also contain aspirin and caffeine. Call poison control and list every ingredient.', also: 'aspirin' },
    { name: 'NyQuil', aliases: 'nyquil cold flu nighttime', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen (in most NyQuil formulas)', strength: 'Cold and flu formulas vary. Some NyQuil products have no acetaminophen. ' + LABEL, note: 'NyQuil can also contain alcohol, dextromethorphan, or doxylamine. Check the Drug Facts panel.' },
    { name: 'DayQuil', aliases: 'dayquil cold flu daytime', cat: 'human-meds', slug: 'acetaminophen', toxin: 'Acetaminophen (in most DayQuil formulas)', strength: 'Cold and flu formulas vary. ' + LABEL, note: 'Check the Drug Facts panel. Some DayQuil products also contain other cold medicines.' },
    { name: 'Aleve', aliases: 'aleve naproxen naproxen sodium', cat: 'human-meds', slug: 'naproxen', toxin: 'Naproxen', strength: 'Often 220 mg naproxen sodium per tablet. ' + LABEL },
    { name: 'Midol', aliases: 'midol long lasting relief naproxen complete', cat: 'human-meds', slug: 'naproxen', toxin: 'Naproxen (Midol Long Lasting Relief)', strength: 'Midol Long Lasting Relief is often 220 mg naproxen sodium. Midol Complete uses acetaminophen instead. ' + LABEL, note: 'Check the box. If the label says acetaminophen, use the Acetaminophen calculator.', also: 'acetaminophen' },
    { name: 'Naprosyn', aliases: 'naprosyn anaprox naproxen prescription', cat: 'human-meds', slug: 'naproxen', toxin: 'Naproxen', strength: 'Prescription strengths often 250, 375, or 500 mg. ' + LABEL },
    { name: 'Bayer Aspirin', aliases: 'bayer aspirin acetylsalicylic', cat: 'human-meds', slug: 'aspirin', toxin: 'Aspirin', strength: 'Often 325 mg regular strength. ' + LABEL },
    { name: 'Bufferin', aliases: 'bufferin aspirin', cat: 'human-meds', slug: 'aspirin', toxin: 'Aspirin', strength: 'Often 325 mg per tablet. ' + LABEL },
    { name: 'Ecotrin', aliases: 'ecotrin aspirin enteric', cat: 'human-meds', slug: 'aspirin', toxin: 'Aspirin', strength: 'Often 325 mg, sometimes 81 mg. ' + LABEL },
    { name: 'Baby aspirin', aliases: 'baby aspirin low dose 81 mg aspirin', cat: 'human-meds', slug: 'aspirin', toxin: 'Aspirin', strength: 'Often 81 mg per tablet. ' + LABEL },
    { name: 'Adderall', aliases: 'adderall amphetamine xr', cat: 'human-meds', slug: 'adhd-medication', toxin: 'Amphetamine (ADHD medication)', strength: 'Tablet and capsule strengths vary. ' + LABEL },
    { name: 'Vyvanse', aliases: 'vyvanse lisdexamfetamine', cat: 'human-meds', slug: 'adhd-medication', toxin: 'Lisdexamfetamine (ADHD medication)', strength: 'Capsule strengths vary. ' + LABEL },
    { name: 'Ritalin', aliases: 'ritalin methylphenidate', cat: 'human-meds', slug: 'adhd-medication', toxin: 'Methylphenidate (ADHD medication)', strength: 'Tablet strengths vary. ' + LABEL },
    { name: 'Concerta', aliases: 'concerta methylphenidate er', cat: 'human-meds', slug: 'adhd-medication', toxin: 'Methylphenidate (ADHD medication)', strength: 'Extended-release strengths vary. ' + LABEL },
    { name: 'Focalin', aliases: 'focalin dexmethylphenidate', cat: 'human-meds', slug: 'adhd-medication', toxin: 'Dexmethylphenidate (ADHD medication)', strength: 'Tablet strengths vary. ' + LABEL },
    { name: 'NoDoz', aliases: 'nodoz no doz caffeine pill', cat: 'human-meds', slug: 'caffeine', toxin: 'Caffeine', strength: 'Often 200 mg per tablet. ' + LABEL },
    { name: 'Vivarin', aliases: 'vivarin caffeine pill', cat: 'human-meds', slug: 'caffeine', toxin: 'Caffeine', strength: 'Often 200 mg per tablet. ' + LABEL },
    { name: 'Iron pills', aliases: 'iron pills ferrous sulfate slow fe feosol', cat: 'human-meds', slug: 'iron', toxin: 'Iron', strength: 'Use elemental iron from the label. ' + LABEL },
    { name: 'Prenatal vitamins', aliases: 'prenatal vitamin vitamins iron', cat: 'human-meds', slug: 'iron', toxin: 'Iron (and sometimes vitamin D)', strength: 'Use elemental iron and vitamin D from the label. ' + LABEL, also: 'vitamin-d' },
    { name: 'Vitamin D supplements', aliases: 'vitamin d d3 nature made cholecalciferol', cat: 'human-meds', slug: 'vitamin-d', toxin: 'Vitamin D', strength: 'IU per pill, gummy, or drop varies widely. ' + LABEL },

    { name: 'Zyn', aliases: 'zyn nicotine pouch pouches', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Often 3 mg or 6 mg per pouch. ' + LABEL },
    { name: 'Velo', aliases: 'velo nicotine pouch pouches', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Pouch strengths vary by market. ' + LABEL },
    { name: 'On!', aliases: 'on! on nicotine pouch pouches', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Often 2 mg, 4 mg, or 8 mg per pouch. ' + LABEL },
    { name: 'Rogue', aliases: 'rogue nicotine pouch pouches', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Pouch strengths vary. ' + LABEL },
    { name: 'Juul', aliases: 'juul vape pod e cigarette', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Pod nicotine strength is on the pack. Liquid amount is in mL. ' + LABEL },
    { name: 'Vuse', aliases: 'vuse vape pod alto', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Pod or cartridge strength is on the pack. ' + LABEL },
    { name: 'Elf Bar', aliases: 'elf bar elfbar disposable vape', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Disposable vapes list nicotine strength and liquid volume on the pack. ' + LABEL },
    { name: 'Nicorette', aliases: 'nicorette nicotine gum lozenge', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Gum and lozenges are often 2 mg or 4 mg. ' + LABEL, note: 'Many nicotine gums are sweetened with xylitol. If xylitol is on the ingredient list, also open the Xylitol calculator.', also: 'xylitol' },
    { name: 'Nicoderm CQ', aliases: 'nicoderm cq nicotine patch', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'Patches are often 7, 14, or 21 mg. A used patch can still hold a lot of nicotine. ' + LABEL },
    { name: 'Cigarettes', aliases: 'cigarette cigarettes marlboro camel newport butt butts', cat: 'nicotine', slug: 'nicotine', toxin: 'Nicotine', strength: 'A whole cigarette and a smoked butt hold different amounts. ' + LABEL },

    { name: 'Trident', aliases: 'trident gum sugar free sugar-free', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol (in some flavors)', strength: 'Xylitol amount per piece varies, and some Trident flavors have none. ' + LABEL, note: 'Check the ingredient list for xylitol, birch sugar, or wood sugar.' },
    { name: 'Ice Breakers', aliases: 'ice breakers icebreakers gum mints', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol (in some Ice Breakers products)', strength: 'Gum, mints, and cubes differ. Some Ice Breakers products use xylitol. ' + LABEL, note: 'Check the ingredient list for xylitol.' },
    { name: 'Orbit', aliases: 'orbit gum sugar free sugar-free', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol (in some flavors)', strength: 'Xylitol amount per piece varies. ' + LABEL, note: 'Check the ingredient list for xylitol.' },
    { name: 'Mentos Pure Fresh', aliases: 'mentos pure fresh gum', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol (in some Mentos gum)', strength: 'Gum and mint formulas differ. ' + LABEL, note: 'Check the ingredient list for xylitol. Regular Mentos candy is a different product.' },
    { name: 'PUR gum', aliases: 'pur gum purgum', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol', strength: 'PUR gum is sweetened with xylitol. Amount per piece varies. ' + LABEL, note: 'Check the package for xylitol content if it is listed.' },
    { name: 'Extra gum', aliases: 'extra gum sugar free sugar-free wrigley', cat: 'gum-candy', slug: 'xylitol', toxin: 'Xylitol (in some Extra flavors)', strength: 'Xylitol amount per piece varies. ' + LABEL, note: 'Check the ingredient list for xylitol.' },
    { name: "Hershey's", aliases: 'hershey hersheys chocolate bar kisses', cat: 'gum-candy', slug: 'chocolate', toxin: 'Chocolate (theobromine and caffeine)', strength: 'Milk chocolate bars and kisses. Dark or baking bars are stronger. ' + LABEL },
    { name: "Reese's", aliases: 'reese reeses peanut butter cup cups', cat: 'gum-candy', slug: 'chocolate', toxin: 'Chocolate (theobromine and caffeine)', strength: 'Peanut butter cups are milk chocolate. Count the chocolate coating, not the filling, unless the label lists cocoa. ' + LABEL },
    { name: "M&M's", aliases: 'm&m m&ms m and m mms chocolate candy', cat: 'gum-candy', slug: 'chocolate', toxin: 'Chocolate (theobromine and caffeine)', strength: 'Milk chocolate candies. Peanut and other varieties still contain chocolate. ' + LABEL },
    { name: 'Oreo', aliases: 'oreo oreos cookie cookies', cat: 'gum-candy', slug: 'chocolate', toxin: 'Chocolate (theobromine and caffeine)', strength: 'Chocolate sandwich cookies. Double Stuf and dark varieties differ. ' + LABEL },
    { name: 'Ghirardelli', aliases: 'ghirardelli chocolate squares baking', cat: 'gum-candy', slug: 'chocolate', toxin: 'Chocolate (theobromine and caffeine)', strength: 'Dark and baking squares are stronger than milk chocolate. ' + LABEL },

    { name: 'Tomcat', aliases: 'tomcat tom cat rat mouse bait rodent', cat: 'rodent-yard', slug: 'bromethalin', toxin: 'Bromethalin or another rat poison', strength: 'Tomcat products use different active ingredients. ' + LABEL, note: 'Check the active ingredient on the label. If it is not bromethalin, use the Rat Poison calculator.', also: 'rat-poison' },
    { name: 'd-CON', aliases: 'd-con dcon d con rat mouse bait rodent', cat: 'rodent-yard', slug: 'rat-poison', toxin: 'Rat poison (ingredient varies)', strength: 'd-CON products have used different active ingredients over time. ' + LABEL, note: 'Check the active ingredient on the label. If it says bromethalin, use the Bromethalin calculator.', also: 'bromethalin' },
    { name: 'Just One Bite', aliases: 'just one bite bromethalin bait bar', cat: 'rodent-yard', slug: 'bromethalin', toxin: 'Bromethalin (common in this brand)', strength: 'Often 0.01% bromethalin, but confirm on the label. ' + LABEL, note: 'Check the active ingredient on the label.' },
    { name: 'Morton salt or ice melt', aliases: 'morton salt ice melt rock salt sidewalk', cat: 'rodent-yard', slug: 'salt-ice-melt', toxin: 'Salt or ice melt', strength: 'Table salt, rock salt, and ice melt bags differ. ' + LABEL, note: 'Read the bag. Some ice melts are sodium chloride; others are calcium, magnesium, or potassium salts.' },
    { name: 'Safe Paw', aliases: 'safe paw ice melt pet friendly', cat: 'rodent-yard', slug: 'salt-ice-melt', toxin: 'Ice melt', strength: 'Often sold as a pet-friendlier ice melt, but any ice melt can still cause salt poisoning. ' + LABEL, note: 'Check the bag for the salt type. Treat unknown ice melt as an emergency.' },
    { name: 'Prestone', aliases: 'prestone antifreeze coolant ethylene glycol', cat: 'rodent-yard', slug: 'antifreeze', toxin: 'Ethylene glycol (antifreeze)', strength: 'Concentrate and 50/50 premix differ. Some newer coolants use other glycols. ' + LABEL, note: 'Check whether the label says ethylene glycol or propylene glycol, then call poison control either way.' },
    { name: 'Peak', aliases: 'peak antifreeze coolant ethylene glycol', cat: 'rodent-yard', slug: 'antifreeze', toxin: 'Ethylene glycol (antifreeze)', strength: 'Concentrate and 50/50 premix differ. ' + LABEL, note: 'Check the coolant type on the jug.' },
    { name: 'Zerex', aliases: 'zerex antifreeze coolant', cat: 'rodent-yard', slug: 'antifreeze', toxin: 'Ethylene glycol (antifreeze)', strength: 'Concentrate and 50/50 premix differ. ' + LABEL },

    { name: 'Rimadyl', aliases: 'rimadyl carprofen chewable', cat: 'vet-meds', slug: 'carprofen', toxin: 'Carprofen', strength: 'Often 25, 75, or 100 mg chewables or caplets. ' + LABEL },
    { name: 'Novox', aliases: 'novox carprofen', cat: 'vet-meds', slug: 'carprofen', toxin: 'Carprofen', strength: 'Often 25, 75, or 100 mg. ' + LABEL },
    { name: 'Vetprofen', aliases: 'vetprofen carprofen', cat: 'vet-meds', slug: 'carprofen', toxin: 'Carprofen', strength: 'Often 25, 75, or 100 mg. ' + LABEL },
    { name: 'Carprieve', aliases: 'carprieve carprofen', cat: 'vet-meds', slug: 'carprofen', toxin: 'Carprofen', strength: 'Often 25, 75, or 100 mg. ' + LABEL },
    { name: 'Quellin', aliases: 'quellin carprofen soft chew', cat: 'vet-meds', slug: 'carprofen', toxin: 'Carprofen', strength: 'Soft-chew strengths vary. ' + LABEL },

    { name: 'Vicks VapoRub', aliases: 'vicks vaporub vapor rub vapo rub', cat: 'household', slug: 'camphor', toxin: 'Camphor (also eucalyptus oil and menthol)', strength: 'Vicks VapoRub is often 4.8% camphor. One teaspoon holds roughly 240 mg of camphor. ' + LABEL },
    { name: 'Tiger Balm', aliases: 'tiger balm red white camphor', cat: 'household', slug: 'camphor', toxin: 'Camphor', strength: 'Tiger Balm Red Extra Strength is often 11% camphor. ' + LABEL },
    { name: 'Campho-Phenique', aliases: 'campho phenique camphophenique', cat: 'household', slug: 'camphor', toxin: 'Camphor (also phenol)', strength: 'Campho-Phenique gel is often 10.8% camphor. ' + LABEL },
    { name: 'Tea tree oil (Melaleuca)', aliases: 'tea tree oil melaleuca ti tree', cat: 'household', slug: 'essential-oils', toxin: 'Tea tree (melaleuca) oil', strength: 'Dropper bottles are often sold as 100% oil. ' + LABEL },
    { name: 'Dog flea and tick spot-on with permethrin', aliases: 'permethrin pyrethrin pyrethroid flea drops spot on spot-on dog flea treatment', cat: 'vet-meds', slug: 'permethrin', toxin: 'Permethrin (pyrethroid)', strength: 'ASPCA APCC: dog spot-ons generally contain 45% or 65% permethrin. Dog dips often contain 3% or more. ' + LABEL, note: 'Never put a dog permethrin product on a cat. Check the species and the active ingredient on the label.' },
    { name: 'Peppermint oil', aliases: 'peppermint oil mint essential', cat: 'household', slug: 'essential-oils', toxin: 'Peppermint essential oil', strength: 'Pure oil and diluted blends differ. ' + LABEL },
    { name: 'Eucalyptus oil', aliases: 'eucalyptus oil essential', cat: 'household', slug: 'essential-oils', toxin: 'Eucalyptus essential oil', strength: 'Pure oil and diluted blends differ. ' + LABEL },
    { name: 'Wintergreen oil', aliases: 'wintergreen oil methyl salicylate', cat: 'household', slug: 'essential-oils', toxin: 'Wintergreen oil (methyl salicylate)', strength: 'Often sold as a concentrated oil. ' + LABEL },
    { name: 'Purell', aliases: 'purell hand sanitizer sanitizer', cat: 'household', slug: 'alcohol', toxin: 'Alcohol (ethanol or isopropanol)', strength: 'Most hand sanitizers are about 60 to 70 percent alcohol. ' + LABEL },
    { name: 'Listerine', aliases: 'listerine mouthwash', cat: 'household', slug: 'alcohol', toxin: 'Alcohol (in many Listerine formulas)', strength: 'Alcohol content varies. Some Listerine products are alcohol-free. ' + LABEL, note: 'Check the bottle. Alcohol-free formulas can still contain other ingredients that need a poison control call.' },
    { name: 'Coffee grounds or beans', aliases: 'coffee grounds beans k-cup kcup espresso', cat: 'household', slug: 'caffeine', toxin: 'Caffeine', strength: 'Dry grounds and beans hold far more caffeine than brewed coffee. ' + LABEL },
    { name: 'Red Bull', aliases: 'red bull redbull energy drink', cat: 'household', slug: 'caffeine', toxin: 'Caffeine', strength: 'Caffeine per can varies by size and formula. Some energy drinks also contain other stimulants. ' + LABEL },
    { name: 'Monster Energy', aliases: 'monster energy drink', cat: 'household', slug: 'caffeine', toxin: 'Caffeine', strength: 'Caffeine per can varies by size and formula. ' + LABEL },
    { name: 'Onion powder', aliases: 'onion powder onions', cat: 'household', slug: 'onions-garlic', toxin: 'Onion (n-propyl disulfide and related compounds)', strength: 'Powder is more concentrated than fresh onion. ' + LABEL },
    { name: 'Garlic powder', aliases: 'garlic powder garlic', cat: 'household', slug: 'onions-garlic', toxin: 'Garlic (n-propyl disulfide and related compounds)', strength: 'Powder is more concentrated than fresh garlic. ' + LABEL },
    { name: 'Sun-Maid raisins', aliases: 'sun maid sunmaid raisins raisin', cat: 'household', slug: 'grapes-raisins', toxin: 'Raisins', strength: 'Any amount of raisins is treated as a reason to call. Package size varies. ' + LABEL },
    { name: 'Mauna Loa macadamias', aliases: 'mauna loa macadamia macadamias nuts', cat: 'household', slug: 'macadamia-nuts', toxin: 'Macadamia nuts', strength: 'Count the nuts or weigh what is missing. Chocolate-covered nuts add chocolate. ' + LABEL, also: 'chocolate' },
    { name: 'THC gummies or edibles', aliases: 'thc gummy gummies edible marijuana cannabis weed', cat: 'household', slug: 'marijuana-thc', toxin: 'THC', strength: 'mg of THC per piece is on the package when it is labeled. Homemade edibles often are not. ' + LABEL, note: 'Some edibles also contain chocolate or xylitol. Tell poison control every ingredient.' }
  ];

  PRODUCTS.forEach(function (p) {
    var calc = CALCS[p.slug];
    p.calcName = calc.name;
    p.href = calc.href;
    p.species = calc.species;
    p.search = (p.name + ' ' + p.aliases + ' ' + p.toxin + ' ' + p.calcName + ' ' + (p.note || '')).toLowerCase();
  });

  var input = document.getElementById('brandSearch');
  var chips = document.getElementById('brandChips');
  var list = document.getElementById('brandResults');
  var status = document.getElementById('brandStatus');
  var empty = document.getElementById('brandEmpty');
  if (!input || !chips || !list || !status) { return; }

  var category = 'all';

  function track(slug) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'brand_lookup_click', { calculator: slug });
      }
    } catch (e) { /* ignore */ }
  }

  function wordsOf(q) {
    return q.toLowerCase().replace(/['’]/g, '').split(/\s+/).filter(Boolean);
  }

  function matches(p, words) {
    if (category !== 'all' && p.cat !== category) { return false; }
    if (!words.length) { return true; }
    return words.every(function (w) { return p.search.indexOf(w) !== -1; });
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text) { n.textContent = text; }
    return n;
  }

  function card(p) {
    var article = el('article', 'brand-card');
    var top = el('div', 'brand-card-top');
    var title = el('h2', 'brand-card-name', p.name);
    var badge = el('span', 'picker-species', p.species);
    top.appendChild(title);
    top.appendChild(badge);
    article.appendChild(top);

    var toxin = el('p', 'brand-card-toxin');
    toxin.appendChild(el('span', 'brand-card-kicker', 'Active toxin: '));
    toxin.appendChild(document.createTextNode(p.toxin));
    article.appendChild(toxin);

    var strength = el('p', 'brand-card-strength');
    strength.appendChild(el('span', 'brand-card-kicker', 'Typical strength / label note: '));
    strength.appendChild(document.createTextNode(p.strength));
    article.appendChild(strength);

    if (p.note) {
      article.appendChild(el('p', 'brand-card-note', p.note));
    }

    var actions = el('div', 'brand-card-actions');
    var open = el('a', 'btn-primary brand-open', 'Open ' + p.calcName + ' Calculator');
    open.href = p.href;
    open.setAttribute('data-calc-slug', p.slug);
    actions.appendChild(open);

    if (p.also && CALCS[p.also]) {
      var extra = CALCS[p.also];
      var also = el('a', 'brand-also', 'Also open ' + extra.name + ' Calculator');
      also.href = extra.href;
      also.setAttribute('data-calc-slug', p.also);
      actions.appendChild(also);
    }
    article.appendChild(actions);
    return article;
  }

  function render() {
    var q = input.value.trim();
    var words = wordsOf(q);
    var hits = PRODUCTS.filter(function (p) { return matches(p, words); });
    list.innerHTML = '';
    hits.forEach(function (p) { list.appendChild(card(p)); });

    var n = hits.length;
    var catLabel = chips.querySelector('[aria-pressed="true"]');
    var catText = catLabel ? catLabel.textContent : 'All';
    if (!q && category === 'all') {
      status.textContent = n + ' products listed. Type a brand name from the box or wrapper.';
    } else if (n === 0) {
      status.textContent = 'No matching products' + (q ? ' for that search' : '') + (category !== 'all' ? ' in ' + catText : '') + '. Use the emergency numbers below.';
    } else {
      status.textContent = n + (n === 1 ? ' matching product' : ' matching products') + (category !== 'all' ? ' in ' + catText : '') + '.';
    }
    if (empty) { empty.hidden = n !== 0; }
  }

  input.addEventListener('input', render);
  var form = document.getElementById('brandSearchForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      render();
    });
  }
  chips.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('button[data-cat]') : null;
    if (!btn) { return; }
    category = btn.getAttribute('data-cat');
    Array.prototype.forEach.call(chips.querySelectorAll('button[data-cat]'), function (b) {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    render();
  });
  chips.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') { return; }
    var buttons = Array.prototype.slice.call(chips.querySelectorAll('button[data-cat]'));
    var i = buttons.indexOf(document.activeElement);
    if (i < 0) { return; }
    e.preventDefault();
    if (e.key === 'Home') { i = 0; }
    else if (e.key === 'End') { i = buttons.length - 1; }
    else if (e.key === 'ArrowRight') { i = (i + 1) % buttons.length; }
    else { i = (i - 1 + buttons.length) % buttons.length; }
    buttons[i].focus();
  });
  list.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-calc-slug]') : null;
    if (a) { track(a.getAttribute('data-calc-slug')); }
  });

  var params = new URLSearchParams(window.location.search);
  var preset = params.get('q');
  if (preset) { input.value = preset.slice(0, 60); }
  render();
})();
