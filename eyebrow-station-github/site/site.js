(function () {
  'use strict';
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var one = function (s) { return document.querySelector(s); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var on = { hero: !still.matches, work: !still.matches };

  // ---- Slideshows ----
  var slides = all('.slide'), dots = all('.dot'), at = 0;
  function show(i) {
    if (i === at) return;
    slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.classList.toggle('off', k === at); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
    at = i;
  }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
  setInterval(function () { if (on.hero && !document.hidden) show((at + 1) % slides.length); }, 4500);

  var strip = one('#gallery'), held = false;
  function move(dir) {
    var step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    var max = strip.scrollWidth - strip.clientWidth;
    var x = (Math.round(strip.scrollLeft / step) + dir) * step;
    if (dir > 0 && strip.scrollLeft >= max - 4) x = 0;
    if (dir < 0 && strip.scrollLeft <= 4) x = max;
    strip.scrollTo({ left: x, behavior: still.matches ? 'auto' : 'smooth' });
  }
  ['mouseenter', 'touchstart', 'focusin'].forEach(function (e) { strip.addEventListener(e, function () { held = true; }, { passive: true }); });
  ['mouseleave', 'touchend', 'focusout'].forEach(function (e) { strip.addEventListener(e, function () { held = false; }); });
  all('[data-go]').forEach(function (b) { b.addEventListener('click', function () { move(+b.getAttribute('data-go')); }); });
  setInterval(function () { if (on.work && !held && !document.hidden) move(1); }, 3500);

  function label() { all('[data-toggle]').forEach(function (b) { b.textContent = on[b.getAttribute('data-toggle')] ? 'Pause' : 'Play'; }); }
  all('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-toggle'); on[k] = !on[k]; label(); });
  });
  label();

  var video = one('video');
  video.muted = true;
  if (!still.matches) { var p = video.play(); if (p) p.catch(function () {}); }

  // ---- Prices and details from the Google Sheet ----
  // If the sheet can't be read, everything already on the page stays as it is.
  function parse(text) {
    var rows = [[]], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { rows[rows.length - 1].push(cell); cell = ''; }
      else if (c === '\n') { rows[rows.length - 1].push(cell); cell = ''; rows.push([]); }
      else if (c !== '\r') cell += c;
    }
    rows[rows.length - 1].push(cell);
    return rows.map(function (r) { return r.map(function (v) { return v.trim(); }); });
  }
  var id = (String(window.SHEET_LINK || '').match(/\/d\/([\w-]{20,})/) || [])[1];
  function tab(name, heads) {
    var url = 'https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:csv&headers=1&sheet=' + encodeURIComponent(name);
    return fetch(url, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(name + ' tab: ' + r.status); return r.text(); })
      .then(function (t) {
        var rows = parse(t), h = rows.shift();
        if (heads.some(function (x, i) { return h[i] !== x; })) throw new Error(name + ' tab: the first row was changed');
        return rows;
      });
  }
  var hidden = function (v) { return /^(no|n|hide|false)$/i.test(v || ''); };
  var money = function (v) { v = v.replace(/\s*&\s*up/i, ' & up'); return /^\d+(\.\d+)?$/.test(v) ? '$' + v : v; };
  function el(name, text) { var e = document.createElement(name); if (text) e.textContent = text; return e; }

  function prices(rows) {
    all('[data-prices]').forEach(function (ul) {
      var mine = rows.filter(function (r) { return r[0].toLowerCase() === ul.getAttribute('data-prices').toLowerCase() && r[1] &&
          r[1].toLowerCase().indexOf(ul.getAttribute('data-only') || '') === 0; });
      if (!mine.length) return;
      ul.textContent = '';
      mine.forEach(function (r) {
        if (hidden(r[4])) return;
        var li = el('li');
        li.appendChild(el('span', r[1] + (r[3] ? ' (' + r[3] + ')' : '')));
        li.appendChild(el('strong', money(r[2])));
        ul.appendChild(li);
      });
    });
  }
  function info(rows) {
    var v = {};
    rows.forEach(function (r) { if (r[0]) v[r[0].toLowerCase()] = r[1] || ''; });
    var put = function (key, text) { if (text) all('[data-info="' + key + '"]').forEach(function (e) { e.textContent = text; }); };
    put('phone', v['phone']); put('street', v['street address']); put('city', v['city, state, zip']);
    put('hours1', v['hours line 1']); put('hours2', v['hours line 2']);
    if (v['google rating']) put('rating', v['google rating'] + ' out of 5');
    put('count', v['google review count']);
    if ('lash lift and lamination label' in v) {
      var o = one('[data-info="offer"]'); o.textContent = v['lash lift and lamination label']; o.hidden = !o.textContent;
    }
    var digits = (v['phone'] || '').replace(/\D/g, '');
    if (digits.length === 10) digits = '1' + digits;
    if (digits.length === 11) all('[data-link="call"]').forEach(function (a) { a.href = 'tel:+' + digits; });
    if (v['street address'] && v['city, state, zip']) all('[data-link="map"]').forEach(function (a) {
      a.href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(v['street address'] + ', ' + v['city, state, zip']);
    });
    var bar = one('#announcement');
    bar.textContent = v['announcement'] || ''; bar.hidden = !bar.textContent;
  }
  function reviews(rows) {
    var box = one('#quotes'), card = box.children[0].cloneNode(true);
    var good = rows.filter(function (r) { return r[0] && r[1] && !hidden(r[2]); });
    if (!good.length) return;
    box.textContent = '';
    good.forEach(function (r) {
      var c = card.cloneNode(true);
      c.querySelector('blockquote').textContent = '\u201C' + r[0] + '\u201D';
      var f = c.querySelector('figcaption'); f.firstChild.nodeValue = r[1] + ' ';
      box.appendChild(c);
    });
  }
  if (id) [['Prices', ['Section', 'Service', 'Price', 'Description', 'Show'], prices],
    ['Business info', ['Setting', 'Value'], info],
    ['Reviews', ['Review', 'Name', 'Show'], reviews]].forEach(function (t) {
    tab(t[0], t[1]).then(t[2]).catch(function (e) { console.warn('Using built-in details.', e.message); });
  });
})();
