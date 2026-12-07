// The Saltwind Chart — static data: canvas, items, scenes, hotspots.
// Pure data, no DOM, no canvas. Loaded first.
(function () {
  var S = (globalThis.Saltwind = globalThis.Saltwind || {});
  S.W = 1024;
  S.H = 640;
  // Play area: below the top bar (y 44) and above the inventory strip (y 548).
  S.FLOOR_Y = 470;

  S.ITEMS = {
    compass: { name: 'Brass Compass', short: 'Compass', blurb: 'Needle steady. Salt air makes it tremble.' },
    notebook: { name: 'Field Notebook', short: 'Notebook', blurb: 'Half-filled with coastlines and guesses.' },
    fragment: { name: 'Torn Chart Fragment', short: 'Fragment', blurb: 'One corner of the ferry chart. Salt-stained.' },
    lens: { name: 'Tide-Lens', short: 'Tide-Lens', blurb: 'A lens the sea polished smooth. It drinks light.' },
    lantern: { name: 'Signal Lantern', short: 'Lantern', blurb: 'Dark now. It wants a wick and a reason.' },
  };

  // Hotspot: id, label, rect, kind.
  // kind: talk (NPC) | take (pick up) | exit (scene change) | use (needs an item) | look (flavor)
  S.SCENES = {
    shop: {
      name: 'The Map-Shop',
      sub: 'Saltwind Chartworks · above the harbour',
      entry: { x: 512, y: 470 },
      hotspots: [
        { id: 'chartTable', label: 'Chart Table', x: 380, y: 300, w: 260, h: 120, kind: 'take' },
        { id: 'bram', label: 'Old Ferryman Bram', x: 700, y: 250, w: 90, h: 190, kind: 'talk' },
        { id: 'lanternHook', label: 'Signal Lantern', x: 120, y: 180, w: 60, h: 90, kind: 'take' },
        { id: 'window', label: 'Harbour Window', x: 430, y: 90, w: 180, h: 130, kind: 'look' },
        { id: 'shelf', label: 'Ink Shelf', x: 820, y: 120, w: 120, h: 150, kind: 'look' },
        { id: 'doorJetty', label: 'Old Jetty', x: 30, y: 300, w: 90, h: 180, kind: 'exit', target: 'jetty' },
        { id: 'stairsRoof', label: 'Kite-Loft Stairs', x: 900, y: 330, w: 90, h: 150, kind: 'exit', target: 'roof' },
      ],
    },
    jetty: {
      name: 'The Old Jetty',
      sub: 'Tide-pools · where the sea gives things back',
      entry: { x: 512, y: 470 },
      hotspots: [
        { id: 'tidePool', label: 'Tide-Pools', x: 420, y: 380, w: 220, h: 100, kind: 'use' },
        { id: 'cave', label: 'Tide-Cave', x: 80, y: 200, w: 140, h: 180, kind: 'look' },
        { id: 'boat', label: 'Beached Rowboat', x: 720, y: 360, w: 200, h: 100, kind: 'look' },
        { id: 'doorShop', label: 'Map-Shop', x: 30, y: 300, w: 90, h: 180, kind: 'exit', target: 'shop' },
      ],
    },
    roof: {
      name: 'The Kite-Loft Roof',
      sub: 'Signal frame · the highest point in Saltwind',
      entry: { x: 512, y: 470 },
      hotspots: [
        { id: 'frame', label: 'Signal Frame', x: 420, y: 180, w: 200, h: 220, kind: 'use' },
        { id: 'kite', label: 'Kite Rack', x: 120, y: 120, w: 140, h: 160, kind: 'look' },
        { id: 'stairsDown', label: 'Down to the Shop', x: 880, y: 360, w: 100, h: 140, kind: 'exit', target: 'shop' },
      ],
    },
  };

  S.hotspot = function (scene, id) {
    var list = (S.SCENES[scene] || { hotspots: [] }).hotspots;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Saltwind;
