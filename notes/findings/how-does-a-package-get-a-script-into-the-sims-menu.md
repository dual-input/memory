---
title: How does a package get a script into the sim's menu?
about: [sim/menu, sim/packages]
date: 2026-10-06
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Flow Pro 26.33.5]
code: [tools/lib/pages.ts, src/sim-package/stock/, experiments/areas/interface/p10-menu-package.mjs, experiments/areas/interface/p11-menu-components.mjs]
---

It ships its own copy of one of the sim's UI components, with a hidden image added whose error handler loads the package's script. The sim builds its menu from these components, so it loads the package's copy in place of its own. The script then runs in `mainUi`, the menu's page, whenever the menu shows that component. Our test package's copy of BlurPage put our script into `mainUi` on the start screen, the first screen the sim shows, and kept it there through the home page and the world map.

The sim's menu is drawn from components the sim ships ready-built, which it calls cooked components. Each is a pair of files in the sim's `fs-base-ui` package, `cookedcomps/{GUID}.html` and `.json`. A package that holds a file at the same path, `cookedcomps/{GUID}.html`, takes the stock file's place, as with any other file two packages share ([in what order the sim mounts packages](in-what-order-does-the-sim-mount-packages.md)). On 2025-03-12 a moderator on the sim's developer forum wrote that MSFS 2024 can't override the base sim's HTML ([thread](https://devsupport.flightsimulator.com/t/can-html-instruments-be-overridden-as-per-the-docs-in-msfs-2024/13488)). A cooked component can be overridden, though, and so can `VCockpit.js`, which Dual Input also replaces.

## Flow Pro showed the way

Parallel 42's Flow Pro was the only add-on we knew of whose script runs in the menu: it presses the menu's Start and Free Flight buttons and picks the departure, as its product page says it does, and we saw it do this on our own PC. Reading its package (version 26.33.5, read 2026-10-05, with no sim running) showed how it gets there:

- It ships `cookedcomps/{3A799C8C-BED8-48DE-B7D4-D30472668E33}.html`, fs-base-ui's start page component. The stock file is 2,666 bytes and Flow Pro's is 3,128.
- Its copy is the stock markup plus a hidden `<svg><foreignObject><img src onerror="…">`. The image has no source, so its error handler runs as soon as the component is drawn. The handler appends a script from Flow Pro's `InGamePanels` folder to the page's `<head>`. Our toolbar icon gets its script into the toolbar's page with the same trick ([how an add-on gets a script into the toolbar's page](how-does-an-add-on-get-a-script-into-the-toolbars-page.md)).
- It copies three more of fs-base-ui's components the same way: a nameplate, a waypoint in the head-up display, and a shortcut button.

## What we measured with our own copies

All runs were on MSFS 2024 SunRise 12.2.282174.999, on 2026-10-06, with a test package of ours, crosscheck-p10-menu. Its script polled the probe p10 on 127.0.0.1 and ran the steps p10 sent, as Dual Input's core would.

- **A copy of MenuBarPage**, `{37E4C836-61EF-469A-BDF6-DB44BAAE15B5}`, made from the stock file with Flow Pro's hidden image put before its last closing tag, put our script into `mainUi` on the first visit to the menu. From there the script set KSEA, the stand PARKING 294 -- RAMP GA MEDIUM, and the Black Square Baron 58P in 1,747ms. In the run half a minute before, the airport search answered nothing, for a reason we didn't find.
- **A copy of BlurPage**, `{8B92BB9A-4176-4F1A-A9CE-CB1195C4E952}`, made the same way and installed alone, put our script into `mainUi` 132.1s after Steam was asked to start the sim, with the start screen up. From there it ran a pilot's whole way into a flight ([can a script in the menu take the sim to Ready to fly?](can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md)).

## Which components the menu loads

Probe p11 listed every component `mainUi` loads: 21 on the start screen, 25 on the home page, and 46 on the world map. 18 of them are on all three. None of the 18 is a divider, spacer, or decoration: those are plain elements inside components. The world map does load one such component of its own, `Separator`. fs-base-ui holds 871 components in all.

