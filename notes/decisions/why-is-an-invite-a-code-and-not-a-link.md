---
title: Why is an invite a code and not a link?
about: [session]
date: 2026-10-03
rests_on: [what-does-discord-let-a-bots-message-do]
code: [src/backend/src/codes.ts, src/engines/messages/src/backend.rs]
---

Because a link would take more clicks. A pilot who's invited copies a six-character code from the chat and clicks the empty code box in Dual Input, and they've [joined](../how-it-works/how-does-a-pilot-join-a-session.md).

We expect most crews to pass invites on in Discord, and neither kind of link works well there:

- **A link that opens Dual Input itself,** such as `dualinput://…`, can't be clicked. Discord [shows it as plain text](../findings/what-does-discord-let-a-bots-message-do.md#links).
- **A link to a web page that then opens Dual Input** would work. But the pilot would most likely have to click past two questions: Discord's, on leaving for another site, and the browser's, on opening a program. Nobody has tried it.

A code also works in any other chat, and one pilot can read it out to another. That's why it leaves out I, L, O, U, 0, and 1, which are easy to mix up.

Not known: whether an app that isn't a game can use the join invitations that games send in Discord, which it calls Rich Presence.
