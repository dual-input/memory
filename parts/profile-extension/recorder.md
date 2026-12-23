---
name: Recorder
also: [tape, playback, Record, Stop, Play, tape deck, pretend sender, PRETEND, flight-model replay]
date: 2026-12-03
code: [src/platform/tape, src/apps/profile-extension/panel/src/recorder.tsx]
replaces: [record/areas/profiles/05-the-recorder.md]
---

The recorder records what an author does in the cockpit, and plays it back into the same cockpit as if another pilot had done it. An author is someone writing a profile, the file that says which of an aircraft's controls Dual Input syncs, and this lets them see alone, on one PC, what a crew member's changes would do.

Its Record, Stop, and Play buttons are in the panel of the [profile extension](../profile-extension.md), our VS Code tool. The recording itself is kept by the core, Dual Input's main program on the PC, in a unit named `tape` (`src/platform/tape`). In the code, "recording" on its own means something else: [the core's record of its own inputs](../architecture/recording.md), kept for bug reports.

The docs teach authors to use it, in [Testing](https://docs.dualinput.app/profile-authors/testing).

## The notes

- [How does the recorder play a recording back?](../../notes/how-it-works/how-does-the-recorder-play-a-recording-back.md) What a recording holds, what each button does, and when they're off.
- [How does a playback fly the recorded path?](../../notes/how-it-works/how-does-a-playback-fly-the-recorded-path.md) What the aircraft does from Play to the end.
- [Why does a playback arrive as another pilot's changes?](../../notes/decisions/why-does-a-playback-arrive-as-another-pilots-changes.md) The choice the design rests on, and why it works only alone.
- [How closely does a playback follow the recording?](../../notes/findings/how-closely-does-a-playback-follow-the-recording.md) Its timing, its path, and the memory it takes.
- [Recorded cockpit changes can be played back](../../notes/changes/2026-11-24-playbacks-arrive-from-a-pretend-sender.md), the change that brought it.

## Beside it

- [The Sync log](sync-log.md) lists what Dual Input did with each change, a playback's included.
- [The MCP server](mcp-server.md) lets an author's AI tool record and play too.
- A playback uses two other parts of Dual Input as they are: [Sync](../sync.md) for the controls, and [the flight model](../flight-model.md) for the aircraft's movement.
