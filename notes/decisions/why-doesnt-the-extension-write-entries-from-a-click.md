---
title: Why doesn't the extension write entries from a click?
about: [profile-extension]
date: 2026-12-18
rests_on: []
code: [src/apps/profile-extension, tools/profile-builder/src/serve, tools/profile-author]
---

Because what changes in the sim when a control is clicked can't tell the control's own variable apart from everything else that changes at that moment. An entry is the part of a profile that says where one control's value is read and how it's written. Built from a click, it would name the wrong thing often enough that its author would have to check every one anyway.

So the author writes each entry, and the profile extension, the VS Code extension for writing profiles, helps them find the names and see what each entry does in the sim. This holds for every tool of ours, `tools/profile-author` and the MCP server for AI tools included.

## What fsc-editor found

fsc-editor, our earlier editor for FS Copilot's profiles, tried it with an Activity view, which listed what changed after a click and ranked what was most likely the control's.

- **Too much changes.** In one capture in MSFS 2024, 195 `L:` variables changed within 400ms of one knob turn, most of them ambient values that change all the time (2026-08-23).
- **The ranking didn't hold.** It put the beacon's own variable first in one capture, and outside the top five in another, behind the variables of click sounds, which move at every interaction (2026-08-24).

A click also sets off what the aircraft does next, such as other events and the readouts it computes, which are exactly what a profile must not sync as a second change. Telling the cause from its consequences takes knowing the aircraft.

## What the extension does instead

The original design gave "the IDE" three jobs. Each was built, in another form:

| Planned | What there is today |
| --- | --- |
| Show the profile's values live, entry by entry | During a session's flight, the live value of each name an entry reads or follows shows beside it in the profile, on its `read:` or `on:` line, and a name the sim refuses shows an error there |
| Warn about entries in the wrong form | The checker does it, for every tool alike: a `default` on an entry that reads a value fails with `default`, and an `ignore` on a value a state entry reads warns with `ignore-watched`. There's no check for a pulse or a toggle-only control written as a state entry. [What fails a profile's load](../how-it-works/what-fails-a-profiles-load.md) lists the checks |
| Test an entry's write across two sims, and compare everything that changed on each | Run plays one entry's write in the author's own sim. The recorder records what the author does in the cockpit and plays it back as another pilot's changes would arrive. The Sync log shows each step the sync engine took. Nothing compares every variable between two PCs |

The extension also has two tools for finding names: the instrument inspector, which shows a gauge's own fields as a tree, for `instrument()`, and the display picker, which lists the displays that presses can sync on. With an AI tool, the MCP server gives it the live values, Run, the recorder, the Sync log, and the lists of an instrument's fields and of the displays, and it writes entries as an author would.

The extension writes into a profile from the sim only where the author picks what it writes, and never a whole entry: the instrument inspector writes the field picked as an `instrument()` on the `read:` line it opened on, the display picker writes the ticked displays into `displays`, and **Add this aircraft** adds the loaded aircraft's folder or preset to the variant the author names. `tools/profile-author`, which the core team runs, writes `location`, the point a crew member's figure reaches for, into entries that already exist. The author marks each control with a key rather than a click, so walking the entries changes nothing in the cockpit.

## What it costs

An author has to find each control's names by reading the aircraft's files, its behaviors in the sim's developer mode, or the SDK. The docs page for that, "Find variables and events", [isn't written yet](../items/write-find-variables-and-events.md). Whether an AI with only our docs, this memory, and the MCP server can work hard controls out by itself is [still to be tried](../items/can-a-fresh-ai-sync-hard-c172-controls.md).

The comparison of two sims that the design planned would catch an entry that writes only part of a control. On 2026-11-09, a write that set only the L-1011's `L:SWITCH_FUEL_PUMP_1_1` passed Dual Input's own check that a write landed, while the pump's stock switch, `A:FUELSYSTEM PUMP SWITCH:1`, moved on one side only. Without the comparison, an author finds that by looking.

## What it was chosen over

**Building entries from a click and letting the author fix them.** fsc-editor's results say most would need fixing, and a wrong entry that loads does its harm in a flight: it syncs a click sound, or sends a consequence twice.
