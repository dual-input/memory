---
title: A pilot back at the menu reads as never having flown
about: [session, efb-app/session-tab]
date: 2026-12-24
type: bug
status: new
minor: true
code: [src/features/go-to/efb/join.tsx, src/features/go-to/efb/words.ts]
---

On a joiner's crew list, the pilot flying's row says "Hasn't loaded a flight yet" when that pilot has left a flight and is back at the menu. Before their first flight, where the words would be right, it says what their sim is doing instead, such as "At the main menu".

[Join](../how-it-works/how-does-join-set-up-a-joiners-flight.md)'s words show only once the name of the pilot flying's aircraft is known (`useJoinRow` in `join.tsx`), and the sim gives that name in a flight. It's kept after the flight, while the shared spot is cleared, which is what the words go by.

We found it by reading the code on 2026-12-24, and haven't seen it in the sim. "Isn't in a flight" would be right in both cases.
