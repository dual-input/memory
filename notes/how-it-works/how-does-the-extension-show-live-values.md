---
title: How does the extension show live values?
about: [profile-extension]
date: 2026-12-05
code: [src/apps/profile-extension/src/boxes.ts, src/apps/profile-extension/src/extension.ts, tools/profile-builder/src/serve/facts.rs, tools/profile-builder/src/serve/sim.rs, tools/profile-builder/src/serve/view.rs, src/features/authoring/core/src/names.rs]
---

It draws a small box beside each name a profile reads, with what that name holds in the sim right now. A profile is the file that says what Dual Input syncs in an aircraft, and the [profile extension](../../parts/profile-extension.md) is the VS Code extension people write one in. An author flips a switch in the cockpit, and sees in VS Code whether the name they wrote follows it.

Boxes show during a session's flight, alone or with a crew. The docs show an author their first one, in [Your first entry](https://docs.dualinput.app/profile-authors/your-first-entry).

## Which lines get one

A profile lists an aircraft's controls, with an entry for each:

| Line | The box shows |
| --- | --- |
| A state entry's `read:`, for a control with a position, such as a switch | Its value |
| An event entry's `on:`, for something that only happens, such as a button press | How many times it fired, as `×3`, or `×3, last 16272` when it carried a value |
| `inc:`, `dec:`, and `set:`, for a control Dual Input can only count | How many times each fired |
| `count:`, beside those | Its value |

A `write:` line gets none, and neither does [the count Dual Input keeps](how-does-a-shadow-value-work.md) for a control that can't be read, which only state sync, the part that syncs the crew's switches, knows.

Every open file has its boxes, saved or not, even a module or another aircraft's profile. A line just typed gets its box once typing pauses for 300ms, with no save. A name only half typed gets none, and neither does a value that hasn't read anything yet (a counted event starts at `×0`). While the file's YAML doesn't parse, the last boxes stay.

## What a box says

- **A number** has at most 3 decimals, with no zeros at the end.
- **A name in the unit `Bool`** says `true` or `false`.
- **A text** shows as it is.
- **Firings count from when the line was first watched.** A name deleted and typed again starts from 0. For a variable used as a button press, each rise from 0 is one firing, and its first reading isn't.

## When a name is wrong

An error takes the box's place, in amber, until the name reads again:

- The sim refuses the name of an `A:` variable, one of its own.
- The aircraft has no input event of a `B()`'s name.
- No panel in the cockpit holds an `instrument()`'s instrument, or its path can't be read there (a missing field, `null` or `undefined` with no `.fallback()`, the wrong kind of value, or text over 4,096 characters). Telling that no panel holds it works only because [every panel stays connected while authoring](../decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md).
- An `O()`'s path leads to no part of the aircraft, which [takes a check of its own](how-does-authoring-check-o-paths.md).

Errors are left out where the loaded aircraft isn't the one the line is for: in a profile that doesn't cover it, and in an entry whose `variants` don't load in it. Those names are for another aircraft, so refusing them tells the author nothing. The user would rather have errors [as underlines than as boxes](../items/show-the-sims-errors-as-underlines.md). Values still show there. A module has no aircraft of its own, so it keeps all its errors.

**A misspelled `L:` or `Z:` variable reads 0, with no error** (and so does a misspelled variable name on a real `O()` component). These belong to the aircraft's own code, and the sim creates any that a program asks for. Dual Input's module inside the sim could look one up, but it would be wrong both ways. An aircraft goes on adding its names in bursts long after it loads, so a missing one may only be late, and one an author misspelled exists from the moment it's read. In an A2A aircraft, a list of the names that stopped at a pause missed 1,380 still to come (measured on MSFS 2024, 2026-08-24, fsc-editor, `docs/sim-vars/build/v1-log.md`, "Re-enumeration stops on a pause, not on a finished table"). So a box that never moves is the sign of a wrong name.

## How the box is drawn

It sits right after the name and before any comment on the line. A `#` inside quotes, as in `L('LIGHT #1')`, starts no comment.

- **Always visible, not a hover.** The author's hands and eyes are on the cockpit, and they glance at VS Code.
- **Lime,** on a faint tint of it. [Our colors](../decisions/why-do-the-apps-look-the-way-they-do.md#a-live-values-color) already use blue as the main color and green for sync being on.
- **A decoration, not an inlay hint,** VS Code's own kind of text between the code. Inlay hints share one pair of colors across every language, and authors who turn them off would lose the values.

When an edit stays within its lines, the extension draws the file's boxes again at once. Otherwise VS Code would leave a comment typed after the name in front of the box. When an edit adds or removes lines, it waits for the language server's next boxes.

## How a value gets there

The extension's [language server](../../parts/profile-extension/language-server.md) finds the names in the open files and sends them to the core, Dual Input's program on the PC. The core watches them and sends back what each holds, at most 20 times a second ([how does the profile extension reach the sim?](how-does-the-extension-reach-the-sim.md)). The server makes each file's boxes and sends them on only when they changed. Two spellings of one name share a watch.

## Known limits

- **A pause in the middle of an `L:` name** creates a variable of that half name in the sim, which stays until the sim restarts. Nothing uses it.
- **A deleted name stays watched** in the sim [until the flight ends](how-does-sim-variables-share-watches-and-actions.md#when-a-watch-ends), unless it was an `H()` or an `instrument()`.
- **An `instrument()` is read every 250ms,** so its box can trail the gauge by that much.

## In the sim

On 2026-11-23, in the Black Square Baron 58P on MSFS 2024, a box followed the left mixture lever within 24ms (the 95th percentile over 176 changes) and the beacon switch within 27ms (over 8), against a budget of 150ms. All 224 names the profile reads had a value or a count within 30s, and a misspelled `L:` added beside them read 0. The script is `tools/sim/authoring.ts`, and the result `experiments/areas/profiles/results/2026-11-23-authoring-in-the-sim.txt`.

## In the code

- `watch_lines` in `facts.rs` finds the names, and whether each is read as a value or counted.
- `names.rs` keeps each name's last reading, error, and firings in the core, in `note`, and `unheld` in `lib.rs` beside it finds an instrument no panel holds.
- `box_text` in `view.rs` writes the words. `boxes` and `show_boxes` in `sim.rs` put them on their lines, with `loaded` and `entry_loads` deciding whose errors to leave out.
- `boxColumn` in `boxes.ts` finds the place on the line, and `boxStyle` has the look. Its colors are copies of the kit's, in `src/packages/ui/palette/palette.ts`, so change both together.

## History

- 2026-11-28: The box sat at the end of the line, after any comment, away from the name it's about. The lines were called `watch:`.
- 2026-11-27: An entry limited to another variant showed errors for names the loaded aircraft lacks.
- 2026-11-26: Another aircraft's profile showed an error for each name the loaded aircraft lacks. A second hint, after the box, gave the last thing Dual Input did with the entry. It went, since an author who wants that opens [the Sync log](../../parts/profile-extension/sync-log.md).
- 2026-11-25: Values were sky blue, which had become the main color of our apps.
