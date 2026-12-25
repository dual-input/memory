---
title: Preview for profile developers
about: [product]
date: 2026-12-25
status: later
---

The release of Dual Input that we send to the people who write aircraft profiles and have asked for it, before we tell everyone else. A profile is the file that says what to sync in one aircraft. They come first because people outside the project will write most of the profiles, and a pilot gets little from Dual Input in an aircraft that has none. They build profiles with it, and tell us what breaks and what's missing.

It's an ordinary release, [made like any other](../how-it-works/how-is-a-release-made.md). Two things come before it:

- **[The docs for profile authors](profile-authors-docs.md),** which they need to start. They're done for now (user, 2026-12-25).
- **A short flight with a friend,** to check that nothing big is broken. Small breaks get fixed in the releases after it (user, 2026-11-29). The last one in our notes was on 2026-12-05, with 0.3.0, when [quick handovers with the autopilot on](../findings/what-happens-to-the-c172s-autopilot-through-quick-handovers.md) rolled the aircraft into the water. We've left that as it is for now. No note says whether that flight counts as this check, and several releases have come out since.

The [profile extension](../../parts/profile-extension.md), our add-on for writing profiles in VS Code, goes out with it. Every release since 0.2.0 has [put it on VS Code's Marketplace](../how-it-works/how-is-the-profile-extension-released.md), so nothing is left to do there. The [verified check](../items/verify-dualinput-app-for-the-marketplace-publisher.md) beside our name can't come before about May 2027, and the preview doesn't wait for it.

## What's still to try

[Try the rest of installing and updating](../items/try-the-rest-of-installing-and-updating.md) lists most of it. Three more cases have no item yet:

1. **The MCP server moving to a new release.** It's what lets an AI tool help write a profile, and it should switch to the new release's server by itself while the AI tool stays connected. That has [only run with a stand-in for the older one](../how-it-works/how-does-the-mcp-server-stay-on-the-cores-release.md#whats-not-tested). Keep Claude Code connected through a real update, and see whether its next request works.
2. **Fix, when Windows Firewall blocks Dual Input.** The code that deletes the blocking rule has [never met a real one](../how-it-works/how-does-dual-input-get-its-firewall-rule.md#what-isnt-known). On a PC where Windows asks about Dual Input, say no, and then click Fix in the EFB app.
3. **A release that fails halfway.** Running it again should [delete the half-made draft](../how-it-works/how-is-a-release-made.md#when-its-stuck) and start over. We know that only from the code, and the next release that fails will show it.

## Done when

The release is out, the extension installs from the Marketplace, and the user has sent Dual Input to the profile developers who asked. What they tell us then goes into the [wider release](wider-release.md).
