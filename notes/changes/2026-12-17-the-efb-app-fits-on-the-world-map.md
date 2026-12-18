---
title: The EFB app fits the tablet on the world map
about: [efb-app]
for: [pilots]
date: 2026-12-17
commits: [5b46a931]
code: [src/platform/efb-shell/src/view.ts]
---

Dual Input's app no longer shows 15% too big, cut off at the right and bottom, when you open the EFB, the sim's tablet, on the world map. It happened after quitting a flight with Dual Input as the last app open on the tablet.

On the world map, the tablet's page is wider while it's closed, and the app had taken its size from that. Opening the tablet fires neither of the two events the app listened for. Only `PanelSize`, the sim's own value for the tablet's size, changes.

The app now follows `PanelSize` too, and measures again 150ms after the last change, since the tablet takes up to 80ms to lay itself out. In the sim, it had the right size within 82ms, both in a flight and on the world map.

**Watch for:** an app that's the wrong size until the tablet is resized or another app is opened. That means the sim changed the size in a way `useViewSize` doesn't hear.
