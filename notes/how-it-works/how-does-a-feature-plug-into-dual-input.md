---
title: How does a feature plug into Dual Input?
about: [architecture/code-layout]
date: 2026-11-27
code: [src/apps/core/src/main.rs, src/apps/core/Cargo.toml, src/platform/kernel/src/registry.rs, src/platform/clients/src/hooks.rs, src/platform/session/src/lib.rs, src/platform/network/src/hooks.rs, src/platform/cockpit-stream/src/hooks.rs, src/platform/core-helper-service/src/hooks.rs, src/platform/sim-service/src/calls.rs, src/platform/sim-variables/src/lib.rs, src/platform/tape/src/lib.rs, src/sim-package/pages/parts.ts, src/features]
---

Through one function, `register`, which the core calls once as it starts, and in which the feature says everything it wants to hear and offer. A feature is one thing a pilot gets, such as shared ATC. The core is the Dual Input program that runs a session on each pilot's PC. It's a list of these `register` functions, first the platform's, the services that all features share, then each feature's.

A feature can also have parts outside the core: tabs in our app on the cockpit's tablet, scripts in the cockpit's screens, and work that runs in every frame of the sim.

## One that's there

This is the `register` of go-to, the feature behind the Join button, which loads the crew's aircraft where they are. Most of its `on` lines are left out:

```rust
// src/features/go-to/core/src/lib.rs
pub fn register(r: &mut Registry) {
    let mut me = r.unit::<GoTo>(NAME);
    me.session_key(SPOT)                    // a value the whole crew agrees on: where the aircraft is
        .on_sim(GoTo::on_sim)               // answers from the sim
        .command(JOIN, join::start)         // the button was pressed
        .client_state(NAME, GoTo::slice);   // what the button shows
    me.on::<SimChanged>(GoTo::sim_changed)  // news from the platform
        .on::<ControlPassed>(|me, _: &ControlPassed, cx| me.changed(cx));
        // and six more
}
```

`r.unit::<GoTo>(NAME)` adds the feature, with its state, a `GoTo`, starting as `GoTo::default()`. The code calls it a unit, as it does each service of the platform. Everything else is registered on what that returns. Each function handed over is a handler: the core calls it when that thing happens.

Registering a name, a number, or a setting that's already taken stops the core as it starts, with a message that names it.

## What it can register

`on` and `guard` are always there. The rest come from Rust traits that have to be imported, such as `use clients::ClientsUnit`. The comments on each call say exactly what it takes.

### To hear what happens

