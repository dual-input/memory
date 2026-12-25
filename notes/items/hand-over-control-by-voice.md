---
title: Hand over control by voice
about: [session/control]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/features/take-control/core/src/lib.rs, src/engines/messages/src/core_helper.rs, src/apps/core-helper/src/audio.rs]
---

The pilot flying says "You have control", another pilot answers "I have control" within 5 seconds, and the aircraft is theirs, as real crews do it. Today the pilot flying can't hand it over at all: [the other pilot takes it](../how-it-works/how-does-a-pilot-take-control.md), with a button or a key.

We left it out of the first version because it's nice to have, and nothing needs it (user, 2026-10-17).

## The phrases

| | Starts with | Ends with any of |
| --- | --- | --- |
| **The offer** | "You have" | control, controls, the controls, the flight controls, the aircraft, the airplane |
| **The answer** | "I have" | The same |

The two endings don't have to match, so "You have control" can be answered with "I have the aircraft". "Your controls" and "My controls" work too, for pilots who say it casually. That makes 14 phrases, all in English.

**Where they come from.** Every official source we found uses "You have …" and "I have …", with one of these endings:

- the FAA, in [AC 61-115](https://data.ntsb.gov/Docket/Document/docBLOB?ID=40455386&FileExtension=.PDF&FileName=FAA+AC+61_115_Positive+Exchange+of+Flight+Controls-Master.PDF)
- Transport Canada, in [TP 975](https://tc.canada.ca/sites/default/files/migrated/tp975e.pdf)
- the UK's Military Aviation Authority, in [RA 2309](https://assets.publishing.service.gov.uk/media/62454dcdd3bf7f32a7c01197/RA2309_Issue_8.pdf)
- the US Air Force, in [AFMAN 11-248](https://data.ntsb.gov/Docket/Document/docBLOB?ID=40445920&FileExtension=.PDF&FileName=Operations+-+Attachment+16+-+Excerpts+%E2%80%93+AFMAN+11-248+T-6+General+Flying-Master.PDF)
- the US Army, in [TC 3-04.51](https://asktop.net/wp/download/5/tc3_04x51.pdf)
- Airbus, as quoted in the UK accident investigators' [Bulletin 1/2013](https://assets.publishing.service.gov.uk/media/5423034de5274a1314000b7f/Airbus_A319-111_G-EZFV_01-13.pdf)

"Your controls" and "My controls" we found only on a blog, so whether pilots really say them is unverified.

**What we left out:**

- **"I have control" with no offer before it.** Instructors do say it, but the key is there for that, and this way a misheard phrase can't take the aircraft from anyone.
- **"You've got it" and "I've got it".** The US pilots' association AOPA [warns against them](https://www.aopa.org/news-and-media/all-news/2023/august/08/training-and-safety-tip-ive-got-it-youve-got-it-whos-got-it), since nobody can tell who has the aircraft.
- **"Your airplane" and "My airplane",** which we took for casual talk (unverified).
- **The offer said a second time at the end,** which only the FAA asks for. Dual Input wouldn't wait for it.
- **Taking an offer back.** It runs out by itself after the 5 seconds.

## How it would work

- **Each PC listens only to its own pilot's microphone,** so it always knows who spoke. An offer and an answer differ only in "you" and "I".
- **Only the pilot flying can offer,** and an answer counts only while an offer is open. Any other phrase does nothing.
- **An answer needs what a press of the key needs:** its pilot is in the flight, the flight has started, and [their cockpit isn't catching up](../how-it-works/how-does-a-pilot-take-control.md#when-a-press-is-refused).
- **A phrase counts only at the end of what's said.** A UK examiner's "Follow me through, you have control" ([CAA](https://www.caa.co.uk/publication/download/13074)) is an offer. "You have control of the radios" isn't.
- **There's no key to hold while talking.** Dual Input listens for as long as the cockpits sync.
- **Pilots hear a cue** when an offer opens, when control passes, and when an offer runs out. The middle one [plays today](../decisions/why-does-a-change-of-control-play-a-cue-and-no-voice.md), and the other two are sketched in `experiments/areas/control/sounds/make.mjs`.
- **Nobody's voice leaves their PC.** The speech is recognized there, and not by Windows' own recognizer, which we've found poor.

## What it can stand on

Taking control is one request, whatever asks for it, and the same checks decide each time (`ask` in `src/features/take-control/core/src/lib.rs`). The core helper, the small program that handles Dual Input's keys and sound, plays the cues and can [record another program's sound](../how-it-works/how-does-the-helper-capture-a-programs-sound.md).

## What's missing

- **A microphone.** Dual Input records none today. [Sending another pilot's microphone to ATC](send-another-pilots-microphone-to-atc.md) needs it too. It takes a setting for which one, beside [the one for the output device](../how-it-works/which-device-does-dual-input-play-its-sound-on.md).
- **Something that recognizes the phrases.** [Two free programs look best](../findings/what-could-recognize-dual-inputs-voice-phrases.md), and we've only read about them.
- **A way for an offer to reach the other PCs.** It could be one of [the values the session shares](../how-it-works/how-do-the-cores-agree-on-the-sessions-state.md#how-a-feature-adds-one).

## What to find out first

1. **Does it understand us?** Accents that aren't native are the first thing to test, on our own voices and with the sim running. The recognizer's note [lists the tests](../findings/what-could-recognize-dual-inputs-voice-phrases.md#what-would-settle-it).
2. **Can Discord and Dual Input use one microphone at once?** We expect Windows to allow it, and haven't tried.

## What to decide

These rules were written with two pilots in mind. In a bigger crew, may anyone answer an offer, and what happens when two do?
