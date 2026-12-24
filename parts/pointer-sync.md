---
name: Pointer sync
also: [displays, synced display, gesture, press, tap, click, drag, hold, long press, display lock, locked display, unseen lock, visible lock, flash]
date: 2026-12-24
code: [src/features/pointer-sync]
replaces: [record/areas/pointer-sync/01-pointer-sync.md, record/areas/pointer-sync/log.md, record/decisions/062-gestures-go-as-they-happen.md]
---

Pointer sync is the part of Dual Input that repeats what a pilot does on a cockpit display, such as a GPS or a tablet, on the same display in every other pilot's cockpit. A press, a drag, or a hold plays there at the same spot, as it's made.

It repeats the press because Dual Input can't read what most displays show, such as the page they're on. So a press does the same thing in two cockpits only while both displays are on the same page, and pointer sync locks a display at the times when a press on it would pull them apart.

It covers only the displays listed in the aircraft's profile, the file that tells Dual Input what to sync in that aircraft. Switches, knobs, and levers are [Sync](sync.md)'s job. Presses travel with them on [the cockpit stream](sync/cockpit-stream.md), which keeps everything the pilots do in the cockpit in order.

The docs have a page for pilots, [What syncs](https://docs.dualinput.app/pilots/what-syncs), and one for profile authors, [Displays](https://docs.dualinput.app/profile-authors/displays).

## Which displays

- [Which displays does a profile sync?](../notes/how-it-works/which-displays-does-a-profile-sync.md)
- [What can't a profile sync?](../notes/how-it-works/what-cant-a-profile-sync.md)

## From one cockpit to the others

- [How does a press on a display reach the other pilots?](../notes/how-it-works/how-does-a-press-on-a-display-reach-the-other-pilots.md)
- [How does a display play another pilot's press?](../notes/how-it-works/how-does-a-display-play-another-pilots-press.md) With what happens when part of a press is late or never comes, and the known limits.
- [Why does a press on a display cross as it happens?](../notes/decisions/why-does-a-press-cross-as-it-happens.md)
- [Does a played press work like a pilot's own?](../notes/findings/does-a-played-press-work-like-a-pilots-own.md) What we've tried in the sim and between two PCs, and what's still unverified.

## Locks

- [When does a display lock?](../notes/how-it-works/when-does-a-display-lock.md)
- [What happens while the link to the pilot flying is lost?](../notes/how-it-works/what-happens-while-the-link-to-the-pilot-flying-is-lost.md)

## Where it runs

Pointer sync has code in two places:

- **In the cockpit's displays**, `panel/` notices the pilot's presses and plays the other pilots'. Each display is on a web page the sim draws, and [how a cockpit panel gets its panel modules](../notes/how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md) says how the code gets there.
- **In the core**, the Dual Input program on each PC, `core/` sends the presses to the other pilots' PCs and hands on the ones that arrive.

The locks belong to the panel bridge, the code of ours that every cockpit panel loads ([how it's loaded](../notes/how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md)).
