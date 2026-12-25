---
title: What won't Dual Input do?
about: [product]
date: 2026-10-02
rests_on: []
code: [docs/pilots/index.mdx]
---

Run on MSFS 2020 or on an Xbox, carry voice chat, join another tool's session, put several aircraft in one session, or serve organizations. We ruled these out on 2026-10-02, together with [what Dual Input is for](what-is-dual-input-for.md).

Three of them have a reason we wrote down:

- **Microsoft Flight Simulator 2020.** Dual Input is built on what only MSFS 2024 offers, such as apps on the EFB, the tablet in the cockpit. The docs [tell pilots so](https://docs.dualinput.app/pilots).
- **Xbox.** MSFS 2024 runs there, but we build for Windows PCs only. Much of Dual Input is [Windows programs that run beside the sim](../how-it-works/what-does-dual-input-run-and-when.md).
- **Voice chat.** Discord covers it. What Dual Input does carry is [the sound of one pilot's ATC app](../../parts/atc-audio.md), so the whole crew hears the controller.

For the other three, no reason was written down. Our best guess is that each would serve someone other than the friends in one cockpit we build for:

- **Another shared-cockpit tool's sessions,** such as joining one in YourControls. Everyone in a session runs Dual Input.
- **Several aircraft in one session,** such as a formation flight. A session has one aircraft, and a pilot who loads another one is [out of the flight](../how-it-works/when-is-a-pilot-in-the-flight.md).
- **Features for organizations,** such as rosters, scores for checkrides, and controls for an admin. That doesn't rule out a way for friends to [look back at a flight](../items/play-a-flight-back-as-a-timeline.md).

## Is your idea not here?

These are limits on what Dual Input is. A feature we considered and turned down is an item with the status `dropped`, which says why. See them with `node memory.ts items --status dropped`, or in the list of items on [memory.dualinput.app](https://memory.dualinput.app).
