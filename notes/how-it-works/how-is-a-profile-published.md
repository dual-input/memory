---
title: How is a profile published?
about: [profiles/publishing]
date: 2026-12-18
code: [tools/profile-builder/src/publish.rs, tools/profile-builder/src/main.rs, tools/test-profiles]
---

A change is published as soon as it reaches `main` in the profiles' repository, [dual-input/profiles](https://github.com/dual-input/profiles). That repository's CI builds every profile with the builder from Dual Input's newest release, then adds the new [bundles](../../parts/profiles/bundles.md) and a new index to its `pages` branch, which GitHub Pages serves at `profiles.dualinput.app`. Every pilot has the change the next time their Dual Input starts, which is the next time they start the sim ([how a core gets the published profiles](how-does-a-core-get-the-published-profiles.md)).

A profile is the file that tells Dual Input what to sync in one aircraft. A bundle is that profile ready to fly, with the modules it imports merged in and its scripts compiled, in one file named by the hash of its bytes.

## Where the profiles live

The profiles have lived in [a repository of their own](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md) since stage 25d, on 2026-12-06, with `aircraft/` and `modules/` at its root. Dual Input's own repository publishes nothing. Its tests, the bench, and the tools used in the sim read copies of the Baron, the C172, and the C172's modules in `tools/test-profiles/`, laid out as the profiles' repository is. Those copies change only when a test needs them, so a community fix to the live C172 can't break a test.

A profile's file is named for its developer's package prefix and then its aircraft. Black Square's Baron Pro, whose package is `bksq-aircraft-baronpro`, is `aircraft/bksq-baronpro.yaml`, and the index calls it `aircraft/bksq-baronpro`. Nothing checks the name, and a wrong one isn't refused. While there are few profiles, whoever reviews one suggests the right name (user, 2026-12-07).

Authors never touch git: they [send changes](what-happens-when-an-author-submits-a-change.md) through the [profile extension](../../parts/profile-extension.md), and the docs show what they see, in [Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile).

## What CI does

The workflow is `.github/workflows/ci.yml` in the profiles' repository, which we read on 2026-12-18. It builds with the newest release's builder: it downloads that release's `.vsix`, takes `extension/bin/dualinput-profile-builder.exe` out of it, and reads the release's [level](what-is-a-level-of-the-profile-format.md) from `pub const LEVEL` in `src/engines/profile-engine/src/lib.rs` at the release's tag, the same line Dual Input's `tools/lib/levels.ts` reads. So it builds exactly what released cores load.

**On each pull request and each push to `main`**, it checks:

- `publish --released <that level>` into an empty folder. This fails on any error in any profile, and on two profiles that can cover one aircraft.
- `format --check` on `aircraft/` and `modules/`, which fails on a file that isn't in the formatter's layout. It leaves out `people.yaml`, which has a layout of its own.
- On a push, `credits`, which fails on a commit whose author's address names no account, since nobody can be credited for it. It runs after the push, since a pull request's checkout ends in a merge commit of GitHub's own. It skips while 0.5.0 is the newest release, whose builder has no `credits`.

**On each push to `main`**, it then publishes. It checks out `main` with its whole history, which the credits need, and the `pages` branch. It runs `publish` into the `pages` checkout, writes the release's tag into `builder.txt` there, adds every file with `git add --ignore-removal`, and commits and pushes only if something changed. Only one publish runs at a time.

**Each hour, at 23 minutes past**, it publishes again if the newest release isn't the one `builder.txt` names. Until Dual Input 1.0, a release can change how a bundle is written, and a newer core may refuse a bundle an older builder wrote. Without the hourly check, a profile nobody edits after a release would keep its old bundle until the next merge. From 1.0, [levels](what-is-a-level-of-the-profile-format.md) only add, so an older bundle stays readable and the check can go. It also means the profiles' repository needs no token from Dual Input's.

**On its Windows runner, it turns `core.autocrlf` off first.** Git would otherwise change line ends as it checks files out and commits them. A file served from the branch could then differ from the bytes its hash was taken over, so it would no longer match its name.

Releases so far: 0.1.0 on 2026-11-21, 0.2.0 on 2026-11-30, 0.3.0 on 2026-12-05, 0.4.0 on 2026-12-09, and 0.5.0 on 2026-12-16, every one at level 1.

## What `publish` writes

`dualinput-profile-builder publish --released <level> --profiles <folder> --pages <folder>` builds every profile in `aircraft/`, and stops with nothing written if any has an error. Then, into the pages folder, it writes:

