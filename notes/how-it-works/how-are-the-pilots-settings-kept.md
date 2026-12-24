---
title: How are the pilot's settings kept?
about: [architecture/core/clients]
date: 2026-12-16
code: [src/platform/clients/src/settings.rs, src/platform/clients/src/hooks.rs, src/engines/messages/src/clients.rs]
---

In `settings.json` in the core's data folder, which the core's clients crate reads as the core starts and writes again whole at each change. The core is the Dual Input program on each pilot's PC, and the apps the pilot sees are its clients: they show the settings and change them by command, and the core keeps their values and acts on them ([why the core keeps them](../decisions/why-does-the-core-keep-the-pilots-settings.md)). The file's bytes come with the core's first input, so a replay of a recording starts from the same settings as the run ([how the core starts](how-does-the-core-start-and-exit.md); [where its files are](where-does-the-core-keep-its-files.md)).

## What a unit registers

A unit, one crate of the core, registers each of its settings as it registers itself, with a key no other unit uses and a `SettingDef` (`src/platform/clients/src/hooks.rs`):

- **a label,** in its feature's own words;
- **a type,** with what an app needs to offer it that the type alone doesn't say (`SettingKind` in `src/engines/messages/src/clients.rs`):
  - on or off;
  - a number, with its range;
  - text, or text of at most so many characters, where an app's field stops;
  - a choice, with its choices;
  - an audio device, picked from the core helper's list, which comes in the slice `core-helper`, or none for Windows' default. The core helper is the program the core starts for the pilot's keys, buttons, and sound;
  - a key or button, which the core helper names at the pilot's next press, or none;
  - a list of relays;
- **a default,** which has to fit the type, or the core fails to start;
- **whether only its feature's part shows it,** as take-control's binding, which its own section of the EFB app writes after the pilot binds a key;
- **whether it's a development setting.** One shows in no app, and no command changes it: a developer edits `settings.json` while the core is stopped.

Any unit reads any setting's value through the clients crate: the stored value when it fits the setting's type, and its default otherwise.

## How a setting changes

Any client changes any setting that isn't a development one, through the clients crate's one command, `clients.set-setting`, with the key and the new value. A pilot does it in the EFB app, Dual Input's one full window: in its Settings tab, or in the tab the setting belongs to, as the volume of the crew's ATC is in the ATC audio tab. [What the Settings tab holds](../decisions/what-does-the-settings-tab-hold.md) says which are where.

The command is refused, and the file left alone, for a key no unit registered, a development setting, a value that doesn't fit the type, or a file that didn't read as the core started. A value the setting already has is taken, and changes nothing. Otherwise the clients crate stores it, writes the file, and raises the moment `SettingChanged` with its key, which a unit that acts on the setting listens for ([who does](how-does-a-unit-reach-the-cores-clients.md#the-moments-it-raises)).

All of this is in `src/platform/clients/src/settings.rs`:

- **A change writes the whole file again, as a job,** work the core's edge does off its loop. The edge runs several jobs at once, so a change made while a write is out waits for that write's result, and then writes once more, so two writes never land out of order. A write that fails is logged, and that change is lost at the core's next start.
- **A stored value that doesn't fit its type gives way to the default,** and the core logs it as it reads the file. The value stays in the file.
- **A key no unit registered stays in the file through every write,** so a feature deleted and restored finds its values. The desktop app keeps two development settings of its own in the file this way, `desktop.update-feed` and `desktop.port`, which no unit of the core registers.
- **A file that didn't read is never written.** Every setting takes its default, and every change is refused until the file is fixed or deleted while the core is stopped, since a write would hold only what changed and lose every other value in it.

The slice `settings` holds every setting but the development ones, each with its key, label, type, value, default, and whether only its part shows it.

## The settings today

| Key | What it's for |
| --- | --- |
| `take-control.input` | The key or button that takes control. Only take-control's part shows it |
| `take-control.long-press` | Whether that key or button takes a hold of 350ms rather than a press, on at first, so a brushed button doesn't take control. Only take-control's part shows it |
| `core-helper.output` | Where Dual Input plays its sounds and the crew's ATC, Windows' default at first |
| `session.name` | The name the pilot's crew sees |
| `session.color` | The pilot's figure's color: Automatic, or one of a palette |
| `atc-audio.app` | The ATC app the crew hears while the pilot shares their ATC, picked automatically when empty. Only ATC audio's part shows it |
| `atc-audio.volume` | The volume of the crew's ATC, 0 to 100 percent, 100 at first. Only ATC audio's part shows it |
| `avatars.mine-inside`, `avatars.mine-walkaround`, `avatars.crew-inside`, `avatars.crew-walkaround` | Whether the pilot's own figure, and the crew's, show inside the aircraft and on a walkaround. All off at first, while the figures' walking and reaches still go wrong. Only the figures' part shows them |
| `app.setup-done` | Whether first-time setup is done, so it shows once |
| `app.guide-done` | Whether the guide on a first visit is closed for good |
| `app.reduce-motion` | Whether the EFB app and the banner change at once, with no transitions |

The development settings:

| Key | What it's for |
| --- | --- |
| `core-helper.program` | The program the core starts as its helper, `dualinput-core-helper.exe` beside the core when empty. The bench gives it a stand-in |
| `network.relays` | The relays a session the pilot hosts runs through |
| `network.relays-only` | Send everything through the relays, never straight to the other PCs |
| `network.backend` | The backend's address, the release's own when empty |
| `profiles.site` | The profiles' site, the release's own when empty |
| `profiles.local` | A folder of profile bundles a developer built, which a session takes over the published ones, `profiles\local` in the data folder when empty |
| `state-sync.settle-ms` | How long after Ready to fly an aircraft counts as settled, in ms ([why 30s](../decisions/why-does-settling-take-30-seconds.md)) |
| `sim.user-cfg` | The sim's `UserCfg.opt` files, separated by `;`, Steam's and the Microsoft Store's at first. The desktop app reads it too |

The log's level is no setting: a run of the core always logs at info, and only a replay of a recording takes another level, on its command line.
