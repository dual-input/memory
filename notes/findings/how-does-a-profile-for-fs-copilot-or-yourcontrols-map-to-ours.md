---
title: How does a profile for FS Copilot or YourControls map to ours?
about: [profiles]
date: 2026-11-22
evidence: read in files
seen_on: [FS Copilot 1.2.1 in our fork at commit 9d4e864, YourControls 2.8.16 at commit 31b1706]
code: [src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/src/names.rs]
---

Most entries carry over: ours reads the same variable and sends the same event, but names each with a call such as `K('AP_MASTER')`, where theirs often holds calculator code. A few fields have no match, and a few that look like ours do something else.

FS Copilot and YourControls are two other shared-cockpit apps for the sim, made by other developers. In all three apps, someone writes a file for each aircraft that says which of its controls to sync, with an entry for each control. We and FS Copilot call that file a profile, and YourControls calls it a definition. Calculator code, also called RPN, is the sim's own scripting language.

Dual Input has no tool that converts a file. Treat a converted entry as a lead, and [try it in the sim](https://docs.dualinput.app/profile-authors/testing).

## From FS Copilot

| In their profile | In ours | What to know |
| --- | --- | --- |
| `get:` | `read:` | The variable goes in a call, as `A('LIGHT BEACON:1', 'Bool')`. [What can a profile name?](../how-it-works/what-can-a-profile-name.md) lists the calls |
| `set:` | `write:` | Theirs may be left out, and the entry then writes back the variable it reads. Ours is [always required](../decisions/why-must-every-entry-say-how-it-writes.md), and `write: none` only reads |
| An entry with no name, known by its `get:` | A key, and a `name` | Pilots see the name in messages such as "Couldn't sync Beacon Lights". The key is how a write function reads the entry |
| Two entries with the same `get:` | One entry | Both of theirs apply. Our check refuses the second (`watch-twice`), since one write function can do what both did |
| `set:` in calculator code | A call, or a write function | `1 2 (>K:2:COVER_SET)` is `K('COVER_SET', 2, 1)`: the values go in the order the SDK lists them, with no count. On a `write:` line, `K('COVER_SET', 2)` is enough, since the shared value goes last unless you write `value` where it belongs |
| `set:` in JavaScript, which returns calculator code | A write function | Ours returns nothing. It calls `write()` for each thing to send |
| `value` and `current` in that JavaScript | `value` and `state.<key>` | `state` also reads any other entry of the profile |
| `set:` whose text has `TOGGLE` in it, with `>K:` or `>B:` | `toggle:` | Theirs is skipped when the two values already match, except the first time after connecting. Ours is skipped whenever they match, but only if you write it as `toggle:` |
| `set:` that sends one `INC` or `DEC` for each change | `inc:` and `dec:` | Ours sends as many steps as the two cockpits differ by. It asks for `wrap:`, whether the control goes round at its ends |
| `shared:` | Nothing | It's what an entry is by default |
| `master:` | `owner: pilot_flying` | Ours also [puts back](../decisions/why-is-a-following-pilots-change-put-back.md) a change that another pilot makes |
| `skp:`, which names a variable to skip | `ignore:` | Goes on the entry that sets off the other one, and [names the events it sets off](../how-it-works/how-does-ignore-work.md), within 1s. Dual Input [knows its own writes](../how-it-works/how-does-the-engine-tell-a-pilots-change-from-its-own-write.md), so they need no `ignore:`. 24 of their profiles write `skp: true`, which names nothing to carry over |
| `include:` | `import:` | Theirs logs a missing file and goes on. Ours [fails the load](../how-it-works/what-does-importing-a-module-bring.md#what-fails) |
| `ignore:` at the top of the file | `displays:` | Theirs lists the instruments to leave out, and ours [the ones to sync](../how-it-works/which-displays-does-a-profile-sync.md) |
| `pointer:`, which only our fork has | `displays:` | It takes the same names |
| `# Updated:` and a date | Nothing | A published profile is known by [the hash of what's in it](../decisions/why-does-a-profile-carry-no-version.md) |
| The aircraft's folder, which picks the profile | `variants:` under `aircraft:` | Ours names folders, and presets too, since in MSFS 2024 [one folder can hold several versions of an aircraft](../decisions/why-does-a-variant-name-a-folder-or-a-preset.md) |
| An `H:` event passed on from a gauge's button | `instrument()` to read the gauge's own setting, and the `H:` event to change it | This keeps the two gauges the same. If the setting can't be read, an event entry, with `on:`, passes the press on as theirs does |
| Comments as section headings | The same comments | A line such as `# === Lights ===` counts as a heading in ours too, and saving redraws it in [our style](../how-it-works/what-does-the-outline-show.md) |

## From YourControls

Each of their entries has a `type`:

| Their entry type | In ours | What to know |
| --- | --- | --- |
| `Var` | A `read:` and a `write:` of the same variable | |
| `Event` | An event entry, with `on:` and `write:` | An event entry can't bring back a press that a pilot missed, so read a value where there is one |
| `ToggleSwitch` | `toggle:` | |
| `NumSet`, with `multiply_by` or `add_by` | `write:` with the sum in it | As `K('KOHLSMAN_SET', Math.round(value * 16), 0)`, or a write function where it takes more |
| `NumIncrement`, with `up_event_name`, `down_event_name`, and `increment_by` | `inc:`, `dec:`, and `step:` | Ours asks for `wrap:` as well |
| `CustomCalculator`, with `get` and `set` in calculator code | A `read:`, and a write function | No calculator code in either |
| `NumDigitSet`, `LocalVarProxy`, `ResetWhenEquals`, `MultiplyDifferenceLocalVar` | No direct match | A write function or `inc:` and `dec:` may do for each (unverified) |
| `ProgramAction`, such as `TakeControls` | Nothing | Taking control is [Dual Input's own button and key](../how-it-works/how-does-a-pilot-take-control.md), the same in every aircraft |

And around the entries:

| In their definition | In ours | What to know |
| --- | --- | --- |
| `condition`, which checks another variable before writing | A write function that reads `state` | The other variable needs an entry of its own, with `write: none` if it's only read |
| `interpolate`, `unreliable`, `update_every` | Nothing | The aircraft's motion [is synced apart from its profile](../../parts/flight-model.md), and an entry's value goes out at most 20 times a second |
| `cancel_h_events` | Not known | We haven't read what it does, so do that before mapping it to `ignore:` |
| `shared:` | Nothing | It's what an entry is by default |
| `master:` | `owner: pilot_flying` | Ours also puts back a change that another pilot makes |
| `server:`, sent by the host alone | No match | Ours leaves an entry to anyone, or to the pilot flying |
| `init:`, sent only to a pilot who joins | No match | A [catch-up](../how-it-works/how-does-a-catch-up-run.md) brings a joiner every entry that reads a value |
| `include:` | `import:` | |
| `ignore:` at the top of the file | Nothing | Theirs lists what never syncs. In ours, only what has an entry does |

## What looks alike and works differently

- **`ignore:` means three things.** FS Copilot's lists instruments, and YourControls' lists variables and events, each for the whole aircraft. Ours is a field of one entry, for the events that entry sets off by itself.
- **After a change, ours keeps going.** The other two send each change, and the other PC applies it once. Dual Input [keeps the value each control should have](https://docs.dualinput.app/profile-authors/how-syncing-works), brings every cockpit to it, checks the result, and tells the pilots about a control that didn't follow. So an entry that reads a value does more here than one that passes on an event.
- **A pilot who joins late gets something else in each.** YourControls sends them every value, after a wait of 3s. FS Copilot sends what changes from then on (unverified). Dual Input catches them up, and goes on until [their aircraft has settled](../how-it-works/when-does-an-aircraft-count-as-settled.md).
- **The file comes from another place.** In FS Copilot, each PC uses its own profile for the loaded aircraft. In YourControls, the host picks a definition from a list, and the app sends it to everyone. In ours, the loaded aircraft decides, and every PC uses [the one the pilot flying has](../how-it-works/which-bundle-does-a-session-fly.md).

## How we know

- **FS Copilot:** from the code of our fork, which adds a few things of our own, such as `pointer:`, and from the notes of fsc-editor, our earlier editor for its profiles. The count of `skp: true` was made there, over FS Copilot's own profiles.
- **YourControls:** from its code. The entry types are from `definitions.rs` on its main branch, as it was on 2026-11-22. We counted 12 types in 2.8.16 and mapped 11, so one is missing here.
- **Ours:** checked again on 2026-12-25, against [the docs](https://docs.dualinput.app/profile-authors) and the profile engine, the code that reads profiles.

## What nobody has checked

- Whether newer versions of either app changed any of this.
- What FS Copilot sends a pilot who joins. We read its code, and found nothing that sends the values so far, but haven't tried it.
- Whether a write lands on the 32 variables that FS Copilot's profiles set and the SDK marks read-only. If an entry of yours sets one, look for the event that changes it.
- The types and the field marked above as unverified or not known.

[Write Coming from FS Copilot](../items/write-coming-from-fs-copilot.md) is the page of the docs this is for.
