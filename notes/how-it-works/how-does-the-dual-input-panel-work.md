---
title: How does the Dual Input panel work?
about: [profile-extension]
date: 2026-12-08
code: [src/apps/profile-extension/panel/src, src/apps/profile-extension/src/build-state.ts, src/apps/profile-extension/src/bridge.ts, tools/profile-builder/src/serve/view.rs, tools/profile-builder/src/serve/sim.rs]
---

It draws what the profile extension's language server tells it, and sends back what the author clicks. The panel is a view in VS Code's right side bar, part of the [profile extension](../../parts/profile-extension.md), which people write profiles in, the files that say what Dual Input syncs in an aircraft. It shows whether Dual Input is in a flight, whether the last save is in the sim, and the tool the author has open.

## Where its contents come from

The [language server](../../parts/profile-extension/language-server.md) is the program behind the extension. It hears from the core, Dual Input's program on the PC, [how things stand in the sim](how-does-the-extension-reach-the-sim.md), works out everything the panel should show, and sends it whole, as one message, whenever it changed. The extension adds only what it knows itself: VS Code's light or dark theme, a profile's text colors, and the files the author changed.

VS Code throws a view's page away when it's hidden, so the page keeps nothing that matters. Each time it loads, it says it's ready and gets the current view again. Until the server has sent one, and after the server stops, the panel says "Not running".

## What's in it

The panel is a column of rounded boxes, which we call islands, top to bottom:

1. **Your changes**, a one-line tile, there only while the author has changed files. It opens pages for submitting them in the islands' place, part of getting and submitting profiles ([profile extension](../../parts/profile-extension.md)).
2. **The status island**, with where the session stands and the profile's build.
3. **The open tool**, if there is one.
4. **An empty island** that fills the rest.
5. **[The recorder](../../parts/profile-extension/recorder.md)**, which records the cockpit and plays it back.
6. **The MCP server**, which [sets up AI tools](how-is-the-mcp-server-set-up.md).

A button in the view's title bar opens [the Sync log](../../parts/profile-extension/sync-log.md), the list of what Dual Input did with each change.

## The status line

It says why the tools below it work or don't:

| Label | Means | What it says |
| --- | --- | --- |
| Not running (gray) | No core answers | "Dual Input isn't running". Start it to use the live tools |
| Version mismatch (amber) | The core and the extension are different releases | Both versions, and which one to update |
| No session (gray) | The core has no session | "Host a session from the EFB app" |
| In a session (blue, pulsing) | The session isn't in a flight yet | "Waiting for the flight to start" |
| In a flight (green) | The tools work | The aircraft's maker and model |
| Mismatching aircraft (amber) | The file the panel is about isn't the session's profile, or a module it imports | The aircraft, and "The loaded aircraft isn't the one this profile is for." |
| No profile (amber) | No profile covers the loaded aircraft | The aircraft's title, and "No profile covers this aircraft." |

The panel is about the open tool's file, or else the profile or module last opened or typed in.

## The build

Under the status line, the status island shows the last build of that file's profile, since a save that built says nothing of whether the sim took it. For a module, it shows the session's profile if that imports the module, and otherwise nothing. The hash is the first 7 digits of the bundle's in the [local folder](what-is-the-local-folder.md), where [a save writes what it built](what-happens-when-an-author-saves-a-profile.md), and never of the one the sim runs.

| When | It shows |
| --- | --- |
| A save is building | "Profile", a spinner, and "Building" |
| Up to 10s after the build, until the sim runs it | "Profile", the spinner in the same place, "Loading", and the time |
| The sim runs it | `Profile 1a2b3c4`, a check, "In the sim", and the time |
| After 10s, the sim still runs another | `Profile 1a2b3c4`, "Not in the sim", the time, and why |
| The build failed | "Profile build failed · 2 errors", a link to VS Code's Problems, and "An older build is in the sim." when it is |
| It was never built | "Profile not built yet" and "Save with Ctrl+S to build it" |
| Outside the session's flight, or for a profile the session doesn't fly | `Profile 1a2b3c4` and the time |

Building and Loading leave the hash out, so the line holds still until the result. The 10s covers a save's way to the sim: up to 2s for the build and about 3s for [the reload](how-does-a-test-session-reload-the-profile.md).

### Why a save isn't in the sim

"Not in the sim" gives the first of these reasons that holds, and turns amber:

