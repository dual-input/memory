---
title: How are our icons and the installer's splash drawn?
about: [architecture/building]
date: 2026-12-08
code: [tools/icons.ts, tools/splash.ts, src/packages/ui/src/glyph.ts, src/packages/ui/palette/palette.ts, src/apps/desktop/icons, src/sim-package/pages/efb-icon.svg, src/sim-package/pages/banner-icon.svg, .github/dual-input-releases.svg]
---

By two small programs of ours, so there's no drawing to open in an editor, except [one picture made by hand](#what-each-writes). `node tools/icons.ts` draws our icons from one shape, Dual Input's glyph, and `node tools/splash.ts` draws the animation that plays while Dual Input installs. To change a picture, change the code, run the program, and commit the files it writes.

What the icon looks like, and why, is in [its own note](../decisions/why-does-dual-inputs-icon-look-the-way-it-does.md).

## What each writes

| File | Drawn by | Who shows it |
| --- | --- | --- |
| `src/apps/desktop/icons/icon.ico`, in eight sizes from 16 to 256 pixels | `icons.ts` | Windows, for the [tray app](../../parts/tray-app.md), the core, the core helper, and the installer. The docs site, as its favicon |
| `src/sim-package/pages/efb-icon.svg` | `icons.ts` | The sim's tablet, the EFB, on our app's button |
| `src/sim-package/pages/banner-icon.svg` | `icons.ts` | The sim's toolbar, on the button that opens [our banner](../../parts/efb-app/banner.md) |
| `target/icons/avatar.png`, 1,024 pixels square | `icons.ts` | GitHub and Discord, once [a person uploads it](#what-a-person-uploads) |
| `src/apps/desktop/icons/splash.gif`, 480 by 270 pixels | `splash.ts` | `Setup.exe`, [while it installs](how-does-dual-input-install.md) |

All but the avatar are committed. `target/` is only for what a PC builds.

Some places draw the icon themselves, from the same shape, so there's no file of it to keep:

- **The [profile extension](../../parts/profile-extension.md)** gets its icon, and the small one VS Code shows for a profile, each time it's packed. `tools/build.ts` takes them from `extensionIcon` and `languageIcons` in `tools/icons.ts`.
- **The docs site** draws the square one for link previews each time it's built, in `src/docs-site/prepare.ts`.
- **Our apps** draw the glyph as part of their pages (`src/packages/ui/src/mark.tsx`, and the tray app's welcome).

The submission bot's small icons on Discord are something else, drawn from `src/bot/dev/icons.ts` ([their colors](../findings/which-colors-read-in-both-of-discords-themes.md)).

The one picture made by hand is that of `dual-input-releases`, our GitHub App that opens [the release pull request](how-is-a-release-made.md). It's a tag in our icon's line and colors, in `.github/dual-input-releases.svg`.

## Change the icon

1. **Change what it's drawn from:**

   | To change | Edit |
   | --- | --- |
   | The shape | `GLYPH` in `src/packages/ui/src/glyph.ts`, and `GLYPH_BOUNDS` below it, which says how far the shape reaches |
   | Its size in the square, the square's corners, or the stroke | `ICON` in the same file, for the app's icon, and `ALONE`, for the stroke of the white one in the sim and of VS Code's small one for a profile |
   | Its size in the sim's toolbar | `TOOLBAR_SHARE` in `tools/icons.ts` |
   | Its colors | `src/packages/ui/palette/palette.ts`. The apps take their colors from it too, so they change with it. The sim's white, and the darker blue for VS Code's light themes, are in `tools/icons.ts` |

2. **Run `node tools/icons.ts`.** It understands four commands of an SVG path, `M`, `L`, `H`, and `C`, in capitals. With any other it stops and names it, rather than drawing it wrong.
3. **Change the copies by hand.** Two of our dev pages, which draw VS Code's window and a Discord post for the docs' pictures, repeat some of the icon's numbers and colors: `src/apps/profile-extension/dev/window.tsx` and `src/bot/pages/dev/discord.tsx`. `.github/dual-input-releases.svg` repeats its colors and its stroke.
4. **Run `node tools/screenshots.ts`,** since [several pictures in the docs](how-are-the-pictures-of-our-apps-made.md) show the icon, and so does the social preview.
5. **Look at it where it shows:** at 16 pixels, and in the sim, after [`node tools/build.ts install`](how-is-dual-input-built.md#our-code-in-the-sim).
6. **Commit, and upload the avatar and the social preview.**

Nothing compares the files with the code. If you change the glyph and forget to run the program, the build passes with the old icons.

## Change the splash

It's the view from a Cessna 172 on a night approach, in pixel art: 4.5 seconds, over and over, toward a runway with its approach lights on. All of it is worked out in `tools/splash.ts`, down to where each light stands on the runway.

1. Change `tools/splash.ts`.
2. Run it, and open the GIF in a browser.
3. Commit the GIF. The next release's installer has it.

- **The stars and towns look random, but come out the same each time.** The same code, with the same version of sharp, the library that writes the GIF, gives the same file. One seed places them all, stars first, so one more star moves every town.
- **Every frame has to last equally long.** Velopack, which makes our installer, plays all of them at their average (read in velopack 1.2.161, `src/bins/src/windows/splash.rs`).
- **The progress bar covers the bottom edge.** [The install note](how-does-dual-input-install.md#in-the-code) has its height, and what else Velopack asks of the picture. The bar's color is the palette's sky, set in `tools/lib/release.ts`.

## What a person uploads

No tool of ours changes an account's settings, so a person does these when the picture changes:

| Picture | Where it goes |
| --- | --- |
| `target/icons/avatar.png` | Our GitHub organization's picture, our Discord server's icon, and the logo of the submission bot's GitHub App, on the background `#0a0a0a` |
| `docs/screenshots/social-preview.png` | The repository's settings on GitHub, under Social preview |
| `.github/dual-input-releases.svg`, drawn first as a PNG at 1,024 pixels, which is what GitHub takes | The logo of our GitHub App `dual-input-releases`, on the background `#0a0a0a` |

- **The avatar isn't in Git,** so run `node tools/icons.ts` first. It's a plain square, since GitHub and Discord round it themselves.
- **The social preview is drawn by `node tools/screenshots.ts`,** which says so when it has changed.

Everything else goes out by itself: with the next release, or with the next deploy of the docs.
