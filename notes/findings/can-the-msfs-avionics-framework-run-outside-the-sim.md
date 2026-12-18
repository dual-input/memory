---
title: Can the MSFS Avionics Framework run outside the sim?
about: [sim/efb]
date: 2026-10-25
evidence: measured
seen_on: ["@microsoft/msfs-sdk 2.3.3", headless Edge 156]
---

Yes, in two ways, though not as npm ships it. Loaded as it comes, `@microsoft/msfs-sdk` throws before any of its code runs, since it reaches for the sim's globals at once. It runs in a browser if a page bundles only the framework's own modules it needs, or if it defines stand-ins for four of the sim's globals before the framework loads. Either way, its drawing part, FSComponent, passed every check we gave it in Edge.

The MSFS Avionics Framework is the library Microsoft, Asobo, and Working Title wrote for the sim's glass cockpits and its [EFB](../../parts/sim/efb.md)'s apps, and npm publishes it as `@microsoft/msfs-sdk`. We asked on 2026-10-25 because we were weighing one interface on it for the EFB app, the banner, and the tray app's window, which WebView2, a build of Edge, draws, and for tests with no sim.

p18 built one small app with FSComponent, `Subject`, `MappedSubject`, and `ArraySubject` from `@microsoft/msfs-sdk` 2.3.3, at `es2017`, and opened it in headless Edge 156, the engine WebView2 embeds (`experiments/areas/interface/results/p18-fscomponent-2026-10-25-11-33-44.txt`, `-14-33-12.txt`, and `-14-34-47.txt`).

## What fails as npm ships it

npm's build is one module, `msfssdk.js`, of about 4 MB for the sim's instruments. Its top-level code assigns `SimVar.GetSimVarValue`, so outside the sim it throws `ReferenceError: SimVar is not defined` as it loads, and no check ran. A bundler can't shake one module's top-level statements apart, so esbuild kept 2,455 KB of it in a 2,466 KB bundle, though the app used four of its classes. The bundle names `SimVar` 85 times, `Coherent` 64 times, and `BaseInstrument` 5 times.

## Two ways that made it run

| Way | Bundle | Of it, the framework | In Edge |
| --- | --- | --- | --- |
| npm's build, as it comes | 2,466 KB | 2,455 KB | throws on load |
| Only the modules the app needs | 94 KB | 81 KB, from 16 modules | all 10 checks pass |
| npm's build, with stand-ins for four globals | 2,466 KB | 2,455 KB | all 10 checks pass |

- **Only the modules it needs.** The package's source map carries all 459 of the framework's modules as compiled ES modules, `../build/components/FSComponent.js` among them. Written out with a `package.json` that marks them free of side effects, esbuild kept the 16 the app reaches, none of which reaches for the sim's globals as it loads: the bundle names `SimVar`, `Coherent`, and `BaseInstrument` twice each, against npm's 85, 64, and 5. The other source for those modules would be [Microsoft's mirror of the framework](https://github.com/microsoft/msfs-avionics-mirror), which we didn't try.
- **Stand-ins for four globals.** Adding a stand-in for each global the load next failed on took four: `SimVar`, `RunwayDesignator`, `Avionics`, and `BaseInstrument`. Each is a function wrapped in a `Proxy`, whose every property is another stand-in, so the framework's top-level code can assign to it, read from it, call it, and extend it. Defined before the bundle, they let npm's build load and pass every check. A stand-in answers any call with nothing, so code that reads the sim gets no data, and only the drawing works.

Our check for what Coherent GT, the sim's browser engine, can't run found nothing in any of the bundles.

## What p18 found about FSComponent

Its 10 checks, which passed both ways:

- A tree renders.
- Text bound to a `MappedSubject` follows a click.
- A class bound to a subject follows it, a record of classes toggles one, and a record of styles binds one.
- A list driven by an `ArraySubject` adds and removes rows in order.
- Typing reaches a subject, and a subject reaches the field.
- 1,000 rows render and clear, in 14.5ms to 19.6ms across the runs.
- A binding outlives its element, which the check expected (below).

And two things about how it works, read in `msfssdk.js`:

- **It has no `onClick`.** `FSComponent.buildComponent` sets every JSX prop with `setAttribute`, so a component listens for events through a ref, after it renders.
- **A binding outlives its element.** FSComponent keeps no handle on the subscription a bound prop makes, so an element that's been removed, bound to a subject that lives on, still updates, and holds its memory until the subject goes. A kit on FSComponent would have to tie each binding to its component's life itself.

It also has no way to show a part only sometimes and no keyed list, which [does React run in the sim's EFB](does-react-run-in-the-sims-efb.md) weighs.

The same page also ran inside an EFB app of ours that day, beside the EFB's own copy of the framework, and passed all 10 checks there too (p19, `experiments/areas/interface/results/p19-efb-input-2026-10-25-12-28-43.txt`).

## Where it stands

None of Dual Input's pages bundles the framework today, so nothing of ours needs either way. Our screens draw with React, and the EFB app uses the EFB's own copy of the framework only to join the EFB ([why the EFB app touches the sim's framework only to register](../decisions/why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)). So the banner, the tray app's window, and the kit's tests and development pages run outside the sim with no stand-ins.
