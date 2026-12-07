// Sound: WebAudio oscillators only. No audio files, no network.
// The context is created on the first user gesture (browser rule).
(function () {
  var S = globalThis.Saltwind;
  var ac = null;

  function ctx() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(freq, dur, type, vol, when) {
    var c = ctx();
    if (!c || !S.ui.soundOn) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.08, c.currentTime + (when || 0));
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + (when || 0) + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + (when || 0));
    o.stop(c.currentTime + (when || 0) + dur + 0.02);
  }

  S.sfx = function (name) {
    if (!S.ui || !S.ui.soundOn) return;
    if (name === 'click') tone(660, 0.06, 'triangle', 0.06);
    else if (name === 'step') tone(180, 0.05, 'sine', 0.03);
    else if (name === 'pickup') { tone(520, 0.09, 'sine', 0.07); tone(780, 0.12, 'sine', 0.06, 0.08); }
    else if (name === 'chime') { tone(880, 0.25, 'sine', 0.07); tone(1320, 0.3, 'sine', 0.05, 0.1); }
    else if (name === 'wave') tone(220, 0.5, 'sine', 0.03);
    else if (name === 'fanfare') { tone(523, 0.18, 'triangle', 0.08); tone(659, 0.18, 'triangle', 0.08, 0.15); tone(784, 0.4, 'triangle', 0.09, 0.3); }
    else if (name === 'talk') tone(440, 0.08, 'sine', 0.05);
  };
})();
if (typeof module !== 'undefined') module.exports = globalThis.Saltwind;
