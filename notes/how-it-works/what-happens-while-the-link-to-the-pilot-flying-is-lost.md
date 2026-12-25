---
title: What happens while the link to the pilot flying is lost?
about: [session/control, architecture/network]
date: 2026-11-25
code: [src/features/take-control/core/src/lib.rs, src/features/take-control/efb/strip.tsx, src/features/pointer-sync/core/src/lib.rs, src/features/pointer-sync/panel/src/module.ts]
---

The pilot flying flies on, and still has control. For a pilot who can't reach them, the aircraft holds still and the shared displays lock, until the connection comes back or that pilot takes control and flies on alone.

The link is the connection between two pilots' PCs. The pilot flying is the one whose aircraft the others follow.

## On the PC that lost the pilot flying

| Since the last data arrived | What happens |
| --- | --- |
| At once | The aircraft [carries on along its path](what-does-a-following-pc-do-when-the-samples-stop.md) |
| After 2 seconds | It holds still, frozen in the air |
| After 5 seconds | The link [counts as lost](when-does-a-link-count-as-lost-and-how-does-it-come-back.md), and the PC tries to connect again every 2 seconds. The shared displays lock, and the banner, Dual Input's panel at the top right of the screen, says "Reconnecting to James" |
| After 30 minutes | The two PCs count each other out. In a crew of two, that ends the session for both |

- **[The displays that lock](when-does-a-display-lock.md)** are the ones Dual Input shares between the cockpits. The aircraft's profile, the file that says what syncs, lists them. Each says "Lost the connection to the pilot flying. Take control to keep flying, or wait for the connection to come back."
- **Switches and knobs don't lock.** What the pilot changes meanwhile reaches the others in the replay once the link is back.
- **In preflight**, before the flight starts, no display locks, and nobody can take control yet.

The pilot flying's own PC goes on as before. Nothing locks there. In the EFB app, Dual Input's app on the sim's tablet, [the row of a crew member](../decisions/what-does-the-session-card-show.md) who can't be reached says "Connection lost".

In a crew of three or more, only the link to the pilot flying does any of this. A lost link to someone else only marks their row.

## Taking control

A press takes control at once, as at any other time, [with the button or the bound key](how-does-a-pilot-take-control.md). It works even if the cockpit was catching up when the link was lost, which would refuse it over a working link.

First the pilot sees a warning, on the banner and under the button: "If you take control, your session might desync." Under the button it ends in Learn more, which opens [the docs on this](https://docs.dualinput.app/pilots/who-flies#taking-control-while-the-connection-is-down) in the pilot's browser, on their desktop.

Taking control lets the aircraft go and unlocks the displays, and the warning goes too.

## When the link comes back

- **If nobody took control**, the aircraft moves back to the pilot flying's, and [a replay](how-does-a-replay-after-a-cut-link-work.md) brings the cockpit what it missed. The displays unlock when it's done.
- **If someone did**, they keep it, since [the newer change of control wins](../decisions/why-is-control-one-value.md). The old pilot flying's aircraft goes to the new one's, and what they changed alone is [dropped and undone](what-does-a-change-of-control-drop.md). Their banner says "Adam took control while you were disconnected", and that their pages and FMS entries may differ.

## Why it works this way

**The pilot flying flies on, and control doesn't pass by itself.** The first rule passed it to the other pilot when the connection dropped. But when a connection drops, neither PC can tell whose end failed. That would take a third party both of them trust. A pilot who sees which links are down, and has been warned, can decide as well as a program could.

**Anyone can take control**, so that a pilot who can't get the connection back can finish the flight.

**The flight doesn't pause.** A pause wouldn't help a pilot whose sim restarted, since they come back to a fresh cockpit either way, and it doesn't suit a flight on an online network such as VATSIM.

**The displays lock** so that their pages stay as they were. The replay repeats the presses the pilot missed, and each has to land on the page it was made on. FS Copilot, another shared-cockpit add-on, locks them in a long outage too.

**The warning is one line** because it can't be explained in one: the old pilot flying may still be in the air, and will jump to this aircraft when they're back. The docs lay that out, and the pilot decides. It shows before the press, since afterwards there's nothing left to decide.

## Short gaps, and what we didn't build for them

A gap shorter than 5 seconds never counts as a lost link. When a direct connection between two homes dies, for example, it [moves to a relay in 2 seconds](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md). The following aircraft is drawn 0.4 seconds behind, so it has to be carried only about 1.6 seconds past the last reading it got, plus whatever the longer way through the relay adds (by arithmetic).

Carrying the aircraft on is the only one of these we built:

- **Holding it still, then letting it jump**, was the first rule. Carried and then eased back, it doesn't stop in the air at every short gap.
- **Sending the last few readings again in each packet** would help little. When one is lost, those just before and after it, each 50ms away, are already there to draw between. And the readings that came too late in our tests were [held up at the relay, not lost](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md), so copies in later packets would have come no sooner.
- **Sending copies through the relay while the direct path is in doubt** isn't possible on one connection. iroh, the library that makes our connections, sends on [one path at a time](how-do-the-pilots-pcs-connect.md).

[Why the 30 minutes](../decisions/why-is-a-cut-link-replayed.md) is with the replay. We settled all of this on 2026-10-10 and 2026-10-11 (decision 037).

## Where to check

- `lost_pf`, `hold_warning`, and `WARNING` in `src/features/take-control/core/src/lib.rs`. `WHO_FLIES` there is the link Learn more opens, so it has to change if the docs rename that page or its heading.
- `lock` in `src/features/pointer-sync/core/src/lib.rs` says when the displays lock, and `LOCK_TEXT` in its panel's `module.ts` what they say.
- `node tools/bench.ts take-control` cuts the link between two cores on one PC. It checks the warning, a takeover, a takeover with a catch-up running, and what the old pilot flying is told once back.

## History

- 2026-11-25: The warning named what would follow: "James may still be flying. If you take control, their aircraft will jump to yours when they reconnect."
- 2026-11-01: The banner was to show the warning after the pilot had taken control, too.
- 2026-10-11: Control was to pass to the other pilot when the pilot flying's connection dropped, and the following aircraft was to hold still through any gap, then jump.
