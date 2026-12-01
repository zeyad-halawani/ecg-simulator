Live: https://zeyad-halawani.github.io/ecg-simulator/

# ECG Simulator v2

Offline ECG interpretation practice for family medicine residents (Saudi Board, primary care). Synthetic tracings only. Not for clinical use, and not a medical device.

Built for Dr Zeyad Halawani, family medicine resident, National Guard Hospital, Medina.

v2 adds a clinic printout (header, computer sentence that can be wrong, 25 or 50 mm/s, 5/10/20 mm/mV, diagnostic or monitor filter, 50 Hz notch), technical-error cases, right-sided and posterior leads, a one-line guideline note, a due list for spaced review, and a one-page print sheet.

## Open it with no internet

Unzip the folder, then open `index.html` in Chrome, Edge, or any recent mobile browser. It has to stay next to the `css`, `js`, and `fonts` folders. Do not move `index.html` out on its own.

No install, no server, and no network. Progress is kept in this browser only (`localStorage`).

A phone can open the same folder from a USB copy or a shared drive. Pinch the tracing, or use the + and − buttons. The two caliper markers read milliseconds and the matching rate at any zoom.

Arabic (عربي) switches the interface and the layout direction. The case stories stay in English.

## What is inside

- 27 cases: 12-lead pages and rhythm strips, with a short primary-care vignette, one question, and an immediate explanation.
- Each explanation has the systematic read, teaching points, and one next step: manage in clinic, urgent referral, or call an ambulance.
- Filters by category, level, and whether you missed it. Random case. Practice quiz and a timed 8-question exam.
- Guided read (highlights on the paper), “spot the difference” against a normal tracing, a parameter lab, and a look-alike compare page.
- Credits, with the licence of everything that was reused.

## Synthetic tracings

Every ECG in this app is drawn in the browser from a parametric model onto standard paper (25 mm/s, 10 mm/mV, small and large squares, calibration pulse). They are not recordings, photographs, or scans of patients. Do not use them to decide care for a real person.

The waveform engine is the MIT-licensed 12-Lead EKG Generator, copied unchanged into `js/vendor/`. See that folder’s `LICENSE-12-lead-generator.txt` and the Credits page. Noto Sans Arabic is under the SIL Open Font License (`fonts/OFL-1.1.txt`).

## Add a case

Edit `js/cases.js`. Copy a block and change it. The fields are:

| Field | Meaning |
| --- | --- |
| `id` | Unique, lowercase, used in the link `#/case/your-id` |
| `layout` | `12` or `strip` |
| `cat` | `rhythm`, `atrial`, `ectopy`, `block`, `conduction`, `chamber`, `acs`, `metabolic`, `mimic`, `ventricular` |
| `diff` | `core` or `stretch` |
| `title`, `who`, `complaint`, `vitals` | The vignette. English. |
| `cfg` | Passed to the generator. Keep a fixed `seed`. See the vendor catalog comments and the examples already in `cases.js`. |
| `ask`, `choices`, `answer` | Four options. `answer` is the first item of the correct choice. |
| `explain`, `traps`, `rhythmText`, `morph`, `points` | Shown after the answer. `traps` is keyed by the wrong choice id. |
| `next` | `clinic`, `urgent`, or `ambulance` |
| `nextText` | What to do in primary care. |
| `leads` | Leads to tint during the guided ST step. |
| `stripLeads` | For a rhythm strip, usually `['II']`. |

Check the numbers before you trust the wording:

```bash
node tools/probe.js
```

That prints rate, QRS, QT, QTc, axis, and an approximate ST level in millimetres for each case. Then open the case and look at it. If the picture does not match the sentence, change the sentence.

`tools/preview.html?only=NSR` draws generator presets on paper. It is a developer sheet, not the teaching app.

## Optional local server

You do not need one. If you want a URL on the same computer:

```bash
python3 -m http.server 47321
```

Then open `http://127.0.0.1:47321/`. The app must still work from `file://` with the network turned off.
