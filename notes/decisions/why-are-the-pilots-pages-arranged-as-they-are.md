---
title: Why are the pilots' pages arranged as they are?
about: [docs]
date: 2026-12-15
rests_on: []
code: [docs/pilots/, docs/send-a-bug-report.mdx]
---

They follow the order in which a pilot meets things: getting Dual Input, flying with it, what it runs on their PC, and what to do when something's wrong. Each page of the Pilots section of docs.dualinput.app answers one question a pilot asks, and each subject belongs to one page (user, 2026-11-22).

A page is titled with the word pilots search for, so it's Requirements and not "What you need". It goes a level deeper than "How it works" on the matching tab of the EFB app, our app on the sim's tablet.

## Which page owns what

Look here before you add something. Any other page says it in a line and links to its owner.

| Page | Owns |
| --- | --- |
| **Getting started** | |
| Requirements | What both pilots need: MSFS 2024, the same aircraft in the same variant, and the sim's multiplayer off. What we recommend: the same version of the aircraft, and the same scenery |
| Supported aircraft | The list, which the site makes from the live profiles, each aircraft's badge, and what works in an aircraft with no profile |
| Install Dual Input | The download, Windows' warnings, the firewall rule, and finding Dual Input in the sim |
| Start a flight together | Hosting, the invite code, joining, and getting into the pilot flying's flight |
| Preflight | Why it's there, Ready and why it waits, Go without, the checklist, differences between setups, and when it's skipped |
| **Flying together** | |
| Who flies | Taking control, binding a key to it, and taking control while the connection is down |
| What syncs | The one full table, what the aircraft's profile decides, "Couldn't sync", displays and why they lock, and pause |
| Figures | Seats, how figures reach for controls, and hiding the sim's own avatar |
| Sharing AI traffic | Setting it up, missing or extra aircraft, performance, and its limits |
| Sharing ATC audio | How it's shared, its volume, hearing nothing, and its limits |
| Catching up | Getting back in step after a dropped connection, a crash, or a late join, and what it costs to take control instead of waiting |
| Direct vs. Relay | What each means, why a connection is relayed, what to check, where our relays are, and hosting your own |
| **Your PC** | |
| What runs on your PC | What runs inside the sim and outside it, the tray app, other add-ons that replace `VCockpit.js`, and what Dual Input costs when idle |
| **When something's wrong** | |
| Send a bug report | Recordings, the log, and our Discord. It's [above the sections](why-do-the-docs-have-the-sections-they-do.md#what-sits-above-the-sections), and the sidebar links to it |

## What the pages leave out

- **One aircraft's quirks,** such as what the Baron 58P's autopilot does after control passes. These docs are for every aircraft (user, 2026-11-22). A profile's [notes](https://docs.dualinput.app/profile-authors/notes) are the place for them.
- **Which version of Windows, and the Microsoft Store's edition of the sim.** Both wait until we've tested them (user, 2026-11-22).
- **Voice chat.** Crews choose their own (user, 2026-11-22).
- **Messages that say all there is to say,** such as "You have control". Listing every message made each entry repeat its own title, three drafts in a row (user, 2026-11-22).
- **A page about the EFB app.** Once each tab had its page, nothing was left for it.

## Pages we took off the site

Four came off on 2026-11-26 (user). The first three went because our first users are profile authors, whose section had to come first, and because most of these pages served the curious or said what common sense does. Known limits went for the reason in its row. Each comes back once pilots ask for what it holds, and its last version is in Git's history.

| Page | Held | If it comes back |
| --- | --- | --- |
| Update or remove Dual Input, `/pilots/update-or-remove-dual-input` | Updates, why both pilots need the same version, uninstalling, repairing | Nothing settled |
| Common issues, `/pilots/common-issues` | Problems that show no message, such as Dual Input missing from the EFB, or a key that does nothing | It holds issues that pilots really had. It also needs to say what to do when an ATC app's sound can't be captured |
| Notifications, `/pilots/notifications` | The messages with something behind them to explain | It still leaves out the ones that say all there is to say |
| Known limits, `/pilots/known-limits` | What Dual Input can't do yet, last in commit 8c8a0d1d | It may be a roadmap instead. What syncs' table already says whether something syncs, and a feature's limits belong on its own page |

