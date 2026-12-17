---
title: A quoted header item keeps its comma
about: [project-memory]
date: 2026-12-17
---

A list in a note's header can now hold a quoted item with a comma in it anywhere in the list, as in `seen_on: [MSFS 2024, "baron, version not recorded"]`. Before, only the list's first item could, and the check said the others needed quotes they already had.

The list's items are split at each comma outside quotes, in `readHeader` in `src/notes.ts`. The quotes were only seen at the very start of an item, and every item after a comma starts with a space.
