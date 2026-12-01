/* Two time markers on the rhythm strip. Positions are stored in seconds,
 * so pinch-zoom and horizontal scroll do not change the interval. */
window.Calipers = (function () {
  'use strict';

  var svg, stage, meta, times, onChange, layer;

  function place() {
    if (!svg || !meta || !layer) return;
    var ctm = svg.getScreenCTM();
    if (!ctm) return;
    var sr = stage.getBoundingClientRect();
    function px(x, y) {
      var p = svg.createSVGPoint();
      p.x = x; p.y = y;
      var s = p.matrixTransform(ctm);
      return { x: s.x - sr.left, y: s.y - sr.top };
    }
    var top = px(meta.x0, meta.yTop);
    var bot = px(meta.x0, meta.yBot);
    layer.style.height = stage.scrollHeight + 'px';
    layer.style.width = stage.scrollWidth + 'px';
    var nodes = layer.querySelectorAll('.cal-mark');
    for (var i = 0; i < 2; i++) {
      var x = meta.x0 + (times[i] - meta.t0) * (meta.mmPerSec || 25);
      var at = px(x, meta.yTop);
      var m = nodes[i];
      m.style.left = at.x + 'px';
      m.style.top = top.y + 'px';
      m.style.height = Math.max(8, bot.y - top.y) + 'px';
    }
    var sp0 = meta.mmPerSec || 25;
    var a = px(meta.x0 + (Math.min(times[0], times[1]) - meta.t0) * sp0, meta.yTop);
    var b = px(meta.x0 + (Math.max(times[0], times[1]) - meta.t0) * sp0, meta.yTop);
    var span = layer.querySelector('.cal-span');
    span.style.left = a.x + 'px';
    span.style.width = Math.max(0, b.x - a.x) + 'px';
    span.style.top = top.y + 'px';
    span.style.height = Math.max(8, bot.y - top.y) + 'px';
  }

  function read() {
    var ms = Math.abs(times[0] - times[1]) * 1000;
    var sp = (meta && meta.mmPerSec) || 25;
    var small = ms * sp / 1000;
    return {
      ms: Math.round(ms),
      bpm: ms > 20 ? Math.round(60000 / ms) : 0,
      small: small,
      large: small / 5
    };
  }

  function pointerToTime(ev) {
    var p = svg.createSVGPoint();
    p.x = ev.clientX; p.y = ev.clientY;
    var ctm = svg.getScreenCTM();
    if (!ctm) return times[0];
    var u = p.matrixTransform(ctm.inverse());
    var t = meta.t0 + (u.x - meta.x0) / (meta.mmPerSec || 25);
    if (t < meta.t0) t = meta.t0;
    if (t > meta.t1) t = meta.t1;
    return t;
  }

  function bindDrag(mark, index) {
    var handle = mark.querySelector('.cal-handle');
    handle.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      handle.setPointerCapture(ev.pointerId);
      function move(e) {
        times[index] = pointerToTime(e);
        place();
        if (onChange) onChange(read());
      }
      function up() {
        handle.removeEventListener('pointermove', move);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
      }
      handle.addEventListener('pointermove', move);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }

  function mount(nextSvg, nextStage, nextMeta, nextTimes, cb) {
    svg = nextSvg;
    stage = nextStage;
    meta = nextMeta;
    times = nextTimes;
    onChange = cb;
    layer = document.createElement('div');
    layer.className = 'cal-layer';
    layer.innerHTML =
      '<div class="cal-span"></div>' +
      '<div class="cal-mark" data-i="0"><button type="button" class="cal-handle" aria-label="Caliper A"></button></div>' +
      '<div class="cal-mark" data-i="1"><button type="button" class="cal-handle" aria-label="Caliper B"></button></div>';
    stage.appendChild(layer);
    var marks = layer.querySelectorAll('.cal-mark');
    bindDrag(marks[0], 0);
    bindDrag(marks[1], 1);
    place();
    return read();
  }

  function clear() {
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    layer = svg = stage = meta = null;
  }

  return { mount: mount, place: place, clear: clear, read: read };
})();
