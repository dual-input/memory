---
title: Can a file of ours that fails to load break a cockpit panel?
about: [architecture/core/clients]
date: 2026-10-22
evidence: measured
seen_on: [MSFS 2024 1.9.18.0, Black Square Baron 58P]
---

Through the sim's own script loader it could, and through a script element of our own it doesn't. A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in, and our copy of the sim's `VCockpit.js` loads our panel bridge into each one ([how](../how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md)), so a file of ours there sits inside the loading of every instrument.

## The sim's loader, read

Read in the sim's `common.js` as captured from MSFS 2024 on 2026-08-30 (FS Copilot profiles, `sim-sources/vcockpit02-displayunits/html_UI_JS_common.js`, `IncludeMgr`, lines 646 to 720), not run:

- `requestScript` sets a script element's `onload`, and no `onerror`.
- A script leaves the loader's list only when it loads.
- While the loader loads one script at a time, it requests the next only after one loads. Stock `VCockpit.js` sets that mode, with `Include.setAsyncLoading(false)`, before it loads each instrument's scripts (read in FS Copilot's copy of the stock file in the same capture, `loadNextInstrument`).

So a script that never loads, such as one the sim can't find, stays at the head of the list, and an instrument's scripts queued behind it may never be requested. That's an inference from the code: nobody has run it. It's why our files never go through the sim's `Include.addImports`, as FS Copilot's copy loads its own.

## Our way, measured

On 2026-10-22, in stage 5's four boots of the sim with the Baron 58P's 20 cockpit panels, each panel was read through the sim's inspector with `tools/sim/clients.ts`:

| Boot | Our `bridge.js` | What every panel did |
| --- | --- | --- |
| 1 and 2 | Ours, as built | Created each of its instruments, as with the stock file, and loaded the bridge |
| 3 | Missing | Created each of its instruments, and had no bridge |
| 4 | Throws as it loads | Created each of its instruments, and had no bridge |

In boots 3 and 4, each panel had queued its one instrument for a bridge that never came, which is all our `VCockpit.js` does without it. Whether a script element's `onerror` fired went unread. The results are at `experiments/areas/core/results/2026-10-22-stage-5-session.txt`.

## Never run

A package whose `VCockpit.js` loads a missing file through `Include.addImports`, with the panel's instruments read through the inspector, which would settle whether the sim's loader really holds a cockpit's instruments back.
