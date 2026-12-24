---
title: Try the rest of installing and updating
about: [tray-app]
date: 2026-12-24
type: test
status: new
code: [src/apps/desktop/src/jobs.rs, src/apps/desktop/src/jobs/updates.rs, tools/sim/friends.ts]
---

Installing, updating, and uninstalling have each worked on real PCs. These cases have only been read in the code. The first three need two pilots, and a session with a release to update to:

1. **An update that a session holds.** A host who's behind, alone in their session, closes the sim. The tray app's window should say the session holds the update, and it should install once they leave ([how an update arrives](../how-it-works/how-does-an-update-arrive.md#what-holds-it-back)).
2. **Setup.exe run over an install, in a session.** The core stops, the tray app starts another, and the pilot should come back to the session ([running it again](../how-it-works/how-does-dual-input-install.md#running-setupexe-again)).
3. **An uninstall in a session.** The others should see a lost link ([in a flight](../how-it-works/what-does-uninstalling-take-away.md)).
4. **No firewall rule on another PC.** Windows never asked about the firewall in the one session where a PC had no rule. Another PC would tell whether that one was the exception ([the rule](../how-it-works/how-does-dual-input-get-its-firewall-rule.md)).
5. **A delta between two releases on GitHub.** The tray app's log on any PC that has updated shows whether it took one.
6. **Windows 10 without WebView2,** which Setup.exe should offer to install.
7. **The Microsoft Store edition of the sim:** where its files are, and whether the tray app can close it and start it again.
8. **A sim that has never run.** Install Dual Input first, then the sim, and see whether our add-on is in place after the sim's first run.

If one of these becomes an automatic test, run it only on GitHub's PCs. Setup.exe, an update, and an uninstall all work on the one folder a developer's own Dual Input is in.
