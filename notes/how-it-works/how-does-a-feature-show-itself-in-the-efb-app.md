---
title: How does a feature show itself in the EFB app?
about: [efb-app]
date: 2026-12-17
code: [src/platform/efb-shell/src/part.ts, src/sim-package/pages/parts.ts, src/sim-package/pages/efb.tsx, src/sim-package/pages/efb-dev.tsx, src/sim-package/pages/banner.tsx, src/features/take-control/efb, src/features/traffic/efb, src/features/atc-audio/efb, src/features/avatars/efb, src/features/state-sync/efb, src/features/rate-and-pause/efb, src/features/go-to/efb, tools/map-check.ts, tools/lib/pages.ts]
---

A feature shows itself in the EFB app through one part: a module in the feature's `efb/` folder that says what it shows in each place the app has room for, and what code it runs with no screen. The app lists its parts in one line each, `PARTS` in `src/sim-package/pages/parts.ts`, so the app's frame and its Session and Settings tabs, the shell in `src/platform/efb-shell`, never name a feature, and deleting a feature takes its folder and its line.

A feature is one thing Dual Input does, such as taking control or sharing traffic, in a folder of its own under `src/features/`. Its other parts live beside `efb/`, such as its crate in the core in `core/`. The EFB app's shell is the platform's, the code every feature leans on.

## A part

`definePart` in `src/platform/efb-shell/src/part.ts` takes a `Part`, which has a `name`, its unit's name in the core, and any of these:

| Field | Shows |
| --- | --- |
| `tab` | A tab of its own, between Session and Settings, with its icon, label, and page, and the landing a banner card's click opens it for |
| `preflight` | What shows on the Session tab under the session card during preflight, which the card folds to keep in view |
| `underTabs` | What shows under the tab bar on every tab |
| `settings` | A section of the Settings tab, above the platform's own |
| `phaseIcon` | An icon after the phase's name in the header while the feature is shared, so it shows on every page |
| `role` | The role the feature declares, by its label, whose holder's crew row gets a chip with the tab's icon |
| `useCrewRow` | A hook the session card calls each time it draws, answering for each crew row: words under the pilot's name, and what ends the row. A row shows the first part's answer, in the list's order |
| `start`, `stop` | Code with no screen of its own, run when the app loads and when it goes |

The shell shows every part's view for a place in the list's order, which is also the order of the tabs. It calls each `start` and `stop` in a `try`, so a part that throws there stops only itself, and draws each tab's page apart, so a page that crashes [stays in its tab](../changes/2026-12-17-a-crash-in-the-efb-app-stays-in-its-tab.md).

The seven parts today:

| Feature | Its part |
| --- | --- |
| Take-control | `underTabs`, the take-control button, and `settings`, its key |
| Traffic | `tab`, `phaseIcon`, and `role` |
| ATC audio | `tab`, `phaseIcon`, and `role` |
| Avatars | `tab`, the Figures tab |
| State sync | `preflight`, the checklist |
| Rate and pause | `start` and `stop` alone: it hears its unit's message and turns the sim's active pause on or off |
| Go to | `useCrewRow`: Join on the pilot flying's row |

Pointer sync, flight-model sync, and authoring, the core's side of the [profile extension](../../parts/profile-extension.md), have no part in the app. How pilots use each place is in the docs, from [the pilots' guide](https://docs.dualinput.app/pilots).

## What a part reaches

- **Of the core,** `start` gets a `PartApi`: `watch` a slice of state, send a `command`, and `onUnit` and `sendUnit` for the messages it trades with its own unit, by name. A view reaches the same through the shell's hooks: `useCoreSlice`, `useCoreConnected`, and `useShell`, which also gives the desktop link, the tab that's open, the view's size, and the shell's own controls, such as opening a tab or lighting a tab's dot. A part gets nothing else of the protocol.
- **Of shared code,** a part imports only from the EFB app's shell, from the packages in `src/packages/`, such as the [kit](../../parts/efb-app/kit.md), and from the message crate's TypeScript types, its own feature's and the platform's. So code that parts share goes in the shell, as the checklist and the sharing card do, or in a package.
- **Of npm,** a feature's folder has no `package.json`, so its imports, `react` among them, resolve from the repository's root.
- **Of Tailwind,** the EFB app's stylesheet builds classes from every `src/features/*/efb/` folder (`EFB_CONTENT` in `tools/lib/pages.ts`), with the kit's colors and spacing.

Each `efb/` folder can carry its own `tsconfig.json`, which checks it against ES2017 and the DOM, since the app runs in Coherent GT, the sim's browser engine.

## The banner's checklist line

The banner, the panel that shows notifications while the EFB is closed, shows one thing of a feature besides them: in preflight, its summary tells a pilot whose checklist has a row where it is. The banner's entry, `src/sim-package/pages/banner.tsx`, reads state sync's slice and hands the banner a hook that says whether there's a checklist, so the banner's own code names no feature. The entry and state sync's part both name the slice, `state-sync`, and change together with the core's.

## Why no shell names a feature, and what checks it

So that a feature can come and go without the platform changing. The shells reach every feature's state only in forms that carry all of them alike: the notifications, the settings, the match check's differences, which each name their own words, and the role keys' labels.

The map check, `tools/map-check.ts`, holds it. Its rule `platform-names-feature` fails any platform unit, in Rust or TypeScript, whose source names a feature's module of the message crate, which the import rules alone would let through, since every unit may import the message crate. Its rule `feature-on-feature` fails a part that imports another feature's code or types.

If a part's places ever get in the way of a design, we'd accept a screen of the app that imports a feature's own components directly (user, 2026-10-17). None does today, and the map check would fail it.

## Adding or deleting a feature

To add one, put its part in the feature's `efb/` folder and add its line to `PARTS`. The app's entry, `efb.tsx`, and its development loop, `efb-dev.tsx`, both run that list, so a part shows in both.

To delete one, delete its folder and its line in `PARTS`, and nothing else in the app changes. Deleting state sync also takes the banner entry's lines that read its slice.

## History

- 2026-12-17: Nothing guarded a tab's page, so a page that threw while it drew took the whole app off the screen until the sim restarted.
- 2026-12-15: The banner showed nothing of any feature but its notifications.
- 2026-11-20: The development loop kept a list of its own, which had fallen four parts behind the app's, so both now import `PARTS`.
