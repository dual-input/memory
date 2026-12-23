---
title: What does a row in the Sync log show?
about: [profile-extension/sync-log, sync/engine]
date: 2026-12-15
code: [src/apps/profile-extension/src/words.ts, tools/profile-builder/src/serve/sync_log.rs, src/engines/messages/src/sync.rs, src/engines/sync-engine/src/lib.rs]
---

One change to one control, and each thing Dual Input did about it on this PC, in order. The [Sync log](../../parts/profile-extension/sync-log.md) is a view in our VS Code extension for writing profiles, the files that say which of an aircraft's controls to sync. A profile has an entry for each control or event, and a row names its entry by the key the author gave it, such as `battery`.

The steps are decisions of the [sync engine](../../parts/sync/engine.md), the part of Dual Input that works out what to send to the crew and what to set in the cockpit. In the log, hovering a word with a dotted underline shows what it means. This note adds when each word comes, what usually follows it, and what to do about it. The [docs](https://docs.dualinput.app/profile-authors/testing) introduce the log to authors.

## An example

This is altitude hold in the Black Square Baron 58P, turned on by a recording that was being played back (`experiments/areas/profiles/results/2026-11-26-sync-log-in-the-sim.txt`):

```text
ap_altitude_hold    playback    1    landed
    arrived from the playback 1
    waits for flight_director
    writes K('AP_ALT_HOLD')     +23ms
    pending 1
    read back 1, landed         +60ms
```

The recorded change arrived. The flight director's own write wasn't confirmed yet, so this one waited 23ms for it. Dual Input then sent the event `K('AP_ALT_HOLD')`, expected the control to read 1, and saw it read 1. A step shows a time, counted from the row's first step, only when time has passed since the step before.

## The row's line

| Column | What it shows |
| --- | --- |
| Time | When the row's first step reached the extension, by the PC's clock |
| Entry | The entry's key |
| Cause | What started the row |
| Value | The value the change brought. It's empty for an event that carried none |
| Result | The latest step, so it changes while the engine is still working |

The mark before the result says how it went:

| Mark | Meaning |
| --- | --- |
| Clock | Still under way |
| Green check | `landed` or `matches` |
| Gray check | `sent` |
| Gray dot | Ended, with nothing left to do |
| Amber triangle | Something didn't do what it set out to: `never landed`, `lost`, `differs`, `stopped: driven`, `skipped: stopped`, `too large`, `token expired`, or `ignore expired` |
| Red triangle | The profile has a bug: `function failed`, `stopped` with an error, `dropped: refused`, or `no value`. It stays red even if a later step went well |

An info mark after the result means there's [a note](#the-notes-under-a-row) under the steps.

Amber isn't always a fault. `lost`, for example, is the rule for two changes at once doing its job.

## What started it

| Cause | What happened |
| --- | --- |
| `local change` | A control changed on this PC, and Dual Input didn't do it. The sim doesn't say who moved it, so a pilot's hand and the aircraft's own systems look the same |
| `from Ana` | A change or a press by a crew member, here Ana, reached this PC |
| `playback` | [The recorder](how-does-the-recorder-play-a-recording-back.md) played back a recorded change, which Dual Input treats as another pilot's |
| `catch-up from Ana` | A [catch-up](how-does-a-catch-up-run.md) is bringing this cockpit to the state of the pilot flying's. There's a row for each entry it brings, whether or not it has to be set |
| `catch-up, playback` | A playback is putting the cockpit back to where the recording began |
| `control passed` | You took control, and a control that belongs to the pilot flying read something other than [the last pilot flying's value](what-happens-to-the-pilot-flyings-entries-when-control-passes.md). The row ends at its `writes`, since that write isn't checked. When the control then reads the value, that's a `local change` on a row of its own, and it's `sent`, because you're the pilot flying now |

## Steps after a local change

| Step | When it comes |
| --- | --- |
| `sent` | The change went out. A control with a value sends at most every 50ms, so this can come up to 50ms later. It doesn't say that anyone was there to get it, so changes are `sent` when you're alone in a session too |
| `withdrawn: undone` | The control went back to the value it last sent before this went out, so there was nothing to send. Both rows end this way |
| `withdrawn: lost` | A crew member's change came in before this went out, and [won](which-of-two-changes-to-one-entry-wins.md) |
| `not sent during preflight` | Controls sync only once preflight, the crew's shared setup, has ended |
| `put back 0.8`, then `writes` | [This PC may not send the change](what-happens-to-a-change-a-pc-may-not-send.md), because the control belongs to the pilot flying or you're catching up. Dual Input set it back to the crew's value. That write isn't checked, so the row ends there |
| `matches its synced value` | This PC may not send the change, but the control already has the crew's value. It's usually the second half of a put back: the control returning is a change of its own, on a new row |
| `put back carries on` | The control moved again while a put back was still turning it step by step |
| `not sent` | This PC may not send the change, and there's nothing to put back: the entry is only read, it's an event during a catch-up, or this PC has no value from the crew for it yet |
| `too large` | A text over 4 KiB, which is never sent |
| `reported twice` | The sim [reported one press twice](how-is-an-input-event-reported-twice-filtered.md), and the second was dropped. It shows on the first report's row |

## Steps after a change that came in

First, whether to set the control at all:

| Step | When it comes |
| --- | --- |
| `lost` | A change this PC already has [wins over this one](which-of-two-changes-to-one-entry-wins.md), so nothing is set |
| `won` | This one wins over a change here that hadn't gone out yet, whose own row says `withdrawn: lost` |
| `skipped: stopped` | The entry [stopped syncing](when-does-an-entry-stop-syncing.md) earlier |
| `already matches` | The control already had the value. After a `writes`, it means a write function ran although the control already read what it should |
| `waits for a first reading`, then `first reading 1` | The control [hadn't been read yet](../decisions/why-does-a-write-wait-for-the-first-reading.md) since the profile loaded. If the row stays there, this PC isn't getting a reading, and [nothing else says so](../items/a-change-to-an-entry-that-never-reads-waits-silently.md) |
| `dropped: refused` | The sim refused to read the control, so look at the entry's `read` |
| `waits for flight_director` | The write [waits its turn](when-does-a-write-wait.md) behind the entries it names, or behind its own entry's last write |
| `now reads 0` | While this waited, another write brought the control to the value it wanted, as altitude hold turns vertical speed mode off. It usually ends `already matches` |

Then the write, and [the check that it worked](how-is-a-write-checked.md):

| Step | When it comes |
| --- | --- |
| `writes K('AP_ALT_HOLD')` | What Dual Input set or sent, with any values after the name. With nothing after it, the write function ran and wrote nothing |
| `pending 1` | The value the control should now read. It has 1.5 seconds from the write's last action |
| `waits 500ms` | A `wait()` in the [write function](how-does-a-write-function-run.md), between the writes on either side |
| `passes 1` | The control read another value on the way to the pending one, so [it isn't sent](../decisions/why-does-a-reading-on-a-write-functions-way-wait.md). If the write never lands, the control's latest reading goes out as a local change, on a new row |
| `function failed: …` | The write function threw this error and wrote nothing. An entry with a value still goes `pending` |
| `read back 1, landed` | The control read the value, and the write is done. Without `landed`, more is to come, as for a knob turned in steps: it has a `writes` and a `read back` for each step, no `pending`, and `landed` at the last |
| `never landed 0` | The control didn't read the pending value in time. The value here is what it **does** read, and it's empty if it has never been read. If that's what it read before, the write moved nothing. A misspelled event looks like this too, since the sim reports no error for one |
| `warning skipped` | The same, for a control that belongs to the pilot flying, on another pilot's PC. The aircraft's own autopilot often moves those, so [the pilot isn't warned](../decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md) |

## Steps of other entries

| Entry | Step | When it comes |
| --- | --- | --- |
| [An event](how-does-an-event-entry-sync.md) | `token used` | The aircraft reported the event the entry listens for, after Dual Input's write, and the report wasn't sent back to the crew. For an event, this is how a row ends well |
| | `token expired` | No report came within 1 second. If the event did happen, the aircraft doesn't report it |
| | `no value` | The `write` sets a variable, or calculates with the event's value, but the event carried none |
| [A counted value](how-does-a-shadow-value-work.md) | `token used` or `token expired` | The aircraft did or didn't report a step Dual Input sent. The count moves only on a report, so an expired one can leave it off |
| | `shadow restored 80` | Dual Input's core restarted in flight and took the count from the pilot flying, setting nothing |
| One that's only read | `compared`, then `matches` or `differs 3` | 1.5 seconds later, this PC's reading was or wasn't the crew member's. The value after `differs` is this PC's |
| Any with an [`ignore`](how-does-ignore-work.md) | `ignored K('…')` | An event the entry lists came, and wasn't sent |
| | `ignore expired K('…')` | It didn't come within 1 second, so the next one goes out |

## Steps any row can end with

- **`replaced`:** a newer change to the same control took over before this one finished. Look at the newer row. Turning a knob gives many of these.
- **`stopped: driven`:** the aircraft keeps changing the control by itself, so [the entry stopped syncing](when-does-an-entry-stop-syncing.md) on this PC until the profile loads again.
- **`stopped: …` with an error:** the write function reached its limit or doesn't compile, which also stops the entry.

A stop ends every unfinished row of the entry, not only the one that caused it.

A finished row can still change. `reported twice`, `ignored`, and `ignore expired` join the row whose change they belong to, so a row that said `sent` can say `ignored K('…')` a moment later. The change was still sent.

## The notes under a row

- **"You ran battery's write 40ms before this."** The author's own Run probably caused this local change. [How the view treats a Run](how-does-the-sync-log-view-work.md#after-a-run) has the details.
- **"The profile unloaded before this finished."** A newer load of the profile has begun, as a save during a test starts one, so nothing will finish this row.
- **"heading_bug was set to 1 but reads 1.011."** The write never landed, but the control moved to within 5% of the value, so it may read a little differently from how it's written, as [the 58P's heading bug](../findings/what-does-the-58ps-heading-bug-round-to.md) does. The note suggests a write function that calls [`expect()`](https://docs.dualinput.app/profile-authors/functions#expect) with the value the control will read.

The last one shows only if the control moved to that reading after the write. Closeness alone would mislead: a heading of 90° is within 5% of a written 91° that the aircraft never took. It also doesn't show when:

- the write function already gave `expect()` another value;
- the control is turned in steps, since such a write can't call `expect()`;
- the row ends `warning skipped`;
- the value rounds to 0, or past 360° to 0°, which is more than 5% off.

It doesn't suggest a [tolerance](how-does-a-tolerance-work.md), which would let the write land too, because that also keeps the pilot's own small changes from syncing.

## What has no row

- A control's first reading after the profile loads, and a change smaller than its tolerance.
- Later changes on this PC to an entry that stopped syncing.
- An entry that's only read, in a catch-up.
- What Run decided, since it works outside the sync.
- What the [cockpit stream](how-does-the-cockpit-stream-keep-order.md), which carries changes between the PCs, dropped or held back. A row starts when the change is applied.
- What a crew member's PC did with your change. That's in their log.

On a PC whose pilot isn't flying, the aircraft's own autopilot can fill the log with local changes and put backs while nobody touches anything. We haven't measured how fast.

## In the code

- `Step` in `src/engines/messages/src/sync.rs` lists every step. The engine logs each one where it takes the decision, in `state.rs`, `events.rs`, and `runs.rs` in `src/engines/sync-engine/src`.
- `src/apps/profile-extension/src/words.ts` has each word and the definition a hover shows.
- `said`, `verdict`, `open`, and `near` in `tools/profile-builder/src/serve/sync_log.rs` pick a step's word, the row's result, whether it's under way, and the note on a near miss.
- `TROUBLE` and `isBug` in `src/apps/profile-extension/sync-log/src/rows.ts` pick amber and red.

## History

- 2026-12-15: A write that ended near its value got no note.
- 2026-12-02: A function's waits and the values a control passed didn't show. A passed value was sent as a local change.
- 2026-11-26: Five steps had other names: `not sent before Ready` (now `not sent during preflight`), `shadow taken` (`shadow restored`), `waits behind` (`waits for`), `brought` (`now reads`), and `unchecked` (`warning skipped`). A sixth, `goes`, came before a waiting write's next step, and went because that step says the same. `withdrawn` didn't say that a change was undone, and `ignored` didn't name its event.
- 2026-11-26: A write function that doesn't compile stopped its entry as the profile loaded, with no row. It now compiles at its first run, so the stop shows on that row.
