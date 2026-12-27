/* KEYHOLE word book: every word the player has kept in the notebooks of all the stories, in one place, with practice.
   account.js loads this file on every page and puts a Words button on the plate of the building and the story lists.

   The words come from the saved games (engine.js keeps them per story as words: {word: meaning}). The Korean and the
   spelling with capitals come from the stories' own words.js, fetched only when the book is opened. What has been
   practised is kept under "_/wordbook" among the saved games, like the passport, so account.js copies it to the record
   book and the player finds it on another computer:
     {upd, w: {word: [box, due]}}      box 1..6; due = the time (ms) from which the card comes up again

   Practice: up to ten cards. A card that is known goes up a box and comes back later (1, 3, 7, 16, 35 days); a card
   that is missed goes back to box 1 and is asked again before the round ends. Low boxes: choose the word for a meaning.
   From box 3: type it. */
(function () {
'use strict';
if (window.WordBook) return;
var D = document, W = window.WordBook = {}, KEY = '_/wordbook', DAY = 86400000, WAIT = [0, 1, 3, 7, 16, 35, 35], ROUND = 10;
var BASE = ((D.currentScript && D.currentScript.src) || (D.querySelector('script[src$="wordbook.js"]') || {}).src || '').replace(/wordbook\.js.*$/, '');

function storeKey() { try { var u = JSON.parse(localStorage.getItem('keyhole.user')); return 'keyhole.v2' + (u && u.id ? '@' + u.id : ''); } catch (e) { return 'keyhole.v2'; } }
function store() { try { return JSON.parse(localStorage.getItem(storeKey())) || {}; } catch (e) { return {}; } }
function save(s) { try { localStorage.setItem(storeKey(), JSON.stringify(s)); } catch (e) {} }
function el(t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* meanings are written with entities (&rsquo;) in some stories */
function plain(s) { var d = el('textarea'); d.innerHTML = String(s == null ? '' : s).replace(/<[^>]*>/g, ''); return d.value; }
function mix(a) { for (var i = a.length - 1, j, t; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function norm(s) { return String(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[-\s]+/g, ' ').replace(/[.!?,]+$/, '').trim(); }

function script(src) { return new Promise(function (res) { var s = D.createElement('script'); s.src = src; s.onload = s.onerror = function () { if (s.parentNode) s.parentNode.removeChild(s); res(); }; D.head.appendChild(s); }); }
function catalog() { return window.KEYHOLE_CATALOG ? Promise.resolve() : script(BASE + 'catalog.js'); }

/* -> [{k, h, en, ko, from: [story titles], themes: [ids]}] in alphabetical order */
W.words = function () {
  var s = store(), by = {}, titles = {}, names = {};
  (window.KEYHOLE_CATALOG || []).forEach(function (t) { names[t.id] = t.name; t.stories.forEach(function (c) { titles[t.id + '/' + c.id] = c.title; }); });
  Object.keys(s).forEach(function (id) {
    var o = s[id], th = id.split('/')[0];
    if (th === '_' || id.indexOf('/') < 1 || !o || !o.words) return;
    Object.keys(o.words).forEach(function (k) {
      var w = by[k] || (by[k] = { k: k, h: k, en: plain(o.words[k]), ko: '', from: [], ids: [], themes: [] });
      w.from.push(plain(titles[id] || names[th] || th)); w.ids.push(id);
      if (w.themes.indexOf(th) < 0) w.themes.push(th);
    });
  });
  return Object.keys(by).sort().map(function (k) { var w = by[k], g; w.ids.some(function (id) { g = dict[id + '|' + k]; return !!g; }); if (g) { w.h = g[0]; w.ko = g[1]; } return w; });
};
/* the stories' own dictionaries, one after another (each file sets window.GLOSS) */
var dict = {}, fetched = {};
function dictionaries(list) {
  var ids = [], was = window.GLOSS;
  list.forEach(function (w) { w.ids.forEach(function (id) { if (ids.indexOf(id) < 0 && !fetched[id]) ids.push(id); }); });
  return ids.reduce(function (p, id) {
    return p.then(function () { window.GLOSS = null; return script(BASE + '../' + id + '/words.js'); }).then(function () {
      fetched[id] = 1;
      (window.GLOSS || []).forEach(function (g) { dict[id + '|' + String(g[0]).toLowerCase()] = [plain(g[0]), plain(g[2])]; });
    });
  }, Promise.resolve()).then(function () { if (was === undefined) { try { delete window.GLOSS; } catch (e) {} } else window.GLOSS = was; });
}

function progress() { var p = store()[KEY]; return p && p.w ? p : { w: {} }; }
function mark(k, right) {
  var s = store(), p = s[KEY] && s[KEY].w ? s[KEY] : { w: {} }, b = p.w[k] ? p.w[k][0] : 0, now = Date.now();
  b = right ? Math.min(6, b + 1) : 1;
  p.w[k] = [b, right ? now + WAIT[b] * DAY - 4 * 3600000 : now];      /* four hours early, so that "tomorrow" is tomorrow at the same lesson */
  p.upd = now; s[KEY] = p; save(s);
}
W.due = function (list) { var p = progress().w, now = Date.now(); return (list || W.words()).filter(function (w) { return !p[w.k] || p[w.k][1] <= now; }); };
/* a round: the cards that are due, the ones met before first, then new ones */
W.round = function (list) {
  var p = progress().w, d = W.due(list), old = mix(d.filter(function (w) { return p[w.k]; })), fresh = mix(d.filter(function (w) { return !p[w.k]; }));
  return old.concat(fresh).slice(0, ROUND);
};

/* ---------- what the player sees: a drawer of index cards ---------- */
var CSS = '.wb-veil{position:fixed;top:0;right:0;bottom:0;left:0;z-index:96;display:flex;align-items:center;justify-content:center;background:rgba(4,7,9,.84);padding:18px;-webkit-user-select:none;user-select:none}' +
  '.wb{width:900px;max-width:100%;height:min(700px,calc(100vh - 36px));display:flex;flex-direction:column;border-radius:10px;padding:0 16px 16px;box-sizing:border-box;color:#2b241a;text-align:left;letter-spacing:0;text-transform:none;' +
    'background:#6b4524 repeating-linear-gradient(91deg,rgba(0,0,0,.09) 0 2px,transparent 2px 11px,rgba(255,220,170,.05) 11px 13px,transparent 13px 29px);box-shadow:0 30px 90px rgba(0,0,0,.65),inset 0 0 0 3px #4a2e16}' +
  '.wb-top{display:flex;align-items:center;gap:14px;padding:14px 4px 12px;flex:none}' +
  '.wb-plate{padding:7px 18px 6px;border-radius:3px;border:2px solid #a8843c;background:#f3ecd9;font:22px/1 "Special Elite","Courier New",monospace;box-shadow:0 2px 5px rgba(0,0,0,.4)}' +
  '.wb-top small{font:17px "EB Garamond",Georgia,serif;color:#f0dfbf}' +
  '.wb button{cursor:pointer;font:500 14px/1 "Oswald",Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}' +
  '.wb-b{padding:10px 16px;border:1px solid #e9d3a0;border-radius:3px;background:transparent;color:#f3e4c0}.wb-b:hover,.wb-b.on{background:#f3e4c0;color:#3a2510}.wb-b:disabled{opacity:.45;cursor:default}' +
  '.wb-x{margin-left:auto}' +
  '.wb-go{border-color:#b3261e;background:#b3261e;color:#fff}.wb-go:hover{background:#8d1b15;color:#fff}' +
  '.wb-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:0 4px 12px;flex:none}' +
  '.wb-bar input,.wb-bar select{height:36px;padding:0 10px;border:1px solid #3a2510;border-radius:3px;background:#f8f2e2;color:#2b241a;font:17px "EB Garamond",Georgia,serif;box-sizing:border-box}.wb-bar input{flex:1;min-width:120px}' +
  '.wb-in{flex:1;min-height:0;overflow:auto;border-radius:4px;background:#2e1c0d;box-shadow:inset 0 8px 22px rgba(0,0,0,.6);padding:14px}' +
  '.wb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}' +
  '.wb-c{position:relative;padding:11px 14px 9px;border-radius:3px;background:#f8f2e2 linear-gradient(transparent 38px,#d98a80 38px,#d98a80 39px,transparent 39px);box-shadow:0 2px 5px rgba(0,0,0,.4);min-width:0}' +
  '.wb-c b{display:block;height:27px;margin-right:62px;font:400 19px/27px "Special Elite","Courier New",monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.wb-c span{display:block;margin-top:9px;font:17px/1.3 "EB Garamond",Georgia,serif}.wb-c i{display:block;font:15px/1.4 "Noto Sans KR","Malgun Gothic",sans-serif;color:#1c4f74}' +
  '.wb-c small{display:block;margin-top:4px;font:italic 14.5px/1.3 "EB Garamond",Georgia,serif;color:#75694f}' +
  '.wb-dots{position:absolute;right:12px;top:17px;display:flex;gap:3px}.wb-dots u{width:7px;height:7px;border-radius:50%;border:1px solid #7d6c4c}.wb-dots u.on{background:#2b6542;border-color:#2b6542}' +
  '.wb-none{margin:40px auto;max-width:460px;text-align:center;color:#f0dfbf;font:20px/1.45 "EB Garamond",Georgia,serif}' +
  '.wb-q{max-width:600px;margin:10px auto;padding:20px 30px 24px;border-radius:4px;background:#f8f2e2 linear-gradient(transparent 52px,#d98a80 52px,#d98a80 53px,transparent 53px);box-shadow:0 10px 26px rgba(0,0,0,.5),7px 7px 0 -2px #e6dcc2,13px 13px 0 -4px #d6cbae}' +
  '.wb-q h4{margin:0 0 22px;display:flex;justify-content:space-between;font:500 14px/24px "Oswald",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6b5a3a}' +
  '.wb-q .m{margin:0 0 20px;min-height:58px;font:24px/1.32 "EB Garamond",Georgia,serif}' +
  '.wb-o{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wb-q .wb-o button{padding:14px 12px 12px;border:1px solid #2b241a;border-radius:3px;background:#fffaf0;color:#2b241a;font:400 19px/1.2 "Special Elite","Courier New",monospace;letter-spacing:0;text-transform:none;text-align:left}' +
  '.wb-q .wb-o button em{margin-right:9px;font:14px "Oswald",Arial,sans-serif;color:#8a7a58}.wb-q .wb-o button:not(:disabled):hover{background:#f4e04d}' +
  '.wb-q .wb-o button.yes{background:#2b6542;color:#fff}.wb-q .wb-o button.no{background:#b3261e;color:#fff}.wb-q .wb-o button.yes em,.wb-q .wb-o button.no em{color:#fff}' +
  '.wb-t{display:flex;gap:10px}.wb-t input{flex:1;min-width:0;height:48px;box-sizing:border-box;padding:4px 14px 0;border:1px solid #2b241a;border-radius:3px;background:#fffaf0;color:#2b241a;font:22px "Special Elite","Courier New",monospace}' +
  '.wb-q .dark{padding:12px 18px;border:1px solid #2b241a;border-radius:3px;background:#2b241a;color:#f8f2e2}.wb-q .dark:hover{background:#000}' +
  '.wb-a{margin:18px 0 0;display:flex;align-items:center;gap:14px;min-height:46px}.wb-a p{flex:1;margin:0;font:19px/1.35 "EB Garamond",Georgia,serif}.wb-a p b{font-family:"Special Elite","Courier New",monospace;font-weight:400}' +
  '@media (max-width:620px){.wb{padding:0 8px 8px}.wb-top{flex-wrap:wrap;gap:8px}.wb-top small{order:3;width:100%}.wb-in{padding:8px}.wb-q{padding:16px 16px 18px;margin:4px}.wb-o{grid-template-columns:1fr}.wb-q .m{font-size:21px}}';
function css() { if (D.getElementById('wb-css')) return; var s = el('style'); s.id = 'wb-css'; s.textContent = CSS; D.head.appendChild(s); }

var veil = null, onKey = null;
W.close = function () { if (veil && veil.parentNode) veil.parentNode.removeChild(veil); veil = null; onKey = null; };
W.open = function () {
  css(); W.close();
  veil = el('div', 'wb-veil', '<div class="wb" role="dialog" aria-label="Your words"><div class="wb-top"><span class="wb-plate">Your words</span><small></small><button type="button" class="wb-b wb-x">Close</button></div><div class="wb-bar"></div><div class="wb-in"></div></div>');
  var mineVeil = veil;
  veil.addEventListener('pointerdown', function (e) { if (e.target === mineVeil) W.close(); });
  veil.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') W.close(); else if (onKey) onKey(e); });
  veil.querySelector('.wb-x').addEventListener('click', W.close);
  veil.tabIndex = -1; D.body.appendChild(veil); veil.focus();
  return catalog().then(function () { if (veil !== mineVeil) return; drawer(); return dictionaries(W.words()).then(function () { if (veil === mineVeil && !veil.querySelector('.wb-q')) cards(); }); });
};
function q(s) { return veil.querySelector(s); }

var find = '', only = '';
function drawer() {
  var all = W.words(), bar = q('.wb-bar'), names = {}, opts = '<option value="">Every theme</option>', seen = [];
  onKey = null;
  (window.KEYHOLE_CATALOG || []).forEach(function (t) { names[t.id] = t.name; });
  all.forEach(function (w) { w.themes.forEach(function (t) { if (seen.indexOf(t) < 0) seen.push(t); }); });
  if (seen.indexOf(only) < 0) only = '';
  seen.forEach(function (t) { opts += '<option value="' + esc(t) + '"' + (t === only ? ' selected' : '') + '>' + esc(names[t] || t) + '</option>'; });
  bar.innerHTML = '<button type="button" class="wb-b wb-go"></button><input type="text" placeholder="Find a word" autocomplete="off" spellcheck="false"><select aria-label="Theme">' + opts + '</select><button type="button" class="wb-b wb-ko" title="Korean meanings on / off">KO</button>';
  bar.querySelector('input').value = find;
  bar.querySelector('input').addEventListener('input', function () { find = this.value; cards(); });
  bar.querySelector('select').addEventListener('change', function () { only = this.value; cards(); });
  bar.querySelector('.wb-ko').addEventListener('click', function () { var s = store(); s.ko = !s.ko; save(s); cards(); });
  bar.querySelector('.wb-go').addEventListener('click', practise);
  cards();
}
function mineOnly() { return W.words().filter(function (w) { return !only || w.themes.indexOf(only) >= 0; }); }
function cards() {
  var all = W.words(), list = mineOnly(), p = progress().w, ko = !!store().ko, due = W.due(list).length, box = q('.wb-in'), f = norm(find), go = q('.wb-go'), h = '';
  q('.wb-top small').textContent = all.length ? all.length + (all.length === 1 ? ' word' : ' words') + ' kept, ' + all.filter(function (w) { return p[w.k] && p[w.k][0] >= 4; }).length + ' known well' : '';
  q('.wb-ko').classList.toggle('on', ko);
  go.disabled = all.length < 4 || !due;
  go.textContent = due ? 'Practise (' + Math.min(ROUND, due) + ')' : 'Nothing due today';
  if (all.length < 4) go.textContent = 'Practise';
  if (!all.length) { box.innerHTML = '<div class="wb-none">The drawer is empty.<br>Rest the mouse on a dotted word in any story, or click on things in a room, and the word is kept here.</div>'; return; }
  list.forEach(function (w) {
    if (f && norm(w.h).indexOf(f) < 0 && norm(w.en).indexOf(f) < 0 && w.ko.indexOf(find.trim()) < 0) return;
    var b = p[w.k] ? p[w.k][0] : 0, d = '', i;
    for (i = 1; i <= 5; i++) d += '<u' + (i <= b ? ' class="on"' : '') + '></u>';
    h += '<div class="wb-c"><b title="' + esc(w.h) + '">' + esc(w.h) + '</b><div class="wb-dots" title="' + (b ? 'Step ' + Math.min(5, b) + ' of 5' : 'Not practised yet') + '">' + d + '</div><span>' + esc(w.en) + '</span>' +
      (ko && w.ko ? '<i>' + esc(w.ko) + '</i>' : '') + '<small>' + esc(w.from[0]) + (w.from.length > 1 ? ' and ' + (w.from.length - 1) + ' more' : '') + '</small></div>';
  });
  box.innerHTML = h ? '<div class="wb-list">' + h + '</div>' : '<div class="wb-none">No card like that in the drawer.</div>';
}

/* three wrong words: not one that means the same, and about as long as the right one if there is a choice */
function wrong(w, all) {
  var o = mix(all.filter(function (x) { return x.k !== w.k && norm(x.en) !== norm(w.en) && norm(x.en).indexOf(norm(w.h)) < 0 && norm(w.en).indexOf(norm(x.h)) < 0; }));
  o = o.slice(0, 12).sort(function (a, b) { return Math.abs(a.h.length - w.h.length) - Math.abs(b.h.length - w.h.length); });
  return o.slice(0, 3);
}
function practise() {
  var all = W.words(), queue = W.round(mineOnly()), n = 0, total = queue.length, first = {}, right = 0, missed = [];
  if (!total || all.length < 4) return;
  q('.wb-bar').innerHTML = '<button type="button" class="wb-b wb-back">&larr; Back to the drawer</button>';
  q('.wb-back').addEventListener('click', drawer);
  function next() {
    onKey = null;
    if (!queue.length) { finish(); return; }
    var w = queue.shift(), again = first[w.k] !== undefined, box = progress().w[w.k] ? progress().w[w.k][0] : 0, type = box >= 3 && !again, answered = false;
    if (!again) n++;
    var c = el('div', 'wb-q', '<h4><span>' + (again ? 'Once more' : 'Card ' + n + ' of ' + total) + '</span><span>' + esc(w.from[0]) + '</span></h4><p class="m">' + esc(w.en) + '</p>');
    var foot = el('div', 'wb-a', '<p></p>'), opts, inp;
    function done(ok) {
      if (answered) return; answered = true;
      if (!again) { first[w.k] = ok; if (ok) right++; else missed.push(w); }
      if (!again || !ok) mark(w.k, ok);                     /* the second try after a miss does not move the card up */
      if (!ok) queue.splice(Math.min(queue.length, 2), 0, w);
      foot.querySelector('p').innerHTML = (ok ? 'Yes: ' : 'It is ') + '<b>' + esc(w.h) + '</b>' + (ok ? '.' : '. You will see this card again in a moment.') + (store().ko && w.ko ? ' <span lang="ko">' + esc(w.ko) + '</span>' : '');
      var b = el('button', 'dark wb-next', queue.length ? 'Next' : 'Finish'); b.type = 'button'; b.addEventListener('click', next); foot.appendChild(b);
      setTimeout(function () { onKey = null; if (b.parentNode) b.focus(); }, 30);
    }
    if (type) {
      var r = el('div', 'wb-t', '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="The word"><button type="button" class="dark">Check</button>');
      inp = r.querySelector('input'); inp.placeholder = w.h.charAt(0) + ' …  (' + w.h.replace(/[^A-Za-z]/g, '').length + ' letters)';
      var check = function () { if (!inp.value.trim() || answered) return; var ok = norm(inp.value) === norm(w.h); inp.disabled = true; r.querySelector('button').disabled = true; done(ok); };
      r.querySelector('button').addEventListener('click', check);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      c.appendChild(r);
    } else {
      opts = el('div', 'wb-o');
      mix(wrong(w, all).concat([w])).forEach(function (x, i) {
        var b = el('button', '', '<em>' + (i + 1) + '</em>' + esc(x.h)); b.type = 'button'; b.setAttribute('data-k', x.k);
        b.addEventListener('click', function () {
          if (answered) return;
          Array.prototype.forEach.call(opts.children, function (y) { y.disabled = true; if (y.getAttribute('data-k') === w.k) y.classList.add('yes'); });
          if (x.k !== w.k) b.classList.add('no');
          done(x.k === w.k);
        });
        opts.appendChild(b);
      });
      c.appendChild(opts);
      onKey = function (e) { var i = '1234'.indexOf(e.key); if (e.key.length === 1 && i >= 0 && opts.children[i]) opts.children[i].click(); };
    }
    c.appendChild(foot);
    q('.wb-in').innerHTML = ''; q('.wb-in').appendChild(c);
    if (inp) inp.focus(); else veil.focus();
  }
  function finish() {
    var more = W.due(mineOnly()).filter(function (w) { return first[w.k] === undefined; }).length;
    var c = el('div', 'wb-q', '<h4><span>End of the round</span><span></span></h4><p class="m">' + right + ' of ' + total + ' at the first try.</p>' +
      (missed.length ? '<p style="margin:0 0 18px;font:19px/1.45 \'EB Garamond\',Georgia,serif">Look at these once more: ' + missed.map(function (w) { return '<b>' + esc(w.h) + '</b>'; }).join(', ') + '. They come back next time.</p>' : '') +
      '<div class="wb-a"><p></p></div>');
    var a = c.querySelector('.wb-a'), b;
    if (more) { b = el('button', 'dark wb-more', 'Another round'); b.type = 'button'; b.addEventListener('click', practise); a.appendChild(b); }
    b = el('button', 'dark wb-end', 'Back to the drawer'); b.type = 'button'; b.addEventListener('click', drawer); a.appendChild(b);
    q('.wb-in').innerHTML = ''; q('.wb-in').appendChild(c);
    if (window.Account && Account.flush) Account.flush();
  }
  next();
}
})();
