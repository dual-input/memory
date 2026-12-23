---
title: Why does the Sync log show the engine's own steps?
about: [profile-extension/sync-log]
date: 2026-11-26
rests_on: []
code: [src/apps/profile-extension/src/words.ts, src/engines/messages/src/sync.rs, src/engines/sync-engine/src/lib.rs]
---

Because a control usually fails to sync over something that happens only in a real flight, and only the code that's really syncing it can say what that was. So the [Sync log](../../parts/profile-extension/sync-log.md), the list people who write aircraft profiles read to see why a control did or didn't follow, is the [sync engine](../../parts/sync/engine.md) itself, reporting each decision as it takes it. The engine is the part of Dual Input that works out what to send to the crew and what to set in the cockpit.

The log also uses the engine's own words, such as `pending` and `landed`, so that a word an author quotes to us can be found in the code.

We decided both on 2026-11-25.

## Why the real engine

**It was chosen over a trace made without the sim.** Such a tool takes a profile and a pretend change, and works out what Dual Input would do. fsc-editor, our earlier editor for FS Copilot's profiles, had one, called Trace. It had two problems:

- **It was a second copy of the rules.** Trace rewrote FS Copilot's C# code in TypeScript, and a copy can be wrong without anyone noticing. Its first version had three bugs, and its own notes say "All three were found by re-reading, not by any check" (fsc-editor, `docs/help/trace-panel.md`).
- **It could say little.** Without the sim, a trace can tell which event a write sends, and not much more.

What goes wrong with an entry, one control in a profile, depends on what the cockpit really reads, and when:

- it reads the wrong variable;
- the aircraft puts the control back after a write;
- a pilot's real change is taken for the result of Dual Input's own write;
- a change loses to another pilot's;
- a write waits for another one;
- a write never takes effect.

The real engine already decides every one of these. The log only has to write the decision down, and [doing that changes nothing it decides](../how-it-works/how-does-a-sync-decision-reach-the-sync-log.md#the-engine-notes-it).

## Why the engine's words

The log, the docs, and the code have one word for each thing. An author and a developer then think of sync in the same way, and nobody has to keep a list of which word means which.

- **When a word reads badly, we rename it everywhere, the engine included.** The log never translates. The day after the log was built, we went through every word as an author would see it and renamed five. One was `unchecked`, for a write the engine does check but doesn't warn about. The word named something that didn't happen, so it became `warning skipped`.
- **When a word is right but unfamiliar, it gets a definition.** `token` kept its name, for example. Hovering any of the engine's words in the log shows what it means, in at most 34 words that assume no knowledge of the engine.
- **A row's result is its latest step's word.** The log makes up no verdict of its own.

fsc-editor's Trace had come to the same rule. Plainer labels were built for it and turned down.

[The Sync log shows each decision](../changes/2026-11-26-the-engine-logs-its-decisions.md) lists the words the code changed first, and [what a row shows](../how-it-works/what-does-a-row-in-the-sync-log-show.md) has the five that came after, in its History.

## Why the results are only in the log

We first also put each entry's latest step at the end of its line in the profile, as `landed 84ms`. After using it, we took it out on 2026-11-26. It repeated the log on every line, beside the live value an author reads that line for, and someone who wants to know how a write went opens the log anyway.

## What it costs

- **It needs a flight.** Nothing shows until the sim is running with a session. A mistake that needs no sim to find is [the checker's to find](../how-it-works/what-fails-a-profiles-load.md).
- **Alone, an author sees only their own changes,** and has to [record and play them back](why-does-a-playback-arrive-as-another-pilots-changes.md) to see how a crew member's change would go.
- **It shows one PC.** What another pilot's PC did is in that PC's log.
- **Each decision needs its step.** One added to the engine without a step leaves a gap in the log, so the engine's tests check each case's steps in order.
- **A renamed word changes in several places:** the engine, the message that carries the steps, the extension's language server and its list of words, and whatever docs and notes use it.
