---
title: How does a unit reach the core's clients?
about: [architecture/core/clients]
date: 2026-11-27
code: [src/platform/clients/src/hooks.rs, src/platform/clients/src/state.rs, src/platform/clients/src/lib.rs, src/platform/clients/src/apps.rs, src/platform/clients/src/sockets.rs]
---

Through the clients crate, in four ways: slices of its state, which the crate sends on a timer to the clients that show them; commands the clients send it by name; `unit` messages to and from a client; and notifications. The core is the Dual Input program on each pilot's PC, and a unit is one crate of it, with its state and its handlers ([what the kernel gives a handler](what-does-the-kernel-give-a-units-handler.md)). Its clients are the programs on the same PC that connect to it, such as the EFB app and every cockpit panel, over [one protocol](how-does-a-client-talk-to-the-core.md). The clients crate, `clients`, holds that protocol, so no other unit touches a socket.

A unit registers what it offers as it registers itself, through the hooks in `src/platform/clients/src/hooks.rs`. The clients crate has to be registered before every unit that uses it.

```rust
// a sketch
me.client_state("take-control", |me: &TakeControl, view: &View| me.slice(view)); // a slice, built each round
me.command("take-control.request", TakeControl::request);                         // a command, called by name
clients::send(cx, To::Component("menu-script".into()), "sim-service", &body);     // a message to clients
clients::notify(cx, "no-input", Notification::new(Level::Warning, text, landing)); // a notification
```

[How a feature shows itself in the EFB app](how-does-a-feature-show-itself-in-the-efb-app.md) says how the EFB app's pages use these slices and commands.

## Slices of client state

A unit registers a slice with `client_state`, by a name and a view: a function that builds the slice's value from the unit's own state and the rest of the platform's. A client says which slices it shows in its `watch`.

- **Every 50ms while any client is connected,** a round of the clients crate's timer builds each slice some client watches, and sends each client the slices whose value, as JSON text, differs from what it last sent that client (`send_slices` in `src/platform/clients/src/state.rs`). A slice shared by many clients is built once a round. The timer stops when the last socket closes.
- **A client that starts watching a slice gets it at once,** without waiting for the round.
- **A slice no unit registered,** such as a deleted feature's, is never built, so a client watching it gets nothing.
- **A slice built for each client:** a unit can register one with `client_state_for`, whose view also takes the client's socket. It's built once a round for each client watching it, and each client gets only its own. The `authoring` feature, which serves the profile extension, uses it so each of its clients gets its own values and runs, and none receives another's. This came in stage 22o, on 2026-11-27.

A view runs inside the clients crate's own handler, so it can't read the clients crate's state: a unit that shows a setting keeps its own copy of it, from the moment that says a setting changed.

**Why a timer.** It bounds the work however many inputs arrive, since a slice is built at most 20 times a second whatever changes it, and no unit has to mark what changed. On the bench, a slice that changed 100 times a second reached each of 20 fake cockpit panels at most 20.7 times a second, and the slowest input of that run took 296µs (core log, 2026-10-22, on stage 5; `experiments/areas/core/results/2026-10-22-stage-5-budgets.txt`).

