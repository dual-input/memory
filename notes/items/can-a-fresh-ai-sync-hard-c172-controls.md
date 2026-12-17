---
title: Can a fresh AI sync hard C172 controls?
about: [profile-extension, aircraft/c172]
date: 2026-12-17
type: test
status: later
needs: [sim]
---

We want to know whether an AI that has never heard of Dual Input can help write a profile, the file that says how to sync an aircraft's controls, with only what an author's AI gets: our docs, this memory, and the tools of our MCP server. Our Cessna 172 profile already works, so we know nearly all the right answers.

Start a fresh session with no introduction beyond "I want you to help me build a Dual Input profile, and I want you to help me sync this control". When it says it's done, compare its entries with ours, and look at how it got there: what it read, what it tried in the sim, and where it got stuck. Ours are in `dual-input/profiles`, in `aircraft/asobo-c172sp.yaml` and the modules it imports.

## Controls the docs don't show

These test whether it can work a control out by itself:

| Control | What's hard about it |
| --- | --- |
| The ADF's FRQ/FLT/ET window | Only the instrument's own code knows which window is up, and what a press does depends on that |
| Magneto key | It [springs back from START](../findings/why-does-a-switch-spring-back-after-its-set-from-outside.md) after about 2.7 seconds. Our own profile hasn't solved this one |
| ELT switch | Each position has an event of its own |
| NAV/GPS and APR buttons | Their event flips them, so a write must first check whether there's anything to do |
| Fuel in the tanks | It changes all flight long without anyone touching it |

## Controls the docs use as examples

These took us a fix or a trick too, but the docs explain them, so they test whether it finds the right page and follows it: the gear advisory's button, the autopilot's BARO button, the standby battery, the heading indicator, and the clock.

## What would spoil it

Our finished profile is public. Tell the AI not to look at published profiles, and check afterward that it didn't.

On 2026-12-17, a fresh AI explained four problems with syncing when it had this memory, and none of them with the docs alone. It had no sim, and it wrote no entries.
