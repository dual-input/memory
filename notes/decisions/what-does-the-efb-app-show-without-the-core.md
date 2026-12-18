---
title: What does the EFB app show without the core?
about: [efb-app]
date: 2026-11-01
rests_on: []
code: [src/platform/efb-shell/src/lost-service.tsx, src/engines/page-client/src/core-link.ts, src/engines/page-client/src/page-client.ts, src/platform/efb-shell/src/frame.tsx, src/platform/banner/src/note.ts]
---

One of three screens over the whole window: Reconnecting while the link to the core is down for a moment, Not running once no core answers, and Closed after the pilot quits Dual Input. The core is the program pilots know as the Dual Input service. An EFB app from another version than the service's takes the whole window too, with a box that asks to restart the sim.

The EFB app reaches everything through the core: every tab's content, every command, and take control. So without it no part of the app works, and the window says so rather than leaving pages up that look like they work. Pilots meet the service in the docs, at [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc).

## The three screens

| Screen | Comes on | What it shows |
| --- | --- | --- |
| Reconnecting | The link to a core it was connected to closes without the core saying goodbye, or the core goes 8s without a word | The window dims under a pill with a spinner, "Reconnecting to the Dual Input service". The page stays as it was under it, and the dimming catches every press |
| Not running | No core heard yet, or 10s into reconnecting | The header with the mark and the version, no tabs, and a red box: "Dual Input service isn't running", "Open it from the Start menu.", and a spinner with "Waiting for the service to start" |
| Closed | The core said goodbye, as it does when the pilot quits Dual Input from the tray | The same, with no box and no spinner: "Dual Input is closed", "Open it from the Start menu to fly together." |

The page's link (`CoreLink` in `src/engines/page-client/src/core-link.ts`) turns the connection's five states into these: connected, no core heard, silent for 8s with its socket still open, closed without a goodbye, and quit after the core's `bye` (`src/engines/page-client/src/page-client.ts`). Every page and the core each send something at least every 2s, so 8s of silence means the core has hung or stopped.

Each screen comes and goes by itself: when a core starts, it announces itself, the page connects, and the app's pages come back. Each takes the place of first-time setup too, since Dual Input can't work until the service is back, and Reconnecting's dimming covers setup as well, where a Continue would save nothing.

The header shows no phase and no rows of trouble on Not running and Closed. It has no row of its own for the service at all, since these screens cover it.

The banner tells a pilot with the EFB closed: a trouble card, "Reconnecting to the Dual Input service", with "Nothing syncs until it's back.", and then "Dual Input service isn't running", with "Nothing syncs until it's back. Open it from the Start menu.", which waits until the banner's page has reached a core once (`serviceNote` in `src/platform/banner/src/note.ts`). It raises none for Closed, since the pilot quit on purpose. A click on either card opens the EFB app wherever it was, since its screen covers every tab.

## Why the reconnecting screen keeps the page

The tray app starts a crashed core again 2s after it exits, and the new core finds its session file and rejoins its session under the same pilot ID. So most losses end within the 10s that Reconnecting waits, and the pilot sees the page come back as it was, with no jump to another screen and back. While it waits, every command would fail, so the dimming takes every press rather than letting the pilot press things that do nothing. [What comes back after something goes down](../how-it-works/what-comes-back-after-something-goes-down.md) says what the session keeps through it.

With the core killed in the sim, the banner said "Dual Input service isn't running" within 13s, and the EFB app showed its screen. A core started again came back to the session from its session file, and the EFB app, the banner, and the menu script joined it within 133ms of its start (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). We kept the words "isn't running" over "crashed".

## Another version asks to restart the sim

If the core's version differs from the EFB app's, the window shows Not running's layout in place of its pages: the mark, no tabs, and a red box, "Add-on version mismatch", with a line such as "The sim loaded version 1.0.2 of Dual Input's add-on when Dual Input is 1.0.3. Restart the sim to load the right one." Its button, Restart the sim, asks first ([how the app asks](how-does-the-app-confirm-a-dangerous-action.md)), then has the tray app close the sim and start it again. The button shows "Closing the sim" for up to 30s, then offers itself again, so a restart that never happens doesn't leave it stuck. If the tray app isn't running, a toast says to open it from the Start menu.

The app compares the version in the core's own slice with its own (`frame.tsx`). The EFB app is part of our add-on, the package in the Community folder, so if it loaded, the add-on loaded, and it can only be from another version. The sim loads add-ons as it starts and Dual Input updates while the sim is closed, so a restart loads the right one.

This shows in the app, where other pages of ours from another version reach only the core's log, because the EFB app is part of the add-on and nobody can join a flight without seeing it, so it's the one place every pilot with a mismatch will look.

## What it was chosen over

- **A row in the header** for a lost service, as for the PC being offline. Nothing on the pages works without the core, so a row would leave them up and looking usable.
- **A version mismatch only in the log**, as for the banner and the cockpit's pages. Our add-on and the service then disagree with no sign to the pilot.

We settled the three screens on 2026-10-29, and the version mismatch on 2026-11-01.
