---
title: When does the core helper run?
about: [architecture/core/helper]
date: 2026-11-25
code: [src/platform/core-helper-service/src/life.rs, src/platform/core-helper-service/src/lib.rs, src/platform/core-helper-service/src/hooks.rs, src/apps/core/src/edges/core_helper.rs]
---

While any feature of the core wants something of it: in a session, and with no session only while the pilot binds a key or the EFB app lists the audio devices. The core helper is the program the core starts for the pilot's keys, buttons, and mouse, and for sound ([why it's a program of its own](../decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md)). The core-helper-service, a crate on the core's loop, keeps what each feature wants, and starts, stops, and starts again the helper from that alone, without knowing what a session is.

## What a feature wants

Each feature registers its wants with the service as it registers (`hooks.rs`), and each is off until the feature turns it on (`lib.rs`):

| Want | Turned on by | What comes back | Used today by |
| --- | --- | --- | --- |
| A binding, to the key or button a setting holds | `watch(setting, on)` | Each press and release | Take-control, through the whole of a session |
| The next press | `next_press(on)` | The next key or button pressed, with a name to show it by, after which it turns itself off | Take-control, while the pilot binds their key in the EFB app |
| The mouse | `mouse(on)` | Clicks, wheel turns, and moves in the sim's main window | Avatars, the figures, while a profile is loaded |
| A capture | `capture(id, Some(capture))`, with the programs to capture, a bitrate, and a gate | Opus frames of the program's sound, and which program it captures | ATC audio, on the PC that shares its ATC |
| A playback stream | `stream(id, Some(buffer))`, then `frame(...)` for each frame | Nothing | ATC audio, on the other PCs |
| Sounds | `sounds(on)`, and `play(id)` for each | Nothing | Take-control, through the whole of a session, for its cue when control passes and its refusal cue |

A profile is the file that tells Dual Input how to sync one aircraft. Besides these, the EFB app asks for the lists of output devices and of programs playing sound through a command, `core-helper.list`, which is on in the wants until the helper answers. The output device the pilot picked is a setting of the service's, sent with the wants.

Take-control's sounds are on through every session, so the helper runs through every session. With no session, only the next press and the lists start it.

## Starting

The service puts out a start, and the core's edge, the part of the core that does its waiting and I/O on tokio, starts `dualinput-core-helper.exe` from the core's own folder through tokio's `process::Command` (`src/apps/core/src/edges/core_helper.rs`). Its standard input and output are piped, and its standard error is dropped. The helper is a Windows program with no console, so starting it opens no window.

The helper's first message is `Hello`, with its build's version and hash ([what crosses](what-crosses-the-core-helpers-pipe.md)). On a matching `Hello`, the service sends each sound, then the wants, whole. So a helper started again gets everything in one round. At each later change, the service sends the wants again, whole.

## A want the helper can't carry out

The helper reports it and carries out the rest, as when Raw Input, Windows' input API, refuses to register the keyboards or the mouse. While that want is on, the service shows a warning with the title its feature registered with it, in the pilot's words:

| Want | Title |
| --- | --- |
| Take-control's binding | Your take-control key isn't working |
| Take-control's next press | Binding your take-control key isn't working |
| Avatars' mouse | Your figure's pointing isn't working |
| ATC audio's capture | Sharing your ATC isn't working |
| ATC audio's playback stream | The crew's ATC isn't playing |

A bound key's warning reads "Windows didn't let Dual Input listen for" and the key's name, such as Ctrl+F9; any other's carries the helper's own words. The warning goes when the want goes off, when the helper starts again, or, for a capture, when the helper names the program it captures, which it does only once Windows streams that program's sound. A failure that arrives after its want went off reaches only the log, since its warning would otherwise hold until some later change cleared it. So does a failure of the output device or the lists, which the EFB app's Settings tab shows another way.

Each feature gives its own title because only the feature knows what the want is for. Before 2026-11-25, the service built each title from the unit's name in the code, so a pilot read "avatars's mouse isn't working".

## Stopping

Once nothing is wanted, the edge closes the helper's standard input, which tells it to exit, and kills it if it hasn't exited within 1s.

## Starting again

When the helper exits while something is wanted, whatever its exit code, or fails to start, the service starts it again 2s later, and goes on doing so for as long as something is wanted. It doesn't start it again for being quiet ([why](../decisions/why-is-the-core-helper-started-again-only-when-it-exits.md)).

- **A helper of another build:** a `Hello` whose version or hash differs is logged with both, the helper is killed, and it counts as down. So is a helper whose first message isn't its `Hello`. Installed together, the two differ only for a developer's stale build.
- **A helper whose input window doesn't open** exits before its `Hello`, since it would read no key, button, or mouse while its audio ran and it looked healthy. So the core starts it again, and shows it as down while it keeps failing.
- **The trouble notification:** if no matching `Hello` has come 5s after the helper first went down, the pilot sees "Dual Input's Windows helper is down", with one fixed line: "Keybinds, audio, and your figure's pointing won't work until it's back." The features whose wants are on reach only the log. It clears at the next matching `Hello`, or once nothing is wanted.

## When the core exits

The core exiting, a crash included, closes the helper's standard input, so the helper exits with it.

## Measured

On 2026-10-22, on our development machine, on the bench with its stand-in helper and in the real helper's own test (`experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`):

| What | Measured | Budget |
| --- | --- | --- |
| A helper killed while a want was on, running again with every want sent | 2,017ms after the kill | 3s |
| The helper exiting after the core was killed, on the bench | 5ms | 1s |
| The real helper exiting after its standard input closed, in its own test | 10ms | 1s |
| The trouble notification after a helper of another build went down | Between 4.5s and 7s | 5s, by design |

## History

- 2026-11-25: A want the helper couldn't carry out showed a warning the service built from the unit's name, and a failure after its want went off still raised one. The trouble notification named the features whose wants were on. A helper whose input window didn't open still said `Hello`.
- 2026-11-01: With no session, the helper ran while the desktop app bound a key or listed devices, until decision 052 moved both to the EFB app.
