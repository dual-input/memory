---
name: Developer Mode
also: [Dev Mode, Behaviors window, behaviors debugger, Inspector, Aircraft Selector, behavior.xml, actiondb, Dear ImGui, devmode.mjs]
date: 2026-12-17
code: [experiments/tools/devmode.mjs]
---

Developer Mode, or Dev Mode, is the set of tools the sim has built in for the people who make aircraft and scenery. It's turned on in the sim's settings, and adds a menu bar and windows on top of the sim's picture. Dual Input uses one of them, the Behaviors window, to find the parts of a cockpit that a profile, the file that tells Dual Input how to sync an aircraft, names directly.

## The Behaviors window

The Behaviors window, under Tools, shows an aircraft's [model behaviors](model-behaviors.md), the code behind each button and switch, which is built of components and mostly from Asobo's templates. It's also called the behaviors debugger.

- **Its Inspector** shows each component's path, such as `CLOCK_DIGITAL_01:INSTRUMENT_CLOCK_OAT_BUTTON` for the C172 clock's OAT button, and the code of its animations, updates, and clicks. A profile's `O()` names a component's own variable by that path, and Dual Input's own messages tell a profile's author to copy it from here.
- **Its Save** writes a model's whole component tree to a file, which is how an agent finds a path without searching the window by hand.

[Where do a model's component paths come from?](../../notes/findings/where-do-a-models-component-paths-come-from.md) says what the window saves, why nothing else gives the same, and how an agent drives it with nobody at the sim.

## Other windows

- **The Aircraft Selector** loads another aircraft into the flight that's running.

## Driving it from a script

`experiments/tools/devmode.mjs` reads Dev Mode's windows and clicks and types in them, with the sim behind another window. Its `export <folder>` saves every model of the aircraft that's loaded. It needs Dev Mode on and a flight loaded.

## Building a package in a running sim

- [What does Build and Mount reload without a restart?](../../notes/findings/what-does-build-and-mount-reload-without-a-restart.md) A package's module, its models, and a toolbar script, in about a minute.
- [How does a package ship a texture of its own?](../../notes/findings/how-does-a-package-ship-a-texture-of-its-own.md) Build and Mount left our PNG out.

## Where else it shows up

- [How does a program reach one component's variable?](../../notes/findings/how-does-a-program-reach-one-components-variable.md) The paths found here, and how Dual Input checks the ones a profile names.
- [Can a write play a button's press and click?](../../notes/findings/can-a-write-play-a-buttons-press-and-click.md) The Inspector showed how a push button plays both.
- [Write Find variables and events](../../notes/items/write-find-variables-and-events.md): the docs page that will show authors how to use the window.
