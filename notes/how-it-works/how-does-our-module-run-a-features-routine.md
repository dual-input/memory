---
title: How does our module run a feature's routine?
about: [architecture/in-the-sim]
date: 2026-11-27
code: [src/platform/routine-host/src/lib.rs, src/platform/routine-host/src/tests.rs, src/sim-package/wasm-module/src/lib.rs, src/sim-package/wasm-module/src/connection.rs, src/sim-package/routines/src/lib.rs, src/platform/sim-service/src/module.rs, src/engines/messages/src/module.rs, src/engines/messages/src/module/slots.rs]
---

Once in every frame of the sim, from the moment the feature first sends it data until the feature ends it, or until a second passes with nothing from the core. A routine is a feature's work inside the sim, such as moving a following aircraft along the path of the one being flown. It's Rust code built into our module, the one WebAssembly file of ours that the sim runs. The core, Dual Input's main program on each pilot's PC, decides which routines run and gives them their data.

The part of the module that runs them is the routine host, in `src/platform/routine-host`. [Why work in the sim is split this way](../decisions/why-does-a-features-work-in-the-sim-run-as-a-routine.md) is a note of its own.

## What a routine is

A type that implements `Routine`. This one is made up:

```rust
#[derive(Default)]
pub struct Example {
    wanted: f64,
    level: Option<VarRef>,
}

impl Routine for Example {
    const ID: RoutineId = EXAMPLE;
    type Slot = ExampleSlot; // the data its feature sends it
    type Report = ();        // what it sends back, or () for nothing

    fn on_slot(&mut self, slot: &ExampleSlot) {
        self.wanted = slot.wanted;
    }

    fn frame(&mut self, _: &Frame, want: &mut Wants) {
        if self.level.is_none() {
            self.level = want.var("L:EXAMPLE_LEVEL", "number");
        }
        if let Some(level) = self.level {
            want.write(USER, level, self.wanted);
        }
    }
}
```

