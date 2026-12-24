---
title: How does someone get the signature they sign with?
about: [profiles/submitting, efb-app]
date: 2026-12-16
code: [src/packages/signature, src/bot/src/signing.ts, src/bot/src/link.ts, src/bot/src/people.ts, src/bot/pages/src/signature.tsx]
---

Their account's ID picks one for them, so they sign from the first line they're credited for, and they can make their own whenever they like. A signature is how someone who wrote part of an aircraft's profile, the file that tells Dual Input what to sync in it, signs the profile's notes in Dual Input's app in the sim. They sign the same way on every profile. [Why are the authors' notes a handwritten slip?](../decisions/why-are-the-authors-notes-a-handwritten-slip.md) has where pilots see signatures, and how large each one is.

## What a signature is

It's the person's name in a handwriting, bent the way they like. `src/packages/signature` holds the handwritings and draws every signature, both in the app and on the page where people make one.

| Part | Choices |
| --- | --- |
| Handwriting | 8, such as Homemade Apple and Zeyada, all free typefaces from Google Fonts |
| Color | Black or blue |
| Stroke under the name | A line, a swoosh, a return, a loop, a zigzag, or none |
| Slant, how far the letters lean | 32 degrees either way |
| Tilt, how far the whole name turns | From 4 degrees downhill to 11 uphill |
| Spacing between letters | A little closer or wider, down to where that handwriting's letters would touch |
| Width of the letters | 70% to 130% |

The stroke is drawn to the name's length, and its small wobbles come from the name, so it looks the same every time.

## The one their ID picks

The ID seeds a roll of the dice, the same everywhere, so nothing has to be stored (`handOf` in `hand.ts`). A roll keeps to what looks good in each handwriting, and never lands on one that misreads the person's name. A new name changes the roll only if its handwriting misreads that name. [Does Surprise me roll signatures people would keep?](../findings/does-surprise-me-roll-signatures-people-would-keep.md) has the rules and how we judged the rolls.

## Making their own

- **At their first submission.** Right after picking a contributor name, as they [link Discord](how-does-linking-discord-work.md), a new account sees "Make your signature", filled in with the one its ID picks. Most people can just click Continue, and the bot then stores nothing.
- **Any time after,** with `/profiles signature` on Discord. The bot answers with a link only they see. It needs no sign-in, since Discord says who typed the command. It works for 30 minutes, and they can save as often as they like in that time. What they save there is always kept, even if it's the one their ID picks.

Someone who hasn't linked Discord yet is told they'll make one at their first submission. Someone blocked can't make one, and a link they already had stops working.

The page shows the name on the notes' paper, and on a light and a dark page, as each change is made. Under it are the 8 handwritings, a slider for each of the four bends, the strokes, and the two colors. **Surprise me** rolls another signature, always in a different handwriting and in the color already picked.

## From Save to pilots

1. The bot stores the signature with the person's account (`saveHand` in `signing.ts`).
2. Once a change of theirs is live, it writes the signature into `people.yaml` in the profiles' repository ([names and signatures](how-is-who-wrote-a-profile-counted.md#names-and-signatures)).
3. That commit publishes the profiles again, which puts the signature in [the index](what-does-the-profiles-index-list.md), the published list of profiles.
4. Pilots see it the next time they start Dual Input, which fetches the index at each start.

## When something doesn't fit

- **A letter the handwriting doesn't have** is drawn in Kalam, the handwriting of the notes themselves. One that Kalam lacks too, such as a Cyrillic letter, is drawn in the app's own font. People see this as they make their signature.
- **A signature a program doesn't know,** such as one in a handwriting a later release adds, shows as the one its person's ID picks (`handFrom`).
- **A name longer than 8 letters** tilts less in the app than on the page, since its end would climb far off its line (`pens` in `src/platform/efb-shell/src/session/signatures.tsx`).

The docs and Discord show no signatures. The docs give names as plain text, which is clearer and tidier, and a profile's post on Discord mentions each person.

## Watch for

**A change to how an ID picks a signature changes it for everyone who never made their own,** on every profile they worked on. A test in `src/packages/signature/test/hand.test.ts` pins what three IDs pick, so that can't happen by accident. Ask the user, who runs the project, before you change what it expects.
