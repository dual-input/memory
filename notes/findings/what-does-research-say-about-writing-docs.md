---
title: What does research say about writing docs?
about: [docs]
date: 2026-11-21
evidence: documented
seen_on: ["studies, style guides, and docs sites, as read on 2026-11-21"]
---

Start from something the reader wants to get done, show examples that work, say what to do when a step fails, write for one level of reader at a time, and get the facts right before the wording. Those are the points that studies have measured. Much of the other well-known advice is experience and opinion. That doesn't make it wrong, but nobody has tested it.

We read up on this before writing Dual Input's docs. The user, who runs the project, asked that we take no source on trust, so we noted for each claim whether it came from an experiment, a survey, a team's own report, or an opinion. [How do we write a docs page?](../decisions/how-do-we-write-a-docs-page.md) says what we did with it.

## What has been measured

| What they found | Who it was tried on | Source |
| --- | --- | --- |
| A manual built on real tasks, with much less text and help for when things go wrong, took 40% less time to learn from, and its readers got 2.7 times as much done | 19 office temps learning a word processor. With 32 more people, 58% more got done | Carroll, Smith-Kerker, Ford, and Mazur-Rimetz, 1987 |
| The same kind of manual again taught faster and better | 64 students | Lazonder and van der Meij, 1993 |
| Developers want one continuous account, with the reasons and the examples in it, not fragments | More than 440 developers at Microsoft, in surveys and 28 interviews | Robillard and DeLine, 2011 |
| Readers spent about half of their time in the docs, and only about 8% on the page of concepts | 11 developers, watched as they worked | Meng, Steinhardt, and Schubert, 2019 |
| Docs arranged by task, with concepts where they're needed, led to fewer errors, though not to less time in all | 22 developers | Meng, Steinhardt, and Schubert, 2020 |
| Adding usage examples lowered errors | 26 engineers | Sohan and others, 2017 |
| Developers rate wrong, missing, or unclear content as worse than poor presentation | 323 people at IBM | Uddin and Robillard, 2015 |
| Of the mistakes docs can have, wrong install steps and faulty tutorials matter most, each to 65% of those asked | 146 people who work on software | Aghajani and others, 2020 |
| Help that a beginner needs can slow down an expert | A review of many experiments | Kalyuga, Ayres, Chandler, and Sweller, 2003 |
| Speaking to the reader as "you" helps them remember and use what they read. It fades in sessions over about 35 minutes | 3,312 students | Ginns, Martin, and Marsh, 2013 |
| Details that are interesting but beside the point lower learning | 58 studies, more than 7,500 students | Sundararajan and Adesope, 2020 |
| Experts too remember plain text better. The main trouble was a long definition in the middle of a sentence | Two experiments, each with more than 100 lawyers | Martínez, Mollica, and Gibson, 2023 |
| Plain words help, but a hard idea stays hard | People who aren't lawyers, reading contracts | Masson and Waldron, 1994 |
| Everyone new to a complex program stumbles over its vocabulary. Half of those with no technical background used the built-in help | 26 first-time users of Fusion 360 | Kiani and others, 2019 |
| A picture of the whole screen taught better than a cropped one | Readers of a software manual. We don't know how many | Gellevij and others, 1999 |
| Text was easier to use when it was short (58%), easy to scan (47%), or free of sales talk (27%) | 51 web users | [Morkes and Nielsen, 1997](https://www.nngroup.com/articles/concise-scannable-and-objective-how-to-write-for-the-web/) |

Many of these are small, and the oldest tested paper manuals from the 1980s. We trust the direction they agree on more than any one number.

**For AI agents** we found one study, on the instruction files that coding agents read in a repository. In general the files didn't make an agent succeed more often, and they made its work cost over 20% more. The agents did follow the instructions in them, but an overview of the code didn't help ([Gloaguen and others, 2026](https://arxiv.org/abs/2602.11988)). It says nothing about agents reading a docs site.

## What is experience or opinion

- **[Diátaxis](https://diataxis.fr/),** by Daniele Procida, sorts docs into four kinds: tutorials, how-to guides, reference, and explanation. Its author has called it a way to analyze docs, not a tested model (told by Tom Johnson on idratherbewriting.com, 2023-10-18). It makes a good checklist.
- **[Every Page Is Page One](https://everypageispageone.com/),** by Mark Baker, 2013, says that a reader can land on any page first, so each has to stand on its own. We found no study of it, but it fits our docs, since the apps link straight to a page.
- **Most rules in style guides.** We read those of Google, Microsoft, and GOV.UK. They rarely cite a test.
- **Friction logs,** where someone follows a page and writes down each place that slowed them (Aja Hammerly, 2018), and **review in stages** (from interviews with 31 technical writers, [Bhat and others, 2026](https://arxiv.org/abs/2608.26232)). These are what teams do, not something measured.

## Where the sources disagree

**Should a page keep to one kind of content?** Diátaxis says so. The developers in the studies wanted the concept inside the task, though. Two teams that adopted Diátaxis went the same way: [Pigweed's](https://news.ycombinator.com/item?id=42340740) kept the four kinds but not a page for each, and [Canonical's](https://ubuntu.com/blog/moving-toward-diataxis) put some explanation back into its steps. We side with the readers. A page about a task carries the idea it needs.

## Numbers that don't hold up

These get repeated a lot. Don't build on them.

- **"People read 20 to 28% of a page."** That's the most that 25 people could have read while browsing the web in 2005, worked out from how long they stayed ([Nielsen, 2008](https://www.nngroup.com/articles/how-little-do-users-read/)). It doesn't describe someone following steps.
- **"Readers understand all of an 8-word sentence."** Such figures are credited to the American Press Institute, and nobody can point to the study. The usual limits on sentence length are habits.
- **Readability scores.** They count what's on the surface, such as word length, and miss most of what makes text clear (Redish, 2000).
- **The F-pattern,** where the eye reads the top lines and then runs down the left side. Some guides tell you to design for it. The people who named it say it's what readers fall back on when text has no headings, and that it's bad for them ([Pernice, 2017](https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/)).
- **How much time or money good docs save.** The figures we met are what people said about themselves, or differ each time they're retold.

## What we do the same as other sites

We also read seven docs sites: Stripe, FlyByWire, Tailwind CSS, the Rust Book, the guide for people who work on Rust's compiler, Obsidian, and Synaptic's for the A220. Our docs share these with them:

| What | Where we saw it |
| --- | --- |
| A word's definition [opens when you point at it](../decisions/why-do-words-and-places-in-the-docs-explain-themselves-on-hover.md) | Stripe |
| Pilots and developers [each have their own part](../decisions/why-do-the-docs-have-the-sections-they-do.md) | FlyByWire |
| The look, from [Fumadocs](../decisions/why-is-the-docs-site-built-with-fumadocs-on-cloudflare.md) | Synaptic |
| An example marks the lines that changed, and doesn't show the file twice | Stripe |
| The app explains itself, and the docs cover what its screen can't say | Obsidian |

## What we found nothing about

- A task that two people do together on two PCs.
- How well an AI agent works from a docs site.
- Whether a screenshot helps a pilot find a switch in a 3D cockpit, seen from another angle.

## What we know only from a summary

We read some of these only in part, so go to the study before you lean on a detail:

- **The abstract alone:** Lazonder and van der Meij 1993, Sohan 2017, and Gellevij 1999.
- **Someone else's summary:** Martínez 2023, through MIT's news site.
- **How large the effect was, not read:** Sundararajan and Adesope 2020.

All the sites but Stripe's were read through a tool that sums up a page, so we may have missed what they do with pictures.

## Where to check

These hold every source, with how strong we thought it was, and what we'd leave out:

- **Frameworks and studies:** `experiments/areas/docs/results/2026-11-21-frameworks-and-evidence.md`
- **Style guides and how people read:** `experiments/areas/docs/results/2026-11-21-style-and-reading.md`
- **The seven sites:** `experiments/areas/docs/results/2026-11-21-model-sites.md`
