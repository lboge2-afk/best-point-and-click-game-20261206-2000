// Render: every pixel is procedural canvas painting. No images, no fonts beyond system.
// S.render(ctx, state, ui) draws one frame: scene, characters, UI chrome.
(function () {
  var S = globalThis.Saltwind;
  var W = S.W, H = S.H;

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function pill(c, x, y, text, fg, bg) {
    c.font = '600 13px system-ui, sans-serif';
    var w = c.measureText(text).width + 20;
    rr(c, x - w / 2, y, w, 24, 12);
    c.fillStyle = bg || 'rgba(12,10,8,0.85)';
    c.fill();
    c.strokeStyle = 'rgba(255,220,160,0.45)';
    c.lineWidth = 1;
    c.stroke();
    c.fillStyle = fg || '#ffe9c4';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + 13);
  }
  function label(c, x, y, text, size, color, align) {
    c.font = (size || 13) + 'px system-ui, sans-serif';
    c.fillStyle = color || '#f2e6cf';
    c.textAlign = align || 'left';
    c.textBaseline = 'alphabetic';
    c.fillText(text, x, y);
  }
  function sky(c, stops) {
    var g = c.createLinearGradient(0, 44, 0, 548);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    c.fillStyle = g;
    c.fillRect(0, 44, W, 504);
  }
  function sun(c, x, y, r, color) {
    var g = c.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.fillStyle = color;
    c.beginPath(); c.arc(x, y, r * 0.45, 0, 7); c.fill();
  }
  function stars(c, t) {
    c.fillStyle = '#fff';
    for (var i = 0; i < 40; i++) {
      var x = (i * 173) % W, y = 50 + ((i * 97) % 180);
      c.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.7 + i));
      c.fillRect(x, y, 2, 2);
    }
    c.globalAlpha = 1;
  }
  // Painterly helpers: gradient washes, glows, grain and vignette.
  // All deterministic (fixed arithmetic, no Math.random) so every render matches.
  function washV(c, x, y, w, h, stops) {
    var g = c.createLinearGradient(0, y, 0, y + h);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
  }
  function glow(c, x, y, r, inner, outer) {
    var g = c.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function grain(c) {
    for (var i = 0; i < 1100; i++) {
      var x = (i * 137) % W;
      var y = 44 + ((i * 89) % 504);
      c.fillStyle = (i % 3 === 0) ? 'rgba(255,240,210,0.04)' : 'rgba(0,0,0,0.05)';
      c.fillRect(x, y, 2, 1);
    }
  }
  function vignette(c) {
    var g = c.createRadialGradient(W / 2, 296, 240, W / 2, 296, 620);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(10,6,4,0.30)');
    c.fillStyle = g;
    c.fillRect(0, 44, W, 504);
  }
  // Mira: dark coat, red scarf, satchel, boots — readable by silhouette at
  // a glance. Drawn 1.5x so she is a real figure next to Bram, not a stick.
  function drawMira(c, x, y, t, walking) {
    var bob = walking ? Math.sin(t * 10) * 2 : Math.sin(t * 2) * 0.8;
    c.save();
    c.translate(x, y + bob);
    c.scale(1.5, 1.5);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath(); c.ellipse(0, 2, 16, 5, 0, 0, 7); c.fill();
    c.fillStyle = '#2b3242'; // coat
    rr(c, -9, -52, 18, 52, 7); c.fill();
    c.fillStyle = '#1c1410'; // boots at the coat hem
    c.fillRect(-9, -8, 8, 8);
    c.fillRect(1, -8, 8, 8);
    c.fillStyle = '#6d452c'; // satchel on her left hip
    rr(c, -21, -34, 12, 16, 3); c.fill();
    c.strokeStyle = '#4a2c18'; c.lineWidth = 2; // satchel strap
    c.beginPath(); c.moveTo(6, -48); c.lineTo(-14, -28); c.stroke();
    c.fillStyle = '#c33'; // red scarf
    c.fillRect(-10, -50, 20, 7);
    c.fillRect(6, -46, 5, 14);
    c.fillRect(-11, -46, 4, 10);
    c.fillStyle = '#e8c39a'; // head
    c.beginPath(); c.arc(0, -58, 8, 0, 7); c.fill();
    c.fillStyle = '#3a2a1a'; // hair
    c.beginPath(); c.arc(0, -60, 8, Math.PI, 0); c.fill();
    c.fillRect(-8, -62, 16, 4);
    c.beginPath(); c.arc(-9, -58, 4, 0, 7); c.fill(); // hair bun
    c.fillStyle = '#a02c2c'; // second scarf tail, fluttering
    c.beginPath(); c.moveTo(-11, -44); c.lineTo(-18, -34); c.lineTo(-13, -30); c.lineTo(-8, -42); c.closePath(); c.fill();
    c.restore();
  }
  // Bram: tall, grey coat, wide hat, white beard.
  function drawBram(c, x, y, t) {
    c.save();
    c.translate(x, y + Math.sin(t * 1.4) * 0.8);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.beginPath(); c.ellipse(0, 2, 20, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#4a4238'; // grey-brown coat
    rr(c, -13, -86, 26, 86, 9); c.fill();
    c.fillStyle = '#5d5346'; // coat collar
    c.beginPath(); c.moveTo(-10, -86); c.lineTo(0, -78); c.lineTo(10, -86); c.lineTo(6, -92); c.lineTo(-6, -92); c.closePath(); c.fill();
    c.fillStyle = '#2c241c'; // coat buttons
    c.beginPath(); c.arc(0, -66, 2, 0, 7); c.arc(0, -52, 2, 0, 7); c.arc(0, -38, 2, 0, 7); c.fill();
    c.strokeStyle = '#3d2f1e'; c.lineWidth = 2; // belt line
    c.beginPath(); c.moveTo(-12, -28); c.lineTo(12, -28); c.stroke();
    c.fillStyle = '#e8e2d2'; // beard
    c.beginPath(); c.moveTo(-7, -68); c.lineTo(7, -68); c.lineTo(0, -52); c.closePath(); c.fill();
    c.fillStyle = 'rgba(190,180,160,0.7)'; // beard under-layer
    c.beginPath(); c.moveTo(-5, -66); c.lineTo(5, -66); c.lineTo(0, -56); c.closePath(); c.fill();
    c.strokeStyle = '#2c1e12'; c.lineWidth = 3; // walking stick
    c.beginPath(); c.moveTo(16, -84); c.lineTo(18, 0); c.stroke();
    c.fillStyle = '#8a6b3a'; c.beginPath(); c.arc(16, -86, 4, 0, 7); c.fill();
    c.fillStyle = '#d9b48a'; // face
    c.beginPath(); c.arc(0, -92, 9, 0, 7); c.fill();
    c.fillStyle = '#3d2f1e'; // wide hat
    c.beginPath(); c.ellipse(0, -98, 17, 5, 0, 0, 7); c.fill();
    c.fillRect(-9, -108, 18, 10);
    c.restore();
  }

  // ---- Scene: the map-shop interior. Focal point: chart table + sea window.
  function drawShop(c, s, ui) {
    sky(c, [[0, '#7a4a30'], [0.55, '#c98a4b'], [1, '#e8b878']]);
    // Back wall first; the window is cut into it.
    washV(c, 0, 44, W, 240, [[0, '#8a5a33'], [0.6, '#7a4c2a'], [1, '#5d3a20']]);
    // Broken colour: overlapping translucent washes so the wall is never
    // one flat tone — warm amber top-left, warm rose right, soft umber low.
    glow(c, 220, 110, 260, 'rgba(232,170,90,0.22)', 'rgba(232,170,90,0)');
    glow(c, 860, 140, 280, 'rgba(150,100,90,0.10)', 'rgba(150,100,90,0)');
    glow(c, 520, 260, 320, 'rgba(60,32,16,0.10)', 'rgba(60,32,16,0)');
    c.fillStyle = '#8a5f36';
    c.fillRect(0, 280, W, 8);
    // Sea + ferry, visible through the arched window opening.
    c.save();
    c.beginPath();
    c.moveTo(430, 220); c.lineTo(430, 110);
    c.quadraticCurveTo(520, 62, 610, 110);
    c.lineTo(610, 220); c.closePath();
    c.clip();
    c.fillStyle = '#3f6a72';
    c.fillRect(430, 60, 180, 160);
    // Distant harbour rooftops through the haze.
    c.fillStyle = 'rgba(46,74,80,0.85)';
    c.fillRect(448, 150, 60, 34); c.fillRect(520, 140, 70, 44);
    c.fillStyle = 'rgba(232,184,120,0.7)';
    c.fillRect(462, 162, 8, 10); c.fillRect(540, 152, 8, 10);
    c.fillStyle = '#e8b878';
    c.fillRect(430, 60, 180, 14);
    c.fillStyle = '#2c2a26';
    c.fillRect(480, 176, 70, 16); // ferry hull
    c.fillRect(505, 160, 8, 16); // mast
    c.fillStyle = '#f2e6cf';
    c.fillRect(508, 158, 16, 10); // sail
    c.restore();
    // Window frame, following the arch.
    c.strokeStyle = '#3a2415'; c.lineWidth = 8;
    c.beginPath();
    c.moveTo(430, 220); c.lineTo(430, 110);
    c.quadraticCurveTo(520, 62, 610, 110);
    c.lineTo(610, 220); c.closePath();
    c.stroke();
    c.beginPath(); c.moveTo(520, 76); c.lineTo(520, 220); c.moveTo(430, 155); c.lineTo(610, 155); c.stroke();
    // Two framed wall charts for richness.
    c.fillStyle = '#3a2415'; c.fillRect(250, 110, 110, 80);
    c.fillStyle = '#e8dcc0'; c.fillRect(258, 118, 94, 64);
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(266, 130); c.bezierCurveTo(300, 160, 320, 140, 344, 168); c.stroke();
    // Curled bottom-right corner on the hanging chart.
    c.fillStyle = '#cbb98f';
    c.beginPath(); c.moveTo(336, 182); c.lineTo(352, 182); c.lineTo(352, 164); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,40,20,0.5)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(336, 182); c.lineTo(352, 164); c.stroke();
    c.fillStyle = '#3a2415'; c.fillRect(660, 200, 90, 66);
    c.fillStyle = '#d8c8a0'; c.fillRect(667, 207, 76, 52);
    c.strokeStyle = '#5a4a3a'; c.beginPath(); c.moveTo(672, 250); c.lineTo(738, 214); c.stroke();
    // Two more small framed charts fill the bare upper wall.
    c.fillStyle = '#3a2415'; c.fillRect(262, 60, 84, 42);
    c.fillStyle = '#e8dcc0'; c.fillRect(268, 66, 72, 30);
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(274, 74); c.bezierCurveTo(292, 88, 306, 78, 332, 92); c.stroke();
    c.fillStyle = '#3a2415'; c.fillRect(44, 120, 64, 46);
    c.fillStyle = '#d8c8a0'; c.fillRect(50, 126, 52, 34);
    c.strokeStyle = '#5a4a3a'; c.beginPath(); c.moveTo(54, 152); c.lineTo(98, 132); c.stroke();
    // Low shelf with books under the big wall chart.
    c.fillStyle = '#4a2c18'; c.fillRect(250, 262, 110, 8);
    var shelfCols = ['#5c2e2e', '#31435c', '#2e4a2e', '#8a6b3a', '#6d452c'];
    for (var sb = 0; sb < 5; sb++) {
      c.fillStyle = shelfCols[sb];
      c.fillRect(256 + sb * 20, 240 - (sb === 4 ? 6 : 0), 16, 22 + (sb === 4 ? 6 : 0));
    }
    // Hanging rolled charts, jars on the shelf, coiled rope by the door.
    c.fillStyle = '#e8dcc0';
    c.fillRect(160, 100, 16, 70); c.fillRect(196, 108, 16, 62);
    c.fillStyle = '#8a6b3a'; c.fillRect(160, 100, 16, 6); c.fillRect(196, 108, 16, 6);
    c.fillStyle = '#c33'; c.fillRect(160, 164, 16, 4); c.fillRect(196, 164, 16, 4);
    c.fillStyle = '#7a8a5a'; c.fillRect(840, 250, 12, 18);
    c.fillStyle = '#8a5a3a'; c.fillRect(868, 250, 12, 18);
    c.strokeStyle = '#a08a5a'; c.lineWidth = 3;
    c.beginPath(); c.arc(150, 468, 20, 0, 7); c.stroke();
    c.beginPath(); c.arc(150, 468, 14, 0, 7); c.stroke();
    c.beginPath(); c.arc(150, 468, 8, 0, 7); c.stroke();
    // Ink shelf.
    c.fillStyle = '#4a2c18';
    c.fillRect(820, 120, 120, 150);
    for (var i = 0; i < 3; i++) {
      c.fillStyle = '#6d452c'; c.fillRect(828, 140 + i * 48, 104, 8);
      // Round ink jars, not boxes.
      c.fillStyle = ['#31435c', '#5c2e2e', '#2e4a2e'][i];
      c.beginPath(); c.arc(844 + i * 30, 130 + i * 48, 10, 0, 7); c.fill();
      c.fillRect(841 + i * 30, 116 + i * 48, 6, 6);
      c.fillStyle = 'rgba(255,240,210,0.35)'; // glass highlight
      c.beginPath(); c.arc(841 + i * 30, 127 + i * 48, 3, 0, 7); c.fill();
    }
    // Books leaning on the middle shelf + one more jar on the bottom row.
    var bookCols = ['#5c2e2e', '#2e4a2e', '#31435c', '#8a6b3a'];
    for (var b = 0; b < 4; b++) {
      c.fillStyle = bookCols[b];
      c.fillRect(892 + b * 9, 162 + (b === 3 ? 4 : 0), 8, 26 - (b === 3 ? 4 : 0));
    }
    c.fillStyle = '#5c2e2e';
    c.beginPath(); c.arc(922, 226, 8, 0, 7); c.fill();
    c.fillRect(919, 214, 6, 5);
    c.fillStyle = 'rgba(255,240,210,0.35)';
    c.beginPath(); c.arc(919, 223, 2, 0, 7); c.fill();
    // Lantern hook.
    c.strokeStyle = '#2c1e12'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(150, 180); c.lineTo(150, 200); c.stroke();
    if (!S.hasItem(s, 'lantern')) {
      c.fillStyle = '#2c2a26'; rr(c, 136, 200, 28, 40, 6); c.fill();
      c.fillStyle = '#f7c948'; c.beginPath(); c.arc(150, 220, 7, 0, 7); c.fill();
    }
    // Warm lamp glow around the hook.
    glow(c, 150, 220, 120, 'rgba(255,200,90,0.30)', 'rgba(255,180,60,0)');
    // Second hanging lantern fills the gap between wall chart and shelf.
    c.strokeStyle = '#2c1e12'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(780, 44); c.lineTo(780, 112); c.stroke();
    c.fillStyle = '#2c2a26'; rr(c, 768, 112, 24, 34, 5); c.fill();
    c.fillStyle = '#f7c948'; c.beginPath(); c.arc(780, 128, 6, 0, 7); c.fill();
    glow(c, 780, 128, 90, 'rgba(255,200,90,0.22)', 'rgba(255,180,60,0)');
    // Floor.
    washV(c, 0, 440, W, 108, [[0, '#a87a48'], [1, '#7a5228']]);
    // Broken colour on the floor: warm ochre patch left, soft warm shadow right.
    glow(c, 200, 500, 220, 'rgba(220,160,80,0.20)', 'rgba(220,160,80,0)');
    glow(c, 850, 500, 240, 'rgba(60,32,24,0.08)', 'rgba(60,32,24,0)');
    c.fillStyle = '#6a4526';
    for (var f = 0; f < 8; f++) c.fillRect(0, 452 + f * 12, W, 2);
    // Rug under the chart table, papers on the floor, a stool by the wall.
    c.fillStyle = '#7a3a2a'; c.fillRect(348, 434, 344, 106);
    c.strokeStyle = '#a86a4a'; c.lineWidth = 3; c.strokeRect(356, 442, 328, 90);
    c.strokeStyle = 'rgba(232,220,200,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(520, 452); c.lineTo(540, 487); c.lineTo(520, 522); c.lineTo(500, 487); c.closePath(); c.stroke();
    c.fillStyle = '#e8dcc0';
    c.save(); c.translate(366, 506); c.rotate(0.15); c.fillRect(-14, -9, 28, 18); c.restore();
    c.save(); c.translate(662, 518); c.rotate(-0.2); c.fillRect(-14, -9, 28, 18); c.restore();
    c.save(); c.translate(706, 496); c.rotate(0.4); c.fillRect(-12, -8, 24, 16); c.restore();
    c.save(); c.translate(146, 522); c.rotate(-0.1); c.fillRect(-12, -8, 24, 16); c.restore();
    // Stool: round seat + legs, left of the table.
    c.fillStyle = '#4a2c18';
    c.fillRect(232, 470, 6, 34); c.fillRect(258, 470, 6, 34); c.fillRect(244, 470, 6, 34);
    c.fillStyle = '#6d452c';
    c.beginPath(); c.ellipse(248, 468, 22, 7, 0, 0, 7); c.fill();
    // Warm light shaft from the Harbour Window, slanting down across the
    // floor — the room's second light source. Drawn before the table so
    // the table occludes its middle, like real light.
    var shaft = c.createLinearGradient(0, 220, 0, 548);
    shaft.addColorStop(0, 'rgba(255,205,120,0.16)');
    shaft.addColorStop(1, 'rgba(255,205,120,0.03)');
    c.fillStyle = shaft;
    c.beginPath();
    c.moveTo(448, 220); c.lineTo(600, 220);
    c.lineTo(664, 548); c.lineTo(392, 548);
    c.closePath(); c.fill();
    // Chart table: the focal point. A hanging lamp throws the warmest
    // light in the room onto it, so the eye lands here first.
    c.strokeStyle = '#2c1e12'; c.lineWidth = 3; // lamp cord
    c.beginPath(); c.moveTo(512, 44); c.lineTo(512, 138); c.stroke();
    c.fillStyle = '#3d2f1e'; // lamp shade
    c.beginPath(); c.moveTo(492, 138); c.lineTo(532, 138); c.lineTo(542, 162); c.lineTo(482, 162); c.closePath(); c.fill();
    c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(512, 166, 7, 0, 7); c.fill();
    glow(c, 512, 360, 280, 'rgba(255,205,110,0.34)', 'rgba(255,190,90,0)');
    glow(c, 512, 380, 350, 'rgba(255,195,100,0.12)', 'rgba(255,195,100,0)');
    c.fillStyle = '#3a2415'; c.fillRect(392, 420, 240, 16); // table top edge
    c.fillStyle = '#8a5a30'; c.fillRect(380, 300, 264, 120);
    c.fillStyle = '#a06a38'; c.fillRect(380, 300, 264, 10);
    c.fillStyle = '#e8dcc0'; // chart paper
    c.fillRect(410, 318, 150, 84);
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(425, 330); c.bezierCurveTo(470, 360, 500, 340, 545, 385); c.stroke();
    c.beginPath(); c.moveTo(425, 385); c.bezierCurveTo(470, 350, 510, 380, 545, 340); c.stroke();
    c.fillStyle = '#c33'; c.beginPath(); c.arc(540, 330, 5, 0, 7); c.fill();
    // Compass rose, bottom-left of the chart.
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 1;
    c.beginPath(); c.arc(432, 382, 9, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(432, 370); c.lineTo(432, 394); c.moveTo(420, 382); c.lineTo(444, 382); c.stroke();
    c.beginPath(); c.moveTo(432, 373); c.lineTo(435, 382); c.lineTo(432, 391); c.lineTo(429, 382); c.closePath(); c.fill();
    // Tide marks along the chart's bottom edge.
    c.strokeStyle = '#7a5a3a'; c.lineWidth = 1;
    for (var tm = 0; tm < 3; tm++) {
      c.beginPath(); c.moveTo(470 + tm * 24, 394);
      c.quadraticCurveTo(476 + tm * 24, 390, 482 + tm * 24, 394);
      c.quadraticCurveTo(488 + tm * 24, 398, 494 + tm * 24, 394); c.stroke();
    }
    // Two tiny annotation ticks near the red mark.
    c.beginPath(); c.moveTo(520, 322); c.lineTo(528, 322); c.moveTo(524, 318); c.lineTo(524, 326); c.stroke();
    if (!S.hasItem(s, 'fragment')) {
      c.fillStyle = '#f2e8d0'; c.save(); c.translate(470, 396); c.rotate(-0.2);
      c.fillRect(-14, -8, 28, 16); c.restore();
    }
    c.fillStyle = '#31435c'; c.fillRect(580, 330, 34, 10); // brass ruler
    // Table legs down to the floor.
    c.fillStyle = '#3a2415';
    c.fillRect(392, 420, 14, 20);
    c.fillRect(630, 420, 14, 20);
    // Door + stairs.
    c.fillStyle = '#4a2c18'; c.fillRect(30, 300, 90, 180);
    c.fillStyle = '#2c1e12'; c.beginPath(); c.arc(108, 390, 5, 0, 7); c.fill();
    c.fillStyle = '#4a2c18'; c.fillRect(900, 330, 90, 150);
    for (var st = 0; st < 5; st++) { c.fillStyle = '#6d452c'; c.fillRect(906 + st * 4, 460 - st * 22, 80 - st * 4, 8); }
    // Bram, standing by the table.
    drawBram(c, 745, 440, ui.t);
  }

  // ---- Scene: the old jetty. Focal point: tide-pools under a low sun.
  function drawJetty(c, s, ui) {
    sky(c, [[0, '#4a3a5c'], [0.5, '#b06a4a'], [1, '#e8a868']]);
    sun(c, 800, 150, 60, '#ffb84d');
    // Dusk glow hanging over the low sun.
    glow(c, 800, 150, 220, 'rgba(255,170,80,0.22)', 'rgba(255,150,60,0)');
    // Sea with moving waves.
    washV(c, 0, 220, W, 120, [[0, '#3d6a72'], [0.6, '#33565e'], [1, '#24444c']]);
    c.strokeStyle = 'rgba(240,220,180,0.5)'; c.lineWidth = 2;
    for (var r = 0; r < 4; r++) {
      c.beginPath();
      for (var x = 0; x <= W; x += 16) {
        var y = 240 + r * 24 + Math.sin(x * 0.02 + ui.t * 1.2 + r) * 4;
        if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
    // Distant cliffs + the ferry at anchor.
    c.fillStyle = '#3a2c4a';
    c.beginPath(); c.moveTo(0, 220); c.lineTo(120, 130); c.lineTo(260, 220); c.closePath(); c.fill();
    c.fillStyle = '#2c2a26';
    c.fillRect(880, 208, 70, 14);
    c.fillStyle = '#f2e6cf'; c.fillRect(905, 192, 14, 14);
    // Tide-cave (dark arch) and beached rowboat.
    c.fillStyle = '#241a20';
    c.beginPath(); c.moveTo(80, 380); c.lineTo(80, 260); c.quadraticCurveTo(150, 180, 220, 260); c.lineTo(220, 380); c.closePath(); c.fill();
    c.fillStyle = '#5a3a22';
    c.beginPath(); c.moveTo(720, 440); c.lineTo(920, 440); c.lineTo(890, 470); c.lineTo(750, 470); c.closePath(); c.fill();
    c.fillStyle = '#7a5230'; c.fillRect(740, 420, 160, 12);
    // Jetty planks.
    washV(c, 0, 380, W, 168, [[0, '#7a5233'], [1, '#4a2c18']]);
    c.fillStyle = '#5a3a22';
    for (var p = 0; p < 12; p++) c.fillRect(p * 88, 380, 3, 168);
    c.fillStyle = '#4a2c18'; c.fillRect(0, 380, W, 10);
    // Crates stacked by the cave, gulls overhead, rope coil on the planks.
    c.fillStyle = '#6d452c'; c.fillRect(250, 420, 44, 40); c.fillRect(262, 380, 40, 40);
    c.strokeStyle = '#4a2c18'; c.lineWidth = 2;
    c.strokeRect(250, 420, 44, 40); c.strokeRect(262, 380, 40, 40);
    c.strokeStyle = 'rgba(240,230,210,0.85)';
    for (var g = 0; g < 3; g++) {
      var gx = 320 + g * 90, gy = 96 + g * 22;
      c.beginPath(); c.moveTo(gx - 10, gy); c.quadraticCurveTo(gx - 4, gy - 7, gx, gy); c.quadraticCurveTo(gx + 4, gy - 7, gx + 10, gy); c.stroke();
    }
    c.strokeStyle = '#a08a5a'; c.lineWidth = 3;
    c.beginPath(); c.arc(690, 490, 13, 0, 7); c.stroke();
    c.beginPath(); c.arc(690, 490, 7, 0, 7); c.stroke();
    // Tide-pools: dark ellipses, one glinting.
    c.fillStyle = '#1e3a42';
    c.beginPath(); c.ellipse(480, 430, 90, 26, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(600, 450, 60, 18, 0, 0, 7); c.fill();
    if (!s.flags.lensFound) {
      var gl = 0.5 + 0.5 * Math.sin(ui.t * 2.5);
      c.fillStyle = 'rgba(255,230,150,' + (0.5 + gl * 0.5) + ')';
      c.beginPath(); c.arc(520, 424, 5, 0, 7); c.fill();
    }
    // Door back to the shop.
    c.fillStyle = '#4a2c18'; c.fillRect(30, 300, 90, 180);
    c.fillStyle = '#2c1e12'; c.beginPath(); c.arc(108, 390, 5, 0, 7); c.fill();
  }

  // ---- Scene: the kite-loft roof. Focal point: the brass signal frame.
  function drawRoof(c, s, ui) {
    sky(c, [[0, '#141a30'], [0.55, '#3a2c50'], [1, '#8a4a4a']]);
    stars(c, ui.t);
    sun(c, 180, 420, 46, '#ff9a5c'); // low moon over the rooftops
    // Cool moon glow.
    glow(c, 180, 420, 150, 'rgba(190,205,255,0.20)', 'rgba(160,180,255,0)');
    // Distant rooftops in haze, behind the near ones.
    c.fillStyle = 'rgba(90,70,110,0.55)';
    c.beginPath(); c.moveTo(0, 548); c.lineTo(0, 470); c.lineTo(120, 470); c.lineTo(120, 445); c.lineTo(300, 445); c.lineTo(300, 480); c.lineTo(520, 480); c.lineTo(520, 450); c.lineTo(760, 450); c.lineTo(760, 475); c.lineTo(W, 475); c.lineTo(W, 548); c.closePath(); c.fill();
    // Rooftops below.
    var rg = c.createLinearGradient(0, 400, 0, 548);
    rg.addColorStop(0, '#2e2233'); rg.addColorStop(1, '#1a121c');
    c.fillStyle = rg;
    c.beginPath(); c.moveTo(0, 548); c.lineTo(0, 430); c.lineTo(180, 430); c.lineTo(180, 400); c.lineTo(360, 400); c.lineTo(360, 460); c.lineTo(640, 460); c.lineTo(640, 420); c.lineTo(860, 420); c.lineTo(860, 470); c.lineTo(W, 470); c.lineTo(W, 548); c.closePath(); c.fill();
    c.fillStyle = '#e8a868';
    for (var w = 0; w < 10; w++) {
      var wx = 40 + w * 100, wy = 440 + (w % 3) * 12;
      if (wx < 340 || wx > 660) { c.fillRect(wx, wy, 14, 18); }
    }
    // Chimney pots on the near rooftops + a laundry line.
    c.fillStyle = '#3a2620';
    c.fillRect(60, 396, 18, 34); c.fillRect(84, 402, 14, 28);
    c.fillRect(700, 392, 18, 28); c.fillRect(724, 398, 14, 22);
    c.strokeStyle = 'rgba(232,220,200,0.75)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(640, 430); c.lineTo(860, 420); c.stroke();
    c.fillStyle = '#c33'; c.beginPath(); c.moveTo(690, 428); c.lineTo(706, 427); c.lineTo(698, 448); c.closePath(); c.fill();
    c.fillStyle = '#e8dcc0'; c.beginPath(); c.moveTo(740, 426); c.lineTo(756, 425); c.lineTo(748, 446); c.closePath(); c.fill();
    c.fillStyle = '#4a7a8a'; c.beginPath(); c.moveTo(790, 424); c.lineTo(806, 423); c.lineTo(798, 444); c.closePath(); c.fill();
    // Roof floor.
    washV(c, 0, 470, W, 78, [[0, '#5a4030'], [1, '#33241a']]);
    c.fillStyle = '#3a2818';
    for (var t = 0; t < 10; t++) c.fillRect(0, 478 + t * 7, W, 2);
    // Kite rack.
    c.strokeStyle = '#2c1e12'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(120, 280); c.lineTo(260, 280); c.stroke();
    var kiteCols = ['#c33', '#e8a868', '#4a7a8a'];
    for (var k = 0; k < 3; k++) {
      c.fillStyle = kiteCols[k];
      c.beginPath(); c.moveTo(140 + k * 40, 280); c.lineTo(160 + k * 40, 320); c.lineTo(140 + k * 40, 360); c.lineTo(120 + k * 40, 320); c.closePath(); c.fill();
    }
    // Signal frame: brass posts + crossbar.
    c.strokeStyle = '#8a6b3a'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(440, 400); c.lineTo(440, 190); c.moveTo(600, 400); c.lineTo(600, 190); c.moveTo(430, 200); c.lineTo(610, 200); c.stroke();
    c.strokeStyle = '#6d5230'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(440, 400); c.lineTo(600, 400); c.stroke();
    if (s.flags.chartRestored) {
      c.fillStyle = '#e8dcc0'; c.fillRect(462, 216, 116, 78);
      c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(472, 232); c.bezierCurveTo(510, 260, 530, 240, 566, 276); c.stroke();
      c.fillStyle = '#c33'; c.beginPath(); c.arc(560, 228, 4, 0, 7); c.fill();
    }
    if (s.flags.lensFound && !s.flags.chartRestored) {
      c.fillStyle = 'rgba(200,230,255,0.8)';
      c.beginPath(); c.arc(520, 255, 14, 0, 7); c.fill();
    }
    // Lantern on the frame / lit signal.
    if (s.flags.lanternLit) {
      var fl = 0.7 + 0.3 * Math.sin(ui.t * 6);
      var g = c.createRadialGradient(520, 170, 4, 520, 170, 90);
      g.addColorStop(0, 'rgba(255,200,80,' + fl + ')');
      g.addColorStop(1, 'rgba(255,180,60,0)');
      c.fillStyle = g; c.beginPath(); c.arc(520, 170, 90, 0, 7); c.fill();
      c.fillStyle = '#ffd76a'; c.beginPath(); c.arc(520, 170, 16, 0, 7); c.fill();
      c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(520, 170, 8, 0, 7); c.fill();
    } else if (s.flags.chartRestored) {
      c.fillStyle = '#2c2a26'; rr(c, 506, 152, 28, 36, 6); c.fill();
    }
    // Stairs down.
    c.fillStyle = '#4a2c18'; c.fillRect(880, 360, 100, 140);
    for (var st2 = 0; st2 < 4; st2++) { c.fillStyle = '#6d452c'; c.fillRect(886 + st2 * 4, 480 - st2 * 22, 88 - st2 * 4, 8); }
  }

  // ---- Item icons (48px box, drawn, never images).
  function drawItemIcon(c, id, x, y) {
    c.save();
    c.translate(x, y);
    if (id === 'compass') {
      c.fillStyle = '#d9b48a'; c.beginPath(); c.arc(24, 24, 17, 0, 7); c.fill();
      c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#c33'; c.beginPath(); c.moveTo(24, 12); c.lineTo(28, 26); c.lineTo(24, 24); c.lineTo(20, 26); c.closePath(); c.fill();
      c.fillStyle = '#2b3242'; c.beginPath(); c.moveTo(24, 36); c.lineTo(28, 22); c.lineTo(24, 24); c.lineTo(20, 22); c.closePath(); c.fill();
    } else if (id === 'notebook') {
      c.fillStyle = '#e8dcc0'; rr(c, 10, 8, 28, 32, 3); c.fill();
      c.strokeStyle = '#7a5a3a'; c.lineWidth = 1.5;
      for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(15, 16 + i * 7); c.lineTo(33, 16 + i * 7); c.stroke(); }
      c.fillStyle = '#c33'; c.fillRect(10, 8, 6, 32);
    } else if (id === 'fragment') {
      c.fillStyle = '#f2e8d0'; c.beginPath(); c.moveTo(10, 10); c.lineTo(38, 12); c.lineTo(34, 38); c.lineTo(12, 36); c.closePath(); c.fill();
      c.strokeStyle = '#7a5a3a'; c.beginPath(); c.moveTo(16, 18); c.bezierCurveTo(24, 26, 28, 22, 32, 30); c.stroke();
      c.fillStyle = '#c33'; c.beginPath(); c.arc(30, 16, 3, 0, 7); c.fill();
    } else if (id === 'lens') {
      c.fillStyle = 'rgba(200,230,255,0.85)'; c.beginPath(); c.arc(24, 24, 15, 0, 7); c.fill();
      c.strokeStyle = '#8a6b3a'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(19, 18, 4, 0, 7); c.fill();
    } else if (id === 'lantern') {
      c.fillStyle = '#2c2a26'; rr(c, 14, 12, 20, 26, 4); c.fill();
      c.fillStyle = '#f7c948'; c.beginPath(); c.arc(24, 25, 6, 0, 7); c.fill();
      c.strokeStyle = '#8a6b3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 12); c.lineTo(24, 6); c.stroke();
    }
    c.restore();
  }

  // Top-bar buttons; geometry shared with input.js via S.BUTTONS.
  S.BUTTONS = [
    { id: 'journal', label: 'Journal', hint: 'J' },
    { id: 'hotspots', label: 'Hotspots', hint: 'Tab' },
    { id: 'sound', label: 'Sound', hint: '' },
    { id: 'reset', label: 'Reset', hint: '' },
  ];
  function topBar(c, s, ui) {
    c.fillStyle = '#14100c';
    c.fillRect(0, 0, W, 44);
    c.fillStyle = '#2c2118';
    c.fillRect(0, 43, W, 1);
    var scene = S.SCENES[s.scene];
    label(c, 16, 20, scene.name.toUpperCase(), 15, '#ffe9c4');
    c.font = '600 11px system-ui, sans-serif';
    c.fillStyle = '#c9a86a';
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillText(scene.sub, 16, 36);
    var x = W - 16;
    for (var i = S.BUTTONS.length - 1; i >= 0; i--) {
      var b = S.BUTTONS[i];
      var txt = b.label + (b.hint ? ' (' + b.hint + ')' : '');
      c.font = '600 12px system-ui, sans-serif';
      var w = c.measureText(txt).width + 18;
      x -= w;
      b.rect = { x: x, y: 8, w: w, h: 28 };
      rr(c, x, 8, w, 28, 6);
      c.fillStyle = (b.id === 'sound' && !ui.soundOn) ? '#3a2a1a' : '#2c2118';
      c.fill();
      c.strokeStyle = 'rgba(255,220,160,0.4)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = '#ffe9c4'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(txt, x + w / 2, 23);
      x -= 8;
    }
  }

  // The live pairing under the cursor ("Show Torn Fragment · Old Ferryman
  // Bram"), shared by the bottom verb bar and the in-scene verb pill.
  // Null when nothing is hovered.
  function verbText(s, ui) {
    if (!ui.hover) return null;
    var h = S.hotspot(s.scene, ui.hover);
    if (!h) return null;
    var short = (S.ITEMS[s.selected] || {}).short || '';
    if (h.kind === 'exit') return 'Go to ' + h.label;
    if (h.kind === 'talk') return (s.selected === 'fragment' ? 'Show Torn Fragment · ' : 'Talk to ') + h.label;
    if (h.kind === 'take') return 'Take the ' + h.label;
    if (h.kind === 'look') return 'Examine ' + h.label;
    return 'Use ' + short + ' · ' + h.label;
  }

  // Context verb bar: names the exact action-object pairing under the
  // cursor, top-entry style ("Use Compass · Tide-Pools"). When no pairing
  // is active it falls back to the generic controls hint.
  function verbBar(c, s, ui) {
    var text = verbText(s, ui) || 'Walk / Act — Click to stride · Right-Click: Examine · Keys [1-6]: Select item';
    c.font = '600 13px system-ui, sans-serif';
    var w = c.measureText(text).width + 24;
    rr(c, (W - w) / 2, 508, w, 28, 8);
    c.fillStyle = 'rgba(12,10,8,0.85)'; c.fill();
    c.strokeStyle = 'rgba(255,220,160,0.4)'; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#ffe9c4'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, W / 2, 523);
  }

  function inventoryStrip(c, s, ui) {
    c.fillStyle = '#14100c';
    c.fillRect(0, 548, W, 92);
    c.fillStyle = '#2c2118';
    c.fillRect(0, 548, W, 1);
    label(c, 16, 572, "MIRA'S SATCHEL", 13, '#ffe9c4');
    c.font = '11px system-ui, sans-serif';
    c.fillStyle = '#c9a86a';
    c.textAlign = 'left';
    c.fillText('Walk / Act — Click to stride', 16, 590);
    c.fillText('Right-Click: Examine', 16, 606);
    c.fillText('Keys [1-6]: Select item', 16, 622);
    // Six slots.
    for (var i = 0; i < 6; i++) {
      var x = 300 + i * 76, y = 560;
      var id = s.inventory[i];
      rr(c, x, y, 64, 64, 8);
      c.fillStyle = (id && s.selected === id) ? '#4a3423' : '#241a12';
      c.fill();
      c.strokeStyle = (id && s.selected === id) ? '#e8a868' : 'rgba(255,220,160,0.3)';
      c.lineWidth = (id && s.selected === id) ? 2 : 1;
      c.stroke();
      c.fillStyle = '#c9a86a'; c.font = '600 10px system-ui, sans-serif';
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.fillText(String(i + 1), x + 5, y + 12);
      if (id) {
        drawItemIcon(c, id, x + 8, y + 8);
        c.fillStyle = '#ffe9c4'; c.font = '600 10px system-ui, sans-serif';
        c.textAlign = 'center';
        c.fillText((S.ITEMS[id] || {}).short || S.itemName(s, id), x + 32, y + 60);
      }
    }
    // Checklist, right side.
    var ox = 790;
    label(c, ox, 572, 'TIDE CHECKLIST', 13, '#ffe9c4');
    var obs = S.objectives(s);
    for (var j = 0; j < obs.length; j++) {
      c.font = '12px system-ui, sans-serif';
      c.fillStyle = obs[j].done ? '#8ac98a' : '#c9a86a';
      c.textAlign = 'left';
      c.fillText((obs[j].done ? '● ' : '○ ') + obs[j].label, ox, 592 + j * 16);
    }
  }

  function dialoguePanel(c, s, ui) {
    var d = s.dialogue;
    if (!d) return;
    var x = 180, y = 56, w = 664, h = 96;
    rr(c, x, y, w, h, 10);
    c.fillStyle = 'rgba(16,12,8,0.94)'; c.fill();
    c.strokeStyle = '#8a6b3a'; c.lineWidth = 2; c.stroke();
    // Portrait.
    c.save();
    rr(c, x + 12, y + 12, 72, 72, 6);
    c.clip();
    if (d.speaker === 'Bram') {
      c.fillStyle = '#4a4238'; c.fillRect(x + 12, y + 12, 72, 72);
      c.fillStyle = '#d9b48a'; c.beginPath(); c.arc(x + 48, y + 42, 14, 0, 7); c.fill();
      c.fillStyle = '#e8e2d2'; c.beginPath(); c.moveTo(x + 36, y + 52); c.lineTo(x + 60, y + 52); c.lineTo(x + 48, y + 74); c.closePath(); c.fill();
      c.fillStyle = '#3d2f1e'; c.beginPath(); c.ellipse(x + 48, y + 30, 22, 6, 0, 0, 7); c.fill();
      c.fillRect(x + 38, y + 16, 20, 14);
    } else {
      c.fillStyle = '#2b3242'; c.fillRect(x + 12, y + 12, 72, 72);
      c.fillStyle = '#e8c39a'; c.beginPath(); c.arc(x + 48, y + 42, 14, 0, 7); c.fill();
      c.fillStyle = '#c33'; c.fillRect(x + 28, y + 56, 40, 8);
      c.fillStyle = '#3a2a1a'; c.beginPath(); c.arc(x + 48, y + 38, 14, Math.PI, 0); c.fill();
    }
    c.restore();
    // Name + memory tag.
    label(c, x + 96, y + 28, d.name, 14, '#ffe9c4');
    if (d.memory) {
      c.font = '600 11px system-ui, sans-serif';
      var mw = c.measureText(d.memory).width + 16;
      rr(c, x + w - mw - 12, y + 12, mw, 20, 10);
      c.fillStyle = '#2e4a2e'; c.fill();
      c.fillStyle = '#a8d8a8'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(d.memory, x + w - mw / 2 - 12, y + 23);
    }
    // Wrapped text.
    c.font = '14px system-ui, sans-serif';
    c.fillStyle = '#f2e6cf'; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    var words = d.text.split(' '), line = '', ly = y + 52;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (c.measureText(test).width > w - 116 && line) { c.fillText(line, x + 96, ly); line = words[i]; ly += 18; }
      else line = test;
    }
    c.fillText(line, x + 96, ly);
    c.font = 'italic 11px system-ui, sans-serif';
    c.fillStyle = '#c9a86a'; c.textAlign = 'right';
    c.fillText('Click or press Space to continue ›', x + w - 12, y + h - 10);
  }

  function journalOverlay(c, s, ui) {
    if (!ui.journalOpen) return;
    c.fillStyle = 'rgba(8,6,4,0.82)';
    c.fillRect(0, 44, W, 504);
    rr(c, 262, 90, 500, 360, 12);
    c.fillStyle = '#1c140d'; c.fill();
    c.strokeStyle = '#8a6b3a'; c.lineWidth = 2; c.stroke();
    label(c, 292, 126, 'MIRA’S JOURNAL', 16, '#ffe9c4');
    c.font = '13px system-ui, sans-serif';
    c.fillStyle = '#f2e6cf'; c.textAlign = 'left';
    var y = 158;
    if (!s.journal.length) c.fillText('Nothing yet. The chart is out there somewhere.', 292, y);
    for (var i = 0; i < s.journal.length; i++) {
      c.fillText('• ' + s.journal[i], 292, y);
      y += 22;
    }
    c.font = 'italic 12px system-ui, sans-serif';
    c.fillStyle = '#c9a86a';
    c.fillText('Press J to close.', 292, 420);
  }

  function endingCard(c, s, ui) {
    if (!s.flags.ended) return;
    var w = 520, x = (W - w) / 2, y = 200;
    rr(c, x, y, w, 110, 12);
    c.fillStyle = 'rgba(16,12,8,0.95)'; c.fill();
    c.strokeStyle = '#e8a868'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#ffd76a'; c.font = '600 22px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillText('THE FERRY ANSWERS', W / 2, y + 38);
    c.fillStyle = '#f2e6cf'; c.font = '14px system-ui, sans-serif';
    c.fillText('The chart is home. Saltwind sails again.', W / 2, y + 66);
    c.fillStyle = '#c9a86a'; c.font = 'italic 12px system-ui, sans-serif';
    c.fillText('Press R to play again.', W / 2, y + 92);
  }

  function walkPath(c, s) {
    if (!s.walk) return;
    c.strokeStyle = 'rgba(255,233,196,0.8)';
    c.lineWidth = 2;
    c.setLineDash([2, 8]);
    c.beginPath();
    c.moveTo(s.mira.x, s.mira.y);
    c.lineTo(s.walk.x, s.walk.y);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#ffe9c4';
    c.beginPath(); c.arc(s.walk.x, s.walk.y, 4, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,233,196,0.8)';
    c.beginPath(); c.arc(s.walk.x, s.walk.y, 8, 0, 7); c.stroke();
  }

  function hotspotLabels(c, s, ui) {
    var list = S.SCENES[s.scene].hotspots;
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      if (ui.showAll || ui.hover === h.id) {
        var ly = h.y - 14;
        if (s.dialogue) {
          // A pill the open dialogue panel (x 180-844, y 56-152) would cover
          // flips below its hotspot instead of hiding behind the panel.
          c.font = '600 13px system-ui, sans-serif';
          var pw = c.measureText(h.label).width + 20;
          var px = h.x + h.w / 2;
          if (px - pw / 2 < 844 && px + pw / 2 > 180 && ly < 152 && ly + 24 > 56) ly = h.y + h.h + 10;
        }
        pill(c, h.x + h.w / 2, ly, h.label);
        if (ui.hover === h.id) {
          // Live verb line IN the scene, attached just above the label
          // pill — the pairing reads where the action is, not detached
          // at the bottom. Gold on dark so it reads as the cursor line.
          var vt = verbText(s, ui);
          if (vt) pill(c, h.x + h.w / 2, ly - 30, vt, '#1a1208', '#f2c96a');
        }
      } else if (h.kind === 'talk' || h.kind === 'exit') {
        // Small diamond marker so usable things read as usable.
        c.fillStyle = 'rgba(255,233,196,0.9)';
        c.save();
        c.translate(h.x + h.w / 2, h.y - 8);
        c.rotate(Math.PI / 4);
        c.fillRect(-4, -4, 8, 8);
        c.restore();
      }
    }
  }

  S.render = function (c, s, ui) {
    c.clearRect(0, 0, W, H);
    if (s.scene === 'shop') drawShop(c, s, ui);
    else if (s.scene === 'jetty') drawJetty(c, s, ui);
    else drawRoof(c, s, ui);
    grain(c);
    vignette(c);
    walkPath(c, s);
    drawMira(c, s.mira.x, s.mira.y, ui.t, !!s.walk);
    hotspotLabels(c, s, ui);
    verbBar(c, s, ui);
    topBar(c, s, ui);
    inventoryStrip(c, s, ui);
    dialoguePanel(c, s, ui);
    journalOverlay(c, s, ui);
    endingCard(c, s, ui);
  };

  S._draw = { rr: rr, pill: pill, label: label, sky: sky, sun: sun, stars: stars, drawMira: drawMira, drawBram: drawBram, drawShop: drawShop, drawJetty: drawJetty, drawRoof: drawRoof, drawItemIcon: drawItemIcon };
})();
