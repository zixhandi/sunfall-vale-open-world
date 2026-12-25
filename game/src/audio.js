// Sunfall Vale — synthesized WebAudio sounds: chimes, hooves, festival bells.
// No audio files; every note is generated. Press N to mute (M opens the map).
'use strict';
var SoundBank = (function () {
  var ctx = null, muted = false;
  function ensure() {
    if (!ctx && typeof window !== 'undefined' && window.AudioContext) ctx = new window.AudioContext();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    if (muted || !ensure()) return;
    var t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function arpeggio(notes, step, type) {
    notes.forEach(function (f, i) { setTimeout(function () { tone(f, 0.32, type || 'triangle', 0.11); }, i * step); });
  }
  return {
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    pickup: function () { arpeggio([880, 1174, 1568], 55); },
    quest: function () { arpeggio([523, 659, 784, 1046], 95); },
    beacon: function () { tone(392, 0.7, 'sine', 0.14); arpeggio([784, 988, 1174], 110); },
    swing: function () { tone(720, 0.14, 'sawtooth', 0.035, 240); },
    bonk: function () { tone(220, 0.16, 'square', 0.07, 110); },
    talk: function () { tone(660, 0.1, 'triangle', 0.07); setTimeout(function () { tone(880, 0.12, 'triangle', 0.07); }, 90); },
    horse: function () { tone(196, 0.22, 'triangle', 0.1, 294); },
    boat: function () { arpeggio([392, 523, 659], 90); },
    cast: function () { tone(980, 0.18, 'sine', 0.06, 420); },
    fish: function () { arpeggio([659, 880, 1174, 1568], 70); },
    hurt: function () { tone(300, 0.2, 'square', 0.06, 150); },
    festival: function () { arpeggio([523, 659, 784, 1046, 784, 1046, 1318], 130); }
  };
})();
