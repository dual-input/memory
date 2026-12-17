---
title: A quoted header value with a comma is split
about: [project-memory]
date: 2026-12-17
type: bug
status: done
minor: true
led_to: [2026-12-17-a-quoted-header-item-keeps-its-comma]
---

In a note's header, a list item in double quotes that holds a comma is split at the comma, unless it's the list's first item. So `seen_on: [MSFS 2024, "bksq-aircraft-baronpro, version not recorded"]` fails the check with "needs double quotes around it", though it has them, while `seen_on: ["MSFS 2024, version not recorded", bksq-aircraft-baronpro 0.1.1]` passes.

`readHeader` in `src/notes.ts` splits a list with `/"[^"]*"|'[^']*'|[^,]+/g`. After a comma, the match starts at the space before the quote, where only `[^,]+` fits, and it runs to the next comma. Skipping the spaces before each item, or letting the quoted forms start with them, would fix it.

The writers of one piece of the old record met it three times on 2026-12-17, and the notes left the comma out instead.
