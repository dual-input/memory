---
title: What goes wrong when AI agents draft docs pages?
about: [docs]
date: 2026-11-29
evidence: measured
seen_on: [our own docs pages, 2026-11-21 to 2026-11-29]
code: [docs/AGENTS.md]
---

Mostly, they write down what their sources say, and not what the reader needs. A page comes out long and tiring, even where every fact on it is right. We saw this in November 2026, when AI agents drafted pages for Dual Input's docs and the user, who runs the project, read them and had them fixed, note by note. Nothing about it is special to a flight sim, so it should help anyone who has agents write for people.

## What the user had to change

The best count we have is from the five pages a new pilot reads first, such as Requirements and Install Dual Input. One agent wrote each. The user asked for 66 changes, and we sorted them by cause:

| Cause | Changes, about | For example |
| --- | --- | --- |
| The writer put in what its sources hold | 18 | The installer's splash screen, and how a button called Ready works |
| The site had no good way to show it | 13 | Preflight's list of differences was five sections of bullets, until the site got a box made for such a list |
| Our writing guide left something out | 11 | It didn't say what a page's description is for, so descriptions listed the page's steps |
| Our plan for the page became the page | 8 | A list of what the page should cover turned into its headings |
| The writer misread the code | 7 | A warning has one wording for a date and another for a time, and the page gave only the first |
| Taste in wording | 7 | |
| Only the user knew what a feature is for | 6 | A button that saves a pilot some clicks was written up as a step everyone has to take |

The counts are rough, and add up to a little more than 66. What they say about the work:

- **About two thirds could be caught before a person reads the page.** Those are the sources, the guide, the plan, and the misread code.
- **About 13 went away for good** once we built what the site was missing.
- **About 13 need the person.** No agent could know what a feature is for if nobody had written it down, and taste is taste.

Knowing about a mistake doesn't prevent it. The guide already named the most common one, and the writers still made it, with a list of everything the sources hold open beside them.

## Where the mistakes come from

Much of it was what we gave the writers. In one round, about half of the faults came from how we'd planned and briefed the pages.

- **Rules that ask for more.** Our first guide was a list of rules, such as saying after each step what the reader should see. None said what to leave out. One page took about 190 lines for about 8 actions, and its first rewrite about 45.
- **A plan that lists contents.** Told that a page has "preflight, Ready, and the differences", a writer covers all three. Told what the reader wants to find out, it chooses.
- **Facts handed over as material.** We gave each writer its part of a list of 213 facts, and exact numbers and rare cases went straight onto the pages.
- **Two writers at once.** Both explained the same notifications in full, because neither brief said which page they belonged to.
- **Sources that say how and never why.** Our design notes said how a feature worked and not what it was for, so the pages did the same.
- **The voice of the guide itself.** Three pages had nine sentences with a second fact hung on the end by "which". The guide was written that way too, and writers echo what they read.

[`docs/AGENTS.md`](https://github.com/dual-input/dualinput/blob/main/docs/AGENTS.md#what-went-wrong-before), the writing guide we have now, sorts the mistakes themselves into four kinds, each with examples.

## What we tried

| When | How the pages were drafted | What came of it |
| --- | --- | --- |
| 2026-11-21 | Four sample pages, from a guide made of rules | Long pages that explained the screen, the rare cases, and how the code decides. The hardest faults to see were in how a page was laid out. We deleted all four, so later writers wouldn't copy them |
| 2026-11-21 | Three subjects, from a new guide that says who reads and what they want | A pilot's page of about 30 lines, "much better" (user) after a few fixes, and a developer's of about 95. A profile author's page was written twice, about 210 lines and then 180, still with too many jobs on one page |
| 2026-11-22 | Three real pages, from a list of facts and a plan | The round where half of the faults were our planning. Four faults from the day before came back almost word for word |
| 2026-11-22 | The five first pages above, one writer each | 7 to 24 changes a page, about 13 |
| 2026-11-23 | Four pages on flying together, each by a writer, a second agent that cut, and a third that checked | 7 to 10 changes a page, about 9 |

Two more pages from the one-writer batch, Catching up and Direct vs. Relay, took 19 and 15 changes. A fifth page on flying together isn't counted, because we'd reworked it ourselves before the user read it.

## What helped

- **Three agents to a page and not one.** What was left for the user was mostly purpose and taste. The third agent still missed things. A page said that the engine levers always follow the pilot flying, where each aircraft's profile decides that. The writer likely had it from our own design notes, and the checker let it pass.
- **A brief that gives the reader's need,** names the pages around this one and what each covers, and says that most of the list of facts isn't for the page.
- **The description written last.** Written first, it sums up a plan, not the page.
- **Writing a section again from its reader's question.** Trimming a bad draft keeps its order and its facts, and packs them into fewer sentences. Twice we trimmed Catching up, and twice the user found the result bad. The agent that cuts may do the same (inference).

## How far to trust the numbers

- They're one reader's changes, and one change can hold several edits.
- The pages differ in length and subject. Pages made the same way took from 7 to 24.
- We improved the guide, the plan, and the briefs in the same days that we added the second and third agent. So the drop from about 13 to 9 isn't due to those two alone (inference).

## What came after

Since 2026-12-06, we write the pages for profile authors with the user, one at a time, and no agent drafts them. [How do we write a docs page?](../decisions/how-do-we-write-a-docs-page.md) says how, and why. Whether agents do better with no writing guide at all is [still to be tried](../items/try-docs-pages-without-the-writing-guidelines.md).

## Where to check

- **The user's notes on the first rounds** are only in the history of Dual Input's repository, as `record/areas/docs/results/2026-11-22-reading-notes.md`, which went on 2026-12-25
- **The pages a new pilot reads first:** `experiments/areas/docs/results/2026-11-22-pilots-fixes.md`
- **The pages on flying together:** `experiments/areas/docs/results/2026-11-23-flying-together-fixes.md`

The last two give the cause of most changes beside it.
