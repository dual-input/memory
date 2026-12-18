---
title: Why do our screens draw with React and a kit of our own?
about: [efb-app/kit]
date: 2026-11-01
rests_on: [does-react-run-in-the-sims-efb, can-the-msfs-avionics-framework-run-outside-the-sim]
code: [src/packages/ui, src/platform/efb-shell/src/register.ts]
---

Because the screens are full of parts that come and go, and React handled that in the sim's EFB about as fast as the sim's own framework. The sim's browser engine also can't draw the usual desktop tools, so we built one set of components that works there. Every screen of Dual Input uses React and our [kit](../../parts/efb-app/kit.md): the [EFB app](../../parts/efb-app.md), the [banner](../../parts/efb-app/banner.md), and the tray app's window. The kit is styled with Tailwind 3, through a preset of our own ([why](why-does-the-kit-use-tailwind-3-through-a-preset-of-our-own.md)).

The sim draws its menus, its EFB, and its panels with Coherent GT, a browser engine that lacks much of what current browsers have. That one limit shaped most of this choice. What the engine drops is kept in notes of its own, so this note says only what the choice rests on.

## What it was chosen over

- **FSComponent**, the drawing part of the MSFS Avionics Framework, which Microsoft, Asobo, and Working Title wrote for glass cockpits and which the sim's own EFB apps draw with. It has no way to show a part only sometimes and no keyed list (read in `@microsoft/msfs-sdk` 2.3.3, `msfssdk.d.ts`). The screens we'd designed have about 116 parts that show only sometimes and 65 lists, so we'd have had to write and maintain that layer ourselves, and every later feature would have built on it. That's what moved us off it on 2026-11-01.
- **Preact**, which is smaller than React. As shipped, version 11.1.1 calls `queueMicrotask`, which Coherent GT lacks. In p23's run in the SDK's CoherentGT Debugger, another build of the sim's engine that runs without the sim, clicks and typing stopped updating the page and 3 of its 11 checks failed. We didn't try a polyfill.
- **The EFB API's controls**, the buttons, fields, and switches the sim's EFB styles for its apps. They'd have given us the sim's look, but only in the EFB app: that look comes from `efb_os.css`, which the EFB's own page loads (read in fs-base-efb 0.1.10, 2026-10-24). The banner is a separate in-game panel with a page of its own, and no test has had that page load `efb_os.css`. We also wanted the whole interface to be our own design. Our app still uses the EFB API for one thing: registering with the EFB.
- **Vite and Tailwind 4 for the tray app's window**, as decision 028 had it (see History). Tailwind 4 puts its CSS in `@layer` blocks and writes its colors in oklch, and Coherent GT drops both, so none of its output draws in the sim (p13, MSFS 2024 Steam build 26058316, at the main menu, 2026-10-25, `experiments/areas/architecture/results/p13-coherent-css-2026-10-25-08-34-27.txt` and `-08-35-47.txt`). Keeping it for the tray app's few screens would have meant a second set of components for them alone. Every page is built with esbuild instead.

## What React costs

p23 drew the same page with React and with FSComponent and ran one set of checks on both. It ran on MSFS 2024 1.9.21 on 2026-11-01, inside the EFB's own page at Free flight's world map, with no flight loaded (`experiments/areas/interface/results/p23-page-frameworks-efb-2026-11-01-14-44-45.txt`, and the debugger's run in `p23-page-frameworks-debugger-2026-11-01-14-17-28.txt`):

- React took a pilot's real click, wheel, and typing, and passed all 11 checks, as FSComponent did.
- On a card-sized change, React came within 0.1ms of FSComponent. Laying out the page cost more than either framework's code on nearly everything, and the layout cost was the same under both.
- React adds 196 KB to each page (61.8 KB gzipped). Starting a page costs 1.7ms to 1.9ms to parse and run React's code on each load, and 12.5ms to 13.3ms to mount the page's shell, once, against about 1ms for FSComponent.

The banner bundles its own copy of React, so it pays the same, about 2ms to parse and 13ms to mount, once per load. We took that cost because the banner had grown to 689 lines of cards that come, go, reorder, overflow, and get dragged away. Written in plain markup, it would have needed by hand the very layer React gives us.

## What it commits us to

- React is pinned to one version, 19.2.7, in the repository's root `package.json`, and the kit names the same version as its peer, so every page uses the one copy. esbuild bundles it into each page we put in the sim at `es2017`, as all our code in the sim is compiled.
- A component the kit lacks goes into the kit, not into one app.
- No page of ours bundles `@microsoft/msfs-sdk`. The EFB app joins the EFB through the EFB's own copy of the framework, and uses it for nothing else, so a sim update that changes that copy can break our registration and none of our screens ([why the EFB app touches the framework only to register](why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)).
- The banner, the tray app's window, and the kit's tests and development pages use no framework but React, so they need no stand-ins for the sim's globals.
- Everything about speed here was measured at the world map, not during a flight.

## History

- 2026-11-01: The kit was to draw with FSComponent, and the banner with plain markup. We moved both to React once the screens we'd designed showed how much FSComponent would make us build ourselves, and p23 showed that React costs little more in the EFB.
- 2026-10-25: Two decisions of 2026-10-09 stood. Decision 028 had the desktop app's pages, today the tray app's window, in React, built with Vite and styled with Tailwind 4, sharing only logic and types with the EFB app. Decision 029 had the EFB app and the banner draw with the MSFS Avionics Framework, with the banner bundling its own copy pinned to one version, and left open which copy the EFB app would use. We took one kit of our own on Tailwind 3 for every screen, since Tailwind 4's output draws nothing in Coherent GT, which ended decision 028's Vite, Tailwind 4, and separate interface. The kit itself still drew with FSComponent, as decision 029 had it, and the banner moved to plain markup.
