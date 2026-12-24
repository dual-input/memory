---
title: Try the 58P's gauge entries in every mode
about: [aircraft/baron-58p, profiles]
date: 2026-12-24
type: test
status: new
needs: [sim]
code: [tools/test-profiles/aircraft/bksq-baronpro.yaml]
---

The Baron 58P's profile sets the ADF, the altitude selector, and the weather radar by sending their buttons' events, and in some modes the same event does something else: on the radar's systems page, its hold button refills the oxygen. The profile checks the mode before it sends one, and most of those checks haven't been tried in the sim. [What do the 58P's gauges keep to themselves?](../findings/what-do-the-58ps-gauges-keep-to-themselves.md) lists every setting, its event, and what the event does in the other modes.

With two pilots connected, or a stand-in for the second:

1. Change each of the ADF's and the radar's settings, and see it follow.
2. Do it again with the radar on its systems page and on its failures page, and see that nothing in the other cockpit gets repaired or refilled.
3. Change the radar's settings with its power off, and see whether it takes them.
4. List the own fields of the sim's map, `weatherRadarMainMap.map.instrument`, with a script in the radar's panel, before and after changing the range. A field that follows the range would let the profile sync it.
