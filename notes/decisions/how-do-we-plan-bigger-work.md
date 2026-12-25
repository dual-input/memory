---
title: How do we plan bigger work?
about: [project-memory]
date: 2026-12-25
rests_on: []
---

As a project in this memory, whose design the user, who runs Dual Input, agrees to before any of its code is written. A small change needs no plan and goes straight to code (user, 2026-12-25).

## Which of the two is it?

It's bigger work if either of these is true, and a small change otherwise:

- Its design has to be written down before its code.
- It spans several of Dual Input's systems, or several working sessions.

Whoever proposes a change says which of the two they'd make it, and the user decides.

## A small change

1. Write the code and its tests.
2. If it changes what the sim sees, check it in the sim.
3. Update the memory, as [its README](https://github.com/dual-input/memory#when-to-write) says: fix the notes the change made wrong, and add a note on the change if someone would notice it.

## Bigger work

1. **Make it a project,** a note in `notes/projects/` that says what the work is for and what's true once it's done. Its parts are items that name it.
2. **Write the design as notes,** the decisions and how-it-works notes that will hold once it's built.
3. **Get the user's agreement to the design.** No code for it comes before that.
4. **Build it,** item by item, each with its code, tests, notes, and check in the sim, like a small change.

If building shows that the design is wrong, propose the change to the user first. Once they agree, correct the notes, and go on.

## A code review

After product code is written or changed, small or big, ask the user whether to run a code review. Don't start one unasked.

## Why this way

- **A design is cheap to change before its code,** and expensive after.
- **One place shows where bigger work stands.** A project's page counts its items and lists what came of them, so nobody has to keep a status up to date.

## History

- 2026-12-25: From 2026-10-18, Dual Input was built in numbered stages of one long plan, `record/areas/build/plan.md`. Each stage had a line for what it built, what it needed, what it tested, and what ended it. As it closed, a code review and the test bench ran without asking. That suited a first version whose every part was designed before its code, and with that version built, the plan had done its work.