The clients crate builds four slices of its own: `notifications` ([below](#notifications)), `settings` ([the settings](how-are-the-pilots-settings-kept.md)), `banner` ([below](#notifications)), and `core`, with the core's version, its message crate's hash, and, for first-time setup, the Windows username. The core reads the username only while setup isn't done, so a later recording never holds it.

## Commands

A unit registers a command with `command`, by name, and any client can send it. `command_from` does the same, and also hands the handler who sent it, for a unit that serves only some clients, as `authoring` serves only the profile extension.

The clients crate's handler reads the command's name, and calls the registered handler through the kernel once its own handler returns. The arguments are read into the command's own type first: arguments that don't read are answered with an error, and the handler never runs. Otherwise the client is answered "taken" when the handler returns `Ok`, and with its error when it doesn't. A name no unit registered is answered `unknown`.

The clients crate takes four commands itself (`command` in `src/platform/clients/src/sockets.rs`, and `src/platform/clients/src/apps.rs`):

| Command | Does |
| --- | --- |
| `clients.set-setting` | Changes a setting ([the settings](how-are-the-pilots-settings-kept.md)) |
| `clients.notification-clicked` | For a click on a notification outside its action: orders the EFB app, by a `unit` message, to open the EFB onto our app where the click's card said to land |
| `clients.open-discord` | Opens our Discord, in the pilot's Discord app if they have it and otherwise in their browser. The link is the core's, since any add-on's page in the sim can send a command |
| `clients.page-error` | Writes an error in a page's own code to the core's log, since a page's console goes with the sim and the log is what a bug report brings us |

## Messages to and from a client

A `unit` message carries a unit's name and a body of that unit's own. `clients::send` puts one out to one of three kinds of target (`To` in `src/platform/clients/src/lib.rs`):

- **every client of a component,** such as every menu script;
- **every cockpit panel that loaded a panel module,** by the module's name;
- **one client,** by its socket, as a feature reaches only the panels that serve one display.

The client hands the body to whatever registered the unit's name there: a panel module, or a part of an app. The other way, a unit registers with `client_messages` the `unit` messages clients send it by name, and its handler gets the body and who sent it. A body that doesn't read is logged and dropped, as is a message to a name no unit registered.

Unlike a slice, a message goes once, so a client that connects later never gets it. A menu script that reconnects never gets a request the sim service sent before it.

## Notifications

A unit raises a notification with `clients::notify`, and clears it with `clients::clear_notification`. A notification carries:

- **an ID of its unit's own:** the clients crate puts the unit's name in front, so no two units' IDs meet. Raising one under an ID already up changes it.
- **its text,** in its feature's own words, and optionally a line under it, the pilot it's about, and a list of things it counts, such as the controls that couldn't sync;
- **a level:** information, a warning, or trouble, which costs the pilot a feature;
- **an action,** if it has one: the command a click on it sends;
- **a landing:** where a click outside its action lands in the EFB app, which the raising unit knows;
- **whether it's shown once** rather than held while its cause lasts. A one-time notification's card stays 6s, and the clients crate takes it out of the slice 10s after it was raised, checked on its 2s tick, so up to 12s. A page that reconnects within a moment still shows it, and one that opens later, as the banner's does at the next flight, doesn't show old news.

Every notification up is in the slice `notifications`. A second slice of the clients crate's, `banner`, is `true` while a banner page's socket is open. A closed panel's page is gone while its socket stays open, so it's the clients crate's close of that socket, 8s after its last message, that says the banner has gone, and the EFB app's code opens the banner again until the slice is `true`. Where each notification shows, on the banner's cards and in the EFB app's header, is the EFB app's.

## The moments it raises

The clients crate sits below most of the platform, the core's shared crates, so it can't call the crates above it. It tells them through moments, events that any unit can listen to (`src/platform/clients/src/lib.rs`):

| Moment | Raised when | Who listens today |
| --- | --- | --- |
| `ClientJoined` | A client's `hello` arrives, with its socket, component, and version | The sim service, for the menu script; the profile loader, state sync, and `authoring`, for the profile extension, and `authoring` for cockpit panels too; rate and pause, for the EFB app; Go to |
| `ClientLeft` | A joined client's socket closes, or the core closes it | The same, and pointer sync and sim variables, for a cockpit panel's socket |
| `PanelReplaced` | A cockpit panel's `hello` names a panel another socket holds, as when a panel reloads, and the core closed the old socket | Nobody yet. The old socket's close raises `ClientLeft` as well |
| `SettingChanged` | A command changed a setting, with its key | The core helper's service, for the output device and each binding, such as take-control's key; the session crate, for the pilot's name and color; the profile loader, for its folder of local bundles; ATC audio, for its app and volume; avatars, for its figures |

The other way, the crates above call the clients crate: the profile loader tells it when a profile loads and unloads, so it can answer the cockpit panels, and the session crate asks it for `bye` as the core quits.
