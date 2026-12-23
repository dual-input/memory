---
title: How does the extension add an aircraft to a profile?
about: [profile-extension, profiles/variants]
date: 2026-12-05
code: [tools/profile-builder/src/serve/variants.rs, tools/profile-builder/src/serve/sim.rs, src/apps/profile-extension/panel/src/add.tsx]
---

It takes the path of the aircraft loaded in the sim and writes it into the profile's `variants`, once the author has chosen between this one version and its whole folder. A profile is the file that tells Dual Input what to sync in an aircraft, and authors write it in VS Code with our [profile extension](../../parts/profile-extension.md).

Most aircraft come in several versions, such as the Cessna 172 on wheels or on skis. The sim calls each version a preset and keeps it in the aircraft's folder. A profile lists the ones it covers under `variants`, each with a short ID:

```yaml
aircraft:
  variants:
    g1000: asobo_c172sp_g1000
    skis: asobo_c172sp_g1000/presets/asobo/c172sp_avionics_passengers_skis
```

The first path is a folder and covers every version in it. The second covers one preset. The docs explain both in [Variants](https://docs.dualinput.app/profile-authors/variants), and [Which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md) has the rules.

## Why it's there

- **A path is hard to find by hand.** The sim gives a preset's path only once that preset is loaded ([what we tried first](../findings/can-the-sim-list-an-aircrafts-versions-before-one-loads.md)). So an author loads each version they want to add, one at a time.
- **A folder covers more than it seems to.** On 2026-11-26 a profile that named only the G1000 Cessna's folder also loaded on the G1000 on skis. It had no entry for the skis, and nothing in the editor said so.

## Opening it

A link such as "Add C172SP G1000 Passengers Skis" shows above `variants:`, or above `aircraft:` if there's no `variants:` yet. It shows when:

- the file is an aircraft's profile, not a module, which several aircraft share
- an aircraft is loaded in a flight, not at the world map. It doesn't take a Dual Input session
- no variant names that aircraft's own path yet
- Dual Input is running in the extension's own release ([how the two connect](how-does-the-extension-reach-the-sim.md))

The command "Dual Input: Add this aircraft" opens it too, which a profile with no `aircraft:` yet needs.

## What the author chooses

It opens in the [Dual Input panel](how-does-the-dual-input-panel-work.md), under the aircraft's name. If a variant covers the aircraft already, a line says which and how, as "The variant g1000 already covers this aircraft through its folder asobo_c172sp_g1000." If several do, it names the most specific.

Then there are two choices:

- **This preset only**, for entries only this version needs, such as the skis' lever.
- **Its whole folder**, for entries every version in it shares.

A path the profile already names is ticked and can't be chosen. An aircraft built the MSFS 2020 way has no presets, so it gets one choice, "Its folder". [Why does a variant name a folder or a preset?](../decisions/why-does-a-variant-name-a-folder-or-a-preset.md) has the reasons for the two.

Below them is the variant's ID. A new ID makes a new variant, and an existing one gets the path beside those it has. Adding a preset to a variant that already covers it would change nothing, so Add is off there.

### The ID it suggests

The field starts filled in, and the author can type over it.

- **For a preset**, it's the words of the aircraft's title that its folder's name doesn't hold: "C172SP G1000 Passengers Skis" in `asobo_c172sp_g1000` gives `passengers_skis`.
- **For a folder**, it's the last part of its name that starts with a letter: `g1000`. If none does, it's the whole name after a `_`, so `737-800` gives `_737_800`.

## What Add writes

One edit in the open file, not saved, that one undo takes back:

- A new variant goes last under `variants:`. If the file has no `variants:` or no `aircraft:`, Add writes that too.
- A variant that had one path becomes a list of two, and its comments stay.
- The `id: folder` line that a new profile starts with is replaced.

The file is then formatted, and the Add tool closes. If the file has a map written in brackets, as `{g1000: asobo_c172sp_g1000}`, Add refuses until it's written out over several lines.

## Limits

- **It adds only the aircraft that's loaded.** It can't list an aircraft's other presets.
- **It never writes a pattern**, a path with `*` that covers several presets. The author types those.
- **An aircraft built the MSFS 2020 way shows its livery.** The Baron 58P's title is "Black Square Baron 58P Professional N515MR", so the link and the panel name that livery, though the folder Add writes covers all of them.
- **One line can be wrong.** When a variant covers the preset through a pattern, the text under the ID [still says "through its folder"](../items/add-says-folder-when-a-pattern-covers-the-aircraft.md). Add is rightly off, and the line at the top does name the pattern.

## In the sim

On 2026-11-26, in the C172 G1000 on skis with no session, the link showed, the panel said `g1000` covered the aircraft through its folder, and Add wrote the `skis` line above, on MSFS 2024. We didn't go on to load a session on the new variant. That a preset's variant comes before its folder's is covered by the engine's tests only.

## In the code

`tools/profile-builder/src/serve/variants.rs` has all of it but the panel and the link: `cover` finds the covering variant, `suggest_preset` and `suggest_folder` make the ID, and `edit` and `join` write the lines. The link is in `sim.rs` beside it, and the panel is `src/apps/profile-extension/panel/src/add.tsx`.

## History

- 2026-12-05: A path was a folder or a preset, never a pattern, and an aircraft took only its most specific variant.
- 2026-11-27: Only one VS Code window at a time showed the link and the panel, the one Dual Input was serving. Now every window does.
