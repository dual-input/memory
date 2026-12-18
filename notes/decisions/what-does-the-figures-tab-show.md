---
title: What does the Figures tab show, and why?
about: [efb-app, figures]
date: 2026-12-16
rests_on: []
code: [src/features/avatars/efb/part.tsx, src/platform/efb-shell/src/setup/identity-card.tsx, src/features/avatars/core/src/lib.rs]
---

The Figures tab holds how the crew sees this pilot, their name and their figure's color, the switches that show or hide the figures, and guides that explain what the figures can do in the loaded aircraft. [Figures](../../parts/figures.md) are the simple people, one in each pilot's color, that show where the rest of the crew are in the aircraft and around it. They can't do everything in every aircraft, and a pilot whose figure stops reaching for what they click comes here to look, so the tab says why.

How the figures work in the cockpit is in [the figures' overview](../../parts/figures.md), and the docs teach pilots about them in [Figures](https://docs.dualinput.app/pilots/figures).

## The name and color card

The tab opens on the same card as [first-time setup](why-does-first-time-setup-ask-only-for-a-name-and-color.md): the display name, up to 20 characters, the figure's color from our palette, and a portrait of the figure in that color, whose head turns toward the cursor (`IdentityCard` in `src/platform/efb-shell/src/setup/identity-card.tsx`). The card waits for the tab's first opening, since the portrait aims by measuring where things are, which a hidden page can't.

In a session, a change reaches the crew in that session: a member's entry in the session is rewritten when their name or color changes, so the other pilots' crew lists and figures follow. A new color goes out at once. A new name goes out 0.8s after the last key, so the crew doesn't watch it being spelled, and an emptied field sends nothing, so a pilot always has a name.

## The four switches

Under the card, four switches, in two groups: "Your figure" and "The crew's figures", each with "Inside the aircraft" and "Walkaround", the walk around the aircraft on foot. Version 1's plan had two switches, one for each group, and the tab splits each between inside and outside.

All four start off (`default` in `src/features/avatars/core/src/lib.rs`), since the figures' walking and their reaches for the controls still go wrong. Over the switches, an amber line with a construction barrier says "Figures are a work in progress and quite broken right now". It says "work in progress" and not "experimental", since "experimental" is a profile's status, which the aircraft picker shows as a chip of its own. The line goes, and the switches start on, once [the figures are turned back on](../items/turn-the-figures-back-on.md).

Reduce motion, on the Settings tab, doesn't reach the figures in the cockpit, since these switches are theirs.

## The guides

Three guides at the page's foot, each closed until the pilot opens it:

- **How seats work**: each seat is an invisible bubble, and moving the camera into one gives the pilot's figure that seat, with a drawing of two seats from above.
- **How pointing and clicking works**: Dual Input traces a line from the camera through the pointer to the aircraft's 3D model, and the figure's hand reaches for that spot on the others' screens. To do it, Dual Input reads the aircraft's model files, which Marketplace aircraft usually ship encrypted, so in those the hands stay at rest.
- **How to hide the sim's default avatar**: on a walkaround, the pilot's figure can clash with the sim's own character, so Dual Input adds an invisible uniform to the sim, and the guide walks the pilot to it in the main menu's Customize Identity, under Apparel, Uniforms. It names the uniform by its picture, a dashed outline of a person, since the sim lists a uniform by its picture and not its name.

A guide that opens scrolls the page just enough to show it whole.

## The note at the top

When the figures do less in the loaded aircraft, a note at the top of the tab, in the information color, says why:

- **Its model files can't be read**, so pointing and clicking won't work, with Learn more, which opens the pointing and clicking guide.
- **Its profile has no seats**, so figures show as floating heads only. A profile is the file that tells Dual Input what to sync in an aircraft, and where its seats are.
- **It has no profile**, so figures don't show.

It lights no dot on the tab, since the pilot has nothing to fix.

The note took the place of the figures' notifications on the [banner](../../parts/efb-app/banner.md), the panel that shows notifications over the cockpit. A notification that the model can't be read came up again and again, which was annoying. The one the figures keep there is "This seat is taken", while this pilot's camera is in a seat another figure holds, since the fix is in the cockpit, and a click on it opens this tab, which explains seats.

## "Figure", not "avatar"

Anything a pilot reads says "figure" for Dual Input's people and "avatar" only for the sim's own character, so the two never share a word. The code and the old record still call ours avatars, as in `src/features/avatars`.

## History

- 2026-12-16: The four switches started on, and no line warned that the figures were broken.
- 2026-11-04: A new name or color reached the crew only in the pilot's next session, since a member's entry wasn't rewritten once written.
