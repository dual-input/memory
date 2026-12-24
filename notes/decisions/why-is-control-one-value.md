---
title: Why is control one value?
about: [session/control]
date: 2026-10-23
rests_on: []
code: [src/platform/session/src/control.rs, src/engines/messages/src/session.rs]
---

So that every PC in a session names the same pilot flying, even when two pilots take control at the same moment or while a connection is down. Who flies is one small value with two parts: a number that goes up by one each time control passes, called the generation, and the pilot flying's ID.

Every PC compares two such values the same way: the higher generation wins, and if they're equal, the lower pilot ID does. No PC has to ask another, and no clocks are involved.

We decided this on 2026-10-11 (decision 036), and on 2026-10-18 that nothing else may change who flies (decision 059).

## Two pilots taking control at once

Say James is flying at generation 4, and Adam and Rosa both take control before either PC has heard from the other. Both make generation 5, one naming Adam and one naming Rosa. As the two values spread, every PC keeps the one with the lower pilot ID. [The IDs are random](why-are-sessions-and-pilots-named-by-random-ids.md), so it's chance who that is, and the two presses are so close together that nobody can tell which came first.

It takes three pilots for two presses to tie like this. In a crew of two, the other pilot is the one flying, and their press does nothing until their PC hears that control has passed. After that, it takes control back.

A takeover while a connection is down settles the same way. The old pilot flying carries on at the old generation, so once the connection is back, the new pilot's higher one wins ([what happens while the link is lost](../how-it-works/what-happens-while-the-link-to-the-pilot-flying-is-lost.md)).

### What we turned down

- **The earlier press wins.** This was the first rule. Each PC reads the other's times through its own estimate of the other's clock, so two PCs could put two close presses in a different order and end up disagreeing about who flies.
- **The pilot flying's PC decides for everyone.** The PCs would agree, but for two close presses it could still pick the later one, for the same reason.
- **Marking messages with the generation alone.** Every change in the cockpit is sent with the control value it was made under, so that a change of control can [drop what the old pilot flying did](../how-it-works/what-does-a-change-of-control-drop.md). In the example above, both values are generation 5, so without the pilot ID nobody could tell the loser's changes from the winner's.

## Why only one message can change it

The value travels beside the session's shared keys, in every message that carries them ([how the cores agree on the session's state](../how-it-works/how-do-the-cores-agree-on-the-sessions-state.md)). A PC learns who flies from there and from nothing else, so when two PCs disagree, there's one place to look.

In our first design, every message carried the value, and a PC that met a newer one anywhere took it. When we came to the parts that receive those messages, none of them could do that: the session code alone holds control, and the flight model and the cockpit stream only read it.

What follows from it:

- **The aircraft's movement says nothing about control.** The readings of the flying aircraft, about 20 a second, carry no control value. A following PC takes them only from the pilot it knows to be flying. If a new pilot's first readings arrive before the value does, it drops them, and the next one after it takes their place. In a rare case, [one old point of the path gets drawn](../how-it-works/what-does-a-following-pc-do-with-a-sample.md#which-samples-it-drops).
- **Cockpit changes still carry the value**, but only to decide what a change of control drops.

## Why a pilot who leaves waits a second

A pilot flying who leaves the session passes control first, and their connections close 1 second later. The library under our connections, noq, may throw away data it hasn't delivered yet once a close arrives (read in noq 1.3.0, `src/connection.rs`), so a handover sent just before the close could be lost.

What we turned down:

- **Closing once the other pilot's messages show the new value.** They may have nothing to send that carries it, so this could wait for no reason.
- **Passing nothing.** FS Copilot, another shared-cockpit add-on whose code we've read, did this, and the pilot who stayed was left locked out.

The close can still arrive first. [Who flies](../how-it-works/who-flies-and-when-does-control-pass.md#known-limits) has what happens then.

## Where to check

- `Control::outranks` in `src/engines/messages/src/session.rs` compares two values, and the test `of_one_generation_the_control_naming_the_lower_pilot_outranks` in `src/platform/session/src/store.rs` checks it.
- `make` and `arrived` in `src/platform/session/src/control.rs` are the only two places that change it.
- `CLOSE_AFTER_PASSING` in `src/platform/session/src/joining.rs` is the second a leaving pilot waits.
- With [25 pilots on the bench](../findings/does-a-session-work-with-more-than-two-pilots.md), control went to each in turn, and all 25 PCs agreed within 82ms.

## History

- 2026-10-23: Each reading of the flying aircraft was still to carry the generation it was made under.
- 2026-10-18: Any message was to be able to change who flies, and a pilot flying who left was to close once the other pilot's messages carried the new value, or after 1 second.
- 2026-10-11: Of two presses, the earlier was to win, however close they were.
