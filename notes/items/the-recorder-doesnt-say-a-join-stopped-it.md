---
title: The recorder doesn't say a join stopped it
about: [profile-extension/recorder]
date: 2026-12-23
type: bug
status: new
minor: true
code: [tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/panel/src/recorder.tsx]
---

When another pilot joins the session, a running recording or playback stops, and the panel says "Works only while you're alone in the session". It doesn't say that the join is what stopped it. That line comes only once the author is alone again, when it's old news.

The [recorder](../../parts/profile-extension/recorder.md) was meant to say why it stopped until the author's next press (user, 2026-11-24), as it does after a save. But with a crew, the view the language server sends is always `off`, with `crew` as the reason, and `off` has no place for why it stopped (`recorder` in `sim.rs`, `said` in `recorder.tsx`).

It may be fine as it is: the line does say what's in the way. We found it by reading the code on 2026-12-23.
