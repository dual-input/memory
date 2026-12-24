---
title: Why are published profiles not signed?
about: [profiles/publishing]
date: 2026-10-11
rests_on: []
code: [src/platform/profile-loader/src/cache.rs]
---

Because a signature would guard against little, and cost a step by hand in every publish. A profile is the file that tells Dual Input what to sync in one aircraft, and each one is [published](../how-it-works/how-is-a-profile-published.md) by CI from the profiles' repository on GitHub. We decided on 2026-10-11 to sign nothing.

## What a bad profile could do

A profile's script runs in the [sandbox](../../parts/profiles/sandbox.md), which reaches neither the pilot's files nor the network. So the worst a bundle published from a hijacked repository could do is spoil flights: sync the wrong things, or write nonsense into a cockpit. It couldn't read, change, or send anything on the pilot's PC.

The profiles' repository is also [kept apart from Dual Input's own](why-do-the-profiles-have-a-repository-of-their-own.md) for this reason. The bot that merges authors' submissions holds write access to it, and there that access reaches only profiles, whose history git keeps to restore. In Dual Input's repository it would reach the code every release ships.

## What a signature would take

A signature only helps if the key is somewhere a hijacked repository can't reach. A key CI holds signs whatever a hijacked repository asks it to. So the key would have to be kept off GitHub, and someone would sign each publish by hand.

## What still holds without one

Every bundle is known by the SHA-256 hash of its bytes, a session pins one by that hash, and a core keeps or loads a bundle only while its bytes match it ([what does a bundle hold?](../how-it-works/what-does-a-bundle-hold.md)). So every PC in a session pinned to one bundle runs the same bytes, wherever each got them.

## When it comes back

Signing comes back with anything a profile carries that could reach the pilot's files, and then with a key kept off GitHub.

This was decided as part of decision 021: [why do profiles reach pilots apart from Dual Input's releases?](why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md)
