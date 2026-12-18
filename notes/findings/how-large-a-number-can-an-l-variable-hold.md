---
title: How large a number can an `L:` variable hold?
about: [sim/variables]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, "Black Square Baron 58P, version not recorded"]
code: [src/sim-package/pages/banner.tsx, src/platform/banner/src/banner.tsx, src/platform/efb-shell/src/landing.ts]
---

At least 123,456, written from a page, but not 1,793,641,814,417: that value, a time in milliseconds from `Date.now()`, read back as 0. Where between the two the limit lies, we haven't measured. So a page shouldn't put a time, or any number that large, in an `L:` variable.

An `L:` variable is a named number in one table the whole sim shares ([variables](../../parts/sim/variables.md)), and pages of the sim [can read and write one](which-of-the-sims-pages-can-read-an-l-variable.md) through its `SimVar`.

## What was measured

On 2026-11-02, in the Baron 58P, a page of ours wrote `L:` variables with `SimVar.SetSimVarValue`, and both the page that wrote and our other page, of the banner and the EFB app, read them back:

| Written | Read back, in the writing page and in the other |
| --- | --- |
| 7 | 7 |
| 123,456 | 123,456 |
| 1,793,641,814,417, from `Date.now()` | 0 |

We found it because the banner then wrote `Date.now()` for each ask, so a click on a card with no core, and a changed window, never reached the EFB app.

What we haven't measured: the largest value that reads back right; whether a value past it reads 0 or something else in between; whether fractions keep their digits; whether a value written through SimConnect, the sim's interface for outside programs, has the same limit; and whether another unit than `number` changes it.

## What Dual Input does with it

Each ask of the banner's adds 1 to its variable instead, which stays small. The banner asks for a new opening and for the EFB in `src/platform/banner/src/banner.tsx`, and its page's entry turns each ask into the count (`ask` in `src/sim-package/pages/banner.tsx`). The EFB app acts when the value changes and isn't 0, since [a flight load resets one to 0](does-a-flight-load-reset-an-l-variable.md) (`askedAgain` in `src/platform/efb-shell/src/landing.ts`). [How the banner's panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md#what-the-two-pages-share) lists what each variable says.

## Where to check

The session in the sim on 2026-11-02 kept no run file for these writes, so the three values above are all there is. A run that writes values between 123,456 and 1,793,641,814,417 from a page, and reads each back, would find the limit.