What runs on your PC went with them and came back the same evening. With an app in the sim's EFB, pilots may think all of Dual Input runs inside the sim (user, 2026-11-26).

## Calls you could undo without knowing

The user read and fixed each page by hand, most of them between 2026-11-22 and 2026-11-29. A page shows what's on it, but not that something was tried and taken off. All of these are the user's.

**Requirements**
- It doesn't ask for the same version of Dual Input. Its reader hasn't installed it yet, and it updates itself.
- It doesn't say that profiles download by themselves, since its reader doesn't need that there.
- Multiplayer off stays under Required. It was tried under Recommended.
- A card gives the reason and nothing else.

**Supported aircraft**
- It doesn't explain the badges, nor say that most profiles come from the community. Each row credits its authors.

**Install Dual Input**
- It ends at Dual Input in the EFB. First-time setup asks only for a name and a color, so it gets nothing.
- Smart App Control gets one line of recommendation, with no case for or against it.

**Start a flight together**
- It's about starting a flight, not leaving one.
- **Join** is a convenience, so loading the flight yourself comes first.
- There's no advice on who should host.
- Why "Set up only" exists was left for the user to write, and isn't there yet.

**Preflight**
- It says what preflight is for. An early draft was steps for pressing Ready.

**Who flies**
- "The pilot flying flies (heh)." is the user's own, and the one joke in the docs.
- The heading "Taking control while the connection is down" is where the app's **Learn more** opens (`src/features/take-control/core/src/lib.rs`), so its words can't change alone.
- What it costs to take control then is on Catching up, and only there.

**What syncs**
- One table holds everything, under "Pilot flying" and "Anyone". A crew can be larger than two, so it isn't "either of you".
- "Depends on the profile" is there because each profile decides who moves the levers and the trim.
- It says "Not synced", never "not yet", which would be a promise.

**Figures**
- The title, "Figures (Avatars)", is the only place that calls ours avatars. Everywhere else, an avatar is the sim's.
- Hiding the sim's avatar has a section of its own, with the same steps as the guide on the Figures tab (user, 2026-12-15).
- Three pictures are still placeholders, until [the figures go back on](../items/turn-the-figures-back-on.md).

**Sharing AI traffic**
- It gives no measured frame rates. We had one session with a stand-in for the second pilot, which is no benchmark.
- It says what Dual Input reads and adds as plain fact, with no view on other apps' terms.

**Sharing ATC audio**
- It doesn't tell pilots to turn off their own ATC.
- The caution about the volume mixer is a sentence, not a box.

**Catching up**
- It's about recovering, not about leaving.
- It doesn't suggest taking control while you wait, nor tell you to keep your hands off. The app does that at the time.

**Direct vs. Relay**
- Its reader is stuck on Relay, so it explains only what helps them get off it. How the connection works is for [How things work](../items/write-how-things-work.md).
- Lines about encryption, having no IPv6, and what happens to lost data were cut.
- The table of relays is written by hand while there's one (user, 2026-11-26).
- Hosting your own says to ask us, since there are no instructions yet. Whether we support it before or after the first full release is open.

**What runs on your PC**
- Its reader is only mildly curious, so it's two tables, and a section only for what a pilot may run into (user, 2026-11-29).
- It doesn't name the other tools that replace `VCockpit.js`.
- The box about quitting the tray app says what that costs, and doesn't tell you not to.
- The terminal command is offered to those who are comfortable with one.

**Send a bug report**
- It doesn't ask for the other crew members' logs.
- The words under Privacy are the user's.

## What's left to do on them

- No page has been through the last checks of `docs/AGENTS.md`, under "Finishing a page", since the user's reading.
- A few sentences may still read as if a crew were always two. We write "crew member", never "crewmate". The word is also still the name of a scene the banner's pictures are drawn from, "Crewmates", in `src/platform/banner/dev/stand-in.ts`.
