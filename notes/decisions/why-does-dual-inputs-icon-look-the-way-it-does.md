---
title: Why does Dual Input's icon look the way it does?
about: [efb-app/kit]
date: 2026-11-22
rests_on: []
code: [src/packages/ui/src/glyph.ts, tools/icons.ts, src/sim-package/pages/efb-icon.svg, src/sim-package/pages/banner-icon.svg, src/apps/desktop/icons, docs/screenshots/social-preview.png, src/platform/desktop-shell/src/welcome.tsx, tools/screenshots.ts]
---

Dual Input's icon is its glyph, two lines merging into one for two pilots' inputs flying one aircraft, drawn in the apps' sky blue on their near-black background. Inside the sim it's different. The sim's EFB and its toolbar draw every other icon as a plain white shape on a tile of their own, so there we show the glyph alone, in white, with a heavier stroke. We chose both on 2026-11-21.

The glyph's path, and the numbers that place it in each icon, are in `src/packages/ui/src/glyph.ts`. `node tools/icons.ts` draws the icon files from them and from the [kit](../../parts/efb-app/kit.md)'s palette, so no icon is drawn by hand.

## The app's icon

The glyph is in the kit's sky, `#74d4ff`, on the apps' background, `#0a0a0a` (why those colors: [the apps' look](why-do-the-apps-look-the-way-they-do.md)). The square fills the icon to its edges, with corners rounded to 3/16 of its side (48 on a 256-unit square). The glyph's 32-unit box is scaled to 0.63 of the side and centered, and its stroke is 4.2 of those 32 units wide.

We chose a near-black square with the glyph in the accent color after another app's icon we liked, choom collector's, and picked the second-largest of four glyph sizes we tried.

It shows in these places:

| Where | What takes it |
| --- | --- |
| Windows | The tray app's program file, its window, the taskbar, and the tray, all from `src/apps/desktop/icons/icon.ico`, which holds sizes from 16 to 256 pixels. The Dual Input service and its helper program carry the same file |
| Our GitHub organization and Discord server | A plain square at 1,024 pixels, since each site rounds an avatar itself. A person uploads it in each site's settings when it changes |
| VS Code | The profile extension's icon, the app's icon at 128 pixels |
| The docs site | Its favicon, and the icon beside a page's link preview |

The window and the tray take only the 256-pixel image, which Tauri, the framework the tray app is built on, embeds, and Windows shrinks it. It looked right to us on our development machine at its display scaling.

## The glyph alone in white, in the sim

Our app's icon in the EFB and the banner's button in the sim's toolbar are the glyph alone, in white, with a stroke 5 units wide, outlined into filled shapes, one for each of its three segments:

- **The toolbar**, `src/sim-package/pages/banner-icon.svg`: on a 64-unit square, the glyph's 32-unit box is scaled to 0.7 of the side and centered. The [banner](../../parts/efb-app/banner.md) opens from this button.
- **The EFB**, `src/sim-package/pages/efb-icon.svg`: the SVG's box is a square centered on the glyph, as wide as the glyph with its stroke, 29 units.

Why:

- **The EFB draws each app's tile itself**: a 64-pixel square with 5-pixel corners and a gradient from `#144893` to `#1e2836`, and it fills the app's SVG with its own content color, white (read in fs-base-efb 0.1.10, `html_ui/efb_ui/efb_os/efb_os.css`, `.app-button > .icon-button.icon`). The sim's own Aircraft, Atlas, Pilot Book, and Settings apps give it a white glyph (read in each app's package, version 0.1.10, in its icon getter and the SVG it names), and so do the EFB apps of Fenix, GSX, A2A, iniBuilds, and Navigraph installed on our development machine. Our dark square, drawn the way `efb_os.css` draws the tile, showed as a box inside it.
- **The EFB sizes an icon by its box**: it draws an app's SVG 35 pixels tall, and as wide as the SVG's viewBox makes it (same file, `.icon-element`). The sim's own apps' icons are about square, such as Aircraft's 30 by 27.4 and Flight Planner's 31 by 31, so each fills a 35-pixel square. Our glyph on a box as tight as its stroke, 29 by 20, came out about 50 pixels wide beside them, so its box is square.
- **Other packages' toolbar icons are filled shapes** with no fill color of their own, such as FSLTL's (read in fsltl-traffic-injector 2.0.0, `html_ui/icons/toolbar/FSLTL_ICON_TOOLBAR.svg`). We made ours filled shapes too, on the guess that the toolbar fills each icon's shapes with its own color. If it does, a stroked path could fill in as a solid blob between its curves. We haven't seen this in the sim. We also haven't read how the toolbar colors an icon, so the SVG's white stands in wherever it sets no color, and reads on the toolbar's dark buttons.
- **The heavier stroke**: the glyph alone stands as heavy as the solid shapes beside it only with a heavier stroke than the app's icon, as a sheet of the glyph beside FSLTL's and GEES's toolbar icons showed us.

The tray app's welcome, which a pilot sees after installing, draws our app's button as the EFB does in its last step: the white glyph on the EFB's own tile (`EfbAppIcon` in `src/platform/desktop-shell/src/welcome.tsx`). The docs show that step in [installing Dual Input](https://docs.dualinput.app/pilots/install-dual-input).

## The social preview

The repository's social preview, the picture GitHub shows for a link to it, is 1280 by 640 pixels, as GitHub asks. On the left, the glyph in sky sits with its left edge on the ink of the title, "Dual Input", over "Shared cockpit for MSFS 2024" with a faded superscript "(only)". On the right is the EFB app's "Flying together" page. Behind both is a night valley from the sim, darkened most behind the words, with a faint sky glow behind the app.

It draws the glyph alone rather than the icon, since on the dark picture the icon's dark square vanished and only the glyph read. We chose the night valley over a runway's approach lights and over a cockpit with the pilots' figures in it.

`tools/screenshots.ts` draws it into `docs/screenshots/social-preview.png` each time it runs, from the EFB app's picture in the same folder. The README opens with it, the docs site's home page uses it as its link preview, and a person uploads it in the repository's settings on GitHub when it changes.

## What the sim hasn't shown yet

No sitting in the sim has looked at how the white glyph sits beside the sim's own icons, in the EFB or in the toolbar. That sitting would settle:

- whether the toolbar fills our shapes with its own color, as we guessed;
- how the toolbar button looks when hovered and when the banner is open.

## History

- 2026-11-22: Our icon in the EFB had a box as tight as the glyph's stroke, 29 by 20 units, and came out about 50 pixels wide beside the sim's own apps' icons. Its box became a square, 29 by 29.
