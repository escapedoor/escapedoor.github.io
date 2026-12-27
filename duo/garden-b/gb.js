/* Wait for It, part B (the head gardener in the office) - what every room of this part shares.
   OF.card(...)     the label in the top left corner that says what to ask or tell the partner first
   OF.thing(...)    a thing in the scene that answers a click with a line (and a name tag)
   OF.counter(...)  a little drum of numbers with two arrows (for the frost book)
   OF.plan(o)       the plan of the Great Glasshouse, from above, north at the top: the houses, and (o.paths) the paths
   OF.hear / OF.tell  the linked screens: what the volunteer does, and what you do
   The papers that more than one room shows live here too, so that they read the same everywhere. */
window.OF = (function () {
  'use strict';
  var D = document, cardEl = null;

  function card(parts) {
    if (!cardEl) {
      cardEl = ER.el('div', 'gx-card');
      D.body.appendChild(cardEl);
      cardEl.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('.w')) return;
        cardEl.classList.toggle('min');
        cardEl.querySelector('.fold').textContent = cardEl.classList.contains('min') ? 'open' : 'fold';
      });
    }
    var s = '<span class="fold">fold</span>';
    parts.forEach(function (p) { s += '<h6>' + p[0] + '</h6>' + p[1].map(function (l) { return '<p>' + l + '</p>'; }).join(''); });
    var was = cardEl.innerHTML;
    cardEl.innerHTML = ER.gloss(s);
    cardEl.classList.remove('min');
    if (was && was !== cardEl.innerHTML) { cardEl.classList.remove('ping'); void cardEl.offsetWidth; cardEl.classList.add('ping'); }
  }
  function thing(sel, word, text, busy) {
    var n = ER.$(sel); if (!n) return;
    n.addEventListener('click', function (e) {
      if (busy && busy()) return;
      var t = typeof text === 'function' ? text() : text;
      if (word) ER.wordAt(e.clientX, e.clientY, word);
      if (t) ER.say(t);
    });
  }
  function counter(list, start, o) {
    o = o || {};
    var i = Math.max(0, list.indexOf(start)), el = ER.el('span', 'ctr' + (o.cls ? ' ' + o.cls : ''));
    el.innerHTML = '<button type="button" class="up" aria-label="up">&#9650;</button><b></b><button type="button" class="dn" aria-label="down">&#9660;</button>';
    if (o.id) el.id = o.id;
    function show() { el.querySelector('b').textContent = list[i]; }
    el.querySelector('.up').addEventListener('click', function () { i = (i + 1) % list.length; show(); ER.sfx.tick(0.6); });
    el.querySelector('.dn').addEventListener('click', function () { i = (i - 1 + list.length) % list.length; show(); ER.sfx.tick(0.6); });
    show();
    return { el: el, value: function () { return list[i]; }, set: function (v) { var j = list.indexOf(v); if (j >= 0) { i = j; show(); } } };
  }
  function hear(k, fn) {
    if (!window.Link) return;
    var last = null;
    Link.on(function () {
      var v = Link.get(k), j = JSON.stringify(v);
      if (v === undefined || v === null || j === last) return;
      last = j; fn(v);
    });
  }
  function tell(k, v) { if (window.Link) Link.set(k, v); }

  /* ---------- the plan of the Great Glasshouse (drawn 1891, houses renamed 1960) ----------
     o = {lit: zone id to glow, paths: true for the path widths and the places a trolley can stop, ids: prefix for clickable parts} */
  var HOUSES = [
    ['fern', 'FERN HOUSE', 'M100 220H300V340H100z', 200, 286],
    ['warm', 'WARM WING', 'M300 220H500V340H300z', 400, 286],
    ['dome', 'PALM DOME', 'M640 180A100 100 0 1 1 639.9 180z', 640, 250],
    ['dry', 'DRY HOUSE', 'M740 240H880V320H740z', 810, 286],
    ['prop', 'PROPAGATING', 'M880 245H985V315H880z', 932, 286],
    ['citrus', 'CITRUS WALK', 'M440 90H700V150H510V220H450V150H440z', 590, 126],
    ['pond', 'LILY POND HOUSE', 'M560 400H770V535H560z', 700, 412]
  ];
  var NAME_AT = { warm: [388, 308], dome: [597, 241], dry: [810, 258], prop: [932, 262], citrus: [612, 108], pond: [782, 500, 'start'] };      /* with the paths drawn, out of their way */
  var NODES = { w3: [420, 238], j1: [500, 280], dt: [548, 280], dc: [640, 280], j2: [640, 182], cw: [560, 120], j3: [640, 378], pe: [748, 470], pc: [586, 512], fg: [480, 440], pw: [590, 425], dh: [810, 280], ph: [932, 280] };
  var EDGES = [
    /* from, to, what the plan says of the path, the corners on the way, where that is written [x, y, anchor] (null: written on the other half of the same path) */
    ['w3', 'j1', '6 ft', [[420, 262], [500, 280]], [446, 258, 'middle']],
    ['j1', 'dt', '3 steps up', [], [526, 322, 'middle']],
    ['dt', 'dc', '6 ft', [], [594, 273, 'middle']],
    ['j1', 'cw', '4 ft, ramp up', [[480, 220], [480, 120]], [444, 186, 'end']],
    ['cw', 'j2', '4 ft', [[640, 120]], [604, 139, 'middle']],
    ['j2', 'dc', '6 ft', [], [633, 226, 'end']],
    ['dc', 'j3', '6 ft, ramp down', [], [648, 338, 'start']],
    ['dc', 'dh', '4 ft', [[740, 280]], [716, 297, 'middle']],
    ['dh', 'ph', '4 ft', [], [860, 298, 'middle']],
    ['j3', 'pc', 'footbridge 3 ft', [[620, 455]], [634, 467, 'start', 1]],
    ['j3', 'pe', '3 ft 6 in', [[748, 400]], [756, 440, 'start']],
    ['pe', 'pc', '3 ft 6 in', [[748, 522], [600, 522]], [704, 550, 'middle']],
    ['j1', 'fg', '2 ft 6 in', [[480, 340]], [487, 376, 'start']],
    ['fg', 'pc', '2 ft 6 in', [[560, 470]], null],
    ['j3', 'pw', '2 ft 6 in', [], [554, 414, 'end']],
    ['pw', 'pc', '2 ft 6 in', [], null]
  ];
  /* the name of a place: text, where it is written from the dot [dx, dy], anchor */
  var PLACE = { j1: ['arch', -10, 22, 'end'], dt: ['top of steps', 9, 22, 'start'], dc: ['Dome centre', 10, -11, 'start'], j2: ['north door', 18, -3, 'start'], j3: ['south door', 18, -8, 'start'],
    pc: ['Pond Corner', -16, 20, 'end'], fg: ['Grotto Path', -17, 4, 'end'] };
  function edgePath(e) {
    var a = NODES[e[0]], b = NODES[e[1]], pts = [a].concat(e[3]).concat([b]);
    return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join('L');
  }
  function plan(o) {
    o = o || {};
    var s = '<svg class="plan" viewBox="0 0 1000 570" xmlns="http://www.w3.org/2000/svg"><rect width="1000" height="570" fill="#e8eef0"/>' +
      '<g stroke="#c9d6dc" stroke-width="1">' + (function () { var g = '', i; for (i = 0; i <= 1000; i += 25) g += '<path d="M' + i + ' 0V570"/>'; for (i = 0; i <= 570; i += 25) g += '<path d="M0 ' + i + 'H1000"/>'; return g; })() + '</g>' +
      '<text x="24" y="40" font-family="Cinzel,serif" font-weight="700" font-size="22" fill="#1d3a5a">THE GREAT GLASSHOUSE</text><text x="24" y="62" font-family="Special Elite,monospace" font-size="13" fill="#1d3a5a">Wessel &amp; Kooi, 1891 &middot; houses renamed 1960</text>' +
      '<g transform="translate(940 60)"><path d="M0 -26L9 6H-9z" fill="#1d3a5a"/><text y="26" font-family="Cinzel,serif" font-weight="700" font-size="18" fill="#1d3a5a" text-anchor="middle">N</text></g>' +
      '<rect x="104" y="150" width="92" height="64" fill="#d4c7a8" stroke="#5a4a2a" stroke-width="2"/><text x="150" y="187" font-family="Special Elite,monospace" font-size="12" fill="#3a2a10" text-anchor="middle">OFFICE</text>' +
      '<path d="M96 266v28" stroke="#c4372b" stroke-width="6"/><text x="88" y="284" font-family="Special Elite,monospace" font-size="11.5" fill="#c4372b" text-anchor="end">West Door</text>' +
      '<path d="M640 535v14" stroke="#c4372b" stroke-width="5"/><text x="632" y="560" font-family="Special Elite,monospace" font-size="11" fill="#c4372b" text-anchor="end">Main Door</text>';
    HOUSES.forEach(function (h) {
      s += '<path class="pz" data-z="' + h[0] + '" d="' + h[2] + '" fill="' + (o.lit === h[0] ? '#ffe08a' : '#f6f8f6') + '" stroke="#1d3a5a" stroke-width="3"/>';
    });
    s += '<ellipse cx="660" cy="470" rx="62" ry="34" fill="#b9d6e6" stroke="#1d3a5a" stroke-width="1.5"/>';
    HOUSES.forEach(function (h) {
      var at = (o.paths && NAME_AT[h[0]]) || [h[3], h[4]];
      s += '<text x="' + at[0] + '" y="' + at[1] + '" font-family="Cinzel,serif" font-weight="700" font-size="' + (h[0] === 'prop' ? 11 : o.paths ? 13 : 14) + '" fill="#1d3a5a" text-anchor="' + (at[2] || 'middle') + '" pointer-events="none">' + h[1] + '</text>';
    });
    s += '<path d="M500 262v36M512 262v36M524 262v36M536 262v36" stroke="#1d3a5a" stroke-width="1.5"/>';
    if (o.bench !== false) s += '<rect x="372" y="224" width="96" height="10" fill="#8a6a3e"/><text x="420" y="214" font-family="Special Elite,monospace" font-size="11" fill="#5a3a12" text-anchor="middle">bench W3</text>';
    if (o.paths) {
      EDGES.forEach(function (e, i) {
        s += '<path class="pe" data-e="' + i + '" d="' + edgePath(e) + '" stroke="#7a8a94" stroke-width="' + (e[2].indexOf('2 ft 6') === 0 ? 3 : 6) + '" fill="none" stroke-dasharray="' + (e[2].indexOf('steps') >= 0 ? '2 5' : 'none') + '"/>';
      });
      EDGES.forEach(function (e) {
        if (e[4]) s += '<text x="' + e[4][0] + '" y="' + e[4][1] + '" font-family="Special Elite,monospace" font-size="12.5" fill="#7a1d0c" text-anchor="' + e[4][2] + '" pointer-events="none" paint-order="stroke" stroke="#f6f8f6" stroke-width="3">' + (e[4][3] ? e[2].replace(' ', '<tspan x="' + e[4][0] + '" dy="14">') + '</tspan>' : e[2]) + '</text>';
      });
      Object.keys(NODES).forEach(function (k) {
        var n = NODES[k];
        s += '<g class="pn" data-n="' + k + '"><circle cx="' + n[0] + '" cy="' + n[1] + '" r="13" fill="#fff" stroke="#1d3a5a" stroke-width="2.5"/><circle class="pn-dot" cx="' + n[0] + '" cy="' + n[1] + '" r="5" fill="#1d3a5a"/></g>';
        if (PLACE[k]) s += '<text x="' + (n[0] + PLACE[k][1]) + '" y="' + (n[1] + PLACE[k][2]) + '" font-family="Special Elite,monospace" font-size="11.5" fill="#1d3a5a" text-anchor="' + PLACE[k][3] + '" pointer-events="none" paint-order="stroke" stroke="#f6f8f6" stroke-width="3">' + PLACE[k][0] + '</text>';
      });
    }
    return s + '</svg>';
  }
  function adjacent(a, b) { for (var i = 0; i < EDGES.length; i++) if ((EDGES[i][0] === a && EDGES[i][1] === b) || (EDGES[i][0] === b && EDGES[i][1] === a)) return EDGES[i]; return null; }

  /* ---------- papers ---------- */
  var LEGEND = '<h4>The houses, and what grows in them</h4>' +
    '<p><b>Fern House</b>: tree ferns, mosses, and a stone frog.</p>' +
    '<p><b>Warm Wing</b>: bananas, cocoa, coffee, and black pepper, which climbs pillar 7.</p>' +
    '<p><b>Palm Dome</b>: palms. The tallest is nineteen metres high.</p>' +
    '<p><b>Dry House</b>: cacti and aloes.</p>' +
    '<p><b>Citrus Walk</b>: lemon and orange trees.</p>' +
    '<p><b>Lily Pond House</b>: giant water lilies, and fish.</p>' +
    '<p><b>Propagating House</b>: seedlings and cuttings. The warmest house in winter: kept at 18 &deg;C on its own pipe, Run 5.</p>';
  var CHART = '<h4>Fahrenheit into Centigrade</h4><p class="sub">A card from 1958, pinned up by Mr Dahlberg&rsquo;s predecessor. Centigrade is the old name of Celsius.</p>' +
    '<table class="fc"><tr><th>&deg;F</th><td>32</td><td>41</td><td>50</td><td>59</td><td>68</td><td>77</td><td>86</td></tr><tr><th>&deg;C</th><td>0</td><td>5</td><td>10</td><td>15</td><td>20</td><td>25</td><td>30</td></tr></table>' +
    '<p>Every 9 degrees Fahrenheit is 5 degrees Centigrade.</p><p>To change &deg;F into &deg;C: take away 32, multiply by 5, and divide by 9.</p>' +
    '<p class="hand">The old thermometers in the houses are all Fahrenheit. The frost book is ALWAYS Centigrade. H.D.</p>';

  /* the night lantern's leaf: heart-shaped, with small teeth all the way round (the stalk end at 0,0, the tip pointing up) */
  var heartD = null;
  function heart() {
    if (heartD) return heartD;
    var ns = 'http://www.w3.org/2000/svg', svg = D.createElementNS(ns, 'svg'), p = D.createElementNS(ns, 'path');
    svg.setAttribute('width', '1'); svg.setAttribute('height', '1'); svg.style.position = 'absolute'; svg.style.left = '-10px';
    p.setAttribute('d', 'M0 -4C-12 10 -50 4 -50 -36C-50 -70 -18 -90 0 -116C18 -90 50 -70 50 -36C50 4 12 10 0 -4z'); svg.appendChild(p); D.body.appendChild(svg);
    var L = p.getTotalLength(), n = 52, pts = [], i;
    for (i = 0; i < n; i++) {
      var q = L * i / n, a = p.getPointAtLength(q), b = p.getPointAtLength(Math.min(L, q + 0.6)), dx = b.x - a.x, dy = b.y - a.y, m = Math.sqrt(dx * dx + dy * dy) || 1;
      var o = (i > 2 && i < n - 2 && Math.abs(i - n / 2) > 2 && i % 2) ? 6 : 0;
      pts.push((a.x + dy / m * o).toFixed(1) + ' ' + (a.y - dx / m * o).toFixed(1));
    }
    D.body.removeChild(svg);
    return (heartD = 'M' + pts.join('L') + 'z');
  }
  /* leaves([[x, y, angle, scale], ...]): the leaves of the night lantern as it stands at the Pond Corner */
  function leaves(list) {
    return list.map(function (l) {
      return '<g transform="translate(' + l[0] + ' ' + l[1] + ') rotate(' + l[2] + ') scale(' + l[3] + ')"><path d="' + heart() + '" fill="#1d4a22" stroke="#0e2a12" stroke-width="2"/><path d="M0 -2V-108" stroke="#4a7a3a" stroke-width="2.5"/></g>';
    }).join('');
  }

  var sfx = {
    phone: function () { for (var i = 0; i < 2; i++) { ER.tone({ f: 440, dur: 0.35, peak: 0.05, when: i * 0.5 }); ER.tone({ f: 480, dur: 0.35, peak: 0.05, when: i * 0.5 }); } },
    wheel: function () { ER.tone({ type: 'sawtooth', f: 110, f2: 80, dur: 0.3, peak: 0.06, a: 0.04 }); ER.burst({ dur: 0.06, f: 1600, q: 2, peak: 0.08, when: 0.22 }); },
    radio: function () { ER.burst({ type: 'bandpass', f: 1800, q: 0.6, dur: 0.25, peak: 0.08 }); },
    pen: function () { ER.burst({ type: 'highpass', f: 4000, dur: 0.4, peak: 0.05, a: 0.05 }); }
  };
  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, counter: counter, hear: hear, tell: tell, plan: plan, adjacent: adjacent, NODES: NODES, EDGES: EDGES,
    LEGEND: LEGEND, CHART: CHART, sfx: sfx, mins: mins, leaves: leaves };
})();
