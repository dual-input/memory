---
title: Why does a feature reach another only through the platform?
about: [architecture/code-layout]
date: 2026-10-14
rests_on: []
code: [src/platform/kernel/src/lib.rs, src/platform/kernel/src/registry.rs, src/platform/session/src/lib.rs, src/platform/cockpit-stream/src/lib.rs, src/features/state-sync/core/src/lib.rs, tools/map-check.ts]
---

So that any feature can be deleted and the rest still works. A feature is one thing a pilot gets, such as seeing the other pilots' figures, and the platform is the services all features share, such as the session. If one feature's code named another's, or the platform's named any feature, deleting that one would break the code that names it. So features hear of each other through news that the platform gives out, called a moment, and one can stop something from happening only through a check it hands the platform, called a guard.

We decided this on 2026-10-14 (user), along with [the split into a platform, engines, and features](why-is-our-code-a-platform-engines-and-features.md).

## What a moment is

News that a part of the platform tells everyone who asked for it. When the flying passes from one pilot to another, the session raises `ControlPassed`. Take-control plays a sound, go-to starts or stops saying where the aircraft is, and neither knows the other is there.

Some moments start with something a feature did. When a pilot flips a switch, state sync, the feature that makes it flip in the other cockpits too, sends the change through the cockpit stream, the platform's ordered feed of such changes. The stream raises `CockpitSent`, and avatars moves the pilot's figure's hand to that switch. If either feature were gone, the other would still work.

**Only the platform raises them.** A moment is a type in the code, and it has to live somewhere:

- In the feature that raises it, every feature that listens would depend on that feature.
- In the platform, it would stay behind when the feature is deleted, as news nobody gives.

So a feature that has something to tell others says it through a service, as state sync does, and the service raises the moment.

## What a guard is

A check that can refuse a request, with the reason in words a pilot can read. A request is something the platform decides, and there are three: taking control, saying you're ready, and writing one of the values the crew's PCs agree on.

| Request | Who guards it | Refuses, for example |
| --- | --- | --- |
| Taking control | The session | Before preflight has ended |
| Taking control | The cockpit stream | While this pilot is still catching up with the cockpit |
| Ready | The session | Until the pilot is in the session's flight |
| Ready | State sync, a feature | Until the aircraft's switches [have settled](../how-it-works/when-does-an-aircraft-count-as-settled.md) |
| Writing an agreed value | Nobody today | |

The session, which decides whether a pilot is ready, doesn't know state sync is there. Without state sync, Ready would just stop waiting for the aircraft to settle.

A feature we haven't thought of can do the same. If we ever wanted an instructor's session, where only the instructor may take control, that would be a feature with one guard.

**The platform's own rules are guards too.** The session registers its rules on its own requests the way a feature would. So there's one place that can refuse, and one list of reasons.

**The button knows before the press.** The core, our program on each pilot's PC, asks every guard again after everything that happens. So the button to take control can say why it's off before anyone presses it. That takes something that can ask all the guards, and only the platform can.

**A guard stops only what someone asks for.** When the pilot flying leaves the flight, the platform passes control by itself, and no guard is asked.

[What the kernel gives a unit's handler](../how-it-works/what-does-the-kernel-give-a-units-handler.md#requests-and-guards) has the exact rules for both.

## What else was weighed

- **Handing each feature the others it needs, as the program starts.** FS Copilot, the shared-cockpit add-on we worked on before, did this. Its traffic and ATC sharing were built after the part that runs a session, and were given it. None could be taken out without changing the code that built the rest.
- **Letting the platform check a feature by name,** such as asking state sync whether the aircraft has settled. That breaks when state sync is deleted, and each new rule would mean changing the platform.
- **Letting features raise moments.** It has the problem above: the moment's type would belong to one of them.

## What it costs

- **What two features need has to move into the platform.** State sync could read and set an aircraft's controls first. When authoring, which serves our VS Code extension for profiles, needed that too, it [moved into a platform crate](../changes/2026-11-23-reaching-the-sim-moved-to-sim-variables.md), and four things that had worked only inside state sync had to change.
- **No feature may count on running before or after another.** A moment reaches them in the order they're listed in the core's `main.rs`, and a feature that relied on that would break when the list changes.
- **Whoever asks isn't told no.** A refused request just doesn't happen. A feature that wants to react looks at the guards' answer first, as take-control does to play its "refused" sound.
- **It's harder to follow.** The code that raises a moment doesn't say who listens. Search for `on::<ControlPassed>` to find out.

## What holds it in place

The map check, a script that runs on every change, fails a feature that uses another, a platform crate that names a feature, and a feature that defines a moment ([its rules](../how-it-works/what-may-each-part-of-our-code-use.md#when-it-fails)). [How a feature plugs in](../how-it-works/how-does-a-feature-plug-into-dual-input.md) has everything one can register.

## Left open

Plugins, features written by other people, [aren't built](why-does-v1-build-no-plugins.md). If they come, we'd have to decide which moments and guards one may use, and whether it ever needs a moment that only a feature could raise.
