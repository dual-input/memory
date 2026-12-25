---
title: Sync an aircraft without a profile
about: [profiles]
date: 2026-10-02
type: feature
status: dropped
---

Dual Input would sync the basics of any aircraft, even an unsupported one, with a starter profile it makes by itself. A profile is the file that says what syncs in an aircraft, and people write each one by hand. This one would come from the aircraft's input events, the names under which its switches and knobs can be worked by a program.

We left it out because we judged that it would give little a crew could use in most aircraft (unverified: nobody has tried it). Watching what changes as someone turns a knob doesn't settle much either: in one test, 195 variables changed within 400ms of a single turn, most of them by themselves ([why doesn't the extension write entries from a click?](../decisions/why-doesnt-the-extension-write-entries-from-a-click.md)).

**Without a profile today,** a crew can still fly together. The aircraft moves the same on every PC, control passes between the pilots, and they can share traffic and ATC audio. Switches, knobs, and displays don't sync. The docs tell pilots so in [Flying without a profile](https://docs.dualinput.app/pilots/supported-aircraft#flying-without-a-profile).

The way to get an aircraft synced is to write its profile, in the [profile extension](../../parts/profile-extension.md) for VS Code. An AI tool can help through the extension's [MCP server](../../parts/profile-extension/mcp-server.md), which lets it work with the aircraft in the sim. We'd look again if someone made a starter profile this way, and a crew could fly with it.

## History

- 2026-10-02: Dropped as we chose what goes in the first version, since it would give little in most aircraft.
