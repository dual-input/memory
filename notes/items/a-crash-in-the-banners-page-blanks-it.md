---
title: A crash in the banner's page blanks it until the panel opens again
about: [efb-app/banner]
date: 2026-12-18
type: bug
status: new
code: [src/platform/banner, src/platform/efb-shell/src/redraws.tsx]
---

The EFB app [draws a part that crashed again](../how-it-works/what-happens-when-a-part-of-the-efb-app-crashes.md), but the banner's page has no such guard. An error while it draws takes every card away, the service's own cards and the preflight summary among them, until the panel opens anew, as at the next flight's load or when the sim's window changes shape, and nothing of it reaches the core's log. A pilot flying with the EFB closed then sees nothing at all of Dual Input for the rest of that flight.

We left the banner out when the EFB app got its guard on 2026-12-17. The same guard would fit, since the banner draws with React too, but `Redraws` lives in the EFB app's shell, and the banner's code may not import the EFB app's (`pages-apart` in `tools/map-check.ts`), so it would move into one of the packages in `src/packages/` first.
