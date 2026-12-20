---
title: Can we tell what a pilot's own avatar looks like?
about: [figures]
date: 2026-12-20
evidence: read in files
seen_on: [MSFS 2024 1.9.37.0 from Steam]
---

Yes, on Steam: the sim keeps the avatar a pilot made in its Customize Identity menu as a short list of parts, in plain text, inside its own saved profile. That's enough to describe the person to another PC in well under 2 KB. Where the Microsoft Store's copy of the sim keeps it is unknown.

## What it holds

An avatar is a body and the parts on it. The save has one block for the pilot and one for the copilot the sim draws, each with:

- **A body,** one of six: male or female, and thin, average, or heavy.
- **A voice.**
- **The parts,** each the path of a `.part.cfg` in the sim's own packages: a head, hair, a top, trousers, shoes, and any glasses or headset. A part that comes in several colors has one after its path, as `;Color:9` or `;Var:BROWN`.

The sim's own ready-made avatars are lists of the same form. Each `.part.cfg` then names the model to draw and what each color number means.

## Where it is

In the file `profile_00`, in the folder Steam keeps in step with its cloud: `userdata\<Steam account>\2537590\remote\` in Steam's own folder. The block starts at `<ProceduralGeneration.ProceduralInstance>` and is plain XML. The rest of the file holds the pilot's other settings, in a form of the sim's own, so anything that reads it should take this block and leave the rest alone.

## What we looked for and didn't find

- **A way to ask the sim.** SimConnect and the module's API have the avatar's place, and nothing on its looks (read in the headers of the SDK). The menu shows pictures of the parts but gets only a tab's tiles from the sim, not the list (read in `fs-base-ui`).

## Not checked

- When the sim writes the file after a pilot changes their avatar, so a change could be missed until later.
- What it holds for a pilot who never opened the menu.
- What happens with a part from an add-on that the other PC doesn't have. A model that names a missing file doesn't show at all ([Can our figures be made of the sim's own people?](can-our-figures-be-made-of-the-sims-own-people.md)), so such a part would need a stand-in.
