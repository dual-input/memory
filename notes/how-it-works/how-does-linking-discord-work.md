---
title: How does linking Discord work?
about: [profiles/submission-bot, profile-extension]
date: 2026-12-16
code: [src/bot/src/link.ts, src/bot/src/accounts.ts, src/bot/src/names.ts, src/bot/src/ids.ts, src/bot/pages/src/name.tsx, src/apps/profile-extension/src/profiles-folder/author.ts, src/apps/profile-extension/src/profiles-folder/bot.ts]
---

An author signs in to Discord in their browser, and our Discord bot then gives their VS Code a key that says who they are. They do it once on each PC, before their first submission there. An author is anyone who changes an aircraft profile, the file that tells Dual Input what to sync in one aircraft, and a submission is a change they send to every pilot. The [submission bot](../../parts/profiles/submission-bot.md) posts it on our Discord server under their account.

## What an author does

1. In VS Code, the page of a file they changed shows **Link Discord** where the Submit field will be. The line under the button says their work joins the community's profiles under [the MIT license](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md#the-license), so clicking it is how they agree.
2. Their browser opens Discord's sign-in, which gives the bot only their identity.
3. If they aren't in Dual Input's Discord server, the bot's page links the invite, and checks again when they click Continue.
4. They pick a contributor name. It's filled in with their Discord username, so most people can just click Continue.
5. They [make a signature](how-does-someone-get-the-signature-they-sign-with.md), also filled in.
6. The page hands them back to VS Code, where the Submit field now shows.

Someone who has linked before skips steps 4 and 5. A linking lasts 30 minutes, and after that they start again. **Cancel** in VS Code only stops the panel waiting, so a sign-in they finish anyway still links.

## What each side keeps

**The bot keeps an account for each person,** with an ID of ours that holds their Discord account and their name. Their submissions belong to that ID, so a new name changes nothing else. A move to another Discord account would be one changed field too, though the bot has no command for it.

**VS Code keeps the key, a token,** in its secret storage, out of the settings. Each PC has its own, so linking a second one leaves the first signed in. The bot keeps only the token's hash.

Under Submit, VS Code says "Submitting as Mia", with **Switch account**, which starts a linking again. Until that one finishes, the old account stays linked. The extension asks the bot for the name each time VS Code starts in the author's profiles folder or comes back into focus, so a new name shows there too. If the bot no longer knows the token, the extension forgets it and offers Link Discord again.

**A token alone isn't enough to submit.** At each Submit, the bot asks Discord whether its owner is still in the server. So a ban or a kick stops someone submitting, with nothing else to do.

## How a linking is kept safe

The sign-in passes through a browser, where links can be copied, kept, and sent to someone else. Three guards keep it the author's own. Our code reviews found the two attacks below on 2026-12-08.

### The one-time code keeps the token out of the browser

The browser hands the author back through a `vscode://dual-input.dualinput-profiles/link` address, which VS Code passes to our extension. Browsers keep addresses in their history, so this one carries a code instead of the token. The extension trades the code for the token, and it works once.

### The cookie stops someone taking another person's sign-in

**The attack:** Discord's sign-in address carries the linking's ID. Someone could start a linking, send that address to an author, and wait. Once the author signed in, the sender would know the ID and could ask the bot for the code, which now stands for the author's account.

**The guard:** the bot gives the browser that starts a linking a cookie, and every later step in the browser needs it. The sender has the cookie, but the author's browser doesn't, so the author's sign-in ends in an error, and nothing is linked.

### The nonce stops someone putting their account on another PC

**The attack:** VS Code passes our extension any `vscode://` link made for it. Someone could link their own account, keep the last link without opening it, and send it to an author. If the author opened it, their VS Code would swap its token for the sender's, and the author's next submission would go out under the sender's account.

**The guard:** the extension makes a random secret, the nonce, when it starts a linking, and the bot trades a code only together with the nonce its linking began with. The extension also trades nothing unless it started a linking itself in the last 30 minutes.

VS Code hands the link to one of its windows, which may not be the one that started the linking. So the nonce is kept in the secret storage, which every window shares.

## What a contributor name can be

- **2 to 32 characters:** letters and digits of any language, spaces, and `. - _ '`. It's shown as plain text in credits and in the profiles' commits, where an emoji or a `<` has no place.
- **Nobody else's.** Names are compared in Unicode's NFKC form, ignoring case, so "MIA" and a "Mia" in full-width letters are both taken once someone is Mia.

It's how someone is credited in the app in the sim, in the docs' list of supported aircraft, and in the profiles' history on GitHub. Posts on Discord mention their Discord account instead.

To change it, they type `/profiles name` on Discord. That needs no sign-in, since Discord tells the bot who typed it.

## Known limits

- **Names can look alike.** A Cyrillic "а" and a Latin "a" are different letters, so someone could pick a name that looks like another person's. We'll add a check for mixed alphabets if anyone does it.
- **Only the newest linking in a browser goes on.** Each one sets the same cookie, so starting a second ends the first.
- **A token has no end date,** and nothing in the bot takes a single one back. What stops someone is a ban or a kick, or `/block` ([when someone acts in bad faith](../decisions/who-can-approve-a-change-to-a-profile.md#when-someone-acts-in-bad-faith)).

## Working on it

- The 30 minutes are in two places, `LINKING_LASTS_MS` in the bot's `link.ts` and in the extension's `bot.ts`. The `vscode://` address is in `link.ts`, and `handleUri` in `author.ts` reads it. Change each pair together.
- The page and the bot check a name with the same code, `names.ts`, so the page never lets through what the bot would refuse.

## History

- 2026-12-16: A new account was linked as soon as it had a name. The signature step came with signatures.
- 2026-12-08: Neither the cookie nor the nonce was there, so both attacks above would have worked.
