---
title: When does the C172's autopilot report a held press?
about: [aircraft/c172, sync/engine/events]
date: 2026-12-02
type: test
status: new
minor: true
needs: [sim]
---

We don't know whether the autopilot reports a long press while the button is still held, or only when it's let go. This is about the BARO button on the KAP 140, the autopilot in the [Cessna 172](../../parts/aircraft/c172.md)s with round gauges. Holding it fires the event `H:KAP140_Long_Push_BARO`.

When one pilot holds the button, Dual Input repeats the press in the other cockpit as a push, a wait of 1.6 seconds, and a release. That cockpit's autopilot then fires the same event, which mustn't be sent back as a new press. So Dual Input leaves [a token](../how-it-works/how-does-an-event-entry-sync.md#the-token), which that report uses up instead of being sent.

The token lasts until 1 second after the release, so it works either way, and pilots see no difference. The answer would tell us whether it has to last past the release. If the report always comes while the button is held, it doesn't, at least for this autopilot.

To check, hold BARO and see whether the event fires before you let go. Then do the same with the press Dual Input writes: `as140_baro_mode_long` in `tools/test-profiles/modules/asobo_autopilot_as140.yaml`. Its 1.6 seconds also still has to be tried in the sim.
