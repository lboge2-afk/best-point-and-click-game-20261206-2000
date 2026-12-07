// World: game state + the puzzle rules. Pure logic, no DOM, no canvas.
// One entry point: act(state, action). Wrong combos answer with story, never silence.
(function () {
  var S = globalThis.Saltwind;

  S.createState = function () {
    return {
      scene: 'shop',
      flags: { showedFragment: false, lensFound: false, chartRestored: false, lanternLit: false, ended: false },
      inventory: ['compass', 'notebook'],
      selected: 'compass',
      dialogue: null,
      journal: [],
      mira: { x: 512, y: 470 },
      walk: null,
    };
  };

  S.objectives = function (s) {
    return [
      { id: 'chart', label: 'Chart Restored', done: !!s.flags.chartRestored },
      { id: 'lens', label: 'Lens Found', done: !!s.flags.lensFound },
      { id: 'signal', label: 'Signal Lit', done: !!s.flags.lanternLit },
    ];
  };

  S.goToScene = function (s, scene) {
    s.scene = scene;
    var e = S.SCENES[scene].entry;
    s.mira = { x: e.x, y: e.y };
    s.walk = null;
    s.dialogue = null;
  };

  function note(s, text) { s.journal.push(text); }

  function talk(s) {
    var d = { speaker: 'Bram', name: 'Old Ferryman Bram', text: S.bramLine(s), memory: S.memoryTag(s) };
    s.dialogue = d;
    return { dialogue: d, line: d.text };
  }

  // Click a hotspot with no item in hand.
  function clickHotspot(s, id) {
    var h = S.hotspot(s.scene, id);
    if (!h) return { line: '' };
    if (h.kind === 'exit') { S.goToScene(s, h.target); return { moved: true, line: '' }; }
    if (h.kind === 'talk') return talk(s);
    if (id === 'chartTable') {
      if (!S.hasItem(s, 'fragment')) {
        S.addItem(s, 'fragment');
        note(s, 'Found the torn chart fragment under the brass ruler.');
        return { line: 'Under the ruler — the torn chart fragment, salt-stained but ours. Bram should see this.' };
      }
      return { line: 'The chart table is bare now. The fragment is safe in your satchel.' };
    }
    if (id === 'lanternHook') {
      if (!S.hasItem(s, 'lantern')) {
        S.addItem(s, 'lantern');
        return { line: 'You take the signal lantern from its hook. Dark, but it has waited out worse nights.' };
      }
      return { line: 'The hook is empty. The lantern is in your satchel.' };
    }
    if (id === 'tidePool') {
      if (s.flags.lensFound) return { line: 'The pools are still now, holding only the sky.' };
      return { line: 'Something glints in the pool — too deep to reach by hand. The compass might find it.' };
    }
    if (id === 'frame') {
      if (s.flags.ended) return { line: 'The signal burns steady over the harbour. The ferry is coming home.' };
      if (s.flags.chartRestored) return { line: 'The chart is fitted and the lens is seated. The frame needs the lantern’s flame.' };
      return { line: 'A brass signal frame, empty. It wants the chart, the lens, and a flame — in that order.' };
    }
    return { line: S.examine(s, id) };
  }

  // Use a selected item on a hotspot. Story-gated, in order.
  function useItem(s, item, id) {
    if (id === 'bram') {
      if (item === 'fragment' && !s.flags.showedFragment) {
        s.flags.showedFragment = true;
        note(s, 'Bram: the tide-lens washed up in the jetty pools. The compass can find it.');
        return talk(s);
      }
      return talk(s);
    }
    if (id === 'tidePool') {
      if (item !== 'compass') return { line: 'That won’t reach what glints down there. The compass might find it.' };
      if (!s.flags.showedFragment) return { line: 'The needle trembles over murky water — no bearing here. Bram might know where to look.' };
      if (s.flags.lensFound) return { line: 'The pools are still now, holding only the sky.' };
      S.addItem(s, 'lens');
      s.flags.lensFound = true;
      note(s, 'Found the tide-lens in the pools, right where Bram said.');
      return { line: 'The needle steadies — and there it is, the tide-lens, polished smooth by the sea. Got it.' };
    }
    if (id === 'frame') {
      if (item === 'lens') {
        if (!S.hasItem(s, 'fragment')) return { line: 'The frame needs the chart too — the torn fragment first.' };
        if (s.flags.chartRestored) return { line: 'The lens is already seated. The chart is fitted. Now the flame.' };
        s.flags.chartRestored = true;
        note(s, 'Chart restored on the signal frame, lens seated.');
        return { line: 'The lens seats with a click, and the torn chart fits beneath it like it never left. The chart is restored.' };
      }
      if (item === 'lantern') {
        if (!s.flags.chartRestored) return { line: 'Not yet — the chart must be fitted on the frame first.' };
        if (s.flags.lanternLit) return { line: 'The signal already burns. The ferry is coming.' };
        s.flags.lanternLit = true;
        s.flags.ended = true;
        note(s, 'Signal lit. The ferry answered.');
        return { line: 'The lantern catches — gold light over the harbour — and far below, the ferry answers with its horn. The chart is home.' };
      }
      return { line: 'The frame only wants the chart, the lens, and a flame — in that order.' };
    }
    var wrong = {
      compass: 'The needle spins — salt air, no bearing here.',
      notebook: 'You note it down. The notebook is patient; the tide is not.',
      fragment: 'A torn corner of the chart. It needs the rest of itself.',
      lens: 'The lens catches the light. It belongs on the signal frame.',
      lantern: 'The lantern is dark. It needs the frame’s wick.',
    };
    return { line: wrong[item] || 'That doesn’t fit here.' };
  }

  S.act = function (s, a) {
    if (!a || !a.hotspot) return { line: '' };
    if (a.type === 'examine') return { line: S.examine(s, a.hotspot) };
    if (a.type === 'use') return useItem(s, a.item || s.selected, a.hotspot);
    return clickHotspot(s, a.hotspot);
  };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Saltwind;
