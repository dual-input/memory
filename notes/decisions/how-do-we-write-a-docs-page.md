---
title: How do we write a docs page?
about: [docs]
date: 2026-12-06
rests_on: [what-goes-wrong-when-agents-draft-docs-pages, what-does-research-say-about-writing-docs]
code: [docs/AGENTS.md, .agents/roles/friction-logger.md]
---

One page at a time, together with the user, who runs Dual Input. We agree on what the page is for and how it's laid out, then write it, and the user reads and approves each change. An AI agent does the writing, but in that conversation, and never goes off to draft a page from a brief (user, 2026-12-06).

We decided this for the pages for profile authors, the people who write the files that tell Dual Input how an aircraft's controls work. What a good page is like, and how to use the site's parts, is in the writing guide, `docs/AGENTS.md`. This note is about how we work, and why the guide is the way it is.

## The steps

1. **Agree on the page's shape in chat,** before writing any of it: the question its reader comes with, what belongs on it and what on the pages around it, its headings, and its examples.
2. **Write each section from the reader's question.** Write the page's one-line description last, once the page has settled.
3. **Work in the user's notes as they come,** one by one.
4. **If the shape is wrong, write it again.** Don't trim it. The first version of the Functions page was put together from sections of another page, so it explained one thing in two places and repeated a neighbor. We wrote it again from nothing (user, 2026-12-15).

## Why no agent drafts a page

- **Judging a draft took the user as long as the page itself.** They had to read all of it to find out what was wrong.
- **A draft pulls you toward its own shape.** While the user weighed other ways to arrange a page, the one in front of them kept getting in the way. How a page is arranged was also the hardest fault to see, and trimming a draft left it in.

Before that, agents drafted the pages for pilots, and we kept count of what the user had to change. [What goes wrong when AI agents draft docs pages?](../findings/what-goes-wrong-when-agents-draft-docs-pages.md) has the counts, and the causes.

## Why the guide gives context and not rules

Our first guide was a list of rules, and the pages written to it wasted their readers' time. Each rule asked for something more, and none for less. In the user's words, "the more rules you add, the worse outcome you get". The pages "will be written by an agent just as capable as you are", so what a writer lacks isn't skill. It's what we know and they can't (user, 2026-11-21).

So the guide says who reads the pages and what each reader wants, gives one test, says what we like in a few lines, and tells what went wrong before. About half of it is how the site's components work. It leaves out, on purpose:

- **Steps for each kind of page.** Each page has a job of its own.
- **Rules about when you may do something,** such as when to use a picture. The writer can judge that.
- **A model page.** An agent would copy its shape onto pages with another job.
- **A guide for each kind of reader.** What we'd learned held for pilots, profile authors, and developers alike, and what differs is small.

It's written in the plain voice it asks for, because writers echo what they read (user, 2026-11-22).

## How to change the guide

A fix for one bad page can easily spoil the next ones, so:

- **Say what the reader should get, not which way to push.** "Shorter" goes too far sooner or later. Where we've failed on both sides, name both.
- **Look first at what fed the writer:** the plan, the sources, the guide's own wording. A new line is the last thing to try.
- **Wait until a mistake repeats.** Fix a one-off on its page.
- **When a line goes in, merge or drop another,** and read the change against the older notes, so that lines don't pile up into rules again.

For example, the guide once said to give a word its pop-up definition at its first use in each section. Pop-ups then turned up on words that the sentence was just explaining. An exception would have been the easy fix. We [said what the pop-ups are for](why-do-words-and-places-in-the-docs-explain-themselves-on-hover.md) and left the rest to the writer.

If agents draft pages again, have new ones write the same pages after each change to the guide. Otherwise you can't tell the guide's effect from the page's.

## Common advice we don't follow

We know these, and left them out on purpose (user, 2026-11-21). Where we name a study, [what does research say about writing docs?](../findings/what-does-research-say-about-writing-docs.md) has it.

| Advice | Why not |
| --- | --- |
| Keep each page to one kind of content, such as steps or explanation | Readers in two studies, and two teams that tried it, wanted the idea beside the task |
| Lay text out for eyes that read in an F shape | The people who named the pattern say it's what a wall of text causes |
| Aim for a reading score, a sentence length, or the share of a page people read | The scores see only the surface, the length limits have no study behind them, and the share comes from people browsing in 2005 |
| Be warm or funny | Asides lower learning. The one exception is the "(heh)" on Who flies, which is the user's own (user, 2026-11-25) |
| Write a page for each version of a task | Dual Input runs on one sim and one system |
| Use a tab for each input device | What you select is in our own apps, whatever you fly with |
| Put instructions for AI agents in the pages | They push down what people came for |
| Mark a page whose feature isn't released yet | It's noise once everyone has updated. We accept that a page can be [ahead of the release](../how-it-works/how-do-the-backend-and-the-docs-go-live.md#why-neither-waits-for-a-release) |
| Put a date on each claim that may go stale, and report the old ones | A change to Dual Input that makes a page wrong also corrects the page |
| Say in the text how we know each thing | That helps someone who checks a design. A page lists its sources in its header, where the build checks that the files among them exist |

## How a page is tried

Before a page that walks through a task goes up, an agent that didn't write it follows it, knowing nothing about the project. It writes a friction log, which marks each place where it was slowed down, had to guess, got stuck, or would have given up. We fix or answer each mark (user, 2026-11-21). Its instructions are in `.agents/roles/friction-logger.md`.

Every team we read about that tests its pages watches readers use them. A flight in the sim for each page would cost us more than it finds, so a person follows only the way from installing to the first shared flight, when friends try Dual Input with us.

## What's still open

- Whether the pages for pilots and developers that aren't written yet get written this way too.
- Whether an agent does better [when told only who reads](../items/try-docs-pages-without-the-writing-guidelines.md), and nothing about how to write.
- Whether an agent's friction log finds what a person's would. As of 2026-11-29, none of the pilots' pages had been through one since the user's changes.

## History

- 2026-12-06: From 2026-11-21, agents drafted each page from a brief, and the user then had it fixed. Later drafts also went through an agent that cut and one that checked. That left the user fewer changes to ask for, but they still had to read every draft in full, and its shape still got in the way.
- 2026-11-21: The first guide was a set of rules. It lasted for four sample pages.
