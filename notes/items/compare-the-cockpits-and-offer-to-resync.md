---
title: Compare the cockpits and offer to resync
about: [sync, pointer-sync]
date: 2026-11-25
type: feature
status: dropped
---

Dual Input would compare the pilots' cockpits during a flight, show what has drifted apart, and offer a button that makes them match again. It was two ideas, one for switches and knobs and one for displays, and we dropped each for a reason of its own.

- **Switches and knobs,** dropped on 2026-10-02. We don't know how reliably Dual Input can read an aircraft's state, so it could warn of differences that aren't there, and a prompt to resync interrupts the pilots.
- **Displays,** dropped on 2026-11-25 (user). It would have warned when a display shows another page in one cockpit than in the other. But code in a cockpit display [can't read back what's drawn on it](../findings/what-does-a-canvas-draw-in-coherent-gt.md), and some displays have no page our code could read instead. Comparing pictures would also count a moving altitude tape as a difference, and naming each display's pages would take work for every display.

## What Dual Input does by itself

- **A pilot who joins late or comes back from a crash** gets a [catch-up](../how-it-works/how-does-a-catch-up-run.md): each control Dual Input can read or count, and that differs from the pilot flying's, is set once. As the flight starts, everyone but the pilot flying gets one too.
- **A pilot whose connection was cut** gets [the changes they missed](../how-it-works/how-does-a-replay-after-a-cut-link-work.md), in order.
- **A change that doesn't land** is noticed after 1.5 seconds, and the pilot sees a card such as "Couldn't sync Beacon" ([how is a write checked?](../how-it-works/how-is-a-write-checked.md)). Dual Input [doesn't try again](../decisions/why-does-a-write-get-one-attempt.md), so the control stays different until someone moves it, or the next catch-up.
- **Display pages** aren't caught up, so one that has ended up on another page stays there until a pilot changes it.

We'd look at displays again if there were a way to tell which page one is on that needs no work for each display.

## History

- 2026-11-25: Comparing displays was still open. Dropped, since nothing can read which page a display is on (user). Switches and knobs went on 2026-10-02, since we don't know how reliably we can read an aircraft.
