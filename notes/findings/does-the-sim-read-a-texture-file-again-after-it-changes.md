---
title: Does the sim read a texture file again after it changes?
about: [sim/packages]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [experiments/areas/interface/p04-texture-rewrite.mjs]
---

Not while it holds the texture. The sim reads a texture file the first time an object needs it, and sees whatever the file holds then, but once a texture has loaded it keeps it, after its object is gone too. It let one go somewhere between 30s and 3.5 minutes after its object was removed, and then read the file afresh. Whether it keeps a failed load, the two runs that touched one disagree.

A texture is the picture a model's material shows, kept as a file in the package the sim loads the model from ([packages](../../parts/sim/packages.md)). We asked on 2026-10-04 for a test of the banner, Dual Input's panel of notifications, as a picture on an object of ours held in front of the pilot's eye: if the sim read a texture file again, Dual Input's app could draw each notification, write it over the file, and the banner would show it. That idea was dropped for an in-game panel ([why the banner is an in-game panel](../decisions/why-is-the-banner-an-in-game-panel.md)).

## How it was measured

In the Black Square Baron 58P, parked, `experiments/areas/interface/p04-texture-rewrite.mjs` drew a notification, "You've lost the connection", stamped with the time it was drawn, as an uncompressed DDS, the kind that had shown on our object ([how does a package ship a texture of its own?](how-does-a-package-ship-a-texture-of-its-own.md)). It wrote that over a texture file in both copies of our test package, the one Build and Mount mounted and the one in the Community folder, spawned the object, and took a screenshot. The stamps are the PC's local time, two hours ahead of the UTC in the result files' headers.

The package builder, which watches the project's folder, logged no error during any run.

## When the sim reads a texture file

**At the first spawn that needs it.** `CROSSCHECK_P02_Baked2`'s texture had never loaded, since the sim had refused the KTX2 we first shipped there. p04 wrote the notification over it, padded with zeros to the file's size, since the package's `layout.json` lists each file's size, and the first spawn after showed the notification with its stamp, 10:25:14, written 1.5s before the spawn (`p04-texture-rewrite-2026-10-04-08-25-14.txt`). So the sim read the file when it first needed it, and saw a mounted file's new contents.

## What it keeps once loaded

**The loaded texture, after its object is removed.** Over the card's texture, which the object had loaded, the object kept showing the card 1s and 5s after the write while it was up, and again after it was removed and spawned again 4s later (`p04-texture-rewrite-2026-10-04-08-24-19.txt`).

## When it let one go

p04 then wrote a fresh stamp over `Baked2`'s texture, which the sim had loaded with the 10:25:14 notification, though the file itself held the broken KTX2 again, which the run before had written back as it ended, and spawned the object three times, each after it had been gone a while (`p04-texture-rewrite-2026-10-04-08-29-02.txt`):

| Object gone for | Stamp written | Shown |
| --- | --- | --- |
| About 3.5 minutes, since about 10:25:22 | 10:29:02 | 10:29:02, the new one |
| 30s | 10:29:07 | 10:29:02, the one before |
| 120s | 10:29:43 | No result: the sim wasn't in front, and the screenshot caught the desktop |

So a loaded texture can be read again once its object has been gone long enough, between 30s and 3.5 minutes. The exact time, and whether anything but time lets a texture go, are untested. Since that run, the screenshot tool, `experiments/tools/shot.mjs`, has a sim that's behind another window draw itself, and saves nothing only when the sim is minimized.

## What it did with a failed load

The runs disagree:

- **Not kept.** `Baked2`'s texture had failed to load, as our KTX2, about five minutes before p04's first write over it, at 08:19:54 by the result files' clock. The next spawn showed the new picture, so that failed read wasn't kept (`p04-texture-rewrite-2026-10-04-08-25-14.txt`).
- **Kept.** p04 ends by writing back what the file held when it started, which for `Baked2` was the broken KTX2. The object that had loaded that KTX2 at the end of the eviction run showed the missing-texture checkerboard on a later spawn, though by what we wrote down that day its file then held a good DDS. That failed read was kept. No run file records it, and how long after the failure the spawn came wasn't noted.
- **Unclear.** A DDS dropped into the mounted package after Build and Mount, where the sim had found no texture, still showed the checkerboard on a fresh spawn. Whether the sim kept its failed lookup or put the package's files back is unknown ([how does a package ship a texture of its own?](how-does-a-package-ship-a-texture-of-its-own.md)).

One reading that fits all three, and is only a guess: a failed load is kept as a loaded texture is, and let go after the same while. The first failure was about five minutes old, past the 3.5 minutes that let a loaded one go.

## What it means

A file can carry a new picture once per load: one the sim has never loaded, or one whose object has been gone long enough. A banner built this way would have needed a pool of texture files, each reused only after it had been let go, rather than one file per notification for a whole flight.

## Where to check

- `experiments/areas/interface/results/p04-texture-rewrite-2026-10-04-08-24-19.txt`, `-08-25-14.txt`, and `-08-29-02.txt`, each with its screenshots in the folder of the same name.
- The failed read kept: the pilot's report, with no run file.
