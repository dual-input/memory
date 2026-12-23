---
title: Why did the instrument inspector crash the sim on the PMS50 GTN 750?
about: [sim/coherent-gt, profile-extension]
date: 2026-11-29
evidence: measured
seen_on: ["MSFS 2024, version not recorded", "Black Square Baron 58P with the PMS50 GTN 750, versions not recorded"]
code: [src/features/authoring/panel/src/inspector.ts, experiments/areas/profiles/p16-walk-repeat.mjs, experiments/areas/profiles/p17-walk-parts-entry.ts]
---

Because it took the source code of the sim's own instrument classes as it ran, and then read through the gauge's fields every 250ms. Every run that did both on this gauge crashed MSFS 2024, usually within seconds, and either one alone ran clean. Why the sim's browser engine fails after that, we don't know.

The [instrument inspector](../how-it-works/how-does-the-instrument-inspector-work.md) is the tool that shows profile authors the values inside a cockpit gauge. It no longer takes that source, and it has since opened the same gauge without a crash. The PMS50 GTN 750 is a touchscreen navigator, here fitted in the Black Square Baron 58P.

**The rule for any code of ours in a cockpit panel: never call `toString()` on one of the sim's classes or functions.**

## What crashes the sim

Two steps, in one cockpit page:

1. Take the source of `UIElement`, `TemplateElement`, and `BaseInstrument`, the classes every instrument is built on, with `Function.prototype.toString`. The inspector did this to learn which field names they add, so it could hide them.
2. Read through the GTN's fields with those names, again every 250ms.

The page stops answering first, and the sim goes down 7 to 9 seconds after its last reply, in all eight crashes we logged. Windows' Application log showed an access violation, `0xc0000005`, in `WTF.dll`, at offset `0x3c242` for the first crash and `0x3c245` for the second. `WTF.dll` is the base library of WebKit, the browser engine under the sim's [Coherent GT](../../parts/sim/coherent-gt.md). We didn't record the offsets of the later crashes.

## How sure we are

- **The two together crash it:** 9 of 9 runs on the GTN, two through the inspector in VS Code and seven with a test script, p16. The shortest stopped answering within its first second, and the longest ran about nine seconds.
- **Without the source, it's clean:** the inspector's own reading code ran for a minute, about 234 passes, four times. Once it was given no names, twice the names as a fixed list, and once it was the inspector as changed.
- **The fix held in real use:** on 2026-11-29 the changed inspector opened this GTN through VS Code, and the sim stayed up.

All of it is one PC, one gauge, and one afternoon, plus that one try the next day.

### What's still open

- **Which part of step 1 matters.** The crashing runs took the source, and also kept names cut out of it and compared every field with them. No run took the source and then used the fixed list. From the order of the results files, one clean run of p20, a hand-written copy of the reading, was in a page whose class source had been taken five minutes before. So having taken the source once doesn't seem to be enough.
- **Whether other gauges crash too.** On the Cessna 172, [scripts p10 and p11](what-does-a-cockpit-instrument-hold-in-its-fields.md) took the source and made a single pass per run (p10 across all six instruments, four times on the AS530, and p11 on the AS530), and those runs finished. But MSFS went down twice that day while we read cockpit panels, once within a second of reading everything in the C172's GPS. That may be the same crash, and nothing proves it.
- **The very first crash.** It came with the inspector open on the 58P, and nothing recorded which instrument it was on.

## What we ruled out

Each of these ran on the GTN without a crash, or was taken out of a run that crashed anyway:

| Suspect | What cleared it |
| --- | --- |
| Reading some one field | 3,000 of the GTN's objects and 17,844 names, read step by step, clean (p12) |
| One pass over the fields | 5ms, 1,990 reads, clean (p13) |
| Repeating the pass | A minute of it without the class source, clean (p16, p20) |
| Taking the source, with no pass after it | A minute, clean (p16 `nowalk`) |
| Large messages from the page | 1 to 64 KiB, all arrived (p14) |
| Allocating memory | As much as a pass allocates, for a minute, clean (p18) |
| The calls a pass makes on each object | Each one repeated on the GTN's own fields, clean (p19) |
| Long texts | Not read, still crashed |
| Formatting values, naming classes, joining chains of objects | All off, still crashed |
| `Object.prototype.toString` | Off, still crashed |
| How deep it reads | Only the GTN's own 299 fields, still crashed |
| `for...of`, `Set`, and newer JavaScript syntax | Rewritten without them, still crashed |

## What keeps it from coming back

- The names are a fixed list, `COMMON_FIELDS` in `inspector.ts`, and no script Dual Input runs in a panel calls `Function.prototype.toString`.
- From the hunt, the inspector also kept some guards. It goes only into plain objects and arrays, stops at a fixed number of reads, reads a long text's length alone, and skips a gauge that has left its page. None of these was the cause.

## If you need to see it crash again

- **Select the PMS50 GTN in the 58P.** With the TDS GTN selected, the instrument of the same name, `GTN750_INT`, is an empty stand-in from PMS50.
- **Run p16 with a part switched off, such as `chain`.** That runs `p17-walk-parts-entry.ts`, which still takes the classes' source. Without one, p16 runs today's inspector, which doesn't.
- **Leave out `p16-…-20-04-42.txt`.** Its header says it read the fields, but its `size` and `slowest` stay at 0 while `walks` ticks to 230: a setting left by an earlier run had turned the reading off. The script now resets it.

The runs are in `experiments/areas/profiles/results/`, in the files from `p12-` to `p20-` dated 2026-11-28. The tries through VS Code have no file of their own, except the one p15 watched.
