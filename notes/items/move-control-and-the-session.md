---
title: Move control and the session
about: [project-memory, session/control, session/preflight]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [when-is-a-pilot-in-the-flight, how-does-a-session-start-and-end, how-do-the-cores-agree-on-the-sessions-state, how-does-a-restarted-core-rejoin-its-session, why-are-sessions-and-pilots-named-by-random-ids, how-does-a-pilot-become-the-traffic-or-atc-host, who-flies-and-when-does-control-pass, how-does-a-pilot-take-control, why-does-the-core-catch-the-take-control-key, why-is-control-one-value, what-happens-while-the-link-to-the-pilot-flying-is-lost, why-does-a-change-of-control-play-a-cue-and-no-voice, how-long-does-a-take-control-press-take-to-be-heard, what-could-recognize-dual-inputs-voice-phrases, how-do-pause-and-the-simulation-rate-stay-the-same, how-does-join-set-up-a-joiners-flight, how-does-preflight-work, what-does-the-match-check-compare, why-does-the-bench-build-our-programs-optimized, counting-a-pilot-out-can-reach-too-far, a-pilot-back-at-the-menu-reads-as-never-having-flown, try-join-with-the-pilot-flying-in-the-air, does-altgr-set-off-a-ctrl-alt-binding]
---

Who's flying, how control passes, who's in the session, what preflight compares, and how a joiner gets to the aircraft.

It's three parts now: the [session](../../parts/session.md), and inside it [control](../../parts/session/control.md) and [preflight](../../parts/session/preflight.md).

`record/areas/control/` and `record/areas/session/` are gone, and so is the last of the network's design, `record/areas/network/01-between-machines.md`, which held only control and lost links by then. Decisions 006, 022, 023, 036, 037, 044, 059, and 060 went too, with 15 sections of `record/areas/architecture/decisions.md` and two of `record/areas/interface/decisions.md`. Decision 057, on traffic and ATC audio being two roles, stays for [the traffic piece](move-traffic-and-atc-audio.md).

Twelve raw results moved to `experiments/areas/control/results/` and `experiments/areas/session/results/`. The code's comments lost their 79 links to all of these, and four docs pages for pilots name the notes in their sources.

The check corrected 27 details and found eight facts that no note had, which are in the notes now. Reading the code for it turned up the first two of the items this led to.
