/* On Cue - what every room of both parts shares. The same file is in theatre-a and theatre-b: change both.
   TH.card(parts)            the card in the top left corner that says what to tell or ask the partner first
   TH.thing(sel, word, text, busy)   a thing in the scene that answers a click with a line (and a name tag)
   TH.look(o)                a close look at one thing, with buttons ({kicker, title, pic, text, acts, msg, lock, onClose})
   TH.partner(key, label, fn)   something the partner does on the other screen: shown by itself when the screens are
                             linked (Link.when), and a button for two people who are not linked ("Your partner says ...")
   TH.tell(key, value)       tell the other screen what this player has done (never what they have read)
   TH.ready(flag, file, label)  the door is open: show the button at the bottom; the partner's screen may press it too
   TH.sfx                    the theatre's own small sounds */
window.TH = (function () {
  'use strict';
  var D = document, cardEl = null, stackEl = null;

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
        var t = typeof text === 'function' ? text() : text;
        if (word) ER.wordAt(e.clientX, e.clientY, word);
        if (t) ER.say(t);
      });
    });
  }

  function look(o) {
    var box = ER.el('div', 'pn' + (o.cls ? ' ' + o.cls : '')), api;
    box.innerHTML = '<div class="pn-pic"></div><div class="pn-body"><h5><small></small></h5><div class="pn-text"></div><p class="pn-msg"></p><div class="pn-acts"></div></div>';
    box.querySelector('.pn-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.pn-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.pn-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.pn-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.pn-text').innerHTML = ER.gloss(t || ''); },
      title: function (t) { var h = box.querySelector('h5'); h.lastChild.textContent = t; },
      acts: function (list) {
        var a = box.querySelector('.pn-acts'); a.innerHTML = '';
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

  /* ---------- the other screen ---------- */
  function stack() {
    if (!stackEl) { stackEl = ER.el('div', 'pstack'); D.body.appendChild(stackEl); }
    return stackEl;
  }
  function partner(key, label, fn) {
    var b = ER.el('button', 'pbtn', label), done = false;
    b.type = 'button'; b.setAttribute('data-k', key);
    stack().appendChild(b);
    function fire(v, byLink) {
      if (done) return; done = true;
      if (b.parentNode) b.parentNode.removeChild(b);
      fn(v, !!byLink);
    }
    b.addEventListener('click', function () { fire(true, false); });
    if (window.Link) Link.when(key, function (v) { fire(v, true); });
    return { fire: fire, done: function () { return done; }, drop: function () { done = true; if (b.parentNode) b.parentNode.removeChild(b); } };
  }
  function tell(k, v) { if (window.Link) Link.set(k, v === undefined ? 1 : v); }
  /* something on the other screen that changes nothing here but the picture: no button needed */
  function hear(k, fn) { if (window.Link) Link.when(k, fn); }

  function ready(flag, file, label, partnerRoom) {
    var b = ER.$('#go');
    if (label) b.textContent = label;
    if (file) ER.flag(flag, file);
    b.classList.toggle('on', !!(file || ER.flag(flag)));
    if (partnerRoom && window.Link && !b.getAttribute('data-f')) { b.setAttribute('data-f', '1'); Link.follow(b, partnerRoom); }
  }

  /* ---------- sounds ---------- */
  var sfx = {
    laugh: function (big) {
      var i, n = big ? 14 : 8;
      for (i = 0; i < n; i++) ER.burst({ type: 'bandpass', f: 380 + Math.random() * 700, q: 2.5, dur: 0.16 + Math.random() * 0.12, peak: 0.06 + Math.random() * 0.05, a: 0.03, when: i * 0.11 + Math.random() * 0.05 });
    },
    applause: function () {
      for (var i = 0; i < 40; i++) ER.burst({ type: 'highpass', f: 1500 + Math.random() * 2500, dur: 0.05, peak: 0.05 + Math.random() * 0.05, when: i * 0.06 + Math.random() * 0.05 });
    },
    thud: function () { ER.burst({ type: 'lowpass', f: 300, dur: 0.18, peak: 0.4, a: 0.005 }); ER.tone({ f: 90, f2: 60, dur: 0.15, peak: 0.3 }); },
    rattle: function () { for (var i = 0; i < 3; i++) { ER.burst({ type: 'lowpass', f: 320, dur: 0.14, peak: 0.35, when: i * 0.22 }); ER.burst({ dur: 0.04, f: 2400, q: 3, peak: 0.08, when: i * 0.22 + 0.02 }); } },
    doorbell: function () { ER.tone({ type: 'triangle', f: 659, dur: 0.6, peak: 0.12 }); ER.tone({ type: 'triangle', f: 523, dur: 0.9, peak: 0.12, when: 0.45 }); },
    wind: function () { ER.burst({ type: 'bandpass', f: 400, f2: 900, q: 1.4, dur: 2.2, peak: 0.12, a: 0.6 }); },
    chime: function () { [0, 0.6].forEach(function (w) { ER.tone({ f: 784, dur: 1.2, peak: 0.08, when: w }); ER.tone({ f: 1568, dur: 0.8, peak: 0.03, when: w }); }); },
    sea: function () { ER.burst({ type: 'lowpass', f: 700, f2: 300, dur: 3.2, peak: 0.16, a: 1.2 }); },
    switch: function () { ER.burst({ dur: 0.03, f: 3500, q: 2, peak: 0.18 }); ER.tone({ f: 120, dur: 0.06, peak: 0.1 }); },
    step: function () { ER.burst({ type: 'lowpass', f: 500, dur: 0.07, peak: 0.12 }); }
  };

  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  /* the last room of each part: the numbers, the notebook, the way back, the writing task */
  function ending(o) {
    var st = ER.state(), m = mins(), hn = ER.hintsUsed();
    ER.$('#d-time').textContent = o.timeLine + ' ' + m + (m === 1 ? ' minute.' : ' minutes.');
    ER.$('#d-hints').textContent = hn ? 'Hints asked for: ' + hn + '.' : 'Hints asked for: none at all.';
    ER.$('#d-words').textContent = 'In your notebook: ' + st.clues.length + ' things and ' + Object.keys(st.words).length + ' words.';
    ER.$('#done').classList.add('on');
    if (ending.wired) return;
    ending.wired = true;
    ER.$('#b-book').addEventListener('click', ER.notebook);
    ER.$('#b-know').addEventListener('click', function () { ER.read({ html: o.know, cls: 'know', clue: { id: 'know', title: 'What you now know', kind: 'The end' } }); });
    ER.$('#b-lobby').addEventListener('click', function () { ER.leave('../index.html'); });
    ER.$('#b-reset').addEventListener('click', function () {
      var b = ER.$('#b-reset');
      if (b.getAttribute('data-sure')) { ER.resetStory(); location.href = '../index.html'; return; }
      b.setAttribute('data-sure', '1'); b.textContent = 'this empties your notebook. click again to do it';
    });
    ER.$('#b-task').addEventListener('click', function () {
      var saved = ER.flag('task') || {}, box = ER.el('div', 'rp');
      box.innerHTML = o.task + '<textarea id="r1"></textarea><div class="count"></div><label for="r2">Written by</label><input type="text" id="r2" maxlength="60">' +
        '<div class="foot"><span>Nobody marks this. It is saved in this browser as you write.</span><button type="button" class="btn" id="r-print">Print</button><button type="button" class="btn" id="r-done">Done</button></div>';
      ER.glossIn(box, '.rp > p');
      box.querySelector('#r1').value = saved.r1 || ''; box.querySelector('#r2').value = saved.r2 || '';
      function keep() {
        var t = { r1: box.querySelector('#r1').value, r2: box.querySelector('#r2').value }, n = (t.r1.match(/[A-Za-z0-9’']+/g) || []).length;
        box.querySelector('.count').textContent = n + (n === 1 ? ' word' : ' words');
        ER.flag('task', t);
      }
      box.addEventListener('input', keep);
      box.addEventListener('keydown', function (e) { e.stopPropagation(); });
      box.querySelector('#r-print').addEventListener('click', function () { keep(); window.print(); });
      box.querySelector('#r-done').addEventListener('click', ER.close);
      ER.open('ov-report', box); keep();
    });
  }

  return { card: card, thing: thing, look: look, partner: partner, tell: tell, hear: hear, ready: ready, sfx: sfx, mins: mins, ending: ending };
})();
