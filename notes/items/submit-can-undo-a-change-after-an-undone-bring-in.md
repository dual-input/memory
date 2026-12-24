---
title: Submit can undo someone's change after an undone Bring in
about: [profiles/submitting]
date: 2026-12-24
type: bug
status: new
code: [src/apps/profile-extension/src/profiles-folder/state.ts, src/apps/profile-extension/src/profiles-folder/author.ts, src/bot/src/submissions.ts]
---

An author can send a profile that takes back someone else's live change, with nothing telling them so. Only someone who reads the change on GitHub before approving it would notice.

1. Mia's change to a profile goes live while the author edits their own copy.
2. The author clicks "Bring in Mia's changes" in the profile extension, which merges them into their copy.
3. They undo the merge in VS Code, and then edit one more line.
4. The panel offers Submit, and what it sends is their old text, without Mia's change, as if it started from the version with it. The bot accepts it.

"Bring in" makes the live version the one the file started from, and keeps the hash of the author's text from before. An undo gives back exactly that text, so the extension sees that Mia's change isn't in the file (`startOf` in `state.ts`). One more edit gives a text with another hash, which it takes for the merged one. The comment on `merged` there says Submit never sends such a text on top of the live version, and that holds only until that edit. A test in `changes.test.ts` expects any other text to count as merged.

We found it by reading the code on 2026-12-24, and nobody has tried it in VS Code. A fix could watch for the undo as it happens, rather than compare the text later.

[What happens when a profile changed while its author worked?](../how-it-works/what-happens-when-a-profile-changed-while-its-author-worked.md) has how "Bring in" works.
