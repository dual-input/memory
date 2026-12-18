---
title: How does a cockpit panel get its panel modules?
about: [architecture/core/clients]
date: 2026-11-22
code: [src/platform/clients/src/panels.rs, src/platform/clients/src/sockets.rs, src/platform/clients/src/hooks.rs, src/platform/panel-bridge/src/bridge.ts]
---

The core answers each cockpit panel's `hello`, once the aircraft's profile has loaded, with the panel modules that panel runs. A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in, and a panel module is a feature's code that runs in one, such as pointer sync's, which plays the other pilot's touches on a display. Each module has a rule that picks, given the loaded profile, which of a panel's instruments it serves. The `clients` crate in the core does the answering, in `src/platform/clients/src/panels.rs`, and the panel bridge, our code in each panel, loads what it's told ([how the bridge gets there](how-does-our-vcockpit-js-load-the-panel-bridge.md)).

## What a panel says

A panel connects only while a session runs ([how it finds the core](how-does-a-page-in-the-sim-find-and-join-the-core.md)). Its `hello` names:

- **The panel,** as the sim's `globalPanelData.sName` gives it, such as `VCockpit66`.
- **Its instruments' keys.** A key is the instrument's identifier, or its tag's name where it has none, then `|` and the query of its `url` attribute where it has one, as FS Copilot's `Channel.keyFor` joins them (`keyFor` in `src/platform/panel-bridge/src/bridge.ts`). The query is what tells the A220's two `CTP`s apart, and the Baron 58P's two `WasmInstrument`s. A profile's `displays` names instruments by these keys.

## What the core answers

Once the profile has loaded and every unit of the core has handled the load, `clients` answers each panel. It waits for the other units so each module's rule sees what each feature registered as it loaded, since the rules of `sim-variables`, the shared crate state sync reaches the sim through, ask what features watch. A panel whose `hello` comes later is answered as it arrives. The answer is one of:

- **`load`**, naming each module whose rule picks any of the panel's instruments, and the instruments it picked. The bridge loads each from its own file.
- **`none`**, when no rule picks anything. The panel closes its socket, and stays closed until the core recalls every panel, restarts, or the session ends.

## When the answer changes

A feature tells `clients` when one of its modules' rules changes (`panel_rules_changed`), and the profile unloading does the same. Either way `clients` answers each panel running a module again, with only the change: `load` for the modules it gains, then `stop` for those it loses, in that order. A module a panel keeps runs on with the instruments it started with. So a module whose rule reads no profile, as the profile extension's `outline` doesn't, carries on through a test session's reload of the profile. A panel left with no module closes its socket, and is answered afresh when it next joins.

A panel told `none` has no socket to answer on, so a feature that wants every panel back asks the core to raise its announcement's `panels` count, as the profile extension does as its server connects.

## A module for one panel at a time

A module registered with `one_panel_module`, in `src/platform/clients/src/hooks.rs`, goes only to the first panel answered whose instruments its rule picks, and no other panel gets it while that panel's socket is open. `sim-variables`' `h-events`, which listens for the `H:` events the sim sends every panel, is the one such module, so each event is heard once ([why](../decisions/why-does-one-panel-hear-every-h-event.md)).

It follows its panel through a reload. A page's old socket can stay open after the page reloads, so when a `hello` names a panel that another socket holds, `hello` in `sockets.rs` closes the old socket before the panel is answered, and the new socket gets the module back. That rests on a reloaded panel keeping its name, which nobody has checked ([the item](../items/does-a-reloaded-panel-keep-its-name.md)).

A panel's name decides a replacement, not its instruments' keys, since two of the 58P's panels each hold an instrument of one key ([how the sim names panels](../findings/how-does-the-sim-name-a-cockpit-panel.md)).

## A panel that never comes

If no cockpit panel has said `hello` when the profile loads, and any module says the loaded profile names something it serves, `clients` waits 10s and then raises trouble: "Cockpit screens aren't syncing", since our panel bridge didn't load, and another add-on's `VCockpit.js` is the likeliest cause. A profile no module needs a panel for waits for none, since an aircraft can have no cockpit panels at all. The first panel's `hello` clears the notification.

## What features can read

`clients` gives features each open panel's name and its instruments' keys (`cockpit_panels` in `src/platform/clients/src/lib.rs`), which the profile extension's display picker lists. A feature can send a `unit` message to every panel running one of its modules, or to one panel by its socket.

## On the bench

In stage 5, on 2026-10-22, 20 fake panels were answered 31ms after the profile loaded, against a budget of 1s (`experiments/areas/core/results/2026-10-22-stage-5-budgets.txt`).
