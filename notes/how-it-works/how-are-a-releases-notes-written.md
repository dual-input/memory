---
title: How are a release's notes written?
about: [architecture/releases]
date: 2026-12-18
code: [tools/release.ts, tools/lib/notes.ts, .github/workflows/release-pr.yml, .agents/skills/release-notes/]
---

Claude, Anthropic's AI, drafts them from every change since the last release, a second Claude reads the draft cold, and the user, who runs the project, edits the result before it's published. A release's notes are the short text on GitHub that tells pilots, and the people who write profiles for aircraft, what's new for them.

All of it happens in the release pull request, the page on GitHub whose merge [makes the release](how-is-a-release-made.md). Its description, the text at the top, is the notes. When it's merged, that text is published as it stands, with [a link to every change](../changes/2026-12-18-release-notes-end-with-a-link-to-every-change.md) added below. [Why do releases keep their own notes?](../decisions/why-do-releases-keep-their-own-notes.md) says what they're for.

## How a draft is made

On every push to `main`, the branch releases are built from, the workflow `release-pr.yml` runs `node tools/release.ts pr`. A commit is one saved change to the code. If a new one is a `feat`, a `fix`, a `perf`, or a breaking change of any type, the kinds that [make a release](how-is-a-release-made.md#the-next-version), it makes a draft:

1. **It marks the pull request as a draft,** which GitHub won't merge. A merge at that moment would release changes the notes don't have.
2. **It writes the new commits to files,** in `target/release-notes/`: all their messages in one, and what each changed in one of its own.
3. **The first Claude writes.** It follows our guide, `.agents/skills/release-notes/SKILL.md`, and gets the notes so far and the last three releases' notes as examples.
4. **The second Claude reads.** It sees the notes and nothing else, as a pilot will. It says of each one what it understood, and marks it clear, read twice, lost, or not missed if it were gone (`reader.md`, beside the guide).
5. **The first Claude goes over the notes again** with that report. It judges each point for itself, since the reader can be wrong.
6. **The script puts the notes in the description,** adds what Claude has to tell the user in a comment, and marks the pull request ready.

The writer knows the commits too well to see what's unclear, which is why someone who doesn't know them reads after it.

If Claude finds nothing a reader would notice, a new release's notes say "Nothing you'd notice changed in this release."

## What the guide asks for

- **Only what a pilot or a profile author would notice,** and would miss hearing. A cleanup of the code has no note, and neither does a new profile, since [profiles come out without a release](../decisions/why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md).
- **What changed, not orders:** "`only:` is now `variants:`", not "Rename `only:`".
- **Pilots first, then profile authors.** In each part, what the reader has to act on comes first, then the biggest change, the small ones, and the fixes.
- **A fix starts with "Fixed"** and names the moment it went wrong, so whoever met it recognizes it.

It ends its rules with a whole example, 0.4.0's notes, which the user approved, and what went wrong in earlier drafts. When the user corrects the same thing twice, that's the file to change.

## Editing them

**Edit the description on the pull request's page.** Whatever stands there when `pack`, one of the release's steps, runs is what's published. That's some time after the merge, so a late fix to a word still counts.

**Read the comment under it too.** For each draft it lists the lines Claude changed, what it left out and why, and what it couldn't confirm. Each draft is folded to one line, with the newest on top. It's never published. It's one comment because three long ones once buried the notes (user, 2026-12-16).

**A newer push keeps your words.** Claude adds notes for the new commits, and is told to treat every word already there as yours. It changes a line only when a new commit makes it wrong, and lists that in the comment. It doesn't bring back what you cut. If none of the new commits is a `feat`, `fix`, `perf`, or breaking change, it doesn't touch the description at all.

**If you save an edit while Claude is writing,** it throws its draft away and starts again from your text.

**For a fresh draft,** empty the description. The next push to `main` fills it, from all the commits since the last release. So does running **Release pull request** by hand, under Actions.

**To see a draft without the pull request,** run `node tools/release.ts notes` on your PC. It prints one, using your own Claude account.

## When it fails

The description stays as it was. If Claude had already started, an open pull request stays a draft, so nobody can merge it with half its notes. If the run failed before that, as at the sign-in to GitHub, the pull request can still be merged, and the release then [stops once and lists what the notes lack](how-is-a-release-made.md#a-change-the-notes-dont-have). No commit is lost either: the next run starts from the last commit the notes cover.

| What you see in the workflow's run | What to do |
| --- | --- |
| It was canceled | Nothing. A newer push started another |
| "Claude handed back something other than the notes" | Run it again. The notes have to have a heading for pilots or for profile authors, and this answer had neither. What came back is printed below the message |
| "Claude couldn't draft the notes", with a limit reached | Wait until the limit resets, then run it again. Each draft counts against the Claude subscription of whoever made the token |
| The same, with a sign-in error | Make a new token with `claude setup-token`, store it as the repository's secret `CLAUDE_CODE_OAUTH_TOKEN`, and run it again |
| It failed at the step that signs in to GitHub | That's our GitHub App. [What to do](../changes/2026-12-19-the-release-pull-request-is-green-by-itself.md#how-the-workflow-signs-in-as-the-app) |
| It ran for 45 minutes and stopped | Run it again |

To run it again, choose **Release pull request** under Actions on GitHub, then **Run workflow**, on `main`. "Re-run failed jobs" would work from the commit the old run was for, which `main` may have passed since (from the code).

The check for headings is there because on 2026-12-16, Claude handed back its remarks about 0.5.0's notes in place of the notes. They stood in the description until someone read the page before the merge. That's the reason to read it every time.

## How Claude is kept from doing harm

Claude reads commit messages, and anyone whose pull request we merge can write one. A message could try to give it orders. So it can do very little:

- **It can only read.** Its tools open and search files in the repository's folder. It has no command line, because even `git log` can write a file. The script runs git for it beforehand.
- **It has no key to our GitHub.** The script takes every GitHub token out of what it passes on, and the folder it reads holds none.
- **It never touches the pull request.** It hands back an answer in a fixed form, and the script writes that to the page.
- **The second Claude has no tools at all,** and runs outside the repository's folder.
- **A person reads the notes** before anything is published. A message that talked Claude into a false line could still get that far.

Its program, Claude Code, is [held at one version](../decisions/why-is-the-claude-code-that-drafts-release-notes-pinned.md), so a new model doesn't write our notes before we've tried it.

## What's still open

[Drafting from this memory's change notes](../items/draft-release-notes-from-the-change-notes.md), rather than from every commit, is an item.

## History

- 2026-12-18: The notes were published without the link to every change.
- 2026-12-15: A script joined the notes from a `Release-Note:` line in each commit. Each line was written with one commit in view. So 0.2.0's notes never mentioned the profile extension, which came out in it, and 0.3.0's announced a field that 0.3.0 had already renamed (user, 2026-12-15).
