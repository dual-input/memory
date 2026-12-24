---
title: Try the rest of pointer sync in the sim
about: [pointer-sync]
date: 2026-12-24
type: test
status: new
needs: [sim]
code: [tools/sim/state-sync.ts, src/platform/panel-bridge/src/locks.ts, src/features/pointer-sync/panel/src/module.ts]
---

Presses, holds, and drags on a cockpit display have played on another pilot's in every test so far. [Does a played press work like a pilot's own?](../findings/does-a-played-press-work-like-a-pilots-own.md) lists what those tests couldn't show. One session settles most of it, on the Baron 58P's tablet and the Synaptic A220's navigation display, with `node tools/sim/state-sync.ts` standing in for the second pilot:

1. **Does a played event get past the lock?** Have the script note which element each event of a hold and a drag lands on. An event on the lock itself means the display never got it.
2. **Does a press that breaks off end without pressing anything?** Stop the second pilot's core halfway through a hold, and again through a drag, and watch the display.
3. **Does a hold act as a long press?** Hold a control that does something else when it's held.
4. **What does a press that starts beside the display do?** Press beside it, drag onto a button, and let go.

Whether two PCs give a display the same size needs a second PC, so read its rectangle on both in a flight with someone else.
