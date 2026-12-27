/* Last Song from Upstairs - what every room of both parts shares (the same file is in radio-a and radio-b).
   RD.card(parts)          the card in the top left corner: what to ask or tell the partner first
   RD.thing(sel, word, text, busy)   a thing in the scene that answers a click with a line (and a name tag)
   RD.look(o)              a close look at one thing, with buttons (an overlay)
   RD.counter(vals, start, o)        a number or a word set with arrows
   RD.live(key, label, fn) a live moment: fn() runs once, when the partner's screen says key (linked), or when the
                           player presses the button "Your partner says: label" (unlinked). Remembered in the story.
   RD.did(key)             tell the partner's screen what this player has just done (Link.set)
   RD.onair(o)             a conversation on air: questions to choose, and what the caller answers
   RD.follow(button, room) the exit button is pressed by itself when the partner is through the room that goes with it
   RD.sfx                  small sounds of a radio station */
window.RD = (function () {
  'use strict';
  var D = document, cardEl = null, relay = null;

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

  /* o = {kicker, title, pic, text, acts: [{id, label, fn(api), cls}], msg, lock (false = a plain look), onClose, cls} */
  function look(o) {
    var box = ER.el('div', 'cl' + (o.cls ? ' ' + o.cls : '')), api;
    box.innerHTML = '<div class="cl-pic"></div><div class="cl-body"><h5><small></small></h5><div class="cl-text"></div><p class="cl-msg"></p><div class="cl-acts"></div></div>';
    box.querySelector('.cl-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.cl-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.cl-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.cl-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.cl-text').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        var a = box.querySelector('.cl-acts'); a.innerHTML = '';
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

  /* vals: the values in order; o.big: also arrows that jump ten at a time; o.id; o.cls; o.change */
  function counter(vals, start, o) {
    o = o || {};
    var i = Math.max(0, vals.indexOf(start)), el = ER.el('span', 'ctr' + (o.cls ? ' ' + o.cls : ''));
    el.innerHTML = (o.big ? '<button type="button" data-d="-10" title="ten down">&laquo;</button>' : '') + '<button type="button" data-d="-1" title="down">&#9660;</button><b></b>' +
      '<button type="button" data-d="1" title="up">&#9650;</button>' + (o.big ? '<button type="button" data-d="10" title="ten up">&raquo;</button>' : '');
    if (o.id) el.id = o.id;
    function show() { el.querySelector('b').textContent = vals[i]; }
    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      i = (i + parseInt(b.getAttribute('data-d'), 10) + vals.length * 10) % vals.length; show(); ER.sfx.tick(0.6);
      if (o.change) o.change();
    });
    show();
    return { el: el, value: function () { return vals[i]; }, set: function (v) { var j = vals.indexOf(v); if (j >= 0) { i = j; show(); } } };
  }
  function range(a, b, pad) {
    var out = [], v, s;
    for (v = a; v <= b; v++) { s = String(v); while (s.length < (pad || 0)) s = '0' + s; out.push(s); }
    return out;
  }

  /* ---------- the two screens ---------- */
  function linked() { return !!(window.Link && Link.linked()); }
  function did(key, v) { if (window.Link) Link.set(key, v === undefined ? 1 : v); }
  function relayBox() {
    if (!relay) {
      relay = ER.el('div', 'relay');
      D.body.appendChild(relay);
      setInterval(paintRelay, 1000);
    }
    return relay;
  }
  function paintRelay() { if (relay) relay.classList.toggle('gone', linked() || !relay.querySelector('button')); }
  /* fn(fromLink) runs once. A story flag keeps it, so a reloaded room shows what had happened. */
  function live(key, label, fn) {
    var fk = 'live-' + ER.cfg.id + '-' + key, b = null;
    function go(fromLink) {
      if (ER.flag(fk)) return;
      ER.flag(fk, 1);
      if (b && b.parentNode) b.parentNode.removeChild(b);
      paintRelay();
      fn(!!fromLink, false);
    }
    if (ER.flag(fk)) { fn(false, true); return; }
    b = ER.el('button', 'rl', '<small>Your partner says</small>' + label); b.type = 'button';
    b.setAttribute('data-live', key);
    b.addEventListener('click', function () { go(false); });
    relayBox().appendChild(b);
    paintRelay();
    if (window.Link) Link.when(key, function () { go(true); });
  }
  function seen(key) { return !!ER.flag('live-' + ER.cfg.id + '-' + key); }
  function follow(button, room) { if (window.Link && button) Link.follow(button, room); }

  /* ---------- a conversation on air ----------
     o = {who, role, face, intro, qs: [{id, q, kind: 'open'|'closed'|'follow', after: id, a}], clue: {id, title}, flag, done(asked)}
     A question marked 'follow' shows only once the question it follows has been asked. */
  function onair(o) {
    var asked = ER.flag(o.flag) || [], box = ER.el('div', 'oa');
    box.innerHTML = '<div class="oa-face">' + (o.face || '') + '<b></b><small></small></div><div class="oa-mid"><div class="oa-log"></div></div><div class="oa-qs"><h6>Ask her</h6><div class="oa-list"></div><p class="oa-key"><span class="k-open">open</span> <span class="k-closed">closed</span> <span class="k-follow">follow-up</span></p></div>';
    box.querySelector('.oa-face b').textContent = o.who; box.querySelector('.oa-face small').textContent = o.role || '';
    var log = box.querySelector('.oa-log'), list = box.querySelector('.oa-list');
    function byId(id) { return o.qs.filter(function (x) { return x.id === id; })[0]; }
    function line(q) { return '<p class="oa-q">' + q.q + '</p><p class="oa-a">' + q.a + '</p>'; }
    function fill() {
      log.innerHTML = ER.gloss('<p class="oa-note">' + o.intro + '</p>' + asked.map(function (id) { return line(byId(id)); }).join(''));
      log.scrollTop = log.scrollHeight;
      list.innerHTML = '';
      o.qs.forEach(function (q) {
        if (q.after && asked.indexOf(q.after) < 0) return;
        var b = ER.el('button', 'oa-b k-' + (q.kind || 'open') + (asked.indexOf(q.id) >= 0 ? ' asked' : ''), q.q); b.type = 'button';
        b.setAttribute('data-q', q.id);
        b.addEventListener('click', function () {
          if (asked.indexOf(q.id) < 0) { asked.push(q.id); ER.flag(o.flag, asked); }
          ER.sfx.click(); fill();
        });
        list.appendChild(b);
      });
    }
    fill();
    ER.open('ov-air', box, function () {
      if (asked.length && o.clue) ER.addClue(o.clue.id, o.clue.title, '<h4>' + o.clue.title + '</h4>' + asked.map(function (id) { return line(byId(id)); }).join(''), 'air', 'On air');
      if (o.done) o.done(asked);
    });
  }

  /* ---------- small sounds of a radio station ---------- */
  var sfx = {
    buzz: function () { [0, 0.22].forEach(function (w) { ER.tone({ type: 'square', f: 420, dur: 0.16, peak: 0.035, when: w }); ER.tone({ type: 'square', f: 470, dur: 0.16, peak: 0.03, when: w }); }); },
    ding: function () { ER.tone({ f: 1320, dur: 0.9, peak: 0.08 }); ER.tone({ f: 1980, dur: 0.6, peak: 0.03 }); },
    crackle: function () { for (var i = 0; i < 9; i++) ER.burst({ type: 'highpass', f: 3000 + Math.random() * 3000, dur: 0.03, peak: 0.12, when: i * 0.06 + Math.random() * 0.04 }); },
    jingle: function () { [[523.25, 0], [659.25, 0.28], [587.33, 0.56]].forEach(function (n) { ER.tone({ type: 'triangle', f: n[0], dur: 0.42, peak: 0.08, when: n[1] }); ER.tone({ type: 'sine', f: n[0] * 1.5, dur: 0.38, peak: 0.03, when: n[1] }); }); },
    fader: function () { ER.burst({ type: 'bandpass', f: 900, f2: 1600, q: 2, dur: 0.18, peak: 0.07, a: 0.03 }); },
    plug: function () { ER.tone({ f: 160, f2: 90, dur: 0.12, peak: 0.2 }); ER.burst({ dur: 0.04, f: 2400, q: 2, peak: 0.12 }); },
    lift: function () { ER.tone({ type: 'sawtooth', f: 110, f2: 140, dur: 1.2, peak: 0.03, a: 0.2 }); },
    paper: function () { ER.sfx.paper(); }
  };

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  /* the last room's card: the time, the hints, the notebook, a task, the way out */
  function ending(o) {
    var st = ER.state(), m = mins(), hn = ER.hintsUsed(), $ = ER.$;
    $('#d-time').textContent = o.timeLine + ' ' + m + (m === 1 ? ' minute.' : ' minutes.');
    $('#d-hints').textContent = hn ? 'Hints asked for: ' + hn + '.' : 'Hints asked for: none at all.';
    $('#d-words').textContent = 'In your notebook: ' + st.clues.length + ' things and ' + Object.keys(st.words).length + ' words.';
    $('#done').classList.add('on');
  }
  function endButtons(task) {
    var $ = ER.$;
    $('#b-book').addEventListener('click', ER.notebook);
    $('#b-know').addEventListener('click', function () { ER.read({ html: ER.$('#know').innerHTML, cls: 'know', clue: { id: 'know', title: 'What you now know', kind: 'At the end' } }); });
    $('#b-lobby').addEventListener('click', function () { ER.leave('../index.html'); });
    $('#b-reset').addEventListener('click', function () {
      var b = $('#b-reset');
      if (b.getAttribute('data-sure')) { ER.resetStory(); location.href = '../index.html'; return; }
      b.setAttribute('data-sure', '1'); b.textContent = 'this empties your notebook. click again to do it';
    });
    $('#b-task').addEventListener('click', function () {
      var saved = ER.flag('task') || {}, box = ER.el('div', 'rp');
      box.innerHTML = task + '<textarea id="r1"></textarea><div class="count"></div><label for="r2">Written by</label><input type="text" id="r2" maxlength="60">' +
        '<div class="foot"><span>Nobody marks this. It is saved in this browser as you write.</span><button type="button" class="btn" id="r-print">Print</button><button type="button" class="btn" id="r-done">Done</button></div>';
      ER.glossIn(box, '.rp > p');
      box.querySelector('#r1').value = saved.r1 || ''; box.querySelector('#r2').value = saved.r2 || '';
      function keep() {
        var ob = { r1: box.querySelector('#r1').value, r2: box.querySelector('#r2').value }, n = (ob.r1.match(/[A-Za-z’']+/g) || []).length;
        box.querySelector('.count').textContent = n + (n === 1 ? ' word' : ' words');
        ER.flag('task', ob);
      }
      box.addEventListener('input', keep);
      box.addEventListener('keydown', function (e) { e.stopPropagation(); });
      box.querySelector('#r-print').addEventListener('click', function () { keep(); window.print(); });
      box.querySelector('#r-done').addEventListener('click', ER.close);
      ER.open('ov-report', box); keep();
    });
  }

  return { card: card, thing: thing, look: look, counter: counter, range: range, live: live, seen: seen, did: did, linked: linked, follow: follow,
    onair: onair, sfx: sfx, mins: mins, ending: ending, endButtons: endButtons };
})();
