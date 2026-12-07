// Shots: ?shot= staging for the four screenshots, and ?selftest=1, a scripted
// playthrough that drives the REAL input handlers end to end and reports
// the result in document.title. No compositing, no fake renders.
(function () {
  var S = globalThis.Saltwind;
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function center(h) { return { x: h.x + h.w / 2, y: h.y + h.h / 2 }; }

  // Full chain up to a stage, using the real rules (S.act).
  function chain(state, upTo) {
    S.act(state, { type: 'click', hotspot: 'chartTable' });
    S.act(state, { type: 'click', hotspot: 'lanternHook' });
    if (upTo === 'cover') return;
    S.act(state, { type: 'use', item: 'fragment', hotspot: 'bram' });
    S.act(state, { type: 'click', hotspot: 'doorJetty' });
    if (upTo === 'jetty-hint') return;
    S.act(state, { type: 'use', item: 'compass', hotspot: 'tidePool' });
    if (upTo === 'jetty') return;
    S.act(state, { type: 'click', hotspot: 'doorShop' });
    S.act(state, { type: 'click', hotspot: 'stairsRoof' });
    if (upTo === 'roof-arrive') return;
    S.act(state, { type: 'use', item: 'lens', hotspot: 'frame' });
    if (upTo === 'roof') return;
    S.act(state, { type: 'use', item: 'lantern', hotspot: 'frame' });
  }

  S.stageShot = function (state, ui) {
    var q = new URLSearchParams(location.search).get('shot');
    if (!q) return;
    ui.showAll = true;
    if (q === 'cover') {
      chain(state, 'cover');
      var r = S.act(state, { type: 'use', item: 'fragment', hotspot: 'bram' });
      state.dialogue = r.dialogue;
      // Clear of the chart table so her full silhouette reads.
      state.mira = { x: 330, y: 455 };
      // Mid-walk toward Bram so the dotted stride path reads in the shot.
      state.walk = { x: 720, y: 455 };
      // Verb bar shows the exact pairing that opened this dialogue.
      state.selected = 'fragment';
      ui.hover = 'bram';
    } else if (q === 'jetty') {
      chain(state, 'jetty');
      state.dialogue = { speaker: 'Mira', name: 'Mira', text: 'The needle steadies — and there it is, the tide-lens, polished smooth by the sea. Got it.', memory: null };
      // A step right so her taller silhouette clears the Tide-Pools label.
      state.mira = { x: 610, y: 465 };
    } else if (q === 'roof') {
      chain(state, 'roof');
      state.dialogue = { speaker: 'Mira', name: 'Mira', text: 'The lens seats with a click, and the torn chart fits beneath it like it never left. The chart is restored.', memory: null };
      state.mira = { x: 480, y: 450 };
    } else if (q === 'end') {
      chain(state, 'end');
      state.dialogue = null;
      state.mira = { x: 480, y: 450 };
    }
  };

  // Scripted end-to-end playthrough through S.handleClick / S.handleKey.
  S.runSelftest = async function () {
    var log = [];
    function check(name, ok) { log.push((ok ? 'ok ' : 'FAIL ') + name); return ok; }
    try {
      var s = S.state;
      var click = function (id) { var h = S.hotspot(s.scene, id); var p = center(h); S.handleClick(p.x, p.y, 'left'); };
      var close = function () { S.handleKey(' '); };
      await sleep(300);
      click('chartTable'); await sleep(150);
      check('fragment found', S.hasItem(s, 'fragment'));
      click('lanternHook'); await sleep(150);
      check('lantern taken', S.hasItem(s, 'lantern'));
      click('bram'); await sleep(150);
      check('bram dialogue opens', !!s.dialogue && s.dialogue.speaker === 'Bram');
      close(); await sleep(100);
      S.handleKey('3'); await sleep(100);
      click('bram'); await sleep(150);
      check('fragment shown to Bram', s.flags.showedFragment === true);
      check('memory tag updated', /fragment/i.test(S.memoryTag(s)));
      close(); await sleep(100);
      click('doorJetty'); await sleep(150);
      check('exit to jetty', s.scene === 'jetty');
      S.handleKey('1'); await sleep(100);
      click('tidePool'); await sleep(150);
      check('lens found with compass', S.hasItem(s, 'lens') && s.flags.lensFound === true);
      close(); await sleep(100);
      click('doorShop'); await sleep(150);
      check('back to shop', s.scene === 'shop');
      click('stairsRoof'); await sleep(150);
      check('up to roof', s.scene === 'roof');
      S.selectItem(s, 'lens'); await sleep(100);
      click('frame'); await sleep(150);
      check('chart restored', s.flags.chartRestored === true);
      close(); await sleep(100);
      S.selectItem(s, 'lantern'); await sleep(100);
      click('frame'); await sleep(150);
      check('signal lit + ending', s.flags.lanternLit === true && s.flags.ended === true);
      var failed = log.filter(function (l) { return l.indexOf('FAIL') === 0; });
      document.title = failed.length ? 'SELFTEST FAIL: ' + failed.join(' | ') : 'SELFTEST PASS (' + log.length + ' checks)';
      window.__selftest = { pass: failed.length === 0, log: log };
    } catch (e) {
      document.title = 'SELFTEST ERROR: ' + e.message;
      window.__selftest = { pass: false, log: log.concat(['ERROR ' + e.message]) };
    }
  };

  if (new URLSearchParams(location.search).get('selftest') === '1') {
    window.addEventListener('load', function () { S.runSelftest(); });
  }
})();
