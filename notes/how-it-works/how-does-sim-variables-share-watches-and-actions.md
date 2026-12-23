---
title: How does sim-variables share watches and actions?
about: [architecture/core, sync/state-sync]
date: 2026-12-04
code: [src/platform/sim-variables/src/lib.rs, src/platform/sim-variables/src/watches.rs, src/platform/sim-variables/src/actions.rs, src/platform/sim-variables/src/panels.rs]
---

It watches each thing in the sim once, however many features of Dual Input ask for it, and hands every one of them the readings. Whatever they set or fire goes out through it too, in the order they gave. `sim-variables` is the part of [the core](../../parts/architecture/core.md), Dual Input's program on each pilot's PC, that reads the sim's variables, hears its events, and sets or fires them, all by the names a profile uses, such as `L('BATTERY')`.

Two features use it today. [State sync](../../parts/sync/state-sync.md) keeps the crew's switches the same, and `authoring` serves [the extension that profiles are written in](how-does-the-extension-reach-the-sim.md). A feature gives a name and never sees how it's reached. [How does state sync reach the sim?](how-does-state-sync-reach-the-sim.md) has the route for each kind of name, and [What can a profile name?](what-can-a-profile-name.md) has the names.

## What a feature asks

| Call | What it does |
| --- | --- |
| `cx.variables().watch(names)` | Watches the names, and returns a handle for the watch |
| `cx.variables().act(actions)` | Sets variables and fires events, in the order given |
| `cx.variables().end(watch)` | Stops handing on that watch's readings |

What a watch gets reaches the feature's `on_variables` handler, with the handle and the name's place in the list. It's a value read, an event fired, or an error in words if the name can't be read.

For each name, a feature says whether it wants the value or each time it fires. That matters for an [input event](../../parts/sim/input-events.md), which can be read either way. Its first reading only says where the control stands, so a feature counting firings doesn't get it.

## One watch for each thing

Two names share a watch when the sim reads the same thing for both. `L('X')` and `L('X', 'Number')` do, since `Number` is the unit when none is given. The same variable in two units is two watches. For a value inside a gauge, the instrument, the path, whether it's text, and its fallback must all match.

`sim-variables` keeps each watch's last reading, or its error, and gives it at once to a feature that starts watching later. SimConnect, the sim's interface for outside programs, reports a watched variable only when it changes. So without the kept reading, a feature that starts watching late, as after [a save reloads the profile](how-does-a-test-session-reload-the-profile.md), wouldn't know where a switch stands until someone moved it.

Each variable is a request of its own to SimConnect, so a name the sim refuses fails alone.

Key events wouldn't work without the sharing. The sim service, the part of the core that `sim-variables` reaches SimConnect through, keeps one handle for each key event a feature listens to. A second listen for the same event silently takes the first one's place, and the first never hears it again (`listen_for` in `src/platform/sim-service/src/calls.rs`). Code that listens there directly has to look out for this itself.

## When a watch ends

A feature's watch lasts until the feature ends it, as state sync does when its profile unloads.

The sim's side lasts one flight. The connection to the sim opens when it's first needed, and closes as this pilot leaves the session's flight. Every watch in the sim goes with it, and so do the kept readings. A feature's watch that hasn't ended is made again in the next flight.

Within a flight, no SimConnect watch is taken back from the sim. Our SimConnect client has no call for that, and after a lost connection it repeats every call that set the connection up. So a variable, key event, or input event an author types and then deletes stays watched in the sim until the flight ends (panel watches do stop once their last watcher ends, and a gauge watch forgets its kept reading then). We haven't measured what many of those cost.

## One sender for every action

Outside a flight, actions do nothing. In one, events and presets that follow each other are grouped and handed to `Events`, a routine of Dual Input's module inside the sim, which runs them [as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md) in their order. A variable goes out through SimConnect instead, and ends the group before it.

Only `sim-variables` hands groups to `Events`, whichever feature asked. The core keeps a feed count for each sender and rewrites each sender's latest group every 200ms to show it's still running, while the module checks one count for the routine's slot to tell a new group from a repeat. If two features each fed the routine, their differing counts would make every rewrite look new, and a toggle would fire again and again.

## The scripts in the cockpit's panels

`H:` events and values inside a gauge are read by two scripts that run in the cockpit's panels, `h-events` and `instrument-reads`. Each runs only while some feature watches a name it serves. When such a name comes or goes, `sim-variables` tells [`clients`](../../parts/architecture/core/clients.md), the crate that [gives panels their scripts](how-does-a-cockpit-panel-get-its-panel-modules.md), that its rules changed. So a gauge's value typed into a profile in flight is read without a reload.

- `h-events` runs in [one panel only](../decisions/why-does-one-panel-hear-every-h-event.md).
- `instrument-reads` runs in each panel that holds a watched gauge. It's started for every gauge in that panel but reads only the paths some feature watches. So a second gauge there can be added later without restarting it.

## Why it keeps its own time

These routes were state sync's first, and state sync had also decided when each piece starts, answers, and ends. [What the move would have broken](../changes/2026-11-23-reaching-the-sim-moved-to-sim-variables.md) has what we found on 2026-11-22. Two of those lifetimes are `sim-variables`' own now:

- **Its connection follows the flight, not the profile.** State sync's ended as a profile unloaded. With several features sharing the connection, one feature's unload can't be what ends it, and with nothing to end it, the routine would have run on after the session.
- **Its scripts' rules wait for the features.** Which panels need a script depends on what features watch, and they say so only as they handle the profile's load. So `clients` answers the panels once every feature has handled it.

It also has its own types for watches and actions, so using it doesn't bring in the sync engine and its script sandbox.

## In the code

- `lib.rs` has the calls, the flight's start and end (`set_flight`), and what the sim brings (`on_sim`).
- `watches.rs` shares the watches. Its `Source` decides whether two names are one.
- `actions.rs` groups the actions.
- `panels.rs` has the two scripts' rules, and the scripts are in `src/platform/sim-variables/panel/src/`.

It registers after the session, whose flight it follows, and before every feature that uses it. The bench's `authoring` scenario checks that state sync and `authoring` each get their readings, and that two presets in a row each fire once.

## History

- 2026-12-04: Gauge watches matched on instrument, path, and whether it's text, with no fallback.
- 2026-11-27: A `K:` event went through SimConnect, so it ended a group as a variable does, and the routine was named `HtmlAndInputEvents`.
- 2026-11-23: State sync held the routes itself, and no other feature could use them.
