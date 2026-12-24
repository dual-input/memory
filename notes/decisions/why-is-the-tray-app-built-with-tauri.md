---
title: Why is the tray app built with Tauri?
about: [tray-app]
date: 2026-10-25
rests_on: [what-does-the-tray-app-cost-a-pc]
code: [src/apps/desktop/Cargo.toml, src/apps/desktop/tauri.conf.json, src/apps/desktop/src/main.rs, src/apps/desktop/src/screens.rs, tools/lib/desktop-pages.ts]
---

Because a Tauri program gives back nearly all of its window's memory when the window closes, and the tray app spends almost its whole life without one. The tray app is the small Windows program that runs from the pilot's login. As a bare test program, Tauri held 2.2 MB as a tray icon, 72.7 MB with a window open, and 3.7 MB once that window closed.

Tauri is a framework for desktop programs. The program itself is written in Rust, and its windows show web pages, drawn by WebView2, the browser engine that comes with Windows 11.

We chose it on 2026-10-08, and kept it on 2026-10-25 after measuring egui, which draws windows in Rust with no browser.

## What each choice measured

Memory is the private working set, the number in Task Manager's Memory column, after a minute of doing nothing. Each was a bare program, measured once on our development machine.

| | Tray icon alone | Window open | Window hidden | Window closed | Program on disk |
| --- | --- | --- | --- | --- | --- |
| **Tauri 2** | 2.2 MB | 72.7 MB | 72.3 MB | 3.7 MB | 8.2 MB |
| egui, drawing with wgpu, its default | 1.7 MB | 153.2 MB, and 241.7 MB on the graphics card | 153.2 MB | 62.6 MB | 12.7 MB |
| egui, drawing with OpenGL | 1.6 MB | 96.5 MB, and 29.2 MB on the graphics card | 96.6 MB | 68.6 MB | 6.7 MB |
| Electron | 39.7 MB | 66.5 MB | Not measured | Not measured | 347.4 MB |
| .NET, WinForms | 5.1 MB | Not measured | Not measured | Not measured | 107.7 MB |
| .NET, compiled ahead of time | 1.6 MB | Not measured | Not measured | Not measured | 1.1 MB |
| Rust, calling Windows directly | 1.0 MB | Not measured | Not measured | Not measured | 0.1 MB |

- **Electron,** a framework that brings its own copy of the Chromium browser, took about as much as Tauri with a window open, and a little less. It lost on the tray icon alone and on disk.
- **egui** looked lighter, with no browser to run. But once its window had been opened and closed, it kept 61 MB to 67 MB more than before, for the rest of the day. That's most likely what the program loaded for the graphics card, such as its driver (unverified). A separate program for the window, ending with it, would have avoided that. We didn't build one.
- **Plain Rust and .NET** were measured for the tray icon only, when a program with no window was still [to run from login](why-does-one-program-run-from-login.md).

## Why closing the window destroys it

WebView2 draws the window in processes of its own, six of them in the test. Hiding the window kept all six and their memory. Destroying it ended them within 15 seconds, and left 1.5 MB more in the program than before the window opened. So the tray app destroys its window when the pilot closes it, and tells Tauri not to exit with its last window.

[The finished tray app does the same](../findings/what-does-the-tray-app-cost-a-pc.md#memory), window after window. The price is that each opening starts WebView2 afresh, which we haven't timed.

## What draws its pages

React, with [our own kit of components](why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md), as in the EFB app and the banner. esbuild bundles the pages and Tailwind 3 styles them, and Tauri builds them into the program. WebView2 could take newer tools than that. The choice comes from the sim's older browser engine, which has to draw the same kit.

## What it costs

- **WebView2 has to be on the PC.** Windows 11 has it, and [the installer adds it](../how-it-works/how-does-dual-input-install.md) where it's missing.
- **Only the program's Rust side can talk to the core,** Dual Input's main program. The core refuses a connection from any web page but the sim's ([why](why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md)), and Tauri's pages name themselves as `http://tauri.localhost`. Its Rust side names no page, so it gets through.
- **The tray app is a Cargo workspace of its own,** apart from the rest of our Rust code. Built together, Tauri would have changed how some of the core's own libraries compile.

## Evidence

- `experiments/areas/install/results/p01-tauri-tray-2026-10-18-08-36-33.txt`: Tauri 2.12.1, in all four states, on WebView2 155.0.4283.62.
- `p02-egui-tray-2026-10-25-14-10-14.txt` and `p02-egui-tray-glow-2026-10-25-14-17-45.txt`, in the same folder: egui 0.37.0.
- `experiments/areas/architecture/results/p01-tray-runtimes-2026-10-08-17-12-53.txt`: the tray icon alone in Electron 43.4.0, .NET 9, and Rust 1.95.0.
- `p05-tauri-window-2026-10-08-19-40-06.txt`, beside it: a window in Electron and in Tauri, which took 72.3 MB in that run, and what each names itself as.

## History

- 2026-10-25: The pages were to be built with Vite and styled with Tailwind 4, and to share no components with the EFB app (decision 028 of the old record).
- 2026-10-18: Tauri was to draw only a desktop app that the pilot opened when they wanted it. The program that ran from login was to be a separate one, in plain Rust.
