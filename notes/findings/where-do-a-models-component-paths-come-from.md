---
title: Where do a model's component paths come from?
about: [sim/dev-mode, sim/model-behaviors]
date: 2026-12-04
evidence: measured
seen_on: [MSFS 2024 1.9.24.0 by Dev Mode's window title, MSFS 2024 SDK 1.8.1, asobo_c172sp, bksq-aircraft-baronpro 0.1.1]
code: [experiments/tools/devmode.mjs, experiments/areas/profiles/p24-component-paths.mjs]
---

From the Behaviors window of the sim's [Developer Mode](../../parts/sim/dev-mode.md), and nowhere else we found. The window shows each component's path, and saves a model's whole component tree to a file, which a script can drive with nobody at the sim. No call in the SDK lists components, the files on disk don't hold the whole tree, and a path can't be guessed.

A component is one piece of an aircraft's [model behaviors](../../parts/sim/model-behaviors.md), such as one button, and its path lists the components it sits in, from the outside in: `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON` is the C172 clock's OAT button. A profile, the file that tells Dual Input how to sync an aircraft, needs the path to name the component's own `O:` variable with `O()`, and [SimConnect quietly takes a wrong one](how-does-a-program-reach-one-components-variable.md).

Measured on 2026-12-02 and 2026-12-04, with Developer Mode on, in the C172SP Classic Passengers and the Black Square Baron 58P Professional.

## What the window saves

General → File → Save.. → Behavior (.behavior.xml), in the Behaviors window, saves the selected model's behaviors, compiled:

- **Every component of the model, in one flat list.** Each names its parent by its place in the list, `OwnerID`. Its mouse areas, animations, updates, visibility, materials, and input events each name their component the same way, with their code in a table of strings at the end.
- **The paths come out right.** Rebuilt from `OwnerID`, the C172's flap lever is `HANDLING:HANDLING_LEVER_FLAPS`, as the window's Inspector shows it, and the clock's buttons are `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON` and `…_SELECT_BUTTON`, the paths SimConnect reached.
- **It isn't quite XML.** The string table names each element by a number, such as `<11295986230710394147>`, so an XML parser refuses it. Asobo's files say `Version="2"` and the Baron's `Version="1"`, and both rebuild alike.
- **It's the same every time.** Each model's file came out byte for byte the same in every run, and the C172's interior and clock matched the ones saved by hand.

Inputs (.actiondb), beside it, saves the model's input events as actions, also in XML. Each kind ticked opens a Save As of its own, and the files are written once the last one closes. Each model keeps its own ticks, Behavior off and Inputs on until someone changes them, and Save is grayed while both are off.

An aircraft built the MSFS 2024 way is many models. The C172 Classic's 42, its interior, its exterior, and each attachment, held 655 components and saved in 357s, about 8.5s a model. The Baron's 2 held 1,210, and saved in 34s.

## Why nothing else gives it

We expected an SDK tool or an undocumented call to reach the tree without the window. None did:

- **No call lists components.** The SDK's SimConnect and WASM headers have none, and SimConnect reaches a component only by a path it's given.
- **The window's settings file holds none of it.** `model_behaviors.user.cfg`, which the Behaviors window writes, keeps only its window, options, and flags such as `show_behavior_viewer`.
- **The files on disk don't hold the tree.** The C172 Classic and Asobo's attachment libraries stream, so none of their files is on disk. The Baron's interior is plain XML, with 452 `<Component>` elements and 877 uses of a template, against the 1,051 components its interior's saved file lists, so the templates make more than half of its tree.
- **Guessing fails.** None of 1,333 guessed paths for the clock's OAT button, to three levels deep, reached it, on 2026-12-02.

Two other routes would cover less, and we haven't tried them. Dev Mode's Behavior viewer opens a model's XML from disk, which needs the window too, and works only for an aircraft whose XML is readable, so third-party ones. Expanding a model's templates ourselves, from its XML and the sim's `ModelBehaviorDefs`, would need no sim, but would be a second template engine to keep in step with the sim's, again for third-party aircraft only.

## How a script drives the window

We expected Dev Mode's windows to show nothing but their pixels, and they nearly do:

- **They're drawn into the sim's picture,** with Dear ImGui. Windows' UI Automation finds nothing inside the sim's window, and the debugger the sim's panels answer on lists no Dev Mode page.
- **The picture can be read with the sim covered.** `PrintWindow` reads it, Dev Mode included, without bringing the sim to the front.
- **Clicks and typing can be posted to it.** Mouse and character messages posted to the sim's window reach Dev Mode while another window covers the sim. With the sim in front and the cursor over it, Dev Mode follows the real cursor, and a posted click lands where the cursor is. A submenu opens when the pointer rests on it, and a click on it closes it again.
- **A Dev Mode window dragged outside the sim's is a window of its own,** with the same title. The Aircraft Selector was found off the screen, where an earlier layout had left it, and `PrintWindow` still read it there, and posted clicks in it loaded the C172 into the Baron's flight.
- **Windows' own text recognition reads the menus** well enough to click them by name, in about 100ms, but garbles long file names, reading `classic` as `c1assic` and `.xml` as `.xm1`.
- **The Save As dialog is Windows' own.** It opens on the folder and name of the last save rather than a default, and never took the focus from the window in front: 100 of 100 samples over 20s of saving found that window still there. It shows for about a second a model, where the sim's window is.
- **The window opens on the object it last showed,** which may be anything in the scenery, such as a windmill. Its list names each object by its `A:TITLE`, and its filter matches the title, not the `(User)` after it.

`experiments/tools/devmode.mjs` does all of this. Its `export <folder>` saves each model as `NN.behavior.xml`, with `NN.png`, a picture of the model's entry in the list, and `NN.txt`, each component's path with the code that touches it. It needs Developer Mode on, a flight loaded, and the sim behind another window. So an agent finds a path by exporting the aircraft and searching the files.

Untried: Ctrl+G, which the Inspector says shows the interaction under the cursor, and the Console's Log To File.

## Where the runs are

The guessed paths are p24's, `experiments/areas/profiles/p24-component-paths.mjs`, and its runs are in `results/` there.
