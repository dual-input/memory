---
title: What did we keep out of each profile authors' page?
about: [docs]
date: 2026-12-16
rests_on: []
code: [docs/profile-authors/]
---

Mostly things its reader could see for themselves, didn't need yet, or would find on another page. The Profile authors section of docs.dualinput.app teaches people to write a profile, the file that says what to sync in one aircraft. We agreed most pages' shape with the user, who then read them, so a page that seems to lack something may lack it on purpose.

Look up the page you're about to edit. What's below is what the page itself can't show you: what was taken off, or worded another way, and why. Nearly every call is the user's, from the dates given. [Why are the profile authors' pages arranged as they are?](why-are-the-profile-authors-pages-arranged-as-they-are.md) has the order, and the words all of them use.

## Overview

2026-12-06 to 2026-12-14.

- It isn't called What to expect, which promises to say what the work asks of you, such as some JavaScript. It isn't Building a profile either, which read as a second name for the part after it.
- It's no list of requirements, because nothing in an author's setup can stop them.
- The numbered tiles have no links, so a newcomer doesn't open every page at once.
- The tile about writing entries shows a simple one. A write function looks harder than it is to someone new.
- The tile about publishing leaves approval to Submit your profile.

## Install the tools

2026-12-06 and 2026-12-09.

- It starts at VS Code, since an author already has Dual Input, and names no version of VS Code.
- It doesn't mention the extension's walkthrough. That [opens by itself only for some people](../findings/when-does-vs-code-open-an-extensions-walkthrough.md), and the page gives one way that works for everyone.
- It opens a new window first because the button it needs shows only in a window with no folder open.

## Your first entry

2026-12-06 and 2026-12-07.

- It says nothing about what to do if the value doesn't change. Too many things can cause that.
- Run is left out. The author saves and uses the recorder, and a save takes only a second or two.
- It ends at the recorder, with no list of where to go next. The sidebar goes on in order.
- The rule for the file's name comes at the start, so a submission isn't sent back to rename it.
- The example is the beacon because its variable and event work in most aircraft.
- Videos would show some steps best, but wait until the extension's look settles, since they'd be retaken by hand.

## How syncing works

2026-12-08 and 2026-12-13.

- It holds the idea alone. Taken off: an example of a catch-up, how writes are checked, "Couldn't sync", the replay after a short drop, the order of writes, who may move a control, what to leave out of a profile, and a link to the pilots' Catching up.
- The first sentence is the user's own wording.
- Drawings of the four steps were tried and dropped, and so was a passage on syncing "values, not actions".
- About other shared-cockpit tools, we can say that they apply each change once. We can't say that they keep no state, since both that we know send a variable's new value.

## What's in a profile

2026-12-07.

- It isn't called The profile format, which would promise all of it.
- It doesn't say who may set the status `flawless`. An author sets every status, and whether that one should take more than their word is open.

## Variants

2026-12-08.

- Each form of an aircraft is a configuration, never a version, which reads like an update's number.
- Variants apply to a configuration. A configuration doesn't do anything.
- The Add panel's choices get no tour.
- An asterisk "doesn't cross a `/`", and that's all it says. The editor explains the rest to whoever runs into it, and why the rule exists is our concern.
- The section on filtering is about what the editor shows, and says so, because it's easy to take for what loads.

## Modules

2026-12-08.

- Modules read as anyone's work, not ours, since many will come from the community.
- It doesn't cover an aircraft that runs its own fuel model. That's for its profile to deal with.
- The conventions are only the ones the checker doesn't enforce.

## Notes

2026-12-16.

- It doesn't say whether something belongs in the notes or on the preflight checklist. Each page says what its block is, and the author picks.
- It's "the aircraft", never "your aircraft". Someone else makes it.
- The examples are about syncing. Notes aren't for general advice on the aircraft.
- The second example has notes for the whole profile and for two controls together, so nobody thinks they have to choose.
- Nothing says how to see the notes in the app, since the opening says where they show.
- The examples' text is also in `src/platform/efb-shell/dev/notes-sample.ts`, which the pictures are drawn from. Change both together.

## Preflight checklist

2026-12-15.

- It gives no advice on when to write an item, or what makes a good one, until someone needs it.
- It says the checklist is for anything pilots should do before flying. "What Dual Input can't sync" was our first idea, and too narrow.
- The pictures come from the scenes `preflight-authors-items` and `preflight-a-shadow-value`, which hold the same items. Change both together.

## Reading and writing

2026-12-09 to 2026-12-15.

- The table of variables and events says what each is, not how an entry writes it.
- `Z:` is a "scoped local variable". The SDK also calls it a Custom SimVar, which reads as if it were an `A:` variable.
- `B:` promises no value to read, since many aircraft give none.
- The SDK "lists them", not "lists them all".
- One of the two examples of a write function, the Baron's key, reads a plain variable. With `instrument()` in both, functions would seem tied to it.
- A switch where each position has an event of its own, such as an ELT's, isn't an example. A simpler way to write one may come.
- Nothing says that the map range is made up.
- Left to Reference: how `wrap` works, `expect()`, `wait()`, and the details of counting events. `pace` has no line at all.
- A sentence that named a page for finding variables was cut.
- Each part is explained as if for the first time, with no leaning on How syncing works.

## Ownership

2026-12-13.

- A section on values the aircraft moves by itself, such as the trim under the autopilot, was cut. What Dual Input does there is in [Why does an entry the aircraft drives stop syncing?](why-does-an-entry-the-aircraft-drives-stop-syncing.md)
- So was a line saying that Run refuses such an entry when you aren't the pilot flying. Run says it itself.

## Tolerance

2026-12-13.

- The description is "Skip tiny changes." "Suppress frequent changes" would be wrong, since a tolerance goes by size, and "ignore" is the name of another field.
- It gives no advice on which number to pick.
- It doesn't say whose gyro drifts, neither the Cessna's nor every aircraft's.

## Side effects

2026-12-13.

- The example is made up. As of that day, no published profile used `ignore`. It still has to work as the page says.
- A paragraph saying that an entry which reads a value needs no `ignore` was cut.

## Advanced techniques

2026-12-14.

- A technique is what worked somewhere, never the way to do it. Another aircraft may behave differently.
- It isn't about the Cessna, though many of the examples are its.
- The problems run from the most common to the rarest.
- The problem of a control that springs back names no cause, since that may differ by aircraft.
- It says only what a reader couldn't assume, and its code has a comment on each step for those who don't know JavaScript.
- Left out: `.fallback()`, which is on Functions; the START position of the Cessna's magneto key, which didn't sync as its profile writes it; and electrical lines and breakers, which are a kind of control and not a technique.
- The component's path in the ADF example is made up, since no profile does that yet.

## Displays

2026-12-13.

- "Simply", under Known limits, is the user's word for how plain the mechanism is. A style check flags it, and it stays.
- Cut: how to tick a display, the command that opens the list, and when a display needs its full key. [Which displays does a profile sync?](../how-it-works/which-displays-does-a-profile-sync.md) has the first and the last, and [how does the display picker work?](../how-it-works/how-does-the-display-picker-work.md) has the command.
- WASM panels get one sentence, with no advice on testing them.

## Testing

2026-12-14.

- It lists the ways to test and what each is for. It isn't steps, since the tools explain themselves.
- Left out: what to test alone and what with someone, which is the author's call; the recorder's rules; and what the Sync log's words mean, which the log says on hover.
- The other pilot is "someone else". "Crew" reads oddly for a test.
- It's called Testing because "Test your profile" sounds like an order.

## Submit your profile

2026-12-14.

- It holds the main path alone. Left out: what happens if the profile changed while you worked, or if someone else's change to it is waiting. Both are rare, and the panel says what to do. Each gets a page if authors run into it.
- It doesn't explain how our bot or the roles on Discord work, how to follow a profile, or where your contributor name shows.
- The picture of Discord is a drawing, so we can adjust it.

## Functions

2026-12-15.

- It doesn't teach JavaScript, finding variables, or techniques.
- Each entry opens on what the thing is. "Here's an entry for…" was one more thing to read.
- Under an example, each piece of the code gets its own row. The user chose that over three other ways we tried: labels joined to the code by lines, a line of code for each use, and comments in the code.
- A row explains only its own function, so `H()` links to `toggle:` and doesn't define it.
- That calculator code takes its values in reverse gets one sentence. The functions are there so that nobody has to know.
- `K()` can take the name of one of the aircraft's parts among its values. The page leaves that out, since it felt forced in.
- `B()` with a number of its own is shown only for `toggle`, `inc`, `dec`, and `write()`. The checker refuses it on a `write:` line.
- No page says which unit to pick.

## Use an AI tool

2026-12-14.

- It opens with what the AI can test for you, not with how the server works, and names no AI tool there.
- "With the right setup" is vague on purpose. We tell an author who asks. Whether to say more is open, in [Write Find variables and events](../items/write-find-variables-and-events.md).
- An example conversation was cut.
