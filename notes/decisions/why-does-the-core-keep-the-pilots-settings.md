---
title: Why does the core keep the pilot's settings?
about: [architecture/core/clients]
date: 2026-10-17
rests_on: []
code: [src/platform/clients/src/settings.rs]
---

Because the core acts on them while no app is open, as for a pilot flying in VR with every window closed. The core is the Dual Input program that runs out of sight on each pilot's PC, and the apps are its clients. In flight, the core catches the take-control key or button the pilot bound, through the core helper, the program it starts for keys, buttons, and sound, and it plays the crew's ATC and Dual Input's sounds on the output device the pilot picked. The apps show Dual Input's state, send it commands, and decide nothing, so the values the core acts on live with the core, in `settings.json` in its data folder ([how they're kept](../how-it-works/how-are-the-pilots-settings-kept.md)).

We decided this on 2026-10-09 (decision 016), after a walk through a session found that the core needed the pilot's settings while the desktop app, which was then where a pilot edited them, was closed.

## What it was chosen over

**A file of the desktop app's.** The desktop app is the tray program that runs from the pilot's login. A file of its own would hold the values the core acts on in a program that may be closed, and the core would have to reach a program that decides nothing for the values it decides with. With the core keeping them, every app is a client that edits them by command.

## History

- 2026-10-17: A pilot edited the settings in the desktop app, and the EFB app, our app on the EFB tablet in the sim, offered none. Decision 052 made the EFB app Dual Input's one full window, where a pilot binds a key, picks a device, and changes a setting, and any client may change any setting through one command.
- 2026-10-16: The settings held a recording mode, full or minimal, which the core recorded in. Decision 068 took it out, since a recording now keeps every input, with no setting that records less.
