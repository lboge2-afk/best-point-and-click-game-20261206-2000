// Inventory: add / has / select. Pure logic, no DOM.
(function () {
  var S = globalThis.Saltwind;
  S.listItems = function (s) { return s.inventory.slice(); };
  S.hasItem = function (s, id) { return s.inventory.indexOf(id) !== -1; };
  S.addItem = function (s, id) {
    if (s.inventory.indexOf(id) !== -1) return false;
    s.inventory.push(id);
    return true;
  };
  S.selectItem = function (s, id) {
    if (s.inventory.indexOf(id) !== -1) s.selected = id;
  };
  // Number keys 1-6 map to satchel slots. Returns the id or null.
  S.selectSlot = function (s, n) {
    var id = s.inventory[n - 1];
    if (id) { s.selected = id; return id; }
    return null;
  };
  S.itemName = function (s, id) { return (S.ITEMS[id] || {}).name || id; };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Saltwind;
