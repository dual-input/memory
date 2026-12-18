---
title: How closely does the SDK's CoherentGT Debugger match the sim?
about: [sim/coherent-gt]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 1.9.21, MSFS 2024 SunRise 12.2.282174.999, MSFS 2024 SDK 1.7.3 and 1.8.1]
code: [tools/dev.ts, tools/lib/dev-pages.ts, tools/lib/dev-window.ts, tools/lib/sim-css.ts, tools/lib/sdk.ts, experiments/areas/interface/p22-sdk-coherent-host]
---

Closely enough to build our pages in. Run with no sim, the debugger gave the same answers as the sim's [EFB](../../parts/sim/efb.md) page on 1,159 of 1,170 CSS items, on 24 of 25 JavaScript features, and on the speed of work repeated inside a page it has already loaded. Where it differs, it's mostly not the engine but what's around a page: it loads none of the sim's own stylesheets and has none of the sim's functions, and it reports a fine pointer and hover where the sim reports neither. So Dual Input's development loop runs our pages in it, and what it can't show still waits for the sim.

[Coherent GT](../../parts/sim/coherent-gt.md) is the browser engine the sim draws its pages with. The debugger is a program in Microsoft's SDK for the sim, meant for inspecting the sim's own pages while the sim runs, and that was all we had used it for until p22 measured it on 2026-11-01, on MSFS 2024 1.9.21. The probe is `experiments/areas/interface/p22-sdk-coherent-host/`, and its runs are the `p22-sdk-coherent-host-*` files in `experiments/areas/interface/results/`.

## What the debugger is

- **A host of its own.** `Tools\CoherentGT Debugger\Debugger.exe`, in the SDK's folder, draws `coui://html/debugger.html` from the `html` folder beside it, with the engine's files in its `assembly` folder. That page's address bar sets a frame's `src`. In a copy of the folder whose `debugger.html` is replaced with a frame of a page served from 127.0.0.1, that page runs in Coherent GT with no sim.
- **Another build of the engine.** Of the 8 engine files, all but the three ICU ones, which handle text and languages, differ from the sim's: `CoherentGTCore.dll` is 28,304,896 bytes against the sim's 30,513,152, and `CoherentGTJS.dll`, `CoherentUIGT.dll`, `RenoirCore.WindowsDesktop.dll`, and `WTF.dll` are each smaller too (`p22-sdk-coherent-host-engine-2026-11-01-09-57-20.txt`). Both report themselves as `CoherentGT/2.0`, with the same user agent, which claims Chrome 49.
- **No newer SDK closes the gap.** SDK 1.7.3's and 1.8.1's debugger folders hold identical `.dll` and `.exe` files, and 1.8.1 was the newest SDK for this sim on 2026-11-01.
- **The sim's engine doesn't run in it.** With the sim's 8 files in a copy, `Debugger.exe` exited at once with an access violation, 0xC0000005, inside `CoherentUIGT.dll` 2.9.5.0. With the sim's files and the SDK's `CoherentUIGT.dll`, it stayed open and loaded no page in 90s (`p22-sdk-coherent-host-before-the-probe-2026-11-01.txt`).

## CSS

p14's catalog tests CSS item by item: properties, functions, values, units, selectors, at-rules, media queries, and 81 layout cases. Run in the debugger and set against what the sim's pages answered on 2026-10-25:

| Against the sim's | The same | Where they differ |
| --- | --- | --- |
| EFB page | 1,159 of 1,170, all 81 layout cases among them | the 11 below |
| Menu's page, `mainUi`, and toolbar's page | 1,156 of 1,170 | the 11, and 3 more |

The 11 that differ from the EFB:

- **Two properties** the sim keeps and the debugger drops: `-webkit-tap-highlight-color` and `touch-action`.
- **Four selectors** the debugger keeps and the sim drops: `:future`, `:past`, `::cue`, and `::cue()`.
- **Five media queries on the pointer**: the sim reports no hover and no fine pointer, so `(hover: none)` matches there, and the debugger reports both. A rule behind `(hover: hover)` draws in the debugger and not in the sim.

