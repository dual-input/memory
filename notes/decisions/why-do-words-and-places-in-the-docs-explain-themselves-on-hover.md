---
title: Why do words and places in the docs explain themselves on hover?
about: [docs]
date: 2026-11-22
rests_on: []
code: [docs/glossary.yaml, docs/ui.yaml, src/docs-site/components/term.tsx, src/docs-site/components/ui.tsx, src/docs-site/lib/glossary.ts, src/docs-site/lib/ui.ts]
---

So that a reader who's stuck gets help right where they are, and everyone else reads on without noticing. On docs.dualinput.app, some words have a dotted underline. Point at one, tap it, or press it with the keyboard, and a small card opens: a definition if it's a word, a picture if it's a place in one of our apps.

| | A word | A place |
| --- | --- | --- |
| In a page's source | `<Term>preflight</Term>` | `<Ui>Session tab</Ui>` |
| What the page shows | The word, underlined | The place's icon and its name, underlined, with the app's label in bold |
| What the card shows | The definition, and a link to the glossary | A screenshot with the place ringed in red |
| Where it's written | `docs/glossary.yaml` | `docs/ui.yaml` |
| Since | 2026-11-21 (user) | 2026-11-22 (user) |

## Why words

A pilot often lands in the middle of a page, from a link in the app or from a friend. If the page explained a word once, at the top, they've missed it. Explaining it each time would bore everyone who knows it.

Each definition is written once, and the glossary page shows the same ones. The copy of a page that AI tools read can't open a card, so there the word links to its entry in the glossary. Stripe's docs have such cards too.

It's for a word that this reader may not know, and [the writing guide](how-do-we-write-a-docs-page.md) leaves it to the writer to judge. It used to say "at its first use in each section", and then cards turned up on words that the sentence itself was explaining.

## Why places

The tabs of Dual Input's app in the sim's tablet have icons and no words. "Open the Session tab" names something that a pilot has never seen written. So the page shows the tab's icon beside its name, and the card shows where it is. The picture is the whole row of tabs with that one ringed, not the icon alone, so the reader sees what's around it (user, 2026-11-22).

We could have put a screenshot in the page each time, but that takes room from every reader, and most don't need it. Where a step could really lose someone, the page still has one.

`docs/ui.yaml` holds the five tabs today: Session, Traffic, ATC audio, Figures, and Settings.

## What keeps them right

The icons come from the app's own list of tabs, so a new icon there shows up in the docs by itself. The pictures are [taken by a tool](../how-it-works/how-are-the-pictures-of-our-apps-made.md), never by hand. It also writes down where each button and tab is, so a page can ask for one by its name.

The site doesn't build if:

- a page marks a word that isn't in the glossary, or a place that isn't in `docs/ui.yaml`,
- the app no longer has that tab, or its icon can't be found,
- a picture is gone, or nothing in it has the name that the page asks for, for example because the app's label changed and the pictures were taken again.

Two things nobody notices for you: a definition that has become wrong, and a glossary word that no page uses anymore. The build also runs [only after a change is merged](../how-it-works/how-do-the-backend-and-the-docs-go-live.md#the-docs), so build the site yourself before you push.

## In the code

`term.tsx` and `ui.tsx` in `src/docs-site/components/` draw the two, and `glossary.ts` and `ui.ts` in `src/docs-site/lib/` look them up. `tabIcons()` in `ui.ts` reads the tabs from the app's source.
