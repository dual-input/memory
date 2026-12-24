---
title: Why are the authors' notes a handwritten slip?
about: [efb-app/session-tab]
date: 2026-12-16
rests_on: []
code: [src/platform/efb-shell/src/session/authors-notes.tsx, src/platform/efb-shell/src/session/signatures.tsx, src/platform/efb-shell/src/session/hand-line.tsx, src/packages/signature, src/platform/profile-loader/src/notes.rs]
---

Because the notes are the profile authors' words, not Dual Input's, and a pilot should see that before reading a line. So home shows them on something that looks slipped into the app rather than part of it: a slip of manila paper taped on a little off square, written by hand, with its title in red pencil, and signed at the end by everyone who wrote the profile.

A profile is the file that tells Dual Input what to sync in one aircraft, written mostly by people in the community. Its notes are what its authors want pilots to know about flying that aircraft together, such as what doesn't sync yet. The docs teach authors to write them, at [Notes](https://docs.dualinput.app/profile-authors/notes), and what the profile's `notes` take, their markup among it, is in [what a profile tells pilots](../how-it-works/what-does-a-profile-tell-pilots.md).

## What the slip holds

In this order:

1. **The profile's own notes**, its `notes` block, as paragraphs, lists with dashes, and numbered lists, with bold and underlined words.
2. **The notes of each control** the loaded aircraft has, the entries with `notes` of their own, a module's among them. Each is a row: the control's name in bold on the left, with its first letter made a capital, and its notes beside it. A light, hand-drawn line runs between two rows, and above the first one when the profile's notes come before it. The rows have no heading.
3. **The signatures** of everyone who wrote a line of the profile.

Only the controls the loaded aircraft carries show, so a variant's notes don't reach pilots of another variant (`pilot_notes` in `src/engines/profile-engine/src/format.rs`). Notes too long for the page scroll inside the slip, under its title, fading at the end that has more. A profile with no notes at all shows no slip and no signatures, and home shows the pilot's figure in its place ([what the Session tab shows before a session](what-does-the-session-tab-show-before-a-session.md)).

The core reads the notes from the bundle a session in this aircraft would take: an author's own build in their local folder first, and otherwise the published one, which the core holds already, so home fetches nothing (`src/platform/profile-loader/src/notes.rs`). A job keeps only the entries that have notes, so even a large profile's notes cost a few hundred bytes.

## Why only home shows them

A pilot reads an aircraft's notes about once, so they show only on home, before a session. Once a session starts, the slip fades out in 150ms as the start card turns into the session card, and nothing in a session shows it again: there's no Notes tab, and preflight's checklist doesn't show a control's notes either. The core stops updating the notes while a session runs, since nothing shows them.

## How it looks, and why

- **The paper** is a muted manila, `#cdc2a6`, darker than white so it doesn't outshine the dark page around it, tilted 0.8 degrees, with a strip of tape across its top and a shadow under it.
- **The writing** is Kalam, a handwriting typeface, at 15px, in near-black ink. A letter Kalam lacks, such as a Cyrillic one, falls back to the app's own font.
- **The title**, "Notes from the profile authors", is in red pencil, `#a33a2c`, with a hand-drawn line under it.
- **The lines** between rows are one of five slightly uneven strokes, taken in turn, so a column of them doesn't look copied (`HandLine` in `src/platform/efb-shell/src/session/hand-line.tsx`).

Everything else in the app is our own design ([why the apps look the way they do](why-do-the-apps-look-the-way-they-do.md)), so the paper, the hand, and the pencil set the slip apart from it at a glance.

## Its underlines

An underline is a stroke a pen could have drawn, not the font's straight rule (`Underline` in `hand-line.tsx`):

- **Under one word**, it's a quick flick: it bows up a little, as a hand swinging from the wrist does, and tilts.
- **Under several words**, it's drawn more slowly, so it runs nearly straight and only wavers. Between about 45px and 110px long, it's a mix of the two.
- **It sits close under the letters**, running through the tail of a y or a g rather than below it, and misses the words' ends by a little.
- **Underlined words that wrap onto a second line** get one stroke on each line, under all of them there, rather than one under each word.

Each stroke's shape comes from its place in the notes, so no two are alike, and each looks the same every time the notes show. The app measures where the words sit every 250ms, since the handwriting loads after the words first show, and the sim's browser engine has no way to say when an element changes size.

## An author's own saves

While the [profile extension](../../parts/profile-extension.md), the VS Code extension authors write profiles in, is connected to the core, the core lists the author's local folder every second. So each save they build shows on home within about a second, in the notes pilots will see. The last notes stay on the slip until the new ones are read, so a save changes them in place rather than blanking them for a moment.

## The signatures

Up to 20 people sign, each in a hand of their own (`src/platform/efb-shell/src/session/signatures.tsx`):

- **Whoever wrote most** signs in the slip's bottom right corner, at 38px.
- **Each after them** signs smaller by their share of the lines, down to 14px for the smallest, in the free place nearest the corner. Moving up costs a place more than moving left does, so the group spreads wide and low, and each name after the first strays from the corner a little, so the group's edge is ragged.
- **Past 20**, a line under them says how many more wrote it, such as "and 3 more".

Signatures sized by what each person wrote thank everyone, and still keep someone who fixed a typo from the place of the author who wrote nearly all of it. A typo fixer signing as large as the author could make that author slow to approve the fix.

Who wrote how much comes from the published profile's credits, so an author's own build shows the published profile's names. [How is who wrote a profile counted?](../how-it-works/how-is-who-wrote-a-profile-counted.md) says how lines are counted, and [how does someone get the signature they sign with?](../how-it-works/how-does-someone-get-the-signature-they-sign-with.md) says how each person's is made, and how they change it. The handwritings, the pens, and the strokes are in `@dualinput/signature` (`src/packages/signature`).

We settled the slip on 2026-10-29, and its signatures and the profile's own notes on 2026-12-16.