BlurPage is the smallest of the 18:

- Its `.html` is 973 bytes and its `.json` 142 bytes. It has no animations, no exposed children (the named parts other code can reach), no visual states, and places no components of its own.
- It holds just two plain layers, a dark translucent background and a faint white one, the dimming the menu puts behind a page.
- MasterPage, the component at the root of the menu, places it, so it's on screen from the start screen on. 4 stock components place it in all.

The only Community package we found that copies any of the 18 is Flow Pro, which copies the shortcut block. Its copy of the start page is of a component that shows on the start screen alone, so it isn't among the 18.

The full list is in `experiments/areas/interface/results/p11-menu-components-2026-10-06-19-28-51.txt`. For each component it gives the screens it shows on, its sizes, what it places, and which packages copy it.

## What didn't work

- **Our toolbar icon's script.** The toolbar's page is one of the world map's pages that hold its store, so it looked like a way in. But in the menu the toolbar's page draws no panel buttons, so on the first visit our icon's script loaded nowhere. It loaded during a flight, and was still in the toolbar's page back in the menu. But there the airport search answered nothing, whether sent as it was or after the script had registered the search's listener itself. On 2026-10-25, at the world map, the toolbar's page had loaded only the sim's own 14 scripts, with ChasePlane's icon installed too ([why the world map's requests go through a script in the menu](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md)).
- **Reading a component from inside the sim.** No script in the menu can read the stock components: an XHR for `coui://cookedcomps/` failed with an error, and the inspector listed none of them among `mainUi`'s resources. The stock files can be read only from the sim's install folder, `Packages/fs-base-ui/cookedcomps/`, under `steamapps/common/Limitless` on Steam. So a copy has to be made outside the sim, from those files. We tried the XHR from scratch scripts, with no run file.

## What a copy costs

- **Of two packages that copy the same component, only one copy loads.** Whichever the sim mounts last takes the path. So the hidden image of the other one never loads, and that package's script never reaches the menu. A package has to copy a component that no other add-on copies. We worked this out from how packages share files, and never tested it with two packages.
- **The copy hides the sim's own file.** When a sim update changes the component, the menu draws the copy, made from the older file, until the copy is made again. Flow Pro's start page already had older element ids than the sim's own.

## What Dual Input does with it

Dual Input's package carries one copy of BlurPage, and our menu script loads through it, so it's in the menu from the sim's first screen. `makeBlurPage` in `tools/lib/pages.ts` builds the copy from the stock files in `src/sim-package/stock/`. It puts the hidden image just before the component's last closing tag, inside its root element, and the image's handler loads `coui://html_ui/DualInput/menu.js` once in each page. The component's `.json` ships as the sim has it. `src/sim-package/stock/stock.json` records which sim version each stock file came from, and its hash.

Why BlurPage, why the copy ships in the package rather than being made on each pilot's PC, and why nothing falls back to another component are in [why our package ships a copy of the sim's BlurPage](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md). What we do if another package copies BlurPage too is in [does Dual Input ever change another developer's package?](../decisions/does-dual-input-ever-change-another-developers-package.md).

Not run: the Microsoft Store edition of the sim.

More on the menu is under [the menu](../../parts/sim/menu.md), and on packages under [packages](../../parts/sim/packages.md).

## Where to check

In `experiments/areas/interface/results/`:

- The toolbar icon's script: `p10-menu-package-2026-10-06-17-55-26.txt` and `-18-20-50.txt`.
- The copy of MenuBarPage: `-18-33-40.txt`, where the search answered nothing, and `-18-34-11.txt`.
- The copy of BlurPage: `-19-37-47.txt`.
- The component list: `p11-menu-components-2026-10-06-19-28-51.txt`, with `p11-menu-components-start.json`, `-home.json`, and `-worldmap.json` beside it.

What Flow Pro ships comes from reading its package, with no run file.