- **Each new bundle**, as `bundles/<hash>.yaml`, at a level up to `--released`. A bundle above that level waits for the release that brings its level. In the profiles' CI that can't happen, since the builder is the release's own and knows no level above it: a profile that needs a field no release reads fails its check instead.
- **`index.json`**, which lists, for each profile, the bundles a core of each level takes. [What does the profiles' index list?](what-does-the-profiles-index-list.md) has its fields.
- **Each profile's and module's source file**, as `sources/<hash>.yaml`, and `sources.json`, which maps each file's path, such as `aircraft/bksq-baronpro.yaml`, to its newest version's hash. This is where the profile extension gets an author's files, with no call to GitHub's API. `sources.json` is written last, so it never names a file the site doesn't hold yet.
- **An empty `.nojekyll`**, if the branch has none, so Pages serves every file as it is instead of running Jekyll over it.

It never deletes a file. Every bundle ever published stays fetchable by its hash, so a session pinned to an older bundle can still fetch it ([which bundle a session flies](which-bundle-does-a-session-fly.md)). `git add --ignore-removal` keeps it that way on the branch, and keeps the files committed there by hand: `CNAME`, and an `index.html` that sends a browser at the site's root to the docs' list of supported aircraft.

It drops from the index each profile whose file is gone from `aircraft/`, so a renamed or deleted profile's old path no longer covers its aircraft. Its bundles stay on the branch for a pin. A profile whose file is still there keeps its entry, even when it published nothing this run, as one waiting for a release would.

It refuses two profiles that can cover one aircraft: two of one path, a bare folder in one and a preset inside it in another, or a pattern in one and a preset it matches in another. A core takes the first profile in the index that covers its aircraft, so the second would never be used there. The extension shows the same clash as the author types, as `variant-covered` ([what fails a profile's load](what-fails-a-profiles-load.md)).

Who's credited for each profile and module is [counted from the repository's history](how-is-who-wrote-a-profile-counted.md) at each publish.

## The site

`profiles.dualinput.app` is a subdomain of ours pointed at the profiles' repository's Pages site. Every release fetches `index.json` and `bundles/<hash>.yaml` from its root. The address is ours and not GitHub's, since a core that's never updated keeps fetching from the address it shipped with, and the address has to outlive a move off Pages. [Why are profiles published on GitHub Pages?](../decisions/why-are-profiles-published-on-github-pages.md) has the reasons for Pages, and [Does GitHub Pages answer a repeat fetch with a 304?](../findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md) has what a start with nothing new costs.

## Known limits

- **Renaming a profile in the push that raises its level.** The old path leaves the index with its bundle at the lower level, so cores of releases below the new level lose that aircraft. A rename in one push and the new level in the next avoids it.
- **Folders another profile takes, at a raised level.** A profile whose level went up keeps its lower-level bundle for older cores, covering what it covered before. If the same push also changed what it covers, and another profile then takes the folders it used to cover, cores below the new level find two entries for them, and take the first by path. We found this and the rename case in stage 10b, on 2026-11-26.
- Both need a second level, so neither can happen while every release is at level 1.
- **No bundle ever expires.** A Pages site holds at most 1 GB, about 2,000 bundles of a hypothetical 500 KB, and every source file is kept too. A change to a module publishes every profile that imports it again. Until 1.0, so might a release that changes how a bundle is written, once the hourly check runs (our inference). That should still leave years. Expiring old bundles, which only old pins need, waits until the site nears its limit.

## Watch for

The move to the new repository on 2026-12-06 found three things worth knowing before you set up a repository like it:

- **CRLF line ends.** Each GitHub runner and our development machine checked the files out with CRLF, `core.autocrlf` being on, and the builder then found every file out of the formatter's layout. The profiles' repository's `.gitattributes` holds `* text=auto eol=lf`, which checks them out as stored.
- **The first branch pushed becomes the default.** GitHub made `pages` the new repository's default, since it was pushed first, and a scheduled workflow runs only from the default branch, so the hourly check would never have run. `main` was made the default by hand.
- **Removing a custom domain through GitHub's API commits.** Taking the domain off Dual Input's old Pages site through the API committed "Delete CNAME" to its `pages` branch, as the account that called it.

The move kept every bundle: the `pages` branch came across with all of them, and release 0.3.0's builder, run on the profiles on `main` before they moved, gave the same hashes Dual Input's CI had published from them.
