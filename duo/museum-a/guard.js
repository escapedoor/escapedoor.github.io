/* Nothing Is Missing, part A (the night guard) - what every room of this part shares.
   GD.card(...)    the card in the top left corner that says what to tell or ask the partner first
   GD.thing(...)   a thing in the scene that answers a click with a line (and a name tag)
   GD.look(...)    a close look at one thing, in the torch beam, with buttons
   GD.torch()      the dark, and the torch that follows the mouse (its place goes to the partner's plan when the screens are linked)
   GD.tell(k, v)   tell the partner's screen what the guard has DONE (never what the guard has read)
   GD.hear(...)    something the partner's screen does: by itself when linked, by a button when not
   GD.sole(...)    a footprint, drawn; GD.trail(...) a line of them across a floor
   The radio card lives here too, so that every room shows the same one. */
window.GD = (function () {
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

  /* o = {kicker, title, pic, text, acts: [{id, label, fn(api)}], msg, lock (false = a plain look, no hint bar), onClose} */
  function look(o) {
    var box = ER.el('div', 'gl'), api;
    box.innerHTML = '<div class="gl-pic"></div><div class="gl-body"><h5><small></small></h5><div class="gl-text"></div><p class="gl-msg"></p><div class="gl-acts"></div></div>';
    box.querySelector('.gl-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.gl-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.gl-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.gl-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.gl-text').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        var a = box.querySelector('.gl-acts'); a.innerHTML = '';
        (list || []).forEach(function (x) {
          var b = ER.el('button', 'btn', x.label); b.type = 'button';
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

  /* ---------- what goes to the partner's screen, and what comes from it ---------- */
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? 1 : v); }
  function linked() { return !!(window.Link && Link.linked()); }
  function paintRx() {
    if (!rxEl) {
      rxEl = ER.el('div', 'rx'); D.body.appendChild(rxEl);
      if (window.Link) Link.on(paintRx);
      setInterval(paintRx, 2000);
    }
    var open = rx.filter(function (i) { return !i.done && (!i.ready || i.ready()); });
    if (linked() || !open.length) { if (rxEl.style.display !== 'none') rxEl.style.display = 'none'; rxEl.innerHTML = ''; return; }
    var keys = open.map(function (i) { return i.key; }).join(',');
    rxEl.style.display = '';
    if (rxEl.getAttribute('data-k') === keys) return;
    rxEl.setAttribute('data-k', keys);
    rxEl.innerHTML = '<h6>Screens not linked? When Control says so on the radio, press:</h6>';
    open.forEach(function (i) {
      var b = ER.el('button', '', i.label); b.type = 'button'; b.setAttribute('data-h', i.key);
      b.addEventListener('click', function () { i.fire(true); });
      rxEl.appendChild(b);
    });
  }
  /* key: what the partner's screen says; label: the button when not linked; fn(value, restoring); ready(): show the button from when */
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

  /* ---------- the torch ---------- */
  function torch(o) {
    o = o || {};
    var svg = ER.$('#scene'), r = o.r || 240, last = 0, lx = -999, ly = -999;
    var s = '<defs><radialGradient id="tHoleG"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#000"/><stop offset="1" stop-color="#fff"/></radialGradient>' +
      '<radialGradient id="tGlowG"><stop offset="0" stop-color="#fff2c2" stop-opacity=".2"/><stop offset=".7" stop-color="#fff2c2" stop-opacity=".05"/><stop offset="1" stop-color="#fff2c2" stop-opacity="0"/></radialGradient>' +
      '<mask id="tMask" maskUnits="userSpaceOnUse" x="-1000" y="-700" width="3600" height="2400"><rect x="-1000" y="-700" width="3600" height="2400" fill="#fff"/>' +
      '<circle id="tHole" cx="' + (o.x || 800) + '" cy="' + (o.y || 520) + '" r="' + r + '" fill="url(#tHoleG)"/></mask></defs>' +
      '<rect id="dark" x="-1000" y="-700" width="3600" height="2400" fill="' + (o.ink || '#03040a') + '" fill-opacity="' + (o.depth || 0.9) + '" mask="url(#tMask)" pointer-events="none"/>' +
      '<circle id="glow" cx="' + (o.x || 800) + '" cy="' + (o.y || 520) + '" r="' + r + '" fill="url(#tGlowG)" pointer-events="none"/>';
    svg.insertAdjacentHTML('beforeend', s);
    var lit = ER.$('#lit'); if (lit) svg.appendChild(lit);          /* things that shine by themselves stay above the dark */
    var hole = ER.$('#tHole'), glow = ER.$('#glow');
    D.addEventListener('pointermove', function (e) {
      if (ER.isOpen()) return;
      var p = ER.pt(svg, e);
      hole.setAttribute('cx', p.x.toFixed(0)); hole.setAttribute('cy', p.y.toFixed(0));
      glow.setAttribute('cx', p.x.toFixed(0)); glow.setAttribute('cy', p.y.toFixed(0));
      var now = Date.now(), gx = Math.max(0, Math.min(1600, Math.round(p.x / 40) * 40)), gy = Math.max(0, Math.min(900, Math.round(p.y / 40) * 40));
      if (now - last > 700 && (gx !== lx || gy !== ly)) { last = now; lx = gx; ly = gy; tell('torch', { r: ER.cfg.id, x: gx, y: gy }); }
    });
  }
  function lights(on) { D.body.classList.toggle('lit', on !== false); }

  /* ---------- footprints ---------- */
  /* kind: 'zig' (zigzags across the sole), 'bars' (bars across, round heel), 'star' (small, a star on the heel) */
  function solePattern(kind, ink) {
    var s = '', i;
    if (kind === 'zig') {
      for (i = 0; i < 9; i++) s += '<path d="M-26 ' + (-92 + i * 14) + 'l9 -7 9 7 9 -7 9 7 9 -7" stroke="' + ink + '" stroke-width="4" fill="none" stroke-linejoin="round"/>';
      for (i = 0; i < 3; i++) s += '<path d="M-20 ' + (52 + i * 14) + 'l8 -6 8 6 8 -6 8 6" stroke="' + ink + '" stroke-width="4" fill="none"/>';
    } else if (kind === 'bars') {
      for (i = 0; i < 8; i++) s += '<rect x="-24" y="' + (-94 + i * 15) + '" width="48" height="7" rx="2" fill="' + ink + '"/>';
      s += '<circle cx="0" cy="66" r="17" fill="none" stroke="' + ink + '" stroke-width="6"/>';
    } else {
      for (i = 0; i < 5; i++) s += '<circle cx="' + (-12 + (i % 2) * 24) + '" cy="' + (-80 + i * 22) + '" r="5" fill="' + ink + '"/>';
      s += '<path d="M0 50l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1z" fill="' + ink + '"/>';
    }
    return s;
  }
  function soleOutline(kind) {
    return kind === 'star' ? 'M0 -100q30 0 30 40v40q0 24 -10 34q14 20 12 52q-6 22 -32 22q-26 0 -32 -22q-2 -32 12 -52q-10 -10 -10 -34v-40q0 -40 30 -40z'
      : 'M0 -112q36 0 38 46v46q0 22 -12 34q18 22 14 58q-6 28 -40 28q-34 0 -40 -28q-4 -36 14 -58q-12 -12 -12 -34v-46q2 -46 38 -46z';
  }
  /* a big drawing of one print, for a close look */
  function sole(kind, wet) {
    var bg = wet ? '#1d2a38' : '#9a9384', fill = wet ? '#0b1420' : '#c9c1ae', ink = wet ? '#5f86a8' : '#7d7564';
    return '<svg viewBox="-120 -140 240 280" xmlns="http://www.w3.org/2000/svg"><rect x="-120" y="-140" width="240" height="280" fill="' + bg + '"/>' +
      '<g transform="translate(-28 -6) rotate(-6)' + (kind === 'star' ? ' scale(.82)' : '') + '"><path d="' + soleOutline(kind) + '" fill="' + fill + '" stroke="' + ink + '" stroke-width="3"/>' + solePattern(kind, ink) + '</g>' +
      (wet ? '<g fill="#9fc6e6" opacity=".6"><circle cx="50" cy="-60" r="4"/><circle cx="70" cy="30" r="3"/><circle cx="-80" cy="90" r="3.5"/><ellipse cx="40" cy="96" rx="16" ry="5"/></g>' : '<g fill="#e3dccb" opacity=".7"><circle cx="60" cy="-80" r="2"/><circle cx="74" cy="12" r="1.6"/><circle cx="-86" cy="70" r="2"/></g>') +
      '<text x="0" y="128" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="15" letter-spacing="2" fill="' + (wet ? '#cfe2f2' : '#3a362c') + '" text-anchor="middle">' + (wet ? 'WET, AND SHINING IN THE TORCH' : 'DRY, PALE AND DUSTY') + '</text></svg>';
  }
  /* a line of prints along pts [[x, y, scale], ...]: left, right, left ... each turned the way it walks */
  function trail(pts, kind, wet, cls) {
    var s = '<g class="' + (cls || '') + '">', i, a, b, ang, k, x, y, sc, side;
    var fill = wet ? 'rgba(150,190,225,.55)' : 'rgba(210,200,175,.5)', ink = wet ? 'rgba(220,240,255,.75)' : 'rgba(120,110,90,.6)';
    for (i = 0; i < pts.length - 1; i++) {
      a = pts[i]; b = pts[i + 1];
      ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 90;
      for (k = 0; k < 3; k++) {
        x = a[0] + (b[0] - a[0]) * k / 3; y = a[1] + (b[1] - a[1]) * k / 3; sc = (a[2] + (b[2] - a[2]) * k / 3) * 0.27; side = (i * 3 + k) % 2 ? 1 : -1;
        s += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + sc.toFixed(3) + ' ' + (sc * 0.55).toFixed(3) + ') translate(' + (side * 34) + ' 0)">' +
          '<path d="' + soleOutline(kind) + '" fill="' + fill + '"/>' + (kind === 'zig' ? '<path d="M-20 -60l10 -8 10 8 10 -8 10 8M-20 -20l10 -8 10 8 10 -8 10 8" stroke="' + ink + '" stroke-width="6" fill="none"/>' : kind === 'bars' ? '<path d="M-22 -70h44M-22 -40h44M-22 -10h44" stroke="' + ink + '" stroke-width="7"/><circle cx="0" cy="66" r="16" fill="none" stroke="' + ink + '" stroke-width="6"/>' : '<path d="M0 54l6 13 14 1 -11 9 4 14 -13 -8 -13 8 4 -14 -11 -9 14 -1z" fill="' + ink + '"/>') + '</g>';
      }
    }
    return s + '</g>';
  }

  /* ---------- the radio card ---------- */
  var ABC = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India', 'Juliet', 'Kilo', 'Lima', 'Mike', 'November', 'Oscar', 'Papa', 'Quebec', 'Romeo', 'Sierra', 'Tango', 'Uniform', 'Victor', 'Whiskey', 'X-ray', 'Yankee', 'Zulu'];
  var RCARD = '<h4>Radio card · Colverton City Museum · night patrol</h4>' +
    '<p>1. Say who you are calling, then who you are: &ldquo;Control, this is Patrol.&rdquo; End with &ldquo;over&rdquo;.<br>2. Say WHERE you are before you say WHAT you see.<br>3. Times in four figures: 22.06 is &ldquo;twenty-two oh six&rdquo;.<br>' +
    '4. If Control&rsquo;s picture and your own eyes do not agree, say so. Then say exactly what you see.<br>5. Never open a door when you do not know what is behind it.<br>6. Spell every name:</p>' +
    '<div class="abc">' + ABC.map(function (w) { return '<span><b>' + w.charAt(0) + '</b> ' + w + '</span>'; }).join('') + '</div>' +
    '<p>On the back, in pencil, somebody has written: &ldquo;The cameras see more than you. You see better than the cameras.&rdquo;</p>';
  function radioCard() { ER.read({ html: RCARD, cls: 'rcard', clue: { id: 'rcard', title: 'Your radio card', kind: 'On your belt' } }); }

  /* ---------- small sounds ---------- */
  var sfx = {
    beep: function (good) { ER.tone({ f: good ? 1760 : 880, dur: 0.12, peak: 0.07, type: 'square' }); if (good) ER.tone({ f: 2200, dur: 0.16, peak: 0.06, type: 'square', when: 0.14 }); },
    radio: function () { ER.burst({ type: 'highpass', f: 2400, dur: 0.16, peak: 0.07, a: 0.01 }); ER.tone({ type: 'square', f: 1300, dur: 0.05, peak: 0.03, when: 0.15 }); },
    tape: function () { ER.burst({ type: 'highpass', f: 3000, f2: 1400, dur: 0.45, peak: 0.12, a: 0.02 }); },
    lock: function () { ER.sfx.click(); ER.tone({ f: 300, f2: 180, dur: 0.12, peak: 0.12, when: 0.08 }); ER.burst({ dur: 0.04, f: 2600, q: 3, peak: 0.12, when: 0.18 }); },
    step: function () { ER.burst({ type: 'lowpass', f: 420, dur: 0.12, peak: 0.12, a: 0.01 }); ER.burst({ type: 'lowpass', f: 380, dur: 0.12, peak: 0.1, a: 0.01, when: 0.42 }); },
    lightsOn: function () { [0, 0.09, 0.2].forEach(function (w) { ER.burst({ dur: 0.03, f: 3200, q: 4, peak: 0.12, when: w }); }); ER.tone({ f: 100, dur: 1.2, peak: 0.02, when: 0.2, type: 'sawtooth' }); }
  };

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, tell: tell, hear: hear, heard: heard, linked: linked, torch: torch, lights: lights,
    sole: sole, trail: trail, radioCard: radioCard, RCARD: RCARD, sfx: sfx, mins: mins };
})();
