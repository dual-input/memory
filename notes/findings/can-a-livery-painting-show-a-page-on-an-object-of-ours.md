---
title: Can a livery painting show a page on an object of ours?
about: [sim/pages]
date: 2026-10-04
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [experiments/areas/interface/panel/build.mjs, experiments/areas/interface/p02-floating-panel.mjs, experiments/areas/interface/p03-ai-gauges.mjs]
---

No, on none we found. The sim opened the painting's page for an object of ours and handed it what it hands the pilot's aircraft's own painting, but nothing the page drew reached the object, in four variants on a StaticObject and on six kinds of object in all. Paintings did show on the pilot's own aircraft.

A livery painting is a page the sim draws once onto a material of a model, the way an aircraft paints its tail number. A `[VPaintingNN]` section in the `panel.cfg` names the page and the material, and the sim opens the page under the title `VLiveryNN - …` ([pages](../../parts/sim/pages.md)). We tried it because an object of our own couldn't carry a gauge, the live kind of page ([which objects does the sim run an HTML gauge on?](which-objects-does-the-sim-run-an-html-gauge-on.md)), and the sim had opened a painting even for an AI copy of the pilot's aircraft. The banner went to an in-game panel instead ([why the banner is an in-game panel](../decisions/why-is-the-banner-an-in-game-panel.md)).

All of it on 2026-10-04, in the Black Square Baron 58P, parked, with our test package `crosscheck-p02-panel` (`experiments/areas/interface/panel/build.mjs`) and its module holding each object of ours 35cm ahead of the eye.

## What the sim opened for a painting on an object of ours

A StaticObject of ours carried the card, a test picture of the banner, as a painting in its own `panel.cfg`:

- **A page for each spawn,** titled `VLiveryNN - CrosscheckP02Painting`, the number counting up with each.
- **The same data as the Baron's own painting:** `globalLiveryData` with the painting's URL, `CrosscheckP02/painting.html`, its size, 1024 by 512, and `uContainerID` 0 (`p02-floating-panel-2026-10-04-07-17-57.txt`).
- **Pages that outlive their object.** A removed object's painting page stayed open until the flight reloaded, so each spawn added one more, and two pages of the same name then had to be told apart by ID (`-07-17-23.txt`). A Build and Mount closed them too ([what Build and Mount reloads](what-does-build-and-mount-reload-without-a-restart.md)).

## How often a painting's page draws

Seldom. A painting's page runs its own frame loop, and every one we watched ran it about once a second or two, the Baron's own registration page included:

- One count, by the inspector, took 2,034ms to go from frame 14 to frame 15.
- In the six-kinds run, each page's counter went up by 2 or 3 frames between two screenshots taken about 4s apart, such as 4 to 7, and its redraws, which it allows itself at most once a second, by 1 or 2 (`p02-floating-panel-2026-10-04-07-58-18.txt`).

So even where a painting shows, it isn't a page that could carry a live banner.

## The four variants on a StaticObject

Nothing the painting drew reached the panel in any of them. The panel showed its material's plain base color, or, on the Baron's registration material, the cockpit behind it washed out.

| Variant | `location` | Material | Call after drawing |
| --- | --- | --- | --- |
| 1 | `exterior` | see-through, white | `RegistrationNumberLoaded`, the Baron's |
| 2 | `exterior` | opaque, white | `VLIVERY_DATA_LOADED` with `false`, as Asobo's live VDGS display calls it |
| 3 | `interior` | see-through, white | `RegistrationNumberLoaded` |
| 4 | `exterior` | the Baron's `$RegistrationNumberExt` recipe | `RegistrationNumberLoaded` |

The calls come from the sim's own paintings and the Baron's:

- The Baron's page calls `Coherent.trigger("RegistrationNumberLoaded")` once its tail number is drawn (read in bksq-aircraft-baronpro 0.1.1, `html_ui/Pages/VLivery/Liveries/Registration/bksq_baron_registration.js`), and its painting lands on `$RegistrationNumberExt` (`panel.N513LW/PANEL.CFG`, `[VPainting01]`).
- Asobo's VDGS display, a docking guidance sign that updates live, calls `VLIVERY_DATA_LOADED` with `false` 100ms after it connects, and its banner and text layer, drawn once, call it with `true` (read in asobo-vliveries, `pages/vlivery/paint/vdgs/vdgsdisplay.js`, `banner/banner.js`, and `textlayer/textlayer.js`).

Our page redrew a clock every second and, in variants 1, 3, and 4, made its call on the frame after each redraw, in case the sim takes the picture only then. Variant 2 made its call once, 100ms after the page connected, as the VDGS display does. The variants are the `capture=` option in `build.mjs`'s painting code.

## Six kinds of object

Variant 1 went on six objects, each in the folder its kind ships in: a StaticObject, a Boat, a GroundVehicle, a Viewer, a Human, and a minimal aircraft of our own with no engine, spawned last in case it took the sim down. GSX's seat object is a Viewer and Aerosoft's VDGS a Human, which is why those two were on the list (read in fsdreamteam-gsx-pro 4.0.19 and aerosoft-airport-edlp-paderborn).

Each spawned, the sim stayed up, each opened its painting's page, and none showed anything on its panel (`p02-floating-panel-2026-10-04-07-58-18.txt`).

The package builder warned of keys it didn't know in our files: `[VERSION]` in a `panel.cfg`, `editable` in the aircraft's `[GENERAL]`, and `panel` in `[fltsim.0]` of a `sim.cfg`. So the sim doesn't take a panel on an object that isn't an aircraft as one, though it opened the paintings' pages.

## Where paintings did show

- **The pilot's own Baron,** seen from outside with its tablet option "Show Dynamic Registration" on, showed "N513LW" in the painting's red, `0xA50000`, outlined in `0xD0D0D0`. So paintings draw in this build. The tablet labels the option "Still Awaiting Fix in SU4", and the pilot says this build is SU6.
- **An AI copy of the Baron,** held side-on 15m ahead with the same option on, showed no side number, though the sim opened its painting's page (`p03-ai-gauges-2026-10-04-08-05-18.txt`, whose screenshot shows the copy). Whether a copy has an `ATC ID` for the Baron's page to paint is unknown, so this doesn't settle AI aircraft.
- **Elsewhere, by others' files:** FSLTL's AI traffic paints its registrations with the sim's own `Registration.html` (read in fsltl-traffic-base, `FSLTL_LJ25/panel/panel.cfg`), and Asobo's VDGS paints onto some scenery object. So paintings land on some objects that aren't the pilot's aircraft.

## Untested

- Which kinds of object a painting does land on, beyond the pilot's aircraft: FSLTL's aircraft and Asobo's VDGS suggest some, and none of ours was one.
- Whether a painting can take a click. The probe has a `--clicks` option that counts presses reaching the painting's page, and no run of it is kept; with nothing showing, there was nothing to click.

## Where to check

- Variant 1: `experiments/areas/interface/results/p02-floating-panel-2026-10-04-07-14-52.txt` and `-07-17-57.txt`.
- Variants 2 to 4: `p02-floating-panel-2026-10-04-07-39-42.txt`.
- The six kinds: `p02-floating-panel-2026-10-04-07-58-18.txt`, and `p03-ai-gauges-2026-10-04-08-05-18.txt` for the AI copy.
- Each has its screenshots in the folder of the same name; the screenshot of the pilot's own Baron wasn't kept.
