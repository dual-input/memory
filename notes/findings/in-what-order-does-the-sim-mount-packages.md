---
title: In what order does the sim mount packages?
about: [sim/packages]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, Baron 58P 0.1.1]
code: [tools/lib/package.ts, experiments/areas/aircraft/p10-camera-package.mjs]
---

In groups by the `package_order_hint` in each [package](../../parts/sim/packages.md)'s `manifest.json`, and alphabetically by the package's name within a group. When two packages hold a file at the same path, the one mounted last replaces the other's whole file; the two aren't merged.

The groups come in this order, among others: packages with no hint, then `UI_PATCH`, `PANEL_PATCH`, `CUSTOM_INSTRUMENT`, `SIMOBJECTS_PATCH`, `CUSTOM_SIMOBJECTS`, `CUSTOM_SIMOBJECTS_PATCH`, `CUSTOM_MODELLIB_PATCH`, and `CUSTOM_AIRPORT`.

## How we know

The sim lists the packages in the order it mounted them in its report of the running session, `AsoboReport-RunningSession.txt`, under `[FlightSimulator_Packages]`. On 2026-10-04 it showed:

- The Black Square Baron 58P's package, `bksq-aircraft-baronpro`, has `CUSTOM_SIMOBJECTS_PATCH`. The HUES texture pack for the PMDG 777, `zhues_pmdg777_rev`, sits right after `pmdg-aircraft-77w` in `CUSTOM_SIMOBJECTS`, which is how a texture pack named with a "z" replaces an aircraft's textures.
- We installed two test packages of our own, `aaa-crosscheck-camera-test` and `zzz-crosscheck-camera-test`, each with a copy of the 58P's camera file at the aircraft's own path, plus one test view of its own. With empty hints, both mounted long before the 58P's package, and the sim listed only the 58P's own views.
- With both set to `CUSTOM_SIMOBJECTS_PATCH`, the sim mounted `aaa`, then `bksq-aircraft-baronpro`, then `zzz`, and listed the 58P's views and `zzz`'s test view, without `aaa`'s. If the files were merged, `aaa`'s view, with its own name and ID, would have shown too.

[Can a package add a camera view to an aircraft?](can-a-package-add-a-camera-view-to-an-aircraft.md) goes on from here.

## Dual Input's own package

`tools/lib/package.ts` gives Dual Input's package the hint `PANEL_PATCH`, the hint FS Copilot's package takes, whose replacement of `VCockpit.js`, the script that runs in every cockpit display, ran in a cockpit's panels. By this order, ours mounts after packages with no hint or `UI_PATCH`, and before aircraft packages with a `CUSTOM_SIMOBJECTS` hint, as the PMDG 777's has, or a `CUSTOM_SIMOBJECTS_PATCH` one, as the 58P's has. Another add-on that replaces `VCockpit.js` takes over from ours or not depending on its hint and its name, so the pilots' docs ask pilots to turn such add-ons off while they fly with Dual Input (`docs/pilots/what-runs-on-your-pc.mdx`).

One flight went against this order. On 2026-10-22, with our package and FS Copilot's both installed, each with the hint `PANEL_PATCH`, the cockpit's panels loaded our `VCockpit.js`, though `fscopilot-bridge` sorts after `dualinput`. We don't know why, and don't expect it to matter (user, 2026-12-23). Pilots are asked to turn off any other add-on with a `VCockpit.js` of its own, whichever would win.

Microsoft's docs leave room for both of these (read 2026-10-18):

- **The order within a group isn't promised.** [One page](https://docs.flightsimulator.com/msfs2024/retail/devmode/menus/tools_info/virtual-file-system/virtual-file-system-information/) says it's alphabetical. [The page on the Package Reorder Tool](https://docs.flightsimulator.com/msfs2024/retail/devmode/menus/tools/) says it isn't guaranteed, and may change.
- **Our `VCockpit.js` shouldn't work at all, by the first page.** It says a file under `html_ui` replaces another only when its package lists it as globally overridden. Ours lists nothing, and neither does FS Copilot's, and both have worked. If a sim update held packages to that, our code would stop loading in the cockpit's panels (inference), and no check in our build would notice.

## Where to check

p10's runs with empty hints and with `CUSTOM_SIMOBJECTS_PATCH` are `p10-camera-package-2026-10-04-05-14-39.txt` and `-05-20-51.txt`, in `experiments/areas/aircraft/results/`. The output names the test views "Crosscheck: AAA" and "Crosscheck: ZZZ".
