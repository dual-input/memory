---
title: What do the Traffic and ATC audio tabs show, and why?
about: [efb-app, traffic, atc-audio]
date: 2026-11-01
rests_on: []
code: [src/platform/efb-shell/src/roles/role-card.tsx, src/features/traffic/efb/part.tsx, src/features/atc-audio/efb/part.tsx, src/platform/efb-shell/src/header/phase.tsx]
---

Each tab holds everything about its feature in one place: the switch that shares it, its settings, how it works, and what's going wrong with it. A switch alone doesn't tell a pilot how a feature works, so each tab explains its feature too, and shows its status where a pilot with trouble in it goes to look.

Traffic shares one pilot's AI traffic, the other aircraft in their sim, into everyone else's sim, and ATC audio plays the sound of one pilot's air traffic control app on everyone else's PC. One pilot shares each, and holds the feature's role in the session while they do. [How a pilot becomes the traffic or ATC host](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md) is about the roles. [Why they're two roles](why-are-traffic-and-atc-audio-two-roles.md) has a note of its own, and so does how each is shared underneath: [traffic](../../parts/traffic.md) and [ATC audio](../../parts/atc-audio.md). The docs teach pilots both: [Sharing AI traffic](https://docs.dualinput.app/pilots/sharing-ai-traffic) and [Sharing ATC audio](https://docs.dualinput.app/pilots/sharing-atc-audio).

## The sharing card

Each tab opens on a card whose first row says who's sharing on its left and holds the control on its right (`RoleCard` in `src/platform/efb-shell/src/roles/role-card.tsx`). It's one row in every state, 32px tall, so the card keeps its height as the control changes:

| State | The row shows |
| --- | --- |
| Nobody is sharing | "Share my traffic" or "Share my ATC", and a switch, off |
| This pilot is sharing | Their head, "You're sharing traffic", and the switch, on, to stop |
| Another pilot is sharing | Their head, "James is sharing traffic", and Take over |
| Outside a session | The label, "Sharing needs a session", and the switch, off and disabled |

- **Take over** takes the role at once, with no question, which turns the other pilot's switch off. The crew settles a tussle over it by voice.
- **While the row holds a switch, the whole row is the target**, out to the card's edges, since a VR pointer wavers.
- **Outside a session the switch can't turn on**, since a role belongs to a session, but the settings under it still change.
- **The switch claims only its own feature's role**, by its key, with the session's `session.share`.

The row's words name the pilot and never use he or she, since Dual Input doesn't know anyone's pronouns.

## The Traffic tab

Under the card (`src/features/traffic/efb/part.tsx`):

- **How it works**, in three sentences: one pilot shares, and Dual Input reads the AI traffic in their sim and adds it to everyone else's, whatever generates it.
- **A performance note, on the sharing pilot's tab alone**, since it speaks to them: their traffic is shared as it is, so a slower PC than theirs can struggle, and they can turn the density down in their AI traffic app.
- **Rules, while nobody shares and outside a session.** Each says why, in a line under it: receiving pilots turn their own AI traffic off, so everyone sees the same traffic; everyone has the same traffic packs, to avoid missing or wrong aircraft; and everyone has the same scenery, to avoid aircraft floating over different ground. That multiplayer must be off isn't among them, since it's a rule for all of Dual Input.
- **A check, once someone shares**, on a receiving pilot's tab: two counts, kept live. The sharing pilot's tab has no check, since their sim has nothing to compare.
- **"Detected traffic packs on this PC"**, at the page's foot in a tinted box, on every pilot's tab: the traffic packs traffic knows of that are installed here, each with its version, for pilots to compare with the sharing pilot's by hand. It's titled "detected" because a pack missing from traffic's list of known packs doesn't show, and it sits at the foot, a supplement to the check, so it holds still while what's above it opens and shuts. The list is read from disk the first time the tab opens.

### The two counts

The check's two lines each pass with a green check, or warn in amber with what to do:

- **The sharing pilot's aircraft this sim couldn't show**: "3 aircraft from James are missing or shown incorrectly", usually caused by a difference in installed traffic packs. It counts the copies this sim refused to create, which show as a stand-in or not at all, so its passing line says "All aircraft from James loaded in your sim" rather than that they look right.
- **Aircraft that aren't the sharing pilot's**: "12 aircraft in your sim aren't coming from James", which means this pilot's own AI traffic is still on.

A receiving sim creates its copies once its pilot is in the flight, preflight included, so the counts show before anyone flies.

**Why counts, rather than notifications or comparing packs.** Two groups of FS Copilot's testers, an earlier shared-cockpit program's, flew with airliners missing, because their traffic packs differed, without knowing. The counts measure what a mismatch does, so they catch one whatever its cause. Comparing the crew's lists of packs would have seen only the packs on traffic's known list, and needed the lists sent between the PCs, which they aren't.

The counts took the place of traffic's two notifications on the [banner](../../parts/efb-app/banner.md), the panel that shows notifications over the cockpit, and traffic adds nothing to preflight's list of differences, so that list stays about the flight. Traffic's warnings concern a feature a crew may not use, and a pilot with traffic trouble looks in its tab. With nobody sharing there's nothing to compare against, so the tab shows no warning then.

## The ATC audio tab

Under the card's row, the card holds the setting for where this pilot stands (`src/features/atc-audio/efb/part.tsx`):

- **The ATC app, while this pilot shares**: Automatic, which captures the first known ATC app that's running, BeyondATC or SayIntentionsAI, or any program playing audio, with the known ATC apps first. Closed, it says what it's capturing, as "Automatic · BeyondATC", with a green dot while the capture takes it. With no ATC app running it reads "Automatic", with no warning.
- **The volume, while another pilot shares**, which reads "Muted" at 0%, and under it, in one quiet row, the device the ATC plays on, which opens the Settings tab, where the device is set ([what the Settings tab holds](what-does-the-settings-tab-hold.md#sound)).
- **Nothing, while nobody shares.**
- **Both, outside a session**, so a pilot can set them before one.

Then How it works, in two sentences: one pilot shares, and Dual Input captures their ATC app's audio and plays it on every other pilot's PC.

The tab has no rules and no check, since everyone understands sharing audio. It would show only what goes wrong in Dual Input's own pipeline, and for now that's nothing: Automatic waits for an ATC app silently, and a failure in the core's Windows helper, which captures and plays the sound, is the header's and the banner's to show. No screen says Dual Input carries no voice between the pilots either, since none says it carries any.

## The header's icons

While anyone in the session shares a feature, its tab's icon shows in green after the session's phase in the [header](why-does-the-header-show-only-what-needs-the-pilot.md), for every pilot, sharing or not: a plane for traffic, a headset for ATC. The phase shows once a pilot is in the flight, so the icons show on every tab from then on. The crew list's chips on the Session tab say who is sharing.

While ATC is shared and a receiving pilot's volume is at 0%, their headset turns gray with a slash through it. The volume is a saved setting, so a pilot who turned ATC down on a past flight would otherwise hear none without knowing why.

## The tab's dot

While a tab holds a warning, an amber dot shows on its icon in the tab bar, on every page, big enough to notice and no bigger. Traffic's lights while either count is above 0. ATC audio has no warning yet, so nothing lights its dot.

## Left open

- Whether a copy in another pack's livery, or floating over other scenery, counts as missing. The first count sees only the creates the sim refused. [It refuses a title it lacks](../findings/what-happens-when-a-program-creates-an-aircraft-the-sim-lacks.md), but nobody has tried one that's there without its model.
- What the pack list can't show: a pack missing from traffic's known list, which starts with FSLTL's `fsltl-traffic-base`, and a pack streamed from the sim's servers, which leaves no `manifest.json` on disk to find it by. Nothing compares the scenery, which stays a rule the pilot reads.
- A warning when the shared ATC breaks up, which waits for a threshold, and one while the capture waits for an ATC app.

## History

- 2026-10-31: The Traffic tab held a setting for the radius traffic is shared within, which went the same day for the most the sim allows, 200km, with the performance note in its place.
