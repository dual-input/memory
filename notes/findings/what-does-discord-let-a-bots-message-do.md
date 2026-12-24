---
title: What does Discord let a bot's message do?
about: [profiles/submission-bot]
date: 2026-12-07
evidence: measured
seen_on: ["Discord's web client, 2026-12-07"]
code: [src/bot/src/layout.ts, src/bot/src/profiles, src/bot/src/open.ts, src/bot/dev/messages.ts, tools/bot.ts]
---

It can be a card with text, pictures, and buttons, but it can't link to VS Code, set its own width, or have a ⋯ menu. We needed to know for the [submission bot](../../parts/profiles/submission-bot.md), which [shows changes to aircraft profiles](../how-it-works/what-does-the-bot-post-on-discord.md) on Dual Input's Discord server.

We found all of this by posting as the bot in our own server on 2026-12-06 and 2026-12-07, and looking at the messages in Discord's web client. We didn't check its desktop and phone apps, and Discord can change any of it.

## Links

- **A button can't open a `vscode://` link,** which would open VS Code. Discord refused the message: `Scheme "vscode" is not supported. Scheme must be one of ('http', 'https', 'discord').`
- **In text, the link is taken but isn't a link.** Discord showed it as plain text, whether written as a Markdown link, bare, or in angle brackets. A `dualinput://` link that a person posted on 2026-10-02 did the same.
- **A link to a post cuts its title** at about 30 characters, as "Baron 58P Professional · Black…".

So the "Open in VS Code" button opens a page at the bot's own address, and that page hands the browser the `vscode://` link (`open.ts`).

## Cards

- **A card is as wide as its widest part,** up to 600px, and has no setting for it. A picture in a gallery counts at its own pixel size, so a transparent one wider than 600px stretches the card all the way. A profile's card uses one, 1px tall (`gap` in `layout.ts`).
- **Its parts are 8px apart.** A blank separator adds 8px, or 16px at its larger size, and nothing in between.
- **A picture beside text is cropped** to a square of 85px with 8px corners.
- **A row of buttons takes only buttons and dropdowns.** Discord lists a ⋯ menu as a preview, and refused it in our message: `Value of field "type" must be one of (2, 3, 5, 6, 7, 8).` So the ⋯ on our cards is a button that answers with a message.
- **An emoji on a button is 19.25px,** while Discord draws the icons on its own buttons at 16px, with lines 1.33px wide. We draw the ⋯ smaller inside its picture, so the two match.

## Pictures and emoji

- **A bot can bring its own emoji,** uploaded to its Discord app.
- **An animated WebP stays animated.** Discord serves all 25 frames of our spinner with see-through edges, and we saw it play with the pointer over its message.
- **Discord remembers a picture it failed to fetch,** by its address. So put a picture online before a message names it, and give a redrawn one a new name. `node tools/bot.ts chips` does both.
- **Colors stay the same in the light and the dark theme,** so each has to [read in both](which-colors-read-in-both-of-discords-themes.md).

## Forum posts

- **A forum's list shows a post's title, its first picture, and its reactions with their counts.** It shows none of a card's text.
- **Renaming a post leaves a message in it** that says so. Closing it and opening it again leaves none.
- **A closed post moves under "Older Posts",** with its title dimmed, at the very end of the list.

## Reactions

The bot can ask who reacted to a message with an ordinary request, so it needs no open connection to Discord. It can't hear a reaction as it's made, which is why [a new follower's role comes late](../how-it-works/how-does-someone-follow-a-profile.md#when-the-role-comes).

## Checking it again

`node tools/bot.ts preview <channel ID>` posts a sample of nearly every message the bot has. [The bot's README](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md) says what it needs.
