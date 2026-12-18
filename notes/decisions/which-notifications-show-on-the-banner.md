---
title: Which notifications show on the banner?
about: [efb-app/banner]
date: 2026-11-21
rests_on: []
code: [src/engines/messages/src/clients.rs, src/platform/clients/src/lib.rs, src/platform/clients/src/panels.rs, src/platform/banner/src/note.ts, src/platform/sim-service/src/announce.rs, src/platform/core-helper-service/src/life.rs, src/platform/cockpit-stream/src/lib.rs, src/platform/session/src/members.rs, src/platform/profile-loader/src/test_sessions.rs, src/features/take-control/core/src/lib.rs, src/features/rate-and-pause/core/src/lib.rs, src/features/state-sync/core/src/notices.rs, src/features/avatars/core/src/crew.rs]
---

The banner carries what a pilot has to see with the EFB closed: anything that stops Dual Input working, who has control, what's happening to their cockpit, and what a crewmate just did. Everything else shows in the EFB app, where it's explained or acted on, and nowhere else.

The [banner](../../parts/efb-app/banner.md) is Dual Input's panel at the top right of the sim's screen. A pilot with the EFB, the tablet, closed doesn't see the app at all, so anything that stops every feature, such as the core going, has to reach the banner. The core is the program pilots know as the Dual Input service. A notice that a pilot needs only while looking into a feature waits in that feature's tab, so the banner stays short.

What each notification says belongs to the part of Dual Input that raises it, in its own words, such as [what a pilot sees of sync](../how-it-works/what-does-a-pilot-see-of-sync.md). This note says which ones there are, and why.

## Three levels

A notification is information, a warning, or trouble (`Level` in `src/engines/messages/src/clients.rs`). Trouble is kept for what costs the pilot a feature, which is trouble in Dual Input's own pieces. The level picks the card's icon, and which cards keep their places when they don't all fit ([the box](why-is-the-banner-a-box-of-opaque-cards.md)). No notification carries a button in v1: the type has room for an action, and nothing sets one.

A unit raises a notification with `clients::notify` and clears it with `clients::clear_notification` (`src/platform/clients/src/lib.rs`), and the clients crate lists every one up in the slice `notifications`, which the banner and the header both read.

## Held while its cause lasts

