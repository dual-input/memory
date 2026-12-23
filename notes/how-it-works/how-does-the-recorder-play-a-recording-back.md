---
title: How does the recorder play a recording back?
about: [profile-extension/recorder]
date: 2026-12-03
code: [src/platform/tape/src/lib.rs, src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/hooks.rs, tools/profile-builder/src/serve/sim.rs, tools/profile-builder/src/serve/view.rs, src/apps/profile-extension/panel/src/recorder.tsx]
---

It puts the cockpit back as it was when the author pressed Record, then makes each recorded change again at the time it was first made, as if another pilot had sent it.

The [recorder](../../parts/profile-extension/recorder.md) is for people writing a profile, the file that says which of an aircraft's controls Dual Input syncs and how. Its Record, Stop, and Play buttons are in [the Dual Input panel](how-does-the-dual-input-panel-work.md) in VS Code. The work is done in the core, Dual Input's main program on the PC. The docs teach authors to use it, in [Testing](https://docs.dualinput.app/profile-authors/testing).

## What a recording holds

- **The cockpit at Record.** The value of every entry, which is one synced thing in the profile, such as the battery switch. It's exactly what a pilot joining late would be sent in [a catch-up](how-does-a-catch-up-run.md), so it leaves out the same entries.
- **Every change the cockpit sent, with its time.** These are the messages a crew member would have received: new values, one-time events, and presses and drags on synced displays. Dual Input makes them even though there's nobody to send them to. Like any others, they carry [at most 20 values a second](how-are-cockpit-messages-spaced.md) for each control.
- **The aircraft's path,** about 20 readings a second, which [has its own note](how-does-a-playback-fly-the-recorded-path.md).

There's one recording at a time, in the core's memory. It lasts until the next Record or the end of the session. Saving the profile or reloading VS Code doesn't erase it, so an author can fix an entry and play the same changes again. Keeping a recording for longer [is for later](../items/recordings-can-be-saved.md). It has no length limit, since [an hour takes about 30 MB](../findings/how-closely-does-a-playback-follow-the-recording.md).

## What Play does

1. **It stops a recording that's still running,** and keeps it. One press ends the recording and plays it.
2. **It puts the cockpit back.** The values from Record go through a catch-up, which writes only what doesn't match already. The panel says "Restoring your cockpit". What the author moves meanwhile is put back, as for anyone catching up. The aircraft goes back to where it was too.
3. **It plays the changes.** Once the catch-up has ended, the clock starts, and each change goes into the [cockpit stream](../../parts/sync/cockpit-stream.md), which carries changes between PCs, at its recorded time. From there it's handled as a crew member's change.
4. **It ends** when the recording's length has passed.

The changes wait for the catch-up's end because presses on a display are skipped while one runs.

They're handed over one by one, at their times, because the stream never waits more than 2 seconds between two messages it already has. Given all of them at once, it would play a 10-second pause as 2 seconds. When an earlier change holds the stream up, such as a knob still turning in steps, the next one waits its recorded pause, up to 2 seconds, once that's done.

While the changes play, the author can still move controls. That counts as their own change, and a played change to the same control after it wins.

**A little can still land after the end.** If a knob is still turning in steps when the recording's length has passed, it finishes, and so do changes waiting behind it. We left it that way on purpose. The next Record or Play ends it.

## What stops it

| What happens | A recording | A playback |
| --- | --- | --- |
| Stop | Kept | Changes still waiting are dropped |
| Play | Kept, then played | Goes on: Play is off until it ends or is stopped |
| A save [reloads the profile](how-does-a-test-session-reload-the-profile.md) | Kept, and the panel says why it stopped | Stops, and the panel says why |
| Another pilot joins the session | Kept. The panel says the recorder works only alone, and why the recording stopped [only once the author is alone again](../items/the-recorder-doesnt-say-a-join-stopped-it.md) | Stops, and the panel says the same two things |
| The author leaves the flight | Lost, since the session ends with nobody in the flight | Stops, and the recording is lost |

Stopping a playback doesn't take back a write already under way. A knob finishes its steps. If Stop came while the cockpit was being put back, a toggle waiting for that knob still goes too. If it came while the changes played, the toggle is dropped with the others.

A press meant for Stop can land on Play, since both are on during a recording. We accepted that on 2026-12-03 and ask for no confirmation.

## When the buttons are off

| Why | What the panel says |
| --- | --- |
| No session, or its flight isn't loaded | Nothing here, since the status line above says it |
| Preflight, the shared setup before the flight, is still running | "Press Ready in the EFB to record or play" |
| Someone else is in the session ([why](../decisions/why-does-a-playback-arrive-as-another-pilots-changes.md)) | "Works only while you're alone in the session" |
| The profile is loading, which includes 1.5 seconds after it loads | Nothing, since it's soon over |
| The open file has changes that aren't saved | "Save the profile to record or play" |

The last one is there because a playback runs the profile the session loaded. With unsaved edits, the author would be testing the old version without knowing. A Record or Play pressed right after an edit waits up to 5 seconds for that edit's build before this is decided. If Play is pressed during a recording and the edits turn out to be unsaved, it only stops the recording.

An AI tool's record, stop, and play, through [the MCP server](what-can-an-ai-tool-do-through-the-mcp-server.md), follow the same rules.

## What a playback can't show

- **What a catch-up can't restore.** A display's page, a route typed into the flight computer, and systems the aircraft runs by itself stay as they are. A recorded press lands on the same spot of the display, whatever page it shows by then.
- **A counted control, after a save.** Dual Input can only count some controls' steps ([shadow values](how-does-a-shadow-value-work.md)), and a save sets the count back to its default. Putting such a control back then starts from the wrong number.
- **A changed `read:` line.** The recording holds what the old line read, so the author has to record again.
- **What an event did.** Dual Input hears an [event entry](how-does-an-event-entry-sync.md) fire, but there's no value to put back. So Play fires a recorded event again without undoing what it did the first time.

The panel warns of none of this, by choice (user, 2026-11-24). An author has one rule to learn about saving: it stops what's running and keeps the recording.

## In the code

- `tape` (`src/platform/tape/src/lib.rs`) holds the recording and sets one timer at a time, for the next message. `record`, `play`, `caught_up`, and `send_due` are the steps above, `off` decides when the core refuses, and `interrupted` handles a save and a join.
- A kind of message is recorded if its feature marked it `.recorded()` (`hooks.rs` in the cockpit stream). Today that's state sync's changes and events, and pointer sync's gestures.
- `pretend`, `pretend_arrived`, and `stop_pretending` in the cockpit stream's `lib.rs` take the playback in.
- In `tools/profile-builder/src/serve/sim.rs`, `recorder` works out the panel's state and `send_tape` sends a button's command [to the core](how-does-the-extension-reach-the-sim.md). `recorder.tsx` draws the buttons from the same states, so change both together.
- `tape` takes its three commands from any program connected to the core, without [checking its release](how-does-the-extension-reach-the-sim.md#only-the-same-release) as `authoring` does. That's safe while the language server is the only one to send them, since it sends nothing to a core of another release.
- One input hands over at most 100 messages, and the rest go in the next. The core's loop panics past 1,000 calls from one input, which a timer held up by a debugger could reach.
- The bench scenario is `tools/bench/scenarios/tape.ts`, run with `node tools/bench.ts tape`.

## History

- 2026-12-03: Play was off during a recording, so ending it and playing it took two presses, Stop and then Play.
