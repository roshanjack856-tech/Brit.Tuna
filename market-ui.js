/* ==========================================================
   GOLDENGIZA  MARKET UI  (adds the category strip, ribbon,
   quick filters + sort row and discount badges).
   Nothing here changes your data or your existing code.
========================================================== */
(function () {
  'use strict';

  var P = window.BTProducts;
  var path = location.pathname;
  var page = (path.split('/').pop() || 'index.html').toLowerCase();
  var SHOW_STRIP = [];

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- category strip (home, details, wishlist) ---------- */

  var LIST_PAGES = ['shop.html', 'products.html'];
  var isList = LIST_PAGES.indexOf(page) !== -1;

  function curCat() {
    try { return new URLSearchParams(location.search).get('category') || ''; } catch (e) { return ''; }
  }

  function catList() { return (P && P.categories) ? P.categories : []; }

  function buildStrip() {
    if ($('#mk-cats') || isList || SHOW_STRIP.indexOf(page) === -1) return;
    var header = $('#site-header');
    if (!header || !header.firstChild) return;
    var cats = catList();
    if (!cats.length) return;

    var U = 'https://images.unsplash.com/photo-';
    var PH = {
      'all': U + '1542838132-92c53300491e',
      'peanuts': U + '1567892320421-1c657571ea4a',
      'mango-pickles': U + '1601050690597-df0568f70950',
      'red-chilli': U + '1588252303782-cb80119abd6d',
      'rice': U + '1586201375761-83865001e31c'
    };
    function ph(id) { return PH[id] ? PH[id] + '?auto=format&fit=crop&w=240&q=70' : ''; }
    var items = cats.map(function (c) {
      var img = ph(c.id);
      return '<a class="mk-cat" href="shop.html?category=' + encodeURIComponent(c.id) + '">' +
        '<span class="mk-cat-ico' + (img ? ' has-img' : '') + '" style="background-color:' + esc(c.color) +
        (img ? ';--img:url(\'' + img + '\')' : '') + '" aria-hidden="true">' + esc(c.icon) + '</span>' +
        '<span>' + esc(c.name) + '</span></a>';
    }).join('');
    var all = '<a class="mk-cat" href="shop.html"><span class="mk-cat-ico has-img" style="--img:url(\'' + ph('all') + '\')" aria-hidden="true">🛍️</span><span>All</span></a>';

    var wrap = document.createElement('div');
    wrap.id = 'mk-cats';
    wrap.className = 'mk-cats';
    wrap.innerHTML = '<nav class="container mk-cats-inner" aria-label="Shop by category">' +
      '<div class="mk-cats-track">' + all + items + '</div></nav>';
    header.parentNode.insertBefore(wrap, header.nextSibling);
  }

  /* ---------- moving message bar (home page) ---------- */
  function buildMarquee() {
    if ($('#mk-marquee')) return;
    var header = $('#site-header');
    if (!header || !header.firstChild) return;
    var msgs = ['Cash on Delivery available', 'Fashion, footwear, groceries &amp; more', 'Shop from trusted sellers \u2022 Quality checked', 'Order on WhatsApp for any help'];
    var one = msgs.map(function (m) { return '<span>' + m + '</span>'; }).join('');
    var bar = document.createElement('div');
    bar.id = 'mk-marquee';
    bar.className = 'mk-marquee';
    bar.setAttribute('aria-label', 'Store announcements');
    bar.innerHTML = '<div class="mk-marquee-track"><div class="mk-marquee-set">' + one +
      '</div><div class="mk-marquee-set" aria-hidden="true">' + one + '</div></div>';
    header.parentNode.insertBefore(bar, header);
  }

  /* ---------- Blinkit-style list: category rail + compact grid ---------- */

  function headerHeight() {
    var h = $('#site-header');
    var v = h ? Math.round(h.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--hdr', v + 'px');
  }

  function buildList() {
    if (!isList || $('#bk-rail')) return;
    var body = $('.page-body');
    var cats = catList();
    if (!body || !cats.length) return;

    document.body.classList.add('bk-on');

    var rail = document.createElement('aside');
    rail.id = 'bk-rail';
    rail.className = 'bk-rail';
    rail.setAttribute('aria-label', 'Categories');

    var shop = page === 'shop.html';
    function item(id, name, icon, color) {
      var href = id ? (shop ? 'shop.html?category=' + encodeURIComponent(id) : 'products.html?category=' + encodeURIComponent(id)) : 'shop.html';
      return '<a class="bk-cat" data-cat="' + esc(id) + '" href="' + href + '">' +
        '<span class="bk-ico" style="background:' + esc(color) + '" aria-hidden="true">' + esc(icon) + '</span>' +
        '<span class="bk-name">' + esc(name) + '</span></a>';
    }
    rail.innerHTML = item('', 'All', '🛍️', '#fff3c4') + cats.map(function (c) { return item(c.id, c.name, c.icon, c.color); }).join('');

    var main = document.createElement('div');
    main.className = 'bk-main';
    while (body.firstChild) main.appendChild(body.firstChild);
    body.classList.add('bk-wrap');
    body.appendChild(rail);
    body.appendChild(main);

    var title = document.createElement('h2');
    title.id = 'bk-title';
    title.className = 'bk-title';
    main.insertBefore(title, main.firstChild);

    rail.addEventListener('click', function (e) {
      var a = e.target.closest('.bk-cat');
      if (!a || !shop) return;
      var sel = $('#category-filter');
      if (!sel) return;
      e.preventDefault();
      var id = a.getAttribute('data-cat') || 'all';
      var has = Array.prototype.some.call(sel.options, function (o) { return o.value === id; });
      sel.value = has ? id : (sel.options[0] ? sel.options[0].value : '');
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      try { history.replaceState(null, '', id === 'all' ? 'shop.html' : 'shop.html?category=' + encodeURIComponent(id)); } catch (x) {}
      paintRail();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    headerHeight();
    paintRail();
  }

  function paintRail() {
    var rail = $('#bk-rail');
    if (!rail) return;
    var id = curCat();
    var sel = $('#category-filter');
    if (page === 'shop.html' && sel && sel.value && sel.value !== 'all') id = sel.value;
    if (page === 'shop.html' && sel && sel.value === 'all') id = '';
    var name = 'All products';
    Array.prototype.forEach.call(rail.querySelectorAll('.bk-cat'), function (a) {
      var on = (a.getAttribute('data-cat') || '') === id;
      a.classList.toggle('is-on', on);
      if (on && id) name = (a.querySelector('.bk-name') || {}).textContent || name;
    });
    var t = $('#bk-title');
    if (t && t.textContent !== name) t.textContent = name;
    var on = $('.bk-cat.is-on', rail);
    if (on && !rail._seen) { rail._seen = 1; on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }

  /* ---------- quick filters + sort (shop page) ---------- */

  function buildQuickFilters() {
    if (page !== 'shop.html' || $('#mk-qf')) return;
    var toolbar = $('.shop-toolbar');
    var price = $('#price-filter'), sort = $('#sort-select'), reset = $('#reset-filters');
    if (!toolbar || !price || !sort || price.options.length < 2 || sort.options.length < 2) return;

    var bar = document.createElement('div');
    bar.id = 'mk-qf';
    bar.className = 'mk-qf';

    var chips = Array.prototype.map.call(price.options, function (o) {
      return '<button type="button" class="mk-chip" data-v="' + esc(o.value) + '">' + esc(o.value === 'all' ? 'All prices' : o.textContent) + '</button>';
    }).join('');

    bar.innerHTML = '<div class="mk-qf-left"><span class="mk-qf-title">Quick filters :</span>' + chips +
      '<button type="button" class="mk-chip" data-reset="1">Clear</button></div>' +
      '<label class="mk-sort">Sort By : <select aria-label="Sort products"></select></label>';

    toolbar.parentNode.insertBefore(bar, toolbar);
    toolbar.classList.add('mk-hidden');

    var mySort = $('select', bar);
    mySort.innerHTML = sort.innerHTML;
    mySort.value = sort.value;

    function paint() {
      Array.prototype.forEach.call(bar.querySelectorAll('.mk-chip[data-v]'), function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-v') === price.value);
      });
      mySort.value = sort.value;
    }

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.mk-chip');
      if (!b) return;
      if (b.getAttribute('data-reset')) {
        if (reset) reset.click();
      } else {
        price.value = b.getAttribute('data-v');
        price.dispatchEvent(new Event('change', { bubbles: true }));
      }
      setTimeout(paint, 30);
    });

    mySort.addEventListener('change', function () {
      sort.value = mySort.value;
      sort.dispatchEvent(new Event('change', { bubbles: true }));
    });

    paint();
  }

  /* ---------- card extras: pack size + "N options" ---------- */

  function decorate() {
    if (!P || !P.getById) return;
    Array.prototype.forEach.call(document.querySelectorAll('.product-card:not(.bk-done)'), function (card) {
      var img = card.querySelector('img[data-pid]');
      if (!img) return;
      var p = P.getById(img.getAttribute('data-pid'));
      if (!p) return;
      card.classList.add('bk-done');
      var packs = P.availablePacks ? P.availablePacks(p) : (p.packs || []);
      var first = (P.firstAvailablePack && P.firstAvailablePack(p)) || (p.packs && p.packs[0]);
      var name = card.querySelector('.pc-name');
      if (name && first && first.label && !card.querySelector('.bk-size')) {
        var s = document.createElement('p');
        s.className = 'bk-size';
        s.textContent = first.label;
        name.insertAdjacentElement('afterend', s);
      }
      if (packs.length > 1) {
        card.classList.add('bk-multi');
        var act = card.querySelector('.pc-actions');
        if (act && !card.querySelector('.bk-opt')) {
          var o = document.createElement('p');
          o.className = 'bk-opt';
          o.textContent = packs.length + ' options';
          act.insertAdjacentElement('afterend', o);
        }
      }
    });
  }

  /* multi-pack products: ADD opens the pack chooser (quick view) */
  document.addEventListener('click', function (e) {
    var add = e.target.closest && e.target.closest('.product-card.bk-multi .js-add-card');
    if (!add) return;
    var q = add.closest('.product-card').querySelector('.ft-quick');
    if (!q) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    q.click();
  }, true);

  /* ---------- product animations: reveal on scroll ---------- */
  var rvObs = null;
  function reveal() {
    var nodes = document.querySelectorAll('.product-card:not([data-rv]), .offer-tile:not([data-rv])');
    if (!nodes.length) return;
    if (!('IntersectionObserver' in window) ||
        (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      for (var k = 0; k < nodes.length; k++) nodes[k].setAttribute('data-rv', '1');
      return;
    }
    if (!rvObs) {
      rvObs = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('mk-in'); rvObs.unobserve(e.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    }
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.setAttribute('data-rv', '1');
      n.style.setProperty('--d', (i % 6) * 70 + 'ms');
      n.classList.add('mk-rv');
      rvObs.observe(n);
    }
  }


  /* ---------- home story sections (Americana-style, GoldenGiza content) ---------- */
  function homeStory() {
    if (document.body.getAttribute('data-page') !== 'home' || document.getElementById('gg-story')) return;
    var foot = document.getElementById('site-footer');
    var brands = document.querySelector('.market-brands-section');
    if (!foot) return;
    if (!document.getElementById('gg-script-font')) {
      var l = document.createElement('link');
      l.id = 'gg-script-font'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600;700&display=swap';
      document.head.appendChild(l);
    }
    var I = 'https://images.unsplash.com/photo-';
    var FB = I + '1542838132-92c53300491e?auto=format&fit=crop&w=600&q=70';
    function img(id, w, alt, cls) {
      return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + I + id + '?auto=format&fit=crop&w=' + w + '&q=70" alt="' + alt + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FB + '\'">';
    }
    var curve = '<svg class="gg-curve" viewBox="0 0 240 10" preserveAspectRatio="none" aria-hidden="true"><path d="M2 7 Q120 0 238 6" fill="none" stroke="#d4a017" stroke-width="3" stroke-linecap="round"/></svg>';
    function cat(href, id, name) {
      return '<a class="gg-brand" href="' + href + '">' + img(id, 400, name) + '<span>' + name + '</span></a>';
    }
    var s1 = '<section class="gg-sec gg-brands"><div class="container gg-two">' +
      '<div class="gg-left gg-fx gg-l"><span class="gg-script">Marketplace</span>' +
      '<h2 class="gg-h">Shop By Category</h2>' + curve +
      '<div class="gg-grid">' +
      cat('shop.html', '1521572163474-6864f9cf17ab', 'T-Shirts &amp; Fashion') +
      cat('shop.html', '1542291026-7eec264c27ff', 'Shoes &amp; Footwear') +
      cat('shop.html', '1542838132-92c53300491e', 'Groceries &amp; Food') +
      cat('shop.html', '1505740420928-5e560c06d30e', 'Electronics') +
      cat('shop.html', '1556909114-f6e7ad7d3136', 'Home &amp; Living') +
      cat('shop.html', '1596462502278-27bfdc403348', 'Beauty &amp; Care') +
      '</div></div>' +
      '<div class="gg-photo gg-fx gg-r">' + img('1441986300917-64674bd600d8', 900, 'Shop from many sellers', 'gg-big') +
      img('1523275335684-37898b6baf30', 400, 'Latest arrivals', 'gg-small') + '</div>' +
      '</div></section>';
    var s2 = '<section class="gg-sec gg-recipe" style="--bg:url(\'' + I + '1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=70\')">' +
      '<div class="container"><div class="gg-card gg-fx gg-l"><span class="gg-script">Many Sellers, One Place</span>' +
      '<h2 class="gg-h">Everything You Need!</h2>' + curve +
      '<p>GoldenGiza brings trusted sellers together. Find fashion, shoes, groceries, electronics and home essentials, all in one marketplace with easy checkout and Cash on Delivery.</p>' +
      '<a class="gg-btn" href="shop.html">Start Shopping <span aria-hidden="true">&rarr;</span></a></div></div></section>';
    var pts = [['01', 'Wide Choice', 'Fashion, footwear, food and more from many sellers.'], ['02', 'Quality Checked', 'Sellers are approved before they list products.'], ['03', 'Cash on Delivery', 'Pay when your order reaches you.'], ['04', 'Easy Checkout', 'One cart, even with products from different sellers.']];
    var s3 = '<section class="gg-sec gg-why"><div class="container gg-two">' +
      '<div class="gg-left gg-fx gg-l"><span class="gg-script">Why GoldenGiza</span>' +
      '<h2 class="gg-h">Shop With Confidence</h2>' + curve +
      '<div class="gg-pts">' + pts.map(function (p) {
        return '<div class="gg-pt"><b>' + p[0] + '</b><strong>' + p[1] + '</strong><span>' + p[2] + '</span></div>';
      }).join('') + '</div></div>' +
      '<div class="gg-photo gg-fx gg-r">' + img('1607082349566-187342175e2f', 900, 'Happy shopping', 'gg-big gg-tall') + '</div>' +
      '</div></section>';
    var wrap = document.createElement('div');
    wrap.id = 'gg-story';
    wrap.innerHTML = s1 + s2 + s3;
    if (brands) { brands.style.display = 'none'; brands.parentNode.insertBefore(wrap, brands); }
    else foot.parentNode.insertBefore(wrap, foot);
    var nodes = wrap.querySelectorAll('.gg-fx, .gg-pt, .gg-brand');
    if (!('IntersectionObserver' in window)) { for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('gg-in'); return; }
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gg-in'); o.unobserve(e.target); } });
    }, { threshold: 0.15 });
    for (var k = 0; k < nodes.length; k++) {
      nodes[k].style.setProperty('--d', (k % 6) * 90 + 'ms');
      o.observe(nodes[k]);
    }
  }

  /* ---------- show / hide password (register page) ---------- */
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var EYE_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.9 10.9 0 0 1 12 5c7 0 11 7 11 7a19.9 19.9 0 0 1-3.17 4.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
  function passwordToggles() {
    if (document.body.getAttribute('data-page') !== 'register') return;
    var inputs = document.querySelectorAll('.auth-card input[type="password"]:not([data-eye])');
    for (var i = 0; i < inputs.length; i++) {
      (function (inp) {
        inp.setAttribute('data-eye', '1');
        var wrap = document.createElement('div');
        wrap.className = 'mk-pw';
        inp.parentNode.insertBefore(wrap, inp);
        wrap.appendChild(inp);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mk-pw-btn';
        btn.setAttribute('aria-label', 'Show password');
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = EYE;
        btn.addEventListener('click', function () {
          var show = inp.type === 'password';
          inp.type = show ? 'text' : 'password';
          btn.innerHTML = show ? EYE_OFF : EYE;
          btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
          btn.setAttribute('aria-pressed', show ? 'true' : 'false');
          inp.focus();
        });
        wrap.appendChild(btn);
      })(inputs[i]);
    }
  }

  /* ---------- start ---------- */

  function run() {
    buildStrip();
    buildMarquee();
    buildList();
    buildQuickFilters();
    decorate();
    reveal();
    homeStory();
    passwordToggles();
    paintRail();
  }

  /* home: background photo only behind the hero; it scrolls away with it */
  function heroBg() {
    if (document.body.getAttribute('data-page') !== 'home') return;
    var hero = document.querySelector('.hero');
    if (!hero) return;
    function size() {
      var r = hero.getBoundingClientRect();
      var h = Math.max(0, Math.round(r.bottom + (window.pageYOffset || 0)));
      document.documentElement.style.setProperty('--hero-h', h + 'px');
    }
    size();
    window.addEventListener('resize', size);
    window.addEventListener('load', size);
    setTimeout(size, 600);
    setTimeout(size, 1800);
  }

  function start() {
    heroBg();
    run();
    window.addEventListener('resize', headerHeight);
    setTimeout(headerHeight, 400);
    if ('MutationObserver' in window) {
      var wait = false;
      new MutationObserver(function () {
        if (wait) return;
        wait = true;
        requestAnimationFrame(function () { wait = false; run(); });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
