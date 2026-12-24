---
title: What does the Session tab show in preflight?
about: [efb-app/session-tab]
date: 2026-11-01
rests_on: []
code: [src/platform/efb-shell/src/session/session-side.tsx, src/platform/efb-shell/src/session/differences.tsx, src/platform/efb-shell/src/session/session-tab.tsx, src/packages/crew/src/ready.tsx, src/packages/crew/src/in-preflight.ts]
---

The session card, with Ready at the end of each crew row and the differences between the crew's setups under the rows, and then, under the card, a line asking pilots to avoid unnecessary cockpit interactions, and the profile's checklist. Preflight is the stretch before a session's flight starts, while every aircraft is held still and the cockpits don't sync yet. We kept it all on the one card the session already has, rather than a page of its own, since nearly every difference names a crewmate and belongs beside that crewmate's Ready.

How pilots use it is in the docs, at [Preflight](https://docs.dualinput.app/pilots/preflight). How preflight runs underneath and who the countdown counts is in [how preflight works](../how-it-works/how-does-preflight-work.md), and what finds the differences is in [what the match check compares](../how-it-works/what-does-the-match-check-compare.md). This note says what the screen shows.

## When it shows

Preflight shows to a pilot once they're in the session's flight and preflight is running or counting down (`inPreflight` in `src/packages/crew/src/in-preflight.ts`). Preflight itself is the session's, for the whole crew, and starts once the pilot flying is in a flight on the ground. A joiner still at the world map is in the session but not in its flight, so they see the session card without Ready, with no checklist, and with no phase in the [header](why-does-the-header-show-only-what-needs-the-pilot.md), until they've loaded in.

A pilot who joins after the flight has started skips preflight, so they never see any of it.

## Ready

Each crew row ends on the pilot's state, and this pilot's own row, always first, ends on their Ready button (`ReadyButton` in `src/packages/crew/src/ready.tsx`):

- **Outlined until pressed, then filled green with a check.** Pressing it again un-readies.
- **Disabled until the aircraft has settled**, about 30 seconds after the pilot clicks the sim's Ready to fly, with a tooltip that says so: "Ready opens once your aircraft has settled, about 30s after Ready to fly". Until then the aircraft is still restoring its own switches, and Dual Input would take those moves for the pilot's ([when an aircraft counts as settled](../how-it-works/when-does-an-aircraft-count-as-settled.md)). The words come from the core, which refuses Ready for the same reason.
- **Another pilot's row** reads a green Ready chip or a muted "Not ready".

A pilot's Ready is cleared whenever they leave the flight during preflight, so reloading the flight clears it and stops the countdown with nothing built for the reload: a reload goes through the sim's loading screen, which takes the pilot out of the flight (`src/platform/session/src/members.rs`). Losing the link to another member clears it too.

## Go without

A pilot who drops out, by leaving the flight or losing their connection, stays not ready and still counted, so preflight waits for them, as it does for one who hasn't loaded in yet. Their row then says "Connection lost" or "Sim crashed" under their name, in the warning color, where that's why, and their head slumps.

Once this pilot is ready, a dropped-out pilot's row offers Go without in place of their state. A press takes that pilot out of the count, and their row reads "Not counted" from then on. The pilot flying can't be gone without, so their row never offers it: control stays with a pilot flying whose link is lost, so preflight waits for them. The docs' [Go without](https://docs.dualinput.app/pilots/preflight#go-without) says what the crew can do then.

## The countdown

Once every counted pilot is ready, a green ring appears just before this pilot's Ready and counts 3 seconds down, its arc draining and the seconds rolling inside it (`CountdownRing`). It sits beside the button, so nothing on the card shifts as it comes and goes, and it's green since it runs because every Ready is. Un-readying stops it, and the ring shrinks away.

The session's core runs the 3 seconds, and the ring only draws them (`COUNTDOWN` in `src/platform/session/src/preflight.rs` and in `ready.tsx`, which change together). A script redraws the ring's arc every frame, since Coherent GT, the browser engine the sim draws its pages with, draws no dashed SVG stroke, and that's why it still moves with Reduce motion on ([what Reduce motion changes](../how-it-works/what-does-reduce-motion-change.md)).

## The crew's order

During preflight the crew lists this pilot first, then the pilots the countdown still waits on, then the rest (`crewInPreflight` in `in-preflight.ts`), so whoever is holding the crew up is near the top. The list shows in a window of three rows and half of a fourth, so the cut row says there's more. Before preflight and once the flight starts, nothing waits under the card, so the crew shows whole, this pilot first and then the rest, and a big crew only lengthens the page.

The banner, the small panel at the top right of the sim's window, shows the same crew in the same order during preflight, with this pilot's Ready and the countdown, from the same code, so a pilot can't read two ways on one screen.

## The differences

The match check's differences sit under the crew rows with no title of their own (`CrewDifferences` in `src/platform/efb-shell/src/session/differences.tsx`). Each is a line: an error's red X, a warning's amber triangle, or a muted "i" for information, then the difference, then, where the match check gives one, a muted note after a dot, such as "The same version can differ between stores" after "Aircraft copies come from different places" and where each pilot's copy is from. They show in a window of three lines and part of a fourth.

A note says what the difference can cause, and never advises or commands, since the crew decides what to do about it. The docs list [every difference](https://docs.dualinput.app/pilots/preflight#differences-between-setups), and none stops the crew from flying.

"No profile for this aircraft" is among them, since a joiner can reach the flight without passing the warning about it on home. The profile's hash isn't, since every PC loads the same pinned profile and one that can't get it shows as a difference of its own. In a test session, a muted line under the crew says "Unpublished profile", with the profile's short hash and who saved it.

Once the flight starts, the list folds to a row of two counts, errors in red and warnings in amber, with a chevron; information isn't counted. A press opens the list in the counts' place, and a press on the open list folds it again. The two forms morph into each other: the icons glide between them while the words fade. A new difference during the flight changes the counts without opening the list.

## The hand line

Under the card, every pilot in preflight gets a line with a hand icon: "Avoid unnecessary cockpit interactions until the flight starts, as some may not sync." Switches don't sync until the flight starts, and the pilot flying's cockpit is then applied to everyone else's, so a switch moved now may not reach the other cockpits. It's outside the checklist, so it shows to a pilot whose profile gives them no checklist too. It's drawn in `src/platform/efb-shell/src/session/session-tab.tsx`, and the banner carries the same line in its preflight summary.

The [checklist](how-does-the-checklist-show-an-authors-entries.md) comes after the line, and [the card folds](why-does-the-session-card-fold-as-the-page-scrolls.md) as the page scrolls, so Ready stays in view while a pilot works through it.

## Once the flight starts

The card keeps the invite code, Leave, the crew, and the differences folded to their counts. Ready, the countdown, Go without, the hand line, and the checklist are gone.

We settled preflight's screen from 2026-10-29 to 2026-10-31, and the differences' folded row on 2026-11-01.
