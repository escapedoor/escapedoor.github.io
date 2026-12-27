/* Salt to Taste, part B (Gran) - what every room of this part shares.
   GR.card(...)        the index card in the top left corner that says what to ask or tell the partner first
   GR.thing(...)       a thing in the scene that answers a click with a line (and a name tag)
   GR.look(...)        a close look at one thing, with buttons
   GR.book(o)          Gran's book: tabs down the side, one page at a time, and buttons for the page that is open
   GR.says(...)        a "your partner says ..." button for two people who are not linked (hidden while linked)
   GR.tell / GR.hear   the link: what this screen DOES goes across (never what it reads); what the other screen does comes back
   The book's pages and the guest list live here, so that they read the same in every room. */
window.GR = (function () {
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
  function look(o) {
    var box = ER.el('div', 'gk'), api;
    box.innerHTML = '<div class="gk-pic"></div><div class="gk-body"><h5><small></small></h5><div class="gk-text"></div><p class="gk-msg"></p><div class="gk-acts"></div></div>';
    box.querySelector('.gk-pic').innerHTML = o.pic || '';
    box.querySelector('h5 small').textContent = o.kicker || '';
    box.querySelector('h5').appendChild(D.createTextNode(o.title));
    box.querySelector('.gk-text').innerHTML = ER.gloss(o.text || '');
    api = {
      box: box,
      msg: function (t) { box.querySelector('.gk-msg').innerHTML = ER.gloss(t || ''); },
      pic: function (s) { box.querySelector('.gk-pic').innerHTML = s; },
      text: function (t) { box.querySelector('.gk-text').innerHTML = ER.gloss(t || ''); },
      acts: function (list) {
        var a = box.querySelector('.gk-acts'); a.innerHTML = '';
        (list || []).forEach(function (x) {
          var b = ER.el('button', 'btn' + (x.cls ? ' ' + x.cls : ''), x.label); b.type = 'button';
          if (x.id) b.id = x.id;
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
  function hear(k, fn) { if (window.Link) Link.when(k, fn); }
  function hearEach(k, fn) {
    if (!window.Link) return;
    var last;
    Link.on(function () { var v = Link.get(k); if (v !== undefined && v !== null && v !== false && JSON.stringify(v) !== JSON.stringify(last)) { last = v; fn(v); } });
  }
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

  /* ---------- sketches in the book: four pies, from above, in pencil ---------- */
  function forks(cx, cy, rx, ry, n) {
    var s = '', i, a;
    for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; s += '<path d="M' + (cx + (rx - 9) * Math.cos(a)).toFixed(1) + ' ' + (cy + (ry - 7) * Math.sin(a)).toFixed(1) + 'L' + (cx + rx * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * Math.sin(a)).toFixed(1) + '"/>'; }
    return s;
  }
  function frill(cx, cy, rx, ry, n) {
    var s = 'M', i, a, r;
    for (i = 0; i <= n * 2; i++) { a = i / (n * 2) * Math.PI * 2; r = i % 2 ? 1 : 0.9; s += (i ? 'L' : '') + (cx + rx * r * Math.cos(a)).toFixed(1) + ' ' + (cy + ry * r * Math.sin(a)).toFixed(1); }
    return '<path d="' + s + 'z" fill="none"/>';
  }
  var P = 'stroke="#4a4a6a" stroke-width="2.2" fill="none" stroke-linecap="round"';
  var LEAVES = '<path d="M-58 -4q16-18 32 0q-16 18-32 0zM-58 -4h32M26 -6q16-18 32 0q-16 18-32 0zM26 -6h32M-16 22q16-16 32 0q-16 16-32 0zM-16 22h32"/>';
  var SKETCH = {
    p12: '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg"><g ' + P + '><circle cx="120" cy="85" r="70"/><circle cx="120" cy="85" r="58"/>' +
      '<path d="M78 45L170 120M64 72L144 140M96 32L180 98M70 110L120 150M150 30L66 110M172 52L92 136M126 30L62 86M180 80L136 132"/></g>' +
      '<text x="120" y="166" font-family="Kalam,cursive" font-size="13" fill="#4a4a6a" text-anchor="middle">round tin, criss-cross on top</text></svg>',
    p47: '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg"><g ' + P + '><ellipse cx="120" cy="80" rx="96" ry="56"/><path d="M24 74q-16 0-16 8q0 8 16 8M216 74q16 0 16 8q0 8-16 8"/><ellipse cx="120" cy="80" rx="82" ry="44"/>' +
      '<g stroke-width="1.6">' + forks(120, 80, 82, 44, 40) + '</g><g transform="translate(120 74)">' + LEAVES + '</g><path d="M124 46v18q0 7-7 7q-5 0-7-5" stroke-width="3"/></g>' +
      '<text x="120" y="164" font-family="Kalam,cursive" font-size="13" fill="#4a4a6a" text-anchor="middle">the big oval dish, with its ears</text></svg>',
    p63: '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg"><g ' + P + '><ellipse cx="120" cy="80" rx="96" ry="56"/>' + frill(120, 80, 84, 46, 22) +
      '<g transform="translate(130 74)">' + LEAVES + '</g><path d="M54 58v18q0 7-7 7q-5 0-7-5" stroke-width="3"/></g>' +
      '<text x="120" y="164" font-family="Kalam,cursive" font-size="13" fill="#4a4a6a" text-anchor="middle">Ike&#8217;s dish (broken 1990)</text></svg>',
    p88: '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg"><g ' + P + '><rect x="44" y="18" width="152" height="124" rx="10"/><rect x="56" y="30" width="128" height="100" rx="6"/>' +
      '<path d="M62 50l14-12 10 16 14-14 10 18 12-16 12 14 14-12 14 16M62 80l12-14 14 16 10-12 16 14 10-14 14 14 12-12 12 14M62 110l14-12 12 14 10-14 16 16 12-14 10 12 14-12 10 12"/></g>' +
      '<text x="120" y="164" font-family="Kalam,cursive" font-size="13" fill="#4a4a6a" text-anchor="middle">square dish, filo scrunched up</text></svg>'
  };

  /* ---------- the book ---------- */
  var PAGES = {
    key: { tab: 'Key', small: 'inside the cover', title: 'Gran&rsquo;s key', html:
      '<h4>LOVEDAY&rsquo;S BOOK <small>inside the front cover</small></h4><p>Keep out. <span class="ike">(This means you, Ike.)</span></p><p>How I write things:</p>' +
      '<table><tr><td>pl. fl.</td><td>plain flour</td></tr><tr><td>S.R. fl.</td><td>self-raising flour (the baking powder is in it already: for cakes and puddings that rise)</td></tr>' +
      '<tr><td>str. fl.</td><td>strong flour, for bread, with yeast. Never for pastry.</td></tr><tr><td>bt &middot; ld &middot; mg</td><td>butter &middot; lard &middot; margarine (Ike&rsquo;s)</td></tr>' +
      '<tr><td>ck &middot; lk &middot; mush.</td><td>chicken &middot; leeks &middot; mushrooms</td></tr><tr><td>st. &middot; cr. &middot; mst.</td><td>stock &middot; cream &middot; mustard powder</td></tr>' +
      '<tr><td>s. &middot; p. &middot; w.</td><td>salt &middot; pepper &middot; water</td></tr><tr><td>t.</td><td>a teaspoon (small t, small spoon)</td></tr><tr><td>T.</td><td>a tablespoon (big T, big spoon)</td></tr>' +
      '<tr><td>c.</td><td>a cup: MY blue cup, the one with the chip. Not any old cup. It holds half a pint: I filled it twice from a pint bottle of milk, in 1979, to be sure.</td></tr>' +
      '<tr><td>oz &middot; lb</td><td>ounce &middot; pound (16 oz)</td></tr><tr><td>pt</td><td>pint (20 fl. oz)</td></tr></table>' },
    index: { tab: 'Index', small: 'page 1', title: 'The index of Gran&rsquo;s book', html:
      '<h4>Index <small>page 1</small></h4><table><tr><td>Pie (Ike&rsquo;s mother&rsquo;s, 1972)</td><td>12</td></tr><tr><td>Pie (1979)</td><td>47</td></tr><tr><td>Pastry: when it goes wrong</td><td>49</td></tr>' +
      '<tr><td>The stirring song</td><td>50</td></tr><tr><td>Pie (Ike&rsquo;s way, 1985)</td><td>63</td></tr><tr><td>Pie (low-fat, 1998)</td><td>88</td></tr><tr><td>Puddings</td><td>101</td></tr><tr><td>Soups</td><td>140</td></tr>' +
      '<tr><td>Things Ike must not touch</td><td>inside back cover</td></tr></table><p>My sums (ounces, pints, the oven): the front flyleaf.</p>' +
      '<p>I have made the pie four ways in fifty years. Every party has had one of them. Which one, depends on who did the shopping.</p>' },
    p12: { tab: 'Pie 1972', small: 'page 12', title: 'Pie, 1972 (page 12)', html:
      '<h4>Pie <small>1972 &middot; page 12</small></h4><div class="sk">' + SKETCH.p12 + '</div><p>For Ike&rsquo;s mother, in the flat over the shoe shop.</p>' +
      '<p>PASTRY: 12 oz S.R. fl. &middot; 6 oz suet &middot; &frac12; t. s. &middot; w. to mix.</p><p>FILLING: 2 lb ck &middot; 2 lk &middot; 2 c. st.</p><p>TOP: strips, criss-cross.</p>' +
      '<p>Too heavy. She had two helpings and said nothing, which means it was too heavy.</p>' },
    p47: { tab: 'Pie 1979', small: 'page 47', title: 'Pie, 1979 (page 47)', html:
      '<h4>Pie <small>1979 &middot; page 47</small></h4><div class="sk">' + SKETCH.p47 + '</div>' +
      '<p>PASTRY: &frac34; lb pl. fl. &middot; 6 oz fat, &frac12; bt &amp; &frac12; ld &middot; &frac12; t. s. &middot; 4 T. iced w., then a T. at a time till it holds.</p>' +
      '<p>FILLING: 2 lb ck thighs &middot; 3 lk &middot; &frac12; lb mush. &middot; 2 oz bt &middot; 2 oz pl. fl. &middot; 2 c. st. &middot; 1 t. mst. &middot; 2 T. cr. &middot; s. &amp; p.</p>' +
      '<p>TOP: a lid, 3 leaves and a J. Press the edge down all round with a fork. Brush with 1 egg, beaten.</p>' +
      '<p>HOW: 1. Rub the fat into the fl. &amp; s. with your fingertips till it looks like fine breadcrumbs. THEN the iced w. 2. Wrap it. Into the fridge for half an hour: it must rest. Do NOT knead it. Pastry is not bread. 3. Meanwhile the filling: brown the ck, soften the lk &amp; mush. Melt the bt, stir in the fl. for a minute, then the st., a little at a time, stirring. Sing the song (page 50). Then the mst., cr., s. &amp; p., and the rest. 4. Lid on, leaves, J, fork, egg.</p>' +
      '<p>BAKE: a hot oven, 25 min, till golden. Then down to moderate, 15 min more. Let it stand a quarter of an hour before you cut it.</p>' +
      '<p><span class="jq">Food hygiene course, 2009: the MIDDLE must reach 75 &deg;C for 30 seconds. Use the probe, Mum! J.</span></p><p>I never needed a probe. L.</p>' },
    p49: { tab: 'Page 49', small: 'when it goes wrong', title: 'Pastry: when it goes wrong (page 49)', html:
      '<h4>Pastry: when it goes wrong <small>page 49</small></h4><p>Squeeze a little in your hand, then open your hand.</p>' +
      '<p>1. Like sand: it will not hold at all. Not enough water. Somebody used teaspoons. Go on with the big spoon.</p>' +
      '<p>2. It holds while you squeeze, but cracks and falls apart when you open your hand, and there are dry crumbs in the bowl. Nearly. ONE more tablespoon, then stop.</p>' +
      '<p>3. Sticky: it sticks to your fingers and the bowl. Too much water. It will be tough. Next time, go slowly.</p>' +
      '<p>4. One smooth ball, and the bowl is clean. Right. Wrap it, fridge, half an hour. Leave it alone.</p>' },
    p50: { tab: 'Page 50', small: 'the song', title: 'The stirring song (page 50)', html:
      '<h4>The stirring song <small>page 50 &middot; my mother&rsquo;s</small></h4>' +
      '<p class="v">Round the pan the way the sun goes,</p><p class="v">Slow as Sunday, steady as rain;</p><p class="v">Don&rsquo;t you stop and don&rsquo;t you hurry,</p><p class="v">Round and round and round again.</p><p>&nbsp;</p>' +
      '<p class="v">Thin as milk, and then like custard,</p><p class="v">Till it coats the wooden spoon;</p><p class="v">Draw your finger through the middle:</p><p class="v">If it leaves a road, you&rsquo;re done.</p>' +
      '<p>&nbsp;</p><p>Stir the way the sun goes round. Sing it twice through, slowly, and do not stop stirring till you have finished.</p>' },
    p63: { tab: 'Pie 1985', small: 'page 63', title: 'Pie, Ike&rsquo;s way, 1985 (page 63)', html:
      '<h4>Pie, Ike&rsquo;s way <small>1985 &middot; page 63</small></h4><div class="sk">' + SKETCH.p63 + '</div>' +
      '<p><span class="ike">THE BEST ONE!!! &#9733; I.</span></p><p>For when Ike does the shopping.</p>' +
      '<p>PASTRY: 1 pkt bought puff. (Ike&rsquo;s idea. NEVER AGAIN.)</p><p>FILLING: as page 47.</p><p>TOP: leaves and a J, on the left. Pinch the edge up into a frill. Brush with egg.</p>' +
      '<p>He gave it a star because there was no washing-up. L.</p>' },
    p88: { tab: 'Pie 1998', small: 'page 88', title: 'Pie, low-fat, 1998 (page 88)', html:
      '<h4>Pie, low-fat <small>1998 &middot; page 88</small></h4><div class="sk">' + SKETCH.p88 + '</div><p>For Ike&rsquo;s heart, the doctor said.</p>' +
      '<p>PASTRY: 1 pkt filo &middot; 2 T. oil (sunfl.)</p><p>FILLING: ck breast &middot; lk &middot; no cr. &middot; st.</p><p>He scraped the top off and ate toast instead. L.</p>' },
    sums: { tab: 'My sums', small: 'the flyleaf', title: 'My sums (the front flyleaf)', html:
      '<h4>My sums <small>the front flyleaf</small></h4><p>OUNCES INTO GRAMS (for the restaurant&rsquo;s new scales, 1994)</p>' +
      '<table><tr><td>1 oz</td><td>28 g</td><td>6 oz</td><td>170 g</td></tr><tr><td>2 oz</td><td>57 g</td><td>8 oz (&frac12; lb)</td><td>227 g</td></tr><tr><td>3 oz</td><td>85 g</td><td>12 oz (&frac34; lb)</td><td>340 g</td></tr><tr><td>4 oz (&frac14; lb)</td><td>113 g</td><td>16 oz (1 lb)</td><td>454 g</td></tr></table>' +
      '<p>PINTS: &frac14; pt 142 ml &middot; &frac12; pt 284 ml &middot; 1 pt (20 fl. oz) 568 ml</p>' +
      '<p>MY OLD GAS COOKER, and what the new ones say:</p><table><tr><td>Very cool</td><td>gas &frac14;&ndash;&frac12;</td><td>110&ndash;120 &deg;C</td></tr><tr><td>Cool</td><td>gas 1&ndash;2</td><td>140&ndash;150 &deg;C</td></tr><tr><td>Warm</td><td>gas 3</td><td>170 &deg;C</td></tr>' +
      '<tr><td>Moderate</td><td>gas 4</td><td>180 &deg;C</td></tr><tr><td>Fairly hot</td><td>gas 5&ndash;6</td><td>190&ndash;200 &deg;C</td></tr><tr><td>Hot</td><td>gas 7</td><td>220 &deg;C</td></tr><tr><td>Very hot</td><td>gas 8&ndash;9</td><td>230&ndash;240 &deg;C</td></tr></table>' +
      '<p><span class="ike">Kitchen clock put on 10 min, so we are never late! I. (opening night, 1979)</span></p><p>We have been late ever since. L.</p>' }
  };
  var ORDER = ['key', 'index', 'sums', 'p12', 'p47', 'p49', 'p50', 'p63', 'p88'];
  /* what the partner's tag says while a page is open (link.js, data-look): which page, never which pie */
  var LOOK = { key: 'the front cover', index: 'the index', sums: 'the flyleaf', p12: 'a pie page', p47: 'a pie page', p49: 'page 49', p50: 'the song page', p63: 'a pie page', p88: 'a pie page' };
  function file(id, quiet) { var p = PAGES[id]; ER.addClue('pg-' + id, p.title, p.html, 'book', 'Gran&rsquo;s book'.replace('&rsquo;', '’'), quiet); }
  /* o = {page, acts: function (pageId, api) -> [{id,label,fn}], onPage(pageId), onClose, tick: function (pageId) -> html to add} */
  function book(o) {
    o = o || {};
    var box = ER.el('div', 'bk'), cur = o.page || 'index', api;
    box.innerHTML = '<div class="bk-tabs"></div><div class="bk-page"><div class="pg"></div><div class="bk-acts"><p class="bk-msg"></p></div></div>';
    var tabs = box.querySelector('.bk-tabs');
    ORDER.forEach(function (id) {
      var b = ER.el('button', '', PAGES[id].tab + '<small>' + PAGES[id].small + '</small>'); b.type = 'button'; b.setAttribute('data-p', id);
      b.setAttribute('data-look', LOOK[id]);
      b.addEventListener('click', function () { show(id); ER.sfx.paper(); });
      tabs.appendChild(b);
    });
    api = {
      msg: function (t) { box.querySelector('.bk-msg').innerHTML = ER.gloss(t || ''); },
      page: function () { return cur; },
      show: show
    };
    function show(id) {
      cur = id;
      ER.$$('button', tabs).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-p') === id); });
      box.querySelector('.pg').innerHTML = ER.gloss(PAGES[id].html + (o.extra ? o.extra(id) || '' : ''));
      box.querySelector('.bk-page').scrollTop = 0;
      var acts = box.querySelector('.bk-acts');
      ER.$$('button', acts).forEach(function (b) { b.parentNode.removeChild(b); });
      (o.acts ? o.acts(id, api) || [] : []).forEach(function (x) {
        var b = ER.el('button', 'btn', x.label); b.type = 'button'; if (x.id) b.id = x.id;
        b.addEventListener('click', function () { x.fn(api, b); });
        acts.insertBefore(b, acts.querySelector('.bk-msg'));
      });
      api.msg('');
      var first = !ER.state().clues.some(function (c) { return c.id.indexOf('pg-') === 0; });
      file(id, !first);
      if (o.onPage) o.onPage(id, api);
    }
    show(cur);
    ER.open(o.lock === false ? 'ov-look' : 'ov-lock', box, o.onClose);
    return api;
  }

  /* ---------- the guest list, in Auntie Jinny's writing ---------- */
  var LIST = '<h4>Jacqui&rsquo;s 45th! SURPRISE!!!</h4><p>Jupp&rsquo;s, Saturday, from half five. DON&rsquo;T TELL HER.</p>' +
    '<p>1. Jacqui (the birthday girl!!)</p><p>2. Dad (Ike). Keep him OUT of the kitchen.</p><p>3. Me. I&rsquo;m taking J. to the 4.30 film at the Lyric. It ends at quarter to seven. I&rsquo;ll bring her in when Dad texts me.</p>' +
    '<p>4. Idris</p><p>5. Jasmine (9). <b>NUT ALLERGY</b>, bad. She has her pen with her. (No nuts in Mum&rsquo;s pie, are there??)</p>' +
    '<p>6. Ilan Kendrick, J&rsquo;s oldest friend. <b>CELERY ALLERGY</b>. Really. He swells up.</p><p>7. Kiran Joshi</p><p>8. Leela Joshi. Not keen on mushrooms (not an allergy, she just picks them out).</p>' +
    '<p>9. Kemi Ladipo</p><p>10. Lachlan Ingle. Will eat anything. Sit him next to Dad.</p><p>11. Kai Lister. Bringing the cake.</p><p>12. The cook (if there&rsquo;s any left!)</p><p>And Mum, on the tablet. x</p>';
  function list() { ER.read({ html: LIST, cls: 'list', clue: { id: 'list', title: 'Auntie Jinny&rsquo;s guest list'.replace('&rsquo;', '’'), kind: 'On your side table' } }); }

  /* ---------- clocks ---------- */
  function clockFace(h, m, o) {
    o = o || {};
    var s = '<svg viewBox="0 0 220 220" width="220" height="220" xmlns="http://www.w3.org/2000/svg"><circle cx="110" cy="110" r="104" fill="' + (o.rim || '#b8862a') + '"/><circle cx="110" cy="110" r="92" fill="' + (o.face || '#fbf3dc') + '"/>', i, a;
    for (i = 0; i < 60; i++) { a = i * 6 * Math.PI / 180; s += '<path d="M' + (110 + (i % 5 ? 84 : 78) * Math.sin(a)).toFixed(1) + ' ' + (110 - (i % 5 ? 84 : 78) * Math.cos(a)).toFixed(1) + 'L' + (110 + 89 * Math.sin(a)).toFixed(1) + ' ' + (110 - 89 * Math.cos(a)).toFixed(1) + '" stroke="#3a2a14" stroke-width="' + (i % 5 ? 1 : 3) + '"/>'; }
    for (i = 1; i <= 12; i++) { a = i * 30 * Math.PI / 180; s += '<text x="' + (110 + 64 * Math.sin(a)).toFixed(1) + '" y="' + (110 - 64 * Math.cos(a) + 8).toFixed(1) + '" font-family="Fraunces,serif" font-weight="700" font-size="22" fill="#3a2a14" text-anchor="middle">' + i + '</text>'; }
    if (o.alarm) { var aa = ((o.alarm[0] % 12) + o.alarm[1] / 60) * 30; s += '<g transform="rotate(' + aa.toFixed(1) + ' 110 110)"><path d="M110 110V40" stroke="#c4372b" stroke-width="3"/><path d="M104 46l6-12 6 12z" fill="#c4372b"/></g>'; }
    var ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    s += '<g transform="rotate(' + ha.toFixed(1) + ' 110 110)"><path d="M110 122V64" stroke="#2a1a0a" stroke-width="8" stroke-linecap="round"/></g>' +
      '<g transform="rotate(' + ma.toFixed(1) + ' 110 110)"><path d="M110 126V34" stroke="#2a1a0a" stroke-width="4.5" stroke-linecap="round"/></g><circle cx="110" cy="110" r="7" fill="#2a1a0a"/></svg>';
    return s;
  }

  var sfx = {
    dial: function () { for (var i = 0; i < 7; i++) ER.burst({ dur: 0.03, f: 1800, q: 4, peak: 0.08, when: i * 0.09 }); },
    ring: function () { ER.tone({ f: 950, dur: 0.12, peak: 0.05 }); ER.tone({ f: 1150, dur: 0.12, peak: 0.04, when: 0.14 }); },
    bell: function () { for (var i = 0; i < 10; i++) ER.tone({ f: 2400, dur: 0.06, peak: 0.05, when: i * 0.07 }); },
    pencil: function () { ER.burst({ type: 'highpass', f: 3600, dur: 0.25, peak: 0.05, a: 0.04 }); }
  };
  function mins() { var s = ER.state(); return Math.max(1, Math.round(((s.fin ? s.fin.secs : s.secs) || 0) / 60)); }

  return { card: card, thing: thing, look: look, book: book, PAGES: PAGES, SKETCH: SKETCH, LIST: LIST, list: list, file: file,
    says: says, unsay: unsay, linked: linked, tell: tell, hear: hear, hearEach: hearEach, clock: clockFace, sfx: sfx, mins: mins };
})();
