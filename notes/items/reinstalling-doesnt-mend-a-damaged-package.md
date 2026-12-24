---
title: Reinstalling doesn't mend a damaged package
about: [tray-app, sim/packages]
date: 2026-12-24
type: bug
status: new
code: [src/apps/desktop/src/jobs/package.rs, src/apps/desktop/src/jobs.rs, src/platform/sim-service/src/announce.rs]
---

When Dual Input's module doesn't load in the sim, the pilot reads "Dual Input's WASM module is missing" and "Reinstall Dual Input with the sim closed to fly together again." If a file of our add-on is missing or damaged, doing just that changes nothing.

The tray app, which copies our add-on into the sim's Community folder, compares only the version in its `manifest.json`. Setup.exe puts the same version in place again, so the versions match, and the damaged copy stays. Uninstalling first does mend it, since that deletes the add-on.

Nobody has reported this. It follows from `write` in `src/apps/desktop/src/jobs/package.rs`. [How our package gets into the Community folder](../how-it-works/how-does-our-package-get-into-community.md) has the rest.

One way out is for the tray app to copy the add-on in, whatever its version, on the first run after Setup.exe, which it's already told about. The sim has to be closed for that, as for any copy, so the next close would do it otherwise. Another is to change the message to say uninstall, then install.