| Call | What it's for | For example |
| --- | --- | --- |
| `on::<M>` | A [moment](what-does-the-kernel-give-a-units-handler.md#moments), news from the platform | Take-control plays a sound at `ControlPassed` |
| `on_sim` | [Answers to what it asked the sim](how-does-a-feature-call-the-sim.md) | Go-to reads where the aircraft is |
| `ends_with_profile` | Ending its work in the sim when the profile, the file that says what to sync in an aircraft, unloads | Avatars' figures go when the profile does |
| `on_variables` | [Answers for the names a profile uses](how-does-sim-variables-share-watches-and-actions.md) | State sync hears that a switch moved |
| `guard::<R>` | [Refusing a request](../decisions/why-does-a-feature-reach-another-only-through-the-platform.md#what-a-guard-is), with a reason the pilot sees | State sync holds Ready back until the aircraft has settled |

### For its screens

| Call | What it's for | For example |
| --- | --- | --- |
| `client_state` | [What its screens show](how-does-a-unit-reach-the-cores-clients.md#slices-of-client-state), sent again when it changes | Go-to says whether Join works now, and why not |
| `command` | [Something a screen asks it to do](how-does-a-unit-reach-the-cores-clients.md#commands), answered with done or an error | `JOIN` |
| `client_state_for`, `command_from` | The same two, for each connected program apart | Authoring gives each VS Code window its own values |
| `client_messages` | [Messages with no answer](how-does-a-unit-reach-the-cores-clients.md#messages-to-and-from-a-client) | Pointer sync's script sends each press on a display |
| `panel_module` | [Which cockpit panels load its script](how-does-a-cockpit-panel-get-its-panel-modules.md) | Pointer sync picks those with a display the profile names |
| `setting` | [A setting](how-are-the-pilots-settings-kept.md), kept on this PC, with its label and default | Take-control's key |

`one_panel_module` loads a script into one panel at a time. Only the platform's `sim-variables` uses it today.

### For the crew's PCs

| Call | What it's for | For example |
| --- | --- | --- |
| `session_key` | [A value the crew's PCs agree on](how-do-the-cores-agree-on-the-sessions-state.md#how-a-feature-adds-one), which a late joiner gets too | The rate the sim runs at |
| `role_key` | A role one pilot holds, with a switch to claim it | [Who shares their traffic](how-does-a-pilot-become-the-traffic-or-atc-host.md) |
| `match_item` | Something [preflight compares](what-does-the-match-check-compare.md) between the PCs | The time of day in each sim |
| `channel` | [Messages of its own](what-channels-carry-a-session.md#sending-and-receiving), such as a stream of positions | Flight model sends how the aircraft moves |
| `cockpit_kind` | Cockpit changes, which arrive [in one order with everyone else's](how-does-the-cockpit-stream-keep-order.md) | State sync's switches and pointer sync's presses |
| `catch_up_step` | What a pilot who joins late [has to be brought up to](how-does-a-catch-up-run.md) | State sync, the only one |
| `taped` | Putting one of its channels in [a recording of a flight](how-does-the-recorder-play-a-recording-back.md) that a profile's author makes, and hearing it again at playback | Flight model, the only one |

To choose among them: a value that stays true until someone changes it is a session key, a cockpit change that must keep its place among others is a cockpit kind, and anything else goes on a channel.

### For the keyboard, the mouse, and sound

The core helper, a small program of ours that the core starts, [does these](what-crosses-the-core-helpers-pipe.md).

| Call | What it's for | For example |
| --- | --- | --- |
| `binding`, `next_press` | A key or a hardware button, and the next one pressed, to set it | Taking control |
| `sound` | A short sound | Take-control's two |
| `mouse` | The mouse's movements | Avatars, for where a pilot points |
| `capture`, `stream` | Sound taken from another program, such as the pilot's ATC app, and sound played as it arrives | Shared ATC |

Each is off until the feature turns it on from a handler, for instance with `core_helper_service::watch` at the start of a session. `binding`, `next_press`, `mouse`, `capture`, and `stream` also take a line such as "Your take-control key isn't working", which the pilot sees if the helper fails.

### Without registering

[A notification](how-does-a-unit-reach-the-cores-clients.md#notifications) needs no line in `register`. Any handler can call `clients::notify`.

## What a handler may do

A handler gets three things: the feature's own state, to change, what happened, and `cx`, for everything else. This one is take-control's, much shortened:

```rust
fn passed(me: &mut TakeControl, passed: &ControlPassed, cx: &mut Cx) {
    let session = cx.read::<Session>();                       // read the platform's state
    let name = session.name_of(&passed.after.pf);
    core_helper_service::play(cx, CONTROL_PASSED);            // ask a service for something
    clients::notify(cx, PASS, Notification::new(/* … */));
}
```

- **It reads the platform's state** with `cx.read`: `Session` for who's in and who flies, `Network` for whose connection is up, `Profiles` for the aircraft's profile, `Clients` for settings, and `SimAwareness` for what the sim is doing. It can't read another feature's.
- **It asks for things to be done:** a call to the sim with `cx.sim()`, a message with `network::send` or `cx.cockpit().send`, a new value for a session key with `cx.ask(WriteKeys::one(KEY, &value))`.
- **It never waits.** It may not read a file, the clock, or the network, or draw a random number by itself. [It asks for a timer or a job](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md), and the answer comes to another handler. Until a handler returns, no other one runs, so a slow one holds up everything.
- **It checks who sent a message.** The network says which pilot it came from. Whether that pilot may send it, for example because they're the one flying, is for the handler to decide.

Two things catch people out:

- **A refused `cx.ask` says nothing.** To react to a refusal, look at `cx.verdict` first, [as take-control does](how-does-a-pilot-take-control.md).
- **What `client_state` and `panel_module` call can't read `Clients`,** since the crate that holds it is running them, and the core would crash. A feature that shows a setting keeps its own copy, from the moment `SettingChanged`.

## Its parts outside the core

Each is a folder beside `core/` in the feature's own. All are optional, and [what each may use](what-may-each-part-of-our-code-use.md#a-features-parts) differs.

| Folder | What it is | How it talks to the feature's core |
| --- | --- | --- |
| `efb/` | [Its part of the EFB app](how-does-a-feature-show-itself-in-the-efb-app.md#a-part), our app on the cockpit's tablet: a tab, settings, or a button | Shows its `client_state`, and sends its commands |
| `panel/` | A script in the cockpit's own screens, [loaded by the panel bridge](how-does-a-cockpit-panel-get-its-panel-modules.md) | Messages, through `client_messages` and `clients::send` |
| `routines/` | [A routine](how-does-our-module-run-a-features-routine.md), work that has to run in every frame of the sim ([why](../decisions/why-does-a-features-work-in-the-sim-run-as-a-routine.md)) | `cx.module()` sends it data, and its reports come to `on_sim` |
| `desktop/` | A part of the tray app's window | No feature has one yet |

Only avatars has more: `figure/` and `outfit/`, 3D models for the sim.

## Adding one

1. **Make the folder,** `src/features/<name>/core/`, with a `Cargo.toml` and `src/lib.rs`. Cargo finds it by itself. In its `Cargo.toml`, set `[lints]` to `workspace = true`, or [the checks on handlers](what-may-each-part-of-our-code-use.md#code-on-the-cores-loop) don't run.
2. **Put its messages in `src/engines/messages/src/<name>.rs`,** with a `pub mod` line in `lib.rs` there: its name, commands, and `client_state`, and any session keys, match items, channels, and cockpit kinds. Each of those four carries a number, which no other of its sort may have.
3. **Add its `register` to `UNITS`** in `src/apps/core/src/main.rs`, after the platform's, and the crate to the `Cargo.toml` there.
4. **Name its other parts where they're put together:**

   | It has | Add it to |
   | --- | --- |
   | `efb/` | `PARTS` in `src/sim-package/pages/parts.ts`, in the order the tabs show |
   | `routines/` | The list in `src/sim-package/routines/src/lib.rs`, and the `Cargo.toml` there ([the steps](how-does-our-module-run-a-features-routine.md#adding-one)) |
   | `panel/` | Nothing. The build takes every `.ts` file directly in the folder, and `panel_module` names it |
   | A block in profiles | A file in `src/engines/profile-engine/src/features/`, the lines that the comment in `features.rs` lists, and its place in `LAYOUT` in `blocks.rs` |

5. **Give any name the sim can see a kind,** from [the list of them](what-names-does-dual-input-share-with-the-sim.md).
6. **Run `node tools/check.ts`.** It fails if the feature uses something it may not.

No other code should have to name it. [Deleting a feature](where-does-each-piece-of-our-code-live.md#deleting-a-feature) undoes the same lines.

Three features are named in more places than these. The banner, which shows notifications over the sim, reads state sync's `client_state` in `src/sim-package/pages/banner.tsx`, for a line of its preflight list. The program inside our VS Code extension, `tools/profile-builder`, uses authoring's messages and state sync's. And the build of our package, with the tools for the figure and the seats, names avatars and its 3D models. Tests, the bench, and the made-up data that shows our pages in a browser name features too.

## In the code

`register` in `src/features/<name>/core/src/lib.rs` is the place to start reading any feature. Go-to's and take-control's are short, and state sync's shows the calls for the cockpit. The calls above are in each platform crate's `hooks.rs`, or its `lib.rs`. For the sim's, they're in `src/platform/sim-service/src/calls.rs`.

## History

- 2026-11-27: `client_state` and `command` were the same for every connected program. `client_state_for` and `command_from` came with authoring, whose VS Code windows each watch something else.
