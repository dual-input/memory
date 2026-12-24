---
title: How does Join set up a joiner's flight?
about: [session, sim/menu]
date: 2026-12-06
code: [src/features/go-to, src/engines/messages/src/go_to.rs, src/sim-package/pages/menu.ts, src/sim-package/pages/world-map.ts, src/platform/sim-service/src/menu.rs]
---

It fills in the sim's world map for them: the pilot flying's aircraft, their livery, and the spot where their aircraft is now, with the engines running or off to match. It can then start the flight too. The joiner ends up in the same aircraft at the same place, without looking up an airport or a parking stand.

This is the **Join** on the pilot flying's row in the EFB app, Dual Input's app on the sim's tablet. It's for a pilot who is already in the session but hasn't loaded a flight. The Join that takes an invite code comes before it, and [how a pilot joins a session](how-does-a-pilot-join-a-session.md) covers that one. In the code, this Join is called go-to.

Nobody has to use it. A pilot can load the same aircraft anywhere themselves, and they're [in the flight](when-is-a-pilot-in-the-flight.md) all the same. The docs show pilots the steps in [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together).

## What the joiner sees

Say James is flying, and Adam is at the world map, the sim's screen for setting up a free flight. James's row tells Adam where James is: "In the air", "On the ground, engines running", or "On the ground, engines off". Until James has been in a flight since starting the sim, the row has no Join, and says what James's sim is doing, such as "At the main menu". When James has been in one and is back at the menu, Join is there but dimmed, and the row says "Hasn't loaded a flight yet", [which isn't so](../items/a-pilot-back-at-the-menu-reads-as-never-having-flown.md).

Adam presses Join, and the app asks "Join James?" with two answers:

- **Join now** sets up the world map, starts the flight, and presses the sim's Ready to fly.
- **Set up only** stops before the start, so Adam can still change the fuel, payload, or weather.

It asks first because Join now starts a flight ([how the app confirms such things](../decisions/how-does-the-app-confirm-a-dangerous-action.md)).

## What it does, in order

Each step waits until the one before has worked:

1. **The aircraft,** the same variant as James's if the list has it.
2. **The livery.** If Adam doesn't have it, the aircraft keeps its own, and Join goes on.
3. **The spot,** by its coordinates, and then how the flight starts there:

   | James is | Adam's flight starts |
   | --- | --- |
   | In the air | In the air, at 1,500ft |
   | On the ground, an engine running | Ready for takeoff, engines running |
   | On the ground, engines off | Shut down, with Adam on foot beside the aircraft |

4. **The start of the flight,** with Join now only. If it hasn't begun to load within 10 seconds, Join gives up.
5. **Ready to fly,** with Join now only, once the flight has loaded that far.

The world map can't take James's heading or altitude. Once Adam is in the flight, Dual Input [puts Adam's aircraft exactly where James's is](where-does-a-joiners-aircraft-go-as-they-enter-the-flight.md), so an aircraft that starts at 1,500ft doesn't stay there.

**The spot comes after the aircraft** because the start has to be the last thing set. [Selecting a departure resets the start](../findings/can-the-world-map-start-a-flight-at-a-given-spot.md) to one in the air, and selecting an aircraft may do the same, which we haven't checked.

**The start matches the engines** because the later catch-up, which sets Adam's cockpit to match James's, sets each control once. That likely can't start an engine.

## How it reaches the world map

The app can't change the world map itself. It asks the core, Dual Input's main program on the PC, and the core asks a script of ours that runs in the sim's menu, the menu script. [Why it goes that way](../decisions/why-do-the-world-maps-requests-go-through-a-script-in-the-menu.md) and [what the world map's requests are](../findings/how-does-code-set-up-a-flight-on-the-world-map.md) have their own notes. The [aircraft picker](how-does-the-aircraft-picker-load-an-aircraft.md) uses the same script.

