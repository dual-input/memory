---
title: How does the display picker work?
about: [profile-extension]
date: 2026-12-02
code: [tools/profile-builder/src/serve/displays.rs, src/apps/profile-extension/panel/src/picker.tsx, src/features/authoring/panel/src/outline.ts, src/features/authoring/core/src/live.rs]
---

It lists the screens and gauges of the loaded cockpit, draws a box in the sim around the one the author is on, and writes the ones they tick into the profile. A profile is the file that says what Dual Input syncs in an aircraft. Its `displays` block names the screens whose presses are played on every pilot's PC. It uses the sim's names, such as `KX155B_2`, and nothing in the cockpit says which radio that is, so the picker shows it.

The picker is part of the [profile extension](../../parts/profile-extension.md), the VS Code extension people write profiles in. [Which displays does a profile sync?](which-displays-does-a-profile-sync.md) says what the block means.

## Opening it

A "Pick displays" button sits above `displays:` during a session's flight, in the profile the session flies and the modules it imports. In a file with no `displays:` yet, the command "Dual Input: Pick displays" opens it. It takes [Run](how-does-run-try-one-entry-in-the-sim.md)'s place in [the Dual Input panel](how-does-the-dual-input-panel-work.md).

## The list

A cockpit panel is one of the web pages the sim draws a cockpit in. Each one tells the core, Dual Input's program on the PC, which instruments it holds [as it connects](how-does-a-cockpit-panel-get-its-panel-modules.md). The list is made from those, so it holds what the loaded aircraft really has. Most of the time a panel Dual Input has no use for disconnects, but [every panel stays while the extension is connected](../decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md).

- **A name only one instrument has** is one row.
- **A name several instruments share** is a heading, with a row under it for each. Ticking the heading ticks them all.
- **The same instrument in several panels** is one row that says how many, as the Baron 58P's `GNS_DISABLED` says "2 panels".
- **A WASM instrument**, compiled code rather than a web page, is a row like any other. Whether it takes another pilot's press depends on the aircraft, so the author tries it.

Rows already in `displays` start ticked.

| Key | What it does |
| --- | --- |
| Up, Down | Moves to another row |
| Space | Ticks it |
| Enter | Writes the ticked rows |
| Escape | Closes the picker |

The mouse works on the same rows: pointing at one moves to it, and a click ticks it.

## The box in the sim

The row the author is on is outlined in the cockpit, with a sky blue box over the instrument and its name in the middle. A heading outlines every instrument under it, and an instrument in two panels is outlined in both. One with no size yet gets a box over its whole panel. The box's edge grows with the display, since a thin one couldn't be seen on a large screen from the seat.

`authoring`, the core's feature for the extension, sends each panel the names to outline, and an empty list to the panels of the row just left. The box goes when the picker closes, the flight ends, or the extension disconnects. It lets every press through and listens to nothing, so the pilot can go on using the display. With the picker open in two VS Code windows, each outlines its own row (on the same panel, the latest move replaces the earlier box).

**Why not click the display in the cockpit instead?** fsc-editor, our earlier editor for FS Copilot's profiles, could take the next click on a display as the pick. We left that out on 2026-11-22. Walking the list with the box following is what tells an author which display is which, and the click would have put our code between the pilot and the display.

## What it writes

Enter, or the button that says "Select 2 displays", writes the ticked rows into `displays` (one to a line, or two for a display that keeps a `variants` list; removing the block if none remain) and closes the picker. It's one edit, so one undo takes it back. A file without the block gets one in its usual place. If nothing changed, nothing is written.

[Which displays does a profile sync?](which-displays-does-a-profile-sync.md#the-display-picker) has the name each row is written by, what happens to a display the picker can't see, and the one known limit, with displays that sync only in some variants of the aircraft.

## In the sim

On 2026-11-23, in the Black Square Baron 58P on MSFS 2024, the picker listed all 20 of its panels, outlined each row's instrument in its own panel, and left no box behind as the row moved on or the picker closed. The script is `tools/sim/authoring.ts`.

## In the code

- `displays.rs` makes the rows (`groups`), ticks them (`tick`), and makes the edit (`written`, `scoped`, and `edit`).
- `picker.tsx` draws the list and takes the keys.
- `outline` in `src/features/authoring/core/src/live.rs` decides which panels get a box, and `outline.ts` draws it in the panel.

The [instrument inspector](how-does-the-instrument-inspector-work.md) outlines instruments the same way, and names picks with `written_key` from `displays.rs`, though its own list shows every distinct full key flat rather than grouping shared names under headings.

## History

- 2026-12-02: The picker wrote plain names only, since a display couldn't be limited to some variants yet.
- 2026-11-26: A WASM instrument's row said why it couldn't sync and couldn't be ticked. The picker also had a Cancel button, which a close button on its title replaced.
