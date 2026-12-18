---
title: Does React run in the sim's EFB?
about: [sim/efb]
date: 2026-11-01
evidence: measured
seen_on: [MSFS 2024 1.9.21, React 19.2.7, Preact 11.1.1]
---

Yes. React 19 runs inside the [EFB](../../parts/sim/efb.md)'s own page, takes a pilot's real click, wheel, and typing, and on a change the size of a card stays within 0.1ms of FSComponent, the drawing part of the sim's own framework. It costs more to load: a page of 196 KB against FSComponent's 7.5 KB, and about 12ms more to mount a page's shell, once. Preact, as shipped, doesn't work in the sim's browser engine.

p23 measured it on 2026-11-01. It built one page with each framework, a shell, a card, a field, and a list of 1,000 rows, and ran one harness of 11 checks and timings on each, in the EFB's page at Free flight's world map with no flight loaded, and in the SDK's CoherentGT Debugger with no sim. The probe is `experiments/areas/interface/p23-page-frameworks/`, and its runs are `experiments/areas/interface/results/p23-page-frameworks-efb-2026-11-01-14-44-45.txt` and `p23-page-frameworks-debugger-2026-11-01-14-17-28.txt`, with a screenshot of React in the EFB in `p23-page-frameworks-2026-11-01-14-42-50/`.

We'd expected React to run, since the Synaptic A220 ships `react-dom` 19.2.7 and mounts it with `createRoot` in one of its cockpit instruments (read in synaptic-aircraft-a220 1.0.11, `CTP/instrument.js`), and to cost visibly more than FSComponent. It ran, and cost less than we thought.

## A pilot's input

The React page joined the EFB as an app through the EFB's API, with one FSComponent element as its host, and React drew everything inside it. The pilot clicked, scrolled, and typed into it:

- One click reached its handler, and opened a part of the page that eases to its measured height.
- The wheel scrolled a list 648px.
- Focus and blur reached the field's handlers.
- Typing abc into a field React controls gave the changes `a`, `ab`, and `abc` in order, with React's state, the field, and a copy of it all reading `abc`. The field asked the sim for the keyboard the way our kit's fields do ([why the kit asks for the keyboard itself](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md)).

Those came from a run moments before the timed one, in the same load of the EFB, which the app kept and the timed run read back. The earlier run's timings were lost when the inspector refused a connection before its report saved.

React and FSComponent each passed all 11 of the harness's checks, in the EFB and in the debugger. Among them were a click, a keyed reverse of the list that keeps its elements, a part that mounts and goes, and a part that measures itself after it renders.

## Speed

In the EFB's page, with the sim in front for all 6 pages and keeping 1.31 to 1.73 cores busy, in milliseconds, as JavaScript + the forced layout after it. Each is the median of the later bursts across 3 loads of each page, the higher middle value where the count is even:

| What | React 19.2.7 | FSComponent |
| --- | --- | --- |
| Parse and first run, each load | 1.7 to 1.9 | 0.5 to 0.8 |
| Mounting the page's shell, once | 12.5 to 13.3 | 1 to 1.2 |
| A 29-element part mounted in a 168-element card | 0.2 + 0.8 | 0.2 + 0.8 |
| That part removed | 0.2 + 0.1 | 0.1 + 0.1 |
| One row of 1,000 updated | 0.5 + 0.5 | 0 + 0.4 |
| All 1,000 rows updated | 5.5 + 51 | 4 + 50.3 |
| 1,000 rows created | 9.8 + 90.8 | 25.4 + 94.1 |
| 1,000 rows reversed | 24.2 + 73.8 | 21.2 + 74.8 |
| 1,000 rows cleared | 20 + 0.1 | 18.4 + 0.2 |

- **Layout costs as much as either framework or more** on everything but clearing and removing the part, and it's the same under both.
- **The first burst of each load is slower**, before the engine warms up: 1,000 rows took React 45.1ms to 46.8ms of JavaScript, and FSComponent 25.7ms to 27.9ms.
- **The debugger gave the same picture** with no sim, within about 3ms on most operations.

## Size

React and React DOM minify to 196.0 KB, 61.8 KB gzipped, at `es2017`, and our check for what Coherent GT can't run found nothing in them. FSComponent's page in the EFB was 7.5 KB, since it draws with the EFB's own copy of the framework, `msfssdk`. In the debugger, where there's no such copy, FSComponent's page bundled 28.4 KB of it.

## Preact

Preact 11.1.1 fails as shipped. It calls `queueMicrotask`, which Coherent GT lacks, so in the debugger clicks and typing stopped updating its state, and 3 of its 11 checks failed with `ReferenceError: Can't find variable: queueMicrotask`. Our Coherent GT check had named the two calls before the run. We didn't try a polyfill, and we didn't run Preact in the EFB.

## What made a timing wrong

A window in front of the sim empties layout. In a round we threw away, with another window in front, the app's measured part and the first load's rows read 0px, and forced layout took about 0.1ms, so a timing taken that way misses layout altogether. p23 now waits for the sim to come to the front, notes the window in front at each page's end, and runs a page again if another window came to the front during it.

## Left open

- **The same times under a flight's load.** In p22, the probe that compared the debugger with the sim ([how closely they match](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)), 1,000 rows took 29ms of JavaScript in a page in the EFB during a heavy flight, against FSComponent's 25.4ms here, so we expect little change, though that's inference. A run in a flight settles it.
- **Text from the sim's own keyboard**, which the sim sends through `SetInputTextFromOS`. None came in this run.
- **How the code reads in each**, which timing can't show. FSComponent has no way to show a part only sometimes and no keyed list, so p23's FSComponent page carries a small layer of kept rows and hand-mounted parts that we'd have had to own, and that page is far simpler than our screens.

## What came of it

We moved every screen of ours to React the same day ([why our screens draw with React and a kit of our own](../decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md)), and the EFB app uses the sim's framework only to join the EFB ([why](../decisions/why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)).
