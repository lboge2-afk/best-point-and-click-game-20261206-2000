// Dialogue: Bram's lines, his memory tag, and every hotspot's examine line.
// Pure text, no DOM.
(function () {
  var S = globalThis.Saltwind;

  S.memoryTag = function (s) {
    if (s.flags.ended) return 'Remembers: Lit the signal — the ferry answered';
    if (s.flags.lensFound) return 'Remembers: Found the tide-lens';
    if (s.flags.showedFragment) return 'Remembers: Showed him the torn fragment';
    return 'Remembers: Nothing yet — ask about the chart';
  };

  S.bramLine = function (s) {
    if (s.flags.ended) return 'The ferry answers! You did it, cartographer. Saltwind owes you a chart — and a story.';
    if (s.flags.lensFound) return 'You found the lens! Fit it to the signal frame on the roof, with the torn chart — then light the lantern.';
    if (s.flags.showedFragment) return "You found our torn corner under the brass ruler — aye, that's ours. The tide-lens washed up in the jetty pools; take the brass compass, and it will find it where eyes can't.";
    return 'Evening, Mira. The tide took the chart — the ferry sails blind tonight. Find what the sea stole, and bring it back to me.';
  };

  S.LOOK = {
    chartTable: 'The chart table, bare oak, ringed with ink. Something pale is tucked under the brass ruler.',
    bram: 'Old Ferryman Bram. Forty years of tides in his face, and he still checks the sky before he speaks.',
    lanternHook: 'The signal lantern hangs by the door, dark and patient. It has waited out worse nights than this.',
    window: 'Through the window: the harbour, grey-green, and the ferry riding low at anchor. It cannot sail blind.',
    shelf: 'Ink jars, dry pens, a curl of vellum. Everything a cartographer needs except the one chart that matters.',
    doorJetty: 'The door to the old jetty. Salt wind comes through the gap, smelling of rain.',
    stairsRoof: 'Narrow stairs up to the kite-loft roof, where the signal frame stands against the sky.',
    tidePool: 'Tide-pools between the jetty stones. Something glints down there, too deep to reach by hand.',
    cave: 'The tide-cave breathes with the sea. Old rope and a broken oar — nothing the ferry needs.',
    boat: 'A beached rowboat, paint peeling, patient as a dog. It has seen better tides.',
    doorShop: 'Back to the warm map-shop. The chart table waits.',
    frame: 'A brass signal frame, empty. It wants the chart, the lens, and a flame — in that order.',
    kite: 'Kites hang drying, bright as festival flags. Bram used to fly them for the ferry children.',
    stairsDown: 'Down to the shop. The stairs creak the same way they always have.',
  };

  S.examine = function (s, id) {
    return S.LOOK[id] || 'Nothing more to see here.';
  };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Saltwind;
