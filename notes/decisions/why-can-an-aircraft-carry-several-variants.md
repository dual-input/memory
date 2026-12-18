---
title: Why can an aircraft carry several variants?
about: [profiles/variants]
date: 2026-12-05
rests_on: [which-versions-does-the-c172-come-in]
code: [src/engines/profile-engine/src/variants.rs, src/engines/profile-engine/src/check.rs, src/engines/profile-engine/src/features/avatars.rs]
---

So that a profile's variants can be layers. A version of an aircraft is often several things at once: the C172's IFD aerial advertising preset has the IFD's touchscreen navigators and the aerial advertising winch pole. With one variant for each thing and every variant that covers an aircraft carried together, that preset loads the Classic folder's entries, the IFD's, and aerial advertising's, and each layer adds only its own control or two. [Which variants does an aircraft carry?](../how-it-works/which-variants-does-an-aircraft-carry.md) says how it works, and a [variant](../../parts/profiles/variants.md) is a name a profile gives some versions of its aircraft.

We decided this on 2026-12-05, with patterns: a preset's path may hold `*`, so one variant covers a set of presets.

## Why layers

[The C172 comes in nineteen versions](../findings/which-versions-does-the-c172-come-in.md), in two folders. The IFD has no folder of its own: its six presets sit in the Classic's folder, `asobo_c172sp`, under `workingtitle`. When a core loaded only the most specific variant, two problems followed:

- **Covering every IFD preset meant listing each one**, and every import that left the IFD out had to name each one too. A pattern, `asobo_c172sp/presets/workingtitle/c172sp_ifd_*`, says it once.
- **A preset that's two things could load only one.** The IFD's aerial advertising preset is both an IFD and an aerial advertising preset, and a variant for each pair of instruments and gear or role would have meant nine variants for the C172.

So the C172's variants became two folders, the IFD as a pattern, and attachments such as skis and aerial advertising as patterns. A preset needs no rule of its own to get its folder's entries: the folder's variant covers it, so it carries that variant too. Where a layer must stay out, its list says so with `-`: the GNS 530 is imported for `[basic, -ifd]`, every aircraft of the Classic's folder but the IFD's.

## Why a `*` goes only after the folder

A variant names its folder exactly, so `asobo_*` fails with `variant-path`, and a layer in both C172 folders lists one path for each. A core takes the first published profile that covers an aircraft, so a folder pattern would let one profile claim other aircraft: `asobo_*` would shadow every other Asobo aircraft's profile. The design review found this. We also refuse `**`, since an author who writes it expects it to cross a `/`, which no `*` does.

## Why two patterns' points tie

A `location` map gives a control's point per variant, and an aircraft takes the point of the most specific variant it carries: a preset's beats a pattern's, and a pattern's beats a folder's. Two patterns are equally specific. Picking one by the order of `aircraft.variants` would let a reorder move a hand in the cockpit, and authors write that order for no reason that means anything. So two patterns that both give an entry a point and can cover one aircraft fail the load with `location-tie`, and the author keeps the point of one.

For the same reason, the seat and location tools, the `seats` and `locations` commands of `tools/profile-author`, write a new point or seat under the most specific carried variant whose path names a folder or a preset whole, since a point under a pattern would move the hand in every cockpit the pattern covers.

## What it costs

- **Layers can overlap where the author didn't expect.** An entry that names `basic` reaches the IFD's presets too, and two entries can end up watching one name there, which fails with `watch-twice`. The message says which variant to leave the entry out of, with `-<id>`, and names both patterns when two patterns overlap.
- **The checks have to see every mix of layers.** An `aerial_advertising` function that reads an entry imported for `[basic, -ifd]` breaks on the IFD's aerial advertising preset, which lacks it. So the checks walk every set of variants one aircraft can carry, which [how is a profile checked across its variants?](../how-it-works/how-is-a-profile-checked-across-its-variants.md) explains, and patterns that can meet in very many ways fail with `variant-overlap`.
- **A module brought by two imports keeps both lists** in a bundle, since no one list can always say "either".

We left `import-twice`, the warning for a module imported twice in one file, as it was.

## History

- 2026-12-05: A variant that named a preset inherited each variant that named the preset's folder, so loading `asobo_c172sp/presets/workingtitle/c172sp_ifd_passengers` made its own variant, `ifd_passengers`, and `basic` both active. The builder expanded each `variants` list into the plain IDs it applied to, so a core still loaded one variant and needed no inheritance of its own, and a `location` map gave each preset's variant without a point the point of its folder's variant. Leaving out `basic` left out every variant that inherited it. It gave way to patterns and carrying every covering variant, since each IFD preset still had to be named, and a preset that's both an IFD and an aerial advertising preset could still load only one of the two.
- 2026-12-04: A core loaded one variant for an aircraft, its preset's over its folder's, so the C172's IFD preset, named as its own variant inside `basic`'s folder, lost everything tagged with `basic`, its imports included. Entries, seats, imports, and displays said where they applied with the field `only`, a list of IDs with no way to leave one out. On 2026-12-04, `variants` replaced `only`, with `-<id>` to leave a variant out, the minus the Sync log's filter uses, and `only` went with no alias, since the format can still change before 1.0.0.
