---
title: How does an author get the profiles?
about: [profiles/submitting, profile-extension]
date: 2026-12-09
code: [src/apps/profile-extension/src/profiles-folder/author.ts, src/apps/profile-extension/src/profiles-folder/current.ts, src/apps/profile-extension/src/profiles-folder/site.ts, src/apps/profile-extension/src/profiles-folder/state.ts, src/apps/profile-extension/package.json]
---

With one button in VS Code, "Get Dual Input's profiles", which downloads every published profile into a folder on their PC and keeps it current from then on. A profile is the file that tells Dual Input what to sync in one aircraft, and an author is anyone who writes or changes one. The button comes with the [profile extension](../../parts/profile-extension.md), and it needs no account and no git.

The docs show the steps in [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools).

## Where the button is

- **In the Explorer,** in a window with no folder open. It shows only until the setting `dualInput.profilesFolder` names a folder, so a developer who also writes profiles doesn't see it in every empty window.
- **In the command palette,** as "Dual Input: Get Dual Input's profiles".
- **In the extension's walkthrough,** VS Code's first-run tour of an extension. It opens by itself only in some windows ([when does VS Code open an extension's walkthrough?](../findings/when-does-vs-code-open-an-extensions-walkthrough.md)), so the docs use the Explorer's button.

## What it does

1. It asks where the profiles go: `Dual Input` in the author's Documents, or a folder they choose. It reads where Documents is from the registry, since Windows can move it, as OneDrive's backup does.
2. It makes a folder named `Profiles` there, and downloads every profile into `aircraft\` and every module into `modules\`. A module is a file that several profiles share.
3. It writes the folder into `dualInput.profilesFolder` and opens it, in a new window if this one already has a folder open.

A file that fails to download is counted in a warning, and each later check tries it again.

**The folder is always named `Profiles`,** since the extension knows a profile by `profiles/aircraft/` in its path, ignoring case ([how does VS Code know a file is a profile?](how-does-vs-code-know-a-file-is-a-profile.md)).

**It downloads every profile,** whichever aircraft the author flies. Authors learn by reading other profiles, and a profile needs the modules it imports (user, 2026-12-06).

Afterward, "Dual Input: Open the profiles" opens the folder again, as does VS Code's list of recent folders. If the setting's folder is no longer a profiles folder, the command offers to get the profiles.

## Where the files come from

From `profiles.dualinput.app`, the site that also serves pilots. The profiles' CI publishes each version of each file there as `sources/<hash>.yaml`, named by its SHA-256, and `sources.json`, which maps each file's path to its newest version's hash ([how is a profile published?](how-is-a-profile-published.md)).

The extension sends the ETag of its last `sources.json`, so a check that finds nothing new gets [an answer with no body](../findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md). It never asks GitHub's API, which allows an address with no account only 60 requests an hour.

Three checks guard the author's folder against a bad answer:

- **A path** must be a `.yaml` under `aircraft/` or `modules/`, with no part that starts with a dot. Any other is skipped, so nothing is written outside the folder.
- **A version** must match its hash, so a download cut short is never used.
- **A `sources.json` with no entry the extension can read** is an error. Taken as it is, it would empty the folder.

## How the files stay current

The extension checks the site each time VS Code starts in the folder, and each time its window comes back into focus. What it does to a file depends on whether the author changed it:

| The file | What the check does |
| --- | --- |
| Not changed by the author | Moves it to the newest version |
| Newly published | Adds it |
| Deleted by the author, but still live | Brings it back |
| Changed by the author, with a newer version live | Leaves it as it is, and the Dual Input panel says "A newer version is live" |
| Changed further after the author submitted it, and that submission is now the newest version | Keeps the edits, now counted from the live version |
| Taken out of the published profiles, and not changed by the author | Removes it |
| Taken out of the published profiles, and changed by the author | Keeps it, as a new file of theirs |
| Unsaved in an editor, unreadable, or saved while the check ran | Leaves it for the next check |

The panel says so at once so that an author learns of a newer version before they spend an hour on a bug someone else just fixed (user, 2026-12-06). [What happens when a profile changed while its author worked?](what-happens-when-a-profile-changed-while-its-author-worked.md) is what they do next.

The same check asks the [submission bot](../../parts/profiles/submission-bot.md), which handles the changes authors send, which submissions are waiting and what the author's contributor name is. When the site can't be reached, the files stay as they are. Either failure is in the Output panel's "Dual Input Profiles".

## How it knows what the author changed

By a folder named `.dualinput` inside the profiles folder, which the extension hides from VS Code's Explorer. It holds:

- **`state.json`**, with the last `sources.json`, and for each file, the hash of the version it started from. It also keeps the hashes of what the author last submitted, of what "Open in VS Code" put there, and of their text from before a merge.
- **`versions\<hash>.yaml`**, a copy of each version a file started from. "Your edits" compares with it, and a merge starts from it.

It's inside the profiles folder so that it moves with it. A file counts as changed when its hash isn't its starting version's.

**`state.json` is what makes a folder a profiles folder.** A folder without a readable one, or with a `.git` in it, isn't one, so the extension updates and removes nothing there.

## Going back to the live version

"Discard changes", in the panel's ⋯ menu on a file's page, asks first, since the edits can't be recovered. It puts back the live version, and not the older one the author started from. A new file has no such version, so its author deletes it instead.

## In a git checkout

In a checkout of the profiles' own repository, the extension checks and builds profiles as anywhere, but updates no files and shows no Submit, since git does both there. [Why do authors submit through a bot instead of git?](../decisions/why-do-authors-submit-through-a-bot-instead-of-git.md) says when the core team uses one.

Dual Input's own repository holds copies of a few profiles for its tests, in `tools/test-profiles/`. That folder isn't named `profiles`, so the extension leaves them alone.

## Known limits

- **A renamed profile leaves unsent edits behind.** When the core team renames a file, the author's changed copy stays at the old path as a new file, and they move their edits to the new one by hand.

## Working on it

`plan` in `current.ts` decides what happens to each file, and `stayCurrent` does it. Neither imports anything of VS Code's, so `current.test.ts` runs them against a stand-in for the site. Getting the profiles is the same check on an empty folder.

Checks, Submit, and merges each read and write `state.json`, so they take turns (`inTurn` in `author.ts`). Work that already has the turn calls `checkNow`, since `check` would wait for that turn forever.
