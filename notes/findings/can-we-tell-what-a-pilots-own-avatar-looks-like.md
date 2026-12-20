---
title: Can we tell what a pilot's own avatar looks like?
about: [figures]
date: 2026-12-20
evidence: read in files
seen_on: [MSFS 2024 1.9.37.0 from Steam]
---

Yes, on Steam: the sim keeps the avatar a pilot made in its Customize Identity menu as a short list of parts, in plain text, inside its own saved profile. That's enough to describe the person to another PC in well under 2 KB, and to put them together: our test pilot's own avatar sat in the Baron 58P's right seat on 2026-12-20, built from that list. Where the Microsoft Store's copy of the sim keeps it is unknown.

## What it holds

An avatar is a body and the parts on it. The save has one block for the pilot and one for the copilot the sim draws, each with:

- **A body,** one of six: male or female, and thin, average, or heavy.
- **A voice.**
- **The parts,** each the path of a `.part.cfg` in the sim's own packages: a head, hair, a top, trousers, shoes, and any glasses or headset. A part that comes in several colors has one after its path, as `;Color:9` or `;Var:BROWN`.

The sim's own ready-made avatars are lists of the same form. Each `.part.cfg` then names the model to draw and what each color number means.

## From the list to a person

`experiments/areas/avatars/p58-avatar-in-cockpit/avatar.mjs` turns the list into the sim's files, which a package of ours then puts together as [Can our figures be made of the sim's own people?](can-our-figures-be-made-of-the-sims-own-people.md) describes. Each `.part.cfg` names its model, and the model's files and textures are in folders beside it. Three things took working out:

- **A color** is a line of the part's `.part.cfg`: `Color:9` is `color.9` in its `[Material]` blocks, `Var:BROWN` is the `[PartVariation]` with that name, and a part with neither has color 0. The sim's models come plain, so a colored part is a changed copy of the model's short description, made on the PC itself, with the color as its base color. Those numbers are sRGB, so turn them to linear first. Used as they stand, a color the sim calls black came out grey. Turned to linear, the figure matched the avatar, by the word of the pilot who made it (both seen on 2026-12-20).
- **The arms aren't in the list.** Each part says which sections of the body it covers. A long-sleeved top lists "Forearms", and takes only the sim's hands (`Arms_Hand`). A short-sleeved one doesn't, and takes its whole arms (`Arms_Long`). The head's `.part.cfg` says which skin they have.
- **The body** picks the skeleton. An average man's is the one our sums for the arms were made on. The heavy and thin ones haven't been tried, and nor has a woman's.

## Where it is

In the file `profile_00`, in the folder Steam keeps in step with its cloud: `userdata\<Steam account>\2537590\remote\` in Steam's own folder. The block starts at `<ProceduralGeneration.ProceduralInstance>` and is plain XML. The rest of the file holds the pilot's other settings, in a form of the sim's own, so anything that reads it should take this block and leave the rest alone.

## What we looked for and didn't find

- **A way to ask the sim.** SimConnect and the module's API have the avatar's place, and nothing on its looks (read in the headers of the SDK). The menu shows pictures of the parts but gets only a tab's tiles from the sim, not the list (read in `fs-base-ui`).

## Not checked

- When the sim writes the file after a pilot changes their avatar, so a change could be missed until later.
- What it holds for a pilot who never opened the menu.
- What happens with a part from an add-on that the other PC doesn't have. A model that names a missing file doesn't show at all ([Can our figures be made of the sim's own people?](can-our-figures-be-made-of-the-sims-own-people.md)), so such a part would need a stand-in.
