/* Home Before Dark, part A (the pilot) - what every room of this part shares.
   FL.card(...)      the card in the top left corner that says what to tell or ask the partner first
   FL.thing(...)     a thing in the scene that answers a click with a line (and a name tag)
   FL.look(...)      a close look at one thing, with buttons
   FL.counter(...)   a knob: a window with a value and two arrows (never an <input>)
   FL.cockpit(...)   draws the windscreen frame, the compass and the instrument panel into the scene; FL.show(...) moves the needles
   FL.knee(...)      the kneeboard on your leg: its pages go into the notebook as they are read
   FL.rx(...)        a line heard on the radio
   FL.looks(...)     the names of the things in the cockpit, for the partner's tag ("looking at the compass"), plus the room's own
   FL.count / FL.once   what the partner's screen has done (linked screens), heard once or each time it happens again
   The instruments are drawn, never written as numbers in the text: reading them is part of the job. */
window.FL = (function () {
  'use strict';
  var D = document, cardEl = null;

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
    var n = ER.$(sel); if (!n) return;
    n.addEventListener('click', function (e) {
      if (busy && busy()) return;
      var t = typeof text === 'function' ? text() : text;
      if (word) ER.wordAt(e.clientX, e.clientY, word);
      if (t) ER.say(t);
    });
  }

  /* o = {kicker, title, pic, text, acts: [{id, label, fn(api), cls}], msg, lock (false = a plain look), onClose} */
  function look(o) {
    var box = ER.el('div', 'lk'), api;
    box.innerHTML = '<div class="lk-pic"></div><div class="lk-body"><h5><small></small></h5><div class="lk-text"></div><p class="lk-msg"></p><div class="lk-acts"></div></div>';
    box.querySelector('.lk-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.lk-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.lk-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.lk-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.lk-text').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        var a = box.querySelector('.lk-acts'); a.innerHTML = '';
        (list || []).forEach(function (x) {
          var b = ER.el('button', 'btn' + (x.cls ? ' ' + x.cls : ''), x.label); b.type = 'button';
          if (x.id) b.id = x.id;
          b.addEventListener('click', function () { x.fn(api); });
          a.appendChild(b);
        });
      }
    };
    api.acts(o.acts);
    if (o.msg) api.msg(o.msg);
    ER.open(o.lock === false ? 'ov-look' : 'ov-lock', box, o.onClose);
    return api;
  }

  /* a knob: vals is the list of values it can show, in order; o = {id, change(v), wide} */
  function counter(vals, start, o) {
    o = o || {};
    var i = Math.max(0, vals.indexOf(start)), el = ER.el('span', 'ctr' + (o.wide ? ' wide' : ''), '<button type="button" class="dn">&#9664;</button><b></b><button type="button" class="up">&#9654;</button>');
    if (o.id) { el.id = o.id; el.querySelector('.up').id = o.id + '-up'; el.querySelector('.dn').id = o.id + '-dn'; }
    function paint() { el.querySelector('b').textContent = vals[i]; }
    function step(d) { i = (i + d + vals.length) % vals.length; paint(); ER.sfx.tick(0.6); if (o.change) o.change(vals[i]); }
    el.querySelector('.up').addEventListener('click', function () { step(1); });
    el.querySelector('.dn').addEventListener('click', function () { step(-1); });
    paint();
    return { el: el, value: function () { return vals[i]; }, set: function (v) { var j = vals.indexOf(v); if (j >= 0) { i = j; paint(); } } };
  }
  function range(a, b, st, pad) { var out = [], v; for (v = a; v <= b; v += st) out.push(pad ? ('000' + v).slice(-pad) : String(v)); return out; }

  /* ---------- the instruments (each in a 200 x 200 box) ---------- */
  var P = function (a, r) { a = a * Math.PI / 180; return [(100 + r * Math.sin(a)).toFixed(1), (100 - r * Math.cos(a)).toFixed(1)]; };
  function bezel(face) { return '<circle cx="100" cy="100" r="99" fill="#0c0d10"/><circle cx="100" cy="100" r="92" fill="' + (face || '#17191d') + '" stroke="#2c2f35" stroke-width="3"/>'; }
  function tick(a, r1, r2, w, c) { var p = P(a, r1), q = P(a, r2); return '<path d="M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] + '" stroke="' + (c || '#eee') + '" stroke-width="' + w + '"/>'; }
  function txt(x, y, s, size, c, extra) { return '<text x="' + x + '" y="' + y + '" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="' + size + '" fill="' + (c || '#eee') + '" text-anchor="middle"' + (extra || '') + '>' + s + '</text>'; }
  function needle(a, len, w, c) { return '<g transform="rotate(' + a.toFixed(1) + ' 100 100)"><path d="M100 ' + (100 + len * 0.2) + 'V' + (100 - len) + '" stroke="' + (c || '#f4f4f0') + '" stroke-width="' + w + '" stroke-linecap="round"/></g>'; }
  function arc(a1, a2, r, c, w) { var p = P(a1, r), q = P(a2, r); return '<path d="M' + p[0] + ' ' + p[1] + 'A' + r + ' ' + r + ' 0 ' + (a2 - a1 > 180 ? 1 : 0) + ' 1 ' + q[0] + ' ' + q[1] + '" stroke="' + c + '" stroke-width="' + w + '" fill="none"/>'; }

  function asi(kt) {
    function A(v) { return -150 + (v - 30) * 300 / 140; }
    var s = bezel(), v;
    s += arc(A(42), A(85), 80, '#f1f1ea', 6) + arc(A(48), A(110), 73, '#3fae5a', 7) + arc(A(110), A(149), 73, '#e2c234', 7) + tick(A(149), 66, 86, 4, '#d8402c');
    for (v = 40; v <= 160; v += 10) { s += tick(A(v), v % 20 ? 76 : 70, 86, v % 20 ? 1.5 : 3); if (!(v % 20)) { var p = P(A(v), 54); s += txt(p[0], +p[1] + 6, v, 17); } }
    return s + txt(100, 132, 'KNOTS', 12, '#aaa', ' letter-spacing="2"') + needle(A(kt), 78, 4) + '<circle cx="100" cy="100" r="7" fill="#333"/>';
  }
  function ai(bank) {
    var s = '<defs><clipPath id="aiC' + (bank | 0) + '"><circle cx="100" cy="100" r="90"/></clipPath></defs>' + bezel('#1b1d21') +
      '<g clip-path="url(#aiC' + (bank | 0) + ')"><g transform="rotate(' + (-bank) + ' 100 100)"><rect x="-60" y="-60" width="320" height="162" fill="#3d7fc0"/><rect x="-60" y="102" width="320" height="160" fill="#7a5130"/><path d="M-60 102H260" stroke="#fff" stroke-width="2.5"/>' +
      '<path d="M84 82h32M88 62h24M84 122h32M88 142h24" stroke="#fff" stroke-width="2"/></g></g>';
    [-60, -30, -20, -10, 0, 10, 20, 30, 60].forEach(function (a) { s += tick(a, 80, a % 30 ? 86 : 90, a ? 2 : 4, a ? '#fff' : '#f2c94c'); });
    return s + '<path d="M50 102h34l8 10 8 -10 8 10 8 -10h34" stroke="#f2a33a" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="100" cy="102" r="4" fill="#f2a33a"/>';
  }
  function alt(ind, qnh) {
    var s = bezel(), i;
    for (i = 0; i < 50; i++) s += tick(i * 7.2, i % 5 ? 79 : 72, 87, i % 5 ? 1.4 : 3);
    for (i = 0; i < 10; i++) { var p = P(i * 36, 58); s += txt(p[0], +p[1] + 8, i, 22); }
    s += '<rect x="122" y="90" width="50" height="22" rx="2" fill="#050505" stroke="#555"/><text x="147" y="107" font-family="Space Mono,monospace" font-weight="700" font-size="15" fill="#f4f0e0" text-anchor="middle">' + qnh + '</text>';
    s += txt(100, 136, 'ALT', 13, '#aaa', ' letter-spacing="3"') + txt(100, 78, '100 FEET', 10, '#aaa', ' letter-spacing="1"');
    s += needle((ind / 10000) * 360, 46, 9) + needle(((ind % 1000) / 1000) * 360, 78, 4.5);
    return s + '<circle cx="100" cy="100" r="7" fill="#333"/>';
  }
  var CARD = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' };
  function di(cardV, bug) {
    var s = bezel(), i, g = '';
    for (i = 0; i < 72; i++) g += tick(i * 5, i % 2 ? 80 : 74, 88, i % 6 ? 1.5 : 3);
    for (i = 0; i < 360; i += 30) { var p = P(i, 60); g += '<text x="' + p[0] + '" y="' + (+p[1] + 8) + '" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="22" fill="' + (CARD[i] ? '#ffd98a' : '#eee') + '" text-anchor="middle" transform="rotate(' + i + ' ' + p[0] + ' ' + (+p[1] + 0) + ')">' + (CARD[i] || i / 10) + '</text>'; }
    s += '<g transform="rotate(' + (-cardV).toFixed(1) + ' 100 100)">' + g + '</g>';
    s += '<g transform="rotate(' + (bug - cardV).toFixed(1) + ' 100 100)"><path d="M92 9h16v8l-8 6 -8 -6z" fill="#ff8a3a"/></g>';
    s += '<path d="M100 14l-7 -9h14z" fill="#fff"/><path d="M100 70v52M80 92h40M90 120h20" stroke="#ff8a3a" stroke-width="5" stroke-linecap="round"/>';
    s += '<circle cx="20" cy="182" r="15" fill="#2b2e33" stroke="#555"/><circle cx="180" cy="182" r="15" fill="#2b2e33" stroke="#555"/>' + txt(20, 186, 'PUSH', 9, '#ccc') + txt(180, 186, 'HDG', 9, '#ff8a3a');
    return s;
  }
  /* the magnetic compass: you look at the back of its card, so the numbers grow to the LEFT */
  function compass(h) {
    var s = '<svg viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="4" width="232" height="112" rx="16" fill="#18191c" stroke="#3a3c41" stroke-width="4"/>' +
      '<rect x="24" y="26" width="192" height="70" rx="30" fill="#e9e4d2"/><clipPath id="cpC"><rect x="24" y="26" width="192" height="70" rx="30"/></clipPath><g clip-path="url(#cpC)">', d, x;
    for (d = Math.floor((h - 60) / 5) * 5; d <= h + 60; d += 5) {
      x = 120 - (d - h) * 1.7; var n = ((d % 360) + 360) % 360;
      s += '<path d="M' + x.toFixed(1) + ' 26v' + (n % 10 ? 10 : 18) + '" stroke="#222" stroke-width="' + (n % 10 ? 1.4 : 2.4) + '"/>';
      if (!(n % 30)) s += '<text x="' + x.toFixed(1) + '" y="78" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="26" fill="#1b1b1b" text-anchor="middle">' + (CARD[n] || n / 10) + '</text>';
    }
    return s + '</g><path d="M120 18v86" stroke="#d8402c" stroke-width="3"/><rect x="24" y="26" width="192" height="70" rx="30" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="6"/></svg>';
  }
  function clock(h, m) {
    var s = bezel(), i;
    for (i = 0; i < 60; i++) s += tick(i * 6, i % 5 ? 80 : 72, 87, i % 5 ? 1.3 : 3.2);
    for (i = 1; i <= 12; i++) { var p = P(i * 30, 58); s += txt(p[0], +p[1] + 8, i, 22); }
    return s + needle(((h % 12) + m / 60) * 30, 46, 8) + needle(m * 6, 76, 4) + '<circle cx="100" cy="100" r="6" fill="#d8402c"/>';
  }

  var ST = { kt: 90, bank: 0, ind: 2000, qnh: 1018, di: 85, bug: 100, hdg: 100, freq: '118.405', sq: '7000', h: 15, m: 52, flaps: 0 };
  function nest(id, x, y, w, inner, vb) { return '<g id="' + id + '" class="hot"><svg x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '" viewBox="' + (vb || '0 0 200 200') + '"></svg></g>'; }
  /* o = {panel colour, frame colour}: the windscreen frame, the hanging compass, the panel, the yoke and the kneeboard */
  function cockpit(o) {
    o = o || {};
    var pc = o.panel || '#24262b', fc = o.frame || '#141519';
    var s = '<path d="M-1000 -700H2600V30Q800 -6 -1000 30Z" fill="' + fc + '"/>' +
      '<path d="M-1000 -700V2000H196L120 560Q140 140 260 20Q90 -10 -1000 -700Z" fill="' + fc + '"/><path d="M2600 -700V2000H1404L1480 560Q1460 140 1340 20Q1510 -10 2600 -700Z" fill="' + fc + '"/>' +
      '<path d="M260 20Q140 140 120 560" stroke="#000" stroke-opacity=".4" stroke-width="10" fill="none"/><path d="M1340 20Q1460 140 1480 560" stroke="#000" stroke-opacity=".4" stroke-width="10" fill="none"/>' +
      '<g id="i-comp" class="hot"><path d="M800 4v18" stroke="#333" stroke-width="8"/><svg x="728" y="18" width="144" height="72" viewBox="0 0 240 120"></svg></g>' +
      '<path d="M-1000 560Q800 520 2600 560V2000H-1000Z" fill="' + pc + '"/><path d="M-1000 560Q800 520 2600 560" stroke="#000" stroke-width="18" stroke-opacity=".55" fill="none"/>' +
      '<rect x="400" y="600" width="1060" height="190" rx="12" fill="#000" fill-opacity=".18"/>' +
      nest('i-clock', 418, 640, 100) + nest('i-asi', 540, 630, 140) + nest('i-ai', 700, 630, 140) + nest('i-alt', 860, 630, 140) + nest('i-di', 1020, 630, 140) +
      '<g id="i-radio" class="hot"><rect x="1180" y="628" width="250" height="72" rx="6" fill="#121417" stroke="#3a3d43" stroke-width="3"/><text x="1200" y="650" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="14" fill="#9aa" letter-spacing="2">COM</text>' +
      '<rect x="1250" y="638" width="164" height="50" rx="3" fill="#050806"/><text id="t-freq" x="1332" y="674" font-family="Space Mono,monospace" font-weight="700" font-size="28" fill="#9ff0b0" text-anchor="middle"></text></g>' +
      '<g id="i-xpdr" class="hot"><rect x="1180" y="710" width="250" height="62" rx="6" fill="#121417" stroke="#3a3d43" stroke-width="3"/><text x="1200" y="732" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="14" fill="#9aa" letter-spacing="2">XPDR</text>' +
      '<rect x="1250" y="718" width="104" height="44" rx="3" fill="#050806"/><text id="t-sq" x="1302" y="750" font-family="Space Mono,monospace" font-weight="700" font-size="24" fill="#ffb35a" text-anchor="middle"></text>' +
      '<rect x="1364" y="724" width="54" height="32" rx="4" fill="#3a1d1a" stroke="#a54"/><text x="1391" y="745" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="13" fill="#f3c6b8" text-anchor="middle">IDENT</text></g>' +
      '<g pointer-events="none"><path d="M680 1000V858Q680 828 712 828H888Q920 828 920 858V1000" stroke="#0c0d0f" stroke-width="30" fill="none" stroke-linecap="round"/><rect x="784" y="790" width="32" height="60" fill="#0c0d0f"/></g>' +
      '<g id="knee" class="hot" transform="rotate(-7 1520 760)"><rect x="1452" y="600" width="190" height="300" rx="10" fill="#3a3026"/><rect x="1466" y="628" width="162" height="270" fill="#f6f1e2"/><rect x="1500" y="606" width="94" height="22" rx="4" fill="#c9a02a"/>' +
      '<path d="M1478 660h130M1478 684h110M1478 708h130M1478 732h90M1478 756h120M1478 780h100" stroke="#5a6a8a" stroke-width="2.5" opacity=".7"/></g>';
    return s;
  }
  function show(o) {
    var k; o = o || {};
    for (k in o) ST[k] = o[k];
    function put(id, inner) { var n = ER.$('#' + id + ' svg'); if (n) n.innerHTML = inner; }
    put('i-asi', asi(ST.kt)); put('i-ai', ai(ST.bank)); put('i-alt', alt(ST.ind, ST.qnh)); put('i-di', di(ST.di, ST.bug)); put('i-clock', clock(ST.h, ST.m));
    var c = ER.$('#i-comp svg'); if (c) c.innerHTML = compass(ST.hdg).replace(/^<svg[^>]*>|<\/svg>$/g, '');
    if (ER.$('#t-freq')) ER.$('#t-freq').textContent = ST.freq;
    if (ER.$('#t-sq')) ER.$('#t-sq').textContent = ST.sq;
    return ST;
  }

  /* ---------- the kneeboard ---------- */
  var ABC = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet', 'Kilo', 'Lima', 'Mike', 'November', 'Oscar', 'Papa', 'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whiskey', 'X-ray', 'Yankee', 'Zulu'];
  var PAGES = {
    route: ['Route card', '<h4>Route card · G-EFHG · Sunday 1 November</h4>' +
      '<table><tr><td>Out</td><td>Fellstead &rarr; Hartmoor</td><td>off 13.20</td><td>down 14.05</td></tr>' +
      '<tr><td>Home</td><td>Hartmoor &rarr; Hagg Hill mast &rarr; Fellstead</td><td>off 15.38</td><td>due 16.13</td></tr></table>' +
      '<p>Sunset at Fellstead: 16.38. Club rule: a student flying solo is on the ground at least 15 minutes before sunset.</p>' +
      '<p>Callsign: G-EFHG, said <b>Golf Echo Foxtrot Hotel Golf</b>. When the tower has used it first, it may be shortened to <b>Golf Hotel Golf</b>.</p>' +
      '<p class="hal">Fuel when you leave Hartmoor: enough for 1 hour 30. You will need 35 minutes. That is what a margin is for. H.G.</p>'],
    radio: ['Radio card', '<h4>Radio card</h4>' +
      '<p>First call: who you are calling, who you are, where you are, what you want. <b>&ldquo;Fellstead Tower, Golf Echo Foxtrot Hotel Golf, &hellip;&rdquo;</b></p>' +
      '<table><tr><td>Roger</td><td>I have heard all of your last message.</td></tr><tr><td>Wilco</td><td>I understand, and I will do it.</td></tr>' +
      '<tr><td>Affirm</td><td>Yes.</td></tr><tr><td>Negative</td><td>No. Or: that is not right.</td></tr><tr><td>Say again</td><td>Please repeat your last message.</td></tr>' +
      '<tr><td>I say again</td><td>I am repeating it, to be sure.</td></tr><tr><td>Read back</td><td>Repeat my message back to me exactly.</td></tr></table>' +
      '<p><b>Always read back:</b> headings, heights, the QNH, the runway, frequencies.</p>' +
      '<p><b>Numbers:</b> say every digit. Heading 160 = &ldquo;one six zero&rdquo;. QNH 1012 = &ldquo;one zero one two&rdquo;. 118.405 = &ldquo;one one eight decimal four zero five&rdquo;. But heights in thousands: 2000 ft = &ldquo;two thousand feet&rdquo;. The radio rule book says 3 as TREE, 4 as FOWER, 5 as FIFE and 9 as NINER, so that they cannot be mixed up in the crackle.</p>' +
      '<div class="abc">' + ABC.map(function (w) { return '<span><b>' + w.charAt(0) + '</b> ' + w + '</span>'; }).join('') + '</div>'],
    hal: ['Hal&rsquo;s notes', '<h4>Notes from your instructor</h4>' +
      '<p class="hal">1. Not sure where you are? Say so, EARLY. Call the tower, and tell them what you can see: below you, on your left, on your right, ahead. And your heading, from the compass. Nobody laughs. The only bad call is the one you don&rsquo;t make.</p>' +
      '<p class="hal">2. The DI (the heading indicator) is a gyro, and gyros drift. Golf Hotel Golf&rsquo;s drifts more than most. Before every turn, wings level, set the DI to the compass with the PUSH knob. Then turn.</p>' +
      '<p class="hal">3. Fly the plane first. Then find out where you are. Then talk. &mdash; Hal Gadsby</p>'],
    brief: ['Briefing', '<h4>Briefing, 13.00, Fellstead</h4>' +
      '<table><tr><td>Wind</td><td>260&deg; 8 kt</td></tr><tr><td>Cloud</td><td>3500 ft</td></tr><tr><td>Seeing</td><td>20 km</td></tr><tr><td>QNH</td><td>1018</td></tr><tr><td>Runway</td><td>27</td></tr>' +
      '<tr><td>Rain</td><td>from the west, after 18.00</td></tr></table>' +
      '<p class="hal">QNH: the air pressure, in hectopascals, that makes your altimeter show your height above the SEA. Air pressure changes, so ask for the new QNH. HIGH TO LOW, LOOK OUT BELOW: if the pressure has fallen and you still have the old QNH set, your altimeter reads too high, and you are LOWER than it says. About 30 feet for every hectopascal. H.G.</p>'],
    freqs: ['Frequencies', '<h4>Frequencies</h4>' +
      '<table><tr><td>Hartmoor Tower</td><td>122.355</td></tr><tr><td>Hartmoor Radar (shut on Sundays at 16.00)</td><td>120.180</td></tr>' +
      '<tr><td>Fellstead Tower</td><td>118.405</td></tr><tr><td>Hagg Hill gliders</td><td>130.105</td></tr><tr><td>Barley Hall (farm strip, microlights)</td><td>129.830</td></tr></table>' +
      '<p class="hal">A plane too low or too far away to hear the tower may still hear YOU. If the tower asks you to pass a message on, that is a relay: say who it is from, say it exactly, and listen to the read-back. H.G.</p>'],
    limits: ['Solo limits', '<h4>Your solo limits</h4>' +
      '<p class="hal">Wind: not more than 20 knots. Crosswind: not more than 8 knots. More than that, don&rsquo;t try it: tell the tower, and go to Hartmoor. Signed: H. Gadsby.</p>' +
      '<p><b>Runway numbers:</b> the direction you fly along it, in tens of degrees. Runway 27 = 270&deg;.</p>' +
      '<p><b>Crosswind, the clock way.</b> Take the difference between the wind and the runway, in degrees. Read it as minutes on a clock: that part of an hour is the part of the wind that blows across you.</p>' +
      '<table><tr><td>10&deg;</td><td>10 min</td><td>&#8537; of the wind</td></tr><tr><td>20&deg;</td><td>20 min</td><td>&#8531;</td></tr><tr><td>30&deg;</td><td>30 min</td><td>&frac12;</td></tr>' +
      '<tr><td>40&deg;</td><td>40 min</td><td>&#8532;</td></tr><tr><td>50&deg;</td><td>50 min</td><td>&#8538;</td></tr><tr><td>60&deg; or more</td><td></td><td>all of it</td></tr></table>'],
    circuit: ['The circuit', '<h4>The circuit</h4>' +
      '<p>A circuit is a rectangle round the runway. <b>Downwind</b>: flying the opposite way to the landing, with the runway beside you. <b>Base</b>: across, at right angles. <b>Final</b>: lined up with the runway, flying along its number.</p>' +
      '<p>A <b>left-hand</b> circuit turns left at every corner; a <b>right-hand</b> circuit turns right at every corner. Each airfield says which, for each runway.</p>' +
      '<p><b>Circuit height:</b> 1000 feet above the airfield. Your altimeter is on the QNH (height above the sea), so add the airfield&rsquo;s elevation.</p>' +
      '<p class="hal">Downwind: say &ldquo;downwind&rdquo;. Final: say &ldquo;final&rdquo;. Don&rsquo;t land until you hear &ldquo;cleared to land&rdquo; or see a steady green light from the tower. H.G.</p>']
  };
  var PLOOK = { route: 'the route card', radio: 'the radio card', hal: 'the instructor\u2019s notes', brief: 'the briefing page', freqs: 'the frequency list', limits: 'the solo limits page', circuit: 'the circuit page' };
  /* keys: the pages on the board in this room; the last one is shown first */
  function knee(keys, first) {
    var box = ER.el('div', 'kb'), tabs = ER.el('div', 'kb-tabs'), page = ER.el('div', 'kb-page');
    box.appendChild(tabs); box.appendChild(page);
    function pick(k) {
      ER.$$('button', tabs).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-k') === k); });
      page.innerHTML = '<div class="doc knee">' + ER.gloss(PAGES[k][1]) + '</div>';
      ER.addClue('kb-' + k, 'Kneeboard: ' + PAGES[k][0], PAGES[k][1], 'knee', 'On your knee');
      ER.sfx.paper();
    }
    keys.forEach(function (k) { var b = ER.el('button', '', PAGES[k][0]); b.type = 'button'; b.setAttribute('data-k', k); b.setAttribute('data-look', PLOOK[k]); b.addEventListener('click', function () { pick(k); }); tabs.appendChild(b); });
    ER.open('ov-read', box);
    pick(first || keys[keys.length - 1]);
  }

  /* ---------- the radio, and the other screen ---------- */
  function rx(who, text, ms) { ER.say('<span class="rx">' + who + '</span>' + text, ms); }
  var sfx = {
    crackle: function () { ER.burst({ type: 'bandpass', f: 2600, q: 0.7, dur: 0.28, peak: 0.07 }); ER.burst({ type: 'bandpass', f: 1500, q: 0.9, dur: 0.22, peak: 0.05, when: 0.2 }); },
    beep: function () { ER.tone({ f: 1250, dur: 0.12, peak: 0.06 }); ER.tone({ f: 1250, dur: 0.12, peak: 0.06, when: 0.2 }); },
    bank: function () { ER.burst({ type: 'lowpass', f: 500, f2: 260, dur: 1.2, peak: 0.12, a: 0.3 }); },
    power: function (up) { ER.tone({ type: 'sawtooth', f: up ? 70 : 95, f2: up ? 95 : 70, dur: 1.4, peak: 0.05, a: 0.3 }); }
  };
  /* the partner's screen has done something that can happen again and again: fn(n) each time the count goes up */
  function count(k, fn) {
    if (!window.Link) return;
    Link.on(function () {
      var v = Link.get(k), last = ER.flag('lk-' + k) || 0;
      if (typeof v === 'number' && v > last) { ER.flag('lk-' + k, v); fn(v); }
    });
  }
  function once(k, fn) { if (window.Link) Link.when(k, fn); }
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? 1 : v); }
  /* something done again and again on this screen: the count goes to the partner */
  function bump(k) { var n = (ER.flag('my-' + k) || 0) + 1; ER.flag('my-' + k, n); tell(k, n); return n; }
  function linked() { return !!(window.Link && Link.linked()); }

  /* what the partner's tag may say this player is looking at: WHICH thing, never what it shows */
  var LOOKS = { 'i-comp': 'the compass', 'i-clock': 'the clock', 'i-asi': 'the airspeed dial', 'i-ai': 'the attitude indicator', 'i-alt': 'the altimeter', 'i-di': 'the heading indicator', 'i-radio': 'the radio', 'i-xpdr': 'the transponder', knee: 'the kneeboard' };
  function looks(own) { var o = {}, k; for (k in LOOKS) o[k] = LOOKS[k]; for (k in (own || {})) o[k] = own[k]; return o; }

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, counter: counter, range: range, cockpit: cockpit, show: show, st: ST,
    alt: alt, di: di, compass: compass, asi: asi, ai: ai, clock: clock, knee: knee, PAGES: PAGES, rx: rx, sfx: sfx,
    count: count, once: once, tell: tell, bump: bump, linked: linked, mins: mins, looks: looks };
})();
