---
title: The PC that's behind asks the flying machine for its state, writes each entry once, and ends when its writes are made and its aircraft has settled
kind: how it works
about: [sync/catch-up]
date: 2026-11-19
code: [src/platform/cockpit-stream/src/lib.rs, src/engines/sync-engine/src/state.rs, src/features/state-sync/core/src/lib.rs]
---

```text
the PC that's behind                          the flying machine

CatchUpAsk ─────────────────────────────►     waits until its own profile can give
                                              Engine::give: each entry's value and stamp,
◄──────────────────── CatchUp                 in order, with its clock and control value
takes the clock, then Engine::take:
  skips what already matches, writes the rest
every write is made  → what queued applies on top
and the aircraft has settled → it ends
```

**It asks when:**

- its profile loads after preflight has ended, which covers a late joiner, a pilot back from a crash, and a profile reloaded in flight
- preflight ends
- control passes to another pilot during it, from the new one
- a change of control dropped something it had applied
- the link to the flying machine comes back while it waits for the answer

**The profile has to have read the cockpit first.**
State sync says it can give and take 1.5s after its profile loads, since an entry with no reading would be left out of the answer.

**Taking the clock** makes everything the state already holds a copy, so it drops when it arrives.
A PC's own count never goes back, or it would use a number twice.

**An answer made under an old control value** is thrown away, and the new pilot flying is asked.

**Made** means each write went out, its last step included, not that it landed.
So a catch-up can end with some entries still in their check.

**While it runs:**

- This pilot's changes aren't sent, and they're put back.
- Other pilots' changes queue, and apply after its writes are made.
- Presses on displays are skipped, since the pages may differ. The catch-up that preflight's end starts plays them instead, since nobody has touched a display yet.
- The pilot can't take control while the link to the flying machine is up. If control reaches them anyway, because the pilot flying left, the catch-up stops, since they're the source now.

Read-only entries aren't in the answer, so [a catch-up doesn't compare them](a-catch-up-doesnt-compare-read-only-entries.md).

It's built as a list of steps so later ones can follow, and it has one step, state sync's.

## History

- 2026-11-10: State sync could answer the moment its profile loaded, before any watch had read, so a catch-up asked just before the load came back with almost nothing.
- 2026-11-09: A write that waited for a first reading held the catch-up open. Six `instrument()` entries no panel could read held one open for good, and nothing that pilot did reached the crew.
