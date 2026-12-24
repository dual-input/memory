---
title: Why does a change of control play a cue and no voice?
about: [session/control]
date: 2026-11-15
rests_on: []
code: [src/features/take-control/core/src/lib.rs, src/apps/core-helper/src/audio/sound.rs, experiments/areas/control/sounds/make.mjs]
---

Because a short sound and a line on the screen already tell every pilot who flies, and a good, neutral recorded voice is hard to come by. So when one pilot takes over flying from another, everyone in the flight hears the same two-note chime, the cue, and reads who has control. Nobody hears a recorded "you have control".

We decided that on 2026-10-17, and chose the sounds on 2026-11-15. [How a pilot takes control](../how-it-works/how-does-a-pilot-take-control.md) and [when control passes](../how-it-works/who-flies-and-when-does-control-pass.md) have notes of their own. This one covers what the pilots hear and see as it happens.

## When control passes

The words show on the banner, Dual Input's panel at the top right of the sim's screen. Say Adam takes control from James:

| Pilot | Hears | Reads |
| --- | --- | --- |
| Adam, who now flies | The cue | "You have control" |
| James, and anyone else in the flight | The same cue | "Adam has control" |
| James, if the connection between them was down when Adam took control, once it's back | The same cue | A warning: "Adam took control while you were disconnected". Under it: "What you changed in that time was undone, and your pages and FMS entries may differ from Adam's." |
| A pilot in the session but [not in the flight](../how-it-works/when-is-a-pilot-in-the-flight.md) | Nothing | Nothing |

- **Adam's PC plays its cue at once.** The others play theirs when the news reaches them over the network.
- **A pass nobody pressed for sounds the same**, such as when James leaves the flight and control goes to Adam. Adam's card then adds "James left the flight."
- **A pilot who has just joined gets no cue** for learning who already flies, since nothing passed.
- **Each card stays for 6 seconds, and a newer pass replaces it**, so an old "You have control" never sits beside the news that someone else has it.

## When a press is refused

Only the pilot who pressed hears anything: a second, duller cue that falls where the first one rises. Their banner says "Couldn't take control" with the reason, such as "You're catching up with James."

The refusal has a sound because a pilot in VR who presses a button on their flight hardware would otherwise learn of it only by looking at the banner. A press that couldn't mean anything makes no sound: one from the pilot who already flies, from a pilot who isn't in the flight, or before the crew's preflight has ended.

## The two cues

| | Control passed | Refused |
| --- | --- | --- |
| Notes | 784 Hz, then 1175 Hz 0.12s later, a rise of a fifth | 311 Hz, then 233 Hz 0.13s later |
| Length | 0.55s | 0.4s |
| Character | Soft, so it reads as news rather than an alarm, even over an engine | Dull |

The refusal is also more than an octave lower, so a pilot in VR can tell the two apart without looking.

They play for the whole of a session, also for a pilot who has bound no key and uses only the button in the EFB app, Dual Input's app on the sim's tablet.

## Why these two sounds

The two cues were written by a program on 2026-11-04 as stand-ins, and sounded basic and flat to us. So on 2026-11-15 we compared them with four rounds of candidates, by ear, on one page that played each at the same loudness, compressed as Dual Input's sounds are, with cockpit noise behind it if we wanted. None was better, so v1 keeps the stand-ins.

1. **Other instruments:** marimba, glass, electric piano, a knock, a panel tone, and a soft synth. The panel tone sounded like any digital beep, and the knock, and the glass a little, began too sharply.
2. **More instruments, some of them real recordings:** vibraphone, felt piano, handpan, kalimba, harp, flute, horn, and water drops. After these, the stand-ins still fit best.
3. **The stand-ins with one thing changed:** a softer start, a small room around them, a longer ring, a second voice, a lower pitch, or a smaller rise.
4. **The stand-ins with fuller notes:** more overtones, an octave below, or chords.

The AI agent that made the candidates couldn't hear them, so it chose each change from numbers. That's the main limit of making cues this way. Richer ones would have to come from a licensed sound pack or a sound designer.

## Known limits

- **No cue after both PCs' cores restart.** The core is Dual Input's main program on each PC. If both of them restarted, they [settle who flies](../how-it-works/how-does-a-restarted-core-rejoin-its-session.md#when-several-cores-restarted) before either pilot counts as in the flight again, so neither gets a cue or a card.
- **No cue while the core helper is down.** That's the small program beside the core that plays its sounds. A cue asked for while it isn't running is dropped, not played late. The card still shows.

## Where to check

- **What each pilot gets:** `passed` and `ask` in `src/features/take-control/core/src/lib.rs`, and on the bench, `node tools/bench.ts take-control`.
- **The cues** are Ogg Opus files in `src/features/take-control/core/src/sounds/`. To write them again after changing their notes in `sound.rs`: `cargo test -p dualinput-core-helper -- --ignored writes_take_controls_cues`. Another test there checks their format, that they're under 0.7s, and that they're loud enough.
- **The candidates:** `experiments/areas/control/sounds/make.mjs` builds the listening page. It also holds sketches of two more cues in the same style, for [control by voice](../findings/what-could-recognize-dual-inputs-voice-phrases.md), which isn't built.

Related: [how the helper plays a sound](../how-it-works/how-does-the-helper-play-a-stream-or-a-sound.md), [how long a press takes to be heard](../findings/how-long-does-a-take-control-press-take-to-be-heard.md), [which notifications show on the banner](which-notifications-show-on-the-banner.md), and [what happens while the link to the pilot flying is lost](../how-it-works/what-happens-while-the-link-to-the-pilot-flying-is-lost.md).

## History

- 2026-10-17: The pilot taking control was to hear a recorded "you have control", and the one losing it "they have control". Good neutral lines are hard to come by, and the cue and the banner already mark the pass.
