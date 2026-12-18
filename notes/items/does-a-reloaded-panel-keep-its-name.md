---
title: Does a reloaded panel keep its name?
about: [sync/state-sync, sim/html-events, architecture/core/clients]
date: 2026-11-21
type: test
status: new
needs: [sim]
code: [src/platform/clients/src/panels.rs]
---

We don't know whether a cockpit panel that reloads in the middle of a flight comes back under the same name. If it doesn't, some button presses could stop reaching the other pilots until the aircraft's profile loads again.

A panel is a web page that draws some of the cockpit's instruments, and the sim gives each one a name, such as `VCockpit66`. Some buttons only show that they were pressed by sending those pages a message, an [`H:` event](../../parts/sim/html-events.md). Dual Input hears these through a small script, `h-events`, which it runs in [one panel only](../decisions/why-does-one-panel-hear-every-h-event.md), so that each press counts once.

When that panel reloads, Dual Input recognizes it by its name and gives it the script again. Under a new name, it would look like a different panel. The old page's connection would still count as having the script, until Dual Input closes it after 8 seconds of silence. By then the new page has been turned away, and nothing offers the script again.

**To check:** in the sim, read `globalPanelData.sName` in a panel through the sim's inspector, reload that panel, and read it again. Comparing two starts of the sim won't answer it: when we looked on 2026-10-22, the numbers in the first start differed from those in the next three, but that says nothing about a single panel reloading.

The only thing we know of that a person can do to reload a panel in flight is in the sim's Developer Mode, which Dual Input doesn't support, so pilots may never meet this. But the sim's own panel page also reloads itself if the sim sends it its instruments a second time, and we don't know when the sim does that.

The rule is in `answer_panel` in `src/platform/clients/src/panels.rs`, and `hello` in `sockets.rs` beside it matches the names. Our tests cover only a simulated panel that keeps its name.
