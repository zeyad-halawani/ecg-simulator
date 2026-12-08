/* render.js — ECG paper in millimetres.
 * Speed and gain are the paper settings (25 or 50 mm/s, 5/10/20 mm/mV).
 * Original drawing code. Samples come from the vendored model, after js/acquire.js.
 */
window.ECGRender = (function () {
  'use strict';

  var uid = 0;

  function poly(data, fs, t0, t1, xAt0, baseY, clip, speed, gain) {
    if (!data) return '';
    var step = 2;
    var i0 = Math.max(0, Math.round(t0 * fs));
    var i1 = Math.min(data.length - 1, Math.round(t1 * fs));
    var pts = [];
    for (var i = i0; i <= i1; i += step) {
      var x = xAt0 + ((i / fs) - t0) * speed;
      var y = baseY - data[i] * gain;
      if (y < baseY - clip) y = baseY - clip;
      if (y > baseY + clip) y = baseY + clip;
      pts.push(x.toFixed(2) + ',' + y.toFixed(2));
    }
    return pts.join(' ');
  }

  function calPulse(x, baseY, speed, gain) {
    var y = baseY - gain;
    var x2 = x + 0.2 * speed;
    return 'M' + x.toFixed(2) + ',' + baseY.toFixed(2) +
      ' V' + y.toFixed(2) + ' H' + x2.toFixed(2) + ' V' + baseY.toFixed(2);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function gridDefs(id) {
    return '<defs>' +
      '<pattern id="' + id + 'a" width="1" height="1" patternUnits="userSpaceOnUse">' +
      '<path d="M1,0 H0 V1" fill="none" stroke="#f4c4c4" stroke-width="0.15"/></pattern>' +
      '<pattern id="' + id + 'b" width="5" height="5" patternUnits="userSpaceOnUse">' +
      '<rect width="5" height="5" fill="url(#' + id + 'a)"/>' +
      '<path d="M5,0 H0 V5" fill="none" stroke="#e15d5d" stroke-width="0.32"/></pattern>' +
      '</defs>';
  }

  function leadPath(result, name, t0, t1, x0, baseY, clip, cls, speed, gain) {
    var d = result.leads[name];
    if (!d) return '';
    return '<polyline class="' + cls + '" points="' +
      poly(d, result.fs, t0, t1, x0, baseY, clip, speed, gain) + '"/>';
  }

  function columns(extra) {
    var chest = extra === 'right' ? ['V1', 'V4R', 'V2', 'V5R', 'V3', 'V6R']
      : extra === 'posterior' ? ['V1', 'V7', 'V2', 'V8', 'V3', 'V9']
      : ['V1', 'V4', 'V2', 'V5', 'V3', 'V6'];
    return [
      ['I', 'aVR', chest[0], chest[1]],
      ['II', 'aVL', chest[2], chest[3]],
      ['III', 'aVF', chest[4], chest[5]]
    ];
  }

  function build(result, opts) {
    opts = opts || {};
    var layout = opts.layout || '12';
    var speed = opts.speed || 25;
    var gain = opts.gain || 10;
    var id = 'g' + (++uid);
    var pad = 3.5;
    var calW = Math.max(8, 0.28 * speed + gain * 0.15);
    var s = [];
    var rhythm = null;
    var mmW, mmH;
    var extra = (result.config && result.config.extraLeads) || 'none';
    var hits = [];

    if (layout === '12') {
      var win = 2.5 * (25 / speed);
      if (win > 2.5) win = 2.5;
      var colW = win * speed;
      var rowH = 34;
      var rhyH = 40;
      var cols = columns(extra);
      var stripSec = 10 * (25 / speed);
      if (stripSec > 10) stripSec = 10;
      mmW = pad * 2 + calW + colW * 4;
      var top = pad;
      mmH = top + rowH * 3 + rhyH + pad;
      var clip = Math.max(12, Math.min(rowH / 2 - 1.2, 6 + gain * 0.7));
      s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + mmW.toFixed(1) + ' ' + mmH.toFixed(1) +
        '" class="ecg-svg" dir="ltr" role="img" aria-label="Synthetic electrocardiogram">');
      s.push(gridDefs(id));
      s.push('<rect width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="#fff6f5"/>');
      s.push('<rect x="0" y="0" width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="url(#' + id + 'b)"/>');
      var x0 = pad + calW;
      var hi = opts.hiLeads || [];
      for (var r = 0; r < 3; r++) {
        var yRow = top + r * rowH;
        var base = yRow + rowH * 0.62;
        s.push('<path class="calpulse" d="' + calPulse(pad + 1, base, speed, gain) + '"/>');
        for (var c = 0; c < 4; c++) {
          var name = cols[r][c];
          var x = x0 + c * colW;
          var t0 = c * win;
          if (hi.indexOf(name) !== -1) {
            s.push('<rect class="hi-lead" x="' + x.toFixed(2) + '" y="' + yRow + '" width="' + colW.toFixed(2) +
              '" height="' + rowH + '"/>');
          }
          if (opts.overlay) s.push(leadPath(opts.overlay, name, t0, t0 + win, x, base, clip, 'trace-ghost', speed, gain));
          s.push(leadPath(result, name, t0, t0 + win, x, base, clip, 'trace', speed, gain));
          s.push('<text class="leadlab" x="' + (x + 1.2).toFixed(2) + '" y="' + (yRow + 4.2) + '">' + esc(name) + '</text>');
          hits.push([name, x, yRow, colW, rowH]);
        }
      }
      var yR = top + rowH * 3;
      var baseR = yR + rhyH * 0.58;
      s.push('<path class="calpulse" d="' + calPulse(pad + 1, baseR, speed, gain) + '"/>');
      if (opts.hiTime) {
        var hx = x0 + opts.hiTime.t0 * speed;
        var hw = (opts.hiTime.t1 - opts.hiTime.t0) * speed;
        s.push('<rect class="hi-time" x="' + hx.toFixed(2) + '" y="' + yR +
          '" width="' + Math.max(0.4, hw).toFixed(2) + '" height="' + rhyH + '"/>');
      }
      var rhyLead = opts.rhythmLead || 'II';
      if (opts.overlay) s.push(leadPath(opts.overlay, rhyLead, 0, stripSec, x0, baseR, clip + 2, 'trace-ghost', speed, gain));
      s.push(leadPath(result, rhyLead, 0, stripSec, x0, baseR, clip + 2, 'trace', speed, gain));
      s.push('<text class="leadlab" x="' + (x0 + 1.2).toFixed(2) + '" y="' + (yR + 4.2) + '">' + esc(rhyLead) + '</text>');
      s.push('<text class="rhy-tag" x="' + (mmW - pad - 1).toFixed(2) + '" y="' + (yR + 4.2) + '" text-anchor="end">SYNTHETIC</text>');
      hits.push([rhyLead, x0, yR, Math.max(10, mmW - x0 - pad), rhyH]);
      rhythm = { x0: x0, yTop: yR, yBot: yR + rhyH, t0: 0, t1: stripSec, mmPerSec: speed, mmPerMv: gain };
    } else if (layout === 'strip') {
      var leads = opts.leads && opts.leads.length ? opts.leads : ['II'];
      var rowH2 = 46;
      var sec = 10;
      mmW = pad * 2 + calW + speed * sec;
      mmH = pad * 2 + rowH2 * leads.length;
      var x0b = pad + calW;
      var clip2 = Math.max(14, Math.min(rowH2 / 2 - 1.2, 8 + gain));
      s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + mmW.toFixed(1) + ' ' + mmH.toFixed(1) +
        '" class="ecg-svg" dir="ltr" role="img" aria-label="Synthetic rhythm strip">');
      s.push(gridDefs(id));
      s.push('<rect width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="#fff6f5"/>');
      s.push('<rect width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="url(#' + id + 'b)"/>');
      for (var i = 0; i < leads.length; i++) {
        var y = pad + i * rowH2;
        var base2 = y + rowH2 * 0.58;
        s.push('<path class="calpulse" d="' + calPulse(pad + 1, base2, speed, gain) + '"/>');
        if (opts.hiTime) {
          var hx2 = x0b + opts.hiTime.t0 * speed;
          var hw2 = (opts.hiTime.t1 - opts.hiTime.t0) * speed;
          s.push('<rect class="hi-time" x="' + hx2.toFixed(2) + '" y="' + y +
            '" width="' + Math.max(0.4, hw2).toFixed(2) + '" height="' + rowH2 + '"/>');
        }
        if (opts.overlay) s.push(leadPath(opts.overlay, leads[i], 0, sec, x0b, base2, clip2, 'trace-ghost', speed, gain));
        s.push(leadPath(result, leads[i], 0, sec, x0b, base2, clip2, 'trace', speed, gain));
        s.push('<text class="leadlab" x="' + (x0b + 1.2).toFixed(2) + '" y="' + (y + 4.6) + '">' + esc(leads[i]) + '</text>');
        hits.push([leads[i], x0b, y, speed * sec, rowH2]);
      }
      rhythm = { x0: x0b, yTop: pad, yBot: mmH - pad, t0: 0, t1: sec, mmPerSec: speed, mmPerMv: gain };
    } else {
      var leadsS = opts.leads || ['II'];
      var secs = opts.seconds || 4;
      var tS = opts.tStart || 1.1;
      var rowHS = 32;
      mmW = pad * 2 + calW + speed * secs;
      mmH = pad * 2 + rowHS * leadsS.length;
      var x0c = pad + calW;
      s.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + mmW.toFixed(1) + ' ' + mmH.toFixed(1) +
        '" class="ecg-svg" dir="ltr" role="img" aria-label="Synthetic ECG leads">');
      s.push(gridDefs(id));
      s.push('<rect width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="#fff6f5"/>');
      s.push('<rect width="' + mmW.toFixed(1) + '" height="' + mmH.toFixed(1) + '" fill="url(#' + id + 'b)"/>');
      for (var k = 0; k < leadsS.length; k++) {
        var yk = pad + k * rowHS;
        var bk = yk + rowHS * 0.62;
        s.push('<path class="calpulse" d="' + calPulse(pad + 1, bk, speed, gain) + '"/>');
        s.push(leadPath(result, leadsS[k], tS, tS + secs, x0c, bk, 14, 'trace', speed, gain));
        s.push('<text class="leadlab" x="' + (x0c + 1.2).toFixed(2) + '" y="' + (yk + 4.2) + '">' + esc(leadsS[k]) + '</text>');
        hits.push([leadsS[k], x0c, yk, speed * secs, rowHS]);
      }
      rhythm = { x0: x0c, yTop: pad, yBot: mmH - pad, t0: tS, t1: tS + secs, mmPerSec: speed, mmPerMv: gain };
    }

    var hi;
    for (hi = 0; hi < hits.length; hi++) {
      var H = hits[hi];
      s.push('<rect class="lead-hit" data-lead="' + esc(H[0]) + '" x="' + H[1].toFixed(2) + '" y="' + H[2].toFixed(2) +
        '" width="' + H[3].toFixed(2) + '" height="' + H[4].toFixed(2) + '"/>');
    }
    s.push('</svg>');
    var wrap = document.createElement('div');
    wrap.innerHTML = s.join('');
    return { svg: wrap.firstChild, mmW: mmW, mmH: mmH, rhythm: rhythm, speed: speed, gain: gain };
  }

  return { build: build };
})();
