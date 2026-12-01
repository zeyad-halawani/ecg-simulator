/* Acquisition tweaks written for this app.
 * Mains interference, a one-pole high-pass (monitor mode), a short moving
 * average, and precordial cable swaps. Standard signal-processing ideas.
 * No code taken from ECGSYN or any other GPL source.
 * Limb-lead reversal, tremor, wander, and a loose lead are already in the
 * MIT engine via cfg.artifact and are not reimplemented here.
 */
window.ECGAcquire = (function () {
  'use strict';

  function clone(result) {
    var leads = {};
    var names = result.leadNames || Object.keys(result.leads);
    for (var i = 0; i < names.length; i++) {
      leads[names[i]] = new Float32Array(result.leads[names[i]]);
    }
    return {
      fs: result.fs,
      duration: result.duration,
      leads: leads,
      leadNames: names.slice(),
      schedule: result.schedule,
      measurements: result.measurements,
      config: result.config,
      template: result.template,
      dominantTemplate: result.dominantTemplate
    };
  }

  function addMains(d, fs, hz, amp, phase) {
    var w = 2 * Math.PI * hz / fs;
    for (var i = 0; i < d.length; i++) d[i] += Math.sin(w * i + phase) * amp;
  }

  function highpass(d, fs, fc) {
    var dt = 1 / fs;
    var rc = 1 / (2 * Math.PI * fc);
    var a = rc / (rc + dt);
    var y = 0, xp = d[0];
    for (var i = 0; i < d.length; i++) {
      var x = d[i];
      y = a * (y + x - xp);
      xp = x;
      d[i] = y;
    }
  }

  function smooth(d, win) {
    if (win < 2) return;
    var acc = 0;
    var buf = new Float32Array(win);
    var n = 0;
    for (var i = 0; i < d.length; i++) {
      acc -= buf[i % win];
      buf[i % win] = d[i];
      acc += d[i];
      if (n < win) n++;
      d[i] = acc / n;
    }
  }

  function reverseChest(leads) {
    var pairs = [['V1', 'V6'], ['V2', 'V5'], ['V3', 'V4']];
    for (var i = 0; i < pairs.length; i++) {
      var a = pairs[i][0], b = pairs[i][1];
      if (!leads[a] || !leads[b]) continue;
      var tmp = leads[a];
      leads[a] = leads[b];
      leads[b] = tmp;
    }
  }

  function prepare(result, opts) {
    opts = opts || {};
    var mains = opts.mains || 0;
    var filter = opts.filter || 'diagnostic';
    var swap = opts.swap || '';
    if (!mains && filter === 'diagnostic' && !swap) return result;
    var out = clone(result);
    var names = out.leadNames;
    var fs = out.fs;
    if (swap === 'reverse-chest') reverseChest(out.leads);
    if (mains && filter !== 'notch') {
      for (var i = 0; i < names.length; i++) {
        var limb = names[i].charAt(0) !== 'V';
        addMains(out.leads[names[i]], fs, mains, limb ? 0.12 : 0.05, i * 0.4);
      }
    }
    if (filter === 'monitor') {
      var win = Math.max(2, Math.round(fs / 40));
      for (var j = 0; j < names.length; j++) {
        highpass(out.leads[names[j]], fs, 0.5);
        smooth(out.leads[names[j]], win);
      }
    }
    return out;
  }

  return { prepare: prepare };
})();
