---
title: An entry the pilot flying owns can drift unnoticed
about: [sync/engine/readings]
date: 2026-10-13
type: bug
status: later
minor: true
---

Some controls, such as the engine levers and the trim, belong to the pilot flying: only their PC sends changes to them. If the aircraft keeps changing one of these by itself, Dual Input never notices during a flight. It takes each change for the pilot's and sends it to the crew, up to 20 times a second. If the aircraft also does this on the other PCs, each of them keeps [putting the control back](../decisions/why-is-a-following-pilots-change-put-back.md).

Some of these changes are meant to be sent, such as the pilot flying's autopilot moving the trim. The rest come from a mistake in the aircraft's profile, the file that lists each control to sync as an entry. For entries anyone may change, and for events, Dual Input has [a test that stops an entry the aircraft drives](../how-it-works/when-does-an-entry-stop-syncing.md). It looks for a control that keeps changing on this PC while changes to it also arrive from another.

The test leaves out the pilot flying's entries because it would give false alarms there. If another pilot rests a hand on their throttle, their PC sees it keep changing while the pilot flying's own changes arrive, which looks the same as an aircraft driving it.

So only the profile's author can catch it, by seeing the value change on its own in the [profile extension](../../parts/profile-extension.md). If the value only drifts slowly, the author can give the entry a [tolerance](../how-it-works/how-does-a-tolerance-work.md), so that it's sent far less often.

This has been a known limit since the design. The test is `Driven` in `src/engines/sync-engine/src/events.rs`, and `local_change` in `state.rs` beside it applies it to shared entries only.
