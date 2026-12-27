/* On Cue, part A (the understudy) - what the rooms on the stage share.
   ST.P(s, t, h)   the set as the actor sees it from upstage, looking out towards the tabs: s from -1 (the actor's left,
                   STAGE LEFT) to 1 (the actor's right, STAGE RIGHT); t from 0 (upstage, near you) to 1 (downstage, at the
                   tabs); h height above the floor. Returns scene coordinates and the scale there.
   ST.room(g, o)   draws the parlour of Morvoren House into the group g (o.dark: the interval blackout)
   ST.item(kind)   the three pieces of furniture that can be moved, drawn at their feet
   The actor's own papers live here too, so that they read the same in every room. */
window.ST = (function () {
  'use strict';
  function P(s, t, h) {
    var z = 1 + 1.6 * t, yf = 290 + 590 / z;
    return { x: 800 + s * 780 / z, y: yf - (h || 0) / z, k: 1 / z };
  }
  function pt(p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }
  function wall(s, t1, t2, h1, h2) { return [P(s, t1, h1), P(s, t2, h1), P(s, t2, h2), P(s, t1, h2)].map(pt).join(' '); }
  function floorQuad(s1, s2, t1, t2) { return [P(s1, t1), P(s2, t1), P(s2, t2), P(s1, t2)].map(pt).join(' '); }

  /* the marks on the floor (spike marks of white tape), in the stage's own words */
  var MARKS = {
    usl: [-0.88, 0.3], usr: [0.75, 0.16], uc: [0, 0.2],
    dsl: [-0.72, 0.85], dsr: [0.72, 0.85], dc: [0, 0.92]
  };

  function room(o) {
    o = o || {};
    var s = '', i, p, q, d = o.dark;
    var wallL = d ? '#141018' : '#6e3a3c', wallR = d ? '#120e15' : '#633336', floor = d ? '#0d0b0c' : '#5a4632', paper = d ? '#1a141a' : '#86504c';
    /* the floor: boards running towards the tabs */
    s += '<polygon points="' + floorQuad(-1, 1, 0, 1) + '" fill="' + floor + '"/>';
    for (i = -10; i <= 10; i++) { p = P(i / 10, 0); q = P(i / 10, 1); s += '<path d="M' + pt(p) + 'L' + pt(q) + '" stroke="' + (d ? '#151213' : '#4a3828') + '" stroke-width="2"/>'; }
    /* the two side walls: stage left (the actor's left) and stage right */
    s += '<polygon points="' + wall(-1, 0, 1, 0, 560) + '" fill="' + wallL + '"/>';
    s += '<polygon points="' + wall(1, 0, 1, 0, 560) + '" fill="' + wallR + '"/>';
    for (i = 0; i < 12; i++) { p = P(-1, i / 12 + 0.03, 0); q = P(-1, i / 12 + 0.03, 560); s += '<path d="M' + pt(p) + 'L' + pt(q) + '" stroke="' + paper + '" stroke-width="' + (6 * p.k).toFixed(1) + '" opacity=".45"/>'; p = P(1, i / 12 + 0.03, 0); q = P(1, i / 12 + 0.03, 560); s += '<path d="M' + pt(p) + 'L' + pt(q) + '" stroke="' + paper + '" stroke-width="' + (6 * p.k).toFixed(1) + '" opacity=".45"/>'; }
    s += '<polygon points="' + wall(-1, 0, 1, 0, 40) + '" fill="' + (d ? '#0c0a0c' : '#3c2018') + '"/><polygon points="' + wall(1, 0, 1, 0, 40) + '" fill="' + (d ? '#0c0a0c' : '#3c2018') + '"/>';
    /* the door, in the stage left wall, upstage: it opens offstage, away from you */
    s += '<g id="door" class="hot"><polygon points="' + wall(-1, 0.095, 0.285, 0, 380) + '" fill="' + (d ? '#1c1612' : '#3a2416') + '"/>' +
      '<polygon points="' + wall(-1, 0.11, 0.27, 0, 362) + '" fill="' + (d ? '#2a2018' : '#8a5a34') + '" stroke="' + (d ? '#2a2018' : '#4a2c18') + '" stroke-width="4"/>' +
      '<polygon points="' + wall(-1, 0.13, 0.25, 200, 340) + '" fill="none" stroke="' + (d ? '#2a2018' : '#5a3a20') + '" stroke-width="5"/><polygon points="' + wall(-1, 0.13, 0.25, 20, 170) + '" fill="none" stroke="' + (d ? '#2a2018' : '#5a3a20') + '" stroke-width="5"/>';
    p = P(-1, 0.19, 185); s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (13 * p.k).toFixed(1) + '" fill="' + (d ? '#3a3020' : '#d9b860') + '"/></g>';
    /* the fireplace, stage left, downstage: a mantelpiece, a clock, a painted fire, a ship over it */
    s += '<g id="fire" class="hot"><polygon points="' + wall(-1, 0.56, 0.8, 0, 190) + '" fill="' + (d ? '#1e1a18' : '#d9cdb8') + '"/>' +
      '<polygon points="' + wall(-1, 0.6, 0.76, 0, 130) + '" fill="#0c0806"/><polygon points="' + wall(-1, 0.62, 0.74, 0, 60) + '" fill="' + (d ? '#2a120a' : '#e0702a') + '" opacity=".85"/>' +
      '<polygon points="' + wall(-1, 0.54, 0.82, 190, 210) + '" fill="' + (d ? '#24201c' : '#b8a888') + '"/>';
    p = P(-1, 0.68, 250); s += '<circle id="clock" cx="' + (p.x + 10).toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (26 * p.k * 1.6).toFixed(1) + '" fill="' + (d ? '#2a2620' : '#f1e8d0') + '" stroke="' + (d ? '#2a2620' : '#5a4020') + '" stroke-width="3"/>';
    s += '<polygon points="' + wall(-1, 0.6, 0.76, 300, 420) + '" fill="' + (d ? '#16161c' : '#2e4a6a') + '" stroke="' + (d ? '#2a2620' : '#c9a24a') + '" stroke-width="4"/></g>';
    /* the French windows, stage right, upstage: two tall glass doors with curtains */
    s += '<g id="windows" class="hot"><polygon points="' + wall(1, 0.05, 0.34, 0, 400) + '" fill="' + (d ? '#121420' : '#1c2a44') + '" stroke="' + (d ? '#1a1820' : '#efe6d4') + '" stroke-width="7"/>';
    for (i = 1; i < 4; i++) { p = P(1, 0.05 + 0.29 * i / 4, 0); q = P(1, 0.05 + 0.29 * i / 4, 400); s += '<path d="M' + pt(p) + 'L' + pt(q) + '" stroke="' + (d ? '#1a1820' : '#efe6d4') + '" stroke-width="' + (i === 2 ? 7 : 3) + '"/>'; }
    for (i = 1; i < 4; i++) { p = P(1, 0.05, i * 100); q = P(1, 0.34, i * 100); s += '<path d="M' + pt(p) + 'L' + pt(q) + '" stroke="' + (d ? '#1a1820' : '#efe6d4') + '" stroke-width="3"/>'; }
    s += '<polygon points="' + wall(1, 0.0, 0.06, 0, 440) + '" fill="' + (d ? '#1a0e10' : '#9a2a2e') + '"/><polygon points="' + wall(1, 0.33, 0.4, 0, 440) + '" fill="' + (d ? '#1a0e10' : '#9a2a2e') + '"/></g>';
    /* the tabs: the red front curtain, closed, at the far end */
    p = P(-1, 1, 0); q = P(1, 1, 560);
    s += '<g id="tabs" class="hot"><rect x="' + p.x.toFixed(1) + '" y="' + q.y.toFixed(1) + '" width="' + (q.x - p.x).toFixed(1) + '" height="' + (p.y - q.y).toFixed(1) + '" fill="' + (d ? '#2a0a10' : '#8e1622') + '"/>';
    for (i = 0; i <= 24; i++) s += '<path d="M' + (p.x + (q.x - p.x) * i / 24).toFixed(1) + ' ' + q.y.toFixed(1) + 'V' + p.y.toFixed(1) + '" stroke="' + (i % 2 ? (d ? '#1c060a' : '#6a0e18') : (d ? '#36101a' : '#b02232')) + '" stroke-width="' + ((q.x - p.x) / 30).toFixed(1) + '" opacity=".75"/>';
    s += '<path id="gap" d="M800 ' + q.y.toFixed(1) + 'V' + p.y.toFixed(1) + '" stroke="' + (d ? '#0a0204' : '#3a040a') + '" stroke-width="3"/></g>';
    /* the sofa, centre stage, with its back to you */
    s += '<g id="sofa" class="hot"><polygon points="' + floorQuad(-0.36, 0.36, 0.42, 0.52).split(' ').slice(0, 2).concat([pt(P(0.36, 0.42, 150)), pt(P(-0.36, 0.42, 150))]).join(' ') + '" fill="' + (d ? '#16201a' : '#3f6a4e') + '"/>' +
      '<polygon points="' + [P(-0.36, 0.42, 150), P(0.36, 0.42, 150), P(0.36, 0.5, 120), P(-0.36, 0.5, 120)].map(pt).join(' ') + '" fill="' + (d ? '#1a261e' : '#4e7e5e') + '"/>' +
      '<polygon points="' + [P(-0.42, 0.42, 0), P(-0.36, 0.42, 0), P(-0.36, 0.42, 110), P(-0.42, 0.42, 110)].map(pt).join(' ') + '" fill="' + (d ? '#121a14' : '#335a40') + '"/>' +
      '<polygon points="' + [P(0.36, 0.42, 0), P(0.42, 0.42, 0), P(0.42, 0.42, 110), P(0.36, 0.42, 110)].map(pt).join(' ') + '" fill="' + (d ? '#121a14' : '#335a40') + '"/></g>';
    /* the tea table, downstage right, and the standard lamp, downstage left */
    p = P(0.84, 0.72);
    s += '<g id="table" class="hot" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + p.k.toFixed(3) + ')"><path d="M-6 0v-120M-60 0l54 -40M60 0l-54 -40" stroke="' + (d ? '#1a1410' : '#4a2c18') + '" stroke-width="10"/><ellipse cx="0" cy="-122" rx="110" ry="22" fill="' + (d ? '#221a14' : '#6a4024') + '"/>' +
      '<path d="M-40 -136q0 -60 40 -60t40 60z" fill="' + (d ? '#2a2a2a' : '#e8e4da') + '"/><path d="M40 -170q30 -10 34 -30" stroke="' + (d ? '#2a2a2a' : '#e8e4da') + '" stroke-width="8" fill="none"/><circle cx="0" cy="-200" r="9" fill="' + (d ? '#2a2a2a' : '#e8e4da') + '"/></g>';
    p = P(-0.9, 0.97);
    s += '<g id="lamp" class="hot" transform="translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + p.k.toFixed(3) + ')"><ellipse cx="0" cy="0" rx="50" ry="12" fill="#1a1410"/><path d="M0 0v-400" stroke="#2a2018" stroke-width="10"/>' +
      '<path d="M-70 -390l20 -90h100l20 90z" fill="' + (d ? '#2a2010' : '#e8c070') + '"/></g>';
    return s;
  }

  function item(kind, dark) {
    if (kind === 'arm') return '<path d="M-120 0v-60h240v60" stroke="#2a1a10" stroke-width="10" fill="none"/><path d="M-130 -50q0 -40 30 -50h200q30 10 30 50v30h-260z" fill="' + (dark ? '#1a2a20' : '#2f7a56') + '"/>' +
      '<path d="M-110 -100q-10 -110 110 -120q120 10 110 120z" fill="' + (dark ? '#1e3226' : '#3a8c64') + '"/><path d="M-60 -200q60 -24 120 0l-10 50h-100z" fill="' + (dark ? '#2a2a2a' : '#f3ecdc') + '"/>' +
      '<path d="M-140 -40q-16 -60 10 -80h40v80zM140 -40q16 -60 -10 -80h-40v80z" fill="' + (dark ? '#16241c' : '#26684a') + '"/>';
    if (kind === 'umb') return '<path d="M-40 -6l6 -150h68l6 150z" fill="' + (dark ? '#2a2420' : '#3a5a7a') + '" stroke="' + (dark ? '#2a2420' : '#22384e') + '" stroke-width="5"/><ellipse cx="0" cy="-156" rx="40" ry="10" fill="' + (dark ? '#1a1612' : '#1a2a3a') + '"/>' +
      '<path d="M-14 -150l-10 -150M10 -150l14 -140M0 -150v-120" stroke="' + (dark ? '#2a2a2a' : '#1a1a1a') + '" stroke-width="9"/><path d="M-24 -300q-26 -6 -26 20M24 -290q24 -6 24 18" stroke="' + (dark ? '#2a2a2a' : '#8a2a34') + '" stroke-width="9" fill="none"/>' +
      '<path d="M0 -270l-26 30h52z" fill="' + (dark ? '#2a2a2a' : '#c9a24a') + '"/>';
    if (kind === 'hat') return '<ellipse cx="0" cy="0" rx="60" ry="14" fill="#1a1410"/><path d="M-50 0l50 -40 50 40" stroke="' + (dark ? '#2a2018' : '#4a2c18') + '" stroke-width="10" fill="none"/><path d="M0 -10v-420" stroke="' + (dark ? '#2a2018' : '#5a3820') + '" stroke-width="12"/>' +
      '<path d="M0 -400l-50 -30M0 -400l50 -30M0 -360l-46 20M0 -360l46 20" stroke="' + (dark ? '#2a2018' : '#5a3820') + '" stroke-width="8"/><path d="M-80 -440q50 -20 100 0v-36q-50 -14 -100 0z" fill="' + (dark ? '#1e1e1e' : '#2a2a30') + '"/><ellipse cx="-30" cy="-440" rx="64" ry="9" fill="' + (dark ? '#1e1e1e' : '#2a2a30') + '"/>' +
      '<path d="M40 -360q20 80 -6 150l20 6q30 -80 4 -156z" fill="' + (dark ? '#2a1a1e' : '#c23a4a') + '"/>';
    return '';
  }
  function mark(dark) { return '<path d="M-26 -8l52 16M-26 8l52 -16" stroke="' + (dark ? '#2a2a2a' : '#f4f1e8') + '" stroke-width="8" stroke-linecap="round"/>'; }

  /* ---------- papers ---------- */
  var SCRIPT34 = '<h4>Your script · Act One · pages 3 and 4</h4>' +
    '<p class="sd">(Morvoren House, a guest house by the sea. A stormy afternoon in October. MRS ANGOVE is knitting in the armchair.)</p>' +
    '<p><span class="who">MRS ANGOVE:</span> Nobody comes out on a day like this.</p>' +
    '<p class="sd">(The doorbell rings. The DOCTOR comes in by the door, with a wet umbrella.)</p>' +
    '<p><span class="who">DOCTOR:</span> Mrs Angove. I came as fast as I could. Who is ill?</p>' +
    '<p><span class="who">MRS ANGOVE:</span> Nobody, yet. Sit down, Doctor. <span class="sd">(She crosses to the lamp and switches it on.)</span></p>' +
    '<p><span class="who">MRS ANGOVE:</span> Listen to that wind!</p>' +
    '<p class="sd">(She looks at the clock on the mantelpiece. The clock strikes half past four.)</p>' +
    '<p><span class="who">DOCTOR:</span> Half past four. You said it was urgent.</p>' +
    '<p><span class="who">MRS ANGOVE:</span> It is. <span class="sd">(Lightning. The French windows blow open. Then thunder.)</span></p>' +
    '<p><span class="who">DOCTOR:</span> I&rsquo;ll shut them. <span class="sd">(The DOCTOR shuts the French windows, and takes off a wet coat.)</span></p>' +
    '<p class="pencil">Learn it! The door is the first thing they see you do. E.</p>';
  var SCRIPT21 = '<h4>Your script · Act One · page 21</h4>' +
    '<p><span class="who">MRS ANGOVE:</span> Doctor, you told me on Tuesday that the sea air was bad for my chest.</p>' +
    '<p><span class="who">DOCTOR:</span> Did I? On a Tuesday? I never say anything sensible on a Tuesday. Then I was wrong, Mrs Angove. Sea air is like advice: a little does you good, and too much blows your hat off. And speaking of things that stick, your front door sticks. Lift the handle before you push it, and push the top corner, away from the hinges. I&rsquo;ll take that tea now.</p>' +
    '<p class="sd">(MRS ANGOVE pours the tea.)</p>' +
    '<p class="pencil">This is the copy you were given three weeks ago, before the dress rehearsal.</p>';
  var DOORBACK = '<h4>The back of the door</h4><p>Seen from the stage left wing, behind the set: plain wood, a cross brace, and a big brass handle in the middle, the same as on its front. Its two edges were lost in the dark of the wing: you never saw which one has the hinges. On stage, the door opens away from the actor, into the wing.</p>';

  var FACE = {
    kerensa: '<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="220" fill="#2a1a22"/><path d="M30 220q0 -70 70 -76q70 6 70 76z" fill="#1a1a1e"/><circle cx="100" cy="98" r="44" fill="#d9a882"/>' +
      '<path d="M56 92q0 -52 44 -54q46 2 46 54q-8 -30 -46 -32q-36 2 -44 32z" fill="#2a1810"/><circle cx="100" cy="44" r="18" fill="#2a1810"/><path d="M118 40l26 -16" stroke="#e8c24a" stroke-width="5"/>' +
      '<path d="M52 96q-6 -50 48 -56q54 6 48 56" stroke="#3a3a3a" stroke-width="6" fill="none"/><rect x="40" y="88" width="16" height="26" rx="6" fill="#3a3a3a"/><path d="M50 112q6 26 34 30" stroke="#3a3a3a" stroke-width="4" fill="none"/>' +
      '<circle cx="84" cy="98" r="4" fill="#2a1810"/><circle cx="116" cy="98" r="4" fill="#2a1810"/><path d="M90 120q10 6 20 0" stroke="#7a3a2a" stroke-width="3" fill="none"/></svg>',
    eluned: '<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="220" fill="#3a2418"/><path d="M26 220q0 -74 74 -80q74 6 74 80z" fill="#5a2a4a"/><path d="M70 150l30 30 30 -30" fill="#f3ecdc"/><circle cx="100" cy="96" r="42" fill="#e2b896"/>' +
      '<path d="M54 100q-8 -64 46 -66q56 2 46 66q-4 -30 -16 -38q-30 -12 -60 0q-12 8 -16 38z" fill="#d8d4cc"/><circle cx="100" cy="40" r="20" fill="#d8d4cc"/><circle cx="85" cy="96" r="3.5" fill="#2a1810"/><circle cx="115" cy="96" r="3.5" fill="#2a1810"/>' +
      '<path d="M76 88q8 -5 16 0M108 88q8 -5 16 0" stroke="#8a7a6a" stroke-width="2.5" fill="none"/><path d="M88 118q12 8 24 0" stroke="#9a4a3a" stroke-width="3" fill="none"/><circle cx="100" cy="168" r="6" fill="#c9a24a"/></svg>'
  };

  return { P: P, pt: pt, wall: wall, MARKS: MARKS, room: room, item: item, mark: mark, SCRIPT34: SCRIPT34, SCRIPT21: SCRIPT21, DOORBACK: DOORBACK, FACE: FACE };
})();
