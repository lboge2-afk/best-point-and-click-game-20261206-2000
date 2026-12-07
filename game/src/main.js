// Boot + game loop. Owns the canvas, the state, and per-frame UI state.
// Logic state lives in world.js; this file only moves Mira and draws frames.
(function () {
  var S = globalThis.Saltwind;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var state = S.createState();

  // UI-only state (never part of the logic state):
  var ui = {
    hover: null,       // hotspot id under the cursor
    showAll: false,    // Tab held: label every hotspot
    journalOpen: false,
    soundOn: true,
    t: 0,              // animation clock, seconds
    started: 0,        // performance.now() at boot
  };
  S.ui = ui;
  S.state = state;
  S.canvas = canvas;
  S.ctx = ctx;

  var WALK_SPEED = 300; // px per second

  function step(dt) {
    ui.t += dt;
    // Walk Mira toward the walk target, if any.
    var w = state.walk;
    if (w) {
      var dx = w.x - state.mira.x, dy = w.y - state.mira.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      var stepLen = WALK_SPEED * dt;
      if (d <= Math.max(stepLen, 4)) { state.mira.x = w.x; state.mira.y = w.y; state.walk = null; }
      else { state.mira.x += (dx / d) * stepLen; state.mira.y += (dy / d) * stepLen; }
    }
  }

  var last = 0;
  function frame(now) {
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    S.render(ctx, state, ui);
    requestAnimationFrame(frame);
  }

  // Screenshot staging (?shot=cover|jetty|roof|end) and self-test (?selftest=1).
  if (S.stageShot) S.stageShot(state, ui);
  if (S.bindInput) S.bindInput();
  requestAnimationFrame(frame);

  // Test hooks: the real state, reachable from the browser console and CDP.
  window.__saltwind = { state: state, ui: ui, S: S };
})();
