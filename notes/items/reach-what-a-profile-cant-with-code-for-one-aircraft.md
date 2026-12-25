---
title: Reach what a profile can't with code for one aircraft
about: [profiles, aircraft/a220, aircraft/777, aircraft/a350]
date: 2026-12-25
type: feature
status: later
needs: [sim]
---

Three airliners have something a crew would want synced that a profile, the file that says what syncs in an aircraft, [can't reach](../how-it-works/what-cant-a-profile-sync.md):

| Aircraft | What a pilot would get |
| --- | --- |
| Synaptic A220 | Joining late, their displays open on the pages the pilot flying has up, with the same entries in the flight computer |
| PMDG 777 | Joining late, their whole panel set as the pilot flying's |
| iniBuilds A350 | A click on a main display lands on the same spot in every cockpit |

All three wait for the same thing: plugins, code of ours for one aircraft. [No plugin is built yet](../decisions/why-does-v1-build-no-plugins.md).

## The A220's displays

Presses and drags on its navigation display [already sync](../../parts/aircraft/a220.md#in-a-session). What's missing is whatever was set before a pilot joined: which page each display shows, and what's in the flight computer. The pages, which the A220 calls display formats, are kept in a store inside the displays' own code, and no variable shows them (read in version 1.0.10, `instrument.js`).

There are two ways in, and neither has been tried:

- **Through that store.** We don't know whether our code in the displays' page can reach it while the sim runs, without changing the aircraft's files. A script that looks for the store from that page would settle it. Writing into another developer's store can break what their code works out from it, so a plugin should copy only narrow parts, such as the current display format.
- **Through the aircraft's messages.** The A220 tells its displays nearly everything over the sim's message channel, and [answers one request with all of it](../findings/what-does-the-a220-send-on-the-commbus.md#getting-everything-at-once), 1,674 fields in about a tenth of a second. That's reading. Whether such a message sent to another PC's A220 changes the aircraft, or only what its displays draw, isn't known. Sending one and watching the system behind it would settle it.

The messages would also give a profile the altimeter setting, which [no variable holds](../findings/what-does-the-a220-send-on-the-commbus.md#where-the-altimeter-setting-is).

## The 777's panel state

The 777's package has files that each hold a whole panel's settings, called panel states (read in version 2.4.143). Handing the pilot flying's to a late joiner might set everything at once, including the switches the 777 keeps in [a block of data of its own](../how-it-works/what-cant-a-profile-sync.md#what-no-entry-can-sync).

None of this has been measured:

- **That a flight's load reads one of these files.** Load a flight and compare the cockpit with the files in the package's `Config\PanelState\` folder.
- **That one can be loaded by name from the CDU,** the flight computer's screen and keypad, **and in the middle of a flight.** Loading one from the CDU in the air settles both.

## The A350's displays

A click we send to one of its main displays lands wherever the receiving pilot's own cursor is, and not where we say (measured on 2026-08-30 in our fork of FS Copilot, another developer's shared-cockpit app). So the A350's main displays don't sync.

Those displays are compiled code, so fixing it takes a patch to that code on the pilot's own PC, which nobody has written. Only a plugin may do that, under [the rules for changing another developer's files](../decisions/does-dual-input-ever-change-another-developers-package.md). Whether the way we expect to do it, a changed copy that the sim loads in place of the original, works for compiled code is unverified.

The iniBuilds A380 needs less. Its displays took our position once they were told that the mouse had entered them (measured on 2026-09-23 in the same fork). Dual Input [doesn't send that signal](../how-it-works/which-displays-does-a-profile-sync.md), and sending it would be a change for every aircraft, not a plugin.

## What's next

1. **Try the A220 and the 777 first.** Each check above takes one PC and no plugin, and could end its idea or make it simpler.
2. **Then design plugins,** starting from [what one was to be](../decisions/why-does-v1-build-no-plugins.md#what-holds-if-plugins-come-after-all) but not bound by it. The three ask for different things. The A220 needs our code to act inside a display's page, the 777 may need a file carried to another PC, and the A350 needs a changed copy of the aircraft's code. The rule so far is that a plugin itself touches neither files nor the network, so Dual Input's own code would have to do each of these for it.

Three more ideas would put a part in a plugin: [GSX's ground services](show-ground-services-on-both-pcs.md), [fuel in some aircraft](sync-fuel-in-aircraft-with-their-own-fuel-model.md), and [each ATC service](send-another-pilots-microphone-to-atc.md) a second pilot could talk to.
