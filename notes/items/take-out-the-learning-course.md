---
title: Take out the learning course
about: [project-memory]
date: 2026-12-25
type: upkeep
status: done
project: move-the-old-record
led_to: [where-does-each-aircraft-keep-its-controls]
---

`record/learn/` was a course of 32 chapters on the sim and on networking, which agents wrote for the user to learn from. The user doesn't need it anymore, and nobody ever checked it in full, so it didn't move. Git keeps it, last [in this commit](https://github.com/dual-input/dualinput/tree/c951b9399852/record/learn).

Twelve comments in the code rested on a fact from a chapter. Each was in a note already, so they keep the fact and lose the link. The `study-aircraft` skill starts from two notes in place of two chapters. One of them is new, [Where does each aircraft keep its controls?](../findings/where-does-each-aircraft-keep-its-controls.md), since no note set the aircraft side by side. We checked it against the aircraft installed that day.

The course's own skill, agent, and rules had gone before this.
