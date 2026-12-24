---
title: What does the session card show?
about: [efb-app/session-tab]
date: 2026-11-21
rests_on: []
code: [src/platform/efb-shell/src/session/session-side.tsx, src/platform/efb-shell/src/session/session-tab.tsx, src/platform/profile-loader/src/test_sessions.rs]
---

The session's invite code with a copy button, Leave, and the crew, one row for each pilot, saying where they are. Once Host or Join succeeds, the start card turns into it, for the host and every joiner alike, and it ends the page: the authors' notes and the figure go. In a test session, where the crew flies a profile an author hasn't published yet, it also shows which build of the profile each PC runs.

The card is on the [Session tab](../../parts/efb-app/session-tab.md), in place of what [the tab shows before a session](what-does-the-session-tab-show-before-a-session.md). The docs show pilots where to find the code in [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together).

## The invite code and Leave

The card's top holds "Invite code", with the code in two groups of three, as a pilot reads it out, such as K7R-4XM, and a copy button beside it. A toast says "Copied the invite code". Every pilot's card shows it, not only the host's, since the code belongs to the session, and any of them can bring in another pilot with it.

Leave sits at the right of the code. With anyone else in the session, it asks first, "Leave the session?", and alone it leaves at once ([how the app confirms a dangerous action](how-does-the-app-confirm-a-dangerous-action.md)).

## The crew

Under "Crew", each pilot has a row starting with their figure's head, this pilot first, named "You" (`CrewRow` in `src/platform/efb-shell/src/session/session-side.tsx`). The heads pop in one after another as the card appears, and a pilot who joins later pops in as their row appears. How a head is drawn is in [how the app draws and moves the pilots' figures](../how-it-works/how-does-the-app-draw-and-move-the-pilots-figures.md).

After the name come chips, each small and quiet:

- **"Pilot flying"**, on the pilot whose controls fly the aircraft.
- **The link**, on every other pilot with a link up: "Direct" or "Relay", and the round trip once it's known, such as "Relay · 120ms". The docs explain the two to pilots in [Direct vs. Relay](https://docs.dualinput.app/pilots/direct-vs-relay), and [what the network shows the pilot](../how-it-works/what-does-the-network-show-the-pilot.md) says where the chip comes from.
- **A role's icon**, on the pilot sharing traffic, a plane, or ATC audio, a headset, with a tooltip saying what it means. The icon stands alone, since a row already holds a name of up to 20 characters, Pilot flying, and the link ([what the Traffic and ATC audio tabs show](what-do-the-traffic-and-atc-audio-tabs-show.md)).

Under each other pilot's name, in small muted text, is where their sim is (`whereabouts`):

| Where they are | It says |
| --- | --- |
| Their link is lost | "Connection lost", in the warning color |
| Their sim crashed | "Sim crashed", in the warning color |
| Their sim is closed | "Sim not running" |
| It's starting | "Starting the sim" |
| At the main menu | "At the main menu" |
| Loading a flight | "Loading a flight" |
| In the session's flight | "In the flight" |
| In a flight of their own | "In the" and their aircraft, such as "In the A320", or "In another flight" |

A lost link and a crashed sim outrank everything else, and their head slumps. Otherwise, a feature can put its own words there, as Go to does for the pilot flying, saying where their aircraft stands ([how a feature shows itself in the EFB app](../how-it-works/how-does-a-feature-show-itself-in-the-efb-app.md)). This pilot's own row has nothing under the name.

The end of a row holds nothing before preflight, except on the pilot flying's row on a joiner's card, where Go to puts Join, which takes the joiner into the pilot flying's flight from the world map. [How does Join set up a joiner's flight?](../how-it-works/how-does-join-set-up-a-joiners-flight.md) has how it works.

Alone in the session, the list ends in a faded row with an empty gray circle where a head would go, and "Send the invite code for others to join". The host's next step is a crewmate joining, so the card points there.

Since each crew row says what's wrong with that pilot, the header has no row for a crewmate ([why the header shows only what needs the pilot](why-does-the-header-show-only-what-needs-the-pilot.md)), and the banner drops a crewmate being in another aircraft and each crewmate's link ([which notifications show on the banner](which-notifications-show-on-the-banner.md)).

## In preflight, and once the flight starts

Preflight is the stretch before the flight starts, when every aircraft is held still while the crew gets ready. It adds Ready to the end of each row, the countdown, the differences between the pilots' setups, and a checklist under the card, and [the card then folds](why-does-the-session-card-fold-as-the-page-scrolls.md) as the page scrolls. [What the Session tab shows in preflight](what-does-the-session-tab-show-in-preflight.md) says the rest, and the docs teach it to pilots in [Preflight](https://docs.dualinput.app/pilots/preflight).

Once the flight starts, the card keeps the code, Leave, and the crew, and preflight's parts go: Ready, the countdown, the checklist, and the line about cockpit interactions. The differences, if there are any, fold to a row of their counts, which opens the list. The heads stop watching the cursor, and the card no longer folds, since nothing waits under it.

## In a test session

A test session is one whose pinned profile, the one every PC loads, is a local build an author saved and hasn't published. While it is, the card shows (`RunsChip` and `TestLine`):

- **On each crew row in the flight**, a chip with the build that pilot's PC runs, by its short hash, the first 7 hex digits: "Loading" while it loads, and "No profile", in amber, if the PC couldn't get it.
- **Under the crew**, "Unpublished profile", the pinned build's short hash, and who saved it, "saved by you" or by name.

When an author saves a new build, every PC in the flight reloads it, and once all of them have, the banner says so once, such as "Your profile edit is loaded on both PCs", or the saver's name in place of "Your", with the hash under it. A click on it opens the Session tab (`notice` in `src/platform/profile-loader/src/test_sessions.rs`).

Two pilots testing a change can't otherwise tell whether a fault they see is real or the change hasn't reached both PCs yet. Two rows that read the same seven characters answer that, with no comparing out loud. A tester flying with the EFB closed still sees the banner.

A published profile shows none of these. Every PC loads only the pinned profile, and a PC that can't get it shows already among preflight's differences.

We settled the card on 2026-10-29 and 2026-10-31, and the test session's hashes on 2026-11-21.
