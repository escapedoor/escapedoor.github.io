/* KEYHOLE - one minute, out loud. The last room of every story gets a "Speak" button beside "Records": a card with
   something to talk about for sixty seconds, and five words of this story to use. The words are ones the player looked
   up here (the notebook); if there are fewer than five, others from the story's own dictionary fill the card.
   Loaded by account.js, in a last room only. Nothing is recorded and nothing is sent: a teacher or a friend listens. */
(function () {
'use strict';
var ER = window.ER, D = document;
if (!ER || !ER.cfg || !ER.cfg.exit || !ER.cfg.exit.last || window.Speak) return;
var DUO = ER.cfg.theme === 'duo', SECS = 60, HOW = 5, id = ER.cfg.theme + '/' + ER.cfg.story;
var CARDS = DUO ? [
  ['Tell it together', 'Tell this story to somebody who was not there. Thirty seconds each.', ['You start: where you were, and what you could see that your partner could not.', 'Your partner goes on from the same moment.', 'Finish with the sentence from your partner that helped you most.']],
  ['Lost on the way', 'Talk about a moment when you said one thing and your partner understood another.', ['What you said.', 'What your partner thought you meant.', 'How you put it right, and how you would say it now.']],
  ['The other chair', 'Imagine that you had played the other part.', ['What would have been easier for you, and why?', 'What would have been harder?', 'What would you have asked first?']]
] : [
  ['Tell it', 'Tell this story to a friend who has not played it.', ['Where you were, and what was wrong.', 'The cleverest thing you worked out, and how.', 'How it ended.']],
  ['The hard one', 'Talk about the lock that kept you longest.', ['What you could see, and what you thought at first.', 'What changed your mind.', 'What you would tell the next player, without giving the answer away.']],
  ['Were they right?', 'Somebody in this story made a choice. Talk about it.', ['What they did, and why.', 'What somebody else could say against it.', 'What you would have done.']],
  ['The day after', 'Be somebody from this story, talking about it the next day.', ['Who you are, and what you were doing when it began.', 'What surprised you.', 'One thing you wish you had said or done.']]
];
var FIRST = DUO ? CARDS.length : CARDS.length - 1;          /* "The day after" needs people in the story: never the first card */

function seed(s) { var h = 7, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function shuffle(a) { var i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function text(n, s) { n.textContent = s; return n; }

/* five words: [word, meaning] */
function pick() {
  var g = (window.GLOSS || []).filter(function (x) { return x[4] !== 0; }), by = {}, st = ER.state().words, out, have = {};
  g.forEach(function (x) { by[x[0].toLowerCase()] = x; });
  out = shuffle(Object.keys(st)).slice(0, HOW).map(function (k) { have[k.toLowerCase()] = 1; var x = by[k.toLowerCase()]; return [x ? x[0] : k, x ? x[1] : st[k]]; });
  shuffle(g.filter(function (x) { return !have[x[0].toLowerCase()] && x[0].split(' ').length < 3; })).slice(0, HOW - out.length).forEach(function (x) { out.push([x[0], x[1]]); });
  return out;
}

var css = D.createElement('style');
css.textContent =
  '.spk{width:min(760px,94vw);max-height:84vh;overflow:auto;box-sizing:border-box;padding:22px 34px 18px;background:#fbf7ea;color:#231f1a;border-top:8px solid var(--accent,#e0b354);box-shadow:0 24px 70px rgba(0,0,0,.6);font-family:"EB Garamond",Georgia,serif;font-size:20px;line-height:1.35;text-align:left}' +
  '.spk small{display:block;font-family:Oswald,sans-serif;font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#6b6254}' +
  '.spk h3{margin:4px 0 6px;font-family:"Special Elite",Georgia,serif;font-weight:400;font-size:30px;line-height:1.15;color:#231f1a}' +
  '.spk p{margin:0 0 8px}.spk ol{margin:0 0 16px;padding-left:26px}.spk li{margin:3px 0}' +
  '.spk-w{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 16px}' +
  '.spk-w button{display:block;text-align:left;padding:8px 12px;border:1px solid #b9ae95;border-radius:4px;background:#fff;color:#231f1a;font:inherit;cursor:pointer}' +
  '.spk-w button b{display:block;font-weight:600}.spk-w button span{display:block;font-size:16px;line-height:1.25;color:#5a5346}' +
  '.spk-w button:hover{border-color:#231f1a}.spk-w button.used{background:#2c5a3c;border-color:#2c5a3c;color:#fff}.spk-w button.used span{color:#dcebe0}.spk-w button.used b:after{content:" \\2713"}' +
  '.spk-t{display:flex;align-items:center;gap:14px}.spk-c{font-family:"Special Elite",monospace;font-size:34px;min-width:84px}' +
  '.spk-b{flex:1;height:8px;background:#ded5be;border-radius:4px;overflow:hidden}.spk-b i{display:block;height:100%;width:100%;background:#2c5a3c}' +
  '.spk-t button{padding:9px 18px;border:1px solid #231f1a;border-radius:3px;background:#231f1a;color:#fbf7ea;font-family:Oswald,sans-serif;font-size:15px;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}' +
  '.spk-t button.alt{background:none;color:#231f1a}.spk-m{min-height:27px;margin:12px 0 0!important;color:#2c5a3c}' +
  '@media(max-width:640px){.spk{padding:20px}.spk-w{grid-template-columns:1fr}.spk-t{flex-wrap:wrap}}';
D.head.appendChild(css);

var S = window.Speak = { at: seed(id) % FIRST };
S.open = function () {
  var words = pick(), box = ER.el('div', 'spk'), timer = 0, end = 0;
  box.innerHTML = '<small>One minute, out loud</small><h3></h3><p class="spk-q"></p><ol></ol><small>Use these words. Click each one when you have said it.</small><div class="spk-w"></div>' +
    '<div class="spk-t"><span class="spk-c">1:00</span><span class="spk-b"><i></i></span><button type="button" class="spk-go">Start</button><button type="button" class="alt spk-n">Another card</button></div><p class="spk-m" aria-live="polite"></p>';
  function q(s) { return box.querySelector(s); }
  function clock(ms) { var s = Math.ceil(ms / 1000); q('.spk-c').textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); q('.spk-b i').style.width = (ms / SECS / 10) + '%'; }
  function stop() { clearInterval(timer); timer = 0; q('.spk-go').textContent = 'Start again'; }
  function said() { return box.querySelectorAll('.spk-w .used').length; }
  function over(full) {
    var n = said(); stop();
    q('.spk-m').textContent = (full ? 'That was a minute. ' : '') + (n === words.length ? 'All ' + n + ' words.' : n + ' of ' + words.length + ' words.') + ' Now say it once more: the second time is nearly always better.';
    if (full && ER.sfx && ER.sfx.ok) ER.sfx.ok();
  }
  function card() {
    var c = CARDS[S.at], ol = q('ol'); q('h3').textContent = c[0]; q('.spk-q').textContent = c[1]; ol.innerHTML = '';
    c[2].forEach(function (x) { ol.appendChild(text(D.createElement('li'), x)); });
  }
  words.forEach(function (w) {
    var b = D.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
    b.appendChild(text(D.createElement('b'), w[0])); b.appendChild(text(D.createElement('span'), w[1]));
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.classList.toggle('used'))); });
    q('.spk-w').appendChild(b);
  });
  q('.spk-go').addEventListener('click', function () {
    if (timer) { over(false); return; }
    ER.$$('.used', box).forEach(function (b) { b.classList.remove('used'); b.setAttribute('aria-pressed', 'false'); });
    end = Date.now() + SECS * 1000; q('.spk-go').textContent = 'Stop'; q('.spk-m').textContent = ''; clock(SECS * 1000);
    timer = setInterval(function () { var left = Math.max(0, end - Date.now()); clock(left); if (!left) over(true); }, 200);
  });
  q('.spk-n').addEventListener('click', function () { if (timer) stop(); S.at = (S.at + 1) % CARDS.length; q('.spk-go').textContent = 'Start'; q('.spk-m').textContent = ''; clock(SECS * 1000); card(); });
  card(); clock(SECS * 1000);
  ER.open('ov-speak', box, function () { clearInterval(timer); });
};

var hud = D.querySelector('.hud-tr'), b = D.createElement('button');
if (hud) { b.type = 'button'; b.className = 'hbtn spk-open'; b.textContent = 'Speak'; b.title = 'One minute, out loud'; b.addEventListener('click', S.open); hud.insertBefore(b, hud.firstChild); }
})();
