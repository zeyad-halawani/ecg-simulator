/* Case library. Clinical text is English on purpose.
 * cfg is passed to the vendored dipole generator. Keep the seed fixed
 * so a case looks the same every time a resident opens it.
 *
 * To add a case, copy a block, give it a new id, and check it with
 * tools/probe.js before trusting the wording.
 */
window.CASES = [
  {
    id: 'nsr', layout: '12', cat: 'rhythm', diff: 'core',
    title: 'Pre-Umrah certificate',
    who: '46-year-old man',
    complaint: 'No symptoms. He wants a fitness-to-travel note before Umrah and the clinic ECG is part of the paperwork.',
    vitals: 'BP 122/74 · HR 72 · afebrile · SpO2 99% on air',
    cfg: { rhythm: 'sinus', rate: 72, seed: 11 },
    ask: 'Which reading fits this tracing?',
    choices: [
      ['nsr', 'Normal sinus rhythm'],
      ['sarr', 'Sinus arrhythmia'],
      ['av1', 'First-degree AV block'],
      ['early', 'Early repolarisation']
    ],
    answer: 'nsr',
    explain: 'One P before every QRS, PR about 160 ms, QRS narrow, axis normal, and no ST shift. This is the page the others are compared with.',
    traps: {
      sarr: 'The R-R intervals stay even. Sinus arrhythmia wanders.',
      av1: 'PR is inside 120–200 ms. First-degree block is a PR longer than 200 ms.',
      early: 'There is no J-point lift and the precordial T waves are ordinary.'
    },
    rhythmText: 'Sinus rhythm, regular.',
    morph: 'Upright P in I and II, negative QRS in aVR, R-wave progression across the chest, T waves follow the QRS.',
    points: [
      'One small square is 40 ms and 0.1 mV. One large square is 200 ms and 0.5 mV.',
      'A normal PR is 120–200 ms. A normal QRS is under 120 ms.',
      'Do not “find” disease on a normal tracing because an ECG was ordered.'
    ],
    next: 'clinic',
    nextText: 'No ECG treatment. File it as normal and deal with the reason he is in the room.',
    leads: ['II', 'V1', 'V5']
  },
  {
    id: 'sbrady', layout: '12', cat: 'rhythm', diff: 'core',
    title: 'Dizzy after a new blood-pressure tablet',
    who: '62-year-old man',
    complaint: 'You started bisoprolol 5 mg last week for hypertension. He feels a little slow when he stands, but he has not fainted and has no chest pain.',
    vitals: 'BP 128/76 · HR 46 · warm peripheries · no chest pain',
    cfg: { rhythm: 'sinus_brady', rate: 46, seed: 12 },
    ask: 'What is the rhythm, and what do you do today?',
    choices: [
      ['sb', 'Sinus bradycardia — review the dose in clinic'],
      ['chb', 'Complete heart block — call an ambulance'],
      ['af', 'Slow atrial fibrillation — start anticoagulation today'],
      ['av2', 'Mobitz II — send for a pacemaker this week']
    ],
    answer: 'sb',
    explain: 'A P wave conducts every beat. The rate is slow because that is what a beta-blocker does. He is warm, talking, and pain-free.',
    traps: {
      chb: 'In complete heart block the P waves do not conduct. Here every P is followed by a QRS at a fixed PR.',
      af: 'There are organised P waves. Atrial fibrillation has no P waves and an irregular ventricular rate.',
      av2: 'Mobitz II drops QRS complexes. None are dropped here.'
    },
    rhythmText: 'Sinus bradycardia, regular, conducted.',
    morph: 'Normal QRS and ST-T. Nothing on this page suggests an escape rhythm.',
    points: [
      'Asymptomatic sinus bradycardia on a beta-blocker is a medication effect until proved otherwise.',
      'Ask about dizziness, syncope, and the dose. Do not give atropine to a comfortable patient.',
      'An escape rhythm is wide or has no relationship to the P waves. This has neither.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic. If he is dizzy or the dose is high for his blood pressure, reduce the bisoprolol and review him. Safety-net for syncope.',
    leads: ['II']
  },
  {
    id: 'stach', layout: '12', cat: 'rhythm', diff: 'core',
    title: 'Fever and a fast pulse',
    who: '34-year-old woman',
    complaint: 'Two days of dysuria, fever, and feeling flushed. No chest pain.',
    vitals: 'BP 112/70 · HR 118 · temperature 38.4°C · RR 16 · looks dry',
    cfg: { rhythm: 'sinus_tach', rate: 118, seed: 13 },
    ask: 'What is the best reading of the ECG?',
    choices: [
      ['st', 'Sinus tachycardia — treat the cause'],
      ['svt', 'SVT — try to terminate it now'],
      ['flu', 'Atrial flutter with 2:1 block'],
      ['stemi', 'Anterior ST elevation — call an ambulance']
    ],
    answer: 'st',
    explain: 'P waves are present, upright in lead II, and each one conducts. The rate is fast because she is febrile and dry, not because of a re-entrant circuit.',
    traps: {
      svt: 'SVT is usually faster (often 160–220) and has no visible sinus P wave.',
      flu: 'Flutter has continuous sawtooth waves, often near 300/min, not discrete sinus P waves.',
      stemi: 'There is no territorial ST elevation.'
    },
    rhythmText: 'Sinus tachycardia.',
    morph: 'Normal QRS and ST segments. Do not call ischaemia from a fast sinus rate alone.',
    points: [
      'Sinus tachycardia is a sign, not a diagnosis. Look for sepsis, bleeding, pain, anaemia, pulmonary embolism, and drugs.',
      'She can walk and her blood pressure is holding. Treat the urine infection and fluids in clinic, and safety-net.',
      'If she were hypotensive, confused, or hypoxic, this would leave the clinic.'
    ],
    next: 'clinic',
    nextText: 'Manage the infection and dehydration in clinic (or send her to the emergency department if she looks septic). The ECG itself does not need a cardiology referral.',
    leads: ['II']
  },
  {
    id: 'sarr', layout: 'strip', cat: 'rhythm', diff: 'core',
    title: 'Irregular pulse at a driving-licence medical',
    who: '19-year-old man',
    complaint: 'The nurse noticed an irregular pulse during a driving-licence medical. He plays football and feels fine.',
    vitals: 'BP 110/68 · HR varies around 70 · no murmur symptoms',
    cfg: { rhythm: 'sinus_arrhythmia', rate: 68, seed: 66 },
    ask: 'What is this irregular rhythm?',
    choices: [
      ['sarr', 'Sinus arrhythmia'],
      ['af', 'Atrial fibrillation'],
      ['pac', 'Frequent premature atrial complexes'],
      ['m1', 'Mobitz I']
    ],
    answer: 'sarr',
    explain: 'Every QRS has a P wave of the same shape, and the R-R interval lengthens and shortens gradually. That is breathing, not a new atrial focus.',
    traps: {
      af: 'Atrial fibrillation has no P waves. The baseline here still shows one P per QRS.',
      pac: 'A premature atrial complex is an early, different P wave, not a smooth speeding and slowing.',
      m1: 'Mobitz I lengthens the PR and then drops a QRS. No beat is dropped.'
    },
    rhythmText: 'Sinus arrhythmia. Same P shape, phasic R-R.',
    morph: 'Narrow QRS. Intervals otherwise ordinary.',
    points: [
      'Sinus arrhythmia is common in young people and usually means nothing.',
      'The clue is a stable P-wave shape with a gradually changing R-R.',
      'Do not anticoagulate this, and do not call it atrial fibrillation.'
    ],
    next: 'clinic',
    nextText: 'Reassure him. No referral if the history and examination are otherwise normal.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'afc', layout: '12', cat: 'atrial', diff: 'core',
    title: 'Irregular pulse found at a diabetes visit',
    who: '67-year-old woman',
    complaint: 'Routine diabetes review. She has noticed mild tiredness, not palpitations or chest pain. New finding.',
    vitals: 'BP 138/84 · HR about 78, irregular · SpO2 97%',
    cfg: { rhythm: 'afib', rate: 78, seed: 51 },
    ask: 'What is the rhythm?',
    choices: [
      ['af', 'Atrial fibrillation, rate controlled'],
      ['sarr', 'Sinus arrhythmia'],
      ['pac', 'Sinus rhythm with premature atrial complexes'],
      ['flu', 'Atrial flutter with variable block']
    ],
    answer: 'af',
    explain: 'No P waves, a wiggling baseline, and an irregularly irregular ventricular response at a comfortable rate.',
    traps: {
      sarr: 'Sinus arrhythmia keeps its P waves.',
      pac: 'Premature atrial complexes are extra beats on a sinus background. The whole strip here is irregular and P-less.',
      flu: 'Flutter waves are continuous and organised, like a saw. Fibrillation is chaotic.'
    },
    rhythmText: 'Atrial fibrillation, ventricular rate controlled.',
    morph: 'Narrow QRS. Do not quote a single QTc with confidence when the rhythm is irregular.',
    points: [
      'New atrial fibrillation is a stroke-risk decision, not only a rate decision. Use CHA2DS2-VASc and check the blood pressure, thyroid, and a recent echo plan.',
      'Rate control without a plan for anticoagulation is an incomplete clinic visit.',
      'She is stable, so this is not an ambulance call, but it should not wait weeks.'
    ],
    next: 'urgent',
    nextText: 'Same-day medical or emergency assessment to confirm the rhythm, check labs, and start the stroke and rate plan. Do not send her home “to repeat the ECG next month”.',
    leads: ['II', 'V1']
  },
  {
    id: 'afr', layout: 'strip', cat: 'atrial', diff: 'core',
    title: 'Palpitations since breakfast',
    who: '71-year-old man',
    complaint: 'Sudden irregular palpitations for three hours. Mild breathlessness. No chest pain, still talking in sentences.',
    vitals: 'BP 136/88 · HR about 150, irregular · SpO2 96% · RR 18',
    cfg: { rhythm: 'afib', rate: 150, seed: 52 },
    ask: 'What is this, and where should he go?',
    choices: [
      ['af', 'Atrial fibrillation with a rapid ventricular rate — emergency department now'],
      ['svt', 'SVT — carotid sinus massage in the clinic'],
      ['vt', 'Ventricular tachycardia — shock immediately'],
      ['st', 'Sinus tachycardia from anxiety — reassure']
    ],
    answer: 'af',
    explain: 'Narrow, irregularly irregular, no P waves, rate well above 100. Blood pressure is holding, so he does not need a shock in the corridor, but he should not stay in clinic.',
    traps: {
      svt: 'SVT is regular. This R-R interval changes from beat to beat.',
      vt: 'The QRS is narrow. Do not defibrillate a stable narrow-complex rhythm.',
      st: 'Sinus tachycardia has P waves and a reason such as fever or bleeding. This baseline is fibrillatory.'
    },
    rhythmText: 'Atrial fibrillation with a rapid ventricular response.',
    morph: 'Narrow QRS. QT is hard to read at this rate.',
    points: [
      'Stable rapid AF goes to a monitored bed now, not to next week’s clinic.',
      'Unstable means hypotension, shock, severe pulmonary oedema, or ongoing ischaemia — that is an ambulance and electricity.',
      'He is stable by that definition, so urgent transfer beats an ambulance-only story, but do not keep him to “see if it settles”.'
    ],
    next: 'urgent',
    nextText: 'Send him to the emergency department now (ambulance if you cannot get a safe immediate transfer). Oxygen only if hypoxic. Do not start a casual AV-nodal blocker and send him home.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'flutter', layout: 'strip', cat: 'atrial', diff: 'core',
    title: 'A regular tachycardia at 150',
    who: '64-year-old man',
    complaint: 'Palpitations for a day. He had atrial flutter ablated years ago and stopped his anticoagulant.',
    vitals: 'BP 124/78 · HR 150, regular · comfortable',
    cfg: { rhythm: 'aflutter', flutterConduction: 2, seed: 53 },
    ask: 'What should you think of before you call this SVT?',
    choices: [
      ['flu', 'Atrial flutter with 2:1 conduction'],
      ['svt', 'AVNRT, and nothing else looks like this'],
      ['st', 'Sinus tachycardia at 150'],
      ['vt', 'Ventricular tachycardia']
    ],
    answer: 'flu',
    explain: 'A regular narrow tachycardia near 150 with continuous sawtooth atrial waves. Typical flutter runs near 300/min; 2:1 conduction lands near 150.',
    traps: {
      svt: 'SVT is the trap. Always look for flutter waves before you label a regular 150 as SVT.',
      st: 'Sinus at 150 should show discrete P waves with a flat baseline between them, and a reason to be that fast.',
      vt: 'The QRS is narrow.'
    },
    rhythmText: 'Atrial flutter, 2:1 conduction, ventricular rate about 150.',
    morph: 'Sawtooth best seen in lead II (and in the inferior leads on a 12-lead).',
    points: [
      'A regular narrow tachycardia at 150 is flutter until you have looked properly.',
      'Stroke risk is treated like atrial fibrillation. He has already stopped an anticoagulant — that belongs in the handover.',
      'Vagal manoeuvres or adenosine can unmask flutter waves. Do not do that unsupervised if you have not been signed off.'
    ],
    next: 'urgent',
    nextText: 'Emergency department today for rate control, monitoring, and an anticoagulation decision. He is stable, so this is urgent transfer rather than a shock in clinic.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'svt', layout: 'strip', cat: 'atrial', diff: 'core',
    title: 'Sudden racing heart',
    who: '29-year-old woman',
    complaint: 'Heart “switched on” 20 minutes ago while sitting. It has happened twice before and stopped on its own. No chest pain.',
    vitals: 'BP 108/70 · HR about 186, regular · talking · SpO2 99%',
    cfg: { rhythm: 'svt', rate: 186, seed: 54 },
    ask: 'What is the rhythm?',
    choices: [
      ['svt', 'SVT — a regular narrow tachycardia with no visible sinus P'],
      ['st', 'Sinus tachycardia'],
      ['af', 'Atrial fibrillation'],
      ['vt', 'Ventricular tachycardia']
    ],
    answer: 'svt',
    explain: 'Regular, narrow, about 180–190, and no sinus P wave sitting in front of the QRS. That is SVT until proved otherwise.',
    traps: {
      st: 'Sinus tachycardia rarely sits this fast in a seated, afebrile adult, and it keeps its P waves.',
      af: 'AF is irregular.',
      vt: 'VT is wide. Do not call a narrow QRS ventricular.'
    },
    rhythmText: 'Regular narrow-complex tachycardia, most consistent with SVT.',
    morph: 'QRS narrow. The QTc number from Bazett will look long at this rate — ignore it.',
    points: [
      'If she is stable, a vagal manoeuvre you have been taught is reasonable. If you have not been taught one, do not improvise carotid pressure.',
      'Adenosine is an emergency-department drug with a crash trolley, not a clinic drawer.',
      'The QT during a fast SVT is not a long-QT diagnosis.'
    ],
    next: 'urgent',
    nextText: 'Emergency department now if it is still running. Ambulance if she becomes hypotensive, faint, or you cannot move her safely. If it has already stopped, she still needs cardiology follow-up, not a shrug.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'pac', layout: 'strip', cat: 'ectopy', diff: 'core',
    title: 'Skipped beats after too much qahwa',
    who: '42-year-old man',
    complaint: 'Occasional “skipped beats” this week. He has been drinking strong qahwa late, and sleeping badly. No syncope, no pain.',
    vitals: 'BP 126/78 · HR 74 · examination unremarkable',
    cfg: { rhythm: 'sinus', ectopy: 'pac', rate: 74, seed: 65 },
    ask: 'What is the early beat?',
    choices: [
      ['pac', 'A premature atrial complex'],
      ['pvc', 'A premature ventricular complex'],
      ['af', 'A short run of atrial fibrillation'],
      ['m2', 'A dropped beat from Mobitz II']
    ],
    answer: 'pac',
    explain: 'Most of the strip is sinus. One beat comes early, preceded by a P wave that is not the same as the sinus P, and the QRS stays narrow.',
    traps: {
      pvc: 'A PVC is wide, bizarre, and usually has no conducting P wave.',
      af: 'One early beat does not make the whole rhythm irregularly irregular.',
      m2: 'Mobitz II is a sinus P that fails to conduct. Here the early beat does conduct.'
    },
    rhythmText: 'Sinus rhythm with a premature atrial complex.',
    morph: 'The early QRS looks like the sinus QRS. That is the point.',
    points: [
      'PACs are common. Ask about caffeine, nicotine, alcohol, and sleep before you order a pile of tests.',
      'Red flags: syncope, exertional symptoms, a family history of sudden death, or a very heavy burden.',
      'Reassure, reduce the trigger, and review if they become constant.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic. No urgent referral for an occasional PAC in a well adult.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'bigeminy', layout: 'strip', cat: 'ectopy', diff: 'core',
    title: 'Every other beat is wide',
    who: '58-year-old woman',
    complaint: 'Strong palpitations for two days. No syncope, no chest pain, no heart-failure symptoms.',
    vitals: 'BP 134/80 · pulse feels bigeminal · SpO2 98%',
    cfg: { rhythm: 'sinus', ectopy: 'bigeminy', rate: 70, seed: 64 },
    ask: 'What is the pattern?',
    choices: [
      ['big', 'Ventricular bigeminy'],
      ['af', 'Atrial fibrillation'],
      ['vt', 'Sustained ventricular tachycardia'],
      ['lbbb', 'Sinus rhythm with left bundle branch block']
    ],
    answer: 'big',
    explain: 'A narrow sinus beat and a wide, different beat alternate. The wide beat is early and is not conducted from a P wave. That is ventricular bigeminy.',
    traps: {
      af: 'AF does not alternate one narrow and one wide morphology like a metronome.',
      vt: 'VT is a run of wide beats. Here a sinus beat returns every time.',
      lbbb: 'Bundle branch block widens every QRS in the same way. These alternate.'
    },
    rhythmText: 'Sinus rhythm with ventricular bigeminy.',
    morph: 'The PVC is wide and points the other way from the sinus QRS in lead II, with a pause after it.',
    points: [
      'Bigeminy is a high ectopic burden, not a single innocent PVC.',
      'Stable and pain-free can stay out of the emergency department, but she needs an echo and a proper review, not a “palpitations — reassure” stamp.',
      'Syncope, chest pain, or heart failure would change this to an emergency transfer.'
    ],
    next: 'clinic',
    nextText: 'Clinic management with prompt outpatient echo and cardiology. Give clear safety-net advice. Do not start amiodarone in the corridor.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'avb1', layout: '12', cat: 'block', diff: 'core',
    title: 'Pre-operative ECG for a cataract',
    who: '70-year-old man',
    complaint: 'Listed for cataract surgery. No dizziness, no syncope. His only drug is amlodipine.',
    vitals: 'BP 136/78 · HR 66, regular',
    cfg: { rhythm: 'sinus', avblock: 'first', prInterval: 280, rate: 66, seed: 14 },
    ask: 'What is the conduction finding?',
    choices: [
      ['av1', 'First-degree AV block'],
      ['nsr', 'Normal sinus rhythm, PR normal'],
      ['m1', 'Mobitz I'],
      ['lbbb', 'Left bundle branch block']
    ],
    answer: 'av1',
    explain: 'Every P conducts, and the PR is about 280 ms. That is first-degree block. The QRS is not wide.',
    traps: {
      nsr: 'Normal PR stops at 200 ms. This one is longer than a large square.',
      m1: 'Mobitz I changes the PR and then drops a beat. This PR is long but fixed, and nothing is dropped.',
      lbbb: 'The QRS is narrow. First-degree block is an AV-node delay, not a bundle branch block.'
    },
    rhythmText: 'Sinus rhythm with first-degree AV block.',
    morph: 'PR about 280 ms. QRS narrow. No ST elevation.',
    points: [
      'PR over 200 ms, every beat conducted, QRS narrow: first-degree block.',
      'Asymptomatic first-degree block with a narrow QRS is usually watched, not paced.',
      'Check the drug list (beta-blocker, verapamil, digoxin) even though this man is only on amlodipine.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic. Document it, compare with any old ECG, and refer routinely only if symptoms appear or the PR is getting much longer.',
    leads: ['II']
  },
  {
    id: 'mobitz1', layout: 'strip', cat: 'block', diff: 'core',
    title: 'Dizzy in the evening',
    who: '73-year-old man',
    complaint: 'Two evenings of feeling faint when he stands. No full syncope, no chest pain.',
    vitals: 'BP 128/70 sitting · HR irregular in groups · alert',
    cfg: { rhythm: 'sinus', avblock: 'mobitz1', blockRatio: 3, rate: 72, seed: 61 },
    ask: 'What AV block is this?',
    choices: [
      ['m1', 'Second-degree type I (Mobitz I, Wenckebach)'],
      ['m2', 'Second-degree type II (Mobitz II)'],
      ['av1', 'First-degree block only'],
      ['chb', 'Third-degree block']
    ],
    answer: 'm1',
    explain: 'The PR lengthens from beat to beat (about 140, then 210, then 255 ms) and then a QRS is dropped. After the drop the PR is short again.',
    traps: {
      m2: 'Mobitz II keeps a constant PR and then drops a beat without warning. Here the PR is stretching.',
      av1: 'First-degree block does not drop a QRS.',
      chb: 'In complete heart block no P wave conducts. Here most P waves still conduct, until one fails.'
    },
    rhythmText: 'Mobitz I. Group beating, lengthening PR, then a drop.',
    morph: 'QRS stays narrow, which fits a block in the AV node.',
    points: [
      'Wenckebach: the PR walks out, then one beat is missing. The R-R often shortens just before the drop.',
      'A narrow-QRS Mobitz I at night can be vagal. Daytime symptoms still deserve monitoring, not a “benign, ignore” label.',
      'He is dizzy. That is not a routine six-week letter.'
    ],
    next: 'urgent',
    nextText: 'Same-day emergency assessment on a monitor. Review AV-nodal drugs. He does not automatically need an ambulance if he is sitting up and stable, but he should not go home to wait.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'mobitz2', layout: 'strip', cat: 'block', diff: 'stretch',
    title: 'A dropped beat and a wide QRS',
    who: '76-year-old woman',
    complaint: 'She fainted once this morning and is pale. The faint lasted seconds. She is awake now.',
    vitals: 'BP 104/64 · HR about 50, grouped · alert but washed out',
    cfg: { rhythm: 'sinus', avblock: 'mobitz2', blockRatio: 3, ivcd: 'rbbb', rate: 68, seed: 62 },
    ask: 'Which block is this?',
    choices: [
      ['m2', 'Mobitz II second-degree AV block'],
      ['m1', 'Mobitz I'],
      ['rbbb', 'Right bundle branch block with no AV block'],
      ['pac', 'Premature atrial complexes']
    ],
    answer: 'm2',
    explain: 'P waves march. The PR of the beats that conduct does not lengthen. Then a P wave produces no QRS. The QRS is wide (right bundle branch block pattern).',
    traps: {
      m1: 'Mobitz I lengthens the PR before the drop, and the QRS is usually narrow.',
      rbbb: 'The bundle branch block is real, but it is not the whole story. Beats are being dropped.',
      pac: 'The non-conducted event is an on-time sinus P, not an early atrial beat.'
    },
    rhythmText: 'Mobitz II with a wide QRS (RBBB pattern).',
    morph: 'Fixed PR on conducted beats, sudden drop, wide QRS. This block is below the AV node until proved otherwise.',
    points: [
      'Mobitz II can progress to complete heart block with a slow escape. It is not “a bit of Wenckebach”.',
      'A wide QRS makes a ventricular escape more likely if she loses conduction entirely.',
      'Syncope plus Mobitz II is an emergency, even if she is talking when you see the strip.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance. Keep her monitored and lying down. Do not send her by private car. Pacing may be needed; that decision is not made in clinic.',
    leads: ['II', 'V1'],
    stripLeads: ['II']
  },
  {
    id: 'chb', layout: 'strip', cat: 'block', diff: 'core',
    title: 'Very slow and wide',
    who: '80-year-old man',
    complaint: 'Collapsed at home, now drowsy but rousable. No chest pain he can describe.',
    vitals: 'BP 88/54 · HR 34 · cool hands · SpO2 94%',
    cfg: { rhythm: 'sinus', avblock: 'third', atrialRate: 90, escapeSite: 'ventricular', escapeRate: 32, rate: 90, seed: 63 },
    ask: 'What is the rhythm?',
    choices: [
      ['chb', 'Third-degree (complete) AV block with a ventricular escape'],
      ['sb', 'Sinus bradycardia'],
      ['af', 'Slow atrial fibrillation'],
      ['m1', 'Mobitz I']
    ],
    answer: 'chb',
    explain: 'P waves at about 90/min and wide QRS complexes at about 32/min. They are not related. No P wave conducts. That is complete heart block with a ventricular escape.',
    traps: {
      sb: 'Sinus bradycardia still has a fixed PR. Here the P waves walk through the QRS.',
      af: 'The atrial activity is organised P waves, not fibrillation, and the ventricles are regular and slow.',
      m1: 'Mobitz I still conducts most beats. Nothing is conducting here.'
    },
    rhythmText: 'Complete heart block. Atrial rate about 90, ventricular escape about 32, wide QRS.',
    morph: 'The escape is wide, so it is ventricular, not a comfortable junctional escape.',
    points: [
      'Complete heart block with hypotension is a peri-arrest rhythm in primary care.',
      'A narrow, faster escape (40–60) is junctional and slightly less grim, but it is still complete heart block.',
      'Do not “treat with atropine and see” as the whole plan. He needs a monitored transfer and likely pacing.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance now. Lie him flat, monitor, and be ready for CPR. Say “complete heart block, hypotensive” when you hand over.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'rbbb', layout: '12', cat: 'conduction', diff: 'core',
    title: 'A wide QRS found on a medical',
    who: '55-year-old man',
    complaint: 'Insurance medical. No chest pain, no syncope. He did not know about any old ECG.',
    vitals: 'BP 132/82 · HR 74 · no murmur',
    cfg: { rhythm: 'sinus', ivcd: 'rbbb', rate: 74, seed: 31 },
    ask: 'What conduction pattern is this?',
    choices: [
      ['rbbb', 'Right bundle branch block'],
      ['lbbb', 'Left bundle branch block'],
      ['vt', 'Ventricular tachycardia'],
      ['wpw', 'Wolff–Parkinson–White']
    ],
    answer: 'rbbb',
    explain: 'QRS is wide (about 140 ms). V1 has a terminal positive deflection (rsR′ pattern) and I and V6 have a wide S wave. The rhythm is sinus, not a run of ventricular beats.',
    traps: {
      lbbb: 'LBBB is a wide negative QRS in V1 and a monophasic R in I and V6. This is the opposite in V1.',
      vt: 'VT is a tachycardia of wide beats. The rate here is normal and P waves conduct.',
      wpw: 'WPW has a short PR and a delta wave. The PR here is normal.'
    },
    rhythmText: 'Sinus rhythm with right bundle branch block.',
    morph: 'QRS about 140 ms. Terminal R′ in V1, slurred S in I and V6. Some ST depression in V1 is the usual discordant change, not an anterior STEMI.',
    points: [
      'RBBB can be an incidental finding. It can also be new lung disease, a pulmonary embolus, or coronary disease — the history decides.',
      'New RBBB with chest pain is a different case from RBBB on an insurance form.',
      'Do not call the discordant ST-T in V1 a STEMI.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic. Compare with an old ECG if you can get one. Arrange routine echo if it seems new and unexplained. No emergency transfer today.',
    leads: ['V1', 'I', 'V6']
  },
  {
    id: 'lbbb', layout: '12', cat: 'conduction', diff: 'core',
    title: 'New wide QRS, no pain',
    who: '69-year-old woman',
    complaint: 'Tired for a month. No chest pain, no syncope. No old ECG in the file. Hypertension for years.',
    vitals: 'BP 148/86 · HR 76 · no oedema · lungs clear',
    cfg: { rhythm: 'sinus', ivcd: 'lbbb', rate: 76, seed: 32 },
    ask: 'What is the QRS pattern?',
    choices: [
      ['lbbb', 'Left bundle branch block'],
      ['rbbb', 'Right bundle branch block'],
      ['lvh', 'Left ventricular hypertrophy with a narrow QRS'],
      ['vt', 'A ventricular escape rhythm']
    ],
    answer: 'lbbb',
    explain: 'QRS about 150 ms. V1 is a wide negative complex. I, aVL, V5 and V6 are wide monophasic R waves. ST and T point opposite the QRS, which is the usual discordance.',
    traps: {
      rbbb: 'RBBB is positive in V1. This V1 is negative.',
      lvh: 'Voltage can be tall in LBBB, but a narrow QRS is not LBBB. This QRS is wide.',
      vt: 'She is in sinus rhythm at a normal rate. An escape rhythm would be slow and usually without conducted P waves.'
    },
    rhythmText: 'Sinus rhythm with left bundle branch block.',
    morph: 'QRS about 150 ms. Appropriate discordance: ST depression and T inversion in the lateral leads, ST elevation in V1. That pattern alone is not a STEMI.',
    points: [
      'New LBBB without pain still needs a cause: hypertension, cardiomyopathy, coronary disease. She needs an echo and cardiology, not a same-day ambulance.',
      'New LBBB with ischaemic pain is an ambulance. The history is doing as much work as the ECG.',
      'The QTc looks longer because the QRS is wide. Do not add a long-QT label on top.'
    ],
    next: 'urgent',
    nextText: 'Urgent cardiology referral (days, not months) and an echo. She can leave clinic if she stays pain-free and you have given safety-net advice for chest pain or syncope.',
    leads: ['V1', 'I', 'V6']
  },
  {
    id: 'lafb', layout: '12', cat: 'conduction', diff: 'stretch',
    title: 'Left axis on a well man',
    who: '61-year-old man',
    complaint: 'Driver medical. No symptoms.',
    vitals: 'BP 128/80 · HR 70',
    cfg: { rhythm: 'sinus', ivcd: 'lafb', axis: 'lad', rate: 70, seed: 33 },
    ask: 'Why is the axis leftward?',
    choices: [
      ['lafb', 'Left anterior fascicular block'],
      ['lbbb', 'Left bundle branch block'],
      ['inf', 'Old inferior infarct as the only explanation'],
      ['rad', 'Right axis deviation']
    ],
    answer: 'lafb',
    explain: 'Lead I is positive and the inferior leads (II, III, aVF) are negative, so the axis is left (about −50°). There is a small q in I and aVL and an rS in the inferior leads. The QRS is not bundle-branch wide.',
    traps: {
      lbbb: 'LBBB needs a QRS of 120 ms or more and a different chest-lead pattern. This QRS is about 100 ms.',
      inf: 'An old inferior infarct can left-shift the axis, but the classic rS inferiorly with qR in I/aVL is the fascicular pattern. Do not invent Q waves that dominate.',
      rad: 'Right axis would be negative in I and positive in aVF. This is the reverse.'
    },
    rhythmText: 'Sinus rhythm, left anterior fascicular block, left axis.',
    morph: 'qR in I and aVL, rS in II, III and aVF. QRS about 100 ms.',
    points: [
      'Left axis is lead I up and aVF down. Confirm it is not just a clumsy lead placement.',
      'Isolated LAFB in a symptom-free adult is often watched.',
      'LAFB plus RBBB is bifascicular block. That is a different, more serious page — this case is LAFB alone.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic. No urgent referral for isolated, asymptomatic LAFB.',
    leads: ['I', 'aVL', 'II', 'III', 'aVF']
  },
  {
    id: 'lvh', layout: '12', cat: 'chamber', diff: 'core',
    title: 'Years of high blood pressure',
    who: '60-year-old man',
    complaint: 'Headaches and a home BP diary full of 160s. No chest pain today.',
    vitals: 'BP 168/98 · HR 72 · BMI 31',
    cfg: { rhythm: 'sinus', chambers: 'lvh_strain', rate: 72, seed: 34 },
    ask: 'What is the main ECG diagnosis?',
    choices: [
      ['lvh', 'Left ventricular hypertrophy with strain'],
      ['stemi', 'Lateral STEMI'],
      ['lbbb', 'Left bundle branch block'],
      ['peri', 'Pericarditis']
    ],
    answer: 'lvh',
    explain: 'Very tall R waves laterally and deep S waves in the right chest leads, with downsloping ST depression and T inversion in I, aVL, V5 and V6. The QRS is not wide enough for LBBB. This is voltage plus strain.',
    traps: {
      stemi: 'Strain depresses the ST segment in the leads with the tall R. A STEMI elevates the ST segment in a coronary territory.',
      lbbb: 'LBBB is a wide QRS. This QRS is about 100 ms.',
      peri: 'Pericarditis elevates ST widely. This tracing depresses the lateral ST segment.'
    },
    rhythmText: 'Sinus rhythm.',
    morph: 'LVH voltage (deep S in V1–V2, tall R in V5–V6) and lateral strain. The Sokolow-type sum is in the hypertrophy range on this model.',
    points: [
      'Strain is asymmetrical ST depression and T inversion in the lateral leads. It follows the big voltage.',
      'The treatment is the blood pressure, plus an echo to look at the muscle and the aortic valve.',
      'Do not thrombolyse or “activate the cath lab” for strain. Do activate it if the story is ischaemic pain and the ST segment is elevated.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic: treat the blood pressure, arrange an echo, and review. Urgent referral only if pain, heart failure, or a pressure that will not come down safely.',
    leads: ['V1', 'V5', 'V6', 'I', 'aVL']
  },
  {
    id: 'stemi-inf', layout: '12', cat: 'acs', diff: 'core',
    title: 'Heavy pain and a slow pulse',
    who: '59-year-old man with long-standing diabetes',
    complaint: '40 minutes of heavy central pain going to the jaw, with sweat and nausea. He first thought it was indigestion after iftar.',
    vitals: 'BP 98/62 · HR 52 · pale · SpO2 96%',
    cfg: { rhythm: 'sinus_brady', rate: 52, ischemia: 'inferior', severity: 'moderate', seed: 21 },
    ask: 'What is the diagnosis?',
    choices: [
      ['inf', 'Inferior STEMI'],
      ['peri', 'Acute pericarditis'],
      ['early', 'Early repolarisation'],
      ['pe', 'The ECG is non-specific — send him home on antacid']
    ],
    answer: 'inf',
    explain: 'ST elevation in II, III and aVF, about 2 mm, a little higher in III than in II, with reciprocal depression in aVL. He is bradycardic and hypotensive. That is an inferior STEMI, often the right coronary artery.',
    traps: {
      peri: 'Pericarditis is widespread and concave, and it does not pick out II, III and aVF with reciprocal change in aVL. The pain is also the wrong pain.',
      early: 'Early repolarisation is a well young person, usually in the chest leads, not a grey sweating man.',
      pe: 'This ECG is specific. Sending him home would be a serious error.'
    },
    rhythmText: 'Sinus bradycardia, as the right coronary artery often supplies the sinus node.',
    morph: 'ST elevation II, III, aVF. Reciprocal ST depression in aVL. Lead I is not the dramatic lead here.',
    points: [
      'Inferior STEMI: elevation in II, III, aVF, reciprocal in aVL. If III is higher than II, think right coronary artery.',
      'Bradycardia and low blood pressure fit. Ask about right-ventricular involvement before anyone gives nitrate: a V4R is ideal, and a falling pressure after nitrate is a warning.',
      'Aspirin 300 mg chewed if there is no true allergy or active bleeding, then do not delay the ambulance to finish a perfect history.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance for primary PCI. Aspirin if safe. Monitor. He must not drive himself. Tell EMS “inferior STEMI, bradycardic, hypotensive”.',
    leads: ['II', 'III', 'aVF', 'aVL']
  },
  {
    id: 'stemi-ant', layout: '12', cat: 'acs', diff: 'core',
    title: 'Crushing pain, fast pulse',
    who: '52-year-old man',
    complaint: '25 minutes of crushing chest pain and sweat. He is frightened.',
    vitals: 'BP 108/70 · HR 108 · clammy · SpO2 95%',
    cfg: { rhythm: 'sinus_tach', rate: 108, ischemia: 'extensive_anterior', severity: 'marked', seed: 23 },
    ask: 'Where is the ST elevation?',
    choices: [
      ['ant', 'Extensive anterior STEMI'],
      ['inf', 'Inferior STEMI only'],
      ['early', 'Early repolarisation in a tachycardic man'],
      ['lbbb', 'Left bundle branch block']
    ],
    answer: 'ant',
    explain: 'ST elevation from V1 through V6 and in I and aVL, several millimetres in the mid-chest leads, with reciprocal depression in III. The QRS is not a bundle branch block. This is a proximal LAD-type anterior STEMI.',
    traps: {
      inf: 'The inferior leads are not the ones elevated. III is depressed, which is reciprocal.',
      early: 'Early repolarisation does not look like this and does not come with crushing pain and sweat.',
      lbbb: 'The QRS is narrow. LBBB would be wide and negative in V1.'
    },
    rhythmText: 'Sinus tachycardia.',
    morph: 'Marked ST elevation V1–V6, I and aVL. Reciprocal ST depression in III. aVF is only mildly depressed on this model, so do not hang the diagnosis on aVF.',
    points: [
      'Anterior territory is the chest leads. Extensive means the lateral leads join in.',
      'This is a large muscle. Expect pump failure more than the bradycardia of an inferior infarct.',
      'Same immediate actions as any STEMI: ambulance, aspirin if safe, monitor. Do not wait for a troponin.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance for primary PCI now. Aspirin if safe. Stay with him. Say “extensive anterior STEMI”.',
    leads: ['V1', 'V2', 'V3', 'V4', 'I', 'aVL', 'III']
  },
  {
    id: 'hyperk', layout: '12', cat: 'metabolic', diff: 'core',
    title: 'Weakness on an ACE inhibitor and spironolactone',
    who: '58-year-old man',
    complaint: 'Three days of weakness. Stage 4 chronic kidney disease. He takes lisinopril and spironolactone, and he has had diarrhoea for four days. No chest pain.',
    vitals: 'BP 154/88 · HR 68 · looks tired',
    cfg: { pattern: 'hyperk_moderate', rate: 68, seed: 41 },
    ask: 'What metabolic pattern is this?',
    choices: [
      ['hk', 'Hyperkalaemia'],
      ['stemi', 'Anterior STEMI, because the T waves are tall'],
      ['lqts', 'Long QT from a drug'],
      ['early', 'Early repolarisation']
    ],
    answer: 'hk',
    explain: 'T waves are tall and peaked, especially in the chest leads, P waves are very small, and the QRS is mildly wide (about 125 ms). With this history that is hyperkalaemia until the lab says otherwise.',
    traps: {
      stemi: 'A STEMI lifts the ST segment in a territory. A peaked T of hyperkalaemia is narrow-based and widespread, and the history is renal, not pain.',
      lqts: 'The QT here is not long. Hyperkalaemia shortens or distorts the T; it does not draw out a long ST segment.',
      early: 'Early repolarisation has a J-point notch in a well person. It does not flatten the P wave.'
    },
    rhythmText: 'Sinus rhythm, very small P waves.',
    morph: 'Peaked T waves, QRS about 125 ms. On this synthetic tracing the PR still measures near 160 ms. In life, moderate hyperkalaemia often lengthens the PR as well — do not wait for a long PR before you act.',
    points: [
      'Peaked T, flattening P, widening QRS, then a sine wave. He is already past the “peaked T only” stage.',
      'This can become a cardiac arrest rhythm. The treatment (intravenous calcium if the ECG is changing) happens in a resus bay, not by waiting for the potassium number in clinic.',
      'Tell the ambulance crew what you suspect so calcium is ready.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance. Say “suspected severe hyperkalaemia, wide QRS”. Do not send him in a family car to “repeat the labs”.',
    leads: ['V3', 'V4', 'II']
  },
  {
    id: 'longqt', layout: '12', cat: 'metabolic', diff: 'stretch',
    title: 'A long QT on two interacting drugs',
    who: '45-year-old woman',
    complaint: 'On citalopram. A colleague started clarithromycin yesterday for a chest infection. She feels light-headed, has not fainted.',
    vitals: 'BP 118/74 · HR 64, regular · still talking normally',
    cfg: { pattern: 'lqts', rate: 64, seed: 42 },
    ask: 'What is the important measurement?',
    choices: [
      ['qt', 'Markedly prolonged QT'],
      ['av1', 'First-degree AV block'],
      ['stemi', 'Inferior STEMI'],
      ['nsr', 'Normal ECG — the drugs are irrelevant']
    ],
    answer: 'qt',
    explain: 'The QT is about 570 ms and the Bazett QTc is about 590 ms at a rate of 64. The QRS is narrow, so this is not a wide-QRS illusion. Two QT-prolonging drugs are in the history.',
    traps: {
      av1: 'The PR is normal. The long interval is the QT.',
      stemi: 'There is no territorial ST elevation.',
      nsr: 'A QTc near 590 ms is not normal, and the drug pair is a known risk for torsades.'
    },
    rhythmText: 'Sinus rhythm, rate about 64.',
    morph: 'QT about 570 ms, QTc about 590 ms (Bazett). Measure in lead II or V5, from QRS onset to T offset. The T wave is broad.',
    points: [
      'Macrolides plus citalopram are a classic QT pair. Stop the macrolide.',
      'A QTc over 500 ms, especially near 590, can degenerate into torsades even before the first syncope.',
      'She needs a monitored bed today, not a phone call to stop the antibiotic and a review next week.'
    ],
    next: 'urgent',
    nextText: 'Emergency department today for monitoring, electrolytes (potassium and magnesium), and stopping the offending drugs. Ambulance if she faints or the palpitations become sustained.',
    leads: ['II', 'V5']
  },
  {
    id: 'wpw', layout: '12', cat: 'conduction', diff: 'stretch',
    title: 'Palpitations that stopped in the waiting room',
    who: '27-year-old man',
    complaint: 'Half an hour of racing heart, now settled. It has happened three times this year. No syncope.',
    vitals: 'BP 122/74 · HR 74, regular now · well',
    cfg: { rhythm: 'sinus', ivcd: 'wpw', wpwType: 'a', prInterval: 95, rate: 74, seed: 43 },
    ask: 'What pattern is present now that he is back in sinus?',
    choices: [
      ['wpw', 'Pre-excitation (WPW pattern)'],
      ['lbbb', 'Left bundle branch block'],
      ['stemi', 'Ischaemia, because the ST segment is abnormal'],
      ['av1', 'First-degree AV block']
    ],
    answer: 'wpw',
    explain: 'The PR is short (about 95 ms), the QRS upstroke is slurred (a delta wave), and the QRS is wider than normal (about 125 ms). Secondary ST-T change is part of pre-excitation. It is not a STEMI.',
    traps: {
      lbbb: 'LBBB has a normal or long PR and no delta wave. The PR here is short.',
      stemi: 'The ST-T change of WPW follows the abnormal depolarisation. Do not call it infarction in a settled 27-year-old.',
      av1: 'First-degree block is a long PR. This PR is short.'
    },
    rhythmText: 'Sinus rhythm with pre-excitation.',
    morph: 'Short PR, delta wave, QRS about 125 ms, secondary ST-T change. Chest-lead delta polarity in this model is not reliable enough to call type A versus type B. Family medicine needs the pattern, not the pathway map.',
    points: [
      'WPW in sinus is a clue that a future tachycardia may be pre-excited.',
      'If atrial fibrillation ever conducts over the accessory pathway, the QRS becomes irregular and very fast and wide. AV-nodal blockers (verapamil, digoxin, and adenosine used casually) are then the wrong drugs.',
      'He needs cardiology for risk stratification, not a reassurance that “the ECG is odd but fine”.'
    ],
    next: 'urgent',
    nextText: 'Urgent cardiology referral. He can leave today if he is in sinus and well, with advice to return immediately for sustained palpitations, syncope, or chest pain. Do not start a beta-blocker “to be safe” unless cardiology has asked for it.',
    leads: ['II', 'V5', 'V1']
  },
  {
    id: 'early', layout: '12', cat: 'mimic', diff: 'stretch',
    title: 'Chest pain at a football screening',
    who: '22-year-old man',
    complaint: 'Club screening before the season. He mentions a day of sharp pain that he can press on. It is not related to exertion. No viral illness.',
    vitals: 'BP 118/70 · HR 60 · looks well · pain reproduced by palpation',
    cfg: { pattern: 'early_repol', rate: 60, seed: 44 },
    ask: 'What is the best fit?',
    choices: [
      ['early', 'Benign early repolarisation'],
      ['stemi', 'Anterior STEMI'],
      ['peri', 'Acute pericarditis'],
      ['lbbb', 'Left bundle branch block']
    ],
    answer: 'early',
    explain: 'Mild concave ST elevation in the chest leads (most in V2–V4), tall T waves, a hint of a J-point notch, and no reciprocal depression. He is young, well, and the pain is reproducible on the chest wall.',
    traps: {
      stemi: 'A STEMI is territorial, often convex, and the patient is unwell. Reciprocal change is the friend that early repolarisation does not have.',
      peri: 'Pericarditis is usually more widespread, often with PR depression, and the pain is positional and pleuritic, often after a virus. Pressing the chest wall should not reproduce it.',
      lbbb: 'The QRS is narrow.'
    },
    rhythmText: 'Sinus bradycardia, fit young adult.',
    morph: 'Concave STE mainly in V2–V4, tall precordial T waves, little change in the limb leads. The elevation on this model is about 1 mm, which is realistic and easy to over-call.',
    points: [
      'Early repolarisation is a diagnosis you earn by excluding the dangerous mimics, not a rubber stamp.',
      'The clinical story is half the ECG. Reproducible chest-wall pain in a well 22-year-old is not a STEMI story.',
      'If the pain were heavy, or the ST segment convex, or there was reciprocal depression, you would abandon this label.'
    ],
    next: 'clinic',
    nextText: 'Manage in clinic: explain, simple analgesia, and safety-net. No ambulance. If you are not sure it is early repolarisation, it is reasonable to get a same-day senior opinion rather than guess.',
    leads: ['V2', 'V3', 'V4']
  },
  {
    id: 'peri', layout: '12', cat: 'mimic', diff: 'stretch',
    title: 'Pain worse when he lies flat',
    who: '31-year-old man',
    complaint: 'Two days of sharp pain, worse lying down, better sitting forward. A sore throat last week. No risk factors for coronary disease.',
    vitals: 'BP 122/76 · HR 104 · temperature 37.6°C · rub not heard',
    cfg: { pattern: 'pericarditis', rhythm: 'sinus_tach', rate: 104, seed: 45 },
    ask: 'Which diagnosis fits the ECG and the story together?',
    choices: [
      ['peri', 'Acute pericarditis'],
      ['stemi', 'Inferior STEMI'],
      ['early', 'Early repolarisation'],
      ['pe', 'Pulmonary embolism, as the only possibility']
    ],
    answer: 'peri',
    explain: 'There is widespread, gentle, concave ST elevation rather than one coronary territory, the rate is fast, and the pain is positional after a virus. aVR tends to sit the other way. That is pericarditis until an echo has excluded an effusion.',
    traps: {
      stemi: 'Inferior STEMI picks II, III and aVF and depresses aVL. It does not lift almost everywhere, and the pain is not better sitting forward.',
      early: 'Early repolarisation is usually a slow, well person with the change concentrated in V2–V4. He is febrile and tachycardic and the pain is pericardial.',
      pe: 'PE can cause sinus tachycardia, but it does not produce this diffuse ST pattern. Keep PE in mind if he is hypoxic; he is not.'
    },
    rhythmText: 'Sinus tachycardia.',
    morph: 'Diffuse concave ST elevation of about 1 mm, including limb and chest leads. PR-segment depression is part of the real diagnosis and is only subtle on this model — do not require a dramatic PR shift before you suspect pericarditis.',
    points: [
      'Positional pain, recent virus, diffuse concave STE, tachycardia. Reciprocal depression is absent except the usual aVR/V1 behaviour.',
      'He still needs an emergency department: the ECG does not tell you the effusion size, and a large effusion is the complication that kills.',
      'NSAID plus colchicine is the later treatment, after ACS and effusion have been thought about. Do not start that bundle in the corridor and send him home.'
    ],
    next: 'urgent',
    nextText: 'Emergency department today for an echo and a proper ACS exclude. Ambulance if he becomes hypotensive, severely breathless, or you suspect tamponade.',
    leads: ['I', 'II', 'aVR', 'V2', 'V5']
  },
  {
    id: 'vt', layout: 'strip', cat: 'ventricular', diff: 'core',
    title: 'Wide, fast, and regular',
    who: '68-year-old man',
    complaint: 'Sudden breathlessness and pounding. Previous myocardial infarction. He is sweaty but awake.',
    vitals: 'BP 96/60 · HR about 156, regular · SpO2 93%',
    cfg: { rhythm: 'vtach', rate: 156, avDissociation: true, atrialRate: 78, vtOrigin: 'rv', seed: 55 },
    ask: 'What do you call a regular wide tachycardia in this man?',
    choices: [
      ['vt', 'Ventricular tachycardia — treat it as VT'],
      ['svt', 'SVT with bundle branch block, so treat it as SVT'],
      ['flu', 'Atrial flutter'],
      ['af', 'Atrial fibrillation']
    ],
    answer: 'vt',
    explain: 'Regular, wide, about 156. He has had an infarct and his blood pressure is falling. In primary care that is VT. AV dissociation may be buried in the T wave at this rate; you do not need to see it before you act.',
    traps: {
      svt: 'SVT with aberrancy exists, but a previous infarct plus a sick patient means you assume VT. Guessing SVT and giving the wrong drug is how people deteriorate.',
      flu: 'Flutter is a narrow sawtooth unless there is also a bundle branch block, and it is not this wide sine-like rhythm.',
      af: 'AF is irregular.'
    },
    rhythmText: 'Monomorphic ventricular tachycardia, about 156.',
    morph: 'Wide QRS (about 150 ms), regular. Axis on the model is leftward, consistent with a right-ventricular origin. Do not use the QTc.',
    points: [
      'Regular wide-complex tachycardia is VT until a specialist with the whole 12-lead proves otherwise.',
      'He is already hypotensive and hypoxic. This is not a clinic puzzle.',
      'If he loses his pulse, it is a shockable arrest.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance, put the defibrillator pads on, give oxygen, and be ready to shock if he becomes unstable or pulseless. Do not give verapamil.',
    leads: ['II'],
    stripLeads: ['II']
  },
  {
    id: 'vf', layout: 'strip', cat: 'ventricular', diff: 'core',
    title: 'The monitor looks chaotic',
    who: '74-year-old man',
    complaint: 'He was speaking, then collapsed in the clinic waiting room. No pulse. Someone has started chest compressions.',
    vitals: 'Unresponsive · no definite pulse · this is the monitor',
    cfg: { rhythm: 'vfib', seed: 56 },
    ask: 'What rhythm is this?',
    choices: [
      ['vf', 'Ventricular fibrillation'],
      ['vt', 'Pulsed ventricular tachycardia — feel for a pulse again and wait'],
      ['af', 'Coarse atrial fibrillation'],
      ['art', 'Loose-lead artefact — tap the electrode and observe']
    ],
    answer: 'vf',
    explain: 'A pulseless patient and a chaotic, disorganised line with no QRS complexes. That is ventricular fibrillation. It is a cardiac arrest, not a tracing to admire.',
    traps: {
      vt: 'VT can have a pulse. This man has no pulse, and the line is not a regular wide tachycardia. Either way you are in the arrest algorithm; VF is shocked.',
      af: 'AF has QRS complexes. There are none.',
      art: 'Artefact is a diagnosis for a patient who is awake and talking. He is not. Do not stop compressions to “clean the lead”.'
    },
    rhythmText: 'Ventricular fibrillation. No organised QRS.',
    morph: 'Chaotic undulations. Rate, PR, QRS and QT are not measurable.',
    points: [
      'No pulse plus VF: high-quality CPR, defibrillate as soon as a shock is available, then CPR again.',
      'Primary care clinics that see adults should know where the defibrillator is before this page appears.',
      'This case is recognition only. The app cannot replace a resuscitation drill.'
    ],
    next: 'ambulance',
    nextText: 'Ambulance and the cardiac-arrest algorithm now. Shock VF. Do not leave him to “see if a rhythm appears”.',
    leads: [],
    stripLeads: ['II']
  },
  {
    id: 'lara', layout: '12', cat: 'technical', diff: 'core',
    title: 'Pre-Hajj ECG that looks upside down',
    who: '63-year-old man',
    complaint: 'He needs a medical certificate before Hajj. No chest pain, no palpitations. The nurse has just stuck the leads on in a hurry.',
    vitals: 'BP 136/82 · HR 72 · well',
    cfg: { rhythm: 'sinus', rate: 72, artifact: 'la_ra_reversal', seed: 81 },
    ask: 'What is the first move?',
    choices: [
      ['swap', 'The arm electrodes are reversed — repeat the ECG'],
      ['stemi', 'Lateral infarct — aspirin and an ambulance'],
      ['dextro', 'Dextrocardia — refer for an echo today'],
      ['af', 'Atrial fibrillation']
    ],
    answer: 'swap',
    explain: 'Lead I is inverted (P and QRS both negative) while aVF is still normal. II and III have swapped places, and aVR with aVL. That is left-arm / right-arm reversal, not an infarct. He is well and this is a certificate visit.',
    traps: {
      stemi: 'An infarct does not flip the P wave in lead I. Check the electrodes before you treat the paper.',
      dextro: 'Dextrocardia also inverts lead I, but the chest leads then lose R-wave progression. Here the precordial leads still progress, because only the arms were swapped.',
      af: 'There is a P wave before every QRS. It is upside down in lead I because the arms are swapped.'
    },
    rhythmText: 'Sinus rhythm recorded with the arm leads reversed.',
    morph: 'Global inversion of lead I with a normal aVF is the signature. Repeat after swapping the arm electrodes back.',
    points: [
      'If lead I is upside down and the patient is well, fix the leads and print another page.',
      'Do not issue a Hajj or driving certificate on a technically bad tracing.',
      'The computer often calls this ischaemia. You are allowed to disagree.'
    ],
    next: 'clinic',
    nextText: 'Repeat the ECG in clinic with the arm leads checked. No ambulance and no aspirin.',
    leads: ['I', 'II', 'aVR', 'aVL']
  },
  {
    id: 'loose', layout: '12', cat: 'technical', diff: 'core',
    title: 'One chest lead has gone wild',
    who: '70-year-old woman',
    complaint: 'Hypertension follow-up. The tracing looks frightening in a single chest lead and ordinary everywhere else. She is comfortable.',
    vitals: 'BP 142/78 · HR 76 · talking',
    cfg: { rhythm: 'sinus', rate: 76, artifact: 'loose_lead', looseLead: 'V2', seed: 82 },
    ask: 'What is wrong with this page?',
    choices: [
      ['loose', 'The V2 electrode is loose'],
      ['vt', 'A run of ventricular tachycardia in V2 only'],
      ['stemi', 'A septal STEMI'],
      ['vf', 'Ventricular fibrillation']
    ],
    answer: 'loose',
    explain: 'Every lead is a readable sinus rhythm except V2, which is a noisy scribble in the middle of the page. A rhythm from the heart appears in more than one lead. A loose chest electrode appears in one.',
    traps: {
      vt: 'VT would be wide in every lead, and she would not be sitting comfortably at 76 bpm.',
      stemi: 'ST elevation is a shift of the segment, not a scribble that leaves the paper.',
      vf: 'VF has no pulse and no organised beats in any lead. She is talking, and lead II is sinus.'
    },
    rhythmText: 'Sinus rhythm. V2 is not a cardiac signal.',
    morph: 'Baseline chaos confined to V2. The other eleven leads, including the rhythm strip, are usable.',
    points: [
      'Look at neighbouring leads before you believe a single wild channel.',
      'Press the electrode, add gel if you have it, and repeat. Do not file this page.',
      'A real septal STEMI is a steady ST shift in V1–V2, not artefact.'
    ],
    next: 'clinic',
    nextText: 'Repeat the ECG in clinic. Nothing to refer until the page is clean and has been read.',
    leads: ['V2', 'V1', 'V3']
  },
  {
    id: 'tremor', layout: '12', cat: 'technical', diff: 'core',
    title: 'A shaky baseline in the limb leads',
    who: '78-year-old man',
    complaint: 'Parkinson’s disease. He is cold in the waiting room and the limb leads look like a tremor. No palpitations.',
    vitals: 'BP 130/74 · pulse regular to the finger · resting tremor of the hands',
    cfg: { rhythm: 'sinus', rate: 78, artifact: 'tremor', seed: 83 },
    ask: 'What are you looking at?',
    choices: [
      ['trem', 'Muscle artefact on a sinus rhythm'],
      ['af', 'Atrial fibrillation'],
      ['vf', 'Fine ventricular fibrillation'],
      ['flu', 'Atrial flutter']
    ],
    answer: 'trem',
    explain: 'The fuzz is worst in the limb leads, which is where a hand tremor shows up. Under it there is still a regular QRS with a P wave. His pulse to the finger is regular. Fibrillation and flutter are diagnoses of the atrial signal, not of the noise.',
    traps: {
      af: 'AF is an irregular ventricular rate with no P waves. Feel the pulse: it is regular.',
      vf: 'He is awake. VF is not compatible with a conversation.',
      flu: 'Flutter is a continuous saw at about 300/min, not a random tremor.'
    },
    rhythmText: 'Sinus rhythm with muscle tremor.',
    morph: 'High-frequency noise, larger in I, II, and III than in the chest leads.',
    points: [
      'Warm the hands, rest the arms on the couch, and repeat. Parkinson’s tremor is a classic fake atrial fibrillation.',
      'If you cannot get a clean page, say so. Do not anticoagulate a tremor.',
      'The computer is happy to call this atrial fibrillation. Check the patient.'
    ],
    next: 'clinic',
    nextText: 'Repeat a clean tracing in clinic. Manage his Parkinson’s and blood pressure as planned. No anticoagulation on this page.',
    leads: ['I', 'II', 'III']
  },
  {
    id: 'mains', layout: '12', cat: 'technical', diff: 'stretch',
    title: 'A regular ripple at 50 per second',
    who: '55-year-old woman',
    complaint: 'Diabetes review. The ECG cable is running next to the clinic’s power lead. A fine, perfectly regular ripple sits on every lead.',
    vitals: 'BP 128/76 · HR 70 · well',
    cfg: { rhythm: 'sinus', rate: 70, seed: 87 },
    mains: 50,
    ask: 'What is the ripple?',
    choices: [
      ['hz', '50 Hz mains interference'],
      ['af', 'Fibrillatory waves'],
      ['trem', 'Muscle tremor only'],
      ['stemi', 'Electrical alternans of a pericardial effusion']
    ],
    answer: 'hz',
    explain: 'Saudi mains power is 50 Hz. A perfectly regular 50-per-second ripple, the same in every lead, is the wall current getting into the cable. Turn on the 50 Hz notch (or move the cable off the power lead) and the sinus rhythm underneath is ordinary.',
    traps: {
      af: 'Fibrillatory waves are irregular and slower. Count the ripple: it is far too fast and too regular.',
      trem: 'Tremor is messier and usually worse in the limb leads of a shaking patient. She is still, and the ripple is metronomic.',
      stemi: 'Electrical alternans is every other QRS changing size, at the heart rate, not a 50 Hz buzz.'
    },
    rhythmText: 'Sinus rhythm plus 50 Hz interference.',
    morph: 'Use the notch control on this page. The QRS and P wave are still there once the ripple is quieter.',
    points: [
      'In the Kingdom the mains frequency is 50 Hz, not the 60 Hz many textbooks draw.',
      'One small square is 40 ms at 25 mm/s. A 50 Hz wave repeats every 20 ms, which is half a small square.',
      'Do not report a diagnosis on a page you have not tried to clean.'
    ],
    next: 'clinic',
    nextText: 'Move the cable, switch on the notch filter, and repeat. Clinic management of her diabetes continues. Nothing to refer on this tracing.',
    leads: ['II', 'I']
  },
  {
    id: 'wander', layout: '12', cat: 'technical', diff: 'core',
    title: 'The baseline is breathing',
    who: '24-year-old woman',
    complaint: 'She is anxious, sighing, and the baseline swings up and down. The nurse has asked you whether the ST segment is elevated.',
    vitals: 'BP 118/70 · HR 84 · deep breaths · no pain',
    cfg: { rhythm: 'sinus', rate: 84, artifact: 'wander', seed: 84 },
    ask: 'What should you call the wandering baseline?',
    choices: [
      ['wand', 'Baseline wander — repeat with quieter breathing'],
      ['stemi', 'Widespread ST elevation'],
      ['peri', 'Pericarditis'],
      ['af', 'Atrial fibrillation']
    ],
    answer: 'wand',
    explain: 'The whole signal, including the PR and TP segments, drifts slowly. That is respiration and a poor electrode contact, not an ST segment that has decided to leave the baseline. Ask her to breathe out and lie still, then reprint.',
    traps: {
      stemi: 'ST elevation stays up after the QRS and respects a coronary territory. Wander moves the whole beat, P wave included.',
      peri: 'Pericarditis is a steady concave shift plus a story of positional pain. She has neither.',
      af: 'The ventricular rhythm is regular and P waves are present, even while the baseline drifts.'
    },
    rhythmText: 'Sinus rhythm with baseline wander.',
    morph: 'Slow swing of the baseline across several leads. Do not measure ST on a sloping baseline.',
    points: [
      'ST is measured against the TP or PR segment of the same beat, not against a drifting page.',
      'Quiet breathing and fresh electrodes fix most of this.',
      'A machine that says “ST elevation” on a wandering page is not a diagnosis.'
    ],
    next: 'clinic',
    nextText: 'Repeat the ECG in clinic. Reassure her. No referral for the wander itself.',
    leads: ['II', 'V5']
  },
  {
    id: 'chestswap', layout: '12', cat: 'technical', diff: 'stretch',
    title: 'Tall R in V1 on a driving-licence medical',
    who: '40-year-old man',
    complaint: 'Driving-licence renewal. No breathlessness, no congenital history. Lead I looks normal, but the chest leads seem backwards.',
    vitals: 'BP 124/78 · HR 70 · no murmur',
    cfg: { rhythm: 'sinus', rate: 70, seed: 88 },
    swap: 'reverse-chest',
    ask: 'What is the likely explanation?',
    choices: [
      ['rev', 'The chest leads have been placed in reverse order'],
      ['rvh', 'Right ventricular hypertrophy'],
      ['dextro', 'Dextrocardia'],
      ['post', 'Posterior myocardial infarction']
    ],
    answer: 'rev',
    explain: 'V1 has a tall R and V6 has a deep S, the opposite of normal progression, but lead I is a normal upright sinus beat. Reversed precordial cables do exactly this. Dextrocardia and arm reversal would also invert lead I. He is asymptomatic, so print it again before you diagnose right-ventricular hypertrophy.',
    traps: {
      rvh: 'RVH can give a tall R in V1, but not a perfect mirror of normal progression with a completely normal lead I on a well man at a licence medical. Repeat first.',
      dextro: 'Dextrocardia inverts lead I. Lead I here is normal.',
      post: 'A posterior infarct can leave a tall R in V1, usually with ST depression, in a patient with pain. He has no pain, and V6 should not become a deep S from that alone.'
    },
    rhythmText: 'Sinus rhythm. Precordial cables reversed.',
    morph: 'R-wave progression runs backwards. Limb leads are normal, which localises the mistake to the chest leads.',
    points: [
      'Normal progression is a small r in V1 growing to a tall R in V5–V6.',
      'If only the chest leads are mirrored, reattach V1 to V6 in the right order and repeat.',
      'Do not write “RVH” on a licence form until a second page agrees.'
    ],
    next: 'clinic',
    nextText: 'Repeat the ECG in clinic with the chest leads checked against the landmarks. No urgent referral on this page.',
    leads: ['V1', 'V6', 'I']
  },
  {
    id: 'rvinf', layout: '12', cat: 'acs', diff: 'stretch',
    title: 'Inferior pain and a low blood pressure',
    who: '61-year-old man with diabetes',
    complaint: 'One hour of heavy epigastric pain, sweat, and nausea. He looks grey. A colleague is about to give him a nitrate spray.',
    vitals: 'BP 86/54 · HR 48 · lungs clear · SpO2 95%',
    cfg: { rhythm: 'sinus_brady', rate: 48, ischemia: 'inferior_rv', severity: 'moderate', extraLeads: 'right', seed: 85 },
    ask: 'What is this pattern, and what do you not give?',
    choices: [
      ['rv', 'Inferior STEMI with right-ventricular infarction — no nitrate'],
      ['post', 'Isolated posterior STEMI'],
      ['peri', 'Pericarditis — ibuprofen and home'],
      ['nit', 'Inferior ischaemia — one puff of nitrate is safe']
    ],
    answer: 'rv',
    explain: 'ST elevation in the inferior leads, bradycardia, and a low blood pressure with clear lungs. The right-sided leads (V4R–V6R) are on this page because that is the lead that confirms the right ventricle is involved. Nitrate and anything else that drops preload can collapse the pressure.',
    traps: {
      post: 'Posterior infarction hides as ST depression in V1–V3. This page elevates the inferior leads and the right-sided leads.',
      peri: 'He is grey, bradycardic, and hypotensive. That is not pericarditis, and he does not go home.',
      nit: 'A nitrate is the wrong drug when the right ventricle is infarcting and the systolic pressure is already under 90.'
    },
    rhythmText: 'Sinus bradycardia with an inferior and right-ventricular injury pattern.',
    morph: 'Inferior ST elevation. The right-hand column is V4R, V5R, V6R rather than V4–V6. Look there for the right-ventricular elevation. This synthetic page is labelled so you know those are extra leads, not a normal precordial set.',
    points: [
      'Hypotension, clear lungs, and an inferior STEMI: think right ventricle before you reach for nitrate.',
      'A fluid bolus is the blood-pressure treatment once you are in a monitored setting. The reperfusion treatment is the ambulance.',
      'If you cannot record V4R, still withhold nitrate when the pressure is this low.'
    ],
    next: 'ambulance',
    nextText: 'Call an ambulance for reperfusion. Say “inferior STEMI, hypotensive, suspected right-ventricular infarction, no nitrate given”. Aspirin if there is no true allergy or active bleeding. Keep him flat.',
    leads: ['II', 'III', 'aVF', 'V4R']
  },
  {
    id: 'posterior', layout: '12', cat: 'acs', diff: 'stretch',
    title: 'Chest pain with ST depression in V1 to V3',
    who: '57-year-old man with diabetes',
    complaint: '40 minutes of heavy pain between the shoulder blades. He is sweaty. The computer has called it “anterior ischaemia”.',
    vitals: 'BP 104/68 · HR 78 · pale · SpO2 96%',
    cfg: { rhythm: 'sinus', rate: 78, ischemia: 'posterior', severity: 'moderate', extraLeads: 'posterior', seed: 86 },
    ask: 'What should you call this?',
    choices: [
      ['post', 'Posterior occlusion — treat it like a STEMI'],
      ['nstemi', 'Non-occlusion ischaemia — troponin and a clinic review'],
      ['rvh', 'Right ventricular hypertrophy'],
      ['peri', 'Pericarditis']
    ],
    answer: 'post',
    explain: 'ST depression in V1–V3 with a taller R than you expect is the mirror image of a posterior ST elevation. The posterior leads on this page (V7–V9) are there to show the elevation the standard twelve leads cannot see. The computer calling it “anterior ischaemia” is the mistake this case is built around. He needs reperfusion, not a troponin and a chair.',
    traps: {
      nstemi: 'Horizontal depression from a posterior occlusion is not “wait for the blood test”. Pain plus this pattern is an ambulance.',
      rvh: 'RVH is a tall R in V1 in a well, usually younger or pulmonary, patient. He is grey and in pain.',
      peri: 'Pericarditis elevates ST. It does not depress V1–V3 in isolation.'
    },
    rhythmText: 'Sinus rhythm. Posterior injury pattern.',
    morph: 'The right-hand column is V7, V8, V9. Depression with a prominent R in V1–V3 is the clue on a standard page when you cannot add those leads.',
    points: [
      'Isolated posterior infarction often has no ST elevation on the ordinary twelve leads.',
      'Tell the ambulance it is an occlusion pattern, not “ischaemia, non-urgent”.',
      'Disagreeing with the computer is part of the job.'
    ],
    next: 'ambulance',
    nextText: 'Ambulance for primary PCI. Aspirin if safe. Do not send him for an outpatient troponin.',
    leads: ['V1', 'V2', 'V3', 'V7', 'V8']
  }
];

/* Printout text and the guideline line. machineOk false means the computer is wrong on purpose. */
window.CASE_META = {
  nsr: { mrn: 'FM-1001', machine: 'Normal sinus rhythm. Normal ECG.', machineOk: true, cite: 'A normal page does not need a referral. Do not invent disease because an ECG was requested for a certificate.' },
  sbrady: { mrn: 'FM-1002', machine: 'Sinus bradycardia. Otherwise normal ECG.', machineOk: true, cite: '2021 ESC pacing guideline: asymptomatic sinus bradycardia, including from a beta-blocker, is not a pacing indication.' },
  stach: { mrn: 'FM-1003', machine: 'Sinus tachycardia. Otherwise normal ECG.', machineOk: true, cite: 'Sinus tachycardia is a sign. Treat sepsis, bleeding, pain, anaemia, or pulmonary embolism. The ECG guideline is not the point; the ABC assessment is.' },
  sarr: { mrn: 'FM-1004', machine: 'Marked sinus arrhythmia. Borderline ECG.', machineOk: false, cite: 'Phasic sinus arrhythmia in a young person is a normal finding. Do not score it like atrial fibrillation.' },
  afc: { mrn: 'FM-1005', machine: 'Atrial fibrillation. Ventricular rate controlled.', machineOk: true, cite: '2024 ESC atrial fibrillation guideline: estimate stroke risk with CHA2DS2-VA. Oral anticoagulation is recommended at a score of 2 or more and should be considered at 1. Aspirin does not prevent stroke in AF. NICE NG196 makes the same split between rate and stroke risk.' },
  afr: { mrn: 'FM-1006', machine: 'Atrial fibrillation with rapid ventricular response.', machineOk: true, cite: '2024 ESC AF guideline: a stable rapid rate needs monitored rate control the same day, not a shock in the corridor and not a routine appointment. Unstable AF (shock, ischaemia, severe pulmonary oedema) is electrical cardioversion.' },
  flutter: { mrn: 'FM-1007', machine: 'Supraventricular tachycardia.', machineOk: false, cite: 'Flutter carries the same stroke-risk rules as AF (2024 ESC). A regular rate near 150 is flutter until the sawtooth has been looked for. The computer often prints “SVT”.' },
  svt: { mrn: 'FM-1008', machine: 'Supraventricular tachycardia. Rate 186.', machineOk: true, cite: '2019 ESC SVT guideline: vagal manoeuvres if you have been taught them and she is stable. Adenosine only where a monitor and a resuscitation kit are in the room.' },
  pac: { mrn: 'FM-1009', machine: 'Sinus rhythm with premature atrial complexes.', machineOk: true, cite: 'Occasional atrial ectopy in a well adult is a clinic problem: caffeine, nicotine, sleep. No anticoagulation.' },
  bigeminy: { mrn: 'FM-1010', machine: 'Ventricular bigeminy.', machineOk: true, cite: 'A high ectopic burden needs an echo and a prompt review. Syncope, pain, or heart failure would make it an emergency transfer instead.' },
  avb1: { mrn: 'FM-1011', machine: 'Sinus rhythm with 1st degree AV block. PR 280 ms.', machineOk: true, cite: '2021 ESC pacing guideline: asymptomatic first-degree block with a narrow QRS is observed. Check beta-blockers, verapamil, diltiazem, and digoxin.' },
  mobitz1: { mrn: 'FM-1012', machine: '2nd degree AV block (Mobitz I).', machineOk: true, cite: '2021 ESC pacing guideline: narrow-QRS Mobitz I is often AV-nodal. Symptoms still need same-day monitoring, not a six-week letter.' },
  mobitz2: { mrn: 'FM-1013', machine: '2nd degree AV block (Mobitz II). Wide QRS.', machineOk: true, cite: '2021 ESC pacing guideline: Mobitz II is infranodal until proved otherwise and is a pacing indication. Syncope makes it an emergency transfer, not a clinic discussion.' },
  chb: { mrn: 'FM-1014', machine: 'Complete heart block. Wide QRS escape.', machineOk: true, cite: '2021 ESC pacing guideline: complete heart block with symptoms or haemodynamic compromise is an emergency. Do not leave him for a routine pacemaker clinic.' },
  rbbb: { mrn: 'FM-1015', machine: 'Right bundle branch block. Otherwise normal ECG.', machineOk: true, cite: 'Incidental RBBB without symptoms can be watched and compared with an old page. New RBBB with chest pain is a different, emergency story.' },
  lbbb: { mrn: 'FM-1016', machine: 'Left bundle branch block.', machineOk: true, cite: 'New LBBB without pain needs an echo and an urgent cardiology look, not an ambulance. New LBBB with ischaemic pain is treated as an acute coronary occlusion (2023 ESC ACS).' },
  lafb: { mrn: 'FM-1017', machine: 'Left axis deviation. Possible left anterior fascicular block.', machineOk: true, cite: 'Isolated LAFB on a symptom-free licence or Hajj medical is not a pacing indication (2021 ESC pacing).' },
  lvh: { mrn: 'FM-1018', machine: 'Voltage criteria for LVH with repolarisation abnormality.', machineOk: true, cite: 'Strain is not a STEMI. Treat the blood pressure and arrange an echo. 2024 ESC hypertension guidance treats ECG LVH as target-organ damage.' },
  'stemi-inf': { mrn: 'FM-1019', machine: 'Sinus bradycardia. Abnormal ECG. ST elevation, consider inferior injury.', machineOk: true, cite: '2023 ESC acute coronary syndrome guideline: ST-elevation myocardial infarction goes for immediate reperfusion. Do not wait for troponin. Aspirin 150–300 mg chewed if there is no true allergy or active bleeding.' },
  'stemi-ant': { mrn: 'FM-1020', machine: 'Sinus tachycardia. ST elevation, consider anterior injury.', machineOk: true, cite: '2023 ESC ACS guideline: extensive anterior ST elevation is a primary-PCI emergency. Same aspirin rule as any STEMI. Stay with him until the ambulance crew takes over.' },
  hyperk: { mrn: 'FM-1021', machine: 'Sinus rhythm. Prominent T waves. Nonspecific intraventricular block.', machineOk: false, cite: 'Peaked T waves with a wide QRS in a patient on an ACE inhibitor plus spironolactone and chronic kidney disease are hyperkalaemia until the laboratory says otherwise. ECG changes mean intravenous calcium in a monitored setting, then shifting and removing potassium, including stopping the offending drugs. That is not a clinic-corridor treatment.' },
  longqt: { mrn: 'FM-1022', machine: 'Sinus rhythm. Prolonged QT.', machineOk: true, cite: 'Stop both QT-prolonging drugs and replace potassium and magnesium. A QTc near 500 ms or more, or any syncope, needs a monitored bed the same day. CredibleMeds and the ESC ventricular-arrhythmia guidance both treat drug-induced QT prolongation as a stop-the-drug emergency.' },
  wpw: { mrn: 'FM-1023', machine: 'Ventricular pre-excitation (WPW pattern).', machineOk: true, cite: '2019 ESC SVT guideline: a manifest accessory pathway needs cardiology risk stratification. If atrial fibrillation ever conducts over the pathway, avoid AV-nodal blockers (verapamil, digoxin, and casual adenosine).' },
  early: { mrn: 'FM-1024', machine: 'ST elevation. Consider acute injury.', machineOk: false, cite: 'Early repolarisation is a diagnosis you earn by excluding infarction. 2023 ESC ACS: a well young person with reproducible chest-wall pain and concave precordial ST elevation is not a cath-lab activation. If you are unsure, get a same-day senior look rather than guess.' },
  peri: { mrn: 'FM-1025', machine: 'ST elevation. Consider acute injury.', machineOk: false, cite: '2023 ESC ACS still has to be thought about, because the computer cannot tell pericarditis from occlusion. Positional pain, a recent virus, and diffuse concave ST elevation need an emergency-department echo the same day to look for an effusion. Do not start ibuprofen and send him home.' },
  vt: { mrn: 'FM-1026', machine: 'Wide-complex tachycardia. Ventricular tachycardia.', machineOk: true, cite: 'A regular wide tachycardia in a patient with a previous infarct is VT until a specialist proves otherwise. 2022 ESC ventricular arrhythmia guideline: unstable VT is shocked. Do not give verapamil.' },
  vf: { mrn: 'FM-1027', machine: '*** Ventricular fibrillation ***', machineOk: true, cite: 'Cardiac-arrest algorithm: high-quality CPR and a shock as soon as the defibrillator is on. The computer is right, and the treatment is not a discussion.' },
  lara: { mrn: 'FM-1028', machine: 'Abnormal ECG. Cannot exclude lateral infarct.', machineOk: false, cite: 'AHA/ACC recommendations on ECG acquisition: an inverted lead I with a normal aVF is arm-lead reversal until a repeat page says otherwise. Do not activate a reperfusion pathway for a sticker.' },
  loose: { mrn: 'FM-1029', machine: 'Poor data quality. Noise in V2. Interpretation suspended.', machineOk: true, cite: 'Believe a “noise” warning that is confined to one lead. Repeat the page. A rhythm disorder appears in more than one lead.' },
  tremor: { mrn: 'FM-1030', machine: 'Atrial fibrillation.', machineOk: false, cite: '2024 ESC AF guideline applies only when the rhythm really is AF. A Parkinsonian or cold-hand tremor is a common fake. Feel the pulse and repeat before you anticoagulate.' },
  mains: { mrn: 'FM-1031', machine: 'Undetermined rhythm. Artefact.', machineOk: true, cite: 'Mains frequency in Saudi Arabia is 50 Hz. Move the cable off the power lead or use the notch, then read the page. Half a small square (20 ms at 25 mm/s) is one 50 Hz cycle.' },
  wander: { mrn: 'FM-1032', machine: 'ST elevation. Consider acute injury.', machineOk: false, cite: 'ST is measured from the TP or PR segment of the same beat. A breathing baseline is not 2023 ESC ST-elevation. Repeat with quiet breathing.' },
  chestswap: { mrn: 'FM-1033', machine: 'Right ventricular hypertrophy.', machineOk: false, cite: 'Reversed precordial cables mimic a tall R in V1. Lead I stays normal, which separates this from dextrocardia and from arm-lead reversal. Repeat before any licence or Hajj comment about RVH.' },
  rvinf: { mrn: 'FM-1034', machine: 'Inferior ST elevation. Acute inferior injury.', machineOk: false, cite: '2023 ESC ACS guideline: right-ventricular infarction travels with many inferior STEMIs. Avoid nitrates when the blood pressure is low; the right ventricle needs preload. Reperfusion is still immediate. The computer often never mentions V4R.' },
  posterior: { mrn: 'FM-1035', machine: 'ST depression V1–V3. Anterior ischaemia.', machineOk: false, cite: '2023 ESC ACS guideline: isolated posterior occlusion is a reperfusion indication even when the standard twelve leads show depression rather than elevation. Do not file it as non-urgent ischaemia because the computer said so.' }
};

window.COMPARE = [
  {
    id: 'st',
    title: 'ST elevation: three different stories',
    blurb: 'Early repolarisation, pericarditis, and inferior STEMI can all be described as “ST up”. The territory and the patient separate them.',
    panels: [
      {
        label: 'Early repolarisation',
        cfg: { pattern: 'early_repol', rate: 60, seed: 44 },
        points: ['Well young person, slow rate.', 'Concave lift mainly in V2–V4.', 'No reciprocal depression.']
      },
      {
        label: 'Acute pericarditis',
        cfg: { pattern: 'pericarditis', rhythm: 'sinus_tach', rate: 104, seed: 45 },
        points: ['Positional pain, often after a virus.', 'Diffuse, not one artery.', 'Tachycardia. PR depression may be subtle.']
      },
      {
        label: 'Inferior STEMI',
        cfg: { rhythm: 'sinus_brady', rate: 52, ischemia: 'inferior', severity: 'moderate', seed: 21 },
        points: ['Unwell, sweating, heavy pain.', 'II, III, aVF up; aVL down.', 'Often bradycardic. Ambulance.']
      }
    ]
  },
  {
    id: 'wide',
    title: 'Wide QRS: bundle branch block or VT',
    blurb: 'Width alone is not a rhythm. Rate, regularity, and how sick the patient is decide the next five minutes.',
    panels: [
      {
        label: 'Sinus rhythm with LBBB',
        cfg: { ivcd: 'lbbb', rate: 76, seed: 32 },
        layout: 'stack',
        leads: ['I', 'V1', 'V6', 'II'],
        points: ['Rate normal, P waves conduct.', 'Wide negative V1, monophasic R in I and V6.', 'Discordant ST-T is expected.']
      },
      {
        label: 'Ventricular tachycardia',
        cfg: { rhythm: 'vtach', rate: 156, vtOrigin: 'rv', seed: 55 },
        layout: 'strip',
        leads: ['II'],
        points: ['Fast and regular.', 'No reliable sinus P in front of each QRS.', 'Previous infarct or low blood pressure: treat as VT.']
      }
    ]
  },
  {
    id: 'fast',
    title: 'Fast and regular: three narrow tachycardias',
    blurb: 'Before you say SVT, look for flutter waves, and before you say flutter, look for sinus P waves.',
    panels: [
      {
        label: 'Sinus tachycardia',
        cfg: { rhythm: 'sinus_tach', rate: 120, seed: 13 },
        layout: 'strip',
        leads: ['II'],
        points: ['Discrete P before every QRS.', 'There is a cause: fever, pain, bleeding, PE.', 'Usually under 150 in an adult.']
      },
      {
        label: 'Flutter 2:1',
        cfg: { rhythm: 'aflutter', flutterConduction: 2, seed: 53 },
        layout: 'strip',
        leads: ['II'],
        points: ['Sawtooth, atrial rate near 300.', 'Ventricular rate near 150.', 'Stroke risk like AF.']
      },
      {
        label: 'SVT',
        cfg: { rhythm: 'svt', rate: 186, seed: 54 },
        layout: 'strip',
        leads: ['II'],
        points: ['Regular, often 160–220.', 'No visible sinus P.', 'Ignore the Bazett QTc at this rate.']
      }
    ]
  }
];
