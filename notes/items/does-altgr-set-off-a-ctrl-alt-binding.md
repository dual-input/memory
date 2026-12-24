---
title: Does AltGr set off a Ctrl+Alt binding?
about: [session/control, architecture/core/helper]
date: 2026-12-24
type: test
status: new
minor: true
needs: [sim]
code: [src/apps/core-helper/src/input/keys.rs]
---

On a keyboard layout with AltGr, such as Polish or German, Windows sends AltGr as the left Ctrl and the right Alt. So a pilot who bound a Ctrl+Alt combination to [take control](../how-it-works/how-does-a-pilot-take-control.md) might take it by typing a letter into one of the sim's text boxes.

To settle it, bind Ctrl+Alt+L, switch to the Polish layout, and type "ł" in a text box of the sim, during a session's flight. If control passes, the limit is real.