The menu script also tells the core [which of the menu's pages is up](../findings/can-code-in-the-menu-tell-which-page-is-up.md), and it presses [Ready to fly](../findings/can-a-script-in-the-menu-take-the-sim-to-ready-to-fly.md).

**Where James is** comes from the core on James's PC. While James is the pilot flying and in the flight, it reads the aircraft's position every 5 seconds, and shares it with the crew once the aircraft has moved more than 1m, taken off, or landed. Whether an engine runs and the livery's name go with it. Together they're one of [the session's shared values](how-do-the-cores-agree-on-the-sessions-state.md), `SPOT`, which is cleared when James leaves the flight.

## When Join is there

Join works only at the world map. The EFB opens there and in a flight, and nowhere else in the sim, and the world map's requests mean something only there. A pilot who flies or is already in the flight doesn't see it.

When it can't run, it's dimmed, and pointing at it says why:

| Reason | What it says |
| --- | --- |
| James has left a flight and isn't in one now | "You can join once James is in a flight" |
| Adam is in a flight in another aircraft | "End this flight to join James from the world map" |
| Our menu script isn't running | "Looks like something broke Join (perhaps a sim update, or corrupted Dual Input installation)." |
| Adam doesn't have the aircraft | "Install the Baron 58P to fly with James" |

Join shows a spinner while it runs, and while it checks the sim's list for the aircraft. If that check itself fails, Join stays available, and running it shows which step doesn't work.

## When a step fails

Join stops there, and the app says which step it was. What's already set on the world map stays set.

| Step | What it says |
| --- | --- |
| Aircraft | "Join couldn't select the {aircraft}. Try again, or start the flight yourself." |
| Livery, for any reason but Adam not having it | "Join couldn't select James's livery." and the same advice |
| Spot | "Join couldn't set your departure." and the same advice |
| Start | "Join couldn't start the flight." and the same advice |
| Ready to fly | "Join couldn't press Ready to fly. Press it to start the flight." |

When it works, Set up only says "Departure set. Start the flight when you're ready.", and Join now says "Starting your flight where James is".

## What we've seen in the sim

- **James parked, engines off** (MSFS 2024, 2026-12-06, in the Baron 58P at San Francisco, with a program standing in for James's PC): in three runs, Adam's aircraft ended up 0.00m and 0.00° from James's, with no visible slide, and Adam on foot beside it. We ran it again on 2026-12-17.
- **James with engines running, or in the air:** [not tried yet](../items/try-join-with-the-pilot-flying-in-the-air.md) since Join moved to coordinates.
- **How long it takes:** we allow 5 seconds from the press to the spot being set. We haven't timed Join itself since the change. In a separate test, the world map took 0.25 seconds to set a spot from coordinates, and 0.93 seconds with its start.
- **Join now's last two steps** were timed on 2026-11-17, before the change to coordinates: the flight was starting within 0.9 seconds, and Ready to fly was pressed 0.4 seconds after the load reached it.

## Known limits

- **Only the first four engines count** as running or not.
- **If Adam doesn't have James's variant,** Join takes the first one in the same folder. That likely wouldn't count as the same aircraft, so Adam wouldn't be in the flight (read in the code, not seen).
- **A second try at finding the spot can't work,** because of [a bug in the menu script](../items/the-menu-scripts-second-search-cant-run-in-the-menu.md).
- **While James's aircraft moves, the shared spot is up to 5 seconds old.** Dual Input's own placement of Adam's aircraft makes up for it.

## Where to check

- **When Join can run and what it asks for:** `join_state` in `src/features/go-to/core/src/lib.rs`, and the steps in `join.rs` beside it. The app's words are in `src/features/go-to/efb/words.ts`.
- **What the menu script does for each step, and how long it waits:** `src/sim-package/pages/world-map.ts`, tested in `src/sim-package/pages/test/world-map.test.ts`.
- **On the bench,** `node tools/bench.ts go-to`. **In the sim,** `node tools/sim/go-to.ts --core <program>`, with someone at the sim.
- **Runs:** `experiments/areas/avatars/results/p48-joiner-place-2026-12-17-17-48-41.txt` for the join of 2026-12-17, and `experiments/areas/session/results/2026-11-17-stage-21-bench.txt` for the bench before Join used coordinates.

## History

- 2026-12-06: Join picked the pilot flying's parking stand by name, or a runway at their departure airport while their engines ran. A stand that showed as "none N" matched none of the world map's, and the joiner started on a runway. Coordinates work anywhere, with no name to match.
- 2026-10-29: It was only to set the departure, and the joiner to pick the aircraft and start the flight. It now does all of it, so a joiner can get in without touching the world map.
- 2026-10-25: It was to be in the desktop app and work from the sim's home page. It's now in the EFB app, which opens at the world map.
