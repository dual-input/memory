---
title: Why do changes cross as values?
about: [sync]
date: 2026-10-04
rests_on: []
---

When a pilot turns the beacon on, Dual Input sends "the beacon is now 1", not "the beacon switch was pressed". A value gives the right result whatever state the other cockpit was in, while a repeated press may not. This was agreed with the rest of the sync design on 2026-10-04.

## What it was chosen over

**Repeating what the pilot did.** Each PC would replay the press, click, or key on its own aircraft. That works only if both cockpits already match. Many controls have only a toggle: if the autopilot is on in one cockpit and off in the other, repeating the press swaps them and leaves them just as far apart. A press that arrives twice, or never, does the same damage.

**Running both sims in lockstep.** Some games send only the players' inputs, and every machine computes the same result from them at the same step. Nothing we know of can make MSFS wait for another PC, and two sims needn't compute the same result from the same inputs.

## What values give us

- **The cause of a change doesn't matter.** A mouse click, a key, and a hardware switch all change the same value.
- **Each aircraft is written the way it needs.** The receiving PC turns the value into a variable, an event, or several actions, as the aircraft's profile says. For a toggle, it compares first and flips only if the two differ.
- **Repeats are harmless.** Writing 1 twice still leaves the beacon on.
- **A write can be checked.** The PC [reads the control back](../how-it-works/how-is-a-write-checked.md) and compares it with the value it wrote.
- **A late joiner can catch up.** They take each control's current value, [without replaying the flight](why-not-replay-the-session-for-a-late-joiner.md).

## What it costs

- **Each control needs a readable value**, and a profile entry that says where to find it.
- **The entry has to write the cause, not the result.** An aircraft recomputes a lamp or a readout from its own switches, so writing the readout alone gets undone. On the A350, a heading set with the sim's standard heading event went back within a few frames, while one written to [the aircraft's own dial](../findings/what-sets-the-a350s-heading.md) stayed (measured 2026-10-05).
- **A value says nothing about the steps that led to it.** According to its manual, the A380's refuel selector starts refueling only after AUTO, OFF, AUTO. A catch-up would write only the last AUTO.

## Where values don't work

Some things still cross as what happened:

- A control with no readable value gets an [event entry](../how-it-works/how-does-an-event-entry-sync.md), which repeats the event on the other PCs. Events aren't checked, and a catch-up can't recover them. If two pilots fire the same toggle at once, the two presses cancel out.
- If such a control moves in countable steps, Dual Input can count them into a [shadow value](../how-it-works/how-does-a-shadow-value-work.md) and sync that. Nothing can check a shadow value either, so it's a last resort.
- A press on a cockpit display crosses as a press, because on many displays no profile entry can read which page is showing. It does what the pilot meant only if both displays show the same page.

For the whole path a value takes, see [how a change reaches the other cockpits](../how-it-works/how-does-a-change-reach-the-other-cockpits.md).
