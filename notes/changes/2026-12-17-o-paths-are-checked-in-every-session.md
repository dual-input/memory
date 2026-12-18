---
title: "`O()` paths are checked in every session"
about: [profile-extension]
for: [profile authors]
date: 2026-12-17
commits: [668351f2]
code: [src/features/authoring/core/src/lib.rs, src/features/authoring/core/src/paths.rs]
---

Profile authors now see an error on a wrong `O()` path in every session they host. Before, the check worked only in the first session after Dual Input started, and in later ones a wrong path could pass with no error.

In a profile, `O()` reads or writes a variable of one component of the aircraft, such as a button's position, and names the component by its path. The sim accepts any path, even one that leads nowhere, so without this check a wrong one looks as if it works.

To check a path, Dual Input writes a marker value to a made-up one and sees whether the author's path reads it back, which only a wrong path does. It set up those writes on its connection to the sim and kept using them after the session ended and the connection closed, so the next session's markers never arrived. Now it sets them up again for each connection.

We found it in the sim, in the Cessna 172. The fix is covered by an automated test against a stand-in for the sim, which hosts two sessions in a row.

**Watch for:** "the made-up path didn't hold the marker" in the log, which means a path went unchecked. If you wrote `O()` paths in a second or later session, open the profile in a new one to have them checked.
