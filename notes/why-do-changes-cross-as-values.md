---
title: A change crosses as a value rather than as what the pilot did, so it can be compared, checked, and caught up
kind: decision
about: [sync]
date: 2026-10-04
rests_on: []
---

We send "the beacon is now 1", and each PC works out how to get its own beacon there.

- A click, a key, and a home cockpit's switch all end as the same value, so there's one thing to sync rather than three.
- A value sent twice does no harm. A click sent twice undoes itself.
- A value can be read back, so we know whether it worked.
- A pilot who joins late needs only the values, not the history.

What can't be read as a value crosses as an event, and gives up all of that: nothing checks it, and nothing brings it back.