| What | Level | Raised by |
| --- | --- | --- |
| The link to the pilot flying is lost, with take control's warning under it while this pilot could take control | Warning | Take control |
| Catching up, one word for a late joiner's catch-up and for a short outage's replay ([the words' rules](what-rules-do-the-apps-words-follow.md)), led by a spinner | Information | The cockpit stream |
| The pilot flying is in the pause menu, on everyone else's banner | Information | Rate and pause |
| The service reconnecting, or gone | Trouble | The banner itself, [below](#trouble-only-the-banner-can-tell) |
| The panel bridge, our code in the cockpit's screens, didn't load | Trouble | The clients crate |
| Our WASM module, our code inside the sim, missing or from another build, or stopped | Trouble | The sim service |
| The core's Windows helper is down | Trouble | The core helper service |
| Something the helper can't do for a feature: listen for a bound key Windows refuses, watch the mouse, or capture or play audio | Warning | The core helper service |
| This pilot's camera is in a seat another pilot's figure holds ([the Figures tab](what-does-the-figures-tab-show.md)) | Information | Avatars |

Each of the four rows of Dual Input's own pieces lands on the EFB app's header too, as a row there, so a pilot who dismisses its card loses nothing ([the header](why-does-the-header-show-only-what-needs-the-pilot.md)).

The pause menu's line stays because it explains an aircraft that's frozen, or that the pilot flying is away from the controls. Anyone can open that menu, since Dual Input syncs only active pause, and whether the menu stops an aircraft in flight is unmeasured.

## Shown once

A one-time card stays 6s, and the core drops the notification soon after, so a page that opens later doesn't show old news.

| What | Level | Raised by |
| --- | --- | --- |
| Control passing to this pilot or another | Information | Take control |
| A press to take control refused, with the reason | Warning | Take control |
| For a pilot flying who lost control through a lost link, once they're back, that what they changed alone was undone | Warning | Take control |
| A crewmate leaving the session, leaving the flight, or closing their sim | Information | The session crate |
| A crewmate's sim crashing | Warning | The session crate |
| A crewmate back in the flight | Information | The session crate |
| A catch-up or replay ending | Information | The cockpit stream |
| A control that couldn't sync, once per control at each load, with several close together on one card | Warning | State sync |
| In a test session, every PC in the flight having loaded a new save, naming who saved it ([the session card](what-does-the-session-card-show.md)) | Information | The profile loader |

A crewmate who leaves the flight, closes their sim, or crashes is still in the session, and their card says so.

## Shown elsewhere

| What | Where |
| --- | --- |
| The output device missing | The Settings tab ([what it holds](what-does-the-settings-tab-hold.md)). The helper's failures with the output device and its lists reach only the log |
| Traffic's counts of aircraft missing | The Traffic tab ([the tabs](what-do-the-traffic-and-atc-audio-tabs-show.md)) |
| An aircraft's model files that can't be read | The Figures tab |
| The PC offline, our servers out of reach, the firewall, and an update | The header |
| Host and Join refused, a PC refusing the other's connection, and a connection to the other pilots that won't open | The start card on home ([before a session](what-does-the-session-tab-show-before-a-session.md)) |
| A recording that stopped | The Settings tab |

Traffic's warnings are about a feature a crew may not use, and a pilot with traffic trouble looks in its tab. The figures' notice that a model can't be read popped up again and again, which was annoying.

## Dropped

- **A warning after taking control through a lost link.** By then the deed is done, so its words went onto the lost link's line, where the pilot reads them before taking control.
- **A crewmate in another aircraft**, and **each crewmate's link**, which their crew row shows.
- **A joiner told to load the pilot flying's aircraft**, since Join, the button that sets up a joiner's flight at the pilot flying's, says how to get in.
- **A crash's ask for a bug report.**
- **A notification for our package missing from disk or from another version.** The core checks nothing of our package on disk, since our WASM module's status covers it: a module that stays unheard for 3s or comes from another build raises the one notification for our package. A page of ours from another version shows in the EFB app's own box ([without the core](what-does-the-efb-app-show-without-the-core.md)).

We settled the levels and the lists on 2026-11-01, with the test session's line added on 2026-11-21.

## Trouble only the banner can tell

When the core goes, no core can raise a notification, so the banner's page raises its own card from the state of its link: one while it reconnects, and another once no core answers (`serviceNote` in `src/platform/banner/src/note.ts`). It waits for the page's first connection, since every page starts with no core heard. While reconnecting it keeps the core's cards up, since a restarted core is back in about 2s, and once the core is gone it drops them, since nothing would ever clear them. With the EFB open, the app's own screen says the same ([without the core](what-does-the-efb-app-show-without-the-core.md)).

## Trouble no notification tells

- **Our own pages.** An EFB app, a banner, or another page of ours that doesn't connect, or connects from another version, reaches only the core's log, since the EFB app and the banner are where a notification would show. The EFB app shows a mismatch in its own box.
- **The panel bridge waits only where it's needed.** Its check fires when no cockpit panel says hello within 10s of a profile loading, and only under a profile that a panel module, code of ours run in the cockpit's screens, says it serves (`no_panel` in `src/platform/clients/src/panels.rs`). An aircraft can have no cockpit panels, such as a balloon, and raises nothing. It clears once a panel connects or the profile unloads. Its words name the likeliest cause, another add-on's `VCockpit.js` replacing ours, which the docs explain in [What runs on your PC](https://docs.dualinput.app/pilots/what-runs-on-your-pc#other-add-ons-that-replace-vcockpitjs). The core doesn't search other packages for one.
- **The WASM module is watched while any routine is fed**, preflight's hold among them, rather than in a session, because the sim service sits below the session crate and can't read it. In v1 a routine is fed only in a session.
- **A helper failure after its want went off**, such as a key unbound by the time Windows refused it, reaches only the log, since its warning would hold until some later change cleared it.

## Left open

- A list of sync failures on the Session tab, which we set aside until a need shows. So a click on that card lands on the Session tab with nothing there to list them.
- A connection refused once a session is under way, which has no start card to show it, so only the log says so. The same goes for a core back from a crash whose connection won't open: its session ends, and only the log says why.
