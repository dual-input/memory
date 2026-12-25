---
title: Wider release
about: [product]
date: 2026-12-25
status: later
---

The release of Dual Input for every pilot, once the people who write aircraft profiles have used the [preview](preview-for-profile-developers.md) and told us what breaks and what's missing.

Two things have to happen before it:

1. **A full flight with a friend, gate to gate,** in an aircraft on our list, in which neither pilot notices the two cockpits disagree.
2. **A friend who has never used Dual Input installs it and flies with us,** without our help.

They were meant to end the first version. We closed that without them on 2026-11-29, since its first users are the people who write profiles (user). Our notes have neither yet. They tell of two flights with friends, and something went wrong on both. On the first, [a heading bug stuck on one PC](../findings/what-made-the-58p-drift-after-a-handover.md), which is fixed. On the second, [quick handovers with the autopilot on](../findings/what-happens-to-the-c172s-autopilot-through-quick-handovers.md) rolled the aircraft into the water, which [is still open](../items/the-58p-banks-and-trims-by-itself-after-a-handover.md).

## What comes between the preview and this

What the preview's users find comes first. The rest is already planned:

- [Go over the EFB app](../items/go-over-the-efb-app.md), the app on the cockpit's tablet.
- [Better figures](better-figures.md), so that pilots can see each other in the cockpit by default.
- [Seat tool](seat-tool.md), so that whoever writes a profile can place those figures.

## Why versions stay below 1.0.0 until then

Because 1.0.0 freezes the profile format as it is, and the people who write profiles are still asking for changes to it (user, 2026-11-29). From that release on, our checks fail if anything changes in [a level of the format](../how-it-works/what-is-a-level-of-the-profile-format.md) that's already out, and new things go in a new level. That way, a pilot who doesn't update still gets profiles their Dual Input can read.

Until then we change level 1 in place. The price is that an older Dual Input [may refuse a newly published profile](../how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md) until it updates.

Nothing makes 1.0.0 yet. The next version's number is worked out from the changes since the last one, and below 1.0.0 even a breaking change only takes 0.6 to 0.7 (`nextVersion` in `tools/lib/changes.ts`). So the release tools need a way to make it first.

## Done when

Both flights have happened, and the release is out for everyone.
