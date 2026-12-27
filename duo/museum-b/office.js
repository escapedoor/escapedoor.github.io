/* Nothing Is Missing, part B (Control) - what every room of this part shares.
   OF.card(...)    the card in the top left corner that says what to ask or tell the partner first
   OF.thing(...)   a thing in the scene that answers a click with a line (and a name tag)
   OF.box(...)     a box that opens on the desk: a heading, the thing itself, a line for messages, buttons
   OF.tell(k, v)   tell the guard's screen what Control has DONE (never what Control has read)
   OF.hear(...)    something the guard's screen does: by itself when linked, by a button when not
   OF.mini(...)    the small plan on the wall, with the guard's torch on it as a dot when the screens are linked
   OF.cam(n, s)    the picture from camera n, drawn
   The papers (the night book, the log, the staff list, the instructions, the patrol sheet, the plans) live here, so that
   every room shows the same ones. */
window.OF = (function () {
  'use strict';
  var D = document, cardEl = null, rxEl = null, rx = [];

  function card(parts) {
    if (!cardEl) {
      cardEl = ER.el('div', 'pcard');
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
    ER.$$(sel).forEach(function (n) {
      n.addEventListener('click', function (e) {
        if (busy && busy()) return;
        var t = typeof text === 'function' ? text(n) : text;
        if (word) ER.wordAt(e.clientX, e.clientY, word);
        if (t) ER.say(t);
      });
    });
  }
  /* o = {head, body (node or html), acts: [{id, label, fn}], msg, cls, lock (false: no hint bar), onClose} */
  function box(o) {
    var b = ER.el('div', 'bx' + (o.cls ? ' ' + o.cls : ''));
    b.innerHTML = '<div class="bx-head"></div><div class="bx-body"></div><div class="bx-foot"><p class="pmsg"></p></div>';
    b.querySelector('.bx-head').innerHTML = o.head || '';
    if (typeof o.body === 'string') b.querySelector('.bx-body').innerHTML = o.body; else if (o.body) b.querySelector('.bx-body').appendChild(o.body);
    var foot = b.querySelector('.bx-foot');
    var api = {
      box: b,
      msg: function (t) { b.querySelector('.pmsg').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        ER.$$('button.btn', foot).forEach(function (x) { foot.removeChild(x); });
        (list || []).forEach(function (x) {
          var k = ER.el('button', 'btn', x.label); k.type = 'button'; if (x.id) k.id = x.id;
          k.addEventListener('click', function () { x.fn(api); });
          foot.appendChild(k);
        });
      },
      open: function () { ER.open(o.lock === false ? 'ov-look' : 'ov-lock', b, o.onClose); }
    };
    api.acts(o.acts);
    if (o.msg) api.msg(o.msg);
    return api;
  }

  /* ---------- what goes to the guard's screen, and what comes from it ---------- */
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? 1 : v); }
  function linked() { return !!(window.Link && Link.linked()); }
  function paintRx() {
    if (!rxEl) {
      rxEl = ER.el('div', 'rx'); D.body.appendChild(rxEl);
      if (window.Link) Link.on(paintRx);
      setInterval(paintRx, 2000);
    }
    var open = rx.filter(function (i) { return !i.done && (!i.ready || i.ready()); });
    if (linked() || !open.length) { if (rxEl.style.display !== 'none') rxEl.style.display = 'none'; rxEl.innerHTML = ''; rxEl.removeAttribute('data-k'); return; }
    var keys = open.map(function (i) { return i.key; }).join(',');
    rxEl.style.display = '';
    if (rxEl.getAttribute('data-k') === keys) return;
    rxEl.setAttribute('data-k', keys);
    rxEl.innerHTML = '<h6>Screens not linked? When the guard says so on the radio, press:</h6>';
    open.forEach(function (i) {
      var b = ER.el('button', '', i.label); b.type = 'button'; b.setAttribute('data-h', i.key);
      b.addEventListener('click', function () { i.fire(true); });
      rxEl.appendChild(b);
    });
  }
  function hear(key, label, fn, ready) {
    var it = { key: key, label: label, ready: ready, done: !!ER.flag('h-' + key) };
    it.fire = function (v) { if (it.done) return; it.done = true; ER.flag('h-' + key, 1); fn(v, false); paintRx(); };
    rx.push(it);
    if (it.done) fn(true, true);
    else if (window.Link) Link.when(key, function (v) { it.fire(v); });
    paintRx();
    return it;
  }
  function heard(key) { return !!ER.flag('h-' + key); }
  /* a thing the guard's screen says again and again (the porter's bell): fn each time the count goes up */
  function each(key, fn) {
    if (!window.Link) return;
    Link.on(function () {
      var v = Link.get(key), last = ER.flag('n-' + key) || 0;
      if (typeof v === 'number' && v > last) { ER.flag('n-' + key, v); fn(v); }
    });
  }

  /* ---------- the plans ---------- */
  var T = 'font-family="Barlow Condensed,sans-serif" font-weight="700" fill="#1a3a5a" text-anchor="middle"', K = 'font-family="Kalam,cursive" font-weight="700" fill="#7a3a1a"';
  function gap(x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#e8edf0" stroke-width="6"/>'; }
  function pnt(x, y, n) { return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#1f6a48"/><text x="' + x + '" y="' + (y + 4.5) + '" ' + T + ' font-size="12" fill="#fff">' + n + '</text>'; }
  var PLAN0 = '<rect width="640" height="470" fill="#e8edf0"/><g stroke="#1a3a5a" stroke-width="4" fill="#f5f7f9">' +
    '<rect x="20" y="20" width="180" height="210"/><rect x="20" y="230" width="180" height="210"/><rect x="200" y="20" width="240" height="210"/>' +
    '<rect x="200" y="230" width="240" height="210"/><rect x="440" y="20" width="180" height="230"/><rect x="440" y="250" width="180" height="190"/></g>' +
    '<rect x="262" y="58" width="116" height="40" fill="none" stroke="#5a7a9a" stroke-width="1.5" stroke-dasharray="5 4"/><text x="320" y="82" ' + T + ' font-size="11" fill="#4a6a8a">roof light (zone 4)</text>' +
    gap(300, 20, 340, 20) + gap(228, 20, 252, 20) + gap(440, 100, 440, 140) + gap(200, 100, 200, 130) + gap(300, 230, 340, 230) + gap(295, 440, 345, 440) +
    gap(510, 250, 550, 250) + gap(200, 395, 200, 425) + gap(440, 395, 440, 425) +
    '<path d="M440 395v30M200 395v30" stroke="#8a95a0" stroke-width="2" stroke-dasharray="3 3"/>' +
    '<g stroke="#5a7a9a" stroke-width="1.2">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (206 + i * 15) + ' 236v44M' + (434 - i * 15) + ' 236v44"/>'; }).join('') + '</g>' +
    '<rect x="300" y="236" width="40" height="22" fill="#dfe6ec" stroke="#5a7a9a" stroke-width="1.2"/><text x="320" y="296" ' + T + ' font-size="11" fill="#4a6a8a">stairs up</text>' +
    '<rect x="282" y="332" width="44" height="26" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.5"/><text x="304" y="349" ' + T + ' font-size="10" fill="#4a6a8a">horse</text>' +
    '<rect x="203" y="300" width="22" height="40" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.5"/><text x="214" y="324" ' + T + ' font-size="8" fill="#4a6a8a" transform="rotate(-90 214 320)">GOODS LIFT</text>' +
    '<rect x="415" y="300" width="22" height="40" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.5"/><text x="426" y="324" ' + T + ' font-size="9" fill="#4a6a8a" transform="rotate(-90 426 320)">LIFT</text>' +
    '<rect x="288" y="404" width="64" height="14" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"/><text x="320" y="415" ' + T + ' font-size="9" fill="#4a6a8a">desk</text>' +
    '<rect x="372" y="156" width="34" height="22" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"/><text x="389" y="171" ' + T + ' font-size="10" fill="#4a6a8a">lion</text>' +
    '<g fill="#5a7a9a"><circle cx="250" cy="150" r="6"/><circle cx="320" cy="170" r="6"/><circle cx="260" cy="200" r="5"/></g>' +
    '<path d="M622 50v60M622 130v60M622 210v30" stroke="#7aa8c8" stroke-width="5"/>' +
    '<g fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"><rect x="456" y="282" width="18" height="18"/><rect x="456" y="328" width="18" height="18"/><rect x="456" y="374" width="18" height="18"/>' +
    '<rect x="586" y="282" width="18" height="18"/><rect x="586" y="328" width="18" height="18"/><rect x="586" y="374" width="18" height="18"/></g>' +
    '<g ' + T + ' font-size="11">' + [['A', 465, 295], ['B', 465, 341], ['C', 465, 387], ['D', 595, 295], ['E', 595, 341], ['F', 595, 387]].map(function (c) { return '<text x="' + c[1] + '" y="' + c[2] + '">' + c[0] + '</text>'; }).join('') + '</g>' +
    '<text x="110" y="128" ' + T + ' font-size="17">CAFÉ</text><text x="110" y="338" ' + T + ' font-size="17">SHOP</text><text x="320" y="126" ' + T + ' font-size="15" letter-spacing="1">SCULPTURE COURT</text>' +
    '<text x="320" y="142" ' + T + ' font-size="10" fill="#4a6a8a">glass roof</text><text x="320" y="390" ' + T + ' font-size="16" letter-spacing="1">FRONT HALL</text>' +
    '<text x="530" y="128" ' + T + ' font-size="15" letter-spacing="1">CLOCK GALLERY</text><text x="530" y="342" ' + T + ' font-size="15" letter-spacing="1">SILVER ROOM</text>' +
    '<text x="320" y="13" ' + T + ' font-size="10" fill="#4a6a8a">GARDEN DOOR (zone 3)</text><text x="240" y="40" ' + T + ' font-size="9" fill="#4a6a8a">FIRE DOOR</text><text x="240" y="50" ' + T + ' font-size="9" fill="#4a6a8a">(zone 5)</text>' +
    '<text x="320" y="458" ' + T + ' font-size="11">FRONT DOORS (zone 1) · CASTLE STREET</text><text x="210" y="390" ' + T + ' font-size="8" fill="#4a6a8a" text-anchor="start">shop shutter</text><text x="432" y="390" ' + T + ' font-size="8" fill="#4a6a8a" text-anchor="end">iron gate</text>' +
    '<text x="632" y="140" ' + T + ' font-size="9" fill="#4a6a8a" transform="rotate(90 632 140)">windows</text>' +
    pnt(431, 352, 1) + pnt(389, 145, 4) + pnt(456, 60, 5) + pnt(530, 268, 6) +
    '<g transform="translate(600 452)"><path d="M0 -22l8 20h-16z" fill="#1a3a5a"/><text x="0" y="12" ' + T + ' font-size="12">N</text></g>';
  var ROOMS1 = '<rect x="20" y="20" width="230" height="420"/><rect x="250" y="20" width="370" height="130"/><rect x="250" y="150" width="140" height="290"/>' +
    '<rect x="390" y="150" width="230" height="110"/><rect x="390" y="260" width="230" height="100"/><rect x="390" y="360" width="230" height="80"/>';
  var GAPS1 = [[250, 190, 250, 230], [250, 60, 250, 100], [300, 150, 340, 150], [390, 290, 390, 320], [560, 360, 590, 360], [390, 190, 390, 220], [280, 440, 360, 440]];
  var PLAN1 = '<rect width="640" height="470" fill="#e8edf0"/><g stroke="#1a3a5a" stroke-width="4" fill="#f5f7f9">' + ROOMS1 + '</g>' +
    GAPS1.map(function (g) { return gap(g[0], g[1], g[2], g[3]); }).join('') +
    '<g stroke="#5a7a9a" stroke-width="1.2">' + [0, 1, 2, 3, 4].map(function (i) { return '<path d="M' + (410 + i * 40) + ' 368v64"/>'; }).join('') + '</g>' +
    '<rect x="70" y="200" width="30" height="90" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"/><text x="85" y="250" ' + T + ' font-size="10" fill="#4a6a8a" transform="rotate(-90 85 246)">sofa</text>' +
    '<rect x="120" y="40" width="100" height="40" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"/><text x="170" y="64" ' + T + ' font-size="10" fill="#4a6a8a">map chests</text>' +
    '<rect x="330" y="60" width="200" height="40" fill="#cfd6dc" stroke="#5a7a9a" stroke-width="1.2"/><text x="430" y="84" ' + T + ' font-size="10" fill="#4a6a8a">long table</text>' +
    '<path d="M450 20h90" stroke="#7aa8c8" stroke-width="5"/>' +
    '<text x="135" y="330" ' + T + ' font-size="16" letter-spacing="1">MAP ROOM</text><text x="505" y="315" ' + T + ' font-size="14">STAFF KITCHEN</text><text x="505" y="406" ' + T + ' font-size="11">BACK STAIRS · down to the staff door</text>' +
    '<text x="560" y="128" ' + T + ' font-size="16" letter-spacing="1">LIBRARY</text><text x="320" y="300" ' + T + ' font-size="14" transform="rotate(-90 320 300)">LANDING</text><text x="505" y="210" ' + T + ' font-size="13">EDUCATION ROOM</text>' +
    '<text x="320" y="458" ' + T + ' font-size="11">from the grand stairs (glass stair doors)</text><text x="495" y="14" ' + T + ' font-size="9" fill="#4a6a8a">window</text>' +
    '<g transform="translate(600 452)"><path d="M0 -22l8 20h-16z" fill="#1a3a5a"/><text x="0" y="12" ' + T + ' font-size="12">N</text></g>';
  var PLAN_OLD = '<rect width="640" height="470" fill="#efe3c4"/><g stroke="#5a3e1e" stroke-width="3" fill="#f6ecd2">' + ROOMS1 + '</g>' +
    '<g stroke="#efe3c4" stroke-width="5">' + GAPS1.map(function (g) { return '<path d="M' + g[0] + ' ' + g[1] + 'L' + g[2] + ' ' + g[3] + '"/>'; }).join('') + '</g>' +
    '<rect x="243" y="158" width="14" height="20" fill="#b8432a"/><path d="M257 168h50" stroke="#b8432a" stroke-width="2"/><text x="310" y="172" ' + K + ' font-size="13">folio hatch</text>' +
    '<g font-family="Fraunces,serif" fill="#5a3e1e" text-anchor="middle"><text x="135" y="324" font-size="15" font-weight="700">MAP ROOM</text><text x="135" y="342" font-size="10">(readers not admitted)</text>' +
    '<text x="505" y="315" font-size="13">TEA ROOM</text><text x="560" y="128" font-size="15" font-weight="700">LIBRARY</text><text x="505" y="210" font-size="13">COMMITTEE ROOM</text>' +
    '<text x="320" y="300" font-size="13" transform="rotate(-90 320 300)">LANDING</text><text x="505" y="406" font-size="10">BACK STAIRS</text></g>' +
    '<text x="300" y="196" ' + K + ' font-size="12">Maps are passed</text><text x="300" y="210" ' + K + ' font-size="12">out to readers</text><text x="300" y="224" ' + K + ' font-size="12">through the hatch,</text><text x="300" y="238" ' + K + ' font-size="12">beside the door.</text>' +
    '<text x="20" y="462" font-family="Fraunces,serif" font-size="11" fill="#5a3e1e">COLVERTON MUSEUM · FIRST FLOOR · DRAWN 1931 · NORTH AT THE TOP</text>';
  function planSvg(inner) { return '<svg viewBox="0 0 640 470" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>'; }
  var PLAN_DOC = '<h4>Colverton City Museum · the ground floor</h4>' + planSvg(PLAN0) +
    '<p>Drawn in 1998, brought up to date in 2024. North is at the top. The front doors are on the south side, in Castle Street. The green circles are the patrol points of tonight&rsquo;s round.</p>';
  var PLAN1_DOC = '<h4>Colverton City Museum · the first floor</h4>' + planSvg(PLAN1) +
    '<p>North is at the top. The grand stairs come up at the south end of the landing, through glass doors. The Map Room has two doors: one to the landing, and one into the Library. The back stairs go down from the Staff Kitchen to the staff door, next to Control.</p>';
  var PLAN_OLD_DOC = '<h4>A plan from the bottom of the plan chest</h4>' + planSvg(PLAN_OLD) +
    '<p>The first floor in 1931, in brown ink, when the Map Room was for the staff only and its maps were passed out to readers through a hatch in the landing wall, between the Map Room door and the corner by the Library. Some of the rooms have new names now; the walls have not moved. The hatch is not on the new plan.</p>';

  /* the small plan on the wall: the guard's torch as a dot, or a pin put in by hand */
  var MAPS = {
    hall: [0, function (x, y) { return [200 + 240 * x / 1600, 430 - 190 * cl((900 - y) / 500)]; }],
    court: [0, function (x, y) { return [200 + 240 * x / 1600, 225 - 200 * cl((900 - y) / 500)]; }],
    clocks: [0, function (x, y) { return [620 - 180 * x / 1600, 30 + 210 * cl((900 - y) / 500)]; }],
    silver: [0, function (x, y) { return [620 - 180 * x / 1600, 260 + 170 * cl((900 - y) / 500)]; }],
    landing: [1, function (x, y) { return [254 + 132 * x / 1600, 430 - 270 * cl((900 - y) / 500)]; }],
    steps: [0, function (x, y) { return [200 + 240 * x / 1600, 430 - 190 * cl((900 - y) / 500)]; }]
  };
  function cl(v) { return Math.max(0, Math.min(1, v)); }
  function mini(sel, floor, room) {
    var g = ER.$(sel); if (!g) return;
    g.innerHTML = (floor ? PLAN1 : PLAN0) + '<circle class="pin" r="9" cx="-50" cy="-50" fill="#c9372c" stroke="#fff" stroke-width="2"/><g class="dot" opacity="0"><circle r="22" fill="#ffd25a" opacity=".35"/><circle r="9" fill="#ffd25a" stroke="#7a4a00" stroke-width="2"/></g>';
    var dot = g.querySelector('.dot'), pin = g.querySelector('.pin');
    g.addEventListener('click', function (e) {
      if (ER.isOpen()) return;
      var svg = g.ownerSVGElement, p = ER.pt(svg, e), m = g.getScreenCTM().inverse(), q = svg.createSVGPoint();
      q.x = e.clientX; q.y = e.clientY; q = q.matrixTransform(m);
      pin.setAttribute('cx', q.x.toFixed(0)); pin.setAttribute('cy', q.y.toFixed(0));
      ER.say('You put a red pin where you think the guard is. The guard is the only one who really knows.');
      void p;
    });
    if (!window.Link) return;
    Link.on(function () {
      var t = Link.get('torch'), mp = t && MAPS[t.r];
      if (!mp || mp[0] !== floor || (room && t.r !== room)) { dot.setAttribute('opacity', '0'); return; }
      var q = mp[1](t.x, t.y);
      dot.setAttribute('transform', 'translate(' + q[0].toFixed(0) + ' ' + q[1].toFixed(0) + ')'); dot.setAttribute('opacity', '1');
    });
  }

  /* ---------- the cameras: s = {time, hall (lights on), torch ('L'|'R'), rec5, rec6 (still playing the old pictures), lit5, cases} ---------- */
  function tag(n, s, extra) {
    return '<rect x="0" y="0" width="320" height="180" fill="none" stroke="#000" stroke-width="2"/><text x="8" y="16" font-family="Space Mono,monospace" font-weight="700" font-size="12" fill="#f4f4f4">CAM ' + n + '</text>' +
      '<text x="312" y="16" font-family="Space Mono,monospace" font-size="11" fill="#f4f4f4" text-anchor="end">12-11-26 ' + (s.time || '22:03') + '</text>' +
      '<circle cx="306" cy="170" r="4" fill="#e04a3a"/><text x="298" y="174" font-family="Space Mono,monospace" font-size="10" fill="#f4f4f4" text-anchor="end">LIVE</text>' + (extra || '');
  }
  function wrap(n, s, body, ir) { return '<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" data-cam="' + n + '"><g' + (ir ? ' style="filter:grayscale(1) brightness(.62) contrast(1.15)"' : '') + '>' + body + '</g>' + tag(n, s) + '</svg>'; }
  var CAM = {
    1: function (s) {      /* the Front Hall's east wall, from high in the north-west corner */
      var b = '<rect width="320" height="180" fill="#3c3832"/><polygon points="0,180 0,90 170,40 320,70 320,180" fill="#57534c"/><polygon points="170,40 320,0 320,70" fill="#4a463e"/>' +
        '<polygon points="200,46 238,36 238,92 200,96" fill="#5a3e26" stroke="#c9a94e" stroke-width="2"/><path d="M219 41v53" stroke="#c9a94e" stroke-width="1.5"/>' +
        '<circle cx="256" cy="72" r="3.5" fill="#b8963e"/><circle cx="256" cy="92" r="3" fill="#c9a94e"/>' +
        '<polygon points="270,50 304,42 304,80 270,84" fill="#2a63a6"/><rect x="284" y="96" width="9" height="20" rx="3" fill="#c42a20"/>' +
        '<path d="M30 180q10 -50 40 -60q40 -10 60 10q10 20 0 50z" fill="#4a3c28"/><rect x="20" y="150" width="130" height="30" fill="#7a7468"/>';
      if (s.torch === 'R') b += '<circle cx="262" cy="80" r="30" fill="#fff6c8" opacity=".45"/>';
      return wrap(1, s, b, !s.hall);
    },
    2: function (s) {      /* the west wall, from high in the north-east corner */
      var b = '<rect width="320" height="180" fill="#3c3832"/><polygon points="320,180 320,90 150,40 0,70 0,180" fill="#57534c"/><polygon points="150,40 0,0 0,70" fill="#4a463e"/>' +
        '<polygon points="120,46 82,36 82,92 120,96" fill="#6a6c70" stroke="#3a3b3e" stroke-width="2"/><path d="M101 41v53" stroke="#3a3b3e" stroke-width="2"/><polygon points="88,30 116,36 116,41 88,35" fill="#e2c94a"/>' +
        '<circle cx="64" cy="72" r="3.5" fill="#b8963e"/><circle cx="64" cy="92" r="3" fill="#a8893a"/>' +
        '<polygon points="50,50 16,42 16,80 50,84" fill="#2a63a6"/><polygon points="12,98 52,104 52,110 12,104" fill="#5a3e22"/><path d="M16 104v12M48 110v10" stroke="#3a2814" stroke-width="3"/>' +
        '<path d="M290 180q-10 -50 -40 -60q-40 -10 -60 10q-10 20 0 50z" fill="#4a3c28"/><rect x="170" y="150" width="130" height="30" fill="#7a7468"/>';
      if (s.torch === 'L') b += '<circle cx="58" cy="80" r="30" fill="#fff6c8" opacity=".45"/>';
      return wrap(2, s, b, !s.hall);
    },
    3: function (s) {
      var b = '<rect width="320" height="180" fill="#101012"/>', i;
      for (i = 0; i < 160; i++) b += '<rect x="' + ((i * 97) % 320) + '" y="' + ((i * 53) % 180) + '" width="' + (2 + i % 5) + '" height="2" fill="#' + (i % 3 ? '555' : '999') + '"/>';
      b += '<rect x="96" y="76" width="128" height="28" fill="#000"/><text x="160" y="96" font-family="Space Mono,monospace" font-weight="700" font-size="15" fill="#e8e8e8" text-anchor="middle">NO SIGNAL</text>';
      return '<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg" data-cam="3">' + b + '<text x="8" y="16" font-family="Space Mono,monospace" font-weight="700" font-size="12" fill="#f4f4f4">CAM 3</text></svg>';
    },
    4: function (s) {      /* the Sculpture Court, from high above the hall doors */
      var b = '<rect width="320" height="180" fill="#2a3036"/><polygon points="40,180 100,30 220,30 280,180" fill="#4a5258"/><rect x="146" y="22" width="28" height="18" fill="#141a20" stroke="#8a9298" stroke-width="2"/>' +
        '<ellipse cx="200" cy="80" rx="18" ry="9" fill="#d8d6cf"/><ellipse cx="120" cy="100" rx="10" ry="10" fill="#e4e2dc"/><ellipse cx="170" cy="130" rx="12" ry="12" fill="#e4e2dc"/>' +
        '<g stroke="#9fb2c2" stroke-width="1" opacity=".5"><path d="M30 0l-10 40M80 10l-10 40M140 0l-10 40M210 20l-10 40M270 0l-10 40M300 60l-10 40M60 90l-10 40"/></g>';
      return wrap(4, s, b, !s.court);
    },
    5: function (s) {      /* the Clock Gallery, from high at its north end */
      var b;
      if (s.rec5) {
        b = '<rect width="320" height="180" fill="#d8c8a2"/><polygon points="0,180 110,60 210,60 320,180" fill="#8a6a46"/><polygon points="0,0 110,60 110,0" fill="#efe2c4"/><polygon points="320,0 210,60 210,0" fill="#e6d8b8"/>' +
          '<rect x="128" y="30" width="64" height="40" fill="#efe2c4"/><circle cx="160" cy="38" r="14" fill="#fbf7ec" stroke="#2a2418" stroke-width="2"/>' +
          '<path d="M160 38l4.6 6.6" stroke="#2a2418" stroke-width="2.6"/><path d="M160 38l-10.4 -6" stroke="#2a2418" stroke-width="1.8"/>' +
          '<g fill="#5a3e22">' + [0, 1, 2, 3].map(function (i) { return '<rect x="' + (232 + i * 20) + '" y="' + (60 + i * 18) + '" width="12" height="' + (40 + i * 10) + '"/>'; }).join('') + '</g>' +
          '<g fill="#4f5f8f" opacity=".8">' + [0, 1, 2].map(function (i) { return '<polygon points="' + (14 + i * 30) + ',' + (40 + i * 8) + ' ' + (36 + i * 30) + ',' + (50 + i * 8) + ' ' + (36 + i * 30) + ',' + (110 + i * 6) + ' ' + (14 + i * 30) + ',' + (110 + i * 6) + '"/>'; }).join('') + '</g>' +
          '<rect x="130" y="120" width="70" height="10" fill="#5a3e22"/><path d="M180 116l30 -14" stroke="#c42a20" stroke-width="5" stroke-linecap="round"/><path d="M207 101q6 2 4 8" stroke="#c42a20" stroke-width="2" fill="none"/>';
        return wrap(5, s, b, false);
      }
      b = '<rect width="320" height="180" fill="#2a241c"/><polygon points="0,180 110,60 210,60 320,180" fill="#3a2e20"/><rect x="128" y="30" width="64" height="40" fill="#3a3226"/><circle cx="160" cy="38" r="14" fill="#5a5444"/>' +
        '<g fill="#2a1e12">' + [0, 1, 2, 3].map(function (i) { return '<rect x="' + (232 + i * 20) + '" y="' + (60 + i * 18) + '" width="12" height="' + (40 + i * 10) + '"/>'; }).join('') + '</g><rect x="130" y="120" width="70" height="10" fill="#2a1e12"/>';
      return wrap(5, s, b, !s.lit5);
    },
    6: function (s) {      /* the Silver Room, from high over its north door */
      var b, i, lit = s.rec6 || s.cases;
      b = '<rect width="320" height="180" fill="' + (s.rec6 ? '#2c3a6a' : '#121726') + '"/><polygon points="0,180 90,70 230,70 320,180" fill="' + (s.rec6 ? '#3a4a7a' : '#161c2c') + '"/>';
      for (i = 0; i < 3; i++) {
        b += '<rect x="' + (60 + i * 22) + '" y="' + (150 - i * 32) + '" width="' + (26 - i * 4) + '" height="' + (22 - i * 4) + '" fill="' + (lit ? '#dfe8ff' : '#2a3040') + '" opacity="' + (lit ? 0.85 : 1) + '"/>';
        b += '<rect x="' + (234 - i * 22) + '" y="' + (150 - i * 32) + '" width="' + (26 - i * 4) + '" height="' + (22 - i * 4) + '" fill="' + (lit ? '#dfe8ff' : '#2a3040') + '" opacity="' + (lit ? 0.85 : 1) + '"/>';
      }
      if (s.rec6) b += '<rect x="151" y="56" width="18" height="20" fill="#5a3e22"/><path d="M149 56q11 -11 22 0v11h-22z" fill="#3a8a4a"/>';
      return wrap(6, s, b, !lit);
    },
    7: function (s) {      /* the first-floor landing, from over the stair doors, looking north */
      var b = '<rect width="320" height="180" fill="#2a1a1a"/><polygon points="80,180 130,40 190,40 240,180" fill="#5a2a2a"/><rect x="140" y="20" width="40" height="30" fill="#1a1a22" stroke="#7a6a5a" stroke-width="2"/>' +
        '<polygon points="60,60 100,70 100,130 60,140" fill="#3a2414" stroke="#7a5a3a" stroke-width="2"/><polygon points="20,90 46,98 46,150 20,160" fill="#3a2a1e"/><polygon points="270,70 240,76 240,130 270,136" fill="#3a2a1e"/>';
      return wrap(7, s, b, true);
    },
    8: function (s) {      /* the yard, outside, in the rain */
      var b = '<rect width="320" height="180" fill="#1c2026"/><rect y="110" width="320" height="70" fill="#2a2e34"/><g stroke="#4a5058" stroke-width="5">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return '<path d="M' + (120 + i * 12) + ' 50v60"/>'; }).join('') + '</g>' +
        '<path d="M116 50h92M116 80h92" stroke="#4a5058" stroke-width="4"/><circle cx="270" cy="30" r="10" fill="#ffcf7a" opacity=".8"/><path d="M270 40v70" stroke="#333" stroke-width="3"/>' +
        '<ellipse cx="80" cy="150" rx="40" ry="6" fill="#5a6470" opacity=".7"/><g stroke="#9fb2c2" stroke-width="1" opacity=".6"><path d="M20 0l-8 30M70 20l-8 30M130 0l-8 30M190 30l-8 30M250 10l-8 30M300 40l-8 30M40 80l-8 30M160 100l-8 30M230 90l-8 30"/></g>';
      return wrap(8, s, b, true);
    },
    9: function (s) {      /* the basement corridor, by the staff door */
      var b = '<rect width="320" height="180" fill="#c9cfc8"/><polygon points="0,180 120,80 200,80 320,180" fill="#8a9088"/><rect x="132" y="40" width="56" height="62" fill="#3a5a4a" stroke="#222" stroke-width="2"/>' +
        '<rect x="60" y="0" width="200" height="8" fill="#f4f8f0"/><polygon points="20,60 60,72 60,150 20,170" fill="#4a5a52"/><text x="40" y="58" font-family="Barlow Condensed,sans-serif" font-size="9" fill="#222" text-anchor="middle">CONTROL</text>';
      return wrap(9, s, b, false);
    }
  };
  var CAMWHAT = { 3: 'No picture at all.' };
  function cam(n, s) { return CAM[n](s || {}); }

  /* ---------- papers ---------- */
  var BOOK = '<h4>The night book · Thursday 12 November 2026</h4>' +
    '<p>To night Control, from Arlo (evening):</p>' +
    '<p>Quiet day, except for two things. ONE. The engineer from Bastion Security, Mr C. Dwyer, was here from five past two till about half past five, for camera 6 (the flicker). He says it&rsquo;s fixed. He changed some cables, and the names have come off the camera screens. He says he&rsquo;ll be back on Monday to put them on again. Sorry. He had his own code for the panel today: code 9. He went out by the garden door at half past five with his ladder. Easier than the stairs, he said.</p>' +
    '<p>TWO. Dunbar Street Primary were in the Silver Room this afternoon, thirty of them. Somebody swapped two of the labels round (the owl and the fox) for a joke. Dr B will put them right in the morning. Nobody else opens the cases.</p>' +
    '<p>It started raining at 21.30, just as I locked the yard gates. I&rsquo;m soaked. Last round done (Point 4 at 21.34), everything set at 21.38. Library window still stuck open a crack: the heating man is coming on Friday. Off home. A.C.</p>' +
    '<p class="sig">And underneath, in green ink: Code 9 is for TODAY ONLY. A new guard is on the night round tonight: be kind. A.B.</p>';
  var LOG = '<h4>PANEL PRINTER · THU 12 NOV 2026</h4>' +
    '<p>14:05     STAFF DOOR     VISITOR IN: C. DWYER, BASTION SECURITY\n15:12     SILVER ROOM CASES     TEST MODE ON (CODE 9)\n16:58     STAFF DOOR     OUT (CARD 2)\n17:00     MUSEUM CLOSED TO VISITORS\n' +
    '17:28     ZONE 3 GARDEN DOOR     OPENED (CODE 9)\n17:29     ZONE 3 GARDEN DOOR     CLOSED\n18:02     STAFF DOOR     IN (CARD 21)\n20:28     STAFF DOOR     OUT (CARD 21)\n' +
    '21:34     PATROL POINT 4 (COURT)     CARD 7\n21:38     ALL ZONES SET (CODE 7)\n21:41     STAFF DOOR     OUT (CARD 7)\n' +
    '<span class="hl">21:47:06  ZONE 3 GARDEN DOOR     ALARM\n21:47:41  ALARM STOPPED (CODE 9, KEYPAD 3)\n21:47:44  ZONES 3, 4, 5 ISOLATED (CODE 9)\n21:47:50  ALL ZONES UNSET (CODE 9)</span>\n' +
    '21:56     STAFF DOOR     IN (CARD 14)\n21:56     STAFF DOOR     IN (CARD 15)</p>';
  var STAFF = '<h4>Staff cards and panel codes · night copy</h4><table><tr><th>Card / code</th><th>Who</th><th>Notes</th></tr>' +
    '<tr><td>2</td><td>Dr Ailsa Bancroft, Director</td><td>has the keys to the cases</td></tr>' +
    '<tr><td>7</td><td>Arlo Chisholm, evening guard</td><td>14.00 to 21.45</td></tr>' +
    '<tr><td>14</td><td>Night Control</td><td class="pen">that&rsquo;s you</td></tr>' +
    '<tr><td>15</td><td>Night patrol (guard)</td><td class="pen">new: first night</td></tr>' +
    '<tr><td>21</td><td>Mrs Delyth Apsley, cleaning</td><td>18.00 to 20.30</td></tr>' +
    '<tr><td>9</td><td>Bastion Security engineer</td><td>code for the panel, Thursday 12 November only</td></tr></table>' +
    '<p><b>Uniform.</b> All guards wear the museum&rsquo;s black boots. The soles have <b>bars</b> straight across, and a <b>round</b> heel.</p>';
  var RULES = '<h4>Night Control · instructions</h4>' +
    '<p>1. Keep the guard where a camera can see them.</p>' +
    '<p>2. After the evening round, set the alarm zones again. SET every door and window zone that is shut. Never set a zone that is open: the panel will ring for the police. Never set a movement zone where somebody is walking.</p>' +
    '<p>3. The guard walks the ground floor first. Nobody goes up to the first floor before 23.00.</p>' +
    '<p>4. An ISOLATED zone cannot be seen by the panel at all. Ask the guard.</p>' +
    '<p>5. The lights in the Clock Gallery come on by themselves when somebody walks in (there is a movement sensor), and go off after ten minutes.</p>' +
    '<p>6. Be sure before you ring the police. They do not come out for a pigeon.</p>';
  var SHEET = '<h4>Patrol sheet · Thursday night round</h4><table><tr><th>Point</th><th>Where</th><th>Done</th></tr>' +
    '<tr><td>1</td><td>FRONT HALL. On the east wall, between the lift and the exhibition poster, at the height of your shoulder. (The brass button under it, at knee height, is the porter&rsquo;s old bell. It still rings in Control. Please do not.)</td><td class="p1"></td></tr>' +
    '<tr><td>4</td><td>SCULPTURE COURT. On the lion&rsquo;s plinth, on the side facing the garden door.</td><td></td></tr>' +
    '<tr><td>5</td><td>CLOCK GALLERY. On the wall by the doorway from the court.</td><td></td></tr>' +
    '<tr><td>6</td><td>SILVER ROOM. On the frame of the north door.</td><td></td></tr>' +
    '<tr><td>7&ndash;8</td><td>FIRST FLOOR. Not before 23.00.</td><td></td></tr></table>' +
    '<p>Point 9 (on the west wall of the hall) is on the morning round only.</p>';

  function read(html, cls, id, title, kind, done) { ER.read({ html: html, cls: cls, clue: { id: id, title: title, kind: kind }, done: done }); }
  var papers = {
    book: function (done) { read(BOOK, 'book', 'book', 'The night book', 'On the desk', done); },
    log: function (done) { read(LOG, 'print', 'log', 'The panel printer', 'Torn off the printer', done); },
    staff: function (done) { read(STAFF, 'sheet', 'staff', 'Staff cards and codes', 'Pinned by the panel', done); },
    rules: function (done) { read(RULES, 'sheet', 'rules', 'Night Control: instructions', 'Pinned by the panel', done); },
    sheet: function (done) { read(SHEET, 'sheet', 'sheet', 'The patrol sheet', 'On the clipboard', done); },
    plan: function (done) { read(PLAN_DOC, 'plan', 'plan0', 'Plan of the ground floor', 'Pinned on the wall', done); },
    plan1: function (done) { read(PLAN1_DOC, 'plan', 'plan1', 'Plan of the first floor', 'Pinned on the wall', done); },
    old: function (done) { read(PLAN_OLD_DOC, 'plan old', 'plan31', 'The first floor in 1931', 'From the plan chest', done); }
  };

  var sfx = {
    radio: function () { ER.burst({ type: 'highpass', f: 2200, dur: 0.18, peak: 0.08, a: 0.01 }); ER.tone({ type: 'square', f: 1400, dur: 0.05, peak: 0.03, when: 0.16 }); },
    key: function () { ER.tone({ f: 1500, dur: 0.06, peak: 0.05, type: 'square' }); },
    sw: function () { ER.burst({ dur: 0.03, f: 2400, q: 3, peak: 0.16 }); ER.tone({ f: 140, dur: 0.06, peak: 0.08 }); },
    beeps: function (n) { for (var i = 0; i < n; i++) ER.tone({ f: 1900, dur: 0.09, peak: 0.06, type: 'square', when: i * 0.16 }); },
    ring: function () { ER.sfx.bell(); setTimeout(ER.sfx.bell, 420); setTimeout(ER.sfx.bell, 840); },
    phone: function () { [0, 0.5].forEach(function (w) { ER.tone({ f: 440, dur: 0.35, peak: 0.05, when: w }); ER.tone({ f: 480, dur: 0.35, peak: 0.05, when: w }); }); }
  };
  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, box: box, tell: tell, hear: hear, heard: heard, each: each, linked: linked, mini: mini, cam: cam, CAMWHAT: CAMWHAT,
    papers: papers, BOOK: BOOK, LOG: LOG, STAFF: STAFF, RULES: RULES, SHEET: SHEET, PLAN0: PLAN0, PLAN1: PLAN1, planSvg: planSvg, sfx: sfx, mins: mins };
})();
