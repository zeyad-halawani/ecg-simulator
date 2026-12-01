/* Check a case config from Node. Not used by the browser app.
 *   node tools/probe.js
 * Prints rate, intervals, axis, and approximate ST level (mm) at 60 ms
 * after the J point for every case in js/cases.js.
 */
var fs = require('fs');
var path = require('path');
var root = path.join(__dirname, '..');
global.window = {};
['leads', 'morphology', 'rhythm', 'generator'].forEach(function (name) {
  eval(fs.readFileSync(path.join(root, 'js/vendor', name + '.js'), 'utf8'));
});
eval(fs.readFileSync(path.join(root, 'js/cases.js'), 'utf8'));
var EKG = window.EKG;
var CASES = window.CASES;
var DEFAULTS = {
  rhythm: 'sinus', rate: 75, ectopy: 'none', avblock: 'none', blockRatio: 3,
  atrialRate: 82, escapeSite: 'junctional', escapeRate: 42, flutterConduction: 2,
  retrogradeP: 'before', vtOrigin: 'rv', avDissociation: false, axis: 'normal',
  ivcd: 'none', wpwType: 'a', pacing: 'none', ischemia: 'none', severity: 'moderate',
  stage: 'acute', qWaves: false, chambers: 'none', pattern: 'none', extraLeads: 'none',
  artifact: 'none', noise: 0, seed: 1
};
var leads = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
var ids = {};
CASES.forEach(function (item) {
  if (ids[item.id]) throw new Error('duplicate id ' + item.id);
  ids[item.id] = 1;
  item.choices.forEach(function (ch) {
    if (ch[0] === item.answer && !item.traps) return;
  });
  if (!item.choices.some(function (ch) { return ch[0] === item.answer; })) {
    throw new Error(item.id + ' answer is not a choice');
  }
  var cfg = Object.assign({}, DEFAULTS, item.cfg);
  var result = EKG.generator.generate(cfg);
  var m = result.measurements;
  var beats = (result.schedule.complexes || []).filter(function (c) { return c.kind !== 'pvc'; });
  function st(lead) {
    if (!beats.length) return '';
    var d = result.leads[lead];
    var fs = result.fs;
    var vals = [];
    beats.forEach(function (b) {
      var j = Math.round((b.t + m.qrs / 1000 + 0.06) * fs);
      var b1 = Math.round((b.t - 0.06) * fs);
      var base = 0, n = 0;
      for (var k = b1 - 20; k < b1; k++) { if (k >= 0) { base += d[k]; n++; } }
      base = n ? base / n : 0;
      if (j >= 0 && j < d.length) vals.push((d[j] - base) * 10);
    });
    if (!vals.length) return '';
    return (vals.reduce(function (a, b) { return a + b; }, 0) / vals.length).toFixed(1);
  }
  console.log(item.id, 'HR', m.hr, 'QRS', m.qrs, 'QT', m.qt, 'QTc', m.qtc, 'axis', m.qrsAxis, 'beats', m.beatCount);
  if (item.layout === '12') console.log('  ST', leads.map(function (L) { return L + ':' + st(L); }).join(' '));
});
console.log('cases', CASES.length);
