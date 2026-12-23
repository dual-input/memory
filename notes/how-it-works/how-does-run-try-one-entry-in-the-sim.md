---
title: How does Run try one entry in the sim?
about: [profile-extension]
date: 2026-12-03
code: [src/features/authoring/core/src/live.rs, src/engines/sync-engine/src/once.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/src/follow.ts, src/apps/profile-extension/panel/src/run.tsx]
---

It writes a value the author types to one control in their own cockpit, the way Dual Input writes it when another pilot moves that control. Run is a tool of the [profile extension](../../parts/profile-extension.md), the VS Code extension people write profiles in. A profile lists an aircraft's controls, with an entry for each, and an entry's `write` says how to move its control. With Run, an author finds out whether a `write` works without a second pilot, and without saving.

Run works during a session's flight, in the profile the session flies and the modules it imports. [How does the profile extension reach the sim?](how-does-the-extension-reach-the-sim.md) covers the connection it uses.

## Starting it

A `Run` button sits above each entry whose `write` isn't `none`. It's one of VS Code's code lenses, the small gray links between lines of code. Clicking it opens Run in [the Dual Input panel](how-does-the-dual-input-panel-work.md). The command "Dual Input: Run entry", on Ctrl+Alt+F5, does the same for the entry at the cursor.

The buttons appear once the open text has built and loaded in the flight. They stay until the flight ends or the extension loses the core, Dual Input's program on the PC, even while the text doesn't build or its YAML doesn't parse. VS Code gives each lens a line of height, so buttons that came and went would move the line being typed. In YAML that doesn't parse, each button stays on its key's line. An entry has none only when its key, its `write:`, or `state:` is missing its `:`.

**Why a code lens.** It's the only thing VS Code lets an extension put on each entry that can be clicked. Its test runner would give a button in the margin, but only by listing every entry as a test, which would use that feature for its side effect. The keys are Ctrl+Alt+F5 because F5 is what runs things in VS Code, and VS Code leaves that one free on Windows.

## What the panel shows

| Part | What it does |
| --- | --- |
| The live value | What the entry reads now |
| The value field | Enter runs the value and keeps the focus, so Enter again runs it again |
| Seen | A button for each value the entry has read since it was watched, up to 8, and none (only "Seen more than 8 values") once it has read more. A click fills the field, and a double-click runs it |
| Sends | What Run would send for the value typed, such as `set L:BKSQ_MixtureLeverPosition_1 to 0.5`, or why it can't. It shows a wrong scale or name before anything reaches the sim |
| The revert notice | "Back to 0 after 120ms", when the value moved and then came back |

Two kinds of entry take something else in the field. An [event entry](how-does-an-event-entry-sync.md), such as one for a button press, takes a value or nothing. A counting entry takes a number of steps, such as `+3` or `-2` (when its write uses `inc` and `dec`), because only state sync knows [the count](how-does-a-shadow-value-work.md).

**Why Seen stops at 8.** A switch has a few values worth a button, and a gauge has so many that the first few seen would mean nothing. In fsc-editor, our earlier editor for FS Copilot's profiles, 30% of the `L:` variables took 2 values or fewer in 75 seconds, and 40% took 10 or fewer (`src/main/sim/picks.ts` there).

**Why there's a revert notice.** Some aircraft put a variable they own back faster than anyone sees, and an author would take a write that landed for one that did nothing. So for 1s after a Run's last action, `authoring`, the core's feature for the extension, compares the entry's reading each frame with the one from before the Run. A hardware control, such as a throttle quadrant, can put a value back too, so the notice blames neither. The 1s comes from fsc-editor too. It saw 6,760 such reverts across 101 variables, half of them within 83ms, and 1s caught 97.4%. A value that comes and goes inside one frame isn't seen.

## What it runs

Run runs the text as it stands in the editor, saved or not:

1. When typing pauses, the extension's [language server](../../parts/profile-extension/language-server.md) builds the session's profile from the open files into a bundle, the one file the core reads. If the bundle changed, it goes to `authoring`. An edit to a module builds the session's profile too, since that imports it.
2. `authoring` loads the bundle into a [sync engine](../../parts/sync/engine.md) of its own, the part that works out how to set a control, apart from the one that syncs the session. This engine only makes the writes it's asked for. It sends nothing to the crew and puts nothing back.
3. A Run asks that engine for the entry's write, and the actions go to the sim through [`sim-variables`](how-does-sim-variables-share-watches-and-actions.md), as a synced write's do.

