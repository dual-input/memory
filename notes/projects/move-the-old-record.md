---
title: Move the old record into the memory
about: [project-memory]
date: 2026-12-17
status: now
---

Before this memory, we wrote everything about Dual Input down in `record/`, a folder in its main repository. It grew to about 890,000 words of designs, plans, decisions, and test logs, and nobody can tell from a page whether it still holds. This project moves what does into the memory, a part at a time.

It's done when `record/` is gone and nothing links to it. When we started, 578 files of Dual Input's code did.

Sync moved first, with what we knew about the sim and the aircraft along the way. The rest goes in 25 pieces. Each is small enough to finish in one sitting, so the work can stop after any of them.

## The order

What profile authors and their AI tools need comes first, since they're Dual Input's first users. Then what pilots see, then what it runs on.

1. [Take out sync's old pages](../items/take-out-syncs-old-pages.md)
2. [Move what profiles taught us about aircraft](../items/move-what-profiles-taught-us-about-aircraft.md)
3. [Move the profile format](../items/move-the-profile-format.md)
4. [Move how a saved profile gets into the sim](../items/move-how-a-saved-profile-gets-into-the-sim.md)
5. [Move the profile editor](../items/move-the-profile-editor.md)
6. [Move trying a profile in the sim](../items/move-trying-a-profile-in-the-sim.md)
7. [Move the recorder, the Sync log, and the MCP server](../items/move-the-recorder-the-sync-log-and-the-mcp-server.md)
8. [Move getting and submitting profiles](../items/move-getting-and-submitting-profiles.md)
9. [Move the EFB app and the banner](../items/move-the-efb-app-and-the-banner.md)
10. [Move what we found in the sim's EFB and menu](../items/move-what-we-found-in-the-sims-efb-and-menu.md)
11. [Move control and the session](../items/move-control-and-the-session.md)
12. [Move the flight model](../items/move-the-flight-model.md)
13. [Move how the figures work](../items/move-how-the-figures-work.md)
14. [Move what we measured for the figures](../items/move-what-we-measured-for-the-figures.md)
15. [Move displays and plugins](../items/move-displays-and-plugins.md)
16. [Move traffic and ATC audio](../items/move-traffic-and-atc-audio.md)
17. [Move the network](../items/move-the-network.md)
18. [Move the core](../items/move-the-core.md)
19. [Move our code inside the sim](../items/move-our-code-inside-the-sim.md)
20. [Move installing and updating](../items/move-installing-and-updating.md)
21. [Move building, testing, and releasing](../items/move-building-testing-and-releasing.md)
22. [Move the product's aims and ideas](../items/move-the-products-aims-and-ideas.md)
23. [Move the docs' research](../items/move-the-docs-research.md)
24. [Take out the learning course](../items/take-out-the-learning-course.md)
25. [Take out what's left of the old record](../items/take-out-whats-left-of-the-old-record.md)

## Where its parts go

What Dual Input does, such as Sync or the figures, goes under the top parts in `parts/`, and the sim and the aircraft under `parts/sim/` and `parts/aircraft/`. How it's built goes under `parts/architecture/`: the core, the network and its channels, the platform, the messages, our code inside the sim, recording, and testing. The browser and the index list each of the three under a heading of its own (user, 2026-12-17). Make a part's overview before its notes.

## How a piece moves

1. **List the notes.** Read everything the old pages say about it, and write down the questions someone would ask today. Each becomes a note.
2. **Have them written.** Put the list in a folder outside any repository, and run `node memory.ts write <folder>`. It gives fresh agents the old pages, the code, and who reads the notes, and nothing about how to write. We tried writing with guidelines and without, and the notes written without them opened more clearly.
3. **Have them checked.** The same command then has other agents check every claim against the code and the test results. When sync moved, the check corrected 184 mistakes, and 110 of them had come in with the rewriting, so no piece skips this. Read the reports, and look into whatever a checker couldn't confirm.
4. **Fill in what's missing.** Each report also lists what the old pages say that no note does, since its checker has read them anyway. On sync's pages, such a comparison found four facts about the sim and an aircraft that no note had. Write those too, or say in the item why one stays behind. Every old page that goes, and every log entry, has to be named in some batch of the list, or nobody compares it.
5. **Take out the links.** A comment in the code keeps its reason and loses its link, since an agent that opens the file is shown its notes anyway. `node tools/unlink-record.mjs` in Dual Input's repository does nearly all of it. Each docs page also lists the files it was written from, under `sources` at its top, so a change to one of them leads to the page. 36 pages list old pages there, and the docs' build fails on a file that's gone, so name the note in its place, by its address on GitHub.
6. **Move the raw test results** to `experiments/`, where the others are.
7. **Delete the old pages.** A page that several pieces share, such as a log, loses what moved, and goes once it's empty.
8. **Say what's new** in [Look over the notes that moved](../items/look-over-the-notes-that-moved.md), with anything you weren't sure about. The user reads the notes when they have time, not before each piece, so don't wait for them.
9. **Land it.** Run `node tools/check.ts` first: the messages' generated files change with the comments. Dual Input's side goes on its local `main`, and out when the user says. Push the memory after each piece, which also updates the website. The user said yes to that on 2026-12-17.

The old pages stay in Git, and for the first months also in a copy beside the checkouts on the user's PC, in `dualinput-record`. Search it when you suspect something was missed or moved wrong. It's as `record/` was on 2026-12-17, so never take it for what holds now.

## What stays behind

- Plans for what's already built, and lists of test cases that are tests now.
- A decision that no longer holds. It becomes a line in the History of the note that replaced it.
- A question that's been answered. One that's still open becomes an item.
