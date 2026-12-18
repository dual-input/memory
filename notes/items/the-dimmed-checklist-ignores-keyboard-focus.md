---
title: The dimmed checklist doesn't come up on keyboard focus
about: [efb-app/session-tab]
date: 2026-12-18
type: bug
status: new
minor: true
code: [src/platform/efb-shell/src/session/session-tab.tsx]
---

While the session card shows whole in preflight, the checklist under it shows at half opacity, and comes up to full as the card folds or at once under the pointer ([how the checklist shows an author's entries](../decisions/how-does-the-checklist-show-an-authors-entries.md)). We meant keyboard focus on a row to bring it up too, so it never reads as disabled, but only the pointer does: the list's wrapper in `session-tab.tsx` has `hover:opacity-100` and nothing for focus.

A pilot rarely moves the focus by keyboard in the EFB, so it shows mostly to someone who tabs through the page. Whether Coherent GT, the sim's browser engine, keeps `:focus-within`, which the obvious fix would use, is unverified.
