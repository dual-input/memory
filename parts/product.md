---
name: What Dual Input is for
also: [product, aims, goals, vision, audience, users, kinds of pilots, casual, teaching, by the book, groups, non-goals, scope, v1, first version, ideas, roadmap, what's next, preview, wider release, 1.0, shared cockpit]
date: 2026-12-25
replaces: [record/areas/product/01-aims.md, record/areas/product/02-users.md, record/areas/product/03-v1-scope.md, record/areas/product/04-room-for-later.md, record/areas/product/ideas.md, record/areas/product/log.md, record/areas/product/plan.md]
---

What we want Dual Input to be, who we're making it for, what it won't do, and what comes next. It lets friends fly one aircraft together in Microsoft Flight Simulator 2024, each on their own PC.

What it does today is in the docs, at [What syncs](https://docs.dualinput.app/pilots/what-syncs), and how it does it is in the other parts of this memory.

## What we're making, and for whom

- [What is Dual Input for?](../notes/decisions/what-is-dual-input-for.md) Our aims, and how far we are with each.
- [Who is Dual Input designed for?](../notes/decisions/who-is-dual-input-designed-for.md) Four ways of flying together, and what goes wrong in each.
- [What won't Dual Input do?](../notes/decisions/what-wont-dual-input-do.md)
- [Why does the first version leave out features, but never design?](../notes/decisions/why-does-the-first-version-leave-out-features-but-never-design.md) How we chose what to build first, and what we made room for.

## Where it's going

The first version was finished on 2026-11-29, and new releases have come out since. Two of the releases ahead are projects of their own:

1. [Preview for profile developers](../notes/projects/preview-for-profile-developers.md): the release we send to the people who write aircraft profiles, the files that say what syncs in each aircraft.
2. [Wider release](../notes/projects/wider-release.md): the one for every pilot, after what the preview teaches us.

[How do we plan bigger work?](../notes/decisions/how-do-we-plan-bigger-work.md) says how something gets from an idea to working code.

## The ideas

Each idea is an item, so these lists are always up to date. Run them in the memory's repository, or look through the items on [memory.dualinput.app](https://memory.dualinput.app):

| To see | Run |
| --- | --- |
| What we want and haven't started | `node memory.ts items --status later` |
| What we turned down, and why | `node memory.ts items --status dropped` |

Both list bugs and other work too, and adding `--type feature` leaves only the features. If you have an idea of your own, search for it first, and file it as a `new` item if nobody has.
