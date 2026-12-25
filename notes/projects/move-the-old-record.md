---
title: Move the old record into the memory
about: [project-memory]
date: 2026-12-25
status: done
---

Before this memory, we wrote everything about Dual Input down in `record/`, a folder in its main repository. It grew to about 890,000 words of designs, plans, decisions, and test logs, and nobody could tell from a page whether it still held. This project moved what did into the memory, in 25 pieces, from 2026-12-17 to 2026-12-25.

`record/` is gone, and nothing in Dual Input's code, docs, or instructions for agents links to it. When we started, 578 files of code did. Comments in `experiments/` still name its pages. [The README](https://github.com/dual-input/memory#the-old-record) says where to read them as they were.

Agents wrote the notes, and other agents checked their facts. The user hasn't read them all, and [won't](../items/look-over-the-notes-that-moved.md), so fix one that you find wrong or unclear. One thing is left: in a few months, [the copy on the user's PC goes](../items/delete-the-copy-of-the-old-record.md).

## What stayed behind

- Plans for what was already built, and lists of test cases that are tests now.
- Decisions that no longer held. Each became a line in the History of the note that replaced it.
- Questions that had been answered. One that was still open became an item, or a line in the note it belongs to.
- A course of 32 chapters that agents had written for the user to learn from. Nobody had checked it in full.
- Most of the research from before we wrote the docs.

## How a piece moved

It worked well enough to do again, for anyone with a pile of old pages:

1. **List the questions** someone would ask today about what the pages cover. Each becomes a note.
2. **Have fresh agents write them,** from the old pages and the code, told who reads the notes and nothing about how to write. Notes written without a guide opened more clearly than those written with one.
3. **Have other agents check every claim** against the code and the test results. In the first piece, that corrected 184 mistakes, and 110 of them had come in with the rewriting.
4. **Have the checker say what the old pages have that no note does.** In nearly every piece, it found a few facts worth keeping. For a long page that was mostly covered already, one agent asked only that cost a third as much as writing it again.
5. **Take the links out** of the code's comments, and keep each comment's reason.
6. **Move the raw test results** to where the others are, and look through each first.
7. **Delete the old pages,** and tell the user what's new.
