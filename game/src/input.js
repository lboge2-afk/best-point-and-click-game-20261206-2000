// Input: mouse + keyboard. One code path for real and scripted input:
// S.handleClick(x, y, button) and S.handleKey(key) drive the game;
// DOM listeners only translate events into canvas coordinates.
(function () {
  var S = globalThis.Saltwind;
  var canvas = null;

  function scalePos(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (S.W / r.width),
      y: (ev.clientY - r.top) * (S.H / r.height),
    };
  }
  function hitHotspot(s, x, y) {
    var list = S.SCENES[s.scene].hotspots;
    for (var i = list.length - 1; i >= 0; i--) {
      var h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }
  function hitButton(x, y) {
    for (var i = 0; i < S.BUTTONS.length; i++) {
      var b = S.BUTTONS[i], r = b.rect;
      if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return b.id;
    }
    return null;
  }
  function hitSlot(x, y) {
    if (y < 560 || y > 624) return -1;
    var i = Math.floor((x - 300) / 76);
    return (i >= 0 && i < 6 && x >= 300 + i * 76 && x <= 300 + i * 76 + 64) ? i : -1;
  }

  function resetGame(s) {
    var fresh = S.createState();
    for (var k in fresh) s[k] = fresh[k];
  }

  function showResult(s, r) {
    if (!r) return;
    if (r.dialogue) { s.dialogue = r.dialogue; S.sfx('talk'); return; }
    if (r.line) { s.dialogue = { speaker: 'Mira', name: 'Mira', text: r.line, memory: null }; S.sfx('talk'); }
    if (r.moved) S.sfx('click');
  }

  // The one click entry point. x, y are canvas coordinates (1024x640 space).
  S.handleClick = function (x, y, button) {
    var s = S.state, ui = S.ui;
    if (!s) return;
    if (ui.journalOpen) { ui.journalOpen = false; return; }
    if (button === 'right') {
      var hh = hitHotspot(s, x, y);
      if (hh && y > 44 && y < 548) {
        s.dialogue = { speaker: 'Mira', name: 'Mira', text: S.examine(s, hh.id), memory: null };
        S.sfx('click');
      }
      return;
    }
    // Bram's dialogue needs a beat (click to dismiss); Mira's own thought
    // lines never block the next action — the click acts and replaces them.
    if (s.dialogue && s.dialogue.speaker === 'Bram') { s.dialogue = null; return; }
    if (s.dialogue) s.dialogue = null;
    var b = hitButton(x, y);
    if (b) {
      if (b === 'journal') ui.journalOpen = !ui.journalOpen;
      else if (b === 'hotspots') ui.showAll = !ui.showAll;
      else if (b === 'sound') { ui.soundOn = !ui.soundOn; if (ui.soundOn) S.sfx('click'); }
      else if (b === 'reset') { resetGame(s); S.sfx('click'); }
      return;
    }
    var slot = hitSlot(x, y);
    if (slot >= 0) {
      var id = s.inventory[slot];
      if (id) { S.selectItem(s, id); S.sfx('click'); }
      return;
    }
    if (y < 44 || y > 548) return;
    var h = hitHotspot(s, x, y);
    if (h) {
      // Walk toward it for flavour; the action answers at once.
      s.walk = { x: Math.min(Math.max(h.x + h.w / 2, 60), 964), y: Math.min(h.y + h.h, 520) };
      var before = s.inventory.length;
      if (h.kind === 'use' || h.kind === 'talk') {
        showResult(s, S.act(s, { type: 'use', item: s.selected, hotspot: h.id }));
      } else {
        showResult(s, S.act(s, { type: 'click', hotspot: h.id }));
      }
      if (s.inventory.length > before) S.sfx('pickup');
      else if (s.flags.ended) S.sfx('fanfare');
      else if (s.flags.lensFound || s.flags.chartRestored) S.sfx('chime');
      return;
    }
    // Empty floor: just walk there, dotted path.
    s.walk = { x: Math.min(Math.max(x, 40), 984), y: Math.min(Math.max(y, 300), 520) };
    S.sfx('step');
  };

  S.handleKey = function (key) {
    var s = S.state, ui = S.ui;
    if (!s) return;
    if (key === 'Tab') { ui.showAll = true; return; }
    if (key >= '1' && key <= '6') { S.selectSlot(s, parseInt(key, 10)); S.sfx('click'); return; }
    if (key === 'j' || key === 'J') { ui.journalOpen = !ui.journalOpen; return; }
    if (key === ' ' || key === 'Enter') { s.dialogue = null; return; }
    if (key === 'Escape') { s.dialogue = null; ui.journalOpen = false; return; }
    if (key === 'r' || key === 'R') { resetGame(s); S.sfx('click'); return; }
  };
  S.handleKeyUp = function (key) {
    if (key === 'Tab' && S.ui) S.ui.showAll = false;
  };

  S.bindInput = function () {
    canvas = S.canvas;
    canvas.addEventListener('mousemove', function (ev) {
      var p = scalePos(ev);
      var s = S.state;
      S.ui.hover = (p.y > 44 && p.y < 548 && s) ? (hitHotspot(s, p.x, p.y) || {}).id || null : null;
    });
    canvas.addEventListener('mouseleave', function () { S.ui.hover = null; });
    canvas.addEventListener('click', function (ev) {
      var p = scalePos(ev);
      S.handleClick(p.x, p.y, 'left');
    });
    canvas.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      var p = scalePos(ev);
      S.handleClick(p.x, p.y, 'right');
    });
    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') ev.preventDefault();
      S.handleKey(ev.key);
    });
    window.addEventListener('keyup', function (ev) { S.handleKeyUp(ev.key); });
  };
})();
