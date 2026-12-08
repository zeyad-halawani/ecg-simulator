/* Original electrode diagram. Hand-drawn SVG, not a textbook figure.
 * Patient faces the viewer, so the patient's right is on the left of the screen.
 * Classic script. No network.
 */
window.ECGPlace = (function () {
  'use strict';

  var COPY = {
    en: {
      intro: 'A hand-drawn schematic for teaching, not a measured body. Wrists and ankles are the diagnostic limb positions. A bedside monitor often moves those stickers onto the torso (Mason–Likar). That is a different tracing. Do not use this drawing to site electrodes on a real person without checking the landmarks yourself.',
      effectNone: 'V1 and V2 sit in the 4th intercostal space, one on each side of the sternum. Find the angle of Louis (2nd rib), then count down two spaces. V4 is the 5th intercostal space in the mid-clavicular line, under the breast rather than on it. V3 is halfway between V2 and V4. V5 and V6 stay on V4’s horizontal level, at the anterior axillary line and the mid-axillary line.',
      effectArms: 'The arm stickers are swapped. Lead I turns upside down, so both the P wave and the QRS are negative, while aVF stays normal. II swaps with III, and aVR swaps with aVL. The chest leads still grow from V1 to V6, which is how this differs from dextrocardia. Repeat the page. Do not call it a lateral infarct.',
      effectHigh: 'The chest stickers are one intercostal space too high. V1 and V2 are in the 3rd space, so the QRS there is more negative and R waves grow poorly. That can imitate an old anterior infarct. This set has no separate tracing of a high placement — the engine cannot lift an electrode by one rib. Compare a normal page, and use the swapped-cable case for the other common chest-lead mistake.',
      effectSwap: 'The chest cables run backwards: the V1 wire is where V6 belongs, and V6 is beside the sternum. R-wave progression reverses (tall R in V1, deep S in V6). Lead I stays upright, so this is not dextrocardia and not an arm-lead swap. Repeat before anyone writes right-ventricular hypertrophy.',
      effectLoose: 'V2 is not stuck to the skin. That one column becomes noise. The other leads can still show a sinus rhythm. A rhythm that comes from the heart shows up in more than one lead. Press the electrode down and repeat. Do not interpret the noisy lead.',
      effectRight: 'Right-sided leads mirror the left chest. V4R is the 5th intercostal space in the right mid-clavicular line, and it is the lead that supports a right-ventricular infarct. V3R sits between V1 and V4R. V5R and V6R continue out to the right anterior axillary and mid-axillary lines. In practice you move the V3–V6 wires and you relabel the page. These positions are the teaching map, not a second full precordial set left in place by mistake.',
      effectBack: 'V7, V8 and V9 are on the back, level with V6: posterior axillary line, mid-scapular line, and beside the spine. Record them when V1–V3 are depressed and a posterior occlusion is possible. Elevation here is the posterior equivalent of ST-elevation. The patient has to be sat forward or rolled. This back view is still a schematic.',
      tipRA: 'Right wrist, or the right forearm just above it. Negative end of lead I.',
      tipLA: 'Left wrist. Lead I is the left arm minus the right arm.',
      tipRL: 'Right ankle. Neutral electrode. It is not a lead on the page.',
      tipLL: 'Left ankle. Lead II is the left leg minus the right arm. Lead III is the left leg minus the left arm.',
      tipV1: '4th intercostal space, right sternal border.',
      tipV2: '4th intercostal space, left sternal border.',
      tipV3: 'Halfway between V2 and V4. It does not sit on a named rib of its own.',
      tipV4: '5th intercostal space, mid-clavicular line. Place it under the breast, not on top of it.',
      tipV5: 'Same horizontal level as V4, anterior axillary line.',
      tipV6: 'Same horizontal level as V4, mid-axillary line.',
      tipV3R: 'On the right chest, between V1 and V4R. Mirror of V3.',
      tipV4R: '5th intercostal space, right mid-clavicular line. The lead you want in an inferior infarct with a low blood pressure.',
      tipV5R: 'Same level as V4R, right anterior axillary line.',
      tipV6R: 'Same level as V4R, right mid-axillary line.',
      tipV7: 'Back of the chest, posterior axillary line, level with V6.',
      tipV8: 'Back of the chest, mid-scapular line, level with V6.',
      tipV9: 'Back of the chest, just left of the spine, level with V6.',
      tipLouis: 'Angle of Louis: the ridge where the manubrium meets the body of the sternum. The 2nd rib attaches here. Feel down the spaces — 2nd, 3rd, then the 4th space is where V1 and V2 go. Counting from the clavicle instead is how electrodes end up one space too high.',
      tipIcs4: '4th intercostal space. V1 and V2, either side of the sternum.',
      tipIcs5: '5th intercostal space. V4 is here, and V5 and V6 stay on this horizontal line.',
      tipMcl: 'Mid-clavicular line. Drop a vertical from the middle of the clavicle. V4 (and V4R on the other side) sit on it.',
      tipAal: 'Anterior axillary line. The front fold of the armpit. V5 sits here, level with V4.',
      tipMal: 'Mid-axillary line. The middle of the armpit. V6 sits here, level with V4. Posterior leads start behind this line.',
      lm4: '4th ICS',
      lm5: '5th ICS',
      lmMcl: 'MCL',
      lmAal: 'AAL',
      lmMal: 'MAL',
      lmLouis: 'Louis',
      backLabel: 'Back',
      frontLabel: 'Front',
      openLara: 'Open the arm-reversal case',
      openNsr: 'Open a normal page',
      openSwap: 'Open the swapped chest-lead case',
      openLoose: 'Open the loose-electrode case',
      openRv: 'Open the right-ventricular case',
      openPost: 'Open the posterior case',
      highGap: 'No tracing in this set is drawn with the electrodes one space too high.'
    },
    ar: {
      intro: 'رسم تخطيطي مصنوع باليد للتعليم، وليس جسماً مقيساً. المعصمان والكاحلان هما موضع التخطيط التشخيصي. جهاز المراقبة غالباً ينقل ملصقات الأطراف إلى الجذع (طريقة ماسون-ليكار)، فيختلف شكل التخطيط. لا تستخدم هذا الرسم لوضع أقطاب على شخص حقيقي دون أن تتأكد من المعالم بيدك.',
      effectNone: 'V1 وV2 في المسافة الوربية الرابعة، واحد على كل جانب من القص. ابحث عن زاوية لويس (الضلع الثاني) ثم انزل مسافتين. V4 في المسافة الوربية الخامسة على الخط منتصف الترقوة، تحت الثدي لا فوقه. V3 في منتصف المسافة بين V2 وV4. V5 وV6 على نفس المستوى الأفقي لـ V4، عند الخط الإبطي الأمامي وخط منتصف الإبط.',
      effectArms: 'ملصقا الذراعين معكوسان. ينقلب اشتقاق I، فتصبح موجة P ومركب QRS سالبين، بينما يبقى aVF طبيعاً. يتبادل II مع III، وaVR مع aVL. أقطاب الصدر تظل تكبر من V1 إلى V6، وهذا ما يفرّق الحالة عن القلب اليميني. أعد التخطيط. لا تسمّه احتشاءً جانبياً.',
      effectHigh: 'أقطاب الصدر أعلى بمسافة وربية واحدة. V1 وV2 في المسافة الثالثة، فيصير QRS أكثر سلبية ويضعف نمو موجة R، وقد يحاكي احتشاءً أمامياً قديماً. لا يوجد في هذه المجموعة تخطيط مستقل لهذا الخطأ، لأن المحرّك لا يرفع القطب بمقدار ضلع واحد. قارن بصفحة طبيعية، واستخدم حالة كابلات الصدر المعكوسة للخطأ الآخر الشائع.',
      effectSwap: 'كابلات الصدر موصولة بالمقلوب: سلك V1 في مكان V6، وV6 بجانب القص. ينعكس نمو موجة R (R طويلة في V1 وS عميقة في V6). يبقى اشتقاق I موجباً، فهذه ليست قلبًا يمينياً وليست عكس أقطاب الذراعين. أعد التخطيط قبل أن يُكتب تضخم البطين الأيمن.',
      effectLoose: 'قطب V2 غير ملتصق بالجلد. يصبح ذلك العمود ضجيجاً. يمكن أن تُظهر بقية الاشتقاقات نظماً جيبياً. النظم القادم من القلب يظهر في أكثر من اشتقاق. اضغط القطب وأعد التخطيط. لا تفسّر الاشتقاق المشوّش.',
      effectRight: 'الأقطاب اليمنى مرآة للصدر الأيسر. V4R في المسافة الوربية الخامسة على الخط منتصف الترقوة اليمنى، وهو اشتقاق احتشاء البطين الأيمن. V3R بين V1 وV4R. V5R وV6R يمتدان إلى الخط الإبطي الأمامي الأيمن وخط منتصف الإبط الأيمن. في الممارسة تنقل أسلاك V3–V6 وتعيد تسمية الصفحة. هذه المواضع خريطة تعليمية.',
      effectBack: 'V7 وV8 وV9 على الظهر بمستوى V6: الخط الإبطي الخلفي، وخط منتصف لوح الكتف، وبجانب العمود. سجّلها إذا كان V1–V3 منخفضاً وشككت في انسداد خلفي. الارتفاع هنا يعادل ارتفاع ST الخلفي. هذا المنظر الخلفي ما زال رسماً تخطيطياً.',
      tipRA: 'المعصم الأيمن، أو الساعد فوقه بقليل. الطرف السالب لاشتقاق I.',
      tipLA: 'المعصم الأيسر. اشتقاق I هو الذراع اليسرى ناقص الذراع اليمنى.',
      tipRL: 'الكاحل الأيمن. قطب محايد. ليس اشتقاقاً على الصفحة.',
      tipLL: 'الكاحل الأيسر. اشتقاق II هو الساق اليسرى ناقص الذراع اليمنى. اشتقاق III هو الساق اليسرى ناقص الذراع اليسرى.',
      tipV1: 'المسافة الوربية الرابعة، الحافة اليمنى للقص.',
      tipV2: 'المسافة الوربية الرابعة، الحافة اليسرى للقص.',
      tipV3: 'في منتصف المسافة بين V2 وV4. ليس على ضلع باسمه.',
      tipV4: 'المسافة الوربية الخامسة، الخط منتصف الترقوة. ضعه تحت الثدي لا فوقه.',
      tipV5: 'بنفس المستوى الأفقي لـ V4، الخط الإبطي الأمامي.',
      tipV6: 'بنفس المستوى الأفقي لـ V4، خط منتصف الإبط.',
      tipV3R: 'على الصدر الأيمن بين V1 وV4R. مرآة V3.',
      tipV4R: 'المسافة الوربية الخامسة، منتصف الترقوة اليمنى. الاشتقاق الذي تريده في الاحتشاء السفلي مع ضغط منخفض.',
      tipV5R: 'بمستوى V4R، الخط الإبطي الأمامي الأيمن.',
      tipV6R: 'بمستوى V4R، خط منتصف الإبط الأيمن.',
      tipV7: 'خلف الصدر، الخط الإبطي الخلفي، بمستوى V6.',
      tipV8: 'خلف الصدر، خط منتصف لوح الكتف، بمستوى V6.',
      tipV9: 'خلف الصدر، يسار العمود الفقري بقليل، بمستوى V6.',
      tipLouis: 'زاوية لويس: الحافة التي تلتقي عندها قبضة القص بجسمه. يتصل هنا الضلع الثاني. انزل بإصبعك في المسافات: الثانية، ثم الثالثة، ثم الرابعة حيث يوضع V1 وV2. العدّ من الترقوة مباشرة هو السبب الشائع لرفع الأقطاب مسافة واحدة.',
      tipIcs4: 'المسافة الوربية الرابعة. هنا V1 وV2 على جانبي القص.',
      tipIcs5: 'المسافة الوربية الخامسة. هنا V4، ويبقى V5 وV6 على هذا الخط الأفقي.',
      tipMcl: 'الخط منتصف الترقوة. خط عمودي من منتصف الترقوة. عليه يجلس V4، وعلى الجهة الأخرى V4R.',
      tipAal: 'الخط الإبطي الأمامي. الطية الأمامية للإبط. هنا V5 بمستوى V4.',
      tipMal: 'خط منتصف الإبط. منتصف الإبط. هنا V6 بمستوى V4. الأقطاب الخلفية تبدأ خلف هذا الخط.',
      lm4: '٤ وربي',
      lm5: '٥ وربي',
      lmMcl: 'ترقوة',
      lmAal: 'إبط أ',
      lmMal: 'إبط م',
      lmLouis: 'لويس',
      backLabel: 'الخلف',
      frontLabel: 'الأمام',
      openLara: 'افتح حالة عكس الذراعين',
      openNsr: 'افتح صفحة طبيعية',
      openSwap: 'افتح حالة أقطاب الصدر المعكوسة',
      openLoose: 'افتح حالة القطب غير المثبت',
      openRv: 'افتح حالة البطين الأيمن',
      openPost: 'افتح حالة الجدار الخلفي',
      highGap: 'لا يوجد في هذه المجموعة تخطيط رُسم والأقطاب أعلى بمسافة واحدة.'
    }
  };

  var LIMB = { RA: [48, 232], LA: [372, 232], RL: [164, 586], LL: [256, 586] };
  var CHEST = {
    V1: [196, 200], V2: [226, 200], V3: [250, 218],
    V4: [274, 238], V5: [306, 238], V6: [334, 238]
  };
  var HIGH = {
    V1: [196, 166], V2: [226, 166], V3: [250, 184],
    V4: [274, 200], V5: [306, 200], V6: [334, 200]
  };
  var RIGHT = { V3R: [176, 218], V4R: [148, 238], V5R: [118, 238], V6R: [96, 238] };
  var BACK = { V7: [214, 188], V8: [186, 188], V9: [156, 188] };

  function tx(lang, key) {
    var pack = COPY[lang] || COPY.en;
    if (pack[key] != null) return pack[key];
    return COPY.en[key] != null ? COPY.en[key] : key;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function dot(id, x, y, cls) {
    return '<g class="ep" data-id="' + id + '" transform="translate(' + x + ' ' + y + ')" role="button" tabindex="0">' +
      '<circle class="ep-hit" r="22"/>' +
      '<circle class="ep-dot ' + cls + '" r="14"/>' +
      '<text class="ep-lab" y="4">' + esc(id) + '</text></g>';
  }

  function ghost(x, y) {
    return '<circle class="ep-ghost" cx="' + x + '" cy="' + y + '" r="14"/>';
  }

  function lm(id, x, y, lang) {
    return '<g class="ep lm" data-id="' + id + '" transform="translate(' + x + ' ' + y + ')" role="button" tabindex="0">' +
      '<rect class="ep-hit" x="-28" y="-12" width="56" height="18" rx="4"/>' +
      '<text class="lm-lab" y="2">' + esc(tx(lang, id)) + '</text></g>';
  }

  function chestSpots(mode) {
    var src = mode === 'high' ? HIGH : CHEST;
    var swap = { V1: 'V6', V2: 'V5', V3: 'V4', V4: 'V3', V5: 'V2', V6: 'V1' };
    var out = [];
    var id;
    for (id in CHEST) {
      if (!Object.prototype.hasOwnProperty.call(CHEST, id)) continue;
      if (mode === 'loose' && id === 'V2') {
        out.push({ id: 'V2', x: 210, y: 176, cls: 'bad' });
      } else if (mode === 'swap') {
        var at = CHEST[swap[id]];
        out.push({ id: id, x: at[0], y: at[1], cls: 'bad' });
      } else if (mode === 'high') {
        out.push({ id: id, x: src[id][0], y: src[id][1], cls: 'bad' });
      } else {
        out.push({ id: id, x: CHEST[id][0], y: CHEST[id][1], cls: '' });
      }
    }
    return out;
  }

  function front(opts) {
    opts = opts || {};
    var lang = opts.lang === 'ar' ? 'ar' : 'en';
    var mode = opts.mode || 'none';
    var showRight = !!opts.right;
    var active = opts.active || '';
    var s = [];
    s.push('<svg class="torso" viewBox="0 0 420 640" dir="ltr" role="img" aria-label="' + esc(tx(lang, 'frontLabel')) + '">');
    s.push('<circle class="skin" cx="210" cy="40" r="26"/>');
    s.push('<path class="skin" d="M198 64 h24 v18 h-24 z"/>');
    s.push('<path class="skin" d="M122 88 C108 92 96 118 90 158 L84 248 C82 310 104 352 136 372 L168 386 L252 386 L284 372 C316 352 338 310 336 248 L330 158 C324 118 312 92 298 88 C268 102 236 108 210 108 C184 108 152 102 122 88 Z"/>');
    s.push('<path class="skin" d="M124 108 C78 132 46 176 34 224 C28 246 42 256 54 246 C78 214 104 168 132 138"/>');
    s.push('<path class="skin" d="M296 108 C342 132 374 176 386 224 C392 246 378 256 366 246 C342 214 316 168 288 138"/>');
    s.push('<path class="skin" d="M170 386 L158 500 L150 590 L178 596 L188 500 L206 400 Z"/>');
    s.push('<path class="skin" d="M250 386 L262 500 L270 590 L242 596 L232 500 L214 400 Z"/>');
    s.push('<circle class="skin" cx="40" cy="236" r="14"/>');
    s.push('<circle class="skin" cx="380" cy="236" r="14"/>');
    s.push('<ellipse class="skin" cx="164" cy="604" rx="18" ry="10"/>');
    s.push('<ellipse class="skin" cx="256" cy="604" rx="18" ry="10"/>');
    s.push('<path class="bone" d="M210 118 C176 112 146 122 124 136"/>');
    s.push('<path class="bone" d="M210 118 C244 112 274 122 296 136"/>');
    s.push('<line class="bone" x1="210" y1="118" x2="210" y2="268"/>');
    s.push('<line class="bone thick" x1="194" y1="136" x2="226" y2="136"/>');
    s.push('<line class="mark" x1="150" y1="200" x2="270" y2="200"/>');
    s.push('<line class="mark" x1="110" y1="238" x2="348" y2="238"/>');
    s.push('<line class="mark" x1="274" y1="128" x2="274" y2="300"/>');
    s.push('<line class="mark" x1="306" y1="150" x2="306" y2="300"/>');
    s.push('<line class="mark" x1="334" y1="160" x2="334" y2="300"/>');
    if (showRight) {
      s.push('<line class="mark right" x1="148" y1="128" x2="148" y2="300"/>');
      s.push('<line class="mark right" x1="118" y1="160" x2="118" y2="300"/>');
      s.push('<line class="mark right" x1="96" y1="170" x2="96" y2="290"/>');
    }
    s.push(lm('lmLouis', 210, 124, lang));
    s.push(lm('lm4', 118, 200, lang));
    s.push(lm('lm5', 92, 238, lang));
    s.push(lm('lmMcl', 274, 312, lang));
    s.push(lm('lmAal', 306, 312, lang));
    s.push(lm('lmMal', 334, 312, lang));

    if (mode === 'high' || mode === 'swap' || mode === 'loose') {
      var gid;
      for (gid in CHEST) {
        if (Object.prototype.hasOwnProperty.call(CHEST, gid)) s.push(ghost(CHEST[gid][0], CHEST[gid][1]));
      }
    }
    if (mode === 'arms') {
      s.push(ghost(LIMB.RA[0], LIMB.RA[1]));
      s.push(ghost(LIMB.LA[0], LIMB.LA[1]));
    }

    var limbs = [
      { id: 'RA', at: mode === 'arms' ? LIMB.LA : LIMB.RA, cls: mode === 'arms' ? 'bad' : '' },
      { id: 'LA', at: mode === 'arms' ? LIMB.RA : LIMB.LA, cls: mode === 'arms' ? 'bad' : '' },
      { id: 'RL', at: LIMB.RL, cls: '' },
      { id: 'LL', at: LIMB.LL, cls: '' }
    ];
    var i;
    for (i = 0; i < limbs.length; i++) s.push(dot(limbs[i].id, limbs[i].at[0], limbs[i].at[1], limbs[i].cls + (active === limbs[i].id ? ' on' : '')));

    var chest = chestSpots(mode);
    for (i = 0; i < chest.length; i++) {
      s.push(dot(chest[i].id, chest[i].x, chest[i].y, chest[i].cls + (active === chest[i].id ? ' on' : '')));
    }
    if (showRight) {
      var rid;
      for (rid in RIGHT) {
        if (Object.prototype.hasOwnProperty.call(RIGHT, rid)) {
          s.push(dot(rid, RIGHT[rid][0], RIGHT[rid][1], 'right' + (active === rid ? ' on' : '')));
        }
      }
    }
    s.push('</svg>');
    return s.join('');
  }

  function back(opts) {
    opts = opts || {};
    var lang = opts.lang === 'ar' ? 'ar' : 'en';
    var active = opts.active || '';
    var s = [];
    s.push('<svg class="torso back" viewBox="0 0 280 360" dir="ltr" role="img" aria-label="' + esc(tx(lang, 'backLabel')) + '">');
    s.push('<text class="back-title" x="140" y="28">' + esc(tx(lang, 'backLabel')) + '</text>');
    s.push('<circle class="skin" cx="140" cy="48" r="18"/>');
    s.push('<path class="skin" d="M78 78 C70 110 66 150 70 190 C74 230 90 250 110 258 L140 266 L170 258 C190 250 206 230 210 190 C214 150 210 110 202 78 C180 88 160 92 140 92 C120 92 100 88 78 78 Z"/>');
    s.push('<line class="bone" x1="140" y1="96" x2="140" y2="250"/>');
    s.push('<path class="bone" d="M140 120 C120 130 100 150 96 180"/>');
    s.push('<path class="bone" d="M140 120 C160 130 180 150 184 180"/>');
    s.push('<line class="mark" x1="70" y1="188" x2="230" y2="188"/>');
    var id;
    for (id in BACK) {
      if (Object.prototype.hasOwnProperty.call(BACK, id)) {
        s.push(dot(id, BACK[id][0], BACK[id][1], 'back' + (active === id ? ' on' : '')));
      }
    }
    s.push('</svg>');
    return s.join('');
  }

  function links(mode, right, posterior) {
    var out = [];
    if (mode === 'arms') out.push({ id: 'lara', key: 'openLara' });
    if (mode === 'high') {
      out.push({ id: 'nsr', key: 'openNsr' });
      out.push({ id: 'chestswap', key: 'openSwap' });
    }
    if (mode === 'swap') out.push({ id: 'chestswap', key: 'openSwap' });
    if (mode === 'loose') out.push({ id: 'loose', key: 'openLoose' });
    if (right) out.push({ id: 'rvinf', key: 'openRv' });
    if (posterior) out.push({ id: 'posterior', key: 'openPost' });
    return out;
  }

  function effectKey(mode, right, posterior) {
    if (mode === 'arms') return 'effectArms';
    if (mode === 'high') return 'effectHigh';
    if (mode === 'swap') return 'effectSwap';
    if (mode === 'loose') return 'effectLoose';
    if (posterior && right) return 'effectBack';
    if (posterior) return 'effectBack';
    if (right) return 'effectRight';
    return 'effectNone';
  }

  return { front: front, back: back, text: tx, links: links, effectKey: effectKey };
})();
