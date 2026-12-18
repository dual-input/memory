---
title: Which font files do the sim's pages load?
about: [sim/coherent-gt]
date: 2026-11-01
evidence: measured
seen_on: [MSFS 2024 on 2026-10-25, MSFS 2024 1.9.21]
code: [tools/lib/css.ts, tools/lib/pages.ts, tools/lib/dev-pages.ts, src/packages/ui/src/kit.css, src/packages/ui/fonts, src/platform/efb-shell/fonts, src/packages/signature/fonts]
---

TTF files, and not WOFF2. Inside an app in the sim's [EFB](../../parts/sim/efb.md), Geist Regular drew from its TTF file wherever the file came from: from our package's own folder in the sim, from a server on 127.0.0.1, and written into the stylesheet as a `data:` URL. Its WOFF2 file, the format the web usually ships, drew from none of them. So every font Dual Input puts in the sim ships as TTF.

[Coherent GT](../../parts/sim/coherent-gt.md) is the browser engine the sim draws its pages with. The EFB itself loads its Roboto fonts from TTF files too ([what the EFB's stylesheet offers an app](what-does-the-efbs-stylesheet-offer-an-app.md)).

## How we know

p19 measured it on 2026-10-25, at the world map, in a test app of ours, `Dual Input P19`, that joined the EFB. Each font was declared with `@font-face` under a name of its own, and a line of text was set in it with `monospace` as the fallback. A font drew if its line came out a different width from the same line in `monospace`: Geist's line was 423 units wide where it drew, and 411, the fallback's width, where it didn't.

| Where the file came from | TTF | WOFF2 |
| --- | --- | --- |
| Our package, a `coui://` path under the app's folder | drew | didn't |
| A server on 127.0.0.1, in a frame inside the app, or inside the panel from outside in the first run | drew, in all three runs | didn't |
| A `data:` URL, in a panel put into the EFB's page from outside | drew | didn't |

In one run the app linked no stylesheet, so the faces from our package, which were declared in it, didn't draw either. That says nothing about the format: the EFB loads no app's CSS for it, so each app links its own ([how an app joins the sim's EFB](how-does-an-app-join-the-sims-efb.md)). The runs are in `experiments/areas/interface/results/`: `p19-efb-input-2026-10-25-11-59-33.txt` for the panel from outside, `-12-22-00.txt` for the app without its stylesheet, and `-12-28-43.txt` for the app with it. The probe is `experiments/areas/interface/p19-efb-input/`, and it took both files from the `geist` package on npm.

On 2026-11-01 the kit's own face, `DualInput Geist`, loaded the same way from our package in the EFB's page on MSFS 2024 1.9.21, by the same kind of test: a line 230 units wide, against 210 in `serif` (`experiments/areas/interface/results/p24-efb-scale-efb-2026-11-01-16-27-54.txt`, `geistWidth`).

## What we didn't test

- **Other formats**, such as OTF and the first WOFF. We didn't need them once TTF drew.
- **Other pages.** Every font run was in the EFB's page. The [banner](../../parts/efb-app/banner.md), an [in-game panel](../../parts/sim/in-game-panels.md), loads the kit's TTF faces the same way, from beside its stylesheet, but no probe measured a font there.

## How Dual Input ships its fonts

- **Every face is a TTF with our name on it.** The kit's stylesheet, `src/packages/ui/src/kit.css`, declares `DualInput Geist` at 400, 500, and 600, `DualInput Geist Mono` at 400 and 500, and `DualInput B612 Mono`, Airbus's cockpit typeface, for the checklist's rows, each as `url("fonts/….ttf") format("truetype")`. Every page in the EFB shares one list of font names, so a plain `Geist` could clash with another app's. The files are in `src/packages/ui/fonts/`, with their licenses.
- **Fonts only one page draws stay out of the others.** The EFB app also carries the handwriting of the profile authors' notes, Kalam, 890 KB, from `src/platform/efb-shell/fonts/`, and the eight handwritings pilots sign in, 580 KB, from `src/packages/signature/fonts/`, which came unchanged from Google Fonts. Each of those folders has a `faces.css` that declares its faces.
- **The build puts the files beside the stylesheet.** `buildCss` in `tools/lib/css.ts` puts a page's own `faces.css` ahead of the kit's stylesheet, and `fontFiles` lists every file in the kit's font folder and the page's own, licenses included. `tools/lib/pages.ts` copies them into a `fonts/` folder beside each stylesheet: `html_ui/efb_ui/efb_apps/DualInput/fonts/` for the EFB app, with all three folders, and `html_ui/InGamePanels/DualInput/fonts/` for the banner, with the kit's alone.
- **The development loop does the same.** `writeShell` in `tools/lib/dev-pages.ts` copies the same files beside each page it serves, and `tools/dev.ts` serves them as `font/ttf` to the SDK's CoherentGT Debugger, so a page there loads its fonts as it does in the sim ([how closely the debugger matches the sim](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)).

Pages that never run in the sim may use WOFF2. The drawing of the submission bot's post on Discord, for the docs' pictures, puts Noto Sans's WOFF2 files into its script, since a browser draws it (`scriptOptions` in `tools/lib/dev-pages.ts`).
