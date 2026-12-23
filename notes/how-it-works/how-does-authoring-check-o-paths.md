---
title: How does Dual Input check an `O()` path while a profile is written?
about: [profile-extension, sim/variables]
date: 2026-12-17
code: [src/features/authoring/core/src/paths.rs, src/features/authoring/core/src/live.rs, src/features/authoring/core/src/lib.rs, src/engines/profile-engine/src/names.rs]
---

It writes a marker, a number no cockpit would hold by chance, at a made-up path, and looks for it at the author's path. Only a wrong path reads the marker back.

A profile, the file that says what Dual Input syncs in an aircraft, names one part's own variable with `O()`, such as a button's position: `O('CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON:_ButtonAnimVar')`. The path before the last `:` says which part, and it's long and easy to get wrong. The docs teach it in [Functions](https://docs.dualinput.app/profile-authors/functions).

## Why it needs a check

The sim never refuses a path. Every path that names nothing leads to one variable that all wrong paths share, and no part of the aircraft uses. So a write through a wrong path reads back as if it had worked, and nothing moves in the cockpit. [How does a program reach one component's variable?](../findings/how-does-a-program-reach-one-components-variable.md) has what we measured. That shared variable is also what gives a wrong path away.

The sim's own lookup, which a module inside the sim can call, isn't a way around this. In the Black Square Baron 58P it refused every path, the right ones included.

## A round

The check belongs to `authoring`, the feature that serves the [profile extension](../../parts/profile-extension.md) from the core, Dual Input's program on the PC. It runs only while the extension or an AI tool is connected in a session's flight. A session without one runs no check.

1. Read what the made-up path, `DUALINPUT_AUTHORING_CHECK`, holds for the author's variable name.
2. Write the marker there, -31,415.9265.
3. Wait two frames of the sim, so the write has landed. How long it really takes is unmeasured. Our first probe waited 150ms.
4. Read the made-up path and the author's path together.
5. Write back what the made-up path held.

A path can end in an alias, as in `AS530:AS530_PUSH_CLEAR_1@GNS530`, which says which of the aircraft's models or attachments the part is in. The made-up path takes the same alias.

| The made-up path | The author's path | So |
| --- | --- | --- |
| Holds the marker | Reads something else | It names a part of this aircraft |
| Holds the marker | Reads the marker | It names none |
| Lost the marker, and there's an alias | | The alias names nothing in this aircraft |
| Lost the marker, and there's no alias | | The check itself failed, and the path stays unchecked |

Paths with the same alias and variable name share a made-up path, and two checks at once would read each other's marker. So checks run one round at a time, and each round takes every path waiting.

## Which paths, and when

- **As a file opens or changes:** the paths on its `read:` and `on:` lines.
- **As the open text's build reaches the core:** every path the profile writes out, in its write functions too. So most are checked before the first [Run](how-does-run-try-one-entry-in-the-sim.md), the tool that tries one entry's write.
- **As Run previews or runs a write:** any path left, such as one a function puts together as it runs.

A result holds until another aircraft loads, whose parts may differ, or until the flight ends or the last extension leaves. Every connected VS Code window and AI tool shares it. A path left unchecked is tried again when the next edit or Run brings it up.

## What the author sees

- **An error in [the box beside the name](how-does-the-extension-show-live-values.md):** "names no component of this aircraft", with advice to copy the path from the behaviors debugger in the sim's Developer Mode, or "names no model or attachment of this aircraft", with advice to leave the alias off.
- **The same words in Run,** which won't send the write.

A check still running holds nothing up, so a Run right then goes out, and the error shows once the check is done.

Some mistakes need no sim. `O()` refuses a name with no path, with no variable name after the last `:`, with an empty part between two `:`s, or with `O:` in front.

## What it misses

- **A variable the part doesn't have,** such as a misspelled one. The sim creates it as the check reads it.
- **A path that stops too early,** at a real part above the one meant.

The hover on `O()` says both.

**A wrong path in the profile the session flies** has a side effect. Its entry reads the shared variable, so [state sync](../../parts/sync/state-sync.md), the part that syncs the crew's switches, sees the marker come and go and sends both changes to the crew. An event entry on such a path may fire. We accept this, since without the check that entry would sync nothing and nobody would know why.

If the connection to the sim drops between writing the marker and putting the old value back, the marker stays in the shared variable. Only a wrong path would ever read it.

## In the sim

On 2026-12-17, on MSFS 2024 12.2.282174.999 in the C172SP Classic Passengers, the check caught the profile's paths for the IFD 540 and IFD 550, two displays the Classic doesn't have. We didn't look at whether it passed every right path.

## In the code

- `paths.rs` is the check: `want` puts a path in line, `start` begins a round, `got` carries it on, and `verdicts` reads the result.
- `live.rs` finds the paths (`written_o_names` for those in the profile's text) and refuses a Run (`wrong_path`). `lib.rs` hands them over in `check_paths` and shows the errors in `slice`.
- `component_path_problem` in `src/engines/profile-engine/src/names.rs` refuses what needs no sim.
- **In Dual Input's log:** "an O: name's path names no component" is a wrong path. "the made-up path didn't hold the marker" and "a check of O() paths lost its read" mean paths went unchecked.
- The bench's `authoring` scenario checks that the marker goes out and comes back, in two sessions in a row.

## History

- 2026-12-17: The check worked only in the first session after Dual Input started. In later ones it left every path unchecked, since it kept writing through a connection to the sim that had closed. [`O()` paths are checked in every session](../changes/2026-12-17-o-paths-are-checked-in-every-session.md) fixed it.
