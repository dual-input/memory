---
name: The sim
also: [MSFS, simulator]
date: 2026-12-18
---

The sim is Microsoft Flight Simulator 2024, often shortened to MSFS 2024.

Dual Input has to see what a pilot does in one sim and do the same in the other. These notes say how the sim behaves when we try that. Its documentation leaves gaps, and some of its functions didn't work as described, so most of what's here was measured. What's particular to one aircraft is under [aircraft](aircraft.md).

## Ways in and out

- [SimConnect](sim/simconnect.md): the sim's interface for outside programs. It reads most values and sets variables.
- [Calculator code](sim/calculator-code.md): the sim's own scripting language, which Dual Input runs from a module inside the sim.
- [CommBus](sim/commbus.md): the sim's message channel between an aircraft's code, its pages, and outside programs, where our pages find Dual Input's core.

[How does state sync reach the sim?](../notes/how-it-works/how-does-state-sync-reach-the-sim.md) shows which one is used for what, and what small scripts in the cockpit's panels do besides.

## Ways a control can be named

- [Input events](sim/input-events.md), `B:`: an aircraft's own names for its switches and knobs.
- [Key events](sim/key-events.md), `K:`: the sim's standard commands, such as "toggle the beacon".
- [HTML events](sim/html-events.md), `H:`: messages to the cockpit's panels.
- [Variables](sim/variables.md), `A:`, `L:`, `Z:`, `O:`, and `I:`: the values the sim and the aircraft keep, each kind belonging to something different.

## How a cockpit is built

- [Model behaviors](sim/model-behaviors.md): the code behind each button and switch, made of components and mostly built from Asobo's templates.
- [Developer Mode](sim/dev-mode.md): the sim's tools for the people who make aircraft, whose Behaviors window shows a cockpit's components.

## Its pages

- [Pages](sim/pages.md): every screen the sim draws with HTML, from its menu to a cockpit's instruments, and what each can reach.
- [Coherent GT](sim/coherent-gt.md): the browser engine those pages run in, which draws a page unlike any browser.
- [The EFB](sim/efb.md): the tablet in every flight, and what an app on it gets.
- [The menu](sim/menu.md): the main menu and the world map, which code in the menu's page can drive.
- [In-game panels](sim/in-game-panels.md): the windows the toolbar opens over a flight, such as Dual Input's banner.

## What else it does

- [Loading](sim/loading.md): what happens between choosing a flight and flying it.
- [Freezing](sim/freezing.md): how a program holds an aircraft still, and what the sim goes on computing in it.
- [Autopilot](sim/autopilot.md): it keeps flying even when Dual Input holds the aircraft still.
- [Time and pause](sim/time-and-pause.md): the sim's pauses, its simulation rate, and its time of day and date.
- [Packages](sim/packages.md): how its content is installed, and where an aircraft's files and version are.
- [Seats](sim/seats.md): the objects it places at an aircraft's seats, where a pilot's avatar sits.
- [The pilot's avatar](sim/avatar.md): the character the sim keeps for a pilot, in the seat or on foot.
- [Objects](sim/objects.md): the people, vehicles, and other things a program can add and move, such as Dual Input's figures.
- [The camera](sim/camera.md): what a pilot sees through, which Dual Input reads and doesn't move.
- [How soon does a write show in the cockpit?](../notes/findings/how-soon-does-a-write-show-in-the-cockpit.md)
- [Why does a picture of the sim read too bright?](../notes/findings/why-does-a-picture-of-the-sim-read-too-bright.md) The sim's HDR, which a probe that reads colors needs off.
- [Why won't Steam start the sim after it closes?](../notes/findings/why-wont-steam-start-the-sim-after-it-closes.md) A program the sim started outlived it.
- [Can a program take a picture of the sim's window?](../notes/findings/can-a-program-take-a-picture-of-the-sims-window.md) Yes, and it can show what shouldn't be made public.

Most measurements were made from September to December 2026, many of them on version 12.2.282174.999. A sim update can change any of this, so check the date in a note before relying on it.