1. **The profile doesn't cover the aircraft.** "This profile doesn't cover the aircraft you're flying. Add it to `variants`."
2. **The core can't read it.** "Dual Input can't read this profile:", then the core's first error. The error's line number is left out, since it counts lines of the built bundle rather than of the author's file.
3. **The core and the extension are different builds of one version.** "The running Dual Input and this extension come from different code, though both say 0.2.0."

With none of these, it stays gray and points to Dual Input's log. We give a reason wherever Dual Input knows one, and say what to do only where the author can do something about it.

The case that led to this was an installed 0.2.0 that had started with Windows and answered an extension built from newer code. Every save ended in "Not in the sim", and nothing said why.

The first two reasons need the open text to be what was saved, since the language server checks coverage from the open text's build and the core reports on the open text. Another gap is known: when a crew member saved later and the session flies their bundle, the panel doesn't say so.

## The tools

One tool is open at a time, from a button above a line in the editor or from a command:

| Tool | Opens as | Needs |
| --- | --- | --- |
| [Run](how-does-run-try-one-entry-in-the-sim.md) | "Run" | The session's flight, in a file of its profile |
| [The display picker](how-does-the-display-picker-work.md) | "Pick displays" | The same |
| [The instrument inspector](how-does-the-instrument-inspector-work.md) | "Pick from the cockpit" | The same |
| [Adding the loaded aircraft](how-does-the-extension-add-an-aircraft-to-a-profile.md) | "Add this aircraft" | An aircraft loaded in a flight, with or without a session |

Each has a close button on its title, and Escape closes it too. With none open in the session's flight, in a file of its profile, a hint says where to find Run and the display picker. With a crew in the session and edits not saved yet, a notice says "Unsaved edits run on this PC only. Your crew gets them when you save."

The docs teach Run in [Testing](https://docs.dualinput.app/profile-authors/testing), the display picker in [Displays](https://docs.dualinput.app/profile-authors/displays), and adding an aircraft in [Variants](https://docs.dualinput.app/profile-authors/variants).

## How it looks, and why

- **One view, not one for each tool.** VS Code could give each tool a view of its own, but an author would then switch between them from a menu. In one view we lay them out ourselves, and the recorder stays in sight while Run is open (user, 2026-11-23).
- **Islands on our own background.** VS Code's color shows between them, so our colors look the same in any theme. The panel has a dark and a light palette, drawn with [the kit](../../parts/efb-app/kit.md) that Dual Input's own apps use.
- **Cuts rather than lines.** What divides an island is a 1px gap that shows VS Code's color, as the space between islands does. A line would add one more color.
- **A tool as tall as its content,** so its buttons sit right under what they act on. A long list scrolls once it fills the room. The empty island below keeps the panel's shape. We tried leaving that space bare, and stretching the tool's island to fill it, and both looked odd.

## Working on it

The dev page `profile-extension` draws the real panel, Sync log, and Testing panel inside a copy of VS Code's window, with a scene for each situation, so it can be worked on with no sim. `node tools/screenshots.ts profile-extension` takes a picture of each scene, which the docs use.

- `panel.tsx` lays out the islands, `status-line.tsx` and `build.tsx` hold the words above, and `view.ts` the panel's view types (from which `bridge.ts` takes `ServerView` for what the server sends).
- `buildState` in `build-state.ts` picks the build's state. Its 10s, `LOADING_MS`, is also `LOADING` in the server's `sim.rs`, for AI tools, so change both together.
- In `sim.rs`, `panel_view` makes the view, `view_with_build_of` picks whose build it shows, and `not_loaded` finds why a save isn't in the sim.
- The test `the_views_serve_sends_are_the_extensions_types` writes `serve-views.test.ts`, which TypeScript checks against the extension's types.

## History

- 2026-12-08: The panel showed nothing of the files an author changed, until getting and submitting profiles came to the extension.
- 2026-12-05: A save showed nothing while it built, since the server reported a build only once it was done, and Loading showed the hash.
- 2026-12-04: "Not in the sim" gave no reason.
- 2026-11-28: The panel and the Sync log each had a dev page of their own, `profile-panel` and `sync-log`.
- 2026-11-27: The panel didn't show the build. The status bar gave a save's hash, but not whether the sim ran it. The islands were divided by lines.
- 2026-11-26: Run couldn't be closed, and the display picker closed with a Cancel button. An aircraft no profile covers was called "Mismatching aircraft".
