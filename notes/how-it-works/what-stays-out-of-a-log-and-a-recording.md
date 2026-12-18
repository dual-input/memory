---
title: What stays out of a log and a recording?
about: [architecture/recording]
date: 2026-11-01
code: [src/apps/core/src/log.rs, src/apps/core/src/edges/jobs.rs, src/engines/messages/src/backend.rs, src/platform/clients/src/lib.rs, src/engines/messages/src/clients.rs]
---

From the log, the pilot's home folder's path; from the recording, whatever the pilot copied that isn't an invite code, and their Windows username as a value of its own once first-time setup is done. The home folder's path, which names their Windows account, stays in the recording wherever an input carries it. The core, the Dual Input program on each pilot's PC, writes both files for each run: `log.txt`, the run's log, and `inputs.zst`, its recording of every input ([what the core's log holds](what-does-the-cores-log-hold.md); [what a recording holds](what-does-a-recording-hold.md)). The two go to different places, so they keep out different things: a log is what a pilot pastes in public, on our Discord or anywhere else, and a recording reaches only us, since a pilot sends it by hand when we ask ([why by hand](../decisions/why-does-a-pilot-send-a-bug-report-by-hand.md)).

## The home folder's path, out of the log

The log subscriber replaces the home folder's path in each line as it writes it, with `%USERPROFILE%` (`hide` in `src/apps/core/src/log.rs`). The path names the pilot's Windows account, as `C:\Users\<name>`. It takes the path from `USERPROFILE`, and replaces it in four forms: as written, lowercased, and each of those with its backslashes doubled, as `tracing` writes a field logged with `?` or a text field.

The lowercased form is there because the sim sends paths under the home folder lowercased. It names an aircraft from the Community folder by a lowercased path under `%APPDATA%`, which is in the home folder, as `AircraftLoaded` does, and names the flight file there too, as `FlightLoaded` does, though not lowercased (measured on MSFS 2024 on 2026-10-09, `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`, which wrote `%APPDATA%` in place of the real path).

It keeps display names, even one that's the same text as the Windows username, since display names make a crew's logs readable to us. So a line like `as Pilot` keeps its name, while `C:\Users\Pilot\` goes (the test `hides_the_home_folders_path_and_keeps_a_display_name_that_matches_the_username`).

## The home folder's path, in the recording

The edge, the part of the core that talks to the world, leaves every input as it came, so a recording holds the home folder's path wherever an input carries it, such as the sim's `AircraftLoaded`. That reaches only us. Nor does a replay need it: a replay opens no file, since every job's result is in the recording, so the pilot's paths never have to exist on our PC ([how a recording is replayed](how-is-a-recording-replayed.md)).

## The clipboard

The core reads the clipboard when the pilot selects the EFB app's code box, and joins at once with a code they copied from a chat (`session.join-from-clipboard`, in `src/platform/session/src/joining.rs`; how a pilot joins is in [how a pilot joins a session](how-does-a-pilot-join-a-session.md)). The job that reads it, `InviteCode` in `src/apps/core/src/edges/jobs.rs`, hands up only an invite code, or nothing. `invite_code` in `src/engines/messages/src/backend.rs` drops every dash and space, uppercases the rest, and keeps it only if that's six characters from the code's alphabet, which leaves out I, L, O, U, 0, and 1. A job's result is an input, so this is what reaches the recording, and whatever else the pilot copied, a password among it, never does.

## The Windows username

It reaches the core only as the name first-time setup's name field starts with. The clients crate asks for it through the job `Username` as the core starts, and only when the setting `app.setup-done` isn't yet true (`started` in `src/platform/clients/src/lib.rs`). The slice `core` then carries it to the EFB app (`CoreSlice` in `src/engines/messages/src/clients.rs`). So a run that started before setup was done holds it in its recording, as that job's result, and a run that started once setup was done never reads it, so its recording never holds that job's result. It still holds the home folder's path wherever an input carries one, as `C:\Users\<name>`, which names the account ([above](#the-home-folders-path-in-the-recording)).

## The pilot's keys, buttons, and sound

The core helper, the program the core starts for the pilot's input and for sound, passes the core only what a feature asked for, such as a bound key's press, so a key typed into another program never reaches a recording ([why only what a feature asked for](../decisions/why-does-only-what-a-feature-asked-for-cross-the-helpers-pipe.md)).

## History

- 2026-11-01: The core never read the Windows username, so a recording held it only inside a path. First-time setup's name field, which starts with it, came with the slice `core`.
- 2026-10-25: The log replaced the Windows username too, wherever it appeared. That would have hidden a display name that matched it, so only the home folder's path goes.
- 2026-10-23: The home folder's path was to stay out of the recording as well as the log. We left the inputs as they came, since a recording reaches only us.
