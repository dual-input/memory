---
title: Sync fuel in aircraft with their own fuel model
about: [profiles/modules, aircraft/777]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [tools/test-profiles/modules/fuel.yaml, src/platform/session/src/matching.rs]
---

Some aircraft work out their fuel in their own code, so setting the sim's tanks, as Dual Input does elsewhere, changes nothing in them. This would sync their fuel through whatever each one does listen to, such as the loadsheet on its tablet, or the variables its own model reads.

The PMDG 777 is the one we've measured. It [puts its tank levels back every frame](../findings/can-a-program-set-the-777s-fuel-and-payload.md), so a level that Dual Input writes is gone at once. The weight of its passengers and cargo does hold. So a profile for it, the file that says what syncs in an aircraft, can import our payload module but has to leave out [the fuel module](../how-it-works/what-do-the-fuel-and-payload-modules-sync.md).

## What a crew does until then

Before the flight, every pilot loads the same fuel and the same zero fuel weight, which is what the aircraft weighs with everything aboard but the fuel. FS Copilot's users learned to do this too. After that, the tanks drift apart only as far as the two PCs' engines burn differently (user, 2026-12-02, from FS Copilot's Discord).

A profile can [remind the crew](../how-it-works/what-does-a-profile-tell-pilots.md), in its notes or as an item on the preflight checklist. Nothing in Dual Input checks that they did it.

## A smaller step first

The [match check](../how-it-works/what-does-the-match-check-compare.md), which warns a crew before the flight about what differs between their setups, could compare the fuel in such an aircraft. It leaves fuel out today, since in other aircraft the module keeps it the same all flight. The 777's tank levels can be read, just not set, so this needs nothing from PMDG. [How a feature adds an item](../how-it-works/what-does-the-match-check-compare.md#how-a-feature-adds-an-item) is the place to start. How Dual Input knows which aircraft to do it for is still to be decided.

## What to find out

- **The way in, for each aircraft.** For the 777, nobody has found it. Its fuel loads through its tablet, so start with what the tablet sends when a pilot loads fuel there. If that's a variable or an event, a profile can use it. If it's an interface of the developer's own, it takes [code for that one aircraft](reach-what-a-profile-cant-with-code-for-one-aircraft.md).
- **Whether that way works in the air.** A pilot who joins late needs their tanks set in flight, and a loadsheet may only be taken on the ground.
- **Which other aircraft do this.** With the profile extension's Run, [try one tank's entry](../how-it-works/how-does-run-try-one-entry-in-the-sim.md) and see whether the level stays. The fuel module's own comment asks authors to do that before importing it, because [nobody is told](../findings/can-a-program-set-the-777s-fuel-and-payload.md#what-the-modules-do-about-it) when a tank's level doesn't hold.
