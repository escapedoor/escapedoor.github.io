/* On Cue, part B (the stage manager) - what the rooms in the box share.
   BX.plan(o)    the plan of the set, drawn as every plan is drawn: from the seats, with the audience at the bottom.
                 So STAGE LEFT (the actors' left) is on the right of the paper. o.pick: the furniture can be circled.
   BX.under()    the plan of the space under the stage, drawn the same way. At the foot of the stage left stairs the actor
                 faces the back wall: the middle passage (and the trap ladder) on the left, the pit steps behind on the left,
                 the pillar and the back wall passage straight on. At the stage right end of that passage the actor faces
                 the end wall: a ladder on it, the stairs up on the right (upstage), the way down to the front on the left.
   BX.FACE       Emrys (no voice, a notepad) and Huw (on the lighting and sound desk) */
window.BX = (function () {
  'use strict';
  function lbl(x, y, t, size, rot, fill) {
    return '<text x="' + x + '" y="' + y + '" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="' + (size || 14) + '" letter-spacing="1.5" fill="' + (fill || '#18324a') + '" text-anchor="middle"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '>' + t + '</text>';
  }
  function plan(o) {
    o = o || {};
    var s = '<svg viewBox="0 0 800 540" xmlns="http://www.w3.org/2000/svg" class="planSvg"><rect width="800" height="540" fill="#eef3f6"/>';
    s += '<g stroke="#c9d6df" stroke-width="1">';
    for (var i = 0; i <= 800; i += 40) s += '<path d="M' + i + ' 0V540"/>';
    for (i = 0; i <= 540; i += 40) s += '<path d="M0 ' + i + 'H800"/>';
    s += '</g>';
    /* walls */
    s += '<path d="M120 430V50H680V430" stroke="#18324a" stroke-width="6" fill="none"/><path d="M100 430H700" stroke="#18324a" stroke-width="3" stroke-dasharray="14 8"/>';
    /* the door: stage left wall, upstage end; hinged at its upstage edge; it swings out, offstage */
    s += '<g><rect x="676" y="80" width="8" height="80" fill="#eef3f6"/><path d="M680 80L760 80" stroke="#18324a" stroke-width="5"/><path d="M680 160A80 80 0 0 0 760 80" stroke="#18324a" stroke-width="1.6" fill="none" stroke-dasharray="5 4"/><circle cx="680" cy="80" r="5" fill="#c23a2a"/>' +
      lbl(745, 128, 'DOOR', 13) + lbl(745, 143, '(opens offstage)', 11) + '</g>';
    /* the fireplace: stage left wall, downstage */
    s += '<g><rect x="648" y="270" width="32" height="90" fill="#d9cdb8" stroke="#18324a" stroke-width="2.5"/>' + lbl(625, 320, 'FIREPLACE', 12, 90) + '</g>';
    /* the French windows: stage right wall, upstage */
    s += '<g><rect x="116" y="80" width="8" height="130" fill="#eef3f6"/><path d="M120 80l-40 24M120 210l-40 -24" stroke="#18324a" stroke-width="4"/><path d="M80 104A46 46 0 0 1 120 80M80 186A46 46 0 0 0 120 210" stroke="#18324a" stroke-width="1.4" fill="none" stroke-dasharray="4 4"/>' +
      lbl(62, 150, 'FRENCH WINDOWS', 12, -90) + '</g>';
    /* furniture */
    var F = {
      table: '<circle cx="190" cy="372" r="24" fill="#f6efe0" stroke="#18324a" stroke-width="2.5"/>' + lbl(190, 410, 'tea table', 13),
      arm: '<rect x="232" y="378" width="46" height="40" rx="6" fill="#d7e8dc" stroke="#18324a" stroke-width="2.5"/><path d="M232 384h46" stroke="#18324a" stroke-width="7"/>' + lbl(314, 403, 'armchair', 13),
      umb: '<circle cx="150" cy="236" r="13" fill="#d6e1ee" stroke="#18324a" stroke-width="2.5"/><circle cx="150" cy="236" r="5" fill="#18324a"/>' + lbl(186, 262, 'umbrella stand', 12),
      hat: '<circle cx="648" cy="190" r="13" fill="#f2e3c9" stroke="#18324a" stroke-width="2.5"/><path d="M636 178l24 24M660 178l-24 24" stroke="#18324a" stroke-width="2"/>' + lbl(612, 222, 'hat stand', 12),
      sofa: '<rect x="320" y="240" width="160" height="50" rx="8" fill="#d7e8dc" stroke="#18324a" stroke-width="2.5"/><path d="M324 246h152" stroke="#18324a" stroke-width="8"/>' + lbl(400, 274, 'SOFA', 14),
      lamp: '<circle cx="658" cy="408" r="9" fill="#f6e2a8" stroke="#18324a" stroke-width="2.5"/>' + lbl(612, 412, 'lamp', 12)
    };
    for (var k in F) s += '<g class="pf' + (o.pick ? ' hot' : '') + '" data-f="' + k + '">' + F[k] + '<circle class="ring" cx="' + { table: 190, arm: 255, umb: 150, hat: 648, sofa: 400, lamp: 658 }[k] + '" cy="' + { table: 372, arm: 398, umb: 236, hat: 190, sofa: 265, lamp: 408 }[k] + '" r="' + (k === 'sofa' ? 92 : 36) + '" fill="#fff" fill-opacity="0" stroke="#c23a2a" stroke-width="4" stroke-dasharray="7 5" opacity="0"/></g>';
    /* words round the edge */
    s += lbl(400, 34, 'BACK WALL · UPSTAGE', 15) + lbl(400, 452, 'FRONT OF THE STAGE · THE TABS · DOWNSTAGE', 14) +
      lbl(400, 520, 'THE AUDIENCE SITS HERE', 16, 0, '#7a4a3a') + lbl(30, 300, 'STAGE RIGHT', 15, -90) + lbl(778, 300, 'STAGE LEFT', 15, 90);
    s += '<g fill="#b8a69a">';
    for (i = 0; i < 14; i++) s += '<rect x="' + (150 + i * 37) + '" y="478" width="28" height="12" rx="3"/>';
    s += '</g>' + lbl(705, 515, 'drawn from the seats', 12, 0, '#7a4a3a') + '</svg>';
    return s;
  }
  function under() {
    var s = '<svg viewBox="0 0 800 540" xmlns="http://www.w3.org/2000/svg"><rect width="800" height="540" fill="#f3efe6"/>', i;
    s += '<path d="M120 430V50H680V430" stroke="#9a8a7a" stroke-width="2" stroke-dasharray="10 6" fill="none"/>' + lbl(400, 30, 'BACK WALL OF THE THEATRE · UPSTAGE', 14);
    /* the passages, as broad pale bands. They are drawn twice, the second time without an outline, so that no line is
       left across the places where one passage opens into another. */
    var ways = '<rect x="104" y="90" width="546" height="46"/>' +     /* along the back wall, from the stage right end to the stage left side */
      '<rect x="580" y="136" width="70" height="114"/>' +             /* from the foot of the stage left stairs straight on to the back wall, past the pillar */
      '<rect x="150" y="250" width="500" height="50"/>' +             /* under the middle */
      '<rect x="380" y="296" width="40" height="42"/>' +              /* the foot of the trap ladder, just downstage of that passage */
      '<polygon points="580,300 620,300 620,470 560,470 560,330"/>' + /* down three steps to the pit */
      '<rect x="120" y="470" width="500" height="34"/>' +             /* the pit passage */
      '<rect x="104" y="136" width="46" height="164"/>' +             /* the stage right side, going down towards the front */
      '<polygon points="104,300 150,300 150,470 120,470"/>';
    s += '<g fill="#d8cdb8" stroke="#5a4a3a" stroke-width="4">' + ways + '</g><g fill="#d8cdb8">' + ways + '</g>';
    s += '<rect x="524" y="136" width="56" height="70" fill="#a8746a" stroke="#5a2a1a" stroke-width="3"/>' + lbl(552, 176, 'PILLAR', 11, 0, '#fff');
    /* the stage left stairs, coming down towards the back wall */
    s += '<g><rect x="610" y="300" width="60" height="110" fill="#e9dfcc" stroke="#5a4a3a" stroke-width="2"/>';
    for (i = 0; i < 7; i++) s += '<path d="M610 ' + (310 + i * 15) + 'h60" stroke="#5a4a3a" stroke-width="1.5"/>';
    s += '<path d="M640 400V306" stroke="#c23a2a" stroke-width="4"/><path d="M630 316l10 -14 10 14" fill="#c23a2a"/>' + lbl(720, 350, 'STAIRS DOWN', 12) + lbl(720, 364, 'from the', 11) + lbl(720, 378, 'stage left wing', 11) + '</g>';
    /* the trap ladder: under the middle of the stage, just in front of the sofa */
    s += '<g><rect x="380" y="296" width="40" height="42" fill="none" stroke="#18324a" stroke-width="2.5" stroke-dasharray="5 3"/><path d="M390 302v32M410 302v32M390 310h20M390 320h20M390 330h20" stroke="#18324a" stroke-width="2"/>' + lbl(400, 356, 'LADDER UP TO THE TRAP', 11) + lbl(400, 370, '(centre stage)', 11) + '</g>';
    /* the stage right end of the back wall passage: stairs up on the upstage side, a ladder on the end wall, a way down towards the front */
    s += '<g><rect x="104" y="48" width="46" height="42" fill="#e9dfcc" stroke="#5a4a3a" stroke-width="2"/>';
    for (i = 0; i < 3; i++) s += '<path d="M104 ' + (80 - i * 10) + 'h46" stroke="#5a4a3a" stroke-width="1.5"/>';
    s += '<path d="M127 86V56" stroke="#c23a2a" stroke-width="4"/><path d="M118 65l9 -13 9 13" fill="#c23a2a"/>' + lbl(262, 64, 'STAIRS UP to the stage right wing,', 11) + lbl(262, 78, 'just upstage of the French windows', 11) + '</g>';
    s += '<g><path d="M98 96v34M86 96v34M86 103h12M86 113h12M86 123h12" stroke="#18324a" stroke-width="2"/>' + lbl(66, 150, 'LADDER UP TO THE FLY FLOOR', 11, -90) + '</g>';
    s += lbl(196, 400, 'steps down', 11) + lbl(196, 414, 'to the pit', 11);
    s += '<rect x="594" y="50" width="56" height="40" fill="#cfc4b4" stroke="#5a4a3a" stroke-width="2"/>' + lbl(622, 75, 'BOILER', 11);     /* in the back wall, straight ahead from the stage left stairs, to the right of the pillar as the actor sees it */
    s += lbl(380, 118, 'PASSAGE ALONG THE BACK WALL', 12) + lbl(270, 280, 'PASSAGE UNDER THE MIDDLE', 12) + lbl(540, 492, 'ORCHESTRA PIT (in front of the stage)', 12);
    s += lbl(400, 528, 'THE AUDIENCE IS THIS WAY', 14, 0, '#7a4a3a') + lbl(30, 320, 'STAGE RIGHT', 14, -90) + lbl(778, 220, 'STAGE LEFT', 14, 90) + '</svg>';
    return s;
  }
  var FACE = {
    emrys: '<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="220" fill="#1c2230"/><path d="M24 220q0 -76 76 -80q76 4 76 80z" fill="#3a2a22"/><circle cx="100" cy="94" r="42" fill="#d9a882"/>' +
      '<path d="M58 84q2 -48 42 -50q42 2 42 50q-6 -24 -42 -26q-36 2 -42 26z" fill="#1a1414"/><path d="M62 104q6 50 38 52q32 -2 38 -52q-10 22 -38 22q-28 0 -38 -22z" fill="#2a2222"/>' +
      '<circle cx="85" cy="92" r="4" fill="#1a1414"/><circle cx="115" cy="92" r="4" fill="#1a1414"/><path d="M76 82q9 -6 18 0M106 82q9 -6 18 0" stroke="#1a1414" stroke-width="3" fill="none"/>' +
      '<path d="M40 160q60 30 120 0l6 20q-66 34 -132 0z" fill="#c23a4a"/><path d="M150 176l10 40h16l-14 -44z" fill="#c23a4a"/><rect x="128" y="168" width="54" height="40" fill="#fff7a8" transform="rotate(-8 155 188)"/></svg>',
    huw: '<svg viewBox="0 0 200 220" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="220" fill="#16201c"/><path d="M26 220q0 -74 74 -78q74 4 74 78z" fill="#2a3a4a"/><circle cx="100" cy="98" r="42" fill="#e0b494"/>' +
      '<path d="M56 86q0 -54 44 -56q46 2 46 56z" fill="#3a6a4a"/><path d="M56 86h90" stroke="#2a4a34" stroke-width="8"/><circle cx="84" cy="100" r="13" fill="none" stroke="#1a1a1a" stroke-width="3.5"/><circle cx="116" cy="100" r="13" fill="none" stroke="#1a1a1a" stroke-width="3.5"/><path d="M97 100h6" stroke="#1a1a1a" stroke-width="3"/>' +
      '<circle cx="84" cy="100" r="3" fill="#1a1a1a"/><circle cx="116" cy="100" r="3" fill="#1a1a1a"/><path d="M92 124h16" stroke="#7a3a2a" stroke-width="3"/><path d="M60 96q-14 0 -12 20M140 96q14 0 12 20" stroke="#2a2a2a" stroke-width="5" fill="none"/></svg>'
  };
  /* a cue card from the cue sheet: what it is, and when it goes */
  function cueCard(c) { return '<div class="cc" data-c="' + c.id + '"><b>' + c.what + '</b><span>' + c.when + '</span></div>'; }
  return { plan: plan, under: under, FACE: FACE, lbl: lbl, cueCard: cueCard };
})();
