/* cfw-guide-figures.js // CFW guide figures
   Draws the neutral connectors of the Three Functions inset in its wide
   composition and places each relation's words beside its connector. The
   figure's content is static HTML; this script adds only structural lines.
   Narrow compositions keep the relation words inline and need no script. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var uid = 0;

  function rel(box, el) {
    var b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - b.left, t: r.top - b.top, r: r.right - b.left, b: r.bottom - b.top,
             cx: (r.left + r.right) / 2 - b.left, cy: (r.top + r.bottom) / 2 - b.top };
  }

  function draw(fn) {
    var old = fn.querySelector(':scope > .cfwfig-fn-svg');
    if (old) old.remove();
    fn.classList.remove('cfwfig-fn--drawn');
    fn.querySelectorAll('.cfwfig-fn-rel').forEach(function (r) { r.style.left = ''; r.style.top = ''; r.style.width = ''; });
    if (getComputedStyle(fn).display !== 'grid') return;            // narrow composition: words stay inline

    var node = function (k) { return fn.querySelector('[data-node="' + k + '"]'); };
    var leg = rel(fn, node('leg')), exe = rel(fn, node('exe')), jud = rel(fn, node('jud')), down = rel(fn, node('down'));
    var gutterL = exe.r + 14, gutterR = jud.l - 14;                // inside the envelopes' 12px outset

    var id = 'cfwfig-arrow-' + (++uid);
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'cfwfig-fn-svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      '<defs><marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0,0 L10,5 L0,10 z" style="fill: var(--fg-2)"/></marker></defs>';
    function path(d) {
      var p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('marker-end', 'url(#' + id + ')');
      p.setAttribute('style', 'fill: none; stroke: var(--fg-2); stroke-width: 1.5');
      svg.appendChild(p);
    }
    // 1 // the brief scopes candidate development: legislative (editor) >> executive (model); it meets the
    //      executive part near its right end, so the Model execution name above the part stays clear
    var y1 = leg.cy, x1 = exe.r - Math.min(40, (exe.r - exe.l) * 0.2);
    path('M' + leg.l + ',' + y1 + ' H' + x1 + ' V' + (exe.t - 2));
    // 2 // candidates submitted for assessment: executive >> judicial, one straight horizontal segment
    //      (the two parts share a grid row and are centered in it, so their centerlines coincide)
    var y2 = (exe.cy + jud.cy) / 2;
    path('M' + exe.r + ',' + y2 + ' H' + (jud.l - 2));
    fn.setAttribute('data-cfwfig-edge-dy', String(Math.round(Math.abs(exe.cy - jud.cy) * 100) / 100));
    // 3 // the selected revision passes to the downstream operation: judicial >> neutral
    var x3 = jud.l + Math.min(48, (jud.r - jud.l) * 0.18);
    path('M' + x3 + ',' + jud.b + ' V' + (down.t - 2));
    fn.appendChild(svg);

    var r1 = fn.querySelector('.cfwfig-fn-rel[data-rel="1"]');
    var r2 = fn.querySelector('.cfwfig-fn-rel[data-rel="2"]');
    var r3 = fn.querySelector('.cfwfig-fn-rel[data-rel="3"]');
    fn.classList.add('cfwfig-fn--drawn');
    if (r1) { r1.style.left = (x1 + 10) + 'px'; r1.style.width = (leg.l - x1 - 20) + 'px'; r1.style.top = (y1 - r1.offsetHeight - 6) + 'px'; }
    if (r2) { r2.style.left = (gutterL + 4) + 'px'; r2.style.width = (gutterR - gutterL - 8) + 'px'; r2.style.top = (y2 - r2.offsetHeight - 8) + 'px'; }
    if (r3) { r3.style.left = (x3 + 10) + 'px'; r3.style.width = ''; r3.style.top = ((jud.b + down.t) / 2 - r3.offsetHeight / 2) + 'px'; }
  }

  var initialized = new WeakSet();
  var observer = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (entry) { draw(entry.target); });
  }) : null;

  function init() {
    var figures = document.querySelectorAll('.cfwfig-fn');
    figures.forEach(function (figure) {
      if (initialized.has(figure)) return;
      initialized.add(figure);
      draw(figure);
      if (observer) observer.observe(figure);
    });
    document.documentElement.setAttribute('data-cfwfig-ready', String(figures.length));
  }

  function ready() {
    if (document.fonts) document.fonts.ready.then(init);
    else init();
  }
  document.addEventListener('cfw:diagrams-mounted', ready);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