The 3 more against the menu's and toolbar's pages are two media queries on the frame's shape, `(min-aspect-ratio: 1/1)` and `(orientation: landscape)`, and one layout case, a `content-box` with padding and a border, which read 20 there and 32 in the debugger and the EFB. We take those to come from those pages' own stylesheets, though we didn't check.

A day later we found what the catalog couldn't show. The sim's own stylesheets set the alignment, size, and font of bare elements around our pages, and the debugger loads none of them, so the banner's lines and the EFB app's failure box drew right in it and wrong in the sim ([what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md)).

How zoom scales a page also matched: the debugger's answers held in the EFB's own page, in layout and in where a click lands ([what zoom does to a page in Coherent GT](what-does-zoom-do-to-a-page-in-coherent-gt.md)).

## JavaScript

A frame in the debugger and a frame in the EFB's page agree on 24 of the 25 features checked (`p22-sdk-coherent-host-features-2026-11-01-09-57-26.txt`).

- **Only the EFB's has `TouchEvent`**, though no touch event ever came there ([what an EFB app gets from the mouse and keyboard](what-does-an-efb-app-get-from-the-mouse-and-keyboard.md)).
- **Both have** `MutationObserver`, `Proxy`, `Reflect`, `Symbol`, `fetch`, `WebSocket`, `requestAnimationFrame`, `CSS.supports`, `TextEncoder`, and `customElements`.
- **Neither has** `PointerEvent`, `ResizeObserver`, `IntersectionObserver`, `Intl`, `BigInt`, `queueMicrotask`, `structuredClone`, `AbortController`, `globalThis`, or `Promise.prototype.finally`.
- **Neither frame has the sim's globals**, `Coherent`, `engine`, or `SimVar`. The EFB's page itself has `Coherent`, but a page in the debugger never does.

p18's test page, drawn with FSComponent, passed its 10 checks in both. Later probes ran in both too: React and its harness passed all 11 checks in each ([does React run in the sim's EFB](does-react-run-in-the-sims-efb.md)), and a WebSocket from a page in the debugger to a server on 127.0.0.1 connected and echoed, as the development loop needs to reach a core on the same PC.

## Speed

p18's page builds 1,000 rows, and each time below is that, in milliseconds. The sim ran one flight loaded as a heavy one, which we didn't record, and kept 3.5 to 4.6 cores busy at the median of every run that logged it. A median of an even count is the higher middle value.

| Where and how | The sim's window | First | Later, each run's median | Later, range |
| --- | --- | --- | --- | --- |
| Debugger, page reloaded | No sim | 48.4 | 47.2 | 46.7 to 56.7 |
| Debugger, page reloaded | Behind the debugger | 65.8, 69.3, 87.1 | 72.7, 72.8, 82.4 | 62.4 to 90.6 |
| EFB, page reloaded | Behind another window | 48.9, 55.2, 60.6 | 110.2, 111.1, 114.1 | 98.2 to 138.8 |
| EFB, page reloaded | In front | 53.2 | 103.7 | 102.8 to 111.2 |
| EFB, a new frame each load | Behind another window | 54.1, 58 | 87.4, 91.1 | 78.3 to 171.5 |
| EFB, a new frame each load | In front | 54.1 | 101 | 86 to 132.3 |
| EFB, repeated inside one page | Behind another window | 54.8 | 28.8 | 19.1 to 42.8 |
| EFB, repeated inside one page | In front | 54.1 | 29 | 20 to 35.4 |
| Debugger, repeated inside one page | Behind the debugger | 66.1, 66.4 | 28.2, 35.9 | 22.9 to 54.4 |

