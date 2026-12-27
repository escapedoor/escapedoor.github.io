/* Salt to Taste, part A (the cook) - what every room of this part shares.
   CK.card(...)        the order ticket in the top left corner that says what to tell or ask the partner first
   CK.thing(...)       a thing in the scene that answers a click with a line (and a name tag)
   CK.look(...)        a close look at one thing, with buttons
   CK.says(...)        a "your partner says ..." button for two people who are not linked (hidden while linked)
   CK.tell / CK.hear   the link: what this screen DOES goes across (never what it reads); what the other screen does comes back
   CK.clock(h, m)      the kitchen clock, drawn (it is ten minutes fast, but nothing on this screen says so)
   CK.PHOTO            the photograph on the kitchen wall (room I, and again in the notebook) */
window.CK = (function () {
  'use strict';
  var D = document, cardEl = null, trayEl = null;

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
    var box = ER.el('div', 'ck'), api;
    box.innerHTML = '<div class="ck-pic"></div><div class="ck-body"><h5><small></small></h5><div class="ck-text"></div><p class="ck-msg"></p><div class="ck-acts"></div></div>';
    box.querySelector('.ck-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.ck-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.ck-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.ck-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.ck-text').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        var a = box.querySelector('.ck-acts'); a.innerHTML = '';
        (list || []).forEach(function (x) {
          var b = ER.el('button', 'btn' + (x.cls ? ' ' + x.cls : ''), x.label); b.type = 'button';
          if (x.id) b.id = x.id;
          if (x.off) b.disabled = true;
          b.addEventListener('click', function () { x.fn(api, b); });
          a.appendChild(b);
        });
      }
    };
    api.acts(o.acts);
    if (o.msg) api.msg(o.msg);
    ER.open(o.lock === false ? 'ov-look' : 'ov-lock', box, o.onClose);
    return api;
  }

  /* ---------- the link ---------- */
  function linked() { return !!(window.Link && Link.linked()); }
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? true : v); }
  /* fn(value) once, when the partner's screen says k */
  function hear(k, fn) { if (window.Link) Link.when(k, fn); }
  /* fn(value) every time the partner's screen says something new for k (a count that goes up) */
  function hearEach(k, fn) {
    if (!window.Link) return;
    var last;
    Link.on(function () { var v = Link.get(k); if (v !== undefined && v !== null && v !== false && v !== last) { last = v; fn(v); } });
  }
  /* buttons for two people who are not linked: "your partner says ..."; hidden while the screens are linked */
  var trayItems = {};
  function paintTray() {
    if (!trayEl) return;
    var any = false, k;
    for (k in trayItems) if (trayItems[k]) any = true;
    trayEl.classList.toggle('on', any && !linked());
  }
  function says(id, label, fn) {
    if (!trayEl) {
      trayEl = ER.el('div', 'ptray', '<small>Not linked? When your partner says so:</small>');
      D.body.appendChild(trayEl);
      setInterval(paintTray, 1000);
    }
    unsay(id);
    var b = ER.el('button', '', label); b.type = 'button'; b.setAttribute('data-say', id);
    b.addEventListener('click', function () { unsay(id); fn(); });
    trayEl.appendChild(b); trayItems[id] = b;
    paintTray();
  }
  function unsay(id) { var b = trayItems[id]; if (b && b.parentNode) b.parentNode.removeChild(b); trayItems[id] = null; paintTray(); }

  /* ---------- the kitchen clock: plain numbers, a black rim, a red second hand ---------- */
  function clock(h, m, big) {
    var s = '<svg viewBox="0 0 220 220" width="220" height="220" xmlns="http://www.w3.org/2000/svg"><circle cx="110" cy="110" r="106" fill="#1d1d1d"/><circle cx="110" cy="110" r="94" fill="#fbf8ef"/>', i, a;
    for (i = 0; i < 60; i++) {
      a = i * 6 * Math.PI / 180;
      s += '<path d="M' + (110 + (i % 5 ? 86 : 80) * Math.sin(a)).toFixed(1) + ' ' + (110 - (i % 5 ? 86 : 80) * Math.cos(a)).toFixed(1) + 'L' + (110 + 91 * Math.sin(a)).toFixed(1) + ' ' + (110 - 91 * Math.cos(a)).toFixed(1) + '" stroke="#1d1d1d" stroke-width="' + (i % 5 ? 1.2 : 3.2) + '"/>';
    }
    for (i = 1; i <= 12; i++) {
      a = i * 30 * Math.PI / 180;
      s += '<text x="' + (110 + 65 * Math.sin(a)).toFixed(1) + '" y="' + (110 - 65 * Math.cos(a) + 8).toFixed(1) + '" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="23" fill="#1d1d1d" text-anchor="middle">' + i + '</text>';
    }
    var ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    s += '<text x="110" y="148" font-family="Space Mono,monospace" font-weight="700" font-size="9" letter-spacing="2" fill="#9a3a24" text-anchor="middle">JUPP&#8217;S</text>' +
      '<g transform="rotate(' + ha.toFixed(1) + ' 110 110)"><path d="M110 122V66" stroke="#1d1d1d" stroke-width="8" stroke-linecap="round"/></g>' +
      '<g transform="rotate(' + ma.toFixed(1) + ' 110 110)"><path d="M110 126V34" stroke="#1d1d1d" stroke-width="4.5" stroke-linecap="round"/></g>' +
      '<g transform="rotate(' + (big ? 200 : 140) + ' 110 110)"><path d="M110 132V30" stroke="#c4372b" stroke-width="1.6"/></g><circle cx="110" cy="110" r="6" fill="#c4372b"/></svg>';
    return s;
  }

  /* ---------- the photograph on the wall: Jupp's, 1979 ---------- */
  function forks(cx, cy, rx, ry, n) {
    var s = '', i, a, x1, y1, x2, y2;
    for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2;
      x1 = cx + (rx - 7) * Math.cos(a); y1 = cy + (ry - 5) * Math.sin(a); x2 = cx + (rx + 1) * Math.cos(a); y2 = cy + (ry + 1) * Math.sin(a);
      s += '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
    }
    return s;
  }
  var PHOTO = '<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg"><rect width="600" height="400" fill="#c98a4a"/>' +
    '<rect width="600" height="400" fill="#7a3a12" opacity=".25"/>' +
    /* the wall behind, bunting, the people */
    '<rect width="600" height="180" fill="#b8763c"/><path d="M0 40q75 40 150 0t150 0t150 0t150 0" stroke="#5a2a10" stroke-width="2" fill="none"/>' +
    '<g fill="#e8c27a"><path d="M20 46l14 26 12-22z"/><path d="M95 58l14 26 12-24z"/><path d="M180 46l14 26 12-22z"/><path d="M260 56l14 26 12-24z"/><path d="M340 46l14 26 12-22z"/><path d="M420 58l14 26 12-24z"/><path d="M500 46l14 26 12-22z"/></g>' +
    '<g fill="#6a3416"><circle cx="70" cy="150" r="26"/><path d="M30 240q0-70 40-76q40 6 40 76z"/><circle cx="170" cy="138" r="24"/><path d="M134 240q0-74 36-80q38 6 36 80z"/>' +
    '<circle cx="430" cy="142" r="25"/><path d="M394 240q0-72 36-78q38 6 36 78z"/><circle cx="530" cy="150" r="26"/><path d="M492 240q0-70 38-76q40 6 38 76z"/></g>' +
    /* a girl of ten in a paper crown at the end of the table (Jacqui, 1991), and her mother at the back in an apron, with the knife */
    '<g><path d="M78 240q0-40 34-44q36 4 34 44z" fill="#c4372b"/><circle cx="112" cy="176" r="22" fill="#e0a878"/><path d="M90 166l5-22 9 13 8-17 8 17 9-13 5 22z" fill="#f2d24a" stroke="#a8761a" stroke-width="1.5"/></g>' +
    '<g fill="#5a2a10"><circle cx="300" cy="104" r="26"/><path d="M262 240q0-96 38-104q40 8 38 104z"/></g><path d="M280 150h40v80h-40z" fill="#efd9a8" opacity=".85"/>' +
    '<path d="M300 78q-30 2-28 30q8-16 28-18q20 2 28 18q2-28-28-30z" fill="#3a1a08"/>' +
    /* the table */
    '<path d="M-10 236H610V400H-10z" fill="#efd9a8"/><path d="M-10 236H610" stroke="#a8763a" stroke-width="4"/>' +
    '<g fill="#fff6e0" stroke="#a8763a" stroke-width="2"><ellipse cx="70" cy="300" rx="44" ry="14"/><ellipse cx="530" cy="300" rx="44" ry="14"/><ellipse cx="150" cy="360" rx="40" ry="12"/><ellipse cx="450" cy="360" rx="40" ry="12"/></g>' +
    '<g stroke="#a8763a" stroke-width="5" stroke-linecap="round"><path d="M120 270l-8 40"/><path d="M482 270l8 40"/></g>' +
    /* the pie: an oval dish with two little handles, three leaves, a J, and the edge pressed down all round with a fork */
    '<ellipse cx="300" cy="300" rx="132" ry="58" fill="#f6f1e6" stroke="#8a5a2a" stroke-width="3"/>' +
    '<path d="M164 292q-26 0-26 10q0 10 26 10" fill="#f6f1e6" stroke="#8a5a2a" stroke-width="3"/><path d="M436 292q26 0 26 10q0 10-26 10" fill="#f6f1e6" stroke="#8a5a2a" stroke-width="3"/>' +
    '<ellipse cx="300" cy="296" rx="114" ry="47" fill="#d99a3c"/><ellipse cx="300" cy="292" rx="100" ry="38" fill="#e8b45a"/>' +
    '<g stroke="#9a5a1a" stroke-width="2.2">' + forks(300, 296, 114, 47, 46) + '</g>' +
    '<g fill="#c9822e" stroke="#8a4a14" stroke-width="2"><path d="M232 288q22-24 44-2q-22 24-44 2z"/><path d="M324 286q22-24 44-2q-22 24-44 2z"/><path d="M278 314q22-22 44 0q-22 22-44 0z"/></g>' +
    '<g stroke="#8a4a14" stroke-width="1.4"><path d="M236 288h36M328 286h36M282 314h36"/></g>' +
    '<path d="M306 266v26q0 10-10 10q-8 0-10-8" stroke="#6a3410" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<g fill="#fff6e0" opacity=".5"><path d="M276 252q4-14 0-24M300 248q4-14 0-24M324 252q4-14 0-24" stroke="#fff6e0" stroke-width="3" fill="none"/></g>' +
    '<rect width="600" height="400" fill="none" stroke="#f4eee0" stroke-width="14"/></svg>';

  /* ---------- small kitchen sounds ---------- */
  var sfx = {
    sizzle: function () { ER.burst({ type: 'highpass', f: 3200, dur: 1.4, peak: 0.07, a: 0.08 }); },
    tick: function () { ER.burst({ dur: 0.025, f: 2400, q: 5, peak: 0.12 }); ER.tone({ f: 1250, dur: 0.03, peak: 0.04 }); },
    ping: function () { ER.tone({ f: 1760, dur: 0.9, peak: 0.08 }); ER.tone({ f: 2637, dur: 0.6, peak: 0.03, when: 0.01 }); },
    thunk: function () { ER.tone({ f: 110, f2: 70, dur: 0.18, peak: 0.25 }); ER.burst({ type: 'lowpass', f: 500, dur: 0.12, peak: 0.12 }); },
    pour: function () { ER.burst({ type: 'bandpass', f: 900, f2: 600, q: 1.2, dur: 0.7, peak: 0.08, a: 0.06 }); },
    flour: function () { ER.burst({ type: 'highpass', f: 1800, dur: 0.35, peak: 0.06, a: 0.05 }); },
    knock: function () { ER.burst({ type: 'lowpass', f: 700, dur: 0.06, peak: 0.3 }); }
  };

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, says: says, unsay: unsay, linked: linked, tell: tell, hear: hear, hearEach: hearEach,
    clock: clock, PHOTO: PHOTO, forks: forks, sfx: sfx, mins: mins };
})();
