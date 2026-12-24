---
title: What does the Session tab show before a session?
about: [efb-app/session-tab]
date: 2026-11-02
rests_on: []
code: [src/platform/efb-shell/src/session/start-side.tsx, src/platform/efb-shell/src/session/home-rest.tsx, src/platform/efb-shell/src/session/guide.tsx, src/platform/efb-shell/src/session/session-tab.tsx]
---

The start card: the aircraft loaded in the sim, named before any flight, then Host a session and a box for an invite code with Join. Under it, a first visit shows a short guide, and later visits show the profile authors' notes, the pilot's figure, or what still works in an aircraft Dual Input has no profile for. Host and Join answer inside the card, refusals included. This page is called home. It's the [Session tab](../../parts/efb-app/session-tab.md)'s until a session starts, and the docs teach pilots to use it in [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together).

## The start card

Its top names the loaded aircraft: the maker in small muted text, the model large, and the tail number under it, with a chip on the right for how well a shared cockpit works in it. The chip is the profile's status, as the [aircraft picker](../how-it-works/how-does-the-aircraft-picker-load-an-aircraft.md) shows it, or an amber "Not supported yet" when no profile covers the aircraft. With no aircraft loaded yet, there's no top at all.

Under it come Host a session, a line "or join with a code", and the code box, two groups of three slots, with Join beside it. Join stays disabled until all six characters are in, and Enter in the box presses it. Clicking the empty box joins with a code on the clipboard, if one is there. How a join reaches the crew underneath is in [how a pilot joins a session](../how-it-works/how-does-a-pilot-join-a-session.md).

We put the aircraft first because a session flies the host's aircraft, so it's the first thing a pilot about to host should check.

## How it names the aircraft before any flight

The sim loads an aircraft at the main menu, before any flight, and tells SimConnect: in the A2A PA-24, the sim sent `AircraftLoaded` when the main menu loaded it, and again 381s later for the flight (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-07, `experiments/areas/flight-controls/results/p03-mask-at-start-2026-10-07-21-11-40.txt`). So home can name the aircraft at the main menu and at the world map, in a session or not.

At each load, the core's sim service reads `A:ATC ID` once for the tail, and looks through the packages folders the sim's `UserCfg.opt` names for the aircraft's `aircraft.cfg`, whose `ui_manufacturer` and `ui_type` are the maker and model (`name_aircraft` in `src/platform/sim-service/src/aircraft.rs`). Any of the three can be missing. A streamed aircraft keeps no folder on disk, so it has no maker or model, and the card then says "This aircraft". Whether `A:ATC ID` reads at the main menu or the world map hasn't been measured, so the tail may not show until a flight loads.

## The first visit's guide

On a pilot's first visit, a guide fills the room under the card, headed "Welcome to Dual Input". It has five pages: Flying together, Who flies, Preflight, Profiles, and an aircraft check, which says whether Dual Input supports the loaded aircraft. Where it doesn't, the check says the cockpit won't sync but the crew can still fly together, and links to the aircraft picker.

Dots under the page show where the pilot is, and each one turns to its page. Back and Next turn one page, and a page drifts in from the side it comes from. Skip guide, on every page but the last, and Done, on the last, close it for good: the app saves that the guide is done as a setting, so it never shows again on this PC. As it sinks away, "Have a nice flight!" fades in on the page by itself, holds for 1.5s, and fades out.

Traffic and ATC audio aren't in the guide, since their own tabs explain them ([what the Traffic and ATC audio tabs show](what-do-the-traffic-and-atc-audio-tabs-show.md)).

## Later visits

With the guide done, the room under the card holds one of three things (`HomeRest` in `src/platform/efb-shell/src/session/home-rest.tsx`):