- **`on_slot`** gets each new set of data from the feature, called a feed.
- **`frame`** runs once a frame. `Frame::now` is the time on [the core's clock](how-does-our-module-know-the-cores-time.md).
- **`Wants`** is the only way it reaches the sim. It asks there for what it wants done, and never calls the sim itself ([what it can ask for](what-can-a-routine-do-in-the-sim.md)). So the bench, where our programs are tested with a stand-in for the sim, runs the same routines as ordinary Windows code.

## The ones we have

They run in this order in every frame:

| Routine | Belongs to | What it does |
| --- | --- | --- |
| `Hold` | The platform | Holds the pilot's aircraft frozen in [preflight](../../parts/session/preflight.md) |
| `Camera` | The platform | Reports where the pilot's camera is |
| `Events` | The platform | Fires the events and presets [a profile names](how-does-state-sync-reach-the-sim.md) |
| `Lead` | The flight model | On the flying PC, [reads the aircraft](how-does-the-flying-pc-read-its-aircraft.md) and reports it |
| `Follow` | The flight model | On every other PC, freezes the aircraft and [moves it](how-does-a-following-pc-draw-the-aircraft.md) |
| `Figure` | Avatars | Places [the other pilots' figures](how-does-each-pc-draw-the-figures.md) |
| `Traffic` | Traffic | Places the copies of [another pilot's AI traffic](how-does-a-pc-show-another-pilots-traffic.md) |

The platform is the services every feature shares, and its three routines live in the routine host itself.

The order matters in one place. `Follow` says where it puts the aircraft, and `Figure`, which runs after it, [seats its figures there](how-does-a-following-pc-draw-the-aircraft.md#how-the-figures-find-the-aircraft).

## Adding one

1. Write it in a crate in the feature's `routines/` folder, with a routine for each piece of work that starts and stops by itself. `Lead` and `Follow` are two for that reason, while a figure and its hands always come together, so `Figure` draws both.
2. Put the struct for its feeds, and for its reports if it makes any, in a file named `slots.rs` in the message crate, `src/engines/messages`. Give it `#[repr(C)]` and derive `Pod`, which refuses to compile a struct with gaps in it. With its 24-byte header, a feed has to fit in 8,192 bytes, SimConnect's limit.
3. Give it a `RoutineId` in the message crate. Set `freezes: true` if it asks for the freeze, since that's how the core knows [which routines hold an aircraft](what-happens-when-our-module-stops.md) if the module stops.
4. Add it to the list in `src/sim-package/routines/src/lib.rs`.

**It must not panic.** An error in one routine would stop the whole module, and every other routine with it. So the crate has to deny Clippy's `unwrap_used`, `expect_used`, `panic`, and `indexing_slicing`, as the others do at the top of their `lib.rs`.

## How the core feeds one

The core and the module share blocks of memory that the sim keeps, which we call slots and [SimConnect](../../parts/sim/simconnect.md) calls client data areas. Each routine has one, named for it, such as `DUALINPUT_ROUTINE_FOLLOW`. The module creates them all as it loads.

A feature in the core calls `cx.module().feed(routine, &slot)`, and the core's sim service writes the data into the slot behind a header:

| In the header | What the module does with it |
| --- | --- |
| How many feeds the feature has made | Tells a new feed from a repeat |
| An end mark | Drops the routine |
| A hash of how the slots are laid out | Ignores a core from [another build](#data-from-another-build) |
| The core's time | [Works out the core's clock](how-does-our-module-know-the-cores-time.md) |

- **It starts** at the first write. The host makes the routine new, from its `Default`.
- **It stays alive** because the sim service writes the last feed again every 200ms, by itself. The routine doesn't see those repeats: `on_slot` gets each feed once.
- **It ends** when the feature calls `cx.module().end(routine)`, or when [the feature's connection closes](../decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md#what-closes-one). If the core is gone, it ends once a second has passed since the last write.
- **Fed again later, it starts from nothing.** It remembers nothing from the last time.

A routine that lapsed while the core was still there starts again at the next repeat, on the same feed. That's right for one that holds a position, and wrong for `Events`, since a toggle fired twice puts the switch back. So a routine can set `FEED_ONCE`, and then it never gets a feed it has already had.

## What happens in each frame

The sim calls the module's `Update_StandAlone` once a frame:

1. The module takes every write that arrived since the last frame, then reads its clock.
2. The host starts, feeds, or ends each routine that was written to.
3. If the sim has reset its variables, the host forgets the IDs it had looked up for them.
4. Each routine's `frame` runs, in the list's order. One with no write for over a second is dropped instead.
5. The host carries out what they asked for: first the writes to variables, then the flight controls, then events and presets in the order they were asked for, and last the freeze.
6. The module writes the routines' reports, and once a second [its own status](what-happens-when-our-module-stops.md#how-the-core-knows).

What a routine reads, it gets at once, in step 4. So every routine sees the aircraft as it was before any of them changed it in this frame. If two wrote the same variable, the later one's value would stand, but no two do today.

## How a routine reports back

It calls `want.report(&value)`, with the type it names as its `Report`. A value of another size is dropped. The module writes it into a slot of the routine's own, such as `DUALINPUT_REPORT_LEAD`, which only the module can write. The feature asks for the reports with `cx.module().reports(routine)`, and [each one reaches its handler](how-does-a-feature-call-the-sim.md#what-comes-back) as a `Report`. Only `Camera` and `Lead` report today.

## Data from another build

The core and the module can come from different builds, for instance when the sim still runs the module it loaded before an update. A routine reads its slot's bytes as they lie, so a struct laid out differently would be misread, and could put wrong values into the pilot's aircraft.

So each build takes a hash of the files that hold the slots' structs, the message crate's `slots.rs` files, and the core puts its hash in every header. The module ignores a feed with another hash, and the routine never starts. The core sees the module's hash too, and [tells the pilot](what-happens-when-our-module-stops.md#what-the-pilot-sees).

The hash covers only those files. A change to any other message leaves it alone, so a developer doesn't have to restart the sim for one.

## Through a flight load

- **The slots and the module's connection carry on.** Both lasted through a load in the sim on 2026-10-09, so nothing is set up again.
- **Only the variables' IDs are looked up again,** once the sim says it has reset them.
- **A routine can lapse.** A value took up to 2.8 seconds to go [to a module and back](../findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md) during that load, longer than the one second a routine lasts without a write. The next repeat starts it again.
- **A frozen aircraft can come loose in that gap.** It costs nothing in practice, since the load replaces the aircraft anyway.

The core doesn't take a module that's quiet during a load as stopped.

## What isn't known

- **Whether two writes the core makes back to back both arrive.** They should. A test module in the sim once got 180 writes to one slot in a single frame, and each one arrived (2026-10-09). But they had been made 200ms apart, and had queued up while the sim started. `Events` depends on it when a batch is too long for one slot and goes as several feeds. A test that writes numbered feeds back to back and counts them in the module would tell.
- **What a second start does.** The SDK says the sim may call `module_init` again after a sign-in. Ours then closes its first connection and creates every slot again. The old slots should still be there: the SDK says one lasts for the rest of the sim's run, with its last value in it, even once the program or module that made it is gone. We haven't tried it.
- **Two cores on one sim** would write the same slots. We left that case out, since only a developer could cause it.

## In the code

`Host::written` and `Host::frame` in `src/platform/routine-host/src/lib.rs` do steps 2 to 5, and `tests.rs` beside it checks each rule here. `src/sim-package/wasm-module/src/lib.rs` has the functions the sim calls, and `connection.rs` the slots. The core's side is `feed`, `end`, and `rewrite` in `src/platform/sim-service/src/module.rs`. `node tools/bench.ts sim-module` runs both sides together, but without `connection.rs`, `aircraft.rs`, and `vars.rs`, the module's files that call the sim. So a mistake in one of those shows only in the sim, as [one did on 2026-10-24](../findings/what-does-a-rust-module-for-the-sim-need.md#the-module-runs-but-hears-nothing).