A Run pressed right after an edit waits for that edit's bundle, up to 5s.

The write takes [the same forms](what-does-each-form-of-write-send.md) as a synced one. A name (with or without a calculation) or a `toggle` sends nothing when the control already reads the value, `inc` and `dec` step from the reading at the entry's or aircraft's pace, and a function sees `state` as this cockpit has it.

It differs where a synced write has another pilot's change behind it. A Run skips the rule for [two changes that clash](which-of-two-changes-to-one-entry-wins.md), doesn't [wait for another entry's write](when-does-a-write-wait.md), and raises no warning if [the value doesn't land](how-is-a-write-checked.md).

The preview under "Sends" runs the same code and sends nothing, so from the same readings it shows what Run then sends.

## When it refuses

- **The text doesn't build,** in which case the panel shows the build's first error, **or `authoring` is still reading its bundle,** in which case the panel says so.
- **The bundle is another aircraft's profile,** or covers none of the loaded aircraft. So a Run never writes one aircraft's values into another.
- **The entry belongs to the pilot flying, and you aren't.** State sync would [put the change back](../decisions/why-is-a-following-pilots-change-put-back.md). The button then reads `Run · pilot flying only`. Alone in a session, you're always the pilot flying.
- **The entry has no reading yet,** or the value doesn't fit it, such as text for a `K:` event.
- **The write names an `O:` variable** whose path [a check found wrong](how-does-authoring-check-o-paths.md).

A misspelled event or preset isn't refused. [Calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), which fires it, reports no error, so the control just doesn't move.

## With a crew

The write lands in your cockpit, state sync reads it as your change, and the crew's cockpits follow. Each of them writes it with [the bundle the session flies](which-bundle-does-a-session-fly.md), so a `write` you haven't saved runs only on your PC. The panel says so: "Unsaved edits run on this PC only. Your crew gets them when you save."

## Following the cursor

While the panel shows Run, it moves to the entry the cursor rests in for 200ms, so an author can work down a profile without clicking each button.

- **It moves only to an entry with a Run button.** On a blank line, a heading, or an entry that writes nothing, it keeps the one it shows, so the panel never empties. There's no way to pin it.
- **It waits while a Run is under way,** until the revert notice's 1s is over, and then goes to the entry the cursor last settled in. Typing in the field, running it, or clicking a button drops that move.
- **Each entry keeps what was typed in its field** for as long as the language server runs.
- **The field takes the keyboard only when the panel already has it,** so following never takes keys typed in the editor.

The [display picker](how-does-the-display-picker-work.md) and the [instrument inspector](how-does-the-instrument-inspector-work.md) open in the same place and don't follow the cursor.

Two cases in VS Code itself are unchecked: whether a click into an editor in another group moves Run, and whether an edit by another tool does.

## In the sim

On 2026-11-23, in the Black Square Baron 58P on MSFS 2024, ten timed Runs showed in the cockpit 21ms to 60ms after the command, against a budget of 100ms to the first action. They covered `L:`, `A:`, `K:`, `B:`, and `H:` entries. Three test buttons that spring back gave the revert notice after 49ms to 83ms, and the transponder's code, which holds, gave none. The script is `tools/sim/authoring.ts`.

## In the code

- `write_once` and `plan` in `src/engines/sync-engine/src/once.rs` are the write and its preview, and `Engine::load_only_asked` in `lib.rs` beside it loads the engine that only makes the writes it's asked for.
- `src/features/authoring/core/src/live.rs` holds the bundle, `run`, and the revert notice, in `frame`. [The MCP server](../../parts/profile-extension/mcp-server.md), which lets an AI tool run entries, waits a little past `REVERT_WINDOW`, so change `QUIET_FOR` in `src/apps/mcp-server/src/tools.rs` with it.
- `tools/profile-builder/src/serve/sim.rs` has the buttons (`code_lenses`), the wait for an edit's bundle (`hold_or_send`), and following the cursor (`follow` and `follow_on`).
- `src/apps/profile-extension/src/follow.ts` waits for the cursor to settle, and `src/apps/profile-extension/panel/src/run.tsx` draws Run.

## History

- 2026-12-03: Run changed entry only from its button or "Run entry", so an author clicked for every entry.
- 2026-12-01: The buttons showed only while Run could run, so text that didn't build took them all away, and YAML that didn't parse took every lens in the file.
