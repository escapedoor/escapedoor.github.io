/* Home Before Dark, part B (the tower) - what every room of this part shares.
   TW.card(...)    the card in the top left corner that says what to ask or tell the partner first
   TW.thing(...)   a thing in the scene that answers a click with a line (and a name tag)
   TW.look(...)    a close look at one thing, with buttons
   TW.form(...)    a flight strip to fill in: knobs and choices (never an <input>)
   TW.paper(key)   a paper from the desk; it goes into the notebook
   TW.rx(...)      a line heard on the radio
   TW.looks(...)   the names of the room's things for the partner's tag ("looking at the chart")
   TW.count / TW.once / TW.bump   the linked screens: what the pilot's screen has done, and what this one does
   The papers that more than one room shows live here, so that they read the same everywhere. */
window.TW = (function () {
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
      acts: function (list) { acts(box.querySelector('.lk-acts'), list, api); }
    };
    api.acts(o.acts);
    if (o.msg) api.msg(o.msg);
    ER.open(o.lock === false ? 'ov-look' : 'ov-lock', box, o.onClose);
    return api;
  }
  function acts(a, list, api) {
    a.innerHTML = '';
    (list || []).forEach(function (x) {
      var b = ER.el('button', 'btn' + (x.cls ? ' ' + x.cls : ''), x.label); b.type = 'button';
      if (x.id) b.id = x.id;
      b.addEventListener('click', function () { x.fn(api); });
      a.appendChild(b);
    });
  }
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

  /* o = {kicker, title, colour, text, rows: [{id, label, vals, start, wide} | {id, label, opts: [[value, label], ...]}], acts, onClose}
     api.val(id) is the value of a knob, or of the chosen option ('' when none is chosen) */
  function form(o) {
    var box = ER.el('div', 'strip'), knobs = {}, picks = {}, api;
    if (o.colour) box.style.setProperty('--strip', o.colour);
    box.innerHTML = '<h5><small></small></h5><div class="st-text"></div><div class="knobs"></div><p class="lk-msg"></p><div class="lk-acts"></div>';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.st-text').innerHTML = ER.gloss(o.text || '');
    var kn = box.querySelector('.knobs');
    (o.rows || []).forEach(function (r) {
      var lab = ER.el('label', '', r.label), cell = ER.el('span');
      kn.appendChild(lab); kn.appendChild(cell);
      if (r.vals) { knobs[r.id] = counter(r.vals, r.start, { id: r.id, wide: r.wide }); cell.appendChild(knobs[r.id].el); }
      else {
        picks[r.id] = '';
        r.opts.forEach(function (op) {
          var b = ER.el('button', 'opt', op[1]); b.type = 'button'; b.id = r.id + '-' + op[0];
          b.addEventListener('click', function () { picks[r.id] = op[0]; ER.$$('.opt', cell).forEach(function (x) { x.classList.toggle('on', x === b); }); ER.sfx.click(); });
          cell.appendChild(b);
        });
      }
    });
    api = {
      box: box,
      val: function (id) { return knobs[id] ? knobs[id].value() : picks[id]; },
      msg: function (t) { box.querySelector('.lk-msg').innerHTML = ER.gloss(t || ''); },
      acts: function (list) { acts(box.querySelector('.lk-acts'), list, api); }
    };
    api.acts(o.acts);
    ER.open('ov-lock', box, o.onClose);
    return api;
  }

  /* ---------- papers ---------- */
  var PAPERS = {
    strip: ['Strip: G-EFHG', 'paper', 'On the strip board', '<h4>Flight strip · G-EFHG</h4>' +
      '<table><tr><th>Plane</th><td>G-EFHG, the club&rsquo;s oldest trainer: two seats, one engine</td></tr><tr><th>Pilot</th><td>a student of Hal Gadsby&rsquo;s, flying solo</td></tr>' +
      '<tr><th>Flight</th><td>Fellstead &rarr; Hartmoor &rarr; Fellstead</td></tr><tr><th>Times</th><td>off Fellstead 13.20 · down at Hartmoor 14.05 · off Hartmoor 15.38 · due here 16.13</td></tr>' +
      '<tr><th>Code</th><td>7000 (the code every small plane shows when it is not talking to a radar)</td></tr></table>' +
      '<p>Callsign: <b>Golf Echo Foxtrot Hotel Golf</b>. Once you have called the plane by its full callsign, you may shorten it to <b>Golf Hotel Golf</b>, and the pilot may do the same.</p>'],
    handover: ['Mrs Garbett&rsquo;s note', 'paper', 'Taped to the radar', '<h4>Handover, 15.00</h4>' +
      '<p class="hand">Welcome to your first Sunday on your own! You&rsquo;ll be fine. Things to know:</p>' +
      '<p class="hand">1. The radar puts a label on a blip only when you have tagged it: until then every small plane is just a dot with 7000 beside it.</p>' +
      '<p class="hand">2. Hal&rsquo;s student is out solo to Hartmoor and back, due 16.13. Hal has gone home with a temperature. Ring him when the student is down.</p>' +
      '<p class="hand">3. The whiteboard is from my morning. Bring it up to date as the weather changes.</p>' +
      '<p class="hand">4. Gremlin may sleep on the radar: it is warm. Do not let him sit on the lights panel. &mdash; Eunice (Mrs Garbett)</p>'],
    lost: ['Finding a lost plane', 'paper', 'From the controller&rsquo;s handbook', '<h4>A pilot who is not sure where they are</h4>' +
      '<p>1. Stay calm, and sound calm. Ask what the pilot can see: below, on the left, on the right, ahead.</p>' +
      '<p>2. The radar has north at the top. The pilot&rsquo;s left and right turn with the plane: for a plane flying south, east is on its LEFT. Look at each blip&rsquo;s tail (the dots behind it show where it has been) to see which way it is flying.</p>' +
      '<p>3. Ask for the heading on the compass.</p>' +
      '<p>4. When you think you have found it, say &ldquo;squawk ident&rdquo;. The pilot presses a button and the blip blooms. Then say &ldquo;identified&rdquo;, and where the plane is.</p>' +
      '<p>5. Draw a line from the plane to the airfield, read the direction where it crosses the ring, and give it as a heading: &ldquo;Turn right heading one two zero.&rdquo; The pilot reads it back.</p>'],
    legend: ['Radar map', 'paper', 'Beside the radar', '<h4>The map on the radar screen</h4>' +
      '<svg viewBox="0 0 560 150"><rect width="560" height="150" fill="#06120d"/><g stroke="#7fe0b0" fill="none" stroke-width="2">' +
      '<ellipse cx="50" cy="40" rx="30" ry="14"/><path d="M42 38h12v6h-12z" fill="#7fe0b0"/><ellipse cx="50" cy="110" rx="30" ry="14"/>' +
      '<path d="M140 30l70 22M140 38l70 22"/><path d="M140 108l70 10"/>' +
      '<circle cx="270" cy="40" r="7"/><circle cx="288" cy="40" r="7"/><circle cx="306" cy="40" r="7"/><path d="M290 100v28M282 128h16"/>' +
      '<path d="M380 30l14 24h-28z"/><circle cx="380" cy="110" r="8"/><path d="M372 110h16M380 102v16"/>' +
      '<path d="M470 30h40M490 14v32M470 110l40 20M470 130l40 -20"/></g>' +
      '<g fill="#bff7d8" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="600"><text x="20" y="70">lake, island</text><text x="20" y="140">lake</text><text x="140" y="78">motorway</text><text x="140" y="136">main road</text>' +
      '<text x="250" y="70">power station</text><text x="262" y="146">chimney</text><text x="356" y="70">mast</text><text x="350" y="140">windmill</text><text x="458" y="70">airfield</text><text x="468" y="146">runways</text></g></svg>' +
      '<p>A power station has three cooling towers: three rings. A works with one tall chimney is a single line. Range rings are every 5 miles from Fellstead.</p>'],
    weather: ['Weather printout', 'print', 'From the printer', '<h4>FELLSTEAD AIRFIELD · AUTOMATIC WEATHER · SUN 01 NOV</h4>' +
      '<table><tr><th>TIME</th><th>WIND</th><th>SEEING</th><th>WEATHER</th><th>CLOUD</th><th>QNH</th></tr>' +
      '<tr><td>12.50</td><td>260&deg; 8 kt</td><td>20 km</td><td>dry</td><td>a little at 3500 ft</td><td>1018</td></tr>' +
      '<tr><td>13.50</td><td>270&deg; 10 kt</td><td>15 km</td><td>dry</td><td>some at 2800 ft</td><td>1015</td></tr>' +
      '<tr><td>14.50</td><td>270&deg; 12 kt</td><td>10 km</td><td>light rain</td><td>broken, 2300 ft</td><td>1011</td></tr>' +
      '<tr><td>15.50</td><td>270&deg; 14 kt</td><td>6 km</td><td>rain</td><td>broken, 1900 ft</td><td>1008</td></tr></table>' +
      '<p>WIND: the direction it blows FROM, and its speed, from the vane and the cups on the mast.</p><p>CLOUD: the height of the bottom of the cloud ABOVE THE AIRFIELD, as in every weather report for pilots. Fellstead is 300 ft above the sea.</p><p>QNH: the pressure, in hectopascals, to set on an altimeter so that it shows height above the sea.</p>'],
    chart: ['Chart: Hagg Hill', 'paper', 'Pinned to the wall', '<h4>Chart: from the power station to Fellstead</h4>' +
      '<svg viewBox="0 0 560 300"><rect width="560" height="300" fill="#f2efe2"/><g fill="none" stroke="#b39a6a" stroke-width="2"><ellipse cx="300" cy="150" rx="150" ry="80"/><ellipse cx="300" cy="150" rx="104" ry="54"/><ellipse cx="300" cy="148" rx="56" ry="28"/></g>' +
      '<text x="300" y="196" font-family="Barlow Condensed,sans-serif" font-size="16" fill="#7a5d2a" text-anchor="middle">HAGG HILL 980</text>' +
      '<path d="M300 152l9 -40 9 40z" fill="none" stroke="#1b2420" stroke-width="2.5"/><circle cx="309" cy="108" r="4" fill="#c4372b"/><text x="330" y="120" font-family="Space Mono,monospace" font-weight="700" font-size="17" fill="#1b2420">1450 (470)</text>' +
      '<g fill="none" stroke="#1b2420" stroke-width="2"><circle cx="110" cy="44" r="7"/><circle cx="126" cy="44" r="7"/><circle cx="142" cy="44" r="7"/></g><text x="126" y="72" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420" text-anchor="middle">power station</text>' +
      '<g transform="translate(60 240) rotate(-40)"><path d="M0 24V-14" stroke="#1b2420" stroke-width="3"/><path d="M-7 -8L0 -24L7 -8" fill="#1b2420"/><text y="42" font-family="Barlow Condensed,sans-serif" font-size="15" font-weight="700" text-anchor="middle">N</text></g>' +
      '<path d="M40 10L520 290" stroke="#5a5a5a" stroke-width="2" stroke-dasharray="8 7"/><text x="470" y="250" font-family="Kalam,cursive" font-size="16" fill="#1a3f7a">the way home</text>' +
      '<g transform="translate(520 290)"><path d="M-14 0h28M0 -14v28" stroke="#1b2420" stroke-width="5"/></g><text x="508" y="276" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420" text-anchor="end">Fellstead</text></svg>' +
      '<p>Heights on the chart are in feet above the SEA. A number in brackets is how tall the mast itself is, from the ground it stands on. The chart is cut along the way home, so north is not at the top: look at the arrow.</p>'],
    rules: ['Rule card', 'paper', 'On the desk', '<h4>Fellstead Tower · students flying solo</h4>' +
      '<p>1. Keep a student at least <b>500 feet above</b> anything near their way: hills, masts, chimneys.</p>' +
      '<p>2. Keep a student <b>out of cloud</b>. They are not trained to fly in it.</p>' +
      '<p>3. Two planes near each other: keep them at least <b>500 feet apart</b> in height.</p>' +
      '<p>4. Give the QNH as four digits: &ldquo;QNH one zero zero eight&rdquo;. The pilot reads it back and sets it.</p>' +
      '<p>5. The radar works out each tagged plane&rsquo;s height above the sea, in hundreds of feet: A017 means 1,700 feet. One hectopascal of pressure is about 30 feet of height.</p>'],
    chart3: ['Chart: the windmill', 'paper', 'On the desk', '<h4>Chart: north-west of Fellstead</h4>' +
      '<svg viewBox="0 0 560 300"><rect width="560" height="300" fill="#f2efe2"/><g fill="none" stroke="#b39a6a" stroke-width="2"><ellipse cx="150" cy="130" rx="70" ry="44"/><ellipse cx="150" cy="128" rx="34" ry="20"/></g>' +
      '<text x="150" y="190" font-family="Barlow Condensed,sans-serif" font-size="15" fill="#7a5d2a" text-anchor="middle">WINDMILL HILL 640</text>' +
      '<g transform="translate(150 124)" stroke="#1b2420" stroke-width="3"><path d="M-12 -12l24 24M12 -12l-24 24"/><circle r="4" fill="#1b2420"/></g><text x="150" y="104" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420" text-anchor="middle">windmill</text>' +
      '<rect x="40" y="226" width="70" height="10" fill="none" stroke="#1b2420" stroke-width="2"/><text x="75" y="256" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420" text-anchor="middle">Barley Hall (farm strip)</text>' +
      '<g transform="translate(270 240) rotate(-21.5)"><path d="M0 24V-14" stroke="#1b2420" stroke-width="3"/><path d="M-7 -8L0 -24L7 -8" fill="#1b2420"/><text y="42" font-family="Barlow Condensed,sans-serif" font-size="15" font-weight="700" text-anchor="middle">N</text></g>' +
      '<path d="M330 60L530 286" stroke="#5a5a5a" stroke-width="2" stroke-dasharray="8 7"/><text x="430" y="122" font-family="Kalam,cursive" font-size="16" fill="#1a3f7a">Golf Hotel Golf&rsquo;s way in</text>' +
      '<path d="M390 160q14 -10 30 0t30 0" stroke="#1b2420" stroke-width="2" fill="none"/><path d="M386 150h70v24h-70z" fill="none" stroke="#1b2420" stroke-width="2" stroke-dasharray="3 4"/><text x="470" y="170" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420">quarry</text>' +
      '<g transform="translate(500 40)" stroke="#1b2420" stroke-width="2.5" fill="none"><path d="M-8 30v-18h16v18"/><ellipse cy="6" rx="14" ry="8"/></g><text x="480" y="86" font-family="Barlow Condensed,sans-serif" font-size="14" fill="#1b2420" text-anchor="end">water tower</text>' +
      '<g transform="translate(530 286)"><path d="M-14 0h28M0 -14v28" stroke="#1b2420" stroke-width="5"/></g></svg>' +
      '<p>Heights in feet above the sea. The chart is cut along the way home, so north is not at the top: look at the arrow. Barley Hall is a grass strip on a farm, for microlights. It has no radio of its own on the ground; the pilots there use their own frequency.</p>'],
    plan: ['Airfield plan', 'paper', 'On the wall of the tower', '<h4>Fellstead Airfield · plan</h4>' +
      '<svg viewBox="0 0 560 360"><rect width="560" height="360" fill="#eef1ea"/>' +
      '<path d="M40 300H520" stroke="#77807a" stroke-width="22"/><path d="M60 345L240 33" stroke="#77807a" stroke-width="16"/>' +
      '<g font-family="Space Mono,monospace" font-weight="700" font-size="17" fill="#fff" text-anchor="middle"><text x="62" y="306">09</text><text x="498" y="306">27</text><text x="112" y="268" transform="rotate(-60 112 268)">03</text><text x="224" y="66" transform="rotate(-60 224 66)">21</text></g>' +
      '<g id="rose" transform="translate(280 140)"><circle r="62" fill="none" stroke="#1b2420" stroke-width="1.5" stroke-dasharray="2 4"/>' +
      [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(function (a) { var r = a * Math.PI / 180; return '<path d="M' + (56 * Math.sin(r)).toFixed(1) + ' ' + (-56 * Math.cos(r)).toFixed(1) + 'L' + (66 * Math.sin(r)).toFixed(1) + ' ' + (-66 * Math.cos(r)).toFixed(1) + '" stroke="#1b2420" stroke-width="2"/><text x="' + (78 * Math.sin(r)).toFixed(1) + '" y="' + (-78 * Math.cos(r) + 5).toFixed(1) + '" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="700" fill="#1b2420" text-anchor="middle">' + (a ? ('00' + a).slice(-3) : 'N') + '</text>'; }).join('') +
      [10, 20, 40, 50, 70, 80, 100, 110, 130, 140, 160, 170, 190, 200, 220, 230, 250, 260, 280, 290, 310, 320, 340, 350].map(function (a) { var r = a * Math.PI / 180; return '<path d="M' + (59 * Math.sin(r)).toFixed(1) + ' ' + (-59 * Math.cos(r)).toFixed(1) + 'L' + (65 * Math.sin(r)).toFixed(1) + ' ' + (-65 * Math.cos(r)).toFixed(1) + '" stroke="#1b2420" stroke-width="1.2"/>'; }).join('') +
      '<circle r="7" fill="#e86a2a" stroke="#1b2420" stroke-width="2"/></g>' +
      '<g transform="translate(280 140)">' +
      [[50, 'big hangar (curved roof)'], [85, 'small hangars'], [115, 'clubhouse'], [150, 'TOWER'], [195, 'fire station'], [230, 'poplar trees'], [15, 'fuel pumps']].map(function (b) {
        var r = b[0] * Math.PI / 180, x = 112 * Math.sin(r), y = -112 * Math.cos(r);
        return '<rect x="' + (x - 14).toFixed(1) + '" y="' + (y - 9).toFixed(1) + '" width="28" height="18" fill="#c8b98e" stroke="#1b2420" stroke-width="1.5"' + (b[0] === 50 ? ' rx="9"' : '') + '/><text x="' + x.toFixed(1) + '" y="' + (y + (b[0] < 90 ? -14 : 26)).toFixed(1) + '" font-family="Barlow Condensed,sans-serif" font-size="13" font-weight="600" fill="#1b2420" text-anchor="middle">' + b[1] + '</text>';
      }).join('') + '</g>' +
      '<g transform="translate(520 40)"><path d="M0 18V-14" stroke="#1b2420" stroke-width="3"/><path d="M-7 -6L0 -20L7 -6" fill="#1b2420"/><text y="34" font-family="Barlow Condensed,sans-serif" font-size="14" font-weight="700" text-anchor="middle">N</text></g></svg>' +
      '<p>The windsock (orange) stands in the middle of the field, with a ring round it marked in degrees: a long mark every thirty degrees, a short one every ten. The tower is 900 metres from it (the plan is not to scale). Fellstead village is to the south-east, beyond the tower.</p>'],
    runway: ['Choosing a runway', 'paper', 'On the desk', '<h4>The runway in use</h4>' +
      '<p>Planes take off and land INTO the wind: it lets them fly slowly over the ground. Choose the runway that points most nearly into the wind, and put its number on the board.</p>' +
      '<p>A wind is always named by where it comes FROM: a west wind blows from the west, towards the east.</p>' +
      '<p>A runway&rsquo;s number is the direction you fly along it, in tens of degrees. Runway 27 points to 270&deg;; the other end of the same strip of tarmac is runway 09.</p>' +
      '<p>Fellstead has two: the long one, 09 and 27, and the short one, 03 and 21. Both have lights.</p>'],
    lightcard: ['Lights at dusk', 'paper', 'Taped to the lights panel', '<h4>Runway lights</h4>' +
      '<p>White edge lights: along both sides of the runway in use, and no other.</p>' +
      '<p>Green threshold lights: across the end where landing planes ARRIVE, and no other end. (A runway&rsquo;s number is its direction: a plane landing on it is flying that way.)</p>' +
      '<p>Before you clear a plane to land: the runway must be empty. Fire One (the fire truck) parks beside it, never on it.</p>' +
      '<p>&ldquo;Cleared to land&rdquo;: say it on the radio, and in rain or at dusk also point the signal lamp at the plane and show a steady green.</p>'],
    field: ['Airfield data', 'paper', 'In the tower', '<h4>Fellstead Airfield</h4>' +
      '<table><tr><th>Elevation</th><td>300 ft above the sea</td></tr><tr><th>Runways</th><td>09/27, 900 m · 03/21, 650 m</td></tr>' +
      '<tr><th>Circuits</th><td>runways 21 and 27: right-hand · runways 03 and 09: left-hand</td></tr><tr><th>Why</th><td>to keep away from Fellstead village, south-east of the field</td></tr>' +
      '<tr><th>Circuit height</th><td>1000 ft above the airfield</td></tr></table>']
  };
  function paper(k, done) {
    var p = PAPERS[k];
    ER.read({ html: p[3], cls: p[1], clue: { id: 'p-' + k, title: p[0], kind: p[2] }, done: done });
  }

  /* ---------- the radio, and the other screen ---------- */
  function rx(who, text, ms) { ER.say('<span class="rx">' + who + '</span>' + text, ms); }
  var sfx = {
    crackle: function () { ER.burst({ type: 'bandpass', f: 2600, q: 0.7, dur: 0.28, peak: 0.07 }); ER.burst({ type: 'bandpass', f: 1500, q: 0.9, dur: 0.22, peak: 0.05, when: 0.2 }); },
    ring: function () { [0, 0.5].forEach(function (w) { ER.tone({ f: 440, dur: 0.35, peak: 0.05, when: w }); ER.tone({ f: 480, dur: 0.35, peak: 0.05, when: w }); }); },
    sweep: function () { ER.tone({ f: 880, f2: 1320, dur: 0.18, peak: 0.03 }); },
    switchOn: function () { ER.sfx.clunk(); }
  };
  function count(k, fn) {
    if (!window.Link) return;
    Link.on(function () {
      var v = Link.get(k), last = ER.flag('lk-' + k) || 0;
      if (typeof v === 'number' && v > last) { ER.flag('lk-' + k, v); fn(v); }
    });
  }
  function once(k, fn) { if (window.Link) Link.when(k, fn); }
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? 1 : v); }
  function bump(k) { var n = (ER.flag('my-' + k) || 0) + 1; ER.flag('my-' + k, n); tell(k, n); return n; }
  function linked() { return !!(window.Link && Link.linked()); }
  /* what the partner's tag may say this player is looking at: WHICH thing, never what it shows */
  function looks(own) { var o = { gremlin: 'the cat' }, k; for (k in (own || {})) o[k] = own[k]; return o; }
  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, form: form, counter: counter, range: range, paper: paper, PAPERS: PAPERS,
    rx: rx, sfx: sfx, count: count, once: once, tell: tell, bump: bump, linked: linked, mins: mins, looks: looks };
})();
