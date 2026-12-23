---
title: Why do all cockpit panels stay connected while authoring?
about: [profile-extension, architecture/core/clients]
date: 2026-11-22
rests_on: []
code: [src/features/authoring/core/src/lib.rs, src/platform/clients/src/panels.rs, src/engines/page-client/src/page-client.ts, src/platform/sim-service/src/announce.rs]
---

Because the panels Dual Input would otherwise let go are the ones an author is looking for. Authoring is writing a profile, the file that says what to sync in an aircraft. An author picks the profile's displays from [a list of the cockpit's panels](../how-it-works/how-does-the-display-picker-work.md), and a panel that has disconnected can't be listed or outlined in the sim.

A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in. In a session, each one connects to the core, Dual Input's program on the PC, and says which instruments it holds. The core answers with the scripts it should run, and [a panel that gets none disconnects](../how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md). So in a normal session, only the panels Dual Input uses stay connected.

We kept that rule and gave every panel something to run. While the [profile extension](../../parts/profile-extension.md), the VS Code extension profiles are written in, is connected to the core, every panel gets `outline`, the small script that draws the picker's box. A panel with a script stays.

## What it was chosen over

**Keeping every panel connected in every session.** That needed less code, since no panel would ever have to be called back. But it would have changed every pilot's session for a tool only authors use, and undone the rule that only panels in use stay.

## How it plays out

- **The extension connects after the session started.** The unused panels have already gone, so the core asks for them back. It raises a count in [the announcement every panel hears](../how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md), and a panel that was told it isn't needed connects again when the count changes.
- **The extension leaves.** The core answers each panel again. One left with no script disconnects, and one the session uses stays. With several VS Code windows or AI tools connected, this happens when the last one goes.
- **The profile reloads after a save.** The panels stay, since `outline` doesn't depend on what the profile says.

Only an extension of the core's own release counts, since the core serves no other.

## What else it gives us

- **[Live values](../how-it-works/how-does-the-extension-show-live-values.md) can say that no panel holds an instrument** a profile names, since every panel is there to ask. After calling the panels back, the core waits 2s, the time between two announcements, before it says so.
- **The [instrument inspector](../how-it-works/how-does-the-instrument-inspector-work.md) can open any instrument** in the cockpit. Its script goes to every panel by the same rule.

## What it costs

Every panel holds a connection in a session while the extension (or an AI tool) is connected: 20 in the Black Square Baron 58P, where the picker listed all 20 on 2026-11-23. An airliner with many more would hold all of them, which we haven't measured.

A pilot who never writes a profile pays nothing. The feature is in every copy of Dual Input and does nothing until the extension connects.

## In the code

- `outline_rule` in `src/features/authoring/core/src/lib.rs` is the rule. `refresh` beside it follows the extension as it comes and goes, and calls the panels back.
- `recall_panels` in `src/platform/sim-service/src/announce.rs` raises the count, `panels`.
- `hear` in `src/engines/page-client/src/page-client.ts` is the panel's side.
- `answer_again` in `src/platform/clients/src/panels.rs` answers the panels again.
- The bench's `authoring` scenario has an extension that connects before the session, one that connects during it, a profile's reload, and the extension leaving.