- **The authors' notes**, when the aircraft's profile has any: a handwritten slip ([why the authors' notes are a handwritten slip](why-are-the-authors-notes-a-handwritten-slip.md)).
- **The pilot's figure**, standing, when the profile has no notes. It follows the cursor and reacts to Host, the code box, and Join, as [how the app draws and moves the pilots' figures](../how-it-works/how-does-the-app-draw-and-move-the-pilots-figures.md) describes. With [Reduce motion](../how-it-works/what-does-reduce-motion-change.md) on, it moves in a few held poses.
- **What still works**, in an aircraft no profile covers.

## An aircraft with no profile

In an aircraft Dual Input has no profile for, home keeps Host and Join, and the room under the card says "Dual Input has no profile for this aircraft yet", then lists what the crew can still do: share flight and physics, pass control between each other, and share traffic and ATC. Under "Other options" it offers Switch to a supported aircraft, which opens the aircraft picker, and Learn how to build a profile, which is disabled with a "Coming soon" tooltip until its page exists.

It's amber everywhere, the chip and the heading's triangle, and never red, because a session in such an aircraft still flies together: flight-model sync, control, traffic, and ATC all work without a profile. Only the switches, knobs, and displays don't sync, and the pilots' figures don't show in the cockpit. The docs say the same to pilots in [Supported aircraft](https://docs.dualinput.app/pilots/supported-aircraft).

## How Host and Join answer

Everything about an attempt shows in the card, under the control that started it:

- **Host** turns into a spinner and "Starting your session…", then a check and "Session started".
- **Join** turns into a spinner, then a check.
- **The code box locks** while our servers answer, and both buttons are disabled.

Host stays "Starting" until the session's connection to other pilots has opened, about 35ms after our servers answer on our development machine (2026-11-02). A session that can't open that connection ends before it ever shows. "Session started" holds for 0.9s, or 0.4s with Reduce motion on, and then the card turns into the [session card](what-does-the-session-card-show.md).

The same states show when the core starts an attempt by itself, as when the pilot clicks the empty box with a code on the clipboard.

## Each refusal

A refusal opens in a red box under the control that asked (`refusalWords` in `src/platform/efb-shell/src/session/start-side.tsx`):

| Why | Title | What it adds |
| --- | --- | --- |
| The PC seems offline | "Your PC seems offline" | Dual Input needs the internet, so check the connection and try again |
| Our servers don't answer | "Couldn't reach our servers" | Try again in a moment |
| The connection to other pilots won't open | "Dual Input couldn't open its connection to other pilots" | Try again, and ask on our Discord if it keeps failing |
| No session has the code | "No session has this code" | Check it with the host. The code's slots turn red too |
| This pilot's version is older | "Your Dual Input is older than the host's" | Both versions, and Restart the sim to update |
| The host's version is older | "The host's Dual Input is older than yours" | Both versions, and that the host needs to leave the session and update |
| Too many wrong codes | "Too many wrong codes" | That joining is paused until a time, in the pilot's own clock, and to contact us on our Discord if it's a mistake ([why the backend limits it](../how-it-works/how-does-the-backend-stop-someone-guessing-a-code.md)) |

The first three can answer Host or Join, and the rest only Join. Typing in the code box again clears a Join's refusal.

- **Restart the sim to update** asks first, "Restart the sim?", as [every dangerous action does](how-does-the-app-confirm-a-dangerous-action.md). Then the tray app closes the sim, installs the update, and starts the sim again ([why the EFB app talks to the tray app directly](why-does-the-efb-app-talk-to-the-tray-app-directly.md)).
- **The host's older version** gets no button, since there's nothing the joiner can do: a host can update only outside a session, where the app offers the update ([why the header shows only what needs the pilot](why-does-the-header-show-only-what-needs-the-pilot.md)).
- **A command the core turns down** shows its own words in the same red box, such as "Set the name your crew sees first".

A pilot's PC refusing the other's connection reads in the same words as our servers' refusal for the same difference, since both stop one join.

## The wait, with Cancel

After 6s with no answer, a plain line opens under the control with Cancel: "This is taking longer than usual." while our servers haven't answered, and "Still trying to reach the host…" once our servers have found a join's code and Dual Input is reaching the host. A normal attempt is done well under 2s, and by 6s a joiner has dialed the host again twice, since it redials every 2s, so a pilot who sees the line has waited longer than any normal attempt.

Cancel stops the attempt and keeps the code in the box, so trying again is one press. A join that's reaching the host stops by itself only once the backend says the session is over, or after 30 minutes with no answer, so Cancel is the quick way out.

We settled home on 2026-10-26 and 2026-10-29, how Host and Join answer on 2026-10-29 and 2026-11-01, and that Host waits for its connection on 2026-11-02.
