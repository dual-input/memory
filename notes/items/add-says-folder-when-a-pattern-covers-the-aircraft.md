---
title: Add says folder when a pattern covers the aircraft
about: [profile-extension, profiles/variants]
date: 2026-12-23
type: bug
status: new
minor: true
code: [src/apps/profile-extension/panel/src/add.tsx]
---

When a profile's variant already covers the loaded aircraft through a pattern, a path with `*` in it, the line under the ID in "Add this aircraft" says "already covers this aircraft, through its folder." It should say the pattern.

[Adding an aircraft](../how-it-works/how-does-the-extension-add-an-aircraft-to-a-profile.md) otherwise works there: Add is off, as it should be, and the line at the top names the pattern. The words date from before a path could be a pattern. `already` in `add.tsx` holds for both, and its line has only the folder's words, where `Explained`, further down, tells the two apart. We found this by reading the code on 2026-12-23.
