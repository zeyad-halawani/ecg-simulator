/* ECG simulator UI. Classic script, no network, no modules. */
(function () {
  'use strict';

  var DEFAULTS = {
    rhythm: 'sinus', rate: 75, ectopy: 'none', avblock: 'none', blockRatio: 3,
    atrialRate: 82, escapeSite: 'junctional', escapeRate: 42, flutterConduction: 2,
    retrogradeP: 'before', vtOrigin: 'rv', avDissociation: false, axis: 'normal',
    ivcd: 'none', wpwType: 'a', pacing: 'none', pacerRate: 70, ischemia: 'none',
    severity: 'moderate', stage: 'acute', qWaves: false, chambers: 'none',
    pattern: 'none', extraLeads: 'none', artifact: 'none', looseLead: 'III',
    noise: 0.008, seed: 7
  };

  var GUIDE_STEPS = ['rate', 'rhythm', 'axis', 'pr', 'qrs', 'qt', 'st'];
  var STEP_I18N = { rate: 'stepRate', rhythm: 'stepRhythm', axis: 'stepAxis', pr: 'stepPr', qrs: 'stepQrs', qt: 'stepQt', st: 'stepSt' };
  var lastPaint = '';
  var STORE_KEY = 'ecg-sim-v1';
  var cache = {};
  var traceCtl = null;
  var timerHandle = 0;
  var lectHandle = 0;

  var state = {
    lang: 'en',
    zoom: 1,
    fit: false,
    calOn: false,
    calTimes: [1.15, 1.95],
    showNormal: false,
    guideOn: false,
    guideStep: 0,
    choice: null,
    revealed: false,
    filter: { cat: 'all', diff: 'all', status: 'all' },
    session: null,
    lab: { rate: 72, rhythm: 'sinus', cond: 'none', injury: 'none', sev: 'moderate', pat: 'none' },
    compare: 'st',
    paper: { speed: 25, gain: 10, filter: 'diagnostic' },
    headOpen: null,
    focusLead: null,
    place: { right: false, back: false, active: 'V1' },
    lecture: null
  };

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { results: {}, exams: [] };
      var o = JSON.parse(raw);
      o.results = o.results || {};
      o.exams = o.exams || [];
      return o;
    } catch (e) {
      return { results: {}, exams: [] };
    }
  }
  var store = loadStore();
  if (store.lang === 'ar' || store.lang === 'en') state.lang = store.lang;

  function saveStore() {
    store.lang = state.lang;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function t(key) {
    var pack = I18N[state.lang] || I18N.en;
    return pack[key] != null ? pack[key] : (I18N.en[key] != null ? I18N.en[key] : key);
  }

  function catName(id) {
    var c = CATS[id];
    return c ? c[state.lang] || c.en : id;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function caseById(id) {
    for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i];
    return null;
  }

  function generate(cfg) {
    var key = JSON.stringify(cfg);
    if (!cache[key]) {
      var merged = {};
      var k;
      for (k in DEFAULTS) merged[k] = DEFAULTS[k];
      for (k in cfg) merged[k] = cfg[k];
      cache[key] = EKG.generator.generate(merged);
    }
    return cache[key];
  }

  function normalCfg() {
    return { rhythm: 'sinus', rate: 72, seed: 3, noise: 0.008 };
  }

  function measure(result) {
    var m = result.measurements;
    var cs = (result.schedule.complexes || []).filter(function (c) { return c.pr; });
    var pr = null;
    var prVary = false;
    if (cs.length) {
      var prs = cs.map(function (c) { return c.pr * 1000; });
      var min = Math.min.apply(null, prs);
      var max = Math.max.apply(null, prs);
      prVary = (max - min) > 25;
      if (prVary) pr = Math.round(min) + '–' + Math.round(max);
      else {
        var sum = prs.reduce(function (a, b) { return a + b; }, 0);
        pr = Math.round(sum / prs.length);
      }
    }
    var axis = m.qrsAxis;
    var axisName = 'normal';
    if (axis <= -30 && axis >= -90) axisName = 'left';
    else if (axis > 90 && axis <= 180) axisName = 'right';
    else if (axis < -90) axisName = 'extreme';
    return {
      hr: m.hr, pr: pr, prVary: prVary, qrs: m.qrs, qt: m.qt, qtc: m.qtc,
      axis: axis, axisName: axisName, beats: m.beatCount || 0, dropped: m.droppedBeats || 0
    };
  }

  function axisLabel(name, deg) {
    var word = { normal: 'normal', left: 'left', right: 'right', extreme: 'extreme' }[name] || name;
    return word + ' (' + deg + '°)';
  }

  function record(id, correct) {
    var r = store.results[id] || { tries: 0, interval: 0, ease: 2.2 };
    r.tries += 1;
    r.last = correct ? 'right' : 'wrong';
    r.ts = Date.now();
    if (!correct) {
      r.interval = 0;
      r.due = Date.now();
    } else {
      r.interval = r.interval < 1 ? 1 : Math.min(90, Math.round(r.interval * (r.ease || 2.2)));
      r.due = Date.now() + r.interval * 86400000;
    }
    store.results[id] = r;
    saveStore();
  }

  function isDue(id) {
    var r = store.results[id];
    return !!(r && r.due && r.due <= Date.now());
  }

  function metaOf(item) {
    return (window.CASE_META && CASE_META[item.id]) || {};
  }

  function lastOf(id) {
    return (store.results[id] && store.results[id].last) || '';
  }

  function counts() {
    var right = 0, miss = 0, due = 0;
    CASES.forEach(function (c) {
      var l = lastOf(c.id);
      if (l === 'right') right += 1;
      if (l === 'wrong') miss += 1;
      if (isDue(c.id)) due += 1;
    });
    return { right: right, miss: miss, due: due, n: CASES.length };
  }

  function filtered() {
    return CASES.filter(function (c) {
      if (state.filter.cat !== 'all' && c.cat !== state.filter.cat) return false;
      if (state.filter.diff !== 'all' && c.diff !== state.filter.diff) return false;
      var l = lastOf(c.id);
      if (state.filter.status === 'new' && l) return false;
      if (state.filter.status === 'right' && l !== 'right') return false;
      if (state.filter.status === 'miss' && l !== 'wrong') return false;
      if (state.filter.status === 'due' && !isDue(c.id)) return false;
      return true;
    });
  }

  function go(hash) {
    if (location.hash !== hash) location.hash = hash;
    else render();
  }

  function stopTimer() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = 0; }
  }

  function setLang(lang) {
    state.lang = lang;
    saveStore();
    document.documentElement.lang = lang === 'ar' ? 'ar' : 'en';
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('brand');
    paintChrome();
    render();
  }

  function stopLect() {
    if (lectHandle) { clearInterval(lectHandle); lectHandle = 0; }
  }

  function headIsOpen() {
    if (state.headOpen == null) return window.innerWidth >= 800;
    return !!state.headOpen;
  }

  function paintChrome() {
    document.body.classList.toggle('lecture', currentRoute().name === 'lecture');
    document.getElementById('brandName').textContent = t('brand');
    document.getElementById('brandSub').textContent = t('brandSub');
    document.getElementById('btnLang').textContent = t('langBtn');
    document.getElementById('foot').innerHTML = '<b>' + esc(t('footer').split('.')[0]) + '.</b> ' + esc(t('footer').slice(t('footer').indexOf('.') + 1));
    var route = currentRoute();
    var tabs = [
      ['#/', 'tabCases', 'cases'],
      ['#/quiz', 'tabQuiz', 'quiz'],
      ['#/lab', 'tabLab', 'lab'],
      ['#/compare', 'tabCompare', 'compare'],
      ['#/read', 'tabRead', 'read'],
      ['#/progress', 'tabProgress', 'progress'],
      ['#/credits', 'tabCredits', 'credits']
    ];
    document.getElementById('nav').innerHTML = tabs.map(function (tab) {
      var on = route.name === tab[2] || (tab[2] === 'cases' && (route.name === 'cases' || route.name === 'case'));
      return '<button type="button" class="tab' + (on ? ' on' : '') + '" data-hash="' + tab[0] + '">' + esc(t(tab[1])) + '</button>';
    }).join('');
    document.getElementById('nav').querySelectorAll('.tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.session = null;
        stopTimer();
        go(btn.getAttribute('data-hash'));
      });
    });
  }

  function currentRoute() {
    var h = (location.hash || '#/').replace(/^#/, '');
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return { name: 'cases' };
    if (parts[0] === 'case' && parts[1]) return { name: 'case', id: parts[1] };
    if (parts[0] === 'quiz') return { name: 'quiz' };
    if (parts[0] === 'lab') return { name: 'lab' };
    if (parts[0] === 'compare') return { name: 'compare' };
    if (parts[0] === 'read') return { name: 'read' };
    if (parts[0] === 'progress') return { name: 'progress' };
    if (parts[0] === 'credits') return { name: 'credits' };
    if (parts[0] === 'exam') return { name: 'exam' };
    if (parts[0] === 'place') return { name: 'place', fault: parts[1] || '' };
    if (parts[0] === 'lecture') return { name: 'lecture', id: parts[1] || '' };
    return { name: 'cases' };
  }

  function render() {
    var y = window.scrollY;
    var paintKey = location.hash || '#/';
    stopTimer();
    stopLect();
    traceCtl = null;
    Calipers.clear();
    paintChrome();
    var route = currentRoute();
    if (paintKey !== lastPaint) {
      state.focusLead = null;
      if (route.name === 'case' || route.name === 'exam') {
        var cid = route.name === 'case' ? route.id : (state.session && state.session.ids[state.session.i]);
        var opened = cid && caseById(cid);
        state.fit = !opened || opened.layout !== 'strip';
        state.zoom = 1;
        state.paper = { speed: 25, gain: 10, filter: 'diagnostic' };
      } else if (route.name === 'lab') {
        state.fit = true;
        state.zoom = 1;
      }
    }
    var main = document.getElementById('main');
    if (route.name === 'case') renderCase(main, route.id);
    else if (route.name === 'quiz') renderQuiz(main);
    else if (route.name === 'exam') renderExam(main);
    else if (route.name === 'lab') renderLab(main);
    else if (route.name === 'compare') renderCompare(main);
    else if (route.name === 'read') renderRead(main);
    else if (route.name === 'progress') renderProgress(main);
    else if (route.name === 'credits') renderCredits(main);
    else if (route.name === 'place') renderPlace(main);
    else if (route.name === 'lecture') renderLecture(main);
    else renderHome(main);
    if (paintKey !== lastPaint) window.scrollTo(0, 0);
    else window.scrollTo(0, y);
    lastPaint = paintKey;
    maybeSplash();
  }

  function maybeSplash() {
    var old = document.getElementById('splash');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (store.splash) return;
    var d = document.createElement('div');
    d.className = 'splash';
    d.id = 'splash';
    d.innerHTML = '<div class="splash-box"><p class="ph-machine">' + esc(t('syntheticPill')) + '</p><h1>' + esc(t('splashTitle')) + '</h1><p>' + esc(t('splashBody')) + '</p><button type="button" class="btn solid" id="splashGo">' + esc(t('splashGo')) + '</button></div>';
    document.body.appendChild(d);
    document.getElementById('splashGo').addEventListener('click', function () {
      store.splash = 1;
      saveStore();
      if (d.parentNode) d.parentNode.removeChild(d);
    });
  }

  function chipFilters() {
    var cats = ['all'].concat(Object.keys(CATS));
    function row(label, key, values, labelfn) {
      return '<div class="filters"><span class="flab">' + esc(label) + '</span>' +
        values.map(function (v) {
          var on = state.filter[key] === v ? ' on' : '';
          return '<button type="button" class="chip' + on + '" data-f="' + key + '" data-v="' + esc(v) + '">' + esc(labelfn(v)) + '</button>';
        }).join('') + '</div>';
    }
    return row(t('filterCat'), 'cat', cats, function (v) { return v === 'all' ? t('all') : catName(v); }) +
      row(t('filterDiff'), 'diff', ['all', 'core', 'stretch'], function (v) { return t(v === 'all' ? 'all' : v); }) +
      row(t('filterStatus'), 'status', ['all', 'new', 'miss', 'right', 'due'], function (v) {
        return { all: t('all'), new: t('statusNew'), miss: t('statusMiss'), right: t('statusRight'), due: t('due') }[v];
      });
  }

  function renderHome(main) {
    var c = counts();
    var list = filtered();
    main.innerHTML =
      '<section class="hero"><h1>' + esc(t('heroTitle')) + '</h1><p>' + esc(t('heroBody')) + '</p>' +
      '<div class="stats"><span><b>' + c.n + '</b> ' + esc(t('statCases')) + '</span>' +
      '<span><b>' + c.right + '</b> ' + esc(t('statRight')) + '</span>' +
      '<span><b>' + c.miss + '</b> ' + esc(t('statMiss')) + '</span>' +
      '<span><b>' + c.due + '</b> ' + esc(t('statDue')) + '</span></div>' +
      '<div class="mrow"><button type="button" class="btn solid" id="btnRandom">' + esc(t('random')) + '</button>' +
      '<button type="button" class="btn" id="btnMiss">' + esc(t('reviewMiss')) + '</button>' +
      '<button type="button" class="btn" id="btnDue">' + esc(t('due')) + '</button></div>' +
      '<div class="mrow"><button type="button" class="btn" id="btnPlace">' + esc(t('openPlace')) + '</button>' +
      '<button type="button" class="btn" id="btnLecture">' + esc(t('openLecture')) + '</button></div></section>' +
      chipFilters() +
      '<div class="cards">' + (list.length ? list.map(cardHtml).join('') : '<p class="empty">' + esc(t('empty')) + '</p>') + '</div>';
    main.querySelectorAll('[data-f]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filter[btn.getAttribute('data-f')] = btn.getAttribute('data-v');
        render();
      });
    });
    main.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { openCase(btn.getAttribute('data-open'), null); });
    });
    document.getElementById('btnRandom').addEventListener('click', function () {
      var pool = CASES;
      openCase(pool[Math.floor(Math.random() * pool.length)].id, null);
    });
    document.getElementById('btnMiss').addEventListener('click', function () {
      state.filter = { cat: 'all', diff: 'all', status: 'miss' };
      render();
    });
    document.getElementById('btnDue').addEventListener('click', function () {
      state.filter = { cat: 'all', diff: 'all', status: 'due' };
      render();
    });
    document.getElementById('btnPlace').addEventListener('click', function () { go('#/place'); });
    document.getElementById('btnLecture').addEventListener('click', function () { enterLecture(CASES[0].id); });
  }

  function cardHtml(c) {
    var last = lastOf(c.id);
    var mark = last === 'right' ? 'ok' : (last === 'wrong' ? 'bad' : '');
    return '<button type="button" class="card" data-open="' + esc(c.id) + '">' +
      '<span class="mark ' + mark + '"></span>' +
      '<span class="card-body en"><b>' + esc(c.title) + '</b>' +
      '<small>' + esc(c.who) + '</small></span>' +
      '<span class="tags"><i>' + esc(catName(c.cat)) + '</i><i>' + esc(t(c.diff)) + '</i>' +
      '<i>' + esc(c.layout === '12' ? t('layout12') : t('layoutStrip')) + '</i></span></button>';
  }

  function openCase(id, session) {
    state.session = session;
    state.choice = null;
    state.revealed = false;
    state.guideOn = false;
    state.guideStep = 0;
    state.showNormal = false;
    state.zoom = 1;
    state.fit = false;
    if (session && session.mode === 'exam') go('#/exam');
    else go('#/case/' + id);
  }

  function renderCase(main, id) {
    var item = caseById(id);
    if (!item) { renderHome(main); return; }
    var exam = state.session && state.session.mode === 'exam';
    var practice = state.session && state.session.mode === 'practice';
    main.innerHTML = caseShell(item, exam, practice);
    bindCase(item, exam, practice);
    mountTrace(item, shown(item), traceOpts(item, {
      overlay: (!exam && state.showNormal) ? ECGAcquire.prepare(generate(normalCfg()), { filter: state.paper.filter }) : null,
      hiLeads: (!exam && state.guideOn) ? guideLeads(item) : [],
      hiTime: (!exam && state.guideOn) ? guideHi(generate(item.cfg)) : null
    }));
  }

  function traceOpts(item, extra) {
    var focused = state.focusLead;
    var opts = {
      layout: focused ? 'strip' : (item.layout === 'strip' ? 'strip' : '12'),
      leads: focused ? [focused] : (item.stripLeads || ['II']),
      speed: state.paper.speed,
      gain: state.paper.gain
    };
    var k;
    if (extra) for (k in extra) opts[k] = extra[k];
    if (focused) {
      opts.layout = 'strip';
      opts.leads = [focused];
    }
    return opts;
  }

  function pageLeads(item) {
    var extra = item.cfg && item.cfg.extraLeads;
    var chest = extra === 'right' ? ['V1', 'V2', 'V3', 'V4R', 'V5R', 'V6R']
      : extra === 'posterior' ? ['V1', 'V2', 'V3', 'V7', 'V8', 'V9']
      : ['V1', 'V2', 'V3', 'V4', 'V5', 'V6'];
    if (item.layout === 'strip') return item.stripLeads || ['II'];
    return ['I', 'II', 'III', 'aVR', 'aVL', 'aVF'].concat(chest);
  }

  function leadPicks(item) {
    if (item.layout !== '12') return '';
    return '<div class="lead-picks" aria-label="' + esc(t('focusAll')) + '">' + pageLeads(item).map(function (name) {
      return '<button type="button" class="btn sm lead-pick' + (state.focusLead === name ? ' on' : '') + '" data-focus="' + esc(name) + '">' + esc(name) + '</button>';
    }).join('') + '</div>';
  }

  function placeFault(item) {
    if (item.id === 'lara') return 'arms';
    if (item.id === 'chestswap') return 'swap';
    if (item.id === 'loose') return 'loose';
    if (item.id === 'rvinf') return 'right';
    if (item.id === 'posterior') return 'back';
    return '';
  }

  function caseShell(item, exam, practice) {
    var banner = '';
    if (practice) banner = '<p class="session-bar">' + esc(t('qOf')) + ' ' + (state.session.i + 1) + ' / ' + state.session.ids.length + '</p>';
    return banner +
      '<p class="backline"><button type="button" class="link" id="btnBack">' + esc(t('back')) + '</button></p>' +
      '<h1 class="case-title en">' + esc(item.title) + '</h1>' +
      '<div class="tags bare"><i>' + esc(catName(item.cat)) + '</i><i>' + esc(t(item.diff)) + '</i><i>' +
      esc(item.layout === '12' ? t('layout12') : t('layoutStrip')) + '</i></div>' +
      '<div class="trace-panel">' + printHead(item) +
      '<div class="trace-tools">' +
      '<button type="button" class="btn" id="zoomOut" aria-label="' + esc(t('zoomOut')) + '">−</button>' +
      '<button type="button" class="btn" id="zoomFit">' + esc(t('zoomFit')) + '</button>' +
      '<button type="button" class="btn" id="zoomIn" aria-label="' + esc(t('zoomIn')) + '">+</button>' +
      '<button type="button" class="btn' + (state.calOn ? ' on' : '') + '" id="btnCal">' + esc(state.calOn ? t('calHide') : t('cal')) + '</button>' +
      (exam ? '' :
        '<button type="button" class="btn' + (state.showNormal ? ' on' : '') + '" id="btnNorm">' + esc(state.showNormal ? t('normalHide') : t('normalShow')) + '</button>' +
        '<button type="button" class="btn' + (state.guideOn ? ' on' : '') + '" id="btnGuide">' + esc(state.guideOn ? t('guideHide') : t('guide')) + '</button>' +
        '<button type="button" class="btn" id="btnPrint">' + esc(t('print')) + '</button>' +
        '<button type="button" class="btn" id="btnLectCase">' + esc(t('openLecture')) + '</button>') +
      '</div>' + paperControls() + leadPicks(item) +
      (state.focusLead ? '<p class="focusline en"><b>' + esc(state.focusLead) + '</b> ' + esc(t('focusHint')) + ' <button type="button" class="btn sm" id="clearFocus">' + esc(t('focusAll')) + '</button></p>' : '') +
      '<div class="trace-scroll" id="traceScroll"><div class="trace-stage" id="traceStage"></div></div>' +
      '<p class="calread" id="calRead">' + esc(t('calRead')) + '</p>' +
      guideHtml(item) +
      '</div>' + worksheet(item) +
      '<article class="vignette en"><h2>' + esc(t('vignette')) + '</h2>' +
      '<p><b>' + esc(item.who) + '</b></p><p>' + esc(item.complaint) + '</p><p class="vitals">' + esc(item.vitals) + '</p></article>' +
      '<fieldset class="ask en"><legend>' + esc(item.ask) + '</legend>' +
      item.choices.map(function (ch) {
        var cls = 'choice';
        if (state.choice === ch[0]) cls += ' pick';
        if (state.revealed && ch[0] === item.answer) cls += ' good';
        if (state.revealed && state.choice === ch[0] && ch[0] !== item.answer) cls += ' bad';
        return '<button type="button" class="' + cls + '" data-choice="' + esc(ch[0]) + '" ' +
          (state.revealed ? 'disabled' : '') + '>' + esc(ch[1]) + '</button>';
      }).join('') +
      '<p class="need" id="need" hidden>' + esc(t('pick')) + '</p>' +
      (state.revealed ? '' : '<button type="button" class="btn solid big" id="btnCheck">' + esc(t('check')) + '</button>') +
      '</fieldset>' +
      (state.revealed ? feedbackHtml(item) : '') +
      (practice && state.revealed ? '<button type="button" class="btn solid big" id="btnNext">' + esc(t('guideNext')) + '</button>' : '');
  }

  function guideHtml(item) {
    if (!state.guideOn) return '';
    var step = GUIDE_STEPS[state.guideStep];
    return '<div class="guide en"><p class="guide-k">' + esc(t(STEP_I18N[step])) + ' · ' + (state.guideStep + 1) + '/' + GUIDE_STEPS.length + '</p>' +
      '<p>' + esc(guideCopy(step, item)) + '</p>' +
      '<div class="mrow"><button type="button" class="btn" id="gBack"' + (state.guideStep === 0 ? ' disabled' : '') + '>' + esc(t('guideBack')) + '</button>' +
      '<button type="button" class="btn solid" id="gNext">' + esc(state.guideStep === GUIDE_STEPS.length - 1 ? t('guideHide') : t('guideNext')) + '</button></div></div>';
  }

  function guideCopy(step, item) {
    var result = generate(item.cfg);
    var m = measure(result);
    if (!m.beats && (step === 'rate' || step === 'pr' || step === 'qrs' || step === 'qt')) {
      return 'There is no organised QRS. Say so, then decide if this is a cardiac arrest rhythm.';
    }
    if (step === 'rate') return 'Paper speed is ' + state.paper.speed + ' mm/s, so one small square is ' + Math.round(1000 / state.paper.speed) + ' ms and one large square is ' + Math.round(5000 / state.paper.speed) + ' ms. This model’s ventricular rate is about ' + m.hr + ' bpm. Check it with the calipers.';
    if (step === 'rhythm') return item.rhythmText + ' Look for a P wave, and whether every P conducts.';
    if (step === 'axis') {
      if (item.layout === 'strip') return 'Axis needs lead I and aVF together. Do not invent an axis from a single rhythm strip. Open a 12-lead when the axis would change the decision.';
      return 'Lead I and aVF. Both upright is a normal axis. The model axis here is ' + axisLabel(m.axisName, m.axis) + '.';
    }
    if (step === 'pr') {
      if (m.pr == null) return 'There is no stable PR to report. That itself is a finding: fibrillation, flutter, a ventricular rhythm, or complete block.';
      if (m.prVary) return 'The PR is changing (' + m.pr + ' ms). Watch it walk out, and see whether a QRS is then dropped.';
      return 'PR is about ' + m.pr + ' ms from P onset to QRS onset. Normal is 120–200 ms. Short suggests pre-excitation. Long suggests first-degree block.';
    }
    if (step === 'qrs') return 'QRS is about ' + m.qrs + ' ms. Under 120 ms is narrow. A wide QRS is a bundle branch, a ventricular beat, or hyperkalaemia until you decide which.';
    if (step === 'qt') return 'Model QT is about ' + m.qt + ' ms and Bazett QTc about ' + m.qtc + ' ms. Measure in lead II or V5. Ignore QTc if the rate is very fast or the QRS is wide.';
    return item.morph;
  }

  function guideLeads(item) {
    var step = GUIDE_STEPS[state.guideStep];
    if (step === 'axis' && item.layout === '12') return ['I', 'aVF'];
    if (step === 'st') return item.leads || [];
    return [];
  }

  function guideHi(result) {
    var step = GUIDE_STEPS[state.guideStep];
    var cs = (result.schedule.complexes || []).filter(function (c) { return c.t > 0.45 && c.t < 8; });
    if (!cs.length) return null;
    var c = cs[0];
    var qrs = result.measurements.qrs / 1000;
    var qt = result.measurements.qt / 1000;
    if (step === 'rate' && cs.length > 1) return { t0: cs[0].t, t1: cs[1].t };
    if (step === 'pr' && c.pr) return { t0: c.t - c.pr, t1: c.t };
    if (step === 'qrs') return { t0: c.t, t1: c.t + qrs };
    if (step === 'qt') return { t0: c.t, t1: c.t + qt };
    if (step === 'rhythm') {
      var ps = (result.schedule.pWaves || []).filter(function (p) { return p.t > 0.3 && p.t < 8; });
      if (ps.length) return { t0: ps[0].t, t1: ps[0].t + 0.1 };
    }
    return null;
  }

  function feedbackHtml(item) {
    var ok = state.choice === item.answer;
    var result = generate(item.cfg);
    var m = measure(result);
    var correctText = '';
    item.choices.forEach(function (ch) { if (ch[0] === item.answer) correctText = ch[1]; });
    var trap = (!ok && item.traps && item.traps[state.choice]) ? '<p><b>' + esc(t('why')) + '.</b> ' + esc(item.traps[state.choice]) + '</p>' : '';
    var axisText = item.layout === '12' ? axisLabel(m.axisName, m.axis) : '—';
    if (item.cfg && item.cfg.artifact === 'la_ra_reversal') axisText = 'Do not report it. Lead I is inverted, so repeat the page first.';
    if (item.swap) axisText = 'Limb leads are a normal axis. The chest leads are mirrored by the cable error.';
    var sys = m.beats ? (
      row(t('rate'), m.hr + ' bpm') +
      row(t('rhythm'), item.rhythmText) +
      row(t('axis'), axisText) +
      row(t('pr'), m.pr == null ? '—' : (m.pr + ' ms' + (m.prVary ? ' (' + t('varyPr') + ')' : ''))) +
      row(t('qrs'), m.qrs + ' ms') +
      row(t('qt'), m.qt + ' / ' + m.qtc + ' ms')
    ) : '<p>' + esc(t('noBeat')) + '</p>';
    var caveat = (m.beats && (m.hr >= 140 || m.qrs >= 120)) ? '<p class="caveat">' + esc(t('qtcCaveat')) + '</p>' : '';
    return '<section class="feedback ' + (ok ? 'good' : 'bad') + ' en">' +
      '<h2>' + esc(ok ? t('correct') : t('incorrect')) + '</h2>' +
      '<p class="answerline"><b>' + esc(t('answerIs')) + ':</b> ' + esc(correctText) + '</p>' +
      '<p>' + esc(item.explain) + '</p>' + trap +
      '<h3>' + esc(t('systematic')) + '</h3><div class="sys">' + sys + '</div>' +
      row(t('morph'), item.morph) + caveat +
      '<p class="modelnote">' + esc(t('modelNote')) + '</p>' +
      (function () {
        var meta = metaOf(item);
        var bits = '';
        if (meta.machine) {
          bits += '<p class="machine"><b>' + esc(t('machineWarn')) + ':</b> ' + esc(meta.machine) +
            (meta.machineOk ? '' : ' This computer sentence is not the diagnosis.') + '</p>';
        }
        if (meta.cite) bits += '<p class="cite"><b>' + esc(t('guideline')) + '.</b> ' + esc(meta.cite) + '</p>';
        return bits;
      })() +
      '<h3>' + esc(t('teaching')) + '</h3><ul>' + item.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' +
      (placeFault(item) ? '<p><button type="button" class="btn" id="btnFromCase" data-place="' + esc(placeFault(item)) + '">' + esc(t('seePlace')) + '</button></p>' : '') +
      '<div class="next ' + item.next + '"><b>' + esc(t('next')) + ' · ' + esc(t(item.next)) + '</b><p>' + esc(item.nextText) + '</p></div>' +
      '</section>';
  }

  function row(k, v) {
    return '<div class="sysrow"><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>';
  }

  function paperControls() {
    function seg(kind, values, current) {
      return '<div class="seg">' + values.map(function (v) {
        var on = String(current) === String(v.id) ? ' on' : '';
        return '<button type="button" class="btn sm' + on + '" data-paper="' + kind + '" data-val="' + v.id + '">' + esc(v.label) + '</button>';
      }).join('') + '</div>';
    }
    return '<div class="paper-ctrls">' +
      seg('speed', [{ id: 25, label: '25 mm/s' }, { id: 50, label: '50 mm/s' }], state.paper.speed) +
      seg('gain', [{ id: 5, label: '5' }, { id: 10, label: '10' }, { id: 20, label: '20 mm/mV' }], state.paper.gain) +
      seg('filter', [{ id: 'diagnostic', label: t('filtDiag') }, { id: 'monitor', label: t('filtMon') }, { id: 'notch', label: t('filtNotch') }], state.paper.filter) +
      '</div>';
  }

  function printHead(item) {
    var meta = metaOf(item);
    var filt = state.paper.filter === 'monitor' ? '0.5–40 Hz' : state.paper.filter === 'notch' ? 'notch 50 Hz' : '0.05–150 Hz';
    var shut = headIsOpen() ? '' : ' shut';
    return '<div class="ph-bar"><button type="button" class="btn sm" id="phToggle">' + esc(headIsOpen() ? t('headHide') : t('headShow')) + '</button></div>' +
      '<div class="printhead en' + shut + '"><div class="ph-top"><b>' + esc(t('syntheticPill')) + '</b><span>FM clinic · Medina</span><span>' + esc(meta.mrn || '') + '</span></div>' +
      '<div>' + esc(item.who) + ' · 1 Dec 2026 · not a real patient</div>' +
      '<div class="ph-set">' + state.paper.speed + ' mm/s · ' + state.paper.gain + ' mm/mV · ' + filt + '</div>' +
      '<p class="ph-machine"><b>' + esc(t('machineWarn')) + '.</b> ' + esc(meta.machine || 'Unconfirmed.') + '</p></div>';
  }

  function worksheet(item) {
    var lines = ['Rate', 'Rhythm', 'Axis (I and aVF)', 'PR', 'QRS', 'QT, and is the rate regular?', 'ST-T and which leads', 'Technical quality (leads, tremor, mains)', 'Your impression', 'Plan: clinic, urgent referral, or ambulance'];
    return '<section class="worksheet en"><h2>' + esc(t('sheetTitle')) + '</h2><p>' + esc(item.title) + ' · ' + esc(item.who) + '</p><ol>' +
      lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') +
      '</ol><p>Synthetic teaching sheet. Not a patient record and not for the notes of a real person.</p></section>';
  }

  function shown(item) {
    return ECGAcquire.prepare(generate(item.cfg), {
      mains: item.mains || 0,
      filter: state.paper.filter,
      swap: item.swap || ''
    });
  }

  function bindCase(item, exam, practice) {
    document.getElementById('btnBack').addEventListener('click', function () {
      state.session = null;
      go('#/');
    });
    document.getElementById('zoomIn').addEventListener('click', function () { state.fit = false; state.zoom = Math.min(2.8, state.zoom * 1.25); layoutTrace(); });
    document.getElementById('zoomOut').addEventListener('click', function () { state.fit = false; state.zoom = Math.max(0.55, state.zoom / 1.25); layoutTrace(); });
    document.getElementById('zoomFit').addEventListener('click', function () { state.fit = true; state.zoom = 1; layoutTrace(); });
    document.getElementById('btnCal').addEventListener('click', function () { state.calOn = !state.calOn; render(); });
    document.querySelectorAll('[data-paper]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-paper');
        var val = btn.getAttribute('data-val');
        state.paper[key] = key === 'filter' ? val : Number(val);
        render();
      });
    });
    var printBtn = document.getElementById('btnPrint');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    var norm = document.getElementById('btnNorm');
    if (norm) norm.addEventListener('click', function () { state.showNormal = !state.showNormal; render(); });
    var guide = document.getElementById('btnGuide');
    if (guide) guide.addEventListener('click', function () { state.guideOn = !state.guideOn; state.guideStep = 0; render(); });
    var gNext = document.getElementById('gNext');
    if (gNext) gNext.addEventListener('click', function () {
      if (state.guideStep >= GUIDE_STEPS.length - 1) { state.guideOn = false; }
      else state.guideStep += 1;
      render();
    });
    var gBack = document.getElementById('gBack');
    if (gBack) gBack.addEventListener('click', function () { state.guideStep = Math.max(0, state.guideStep - 1); render(); });
    document.querySelectorAll('[data-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.revealed) return;
        state.choice = btn.getAttribute('data-choice');
        document.querySelectorAll('[data-choice]').forEach(function (b) { b.classList.toggle('pick', b === btn); });
      });
    });
    var check = document.getElementById('btnCheck');
    if (check) check.addEventListener('click', function () {
      if (!state.choice) { document.getElementById('need').hidden = false; return; }
      state.revealed = true;
      record(item.id, state.choice === item.answer);
      render();
      var fb = document.querySelector('.feedback');
      if (fb && fb.scrollIntoView) fb.scrollIntoView(true);
    });
    var next = document.getElementById('btnNext');
    if (next) next.addEventListener('click', function () { advanceSession(); });
    var lectCase = document.getElementById('btnLectCase');
    if (lectCase) lectCase.addEventListener('click', function () { enterLecture(item.id); });
    var fromCase = document.getElementById('btnFromCase');
    if (fromCase) fromCase.addEventListener('click', function () { go('#/place/' + fromCase.getAttribute('data-place')); });
    bindHead();
    bindFocus();
    bindPinch();
  }

  function bindHead() {
    var b = document.getElementById('phToggle');
    if (!b) return;
    b.addEventListener('click', function () {
      state.headOpen = !headIsOpen();
      render();
    });
  }

  function bindFocus() {
    document.querySelectorAll('[data-focus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-focus');
        state.focusLead = state.focusLead === name ? null : name;
        state.fit = !state.focusLead;
        state.zoom = 1;
        render();
      });
    });
    var clear = document.getElementById('clearFocus');
    if (clear) clear.addEventListener('click', function () {
      state.focusLead = null;
      state.fit = true;
      state.zoom = 1;
      render();
    });
  }

  function advanceSession() {
    var s = state.session;
    if (!s) { go('#/'); return; }
    s.i += 1;
    if (s.i >= s.ids.length) {
      if (s.mode === 'exam') { go('#/exam'); return; }
      state.session = null;
      go('#/progress');
      return;
    }
    state.choice = null;
    state.revealed = false;
    state.guideOn = false;
    if (s.mode === 'exam') {
      s.deadline = Date.now() + 60000;
      go('#/exam');
    } else go('#/case/' + s.ids[s.i]);
  }

  function renderQuiz(main) {
    var missed = CASES.filter(function (c) { return lastOf(c.id) === 'wrong'; });
    main.innerHTML = '<h1>' + esc(t('quizTitle')) + '</h1><p class="lead">' + esc(t('quizLead')) + '</p>' +
      '<div class="mrow col">' +
      '<button type="button" class="btn solid big" id="bPr">' + esc(t('practice')) + '</button>' +
      '<button type="button" class="btn big" id="bMiss"' + (missed.length ? '' : ' disabled') + '>' + esc(t('practiceMiss')) + ' (' + missed.length + ')</button>' +
      '<button type="button" class="btn big" id="bEx">' + esc(t('exam')) + '</button></div>' +
      '<p class="modelnote">' + esc(t('examNote')) + '</p>';
    document.getElementById('bPr').addEventListener('click', function () { startSession('practice', shuffle(CASES.map(function (c) { return c.id; })).slice(0, 8)); });
    document.getElementById('bMiss').addEventListener('click', function () {
      if (!missed.length) return;
      startSession('practice', shuffle(missed.map(function (c) { return c.id; })));
    });
    document.getElementById('bEx').addEventListener('click', function () { startSession('exam', shuffle(CASES.map(function (c) { return c.id; })).slice(0, 8)); });
  }

  function startSession(mode, ids) {
    state.session = { mode: mode, ids: ids, i: 0, answers: [], deadline: Date.now() + 60000 };
    state.choice = null;
    state.revealed = false;
    state.guideOn = false;
    state.showNormal = false;
    if (mode === 'exam') go('#/exam');
    else go('#/case/' + ids[0]);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function renderExam(main) {
    var s = state.session;
    if (!s || s.mode !== 'exam') { go('#/quiz'); return; }
    if (s.i >= s.ids.length) { renderExamDone(main, s); return; }
    var item = caseById(s.ids[s.i]);
    main.innerHTML =
      '<p class="session-bar"><span>' + esc(t('qOf')) + ' ' + (s.i + 1) + ' / ' + s.ids.length + '</span>' +
      '<span id="timer">' + esc(t('time')) + ' 60</span></p>' +
      '<h1 class="case-title en">' + esc(item.title) + '</h1>' +
      '<div class="trace-panel">' + printHead(item) + '<div class="trace-tools">' +
      '<button type="button" class="btn" id="zoomOut">−</button>' +
      '<button type="button" class="btn" id="zoomFit">' + esc(t('zoomFit')) + '</button>' +
      '<button type="button" class="btn" id="zoomIn">+</button>' +
      '<button type="button" class="btn' + (state.calOn ? ' on' : '') + '" id="btnCal">' + esc(state.calOn ? t('calHide') : t('cal')) + '</button>' +
      '</div>' + paperControls() + leadPicks(item) +
      (state.focusLead ? '<p class="focusline en"><b>' + esc(state.focusLead) + '</b> ' + esc(t('focusHint')) + ' <button type="button" class="btn sm" id="clearFocus">' + esc(t('focusAll')) + '</button></p>' : '') +
      '<div class="trace-scroll" id="traceScroll"><div class="trace-stage" id="traceStage"></div></div>' +
      '<p class="calread" id="calRead">' + esc(t('calRead')) + '</p></div>' +
      '<article class="vignette en"><p><b>' + esc(item.who) + '</b> ' + esc(item.complaint) + '</p><p class="vitals">' + esc(item.vitals) + '</p></article>' +
      '<fieldset class="ask en"><legend>' + esc(item.ask) + '</legend>' +
      item.choices.map(function (ch) {
        return '<button type="button" class="choice" data-choice="' + esc(ch[0]) + '">' + esc(ch[1]) + '</button>';
      }).join('') +
      '<div class="mrow"><button type="button" class="btn solid big" id="btnLock">' + esc(t('check')) + '</button>' +
      '<button type="button" class="btn" id="btnSkip">' + esc(t('skip')) + '</button></div></fieldset>';
    mountTrace(item, shown(item), traceOpts(item));
    document.getElementById('zoomIn').addEventListener('click', function () { state.fit = false; state.zoom = Math.min(2.8, state.zoom * 1.25); layoutTrace(); });
    document.getElementById('zoomOut').addEventListener('click', function () { state.fit = false; state.zoom = Math.max(0.55, state.zoom / 1.25); layoutTrace(); });
    document.getElementById('zoomFit').addEventListener('click', function () { state.fit = true; layoutTrace(); });
    document.getElementById('btnCal').addEventListener('click', function () { state.calOn = !state.calOn; render(); });
    document.querySelectorAll('[data-paper]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-paper');
        var val = btn.getAttribute('data-val');
        state.paper[key] = key === 'filter' ? val : Number(val);
        render();
      });
    });
    document.querySelectorAll('[data-choice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.choice = btn.getAttribute('data-choice');
        document.querySelectorAll('[data-choice]').forEach(function (b) { b.classList.toggle('pick', b === btn); });
      });
    });
    document.getElementById('btnLock').addEventListener('click', function () { lockExam(item, false); });
    document.getElementById('btnSkip').addEventListener('click', function () { lockExam(item, true); });
    bindHead();
    bindFocus();
    bindPinch();
    stopTimer();
    timerHandle = setInterval(function () {
      var left = Math.max(0, Math.ceil((s.deadline - Date.now()) / 1000));
      var el = document.getElementById('timer');
      if (el) el.textContent = t('time') + ' ' + left;
      if (left <= 0) lockExam(item, true);
    }, 250);
  }

  function lockExam(item, blank) {
    if (!state.session || state.session.locked) return;
    state.session.locked = true;
    stopTimer();
    var choice = blank ? null : state.choice;
    var ok = choice === item.answer;
    record(item.id, ok);
    state.session.answers.push({ id: item.id, choice: choice, ok: ok });
    state.choice = null;
    state.focusLead = null;
    state.session.i += 1;
    state.session.locked = false;
    state.session.deadline = Date.now() + 60000;
    render();
  }

  function renderExamDone(main, s) {
    var score = s.answers.filter(function (a) { return a.ok; }).length;
    if (!s.scored) {
      s.scored = true;
      store.exams.push({ ts: Date.now(), score: score, total: s.answers.length });
      saveStore();
    }
    main.innerHTML = '<h1>' + esc(t('examDone')) + '</h1><p class="score">' + esc(t('score')) + ' <b>' + score + '</b> / ' + s.answers.length + '</p>' +
      '<ul class="review">' + s.answers.map(function (a) {
        var item = caseById(a.id);
        return '<li class="' + (a.ok ? 'good' : 'bad') + '"><span class="en">' + esc(item.title) + '</span> ' +
          '<button type="button" class="link" data-open="' + esc(a.id) + '">' + esc(t('openReview')) + '</button></li>';
      }).join('') + '</ul>' +
      '<button type="button" class="btn solid" id="btnAgain">' + esc(t('again')) + '</button>';
    main.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.session = null; go('#/case/' + btn.getAttribute('data-open')); });
    });
    document.getElementById('btnAgain').addEventListener('click', function () { state.session = null; go('#/quiz'); });
  }

  function renderLab(main) {
    var p = state.lab;
    main.innerHTML = '<h1>' + esc(t('labTitle')) + '</h1><p class="lead">' + esc(t('labLead')) + '</p>' +
      '<div class="labgrid">' +
      slider(t('labRate'), 'rate', p.rate, 40, 180, 1) +
      select(t('labRhythm'), 'rhythm', p.rhythm, [['sinus', 'Sinus'], ['afib', 'Atrial fibrillation'], ['flutter', 'Atrial flutter 2:1'], ['svt', 'SVT'], ['vt', 'Ventricular tachycardia'], ['vf', 'Ventricular fibrillation']]) +
      select(t('labCond'), 'cond', p.cond, [['none', 'Normal'], ['rbbb', 'RBBB'], ['lbbb', 'LBBB'], ['lafb', 'LAFB'], ['wpw', 'WPW']]) +
      select(t('labInjury'), 'injury', p.injury, [['none', 'None'], ['inferior', 'Inferior'], ['anterior', 'Extensive anterior']]) +
      select(t('labSev'), 'sev', p.sev, [['subtle', 'Subtle'], ['moderate', 'Moderate'], ['marked', 'Marked'], ['tombstone', 'Tombstone']]) +
      select(t('labPat'), 'pat', p.pat, [['none', 'None'], ['hyperk_mild', 'K+ peaked T'], ['hyperk_moderate', 'K+ flat P, wide QRS'], ['hyperk_severe', 'K+ sine wave'], ['lqts', 'Long QT'], ['early_repol', 'Early repolarisation'], ['pericarditis', 'Pericarditis'], ['lvh', 'LVH with strain']]) +
      '</div><p class="modelnote">' + esc(t('labHint')) + '</p>' +
      '<div class="trace-panel"><div class="trace-tools">' +
      '<button type="button" class="btn" id="zoomOut">−</button><button type="button" class="btn" id="zoomFit">' + esc(t('zoomFit')) + '</button>' +
      '<button type="button" class="btn" id="zoomIn">+</button>' +
      '<button type="button" class="btn' + (state.calOn ? ' on' : '') + '" id="btnCal">' + esc(state.calOn ? t('calHide') : t('cal')) + '</button></div>' +
      '<div class="trace-scroll" id="traceScroll"><div class="trace-stage" id="traceStage"></div></div>' +
      '<p class="calread" id="calRead"></p><div id="labMeas" class="en"></div></div>';
    main.querySelectorAll('[data-lab]').forEach(function (el) {
      function onLab() {
        var key = el.getAttribute('data-lab');
        state.lab[key] = el.type === 'range' ? Number(el.value) : el.value;
        var out = document.getElementById('out-' + key);
        if (out) out.textContent = state.lab[key];
        drawLab();
      }
      el.addEventListener('input', onLab);
      el.addEventListener('change', onLab);
    });
    document.getElementById('zoomIn').addEventListener('click', function () { state.fit = false; state.zoom = Math.min(2.8, state.zoom * 1.25); layoutTrace(); });
    document.getElementById('zoomOut').addEventListener('click', function () { state.fit = false; state.zoom = Math.max(0.55, state.zoom / 1.25); layoutTrace(); });
    document.getElementById('zoomFit').addEventListener('click', function () { state.fit = true; layoutTrace(); });
    document.getElementById('btnCal').addEventListener('click', function () { state.calOn = !state.calOn; render(); });
    drawLab();
    bindPinch();
  }

  function slider(label, key, value, min, max, step) {
    return '<label class="ctl"><span>' + esc(label) + ' <b id="out-' + key + '">' + value + '</b></span>' +
      '<input data-lab="' + key + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"></label>';
  }
  function select(label, key, value, options) {
    return '<label class="ctl"><span>' + esc(label) + '</span><select data-lab="' + key + '">' +
      options.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === value ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') +
      '</select></label>';
  }

  function labCfg() {
    var p = state.lab;
    var cfg = { rate: p.rate, seed: 7, noise: 0.008 };
    if (p.rhythm === 'afib') cfg.rhythm = 'afib';
    else if (p.rhythm === 'flutter') { cfg.rhythm = 'aflutter'; cfg.flutterConduction = 2; }
    else if (p.rhythm === 'svt') cfg.rhythm = 'svt';
    else if (p.rhythm === 'vt') { cfg.rhythm = 'vtach'; cfg.vtOrigin = 'rv'; }
    else if (p.rhythm === 'vf') cfg.rhythm = 'vfib';
    else if (p.rate < 55) cfg.rhythm = 'sinus_brady';
    else if (p.rate > 105) cfg.rhythm = 'sinus_tach';
    else cfg.rhythm = 'sinus';
    if (p.cond === 'wpw') { cfg.ivcd = 'wpw'; cfg.prInterval = 95; cfg.wpwType = 'a'; }
    else if (p.cond === 'lafb') { cfg.ivcd = 'lafb'; cfg.axis = 'lad'; }
    else if (p.cond !== 'none') cfg.ivcd = p.cond;
    if (p.injury === 'inferior') { cfg.ischemia = 'inferior'; cfg.severity = p.sev; cfg.stage = 'acute'; }
    if (p.injury === 'anterior') { cfg.ischemia = 'extensive_anterior'; cfg.severity = p.sev; cfg.stage = 'acute'; }
    if (p.pat === 'lvh') cfg.chambers = 'lvh_strain';
    else if (p.pat !== 'none') cfg.pattern = p.pat;
    return cfg;
  }

  function drawLab() {
    var result = generate(labCfg());
    mountTrace({ layout: '12', stripLeads: ['II'] }, result, { layout: '12', rhythmTag: 'II' });
    var m = measure(result);
    var box = document.getElementById('labMeas');
    if (!box) return;
    if (!m.beats) box.innerHTML = '<p>' + esc(t('noBeat')) + '</p>';
    else box.innerHTML = '<div class="sys">' + row(t('rate'), m.hr + ' bpm') + row(t('axis'), axisLabel(m.axisName, m.axis)) +
      row(t('pr'), m.pr == null ? '—' : m.pr + ' ms') + row(t('qrs'), m.qrs + ' ms') + row(t('qt'), m.qt + ' / ' + m.qtc) + '</div>';
  }

  function renderCompare(main) {
    var sets = COMPARE;
    main.innerHTML = '<h1>' + esc(t('cmpTitle')) + '</h1><p class="lead">' + esc(t('cmpLead')) + '</p>' +
      '<div class="filters">' + sets.map(function (s) {
        return '<button type="button" class="chip' + (state.compare === s.id ? ' on' : '') + '" data-set="' + s.id + '">' + esc(s.title.split(':')[0]) + '</button>';
      }).join('') + '</div>' +
      '<div id="cmp"></div>';
    main.querySelectorAll('[data-set]').forEach(function (btn) {
      btn.addEventListener('click', function () { state.compare = btn.getAttribute('data-set'); render(); });
    });
    var set = sets.filter(function (s) { return s.id === state.compare; })[0] || sets[0];
    var host = document.getElementById('cmp');
    host.innerHTML = '<p class="en">' + esc(set.blurb) + '</p>' + set.panels.map(function (panel, i) {
      return '<article class="cmp"><h2 class="en">' + esc(panel.label) + '</h2>' +
        '<div class="trace-scroll short"><div class="trace-stage" id="cmp' + i + '"></div></div>' +
        '<ul class="en">' + panel.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></article>';
    }).join('');
    set.panels.forEach(function (panel, i) {
      var result = generate(panel.cfg);
      var layout = panel.layout || 'stack';
      var built = ECGRender.build(result, {
        layout: layout,
        leads: panel.leads || ['II', 'aVL', 'V2', 'V5'],
        seconds: 4,
        tStart: 1.05
      });
      var stage = document.getElementById('cmp' + i);
      stage.appendChild(built.svg);
      var sc = stage.parentElement;
      var px = Math.max((sc.clientWidth - 4) / built.mmW, window.innerWidth < 800 ? 2.3 : 2.6);
      built.svg.style.width = (built.mmW * px) + 'px';
    });
  }

  function renderRead(main) {
    var steps = [
      ['0. ' + t('readPlaceTitle'), t('readPlaceBody')],
      ['1. Is this ECG usable?', 'Confirm the name if you have one, the paper speed (25 mm/s) and the gain (10 mm/mV). Look at the calibration pulse: it should be 2 large squares tall. A wandering baseline or a disconnected lead is not a diagnosis.'],
      ['2. Rate', 'On a rhythm strip, 300 divided by the number of large squares between R waves. Or count QRS complexes in 10 seconds and multiply by 6. Use the calipers and read the milliseconds.'],
      ['3. Rhythm', 'Is there a P before every QRS and a QRS after every P? Are the P waves the same shape? Is the R-R regular? No P waves plus irregular means atrial fibrillation. A sawtooth near 300/min means flutter.'],
      ['4. Axis', 'Look at lead I and aVF. Both positive: normal. I positive and aVF negative: left axis (think left anterior fascicular block if the QRS is narrow). I negative and aVF positive: right axis.'],
      ['5. Intervals', 'PR 120–200 ms. QRS under 120 ms. QT from QRS onset to T offset in II or V5, then correct for rate only if the rhythm is regular and the QRS is narrow. A short PR with a delta wave is pre-excitation.'],
      ['6. Shape, territory, electrolytes', 'Name the leads. ST elevation in II, III and aVF with depression in aVL is inferior. Chest-lead elevation is anterior. Peaked T waves with a flat P wave are potassium until proved otherwise. A wide negative V1 is LBBB; a terminal R′ in V1 with a wide S in V6 is RBBB.'],
      ['7. The person in front of you', 'The same ST segment is a different decision in a sweating 59-year-old and a well 22-year-old. Read the vignette. Do not treat the paper alone.'],
      ['8. What happens next', 'Three doors: manage in clinic, urgent referral today, or call an ambulance. Chest-pain STEMI, complete heart block, VF, unstable VT, and severe hyperkalaemia do not go home.']
    ];
    main.innerHTML = '<h1>' + esc(t('readTitle')) + '</h1>' +
      '<div class="mrow"><button type="button" class="btn solid" id="btnPlaceRead">' + esc(t('openPlace')) + '</button>' +
      '<button type="button" class="btn" id="btnLectRead">' + esc(t('openLecture')) + '</button></div>' +
      '<div class="trace-scroll short" id="readScroll"><div class="trace-stage" id="readStage"></div></div>' +
      '<ol class="steps">' + steps.map(function (s, i) {
        return '<li' + (i === 0 ? '' : ' class="en"') + '><b>' + esc(s[0]) + '</b><p>' + esc(s[1]) + '</p></li>';
      }).join('') + '</ol>' +
      '<section class="prose"><h2>' + esc(t('lectKeysTitle')) + '</h2><ul>' +
      ['kLeft', 'kRight', 'kSpace', 'kN', 'kT', 'kEsc', 'kClick'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') +
      '</ul></section>';
    var result = generate(normalCfg());
    var built = ECGRender.build(result, { layout: '12', rhythmTag: 'Rhythm' });
    document.getElementById('readStage').appendChild(built.svg);
    var sc = document.getElementById('readScroll');
    var px = Math.max((sc.clientWidth - 4) / built.mmW, 2.2);
    built.svg.style.width = (built.mmW * px) + 'px';
    document.getElementById('btnPlaceRead').addEventListener('click', function () { go('#/place'); });
    document.getElementById('btnLectRead').addEventListener('click', function () { enterLecture(CASES[0].id); });
  }

  function renderProgress(main) {
    var c = counts();
    var rows = CASES.map(function (item) {
      var last = lastOf(item.id);
      var word = last === 'right' ? t('statusRight') : (last === 'wrong' ? t('statusMiss') : t('statusNew'));
      return '<li><button type="button" class="link en" data-open="' + esc(item.id) + '">' + esc(item.title) + '</button> <span class="st ' + (last || 'new') + '">' + esc(word) + '</span></li>';
    }).join('');
    main.innerHTML = '<h1>' + esc(t('progTitle')) + '</h1>' +
      '<div class="stats"><span><b>' + c.right + '</b> / ' + c.n + ' ' + esc(t('statRight')) + '</span>' +
      '<span><b>' + c.miss + '</b> ' + esc(t('statMiss')) + '</span></div>' +
      (c.right + c.miss === 0 ? '<p>' + esc(t('progEmpty')) + '</p>' : '<ul class="review">' + rows + '</ul>') +
      '<button type="button" class="btn" id="btnReset">' + esc(t('reset')) + '</button>';
    main.querySelectorAll('[data-open]').forEach(function (btn) {
      btn.addEventListener('click', function () { openCase(btn.getAttribute('data-open'), null); });
    });
    document.getElementById('btnReset').addEventListener('click', function () {
      if (!window.confirm(t('resetAsk'))) return;
      store.results = {};
      store.exams = [];
      saveStore();
      render();
    });
  }

  function renderCredits(main) {
    main.innerHTML = '<h1>' + esc(t('credTitle')) + '</h1>' +
      '<div class="prose en">' +
      '<p>ECG Simulator v3 is an offline teaching tool for family medicine residents. It was built for Dr Zeyad Halawani, family medicine resident at National Guard Hospital, Medina, with a Saudi Board primary-care focus. It is not a medical device and must not be used to make a decision about a real patient. Every page is marked synthetic.</p>' +
      '<h2>Tracings</h2>' +
      '<p>Every tracing is synthetic. The browser draws it from a parametric cardiac-dipole model onto ECG paper at the speed and gain you set. No photograph, scan, or waveform from a real patient is included. Do not treat a measurement on these pages as a calibrated clinical recording.</p>' +
      '<h2>Waveform engine — MIT</h2>' +
      '<p>The dipole model, beat scheduler, and morphology rules are the unmodified scripts in <code>js/vendor/</code>, from the <a href="https://github.com/arpitre/12-Lead-Generator">12-Lead EKG Generator</a>. Copyright (c) 2026 12-Lead EKG Generator contributors. MIT License. Commercial use is allowed if the copyright and permission notice stay with the code. Full text: <code>js/vendor/LICENSE-12-lead-generator.txt</code>.</p>' +
      '<p>This app’s pages, case vignettes, renderer, two-marker calipers, Arabic interface, quiz, printout header, and acquisition controls are separate and were written for this project. The v3 electrode diagram is an original inline drawing made for this app. It is not copied from a textbook, an atlas, or a device manual. The lecture layout is original interface code.</p>' +
      '<h2>Acquisition code written here</h2>' +
      '<p><code>js/acquire.js</code> adds 50 Hz mains interference, a one-pole high-pass for monitor mode, a short moving average, and a precordial cable swap. Those are standard techniques, written for this app. Limb-lead reversal, tremor, baseline wander, and a loose electrode are options already inside the MIT engine (<code>cfg.artifact</code>). No ECGSYN source was copied. Right-sided (V4R–V6R) and posterior (V7–V9) columns use the lead vectors already shipped in the MIT engine.</p>' +
      '<h2>Models that were not copied</h2>' +
      '<p>McSharry PE, Clifford GD, Tarassenko L, Smith L. A dynamical model for generating synthetic electrocardiogram signals. IEEE Transactions on Biomedical Engineering. 2003;50(3):289–294. The PhysioNet ECGSYN implementation of that model is GPL. It was not copied. NeuroKit2 (MIT) also contains an ECGSYN translation; that code was not copied either. Copying either would have pulled this teaching app under a different licence story, so the MIT dipole engine was used instead.</p>' +
      '<h2>Font — SIL Open Font License 1.1</h2>' +
      '<p>Noto Sans Arabic, copyright 2010, 2012–2020 Google Inc. and 2015–2020 Google LLC. Files <code>fonts/NotoSansArabic-Regular.ttf</code> and <code>fonts/NotoSansArabic-Bold.ttf</code>. The licence text is <code>fonts/OFL-1.1.txt</code>. You may use the font, including commercially, inside this app. You may not sell the font files on their own.</p>' +
      '<h2>Real ECG databases — not bundled</h2>' +
      '<p>PTB-XL (CC BY 4.0), Chapman–Shaoxing (CC BY 4.0), LUDB (ODC-By 1.0) and MIT-BIH Arrhythmia (ODC-By 1.0) allow reuse with attribution, including commercial use. None of their waveforms are in this version. A real record would have to keep its real id and its real label, with no invented age or story. That mode stays deferred: a real tracing beside a fictional vignette would misrepresent the person it came from, and the phone copy is meant to stay a synthetic teaching set. The credits would name the record if one were added later.</p>' +
      '<h2>Look and feel</h2>' +
      '<p>Navy, teal, coral, and amber follow the teaching series’ POCUS simulator so the two tools feel related. That project’s code was not copied. Colours are not a substitute for its licence, and this app does not claim to be part of it.</p>' +
      '<h2>Nothing else</h2>' +
      '<p>No JavaScript framework, no icon font, no CDN, no analytics, no account. Progress is stored only in localStorage on this device.</p>' +
      '</div>';
  }

  function mountTrace(item, result, opts) {
    Calipers.clear();
    var stage = document.getElementById('traceStage');
    if (!stage) return;
    stage.innerHTML = '';
    opts.speed = opts.speed || state.paper.speed;
    opts.gain = opts.gain || state.paper.gain;
    var built = ECGRender.build(result, opts);
    stage.appendChild(built.svg);
    traceCtl = { built: built, result: result, layout: opts.layout || '12' };
    layoutTrace();
    if (state.calOn && built.rhythm) {
      var times = state.calTimes;
      if (times[0] < built.rhythm.t0 || times[0] > built.rhythm.t1) times[0] = built.rhythm.t0 + 0.4;
      if (times[1] < built.rhythm.t0 || times[1] > built.rhythm.t1) times[1] = Math.min(built.rhythm.t1 - 0.05, times[0] + 0.8);
      var info = Calipers.mount(built.svg, stage, built.rhythm, times, writeCal);
      writeCal(info);
    } else {
      var cr = document.getElementById('calRead');
      if (cr) cr.textContent = t('calRead');
    }
    bindLeadHits();
  }

  function bindLeadHits() {
    if (!traceCtl || !traceCtl.built || !traceCtl.built.svg) return;
    if (document.body.classList.contains('lecture')) return;
    traceCtl.built.svg.querySelectorAll('.lead-hit').forEach(function (node) {
      node.addEventListener('click', function () {
        var name = node.getAttribute('data-lead');
        if (!name || state.focusLead === name) return;
        state.focusLead = name;
        state.fit = false;
        state.zoom = 1;
        render();
      });
    });
  }

  function writeCal(info) {
    var cr = document.getElementById('calRead');
    if (!cr || !info) return;
    cr.innerHTML = '<b>' + info.ms + '</b> ' + esc(t('ms')) + ' · <b>' + (info.bpm || '—') + '</b> ' + esc(t('bpm')) +
      ' · ' + info.large.toFixed(1) + ' ' + esc(t('squares'));
  }

  function layoutTrace() {
    if (!traceCtl) return;
    var svg = traceCtl.built.svg;
    var sc = document.getElementById('traceScroll');
    if (!sc) return;
    var fitPx = (sc.clientWidth - 4) / traceCtl.built.mmW;
    var px;
    if (document.body.classList.contains('lecture')) px = Math.max(0.9, fitPx);
    else if (state.focusLead && !state.fit) {
      var floorF = window.innerWidth < 900 ? 3.6 : Math.max(fitPx, 3.15);
      px = floorF * state.zoom;
    } else if (state.fit) px = Math.max(0.9, fitPx);
    else {
      var floor = traceCtl.layout === 'strip' ? 3.15 : 2.5;
      if (window.innerWidth >= 900) floor = Math.max(fitPx, 3);
      px = floor * state.zoom;
    }
    svg.style.width = (traceCtl.built.mmW * px) + 'px';
    svg.style.height = 'auto';
    Calipers.place();
  }

  var pinch = { d: 0 };
  function bindPinch() {
    var sc = document.getElementById('traceScroll');
    if (!sc || sc.dataset.pinch) return;
    sc.dataset.pinch = '1';
    sc.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) pinch.d = dist(e.touches);
    }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (e.touches.length !== 2 || !pinch.d) return;
      e.preventDefault();
      var d = dist(e.touches);
      state.fit = false;
      state.zoom = Math.max(0.5, Math.min(3, state.zoom * (d / pinch.d)));
      pinch.d = d;
      layoutTrace();
    }, { passive: false });
    sc.addEventListener('touchend', function () { pinch.d = 0; });
  }
  function dist(touches) {
    var a = touches[0], b = touches[1];
    var dx = a.clientX - b.clientX, dy = a.clientY - b.clientY;
    return Math.sqrt(dx * dx + dy * dy) || 1;
  }

  function renderPlace(main) {
    var route = currentRoute();
    var fault = route.fault || '';
    if (fault === 'right') state.place.right = true;
    if (fault === 'back') state.place.back = true;
    var mode = (fault === 'arms' || fault === 'high' || fault === 'swap' || fault === 'loose') ? fault : 'none';
    var lang = state.lang === 'ar' ? 'ar' : 'en';
    var active = state.place.active || 'V1';
    var tipKey = {
      RA: 'tipRA', LA: 'tipLA', RL: 'tipRL', LL: 'tipLL',
      V1: 'tipV1', V2: 'tipV2', V3: 'tipV3', V4: 'tipV4', V5: 'tipV5', V6: 'tipV6',
      V3R: 'tipV3R', V4R: 'tipV4R', V5R: 'tipV5R', V6R: 'tipV6R',
      V7: 'tipV7', V8: 'tipV8', V9: 'tipV9',
      lmLouis: 'tipLouis', lm4: 'tipIcs4', lm5: 'tipIcs5', lmMcl: 'tipMcl', lmAal: 'tipAal', lmMal: 'tipMal'
    }[active] || 'tipV1';
    var heading = active.indexOf('lm') === 0 ? ECGPlace.text(lang, active) : active;
    var modes = ['none', 'arms', 'high', 'swap', 'loose'];
    var modeLabel = { none: 'placeCorrect', arms: 'placeArms', high: 'placeHigh', swap: 'placeSwap', loose: 'placeLoose' };
    var effectBits = [ECGPlace.text(lang, mode === 'none' ? 'effectNone' : ECGPlace.effectKey(mode, false, false))];
    if (state.place.right) effectBits.push(ECGPlace.text(lang, 'effectRight'));
    if (state.place.back) effectBits.push(ECGPlace.text(lang, 'effectBack'));
    main.innerHTML =
      '<p class="backline"><button type="button" class="link" id="btnBack">' + esc(t('back')) + '</button></p>' +
      '<h1>' + esc(t('placeTitle')) + '</h1>' +
      '<p class="lead">' + esc(ECGPlace.text(lang, 'intro')) + '</p>' +
      '<div class="mrow place-modes">' + modes.map(function (m) {
        var hash = m === 'none' ? '#/place' : '#/place/' + m;
        return '<button type="button" class="btn' + (mode === m ? ' on' : '') + '" data-go="' + hash + '">' + esc(t(modeLabel[m])) + '</button>';
      }).join('') + '</div>' +
      '<div class="mrow">' +
      '<button type="button" class="btn' + (state.place.right ? ' on' : '') + '" id="togRight">' + esc(t('placeRight')) + '</button>' +
      '<button type="button" class="btn' + (state.place.back ? ' on' : '') + '" id="togBack">' + esc(t('placeBack')) + '</button>' +
      '</div>' +
      '<div class="place-stage" id="placeStage">' +
      ECGPlace.front({ lang: lang, mode: mode, right: state.place.right, active: active }) +
      (state.place.back ? ECGPlace.back({ lang: lang, active: active }) : '') +
      '</div>' +
      '<section class="place-tip"><h2>' + esc(heading) + '</h2><p>' + esc(ECGPlace.text(lang, tipKey)) + '</p></section>' +
      '<section class="place-effect"><p>' + effectBits.map(function (bit) { return esc(bit); }).join('</p><p>') + '</p>' +
      (mode === 'high' ? '<p class="modelnote">' + esc(ECGPlace.text(lang, 'highGap')) + '</p>' : '') +
      '<div class="mrow">' + ECGPlace.links(mode, state.place.right, state.place.back).map(function (link) {
        return '<button type="button" class="btn" data-case="' + esc(link.id) + '">' + esc(ECGPlace.text(lang, link.key)) + '</button>';
      }).join('') + '</div></section>';
    document.getElementById('btnBack').addEventListener('click', function () { go('#/'); });
    main.querySelectorAll('[data-go]').forEach(function (btn) {
      btn.addEventListener('click', function () { go(btn.getAttribute('data-go')); });
    });
    document.getElementById('togRight').addEventListener('click', function () {
      state.place.right = !state.place.right;
      render();
    });
    document.getElementById('togBack').addEventListener('click', function () {
      state.place.back = !state.place.back;
      render();
    });
    main.querySelectorAll('.ep').forEach(function (node) {
      node.addEventListener('click', function () {
        state.place.active = node.getAttribute('data-id');
        render();
      });
    });
    main.querySelectorAll('[data-case]').forEach(function (btn) {
      btn.addEventListener('click', function () { openCase(btn.getAttribute('data-case'), null); });
    });
  }

  function renderLecture(main) {
    if (!state.lecture) {
      state.lecture = { revealed: false, notes: false, keys: false, deadline: 0, timerMs: 45000, caseId: '' };
    }
    var route = currentRoute();
    var item = (route.id && caseById(route.id)) || CASES[0];
    var idx = 0;
    var n;
    for (n = 0; n < CASES.length; n++) if (CASES[n].id === item.id) idx = n;
    var L = state.lecture;
    if (L.caseId !== item.id) {
      L.caseId = item.id;
      L.revealed = false;
      if (L.deadline) L.deadline = Date.now() + L.timerMs;
    }
    var correctText = '';
    item.choices.forEach(function (ch) { if (ch[0] === item.answer) correctText = ch[1]; });
    var left = L.deadline ? Math.max(0, Math.ceil((L.deadline - Date.now()) / 1000)) : 0;
    main.innerHTML =
      '<div class="lect">' +
      '<div class="lect-bar">' +
      '<button type="button" class="btn" id="lectPrev">' + esc(t('lectPrev')) + '</button>' +
      '<button type="button" class="btn" id="lectNext">' + esc(t('lectNext')) + '</button>' +
      '<span class="lect-count">' + (idx + 1) + ' / ' + CASES.length + '</span>' +
      '<button type="button" class="btn solid" id="lectReveal">' + esc(L.revealed ? t('lectHideAns') : t('lectReveal')) + '</button>' +
      '<button type="button" class="btn' + (L.notes ? ' on' : '') + '" id="lectNotes">' + esc(L.notes ? t('lectNotesHide') : t('lectNotes')) + '</button>' +
      '<button type="button" class="btn' + (L.deadline ? ' on' : '') + '" id="lectTimer">' + esc(L.deadline ? t('lectTimerStop') : t('lectTimer')) + '</button>' +
      '<b class="lect-clock' + (L.deadline && left === 0 ? ' done' : '') + '" id="lectClock">' + (L.deadline ? String(left) : '') + '</b>' +
      '<button type="button" class="btn" id="lectKeys">' + esc(t('lectKeys')) + '</button>' +
      '<button type="button" class="btn" id="lectExit">' + esc(t('lectExit')) + '</button>' +
      '</div>' +
      '<p class="lect-disc">' + esc(t('footer')) + '</p>' +
      '<p class="lect-read">' + esc(t('lectRead')) + '</p>' +
      '<h1 class="case-title en">' + esc(item.title) + '</h1>' +
      '<div class="trace-panel"><div class="trace-scroll" id="traceScroll"><div class="trace-stage" id="traceStage"></div></div>' +
      '<p class="calread" id="calRead"></p></div>' +
      (L.revealed ? '<section class="lect-answer en"><p>' + esc(t('answerIs')) + '</p><h2>' + esc(correctText) + '</h2><p>' + esc(item.explain) + '</p></section>' : '') +
      (L.notes ? '<section class="lect-notes en"><h2>' + esc(t('lectNotes')) + '</h2><p><b>' + esc(t('answerIs')) + ':</b> ' + esc(correctText) + '</p><p><b>' + esc(item.who) + '</b> ' + esc(item.complaint) + '</p><p>' + esc(item.vitals) + '</p><p><b>' + esc(item.ask) + '</b></p><ul>' +
        item.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul><p><b>' + esc(t('next')) + ':</b> ' + esc(item.nextText) + '</p></section>' : '') +
      (L.keys ? '<section class="lect-keys"><h2>' + esc(t('lectKeysTitle')) + '</h2><ul>' +
        ['kLeft', 'kRight', 'kSpace', 'kN', 'kT', 'kEsc', 'kClick'].map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') +
        '</ul></section>' : '') +
      '</div>';
    state.fit = true;
    mountTrace(item, shown(item), {
      layout: item.layout === 'strip' ? 'strip' : '12',
      leads: item.stripLeads || ['II'],
      speed: 25,
      gain: 10
    });
    document.getElementById('lectPrev').addEventListener('click', function () { lectGo(idx - 1); });
    document.getElementById('lectNext').addEventListener('click', function () { lectGo(idx + 1); });
    document.getElementById('lectReveal').addEventListener('click', function () { L.revealed = !L.revealed; render(); });
    document.getElementById('lectNotes').addEventListener('click', function () { L.notes = !L.notes; render(); });
    document.getElementById('lectTimer').addEventListener('click', function () {
      L.deadline = L.deadline ? 0 : Date.now() + L.timerMs;
      render();
    });
    document.getElementById('lectKeys').addEventListener('click', function () { L.keys = !L.keys; render(); });
    document.getElementById('lectExit').addEventListener('click', function () { exitLecture(); });
    if (L.deadline && left > 0) {
      lectHandle = setInterval(function () {
        var el = document.getElementById('lectClock');
        if (!el || !state.lecture || !state.lecture.deadline) { stopLect(); return; }
        var remain = Math.max(0, Math.ceil((state.lecture.deadline - Date.now()) / 1000));
        el.textContent = String(remain);
        if (remain <= 0) { el.classList.add('done'); stopLect(); }
      }, 250);
    }
  }

  function lectGo(i) {
    var n = CASES.length;
    var idx = ((i % n) + n) % n;
    go('#/lecture/' + CASES[idx].id);
  }

  function enterLecture(id) {
    state.lecture = { revealed: false, notes: false, keys: false, deadline: 0, timerMs: 45000, caseId: '' };
    state.focusLead = null;
    var root = document.documentElement;
    if (document.fullscreenEnabled && root.requestFullscreen) {
      var pending = root.requestFullscreen();
      if (pending && pending.catch) pending.catch(function () {});
    }
    go('#/lecture/' + (id || CASES[0].id));
  }

  function exitLecture() {
    state.lecture = null;
    if (document.fullscreenElement && document.exitFullscreen) {
      var pending = document.exitFullscreen();
      if (pending && pending.catch) pending.catch(function () {});
    }
    go('#/');
  }

  function lectureIndex() {
    var route = currentRoute();
    var n;
    for (n = 0; n < CASES.length; n++) if (CASES[n].id === route.id) return n;
    return 0;
  }

  window.addEventListener('hashchange', render);
  window.addEventListener('resize', function () { layoutTrace(); });
  document.getElementById('btnLang').addEventListener('click', function () {
    setLang(state.lang === 'ar' ? 'en' : 'ar');
  });
  document.addEventListener('keydown', function (e) {
    if (currentRoute().name !== 'lecture') return;
    if (e.key === 'Escape') { e.preventDefault(); exitLecture(); return; }
    if (!state.lecture) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); lectGo(lectureIndex() + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); lectGo(lectureIndex() - 1); }
    else if (e.key === ' ' && (!e.target || e.target.tagName !== 'BUTTON')) {
      e.preventDefault();
      state.lecture.revealed = !state.lecture.revealed;
      render();
    } else if (e.key === 'n' || e.key === 'N') {
      state.lecture.notes = !state.lecture.notes;
      render();
    } else if (e.key === 't' || e.key === 'T') {
      state.lecture.deadline = state.lecture.deadline ? 0 : Date.now() + state.lecture.timerMs;
      render();
    } else if (e.key === '?' || e.key === 'k' || e.key === 'K') {
      state.lecture.keys = !state.lecture.keys;
      render();
    }
  });

  setLang(state.lang);
})();
