---
title: A crash in the EFB app stays in its tab
about: [efb-app]
for: [pilots]
date: 2026-12-17
commits: [4fcedb99]
code: [src/platform/efb-shell/src/redraws.tsx, src/platform/efb-shell/src/frame.tsx, src/platform/clients/src/apps.rs]
---

If something breaks in one tab of Dual Input's app in the sim, the other tabs and the button to take control now keep working, and the broken tab reloads by itself. Before, any error took the whole app off the screen until the sim was restarted.

Usually a pilot sees a blink at most. If the tab breaks again within 10 seconds, it shows "This page crashed" with the error and a Reload button. An error outside the tabs still takes the whole app, which comes back the same way, or shows "The app crashed".

The error also goes into Dual Input's log now, so a bug report includes it. Before, the log had nothing about it.

We made this after [the app went black in preflight](2026-12-17-the-efb-app-went-black-in-preflight.md), which left a pilot with no way to get ready or leave the session.

**Watch for:**

- "a part of a page crashed" in the log. It names the tab, the error, and the components around it.
- The banner, the panel that shows notifications over the cockpit, with the tablet open or not. It has no such protection, so an error there still takes its notifications away until the sim restarts.
- The reload itself, which we've only seen work in a browser, with errors we caused on purpose, and not in the sim.