- **Inside one loaded page, the two match:** about 28ms to 29ms each once the engine has warmed up, even with the sim running.
- **Reloaded, they don't.** In the EFB, loads after the first took up to about twice as long as the first, 78ms to 172ms, while in the debugger later loads took what the first did. A sim running behind the debugger slowed the debugger's loads from about 47ms to 73ms to 82ms.
- **The window in front made no steady difference** to the EFB's times, and the sim kept as many cores busy behind another window as in front, so it doesn't ease off there.
- An app of ours in the EFB at the world map took 51.3ms for its one load, on 2026-10-25, close to the first loads here.

These times are JavaScript building the page's elements. The timed stretch forces no layout, so they leave out layout and paint in both hosts. Every EFB time comes from a frame placed off screen in the EFB's page, not from an EFB app.

## What a timing in the EFB needs

- **Load the page once, and measure inside it.** A time taken after repeated loads reads 3 to 4 times what the same work takes once a page has run it a few times.
- **Keep the sim's window in front.** p22 found no steady difference, but p23 found that with another window in front, layout came out empty and took about 0.1ms, so a timing that includes layout misses it ([does React run in the sim's EFB](does-react-run-in-the-sims-efb.md)). p22 and p23 both wait for the sim to come to the front first.

## What still needs the sim

- **Anything that calls the sim**, through `Coherent` or `SimVar`, and how a page joins the EFB or opens as a panel.
- **The sim's stylesheets**, which `tools/lib/sim-css.ts` restates for the debugger as each one is found, so a rule nobody has found yet still shows only in the sim.
- **The EFB's frame rate**, 15 a second ([how often the EFB's page draws](how-often-does-the-efbs-page-draw.md)), which a development page in a browser imitates instead (`src/platform/efb-shell/dev/frame-rate.ts`).
- **The pilot's own mouse and keyboard**, and the sizes and covers of the EFB around an app ([what size an EFB app's page is](what-size-is-an-efb-apps-page.md)).
- **The last check** before a page ships.

## Left open

- Why later loads in the EFB run up to twice as long as its first.
- What layout and paint cost in either host.
- What the debugger's `--webdriver` switch does, a string we found in `Debugger.exe`.

## How Dual Input's development loop uses it

`node tools/dev.ts [page]` builds one of our pages and runs it in a copy of the debugger, rebuilding and reloading it after each edit (`tools/dev.ts`):

- **The copy.** It copies `Tools\CoherentGT Debugger` from the SDK's folder, `%APPDATA%\cargo-msfs\data\msfs2024` (`sdkFolder` in `tools/lib/sdk.ts`), to `target/dev/host`, which isn't committed, since the files are Microsoft's and Coherent Labs'. It replaces `html/debugger.html` there with one frame that fills the window and shows `http://127.0.0.1:5190/`, and sizes the window to 1,540 by 1,000.
- **The page.** Each page that runs with no sim is in `DEV_PAGES` (`tools/lib/dev-pages.ts`): the kit's page, the EFB app on its stand-ins, and the banner run in the debugger, with the EFB's or a panel's rules from `sim-css.ts` in a `style` ahead of our stylesheet, and their fonts beside them ([which font files the sim's pages load](which-font-files-do-the-sims-pages-load.md)). Pages that run in a browser engine, such as the desktop app's window, the profile extension's panels, and the submission bot's pages, get no debugger, and a browser alone draws them. A file's path runs that file as a page with the EFB's rules, as a probe under `experiments/` does.
- **Each build.** esbuild watches the page's script, and after each build the loop writes its stylesheet, runs the Coherent GT check on both files and prints its findings, and tells the page to reload. The page waits on the loop over plain HTTP and passes its errors back to the terminal.
- **Driving it from outside.** While it runs, `POST /eval` runs JavaScript in the page and answers its result, and `/shot`, `/click`, `/drag`, `/hover`, `/wheel`, and `/type` take a picture of the window or post the mouse and keys to it, taking neither the real cursor nor the focus (`tools/lib/dev-window.ts`). A picture comes back all white about half the time just after input is posted, so a white one is taken again. Only the page itself and a program, which sends no `Origin`, may post, since these run code on the PC.
