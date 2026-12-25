---
title: How does a pilot take control?
about: [session/control]
date: 2026-11-25
code: [src/features/take-control]
---

By holding **Hold to take control** in the EFB app for 0.35 seconds, or with a key or flight-hardware button they've bound. Control passes at once, without the pilot flying having to agree.

The EFB app is Dual Input's app on the sim's tablet. The pilot flying is the one whose aircraft the others follow, and [who flies, and when does control pass?](who-flies-and-when-does-control-pass.md) says who may take over. The docs show pilots the steps in [Who flies](https://docs.dualinput.app/pilots/who-flies).

## The button

It sits under the tab bar on every tab, since taking control can't wait for a change of tab. It shows only while the pilot is in the flight and preflight, the crew's setup before the flight, has ended.

- **A click does nothing**, so a stray click or a jolt of a VR controller's trigger can't take control. The button still answers at once: it darkens, starts to sink, and a ring beside its label starts to fill, so a pilot who only clicked sees that it takes a hold.
- **Let go early**, or with the cursor moved off it, it springs back.
- **Held for 0.35 seconds**, it takes control, swells for a moment, and a ring spreads from it.
- **While this pilot flies**, the same spot says "You have control" in a quiet blue, and takes no press. Nothing on the page moves when control passes.

If a key is bound, its name shows at the button's right end, so the pilot learns the faster way.

## The bound key or button

A pilot binds it in the EFB app's Settings tab, under Take control. That happens in the sim, with the sim's window in front, which is also the only place a bound key counts. A bound button on flight hardware counts whatever is in front.

- **Bind** waits for the next key or button the pilot presses, and that becomes the binding. Cancel stops it. It also stops by itself when the pilot leaves the Settings tab, closes the EFB, or opens another app there. The next press counts whatever window is in front, so otherwise a key typed in another program later would be bound with nothing on screen to say so.
- **Nothing is bound at first**, since any key we picked might already do something in the sim.
- **Hold or Press** says how it takes control. Hold is the default, so that a brushed button doesn't take control. It's the same 0.35 seconds as the button, counted from when the key went down, and control passes while the key is still held. Press takes control the moment the key goes down.
- **A key can be a combination**, such as Ctrl+F9, and then counts only with exactly those keys held.

A small program beside the core, Dual Input's main program, listens for the key: [how the helper reads a bound key or button](how-does-the-helper-read-a-bound-key-or-button.md) has what can be bound and how it's matched, and [why the core catches the key](../decisions/why-does-the-core-catch-the-take-control-key.md) has why it isn't bound in the sim.

## When a press is refused

The button and the key ask the core for the same thing, and it goes through these in order (`ask` in `src/features/take-control/core/src/lib.rs`):

| When | What happens |
| --- | --- |
| The pilot already has control | Nothing |
| They aren't in the flight, or preflight hasn't ended | Nothing, not even a sound |
| Something refuses it | A refusal cue plays, and the banner, Dual Input's panel at the top right of the screen, says "Couldn't take control" with the reason |
| Otherwise | Control passes |

One thing refuses it today: this pilot's cockpit is [catching up](how-does-a-catch-up-run.md), or getting [a replay](how-does-a-replay-after-a-cut-link-work.md) of what it missed, over a working connection. The banner then gives the reason as "You're catching up with James."

The button shows that before anyone presses it. It's dimmed, can't be held, and says under it "Taking control disabled while you catch up". So the button itself is refused only if a catch-up starts during a hold.

While the connection to the pilot flying is down, a press takes control even if a catch-up was running. A warning shows under the button until then ([what happens while the link is lost](what-happens-while-the-link-to-the-pilot-flying-is-lost.md)).

## What the pilots see then

The pilot who took control hears a cue, and their banner says "You have control". Everyone else in the flight hears the same cue and reads "Adam has control". [Why a cue and no voice](../decisions/why-does-a-change-of-control-play-a-cue-and-no-voice.md) has the rest, and [what the aircraft does](what-does-the-aircraft-do-as-control-passes.md) what they see outside.

## Known limits

- **Typing the key into one of the sim's own text boxes takes control** if it's bound alone, since the sim's window is in front. A combination avoids it, though one with [Ctrl+Alt may not on some keyboard layouts](how-does-the-helper-read-a-bound-key-or-button.md#a-key).
- **A key the sim also uses does both.** Dual Input can't read the sim's own bindings, so the Settings tab asks the pilot to keep the key unbound there. Reading them and warning about a clash is [an idea we haven't built](../items/warn-when-the-take-control-key-is-bound-in-the-sim.md).
- **A jittery lever can jump as control passes.** The new pilot's levers stay where they were until their hardware moves, and an axis that sends values with nobody touching it counts as moving. A dead zone set in the sim should stop that. Whether pilots need more, we don't know yet.

## Where to check

- **The hold's length is written twice**, as `HOLD` in `src/features/take-control/core/src/lib.rs` for the key and `HOLD_MS` in `src/features/take-control/efb/hold.ts` for the button, so change both together.
- **The settings** are `take-control.input` and `take-control.long-press`, and the button sends the command `take-control.request`.
- **On the bench**, `node tools/bench.ts take-control` runs two cores with stand-ins for the sim and the helper: a press, a hold too short and one long enough, each refusal, a lost connection, and binding, rebinding, and unbinding in flight. No test covers Bind stopping when the pilot leaves the Settings tab.
- **With the real helper**, on 2026-11-25, a bound Ctrl+F24 held for 2 seconds arrived as one press and one release, and F24 alone and Ctrl+Shift+F24 did nothing (`experiments/areas/control/results/2026-11-25-combinations-desk.txt`). Every key case passed again in two more runs that day, the last of them in `2026-11-25-combinations-desk-pc-in-use.txt` beside it.

## History

- 2026-11-25: A key could only be bound alone, so there was no way to keep one typed in a text box in the sim from taking control.
- 2026-11-04: A new binding was to take a press by default. It takes a hold.
- 2026-10-31: The design had a bound key held for 1 second. The key and the button now share 0.35 seconds, so there's one hold to learn.
- 2026-10-25: The key was to be bound in the desktop app, which was to have a take-control button too. Both are now in the EFB app alone.
