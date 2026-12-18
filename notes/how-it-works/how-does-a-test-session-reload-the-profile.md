---
title: How does a test session reload the profile?
about: [profiles/loader]
date: 2026-11-21
code: [src/platform/profile-loader/src/test_sessions.rs, src/platform/profile-loader/src/local.rs, src/engines/messages/src/profiles.rs]
---

When a profile's author saves an edit during a session, every PC in the flight loads the new version within about 3 seconds, with no new session. Such a session is a test session. No setting turns one on: a session becomes one when a member's core finds a new bundle in its [local folder](what-is-the-local-folder.md), the folder where an author's own builds go, that covers the session's aircraft. Any member can be the author, and the newest save wins.

The docs show authors what this looks like, in [Testing](https://docs.dualinput.app/profile-authors/testing#testing-with-someone-else). This note is what happens underneath.

## From a save to every cockpit

1. **The author's core finds the file within about a second.** While a session is held, the loader lists the local folder each second, and reads a file again only when its size or time changed. A file whose bytes hash as before is no change, so a program that only touches it, such as a virus scanner, sends nothing. The bundles already in the folder when the session starts aren't new either: the pilot flying's PC chooses among them as it chooses any pin ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)).
2. **It keeps the bundle in its cache,** under its hash, as published bundles are kept.
3. **It offers the bundle to the pilot flying,** the member whose PC flies the aircraft and decides for the session, on the loader's channel `BUNDLES`. An author who is the pilot flying pins it at once instead. A bundle that doesn't cover the session's aircraft, or is already pinned, goes nowhere.
4. **The pilot flying pins the newest offer** as it comes, after preflight too, when the session's pin otherwise stays put. The pin is the session key `PIN`, which names the bundle by its hash, and for a local bundle it also names the member whose folder it came from. Two authors who save in turn each replace the other's bundle, and nothing merges.
5. **Once the pin lands, the pilot flying's core sends the bundle** to every other member but its author, who has it already. It sends it again to each member at that member's `LinkUp`, the moment their link comes up as they join or come back, so a pilot who joins, rejoins, or restarts their core gets a bundle no site holds.
6. **Every PC in the flight reloads:** it unloads the old profile and loads the new one, as [how does a core load the session's profile?](how-does-a-core-load-the-sessions-profile.md) has it. Each following PC, any PC but the pilot flying's, then asks for a [catch-up](how-does-a-catch-up-run.md), as it does after any load once preflight has ended, so its cockpit comes to the pilot flying's.

Once every PC in the flight has loaded the new save, the banner says so once, naming who saved it, as "Your profile edit is loaded on both PCs". While the pin is a local bundle, the [EFB app](../../parts/efb-app.md) also shows each PC's short hash, the bundle's first 7 hex digits, so two testers can see that both run the same save. A PC that can't get the bundle shows in the match check as lacking an unpublished profile ([what does the match check say about the profile?](what-does-the-match-check-say-about-the-profile.md)).

## What keeps it safe

- **An offer that reaches a PC after control passed from it goes on** to the new pilot flying, rather than being lost.
- **The pilot flying pins only an offer,** never a copy of an earlier pin still on its way. A bundle the pilot flying sends carries no author's offer, so if control passes while that copy travels, the new pilot flying can't take the session back to the earlier save.
- **Every PC keeps each local bundle it offers, sends, or gets in its cache,** until its next start with no session, which deletes every bundle no level takes. So a core that restarts during the session still holds it, and so does a pilot flying whose author deleted their file.
- **A received bundle is checked against its hash as it loads,** as every bundle is, and one whose bytes don't match fails its load.
- **`BUNDLES` waits behind the live channels.** It's a stream at the lowest priority, so through a relay a bundle of a few hundred KB doesn't hold up the cockpits' changes.

## What a reload is

A reload is a load like any other, which gives it three things a test needs:

- **An entry that had stopped syncing syncs again.** An entry whose write function hit the sandbox's limits, or that the aircraft drives itself, stops for the rest of a load ([when does an entry stop syncing?](when-does-an-entry-stop-syncing.md)), and the new load starts it afresh. So an author can fix a runaway script and try it again in the same flight.
- **The reload's catch-up doesn't wait for settling.** An aircraft [counts as settled](when-does-an-aircraft-count-as-settled.md) 30 seconds after Ready to fly, not after a load, and state sync keeps that moment across loads, so a reload in flight ends its catch-up at its last write.
- **Flight-model sync and traffic carry on.** A profile's unload ends only the work of the features that load a profile, so [flight-model sync](../../parts/flight-model.md) goes on following the pilot flying, and traffic keeps its copies.

## How long it takes

About 3 seconds from the bundle's write to a synced cockpit: up to 1 second for the author's core to find the file; the bundle's trip to the pilot flying and, when the author isn't the pilot flying, on to the crew; 1.5 seconds while the new [sync engine](../../parts/sync/engine.md) takes its first readings (`CHECK` in `src/engines/sync-engine/src/lib.rs`); a round trip for the catch-up; and its writes. The build before the write takes up to 2 seconds more, the builder's budget. That's arithmetic, not a measurement of the whole path.

Stage 22b's bench measured the part after the load on 2026-11-21: the following core's catch-up ended 1,494ms after it loaded the new bundle, with settling shortened to 4 seconds, so the catch-up waited for no settling. The same run passed every test-session case: a pin moved by the pilot flying's save and by the following pilot's, a stopped entry syncing again, a joiner getting the bundle, `Follow` running through the reload, and a file written again with the same bytes moving no pin (`experiments/areas/profiles/results/2026-11-21-stage-22b-bench.txt`).

## Known limits

- **Counted entries start again at their `default`.** A [shadow value](how-does-a-shadow-value-work.md), Dual Input's own count of a control that can't be read, goes back to its `default` on every PC at each load. After a reload, a control the pilot flying had moved counts from the wrong start.
- **The figures go and come back** at each reload, since the [figures](../../parts/figures.md)' work in the sim ends with the old profile.
- **A change made while a PC reloads is lost.** A crewmate's change that reaches the pilot flying between its unload and its load is skipped, and a following pilot's own change between their core's unload and its load, which waits for the bundle to arrive, is never sent. Either way, the following PC's catch-up then moves that control to the pilot flying's value.
- **A button held down at the reload stays down** ([reloading a profile mid-press leaves the button down](../items/a-reload-during-a-held-press-leaves-it-held.md)).

## History

- 2026-11-21: Stage 22b's code review found five faults, fixed before the stage landed. The fifth was comments in traffic and the sim seam that still said a profile's unload closes every feature's connection. The four in test sessions:
  - From the second local pin on, the pilot flying's core sent the previous bundle to the crew again, and a member that took control while that copy was on its way would pin it, taking the session back to the earlier save. That's why the pilot flying sends once the pin lands, and pins only an offer.
  - An offer that reached a core after control passed from it was dropped.
  - The pilot flying's pinned local bundle lived only in its local folder, so an author who deleted the file left a joiner loading for good. That's why every core keeps each local bundle it sends or gets in its cache.
  - A failed read of a local file, as of one read half-written, made its next good read count as a new save though its bytes hadn't changed. The folder's listing now keeps each file's last good hash.
- 2026-11-21: The known limit on a change lost during a reload named only a crewmate's change reaching the pilot flying, not a following pilot's own change while their core waits for the bundle.
