---
title: What is the local folder?
about: [profiles/loader]
date: 2026-12-18
code: [src/platform/profile-loader/src/local.rs, src/platform/profile-loader/src/notes.rs, tools/profile-builder/src/main.rs, tools/profile-builder/src/serve/worker.rs]
---

The local folder holds the bundles an author built on their own PC, which their core flies in place of the published ones. By default it's `profiles\local\` in the core's data folder, `%APPDATA%\DualInput\profiles\local\`. The development setting `profiles.local` can name another folder, as it does for the bench's cores that fly a profile the bench built. A pilot who never builds a profile has nothing in it.

A bundle is a profile ready to fly, built into one file named by the hash of its bytes ([what a bundle holds](what-does-a-bundle-hold.md)). The core is Dual Input's program on each pilot's PC. It builds no bundle itself ([why doesn't the core build bundles?](../decisions/why-doesnt-the-core-build-bundles.md)), so a tool writes each bundle into the folder and the core reads it from there. The docs show authors how to test with it, in [Testing](https://docs.dualinput.app/profile-authors/testing).

## Who writes there

- **The profile extension's language server**, `dualinput-profile-builder serve`, on each save that builds. Saving a profile writes that profile's bundle. Saving a module rebuilds each profile that imports it, but writes only the bundles already in the folder, so a module's save makes no bundle for a profile nobody is testing. The extension's setting `dualInput.localFolder` names another folder, for a development core.
- **The builder's `build <profile or folder> --out <folder>` and `watch <profile or folder> --out <folder>`**, which the core team points at their local folder. `watch` builds again whenever a profile or module changes, checking every 300ms.

## How a tool writes a bundle

A tool writes each bundle so that a core never reads half of it:

1. It writes only a bundle that built with no error. A failed build writes nothing, so the last good bundle stays in place.
2. It writes the builder's bytes unchanged, so the hash is the one CI would publish from the same files.
3. It names the file for the profile's own file, so `aircraft/bksq-baronpro.yaml` builds to `bksq-baronpro.yaml`, and each build replaces the last.
4. It writes the bytes into a file beside the bundle, `bksq-baronpro.yaml.new.<process ID>`, then renames that over the bundle (`write_whole` in `main.rs`). The core reads only names ending in `.yaml`, so it never sees the file beside it. The process ID means two processes writing one file never rename each other's half-written copy into place.

Nothing else passes between the tool and the core.

## When the core reads it

The loader lists the folder as a job, which gives it each file's name, size, and last-modified time. It lists the folder:

- when the core starts;
- when each session starts, as the starting point a [test session](how-does-a-test-session-reload-the-profile.md)'s changes count from;
- when the setting `profiles.local` changes;
- each second while a session is held or a profile extension is connected.

It reads a file again only when its name is new or its size or time changed. The read is a job too, which reads the file at this core's level of the format and hashes it. A file that doesn't read at this level is skipped and logged, so the core never takes a bundle it can't read. That includes one read half-written, one a newer builder wrote, and anything that isn't a bundle. A file whose bytes hash the same as its last good read is no change. So a program that only touches a file, such as a virus scanner, sends nothing to the crew.

Outside a session, the loader lists the folder each second only while a profile extension is connected, so that home shows an author's save. With none connected it doesn't list it, since the core records every input it takes and a run with no session has a budget of 0.5 MB of recording an hour. A build made with no extension connected shows once one connects, after the next session, or at the core's next start.

The pilot flying's choice of a session's bundle waits for a listing to finish, so a bundle already on disk is never passed over ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)).

## Which bundle wins

- **A local bundle wins over a published one.** If a local bundle covers an aircraft, it's the pilot flying's choice for a session in that aircraft, and the one home shows.
- **Of several local bundles, the newest wins.** If more than one covers an aircraft, the one whose file changed last wins. If two changed at the same time, the first by file name wins, so the choice never depends on the order a listing gives.

There can be several because a renamed profile leaves its old bundle behind: a tool names each bundle for its profile's file and deletes none. We turned down two other fixes on 2026-11-26. One was having the extension delete the old bundle, which would miss a rename made in git or Explorer. The other was refusing to choose between two bundles that are equally new.

A new local bundle for the session's aircraft goes to the whole crew during a session: [how does a test session reload the profile?](how-does-a-test-session-reload-the-profile.md)

## The notes home shows

Before a session, the [EFB app](../../parts/efb-app.md)'s home shows the profile's notes for the aircraft that's loaded. The loader reads them from the bundle a session in that aircraft would pin, a local one first, so an author sees their notes as pilots will. A job reads that bundle and hands up only the entries that have notes. In a session, the notes stay as they were when it started.

## Errors are the builder's

The core builds nothing, so it never reports a profile's errors. The builder does, in the editor ([what fails a profile's load?](what-fails-a-profiles-load.md)). The core's only part is to skip, and log, a file it can't read.

## History

- 2026-11-26: Of the local bundles that covered an aircraft, the first by file name won. So at a session's start, a profile renamed from `asobo_c172sp.yaml` to `asobo_c172sp_g1000.yaml` would pin its old bundle, since `.` sorts before `_`. A save during a session already pinned the right one, since a test session pins the newest bundle that changed. Stage 10b made the newest file win everywhere.
