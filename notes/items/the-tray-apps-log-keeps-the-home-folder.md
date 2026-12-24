---
title: The tray app's log keeps the home folder's path
about: [tray-app]
date: 2026-12-24
type: bug
status: new
code: [src/apps/desktop/src/log.rs, src/apps/core/src/log.rs]
---

The tray app writes a log of its own, `%APPDATA%\DualInput\app\desktop.log`, for a pilot to send us when an install or an update goes wrong. It holds the full path of the pilot's home folder, which names their Windows account. [The core's log hides that path](../how-it-works/what-stays-out-of-a-log-and-a-recording.md), and the tray app's should too.

Most of the paths come from Velopack, our installer, whose lines go in as they are. `line` in `src/apps/desktop/src/log.rs` writes each one, so that's the place to replace the path with `%USERPROFILE%`, as `src/apps/core/src/log.rs` does.

The docs ask pilots only for the core's log, so few will have sent this one.
