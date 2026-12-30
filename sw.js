/* PetPoisonCalc offline support.
   Saves copies of this site's own pages and scripts in the browser's cache so the calculators
   keep working without a signal. It only handles requests to petpoisoncalc.com itself: ads,
   analytics, maps, and every other outside request are left alone. Nothing a visitor types
   into a calculator is stored or sent anywhere by this file.
   Strategy: network first (so medical content is always the latest when online), falling back
   to the saved copy when the network fails or takes longer than a few seconds. */
'use strict';
var VERSION = 'ppc-2026123003';
var PRECACHE = [
  '/',
  '/guides/index.html',
  '/pages/poison-proofing-checklist.html',
  '/assets/img/photo-checklist-kitchen-600.webp',
  '/assets/img/photo-checklist-kitchen-1200.webp',
  '/pages/medical-disclaimer.html',
  '/pages/privacy.html',
  '/pages/ate-several-things.html',
  '/pages/brand-lookup.html',
  '/assets/brand-lookup.js',
  '/404.html',
  '/base.css',
  '/style.css',
  '/assets/site-shell.css',
  '/assets/mascot.svg',
  '/assets/favicon.svg',
  '/manifest.webmanifest',
  '/assets/icon-192.png',
  '/assets/email-signup.js',
  '/assets/er-vet.js',
  '/assets/fold.js',
  '/assets/home.js',
  '/assets/ingest-timer.js',
  '/assets/multi-check.js',
  '/assets/offline.js',
  '/assets/pet-profiles.js',
  '/assets/weight-helper.js',
  '/assets/share-result.js',
  '/assets/call-log.js',
  '/assets/symptom-log.js',
  '/assets/shell.js',
  '/assets/fonts/Fraunces-var.woff2',
  '/assets/fonts/IBMPlexMono-600.woff2',
  '/assets/fonts/IBMPlexMono-700.woff2',
  '/assets/fonts/Inter-var.woff2',
  '/calculators/acetaminophen.html',
  '/calculators/antifreeze.html',
  '/calculators/aspirin.html',
  '/calculators/bromethalin.html',
  '/calculators/chocolate.html',
  '/calculators/grapes-raisins-cat.html',
  '/calculators/grapes-raisins.html',
  '/calculators/ibuprofen.html',
  '/calculators/lily-cats.html',
  '/calculators/macadamia-nuts.html',
  '/calculators/alcohol.html',
  '/calculators/bread-dough.html',
  '/calculators/vitamin-d.html',
  '/calculators/iron.html',
  '/calculators/adhd-medication.html',
  '/calculators/sago-palm.html',
  '/calculators/marijuana-thc.html',
  '/calculators/naproxen.html',
  '/calculators/nicotine.html',
  '/calculators/onions-garlic.html',
  '/calculators/rat-poison.html',
  '/calculators/salt-ice-melt.html',
  '/calculators/caffeine.html',
  '/calculators/carprofen.html',
  '/calculators/camphor.html',
  '/calculators/essential-oils.html',
  '/calculators/ivermectin.html',
  '/calculators/nutmeg.html',
  '/calculators/cinnamon.html',
  '/calculators/permethrin.html',
  '/calculators/xylitol.html',
  '/calculators/acetaminophen.js',
  '/calculators/antifreeze.js',
  '/calculators/aspirin.js',
  '/calculators/bromethalin.js',
  '/calculators/chocolate.js',
  '/calculators/grapes-raisins-cat.js',
  '/calculators/grapes-raisins.js',
  '/calculators/ibuprofen.js',
  '/calculators/lily-cats.js',
  '/calculators/macadamia-nuts.js',
  '/calculators/alcohol.js',
  '/calculators/bread-dough.js',
  '/calculators/vitamin-d.js',
  '/calculators/iron.js',
  '/calculators/adhd-medication.js',
  '/calculators/sago-palm.js',
  '/calculators/marijuana-thc.js',
  '/calculators/naproxen.js',
  '/calculators/nicotine.js',
  '/calculators/onions-garlic.js',
  '/calculators/rat-poison.js',
  '/calculators/salt-ice-melt.js',
  '/calculators/caffeine.js',
  '/calculators/carprofen.js',
  '/calculators/camphor.js',
  '/calculators/essential-oils.js',
  '/calculators/ivermectin.js',
  '/calculators/nutmeg.js',
  '/calculators/cinnamon.js',
  '/calculators/permethrin.js',
  '/calculators/xylitol.js',
  '/assets/img/thumb-acet-240.webp',
  '/assets/img/thumb-antifreeze-240.webp',
  '/assets/img/thumb-aspirin-240.webp',
  '/assets/img/thumb-brom-240.webp',
  '/assets/img/thumb-catgrape-240.webp',
  '/assets/img/thumb-chocolate-240.webp',
  '/assets/img/thumb-grapes-240.webp',
  '/assets/img/thumb-ibuprofen-240.webp',
  '/assets/img/thumb-lily-easter-240.webp',
  '/assets/img/thumb-macadamia-240.webp',
  '/assets/img/thumb-alcohol-240.webp',
  '/assets/img/thumb-bread-dough-240.webp',
  '/assets/img/thumb-vitamin-d-240.webp',
  '/assets/img/thumb-iron-240.webp',
  '/assets/img/thumb-adhd-240.webp',
  '/assets/img/thumb-sago-240.webp',
  '/assets/img/thumb-naproxen-240.webp',
  '/assets/img/thumb-nicotine-240.webp',
  '/assets/img/thumb-onion-240.webp',
  '/assets/img/thumb-rat-240.webp',
  '/assets/img/thumb-salt-240.webp',
  '/assets/img/thumb-thc-240.webp',
  '/assets/img/thumb-xylitol-240.webp',
  '/assets/img/card-chocolate-160.webp',
  '/assets/img/card-xylitol-160.webp',
  '/assets/img/card-grapes-160.webp',
  '/assets/img/card-raisins-160.webp',
  '/assets/img/card-lily-160.webp',
  '/assets/img/card-nicotine-160.webp',
  '/assets/img/card-ibuprofen-160.webp',
  '/assets/img/card-naproxen-160.webp',
  '/assets/img/card-aspirin-160.webp',
  '/assets/img/card-acetaminophen-160.webp',
  '/assets/img/card-antifreeze-160.webp',
  '/assets/img/card-salt-160.webp',
  '/assets/img/card-caffeine-160.webp',
  '/assets/img/card-carprofen-160.webp',
  '/assets/img/card-camphor-160.webp',
  '/assets/img/card-essential-oils-160.webp',
  '/assets/img/card-ivermectin-160.webp',
  '/assets/img/card-nutmeg-160.webp',
  '/assets/img/card-cinnamon-160.webp',
  '/assets/img/card-permethrin-160.webp',
  '/assets/img/infographic-permethrin-600.webp',
  '/assets/img/infographic-permethrin-1200.webp',
  '/assets/img/guide-permethrin-600.webp',
  '/assets/img/guide-permethrin-1200.webp',
  '/assets/img/photo-permethrin-cat-tubes-600.webp',
  '/assets/img/photo-permethrin-cat-tubes-1200.webp',
  '/assets/img/photo-permethrin-dog-cat-600.webp',
  '/assets/img/photo-permethrin-dog-cat-1200.webp',
  '/assets/img/photo-permethrin-cat-groom-600.webp',
  '/assets/img/photo-permethrin-cat-groom-1200.webp',
  '/assets/img/photo-permethrin-dog-tubes-600.webp',
  '/assets/img/photo-permethrin-dog-tubes-1200.webp',
  '/assets/img/infographic-permethrin-symptoms-600.webp',
  '/assets/img/infographic-permethrin-symptoms-1200.webp',
  '/guides/cat-permethrin-poisoning.html',
  '/assets/img/infographic-nutmeg-600.webp',
  '/assets/img/infographic-nutmeg-1200.webp',
  '/assets/img/infographic-cinnamon-600.webp',
  '/assets/img/infographic-cinnamon-1200.webp',
  '/assets/img/guide-nutmeg-600.webp',
  '/assets/img/guide-nutmeg-1200.webp',
  '/assets/img/guide-cinnamon-600.webp',
  '/assets/img/guide-cinnamon-1200.webp',
  '/assets/img/photo-nutmeg-dog-pie-600.webp',
  '/assets/img/photo-nutmeg-dog-pie-1200.webp',
  '/assets/img/photo-nutmeg-cat-eggnog-600.webp',
  '/assets/img/photo-nutmeg-cat-eggnog-1200.webp',
  '/assets/img/photo-nutmeg-dog-seeds-600.webp',
  '/assets/img/photo-nutmeg-dog-seeds-1200.webp',
  '/assets/img/photo-nutmeg-cat-pie-600.webp',
  '/assets/img/photo-nutmeg-cat-pie-1200.webp',
  '/assets/img/photo-cinnamon-dog-rolls-600.webp',
  '/assets/img/photo-cinnamon-dog-rolls-1200.webp',
  '/assets/img/photo-cinnamon-cat-spice-600.webp',
  '/assets/img/photo-cinnamon-cat-spice-1200.webp',
  '/assets/img/photo-cinnamon-dog-sticks-600.webp',
  '/assets/img/photo-cinnamon-dog-sticks-1200.webp',
  '/assets/img/photo-cinnamon-cat-oil-600.webp',
  '/assets/img/photo-cinnamon-cat-oil-1200.webp',
  '/assets/img/infographic-nutmeg-symptoms-600.webp',
  '/assets/img/infographic-nutmeg-symptoms-1200.webp',
  '/assets/img/infographic-cinnamon-symptoms-600.webp',
  '/assets/img/infographic-cinnamon-symptoms-1200.webp',
  '/assets/img/card-onion-160.webp',
  '/assets/img/card-macadamia-160.webp',
  '/assets/img/card-thc-160.webp',
  '/assets/img/card-rat-160.webp',
  '/assets/img/card-brom-160.webp',
  '/assets/img/card-alcohol-160.webp',
  '/assets/img/card-bread-dough-160.webp',
  '/assets/img/card-vitamin-d-160.webp',
  '/assets/img/card-iron-160.webp',
  '/assets/img/card-adhd-160.webp',
  '/assets/img/card-sago-160.webp',
  '/blog/',
  '/blog/index.html',
  '/blog/antifreeze-poisoning-dogs-cats/',
  '/blog/antifreeze-poisoning-dogs-cats/index.html',
  '/assets/img/blog-antifreeze-hours-600.webp',
  '/assets/img/blog-antifreeze-hours-1200.webp',
  '/assets/img/blog-antifreeze-hours-og.jpg',
  '/assets/img/blog-antifreeze-timeline-600.webp',
  '/assets/img/blog-antifreeze-timeline-1200.webp'
];
// /embed/ is intentionally not precached. Embed documents stay network-only below
// so a saved copy cannot hide a calculator threshold fix.
var TIMEOUT_MS = 3500;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return fetch(url, { cache: 'no-cache' }).then(function (res) {
          if (res.ok) { return cache.put(url, res); }
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('ppc-') === 0 && k !== VERSION; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function cacheKey(url) {
  var u = new URL(url);
  var path = u.pathname === '/index.html' ? '/' : u.pathname;
  return u.origin + path;
}

function fromCache(request) {
  return caches.open(VERSION).then(function (cache) {
    return cache.match(cacheKey(request.url)).then(function (hit) {
      if (hit || request.mode !== 'navigate') { return hit; }
      return cache.match(self.location.origin + '/');
    });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') { return; }
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) { return; }

  // Widget iframes: always use the network, and never write them into the cache.
  // A visit to the main site still controls this origin, but it must not serve a
  // stale embed or embed.js over a newer threshold.
  if (url.pathname === '/embed' || url.pathname.indexOf('/embed/') === 0) {
    event.respondWith(fetch(req).catch(function () {
      return new Response('You are offline. This calculator embed is not saved for offline use. Call ASPCA Animal Poison Control at (888) 426-4435 or Pet Poison Helpline at (855) 764-7661.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }));
    return;
  }

  event.respondWith(new Promise(function (resolve) {
    var settled = false;
    function done(res) { if (!settled && res) { settled = true; resolve(res); } }
    var network = fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(VERSION).then(function (cache) { cache.put(cacheKey(req.url), copy); });
      }
      return res;
    });
    var timer = setTimeout(function () { fromCache(req).then(done); }, TIMEOUT_MS);
    network.then(function (res) { clearTimeout(timer); done(res); }).catch(function () {
      clearTimeout(timer);
      fromCache(req).then(function (hit) {
        if (hit) { done(hit); return; }
        settled = true;
        if (req.mode !== 'navigate') { resolve(Response.error()); return; }
        resolve(new Response('You are offline and this page has not been saved yet. Call ASPCA Animal Poison Control at (888) 426-4435 or Pet Poison Helpline at (855) 764-7661.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
      });
    });
    // If the cache had nothing at the timeout, keep waiting for the network.
    network.then(function (res) { done(res); }).catch(function () {});
  }));
});
