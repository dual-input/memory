---
title: Why does our package ship a copy of the sim's BlurPage?
about: [sim/menu, sim/packages]
date: 2026-10-18
rests_on: [how-does-a-package-get-a-script-into-the-sims-menu, can-a-script-in-the-menu-take-the-sim-to-ready-to-fly, which-of-the-sims-pages-can-make-the-world-maps-requests]
code: [tools/lib/pages.ts, tools/lib/stock.ts, tools/stock.ts, src/sim-package/stock, src/engines/messages/src/go_to.rs]
---

Because a copy of one of the sim's own menu components is how a package gets a script into the menu's page, and our menu script has to be there to make the world map's requests. BlurPage is the one we copy, since it's the smallest and plainest component the menu loads from its first screen. One copy ships in our package, built from the sim's stock file, rather than being made on each pilot's PC, since the file rarely changes and then every pilot runs the same copy.

The sim draws its menu from components, small HTML files in its `fs-base-ui` package's `cookedcomps` folder, each named by a GUID. A package that holds a file at the same path hides the sim's own, so a copy with a script tag hidden in it loads that script into the menu's page, `mainUi`, as Flow Pro's copy of the start page does ([how does a package get a script into the sim's menu?](../findings/how-does-a-package-get-a-script-into-the-sims-menu.md)). Our script there, the menu script, makes the requests behind the EFB app's aircraft picker and Join ([why do the world map's requests go through a script in the menu?](why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md)).

## Why BlurPage

Of the 21 components `mainUi` loads on the start screen, 18 of them also on the home page and the world map, BlurPage, `{8B92BB9A-4176-4F1A-A9CE-CB1195C4E952}`, is the smallest: 973 bytes, with a 142-byte `.json` and no animations, exposed children, or states, and the menu's master page places it itself (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-06, `experiments/areas/interface/results/p11-menu-components-2026-10-06-19-28-51.txt`). We chose it on 2026-10-06 because it loads from the first screen and holds nothing a mod would want to change.

Two packages that copy one component load only one of the copies, so ours has to be one no other add-on copies. The only Community package we found copying any of the 18 was Flow Pro, with the shortcut block. Its copy of the start page is of a component the start screen alone shows, so it isn't among the 18.

With only our copy of BlurPage installed, the menu script ran from the start screen on and took a closed sim to Ready to fly with nobody at it ([can a script in the menu take the sim to Ready to fly?](../findings/can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md)).

## Why one copy in our package

A copy hides the sim's own file, so it has to follow the sim's updates, or the menu runs an old BlurPage. We first had a program on each pilot's PC make the copy from the sim's file, and make it again whenever that file's hash changed. On 2026-10-18 we chose to ship one copy instead:

- **The file rarely changes.** On our Steam install, BlurPage's `.html` and `.json` had both last been written on 2025-11-04, and the `.json`'s SHA-256 matched the copy we took on 2026-10-06 (read on our development machine, 2026-10-18, MSFS 2024 1.9.18.0). Whether Steam keeps a file's old write time through an update that leaves it unchanged is unverified, so the hashes cover only 2026-10-06 to 2026-10-18.
- **Every pilot gets the same copy,** whichever edition of the sim they run. A program on the pilot's PC would have had to read the sim's install folder, which the Microsoft Store edition may not allow (unverified).
- **Nothing on the pilot's PC reads or watches the sim's files,** and quitting the tray app or turning off Start with Windows does nothing to the copy.

What it costs: a sim update that changes BlurPage needs a release of ours, and until then pilots run a copy made from the older file.

## How the copy is built

- **The stock files.** `src/sim-package/stock/` holds BlurPage's `.html` and `.json` byte for byte as the sim ships them, beside the sim's `VCockpit.js`, which our package also ships a changed copy of. `stock.json` names the sim's release they came from, 1.9.18.0 today, its Steam branch, and each file's SHA-256 (`tools/lib/stock.ts`).
- **Our copy.** The build puts the menu script's loader before the stock `.html`'s last closing tag, so it sits inside the component's root: a hidden `<svg><foreignObject><img src onerror>`, whose error handler appends `coui://html_ui/DualInput/menu.js` to the page's head, once in each page (`makeBlurPage` and `MENU_LOADER` in `tools/lib/pages.ts`). The `.json` goes as the sim ships it. Both go to `cookedcomps/` in our package.
- **Keeping step with the sim.** On a PC with the sim's Steam edition, the build hashes the sim's own files and stops when one differs from `stock.json`, naming `node tools/stock.ts` (`checkStock` in `tools/lib/stock.ts`, run by `tools/build.ts`). That script copies the sim's files in and writes `stock.json` again, so committing what it changed shows what the update changed (`tools/stock.ts`). It takes files only from Steam's public branch, and on a beta branch the build warns rather than stops, so a beta's files never reach pilots on the public sim. CI has no sim, so it checks only that each stock file matches `stock.json` (`tools/check.ts`).

## With no copy

There's no fallback to another component. If a sim update removes BlurPage, or the master page stops placing it, or another package's copy wins over ours, the menu script never reaches the core, and what needs it stays off until a release of ours picks another component on purpose:

- Join shows disabled, saying "Looks like something broke Join (perhaps a sim update, or corrupted Dual Input installation)." (`NoScript` in `src/engines/messages/src/go_to.rs`).
- The aircraft picker's load is refused.

The core only sees that no menu script is connected, not which of these happened.

## History

- 2026-10-18: The watcher, a program of ours that started with Windows, made the copy, watched the sim's file, and made the copy again whenever its hash changed (decision 003 of the old record). We moved to one copy in our package, since the file had barely changed and a program on the pilot's PC might not read the Store edition's files (decision 051 of the old record).
- 2026-10-07: The core made the copy on each pilot's PC from the sim's own file, at install, at each start, and before it launched the sim, whenever the stock file's hash differed from the one the copy was made from. The core starts with the sim, so it might not be running when the copy had to be right, before the sim boots, which is when the sim reads packages.
