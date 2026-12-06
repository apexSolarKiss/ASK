/* cfw-figure-links.js // CFW article figure connectors
   Draws the neutral connectors that a composition declares. Each
   .cfwc-canvas may hold hidden link declarations:
     <span class="cfwc-link" hidden data-from="a" data-to="b"
           data-mode="clip|down|rl" data-arrow="end" data-dash="1"
           data-label="k" data-label-pos="right|above|left"></span>
   naming elements in the same canvas by data-node. The figure's words are
   static HTML; this script adds only lines, heads and label placement.
     clip  center to center, cut at each element's edge (ellipse if data-shape="circle")
     down  bottom center of "from" to top center of "to"
     rl    right middle of "from" to left middle of "to"; data-fy / data-ty (0–1) move
           the port down the from / to box's right / left edge
   A canvas marked data-cfwc-line="diagram" draws its connectors in the DS diagram
   node treatment, --diagram-line at the .edge stroke width (1); others keep --fg-2 at 1.5. */
(function () {
  'use strict';
  var SVGNS = 'http://www.w3.org/2000/svg';
  var GAP = 5;

  function box(canvas, el) {
    var c = canvas.getBoundingClientRect(), r = el.getBoundingClientRect();
    return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top,
             w: r.width, h: r.height, cx: (r.left + r.right) / 2 - c.left, cy: (r.top + r.bottom) / 2 - c.top,
             circle: el.getAttribute('data-shape') === 'circle' };
  }
  // where the ray from the center towards (dx, dy) leaves the box, pushed out by GAP
  function edge(b, dx, dy) {
    var len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, t;
    if (b.circle) t = Math.min(b.w, b.h) / 2;
    else t = Math.min(ux ? (b.w / 2) / Math.abs(ux) : Infinity, uy ? (b.h / 2) / Math.abs(uy) : Infinity);
    return { x: b.cx + ux * (t + GAP), y: b.cy + uy * (t + GAP) };
  }
  function ends(mode, a, b, fy, ty) {
    if (mode === 'down') return [{ x: a.cx, y: a.b + GAP }, { x: b.cx, y: b.t - GAP }];
    if (mode === 'rl') return [{ x: a.r + GAP, y: fy == null ? a.cy : a.t + a.h * fy }, { x: b.l - GAP, y: ty == null ? b.cy : b.t + b.h * ty }];
    return [edge(a, b.cx - a.cx, b.cy - a.cy), edge(b, a.cx - b.cx, a.cy - b.cy)];
  }
  function draw(canvas) {
    var old = canvas.querySelector(':scope > .cfwc-svg');
    if (old) old.remove();
    var links = canvas.querySelectorAll(':scope > .cfwc-link');
    if (!links.length) return 0;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'cfwc-svg');
    svg.setAttribute('aria-hidden', 'true');
    var node = function (k) { return canvas.querySelector('[data-node="' + k + '"]'); };
    var diagram = canvas.getAttribute('data-cfwc-line') === 'diagram';
    var ink = diagram ? 'var(--diagram-line)' : 'var(--fg-2)', width = diagram ? 1 : 1.5;
    links.forEach(function (ln) {
      var A = node(ln.getAttribute('data-from')), B = node(ln.getAttribute('data-to'));
      if (!A || !B) { console.error('cfw-figure-links: missing node ' + ln.getAttribute('data-from') + ' / ' + ln.getAttribute('data-to')); return; }
      var num = function (k) { var v = ln.getAttribute(k); return v == null ? null : parseFloat(v); };
      var a = box(canvas, A), b = box(canvas, B), e = ends(ln.getAttribute('data-mode') || 'clip', a, b, num('data-fy'), num('data-ty'));
      var p = document.createElementNS(SVGNS, 'path');
      var arrow = ln.getAttribute('data-arrow') === 'end';
      var x2 = e[1].x, y2 = e[1].y, dx = e[1].x - e[0].x, dy = e[1].y - e[0].y, len = Math.hypot(dx, dy) || 1;
      if (arrow) { x2 -= dx / len * 7; y2 -= dy / len * 7; }
      p.setAttribute('d', 'M' + e[0].x + ',' + e[0].y + ' L' + x2 + ',' + y2);
      p.setAttribute('style', 'fill: none; stroke: ' + ink + '; stroke-width: ' + width + (ln.getAttribute('data-dash') ? '; stroke-dasharray: 5 4' : ''));
      svg.appendChild(p);
      if (arrow) {   // a filled head drawn as a path, not a marker
        var ux = dx / len, uy = dy / len, px = -uy, py = ux, tx = e[1].x, ty = e[1].y;
        var h = document.createElementNS(SVGNS, 'path');
        h.setAttribute('d', 'M' + tx + ',' + ty + ' L' + (tx - ux * 9 + px * 4.5) + ',' + (ty - uy * 9 + py * 4.5) + ' L' + (tx - ux * 9 - px * 4.5) + ',' + (ty - uy * 9 - py * 4.5) + ' Z');
        h.setAttribute('style', 'fill: ' + ink + '; stroke: none');
        svg.appendChild(h);
      }
      var lab = ln.getAttribute('data-label') && node(ln.getAttribute('data-label'));
      if (lab) {
        var mx = (e[0].x + e[1].x) / 2, my = (e[0].y + e[1].y) / 2, pos = ln.getAttribute('data-label-pos') || 'right';
        if (pos === 'right') { lab.style.left = (mx + 10) + 'px'; lab.style.top = (my - lab.offsetHeight / 2) + 'px'; }
        else if (pos === 'left') { lab.style.left = (mx - 10 - lab.offsetWidth) + 'px'; lab.style.top = (my - lab.offsetHeight / 2) + 'px'; }
        else { lab.style.left = (mx - lab.offsetWidth / 2) + 'px'; lab.style.top = (my - lab.offsetHeight - 6) + 'px'; }
      }
    });
    canvas.insertBefore(svg, canvas.firstChild);
    return links.length;
  }
  var initialized = new WeakSet();
  var observer = 'ResizeObserver' in window ? new ResizeObserver(function (entries) {
    entries.forEach(function (entry) { draw(entry.target); });
  }) : null;

  function init() {
    var figures = document.querySelectorAll('.cfwc-canvas');
    figures.forEach(function (figure) {
      if (initialized.has(figure)) return;
      initialized.add(figure);
      draw(figure);
      if (observer) observer.observe(figure);
    });
    document.documentElement.setAttribute('data-cfwc-links', String(document.querySelectorAll('.cfwc-canvas > .cfwc-link').length));
  }

  function ready() {
    if (document.fonts) document.fonts.ready.then(init);
    else init();
  }
  document.addEventListener('cfw:diagrams-mounted', ready);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})();
