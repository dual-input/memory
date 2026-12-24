---
title: How does a feature call the sim?
about: [architecture/core/sim-connection]
date: 2026-11-27
code: [src/platform/sim-service/src/calls.rs, src/platform/sim-service/src/lib.rs, src/platform/sim-service/src/seam.rs, src/platform/sim-service/src/connections.rs, src/platform/sim-service/src/menu.rs]
---

With a call such as `cx.sim().watch(...)`, whose answer comes later to the feature's `on_sim` handler. A feature is one piece of the core, the Dual Input program on each pilot's PC, such as the one that shares AI traffic. It names variables and events as the sim spells them. The sim service, the core's crate `sim-service`, turns that into SimConnect, the sim's interface for outside programs, and the feature never sees a connection or an ID of SimConnect's.

```rust
pub fn register(r: &mut Registry) {
    let mut me = r.unit::<Example>("example"); // after the sim service
    me.on_sim(Example::on_sim);
}

// in any handler
let vars = [Var::number("A:SIM ON GROUND", "bool")];
me.on_ground = Some(cx.sim().watch(&vars, Period::OnChange));

fn on_sim(me: &mut Example, event: SimEvent, cx: &mut Cx) {
    match event {
        SimEvent::Values { watch, values } if Some(watch) == me.on_ground => { /* ... */ }
        _ => {}
    }
}
```

