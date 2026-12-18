---
title: The EFB app no longer goes black in preflight
about: [efb-app]
for: [pilots]
date: 2026-12-17
commits: [1ac45faa]
code: [src/platform/efb-shell/src/session/fold-room.ts, src/platform/efb-shell/src/session/use-card-fold.ts, src/platform/efb-shell/src/session/session-tab.tsx]
---

Dual Input's app on the EFB, the tablet in the cockpit, could turn black during preflight and stay black until the sim was restarted, while the rest of the tablet kept working. That's fixed.

It depended on the size of the tablet and the length of the preflight checklist. It could happen on Medium and Large tablets and sizes between, but not on Small ones. The fault had been there since 0.3.0, and more crews could meet it since every pilot got the checklist.

## What went wrong

The app leaves some room under the checklist, so the session card above it can fold away as the pilot scrolls. It worked out that room from the height of the page, which included the room itself. The sim rounds heights on a zoomed page, so at some lengths the answer went back and forth between two sizes a pixel apart. React, the library the app is built with, gives up after 50 redraws in a row and takes the whole app off the screen.

The room now grows at once, but shrinks only when it's off by more than a pixel. We tried it in the flight where the app had gone black, with the checklist shortened by every length from 1 to 440 pixels, and it stayed up.

## Also fixed

- The card's turn from Host to the session could go black in a similar way, for a pilot whose sim starts in a session with Reduce motion on.
- On Small and Medium tablets, a short checklist left the card a pixel short of folded.

**Watch for:** any size in the app that's set from a measurement it changes itself. On a zoomed page, a height can read back up to 2 pixels off. If one still goes wrong, [the crash now stays in its tab](2026-12-17-a-crash-in-the-efb-app-stays-in-its-tab.md), and the log has React's error 185.
