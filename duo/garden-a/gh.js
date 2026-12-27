/* Wait for It, part A (the volunteer in the glasshouse) - what every room of this part shares.
   GH.card(...)    the label in the top left corner that says what to tell or ask the partner first
   GH.thing(...)   a thing in the scene that answers a click with a line (and a name tag)
   GH.look(...)    a close look at one thing, in the torch beam, with buttons
   GH.therm(f)     an old glasshouse thermometer in degrees Fahrenheit: drawn, never written as a number
   GH.hear(k, fn)  fn(value) every time the partner's screen says something new about k (linked screens only)
   GH.tell(k, v)   tell the partner's screen what this player has just done */
window.GH = (function () {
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

  /* o = {kicker, title, pic, text, acts: [{id, label, fn(api), cls}], msg, lock (false = a plain look), onClose} */
  function look(o) {
    var box = ER.el('div', 'gx-look'), api;
    box.innerHTML = '<div class="gx-pic"></div><div class="gx-body"><h5><small></small></h5><div class="gx-text"></div><p class="gx-msg"></p><div class="gx-acts"></div></div>';
    box.querySelector('.gx-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.gx-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.gx-msg').innerHTML = ER.gloss(t || ''); },
      text: function (t) { box.querySelector('.gx-text').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.gx-pic').innerHTML = s; },
      acts: function (list) {
        var a = box.querySelector('.gx-acts'); a.innerHTML = '';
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

  /* An 1891 thermometer on its brass plate, from 30 to 90 degrees Fahrenheit: a long line every 10, a short one every 2. */
  function therm(f) {
    var s = '<svg viewBox="0 0 220 400" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="400" fill="#0c1a1c"/>' +
      '<rect x="40" y="14" width="140" height="372" rx="18" fill="#b8913f" stroke="#6b5220" stroke-width="5"/><rect x="52" y="26" width="116" height="348" rx="12" fill="#efe4c4"/>' +
      '<text x="110" y="52" font-family="Cinzel,serif" font-weight="700" font-size="20" fill="#3a2a10" text-anchor="middle">FAHR.</text>', v, y;
    function Y(t) { return 330 - (t - 30) * 4.2; }
    for (v = 30; v <= 90; v += 2) {
      y = Y(v);
      s += '<path d="M' + (v % 10 ? 96 : 88) + ' ' + y.toFixed(1) + 'h' + (v % 10 ? 10 : 18) + '" stroke="#2a1d0a" stroke-width="' + (v % 10 ? 1.6 : 3) + '"/>';
      if (!(v % 10)) s += '<text x="140" y="' + (y + 7).toFixed(1) + '" font-family="Cinzel,serif" font-weight="700" font-size="19" fill="#2a1d0a" text-anchor="middle">' + v + '</text>';
    }
    s += '<rect x="74" y="64" width="12" height="290" rx="6" fill="#fff" stroke="#9a8a6a" stroke-width="1.5"/>' +
      '<circle cx="80" cy="356" r="13" fill="#b5261c" stroke="#7a1a12" stroke-width="2"/>' +
      '<rect x="77" y="' + Y(f).toFixed(1) + '" width="6" height="' + (356 - Y(f)).toFixed(1) + '" fill="#b5261c"/>' +
      '<text x="110" y="378" font-family="Cinzel,serif" font-size="11" fill="#5a4320" text-anchor="middle">WESSEL &amp; KOOI 1891</text></svg>';
    return s;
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
    tick: function () { ER.burst({ dur: 0.04, f: 2600, q: 5, peak: 0.12 }); ER.tone({ f: 340, dur: 0.05, peak: 0.05 }); },
    hiss: function () { ER.burst({ type: 'highpass', f: 3000, dur: 1.6, peak: 0.12, a: 0.08 }); },
    spit: function () { ER.burst({ type: 'bandpass', f: 900, q: 0.8, dur: 0.3, peak: 0.18 }); ER.sfx.drip(); },
    squeak: function () { ER.tone({ type: 'sawtooth', f: 1300, f2: 1700, dur: 0.18, peak: 0.025, a: 0.03 }); ER.tone({ type: 'sawtooth', f: 1500, f2: 1200, dur: 0.16, peak: 0.02, a: 0.03, when: 0.35 }); },
    rustle: function () { ER.burst({ type: 'bandpass', f: 2400, q: 0.7, dur: 0.35, peak: 0.08, a: 0.06 }); },
    snap: function () { ER.burst({ dur: 0.03, f: 1800, q: 3, peak: 0.25 }); ER.tone({ f: 90, f2: 60, dur: 0.12, peak: 0.12 }); },
    bang: function () { ER.burst({ type: 'lowpass', f: 700, dur: 0.35, peak: 0.45, a: 0.004 }); }
  };

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, therm: therm, hear: hear, tell: tell, sfx: sfx, mins: mins, leaves: leaves };
})();