A call returns a handle at once, and the service makes the call once [the handler](what-does-the-kernel-give-a-units-handler.md) has returned. Keep the handle: every answer carries it, and that's how a feature tells its answers apart. The first call [opens the feature's connection](how-does-the-core-connect-to-the-sim.md#when-a-connection-opens).

**For a name from a profile, use [`sim-variables`](how-does-sim-variables-share-watches-and-actions.md) instead.** These calls are for what a feature itself needs from the sim.

## The calls

SimConnect's functions are given without their `SimConnect_` prefix.

| Call on `cx.sim()` | What it does | Behind it |
| --- | --- | --- |
| `watch(vars, period)` | Reads variables of the pilot's aircraft, once or each sim frame in which one changed | `AddToDataDefinition`, `RequestDataOnSimObject` |
| `watch_on(object, vars, period)` | The same on another object, such as the pilot on foot | The same |
| `watch_each(vars, period)` | Watches each variable apart, with a handle for each, so one the sim refuses fails alone | The same, for each |
| `poll(kind, radius, vars)` | Reads variables once on every object of a kind within some meters of the aircraft | `RequestDataOnSimObjectType` |
| `write(watch, values)` | Sets the variables of a watch, all of them, in order | `SetDataOnSimObject` |
| `define(var)`, `definition(vars)` | Names variables for writing only | `AddToDataDefinition` |
| `write_into(definition, object, values)` | Sets them on an object the feature created | `SetDataOnSimObject` |
| `key(event, value)`, `key_on(object, event, value)` | Sends a [key event](../../parts/sim/key-events.md), such as `K:SIM_RATE_INCR`, with one value, or 0 for none | `MapClientEventToSimEvent` once, then `TransmitClientEvent` |
| `listen(events)` | Hears key events from then on, without keeping them from anyone | `AddClientEventToNotificationGroup`, `SetNotificationGroupPriority` |
| `input(names)` | Reads [input events](../../parts/sim/input-events.md), the `B:` names, once and at each change | `EnumerateInputEvents` once, then `GetInputEvent` and `SubscribeInputEvent` |
| `frames()` | Hears each frame the sim draws | `SubscribeToSystemEvent` |
| `create_ai(...)`, `create_aircraft(...)` | Creates an object, or an aircraft with a tail number | `AICreateSimulatedObject_EX1`, `AICreateNonATCAircraft_EX1` |
| `release(object)`, `remove(object)` | Takes a created object from the sim's AI, or removes it | `AIReleaseControl`, `AIRemoveObject` |
| `cameras()` | Gets the pilot's camera each frame | `RequestClientData`, for a report from our module, which reads it ([why](../findings/where-does-the-camera-read-on-a-following-pc.md)) |
| `world_map(request)` | Asks for something on the sim's world map, such as selecting an aircraft | None: a script in the menu does it ([why](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md)) |
| `close()` | Ends all the feature's work in the sim and closes its connection | `Close` |

`cx.module()` reaches [the feature's routines](how-does-our-module-run-a-features-routine.md), its code in our module inside the sim:

| Call on `cx.module()` | What it does | Behind it |
| --- | --- | --- |
| `feed(routine, slot)` | Hands the routine its data, which the service writes again every 200ms to show the core is still there | `SetClientData` |
| `end(routine)` | Ends the routine | `SetClientData` |
| `reports(routine)` | Hears each report the routine makes | `RequestClientData` |

## What comes back

| `SimEvent` | Means |
| --- | --- |
| `Values` | A watch's values, each with its variable's place in the list. A watch on change brings only the ones that changed |
| `Polled` | One object a poll found, with its number and how many there are. A poll that found nothing answers once, with a count of 0 |
| `Heard`, `Input`, `Frame`, `Camera`, `Report` | What `listen`, `input`, `frames`, `cameras`, and `reports` asked for. `Input` says whether it's the first reading or a change |
| `Created` | A created object's ID, which the calls that take an object need |
| `WorldMap` | How a world map request went: done, no match, or failed with why |
| `Failed` | The call couldn't be made |
| `Exception` | The sim refused the call after it was made, with SimConnect's number for why. The handle is missing if [the refusal couldn't be matched to a call](how-does-the-core-connect-to-the-sim.md#how-an-error-finds-the-call-that-caused-it) |
| `Lost` | The feature's connection is gone |

A write, a key event, or a remove that works answers nothing.

## When the sim is closed or the connection is lost

- **The sim is closed:** a call gets `Failed` at once, and nothing is set up for later. Make it again once a sim runs, which [`SimChanged`](how-does-the-core-know-what-the-sim-is-doing.md#what-a-feature-hears) tells. `feed` is the exception: the service keeps the data and goes on writing it every 200ms, so it goes out once a sim runs. When the sim's process ends, every routine fed so far ends with it.
- **The connection is still opening:** the call waits and goes out once it's open. If it doesn't open, the feature gets `Lost`, and whatever was to happen once, such as a read or a key event, gets `Failed`. What was to be set up, such as a watch on change, is kept for the connection that the feature's next call opens.
- **An open connection is `Lost` while the sim runs:** it opens again by itself, and what was set up is made again. The handles of watches on change, `listen`, `input`, `frames`, `cameras`, and `reports` go on working, so keep them. Created objects are gone, and reads, polls, and creates still out never answer.
- **`Lost` because the sim closed:** the setup is forgotten too, so every handle is dead. `Lost` doesn't say which of the two happened, and can come before the stage turns to Closed. So drop those handles when the stage turns to Closed, not at `Lost`.

## Things to know

- **Many names go in one call.** `watch_each`, `listen`, and `input` take lists because the kernel allows 1,000 queued calls for each input, and a feature can have hundreds of names.
- **One `listen` for each key event.** A second one for the same event [silently takes the first one's place](how-does-sim-variables-share-watches-and-actions.md#one-watch-for-each-thing). A second `cameras`, or a second `reports` for one routine, moves to the new handle too.
- **`input` knows one aircraft's names.** The sim's list is asked for once on each connection. A name that isn't on it gets `Failed`. Upper and lower case don't matter.
- **Removing an object that's already gone** does nothing, and opens no connection.
- **A watch can't be stopped by itself.** It lasts as long as the connection's setup, which ends with `close()`, with the sim, or, for a feature marked `ends_with_profile()`, [with the profile](../decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md#what-closes-one).

## What doesn't go this way

| What | Where it goes |
| --- | --- |
| A profile's variables, events, and presets | Through `sim-variables`, which sends events and presets to our module [as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md). That's why no call here sets an input event |
| Work in every frame, such as moving a following aircraft or a figure | A routine in our module ([what one can do](what-can-a-routine-do-in-the-sim.md)) |
| [Freezing](../../parts/sim/freezing.md) the pilot's own aircraft | A routine |
| [Masking](../../parts/sim/simconnect/masking.md), and the sim's own message bus between its pages, the CommBus | Only the platform, the core's shared services, uses them, and there's no call for a feature |

## Adding a call

A function of SimConnect's that we don't call yet goes in five places, one of them the stand-in that plays the sim's part when we test without it:

1. **`src/platform/sim-service/src/calls.rs`:** the call a feature makes. If it brings back something new, that's a `SimEvent` in `lib.rs` beside it.
2. **`Op` in `src/engines/sim-client/src/lib.rs`:** the list of what we ask of SimConnect.
3. **`src/engines/sim-client/src/client.rs`:** what turns the call into an `Op`. One that has to be made again on a new connection goes through `set_up`.
4. **`src/engines/sim-edge/src/simconnect.rs`:** the function's declaration, and the line that calls it.
5. **`src/engines/stand-in-sim/src/sim.rs`:** the answer the sim would give.

The compiler points out the last two if you forget them, since both have to handle every `Op`.

## In the code

The calls are in `src/platform/sim-service/src/calls.rs`, and `SimEvent` in `lib.rs` beside it. `seam.rs` routes each message to its feature, and `menu.rs` handles the world map's requests, whose types are in `src/engines/messages/src/sim.rs`. On the bench, `node tools/bench.ts sim-connections` tests a call with no sim, a refused variable, a refused create, and a lost connection.

## History

- 2026-11-27: `key` could carry several values, and a profile's `K:` events went through it. They go through our module now, so only the core's own events use `key`, and none of those needs more than one value.
- 2026-11-17: The camera came from SimConnect, through a call named `camera`. On a following PC it read one frame of the aircraft's travel behind the pilot's eye.
