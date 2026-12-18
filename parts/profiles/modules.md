---
name: Modules
also: [import, imports, exclude, profiles/modules, maker none, fuel module, payload module, G1000 module, GNS 530 module, IFD module, module-missing, import-cycle, exclude-missing, import-twice, module-only]
date: 2026-12-18
code: [src/engines/profile-engine/src/source.rs, tools/test-profiles/modules]
---

A module is a file of entries for an instrument or a system that many aircraft share, such as the G1000 or the fuel tanks, written once so that every profile with that instrument can import it. A profile that imports one loads its entries as if they were its own.

## What a module holds

A module is written like a [profile](../profiles.md), but covers no aircraft of its own:

- **It holds** `maker` and `name`, both required, which title its post on Dual Input's Discord server, as "GNS 530 · Asobo". A module of the sim's own systems, such as fuel, writes `maker: none`. It can also hold `import`, `displays`, `checklist`, and `state`, and its entries may have `notes`, which pilots see with the profile's own.
- **It can't hold** anything that belongs to one aircraft: `status`, a `notes` block of its own, `aircraft`, or `seats`. It can't name a [variant](variants.md) anywhere either, so it has no `variants` on its entries, checklist items, displays, or imports, and no `exclude`. Its entries have no `location`, the point in the cockpit a crew member's figure reaches for. Each of these fails the load with `module-only`.

The profile that imports a module says where the module applies, and which of its entries to leave out. [Why does the importing profile say where a module applies?](../../notes/decisions/why-does-the-importing-profile-say-where-a-module-applies.md) explains why.

A module for an add-on the pilot hasn't installed still loads. Its variables never change on that PC and its displays never appear, so it does nothing.

## Where modules live

The live modules are in `modules/` of the profiles' repository, [dual-input/profiles](https://github.com/dual-input/profiles), and may sit in subfolders there. An import names a module by its path from that folder, without `.yaml`, as `fuel` or `garmin/gns-430`. Dual Input's tests read copies of them in `tools/test-profiles/modules/`.

A bundle, the one file a pilot's PC downloads for a profile, has its modules merged in and holds no `import`.

## The modules there are

| Module | Syncs | `maker` |
| --- | --- | --- |
| `fuel` | Every fuel tank's level | `none` |
| `payload` | Every payload station's weight | `none` |
| `asobo_mpa_g1000` | The G1000: its radios, autopilot, bezels, and audio panel | Asobo |
| `asobo_mpa_gns530` | The GNS 530 | Asobo |
| `asobo_autopilot_as140` | The AS140 autopilot | Asobo |
| `asobo_adf_87` | The ADF 87 | Asobo |
| `asobo_audiopanel_as28` | The AS28 audio panel | Asobo |
| `asobo_transponder_as76c` | The AS76C transponder | Asobo |
| `workingtitle_ifd550` | The IFD 550 | Working Title |
| `workingtitle_ifd540` | The IFD 540 | Working Title |

The [Cessna 172](../aircraft/c172.md)'s profile imports all ten, each for the variants that have the instrument: `fuel` and `payload` everywhere, the G1000's for `g1000`, and so on. In the tests' copies, no module imports another or holds displays.

## The notes

- [What does importing a module bring?](../../notes/how-it-works/what-does-importing-a-module-bring.md) How an import names its module, what `variants` and `exclude` do, and what fails.
- [Why does the importing profile say where a module applies?](../../notes/decisions/why-does-the-importing-profile-say-where-a-module-applies.md) Why a module names no variants, and how `exclude` was shaped.
- [What do the fuel and payload modules sync?](../../notes/how-it-works/what-do-the-fuel-and-payload-modules-sync.md) Which tanks and stations, in what unit, and which aircraft leave them out.
- [Can a program set the 777's fuel and payload?](../../notes/findings/can-a-program-set-the-777s-fuel-and-payload.md) Why the PMDG 777 can't take the fuel module.

The docs teach modules to authors in [Modules](https://docs.dualinput.app/profile-authors/modules), `docs/profile-authors/modules.mdx`.
