---
title: How do we notice a sim update that changes a file we copied?
about: [architecture/building, sim/packages]
date: 2026-10-18
code: [tools/stock.ts, tools/lib/stock.ts, tools/lib/pages.ts, tools/build.ts, src/sim-package/stock/, .gitattributes]
---

The next build stops, on any developer's PC that has the sim from Steam. Dual Input's add-on carries changed copies of a few of the sim's own files. We keep the originals in our repository, and each build compares them with the ones the sim has now.

It matters because our copy takes the place of the sim's. If an update fixes something in one of those files, pilots with Dual Input keep running the old version until we make our copy again.

## Which files

| The sim's file | What ours does | Where the sim keeps it |
| --- | --- | --- |
| `VCockpit.js`, the script that sets up every cockpit screen | [Loads our code in each screen](how-does-our-vcockpit-js-load-the-panel-bridge.md) | `asobo-vcockpits-core\html_ui\Pages\VCockpit\Core\` |
| BlurPage, a small part of the menu, in two files, an `.html` and a `.json` | [Brings our script into the menu](../decisions/why-does-our-package-ship-a-copy-of-the-sims-blurpage.md) | `fs-base-ui\cookedcomps\` |

Both folders are in `Packages\`, inside the sim's own folder, which Steam names `steamapps\common\Limitless`.

The originals are in `src/sim-package/stock/`, exactly as the sim ships them. `stock.json` beside them names the sim version they came from, 1.9.18.0 today, and the SHA-256 of each, a fingerprint that changes if a single byte does. At each build, [our copies are made from these originals](how-is-our-package-for-the-sim-put-together.md).

These are Asobo's files, in a public repository. Our add-on ships changed copies of them anyway, and FS Copilot and YourControls publish theirs too (user, 2026-10-18).

## What notices

| Where | What it compares | If they differ |
| --- | --- | --- |
| `node tools/build.ts`, on a PC with the sim from Steam | The sim's files with `stock.json` | The build stops: "the sim's VCockpit.js differs from src/sim-package/stock/, so a sim update changed them; run node tools/stock.ts …" |
| The same, with one of Steam's beta versions of the sim | The same | It warns, and goes on with the originals we have |
| `node tools/build.ts` anywhere, and `node tools/check.ts`, which GitHub runs | Our originals with `stock.json` | It stops, since someone edited an original by hand |

So nothing watches for an update by itself. GitHub has no sim, and a PC with only the Microsoft Store's edition doesn't look either. If nobody with the Steam edition builds after an update, nobody finds out. `node tools/build.ts extension` and `switch` don't look.

The fingerprint is the only sign to go by. An update can rewrite the lists beside a file and leave the file alone, as the one of 2026-10-14 did. The version SimConnect reports stayed the same through three versions of the sim, 1.8.14, 1.8.16, and 1.9.18.

## What to do when one changed

1. Run `node tools/stock.ts`. It copies the sim's files into `src/sim-package/stock/`, and writes `stock.json` again.
2. Look at the difference with `git diff`. It's exactly what the sim's update changed.
3. Run `node tools/build.ts` again. Our `VCockpit.js` is the sim's file with two blocks of ours put in, each beside a line the build looks for. If the update removed or repeated such a line, the build stops and says which. Then find the new place, and change `BLOCKS` in `tools/lib/pages.ts`.
4. Try it in the sim. If our `VCockpit.js` doesn't work, an aircraft whose screens we sync gets the message "Cockpit screens aren't syncing". If our BlurPage doesn't, [Join](how-does-join-set-up-a-joiners-flight.md) is grayed out.
5. Commit what `stock.ts` changed, with the sim version in the message.

Pilots get the new copy with [the next release](how-is-a-release-made.md). Until then they run the old one, so a change that matters is a reason to make one soon.

**On a beta version of the sim,** `node tools/stock.ts` refuses. Its files would otherwise reach pilots on the normal version with our next release. Switch Steam back to the normal version first.

## What it doesn't catch

- **A file that changed how it's used, not what's in it.** If the sim stopped loading `VCockpit.js` or BlurPage, the file could stay as it is. Pilots would see [these messages](how-does-our-package-get-into-community.md#what-tells-the-pilot).
- **Everything else we depend on in the sim.** Only files we copy are compared. A page we add a script to, or a name we call, can change with nothing noticing at the build.

## What isn't known

**Whether the Microsoft Store edition has the same files,** and whether a program may read them there. Nobody has looked on a PC with that edition, and it's [on the list of things to try](../items/try-the-rest-of-installing-and-updating.md). Until then we take the two editions to be the same.

## In the code

`checkStock` in `tools/lib/stock.ts` does the comparing, and `STOCK_FILES` there lists the files. To copy another of the sim's files, add it to that list and run `node tools/stock.ts`.

`steamSim` finds the sim through Steam's `libraryfolders.vdf`, and reads which version Steam installed, normal or beta, from `BetaKey` in `appmanifest_2537590.acf`. `.gitattributes` marks the folder `-text`, so git leaves the line endings alone. Otherwise the fingerprints would be wrong on some PCs.

## Where to check

`experiments/areas/build/results/2026-10-18-msfs-packages-and-sdk.txt` has where the files are, their fingerprints, and what the update of 2026-10-14 changed.
