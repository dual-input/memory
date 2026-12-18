---
title: What rules do the apps' words follow?
about: [efb-app]
date: 2026-11-01
rests_on: []
---

Six: name pilots and never use he or she; say what's happening now in the progressive; leave the period off a tooltip or a toast of one sentence; say "session" where Dual Input means one; say "catching up" for both kinds of catching up; and give everything in a colored box that box's colors. They're for anyone writing words for the EFB app or the banner, including the notifications the core raises for them.

## Pilots by name, never he or she

Dual Input doesn't know anyone's pronouns, so its words name the pilot, or say "they" and "their":

- "Join James?", the question Join asks (`src/features/go-to/efb/join.tsx`), and "Starting your flight where James is" once it's answered (`src/features/go-to/efb/words.ts`).
- "Adam closed their sim", with "They're still in the session." under it (`src/platform/session/src/members.rs`).

## A status is in the progressive

Something happening now takes the progressive: "James is sharing traffic" and "You're sharing traffic" on the Traffic tab's sharing card (`src/platform/efb-shell/src/roles/role-card.tsx`), "Catching up with James" on the banner, and "Reconnecting to the Dual Input service" over a dimmed window. The present simple is for how things work, as in the header's line in preflight, "Sync starts when everyone's ready" (`src/platform/efb-shell/src/header/phase.tsx`).

## No period on one sentence

A tooltip or a toast of one sentence takes no period: "Copied the invite code", "Opening the docs on your desktop", "Coming soon". One of two sentences takes both: "Departure set. Start the flight when you're ready." A notification's detail line is neither, and takes its period: "Nothing syncs until it's back."

## "Session", not "flight"

Where Dual Input means its session, the crew that hosted or joined together, the words say "session": "Leave the session?", "Adam left the session". "Flight" is the flight in the sim, which a pilot can leave and come back to while still in the session, so "Adam left the flight" is a claim about the sim, that Adam's sim is no longer in the flight, as at the main menu, and its card says "They're still in the session." under it. Using "flight" for both would make every one of those lines ambiguous.

## "Catching up" for both kinds

A pilot whose core comes back late gets a catch-up, the crew's current values in one go, and a pilot whose link was cut for a moment gets a replay of the changes they missed. [What comes back](../how-it-works/what-comes-back-after-something-goes-down.md) says which happens when. The banner, the header, and the lines under take control call both "catching up": "Catching up with James", then "Caught up with James" (`src/platform/cockpit-stream/src/lib.rs`), and "Taking control disabled while you catch up". The difference matters to us, not to the pilot, and "replay" sounds like something that has nothing to do with them.

## A colored box takes its own colors

Everything inside a box tinted with a status color takes that color too, its hovers and focus rings included, rather than the app's sky blue, so a box reads as one thing:

- The red box for an add-on from another version holds a red Restart the sim (`src/platform/efb-shell/src/lost-service.tsx`).
- The amber line under take control while the link to the pilot flying is lost ends in an amber Learn more, which reads as a link by its weight and its icon, not by its color (`src/features/take-control/efb/strip.tsx`).

The kit's `Link` takes a `tone` for this, `warning` or `destructive` among them, and its underline on hover is drawn in the link's own color (`src/packages/ui/src/controls/link.tsx`).

## Where these came from

We settled them on 2026-10-29, 2026-10-31, and 2026-11-01, as the app's first screens were written. The words for the figures follow one more: "figure" is Dual Input's, and "avatar" only the sim's own character ([figures](../../parts/figures.md)).
