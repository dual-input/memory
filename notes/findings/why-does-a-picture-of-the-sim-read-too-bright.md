---
title: Why does a picture of the sim read too bright?
about: [sim]
date: 2026-11-01
evidence: measured
seen_on: [MSFS 2024 1.9.21 on 2026-11-01, MSFS 2024 SunRise 12.2.282174.999 on 2026-10-04]
code: [experiments/tools/shot.mjs]
---

Because the sim's HDR is on. With HDR on, a picture taken of the sim's window reads the whole window about twice too bright, clipped to white in the light parts, while the page itself draws the colors its CSS says. With HDR off, the same picture matches the CSS. So a probe that reads color from a picture needs the sim's HDR off first.

Our probes take pictures of the sim so a run can be checked afterward without asking the pilot what they saw. `experiments/tools/shot.mjs` takes them: with the sim's window in front, it copies the window's pixels from the screen, and with the sim behind another window, it asks the window to draw itself with Windows' `PrintWindow`. HDR is the sim's high dynamic range display setting, on in the sim on our development PC.

## What HDR did to a picture

On 2026-11-01, with p24's test app, the kit's page as an EFB app, open in the sim's [EFB](../../parts/sim/efb.md) at Free flight's world map, a picture with HDR on read every color brighter, and the world map's own buttons too, not only our page. The page's computed colors, read from the page, were right. Turned off, the picture matched our CSS within JPEG's noise:

| Color | Our CSS | HDR on | HDR off |
| --- | --- | --- | --- |
| `secondary` | 38, 38, 38 | 76, 76, 76 | 38, 38, 38 |
| `muted-foreground` | 161, 161, 161 | 255, 255, 255 | 160, 160, 158 |
| `primary` | 116, 212, 255 | 213, 254, 255 | 121, 209, 255 |
| `warning` | 241, 190, 77 | 255, 254, 148 | 244, 186, 86 |

A dark gray came out doubled, and a light one went to pure white, so nothing near the top survives. Earlier pictures had read too bright the same way: inside an EFB app on 2026-10-25, colors read brighter in the pictures than their hex, which the user put down to HDR then too ([what an EFB app gets from the mouse and keyboard](what-does-an-efb-app-get-from-the-mouse-and-keyboard.md)).

What a pilot's own screen shows with HDR on we haven't looked into, since only the picture was measured.

## What we first blamed

The way the picture was taken, and then the EFB's own brightness setting. The brightness wasn't it: sending the EFB's `SET_MANUAL_BRIGHTNESS` from 0.1 to 1 changed no pixel of a picture. Then the user found it was HDR (2026-11-01), and with HDR off, the same way of taking the picture gave the right colors. `shot.mjs` now says that either of its ways reads too bright with HDR on, and that a picture says nothing of color until HDR is off.

## What else makes a picture wrong

- **A covered sim, copied from the screen, is whatever covers it.** On 2026-10-04, with the sim not in front, a copy of the screen caught the desktop and another app's window instead of the sim ([does the sim read a texture file again after it changes?](does-the-sim-read-a-texture-file-again-after-it-changes.md)). So `shot.mjs` copies the screen only when the sim's window is in front, and otherwise has the window draw itself, and saves nothing for a minimized sim.
- **The window drawing itself works with the sim covered.** `PrintWindow` with `PW_RENDERFULLCONTENT` drew the world map and the EFB with the sim behind other windows, after Windows refused to bring it forward for the probe (2026-10-30, [what size an EFB app's page is](what-size-is-an-efb-apps-page.md)). Windows lets a program bring another window forward only just after input, so a probe can't count on putting the sim in front.
- **In the SDK's CoherentGT Debugger, a picture can come back all white.** `PrintWindow` gave a white picture about half the time just after input was posted to the debugger's window, 7 of 10 under `zoom` and 7 of 12 under `calc()`, so a white picture says nothing about the page. One taken a moment later shows it ([what zoom does to a page in Coherent GT](what-does-zoom-do-to-a-page-in-coherent-gt.md)). The debugger is the SDK's copy of the sim's browser engine, which runs our pages with no sim ([how closely it matches the sim](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)).
- **A picture is too small for fine detail.** `shot.mjs` saves each picture 1,200 pixels wide, which is too far scaled down to show a glitch at the edge of faded text, so that one is still unmeasured in the sim.
- **Its top 100 pixels are cut off,** since Developer Mode's Project Editor shows the PC's home folder in its title bar there, and the pictures go into the repository. Something drawn at the very top of the sim's window isn't in them.

## Where to check

`experiments/areas/interface/results/p24-efb-scale-efb-2026-11-01-16-27-54.txt`, and the pictures of the EFB at Small and Large with HDR on and at Small with it off, in `p24-efb-scale-efb-pictures/` beside it.
