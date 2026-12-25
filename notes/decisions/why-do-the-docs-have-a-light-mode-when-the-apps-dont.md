---
title: Why do the docs have a light mode when the apps don't?
about: [docs]
date: 2026-12-14
rests_on: []
code: [src/docs-site/components/provider.tsx, src/docs-site/prepare.ts, src/packages/ui/palette/palette.ts]
---

The user, who runs Dual Input, asked for one (user, 2026-11-21), and what keeps [our apps dark](why-do-the-apps-look-the-way-they-do.md) doesn't apply to a website. The apps sit beside the sim's own tablet, which is always dark, and the browser inside the sim can't tell which one you've set in Windows. A page in your own browser can.

So docs.dualinput.app follows your system, and a switch in the sidebar changes it.

## The colors

In the dark, the docs have the apps' colors. In the light, they have a second set from the same file, `lightColors` in `src/packages/ui/palette/palette.ts`, which our VS Code extension's light theme uses too.

The blue had to change. The apps' main color is a light sky blue, `#74d4ff`, and as text on white you can hardly read it. Its contrast is 1.67 to 1, where the web's accessibility guidelines (WCAG) ask for 4.5 to 1. In light mode it's a darker sky blue, `#0369a1`, at 5.93 to 1 (both worked out from the colors).

Two more colors are the site's own. The Flawless badge in the list of supported aircraft is drawn for a dark background, so the light mode gives its text a color of its own. The light bulb beside each technique on Advanced techniques is yellow, a darker one in the light mode.

## The pictures

- **Pictures of VS Code and Discord** come in two copies, and light mode shows the light one, because those apps have a light mode too (user, 2026-12-14).
- **Pictures of our own apps** are always dark, because the apps are.

After you add a picture of VS Code to a page, run the picture tool for it, which takes the light copy. [How are the pictures of our apps made?](../how-it-works/how-are-the-pictures-of-our-apps-made.md) says how.
