---
title: How does the panel show an author's changes?
about: [profiles/submitting, profile-extension]
date: 2026-12-08
code: [src/apps/profile-extension/panel/src/changes.tsx, src/apps/profile-extension/panel/src/view.ts, src/apps/profile-extension/src/profiles-folder/changes.ts, src/apps/profile-extension/src/profiles-folder/submit-words.ts, src/apps/profile-extension/src/profiles-folder/author.ts]
---

As one line, "Your changes", that opens a list of the files they changed and then a page for each file, where they submit it. The panel is the Dual Input view in VS Code's right side bar, part of the [profile extension](../../parts/profile-extension.md), which people use to write profiles, the files that tell Dual Input what to sync in an aircraft. It shows one thing at a time, since an author needs only the next step.

The rest of the panel is in [how does the Dual Input panel work?](how-does-the-dual-input-panel-work.md)

## The tile

The line sits above the panel's other boxes, and only while there's a change to show in [the author's profiles folder](how-does-an-author-get-the-profiles.md). After "Your changes" it says the one thing most worth knowing, the first of these that's true:

1. **"1 needs you"**, in amber: a file the author has to act on, or one whose publishing failed.
2. **"1 in review"**: a submission on its way.
3. **"3 to submit"**: the changed files, none of them submitted yet.

## The list

Selecting the tile slides in a page over the panel's other boxes, with two kinds of row:

- **Submitted** comes first: each submission with its stage, "edited since" if the author changed the file after sending it, and a bar of three parts for the checks, the approval, and going live.
- **Not submitted**: each edited file, with what's in its way or that it's ready, and how many lines it adds and takes out.

An author's own submission is listed on every PC they linked, even where the file isn't changed.

## A file's page

From top to bottom:

1. **What it is:** its maker, name, and status, a button that opens the file, and "Your edits", which compares it with the version the author started from.
2. **The one thing in its way,** if anything, with the button that deals with it.
3. **What they changed, and Submit.** The field asks "What did you change?", or "Describe this profile" for a new one. On a submission they edited since, it asks "What changed since you submitted?" and the button is "Add changes". Under it is the name they submit as, with "Switch account".
4. **Progress,** for a submission: its steps to going live, and "Open on Discord".

The ⋯ menu has the rarer actions: "View the pull request", "Withdraw submission", and "Discard changes".

Until the author has linked Discord, "Link Discord to submit" stands where the field goes ([how does linking Discord work?](how-does-linking-discord-work.md)). Its line on the MIT license is the agreement, so no dialog asks again later.

### What can be in the way

A file shows the first of these that holds (`standing` in `changes.ts`):

| What holds | The page says | Its button |
| --- | --- | --- |
| Clashes a merge left | "Resolve 2 clashes" | Resolve clashes |
| Someone else's submission of the file | "Mia's submission is in review", or "This is Mia's submission" when the author opened it from its card | Open on Discord |
| The author's own submission | Its stage, and a box only if it's outdated, its checks failed, or the edits since have errors | Bring in the changes, See what failed, or Show problems |
| A newer live version | "A newer version is live" | [Bring in Mia's changes](what-happens-when-a-profile-changed-while-its-author-worked.md) |
| Errors in the file | "Fix 2 errors to submit" | Show problems |
| None of these | The field and Submit | Submit |

Errors come late because a file being edited often has one, and it would hide a newer live version or a submission's progress. What each stage means is in [what happens when an author submits a change?](what-happens-when-an-author-submits-a-change.md#the-stages-of-a-submission)

## Why it looks this way

We settled it in rounds on a dev page, trying each draft with the user on 2026-12-08:

- **A line that opens pages, not an open list.** The first draft was one more box, always open, with every file's status, button, and menu in full sentences. The user gave it 4 out of 10, and found the whole panel hard to read with it there.
- **Two kinds of row.** An edit on this PC and a submission on its way are different things. Submissions come first, since they're the newest news and soon gone.
- **The card's icons and colors.** Each status looks as it does on its Discord card, so the two read as one thing: an hourglass for a wait on a person, a spinner for something running, amber for what the author must act on, red for a failure, and gray for the rest.
- **Words that say what happens.** The draft said "Mia's change went live", with a button named "Update", and neither told an author what to do. Now the page says "A newer version is live", why that matters, and "Bring in Mia's changes".
- **Linking where the field goes.** Asked first, it kept authors from seeing their own changes. Asked at the end, it surprised them after the work was done. Now they see their changes, and meet it before they write a word.
- **Rows that change color at once.** With a background that faded in and an arrow that slid, rows flickered as the pointer swept over them, because of the mask that fades the page's edges.

## How it's built

- **The extension finds the changes,** and not the language server, which makes most of the panel. It compares the files with their starting versions, and adds VS Code's errors and the bot's list of waiting submissions. It does so again 250ms after a change.
- **The extension keeps the page's state too:** which page is open, the words typed so far, and whether a Submit is on its way. VS Code throws the page away when the panel is hidden. The words live in memory only, so closing VS Code loses them.
- **Opening a tool from the editor,** such as Run, takes the panel back from these pages, since the tool shows in the boxes they cover.
- **The message after "Bring in", and the questions before an author's changes are discarded or replaced,** are VS Code's own, with their words in `submit-words.ts`, which the dev page uses too. They name people without a pronoun, since a display name doesn't tell us one. The words for errors and refusals are in `author.ts`.

## Working on it

The dev page `profile-extension` has a scene for nearly every state, though none for a failed publish, in its blocks "Changes: the tile", "Changes: the overview", "Changes: an edit", "Changes: a submission", and "VS Code's messages". `node tools/screenshots.ts profile-extension` takes a picture of each.

`CHANGEABLE` in `changes.tsx`, the stages at which an author can add changes, goes with the one in `src/bot/src/submissions.ts`, and `Stage` in `view.ts` with the one in `src/bot/src/profiles/card.ts`. Change each pair together.

## History

- 2026-12-08: The plan was a list of the changed files, each with its own Submit, and VS Code dialogs for bringing in a newer version and for the license. The pages took their place, for the reasons above.
