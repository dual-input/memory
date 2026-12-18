---
title: Why is a profile YAML with JavaScript in it?
about: [profiles]
date: 2026-10-12
rests_on: []
code: [src/engines/profile-engine/src/names.rs, src/engines/profile-engine/levels/1/declarations.d.ts, src/engines/profile-build/src/lib.rs]
---

Because YAML is easy for a simmer who doesn't code, and JavaScript is a real language we didn't have to invent, which an editor can complete and check as it's typed. A profile is the file that tells Dual Input what to sync in one aircraft. Its outline, the aircraft it covers and an entry for each control, is YAML. Wherever a value names or writes something in the sim, it's JavaScript calling functions Dual Input defines:

```yaml
battery:
  name: Battery
  read: B('ELECTRICAL_Battery_1')
  write:
    toggle: B('ELECTRICAL_Battery_1_Toggle')
```

`B('ELECTRICAL_Battery_1')` is a call, and the name is in quotes because it's a JavaScript string. The same calls work on a YAML line and inside a write function, the few lines of JavaScript an author writes for a control that one command can't set. The docs teach both, in [Reading and writing](https://docs.dualinput.app/profile-authors/reading-and-writing) and [Functions](https://docs.dualinput.app/profile-authors/functions).

## What it was chosen over

We chose the language of a profile's script on 2026-10-11, from three:

- **FS Copilot's format, with its setters in calculator code.** FS Copilot is an earlier shared-cockpit program, and [calculator code](../../parts/sim/calculator-code.md) is the sim's own scripting language. FS Copilot's format guessed what kind of setter a line was from its characters and fell back silently when it guessed wrong. It dropped a whole profile over one key it didn't know, and ran a name listed twice as two subscriptions, so one press went out twice. A write hidden in calculator code is also one the sync engine can't see, which [why names only name](why-do-names-only-name.md) explains.
- **A grammar of our own, with names unquoted.** `L(BKSQ_MixtureLeverPosition_1)` reads a little cleaner, but every condition in a write function, such as "only while the battery is on", would then be a feature for us to build, document, and check.
- **YAML, with JavaScript wherever a value names or writes, and the names quoted.** We chose this one. QuickJS-ng, the small JavaScript engine the core embeds, runs it as written, and TypeScript checks it as written.

On 2026-11-21 we gave the reasons again for names being JavaScript calls rather than calculator code: an author never meets calculator code's pitfalls, and Dual Input can check each call and add protections around it. One of those pitfalls is that calculator code takes a key event's values last to first, which our module now does for the author. One of those protections is `.fallback()`, added on 2026-12-04, which gives a gauge reading a value to use where the one it reads is missing.

## What happens underneath

- **The profile engine reads the YAML, and the names on its lines, without running JavaScript.** The core runs no TypeScript, and still has to know what each entry reads. So `src/engines/profile-engine` parses a name such as `B('ELECTRICAL_Battery_1')` itself (`names.rs`).
- **The builder type-checks every script.** The profile builder runs TypeScript 6.0.3's own compiler inside QuickJS-ng, checks each script against the declarations of Dual Input's calls (`levels/1/declarations.d.ts`), and compiles it. The bundle, the one file a pilot's core loads, holds the compiled JavaScript. TypeScript never ships to pilots.
- **The core runs scripts in a sandbox.** It's QuickJS-ng again, with no files, network, or clock.
- **The editor asks TypeScript too.** The profile extension's language server runs TypeScript's language service in QuickJS-ng, so completion inside a script knows `state` and every call.

## What it costs

YAML has rules an author can trip over. Where one would make a profile mean something other than what it shows, the format makes it a load error:

- **YAML splits a bracketed map at its commas.** `write: {toggle: K('X', 2, 6)}` read the event's values as keys. Since 2026-11-21, a map goes on its own lines, and a bracketed one fails the load with an error that shows it written out.
- **A folded or plain script loses its line breaks.** YAML reads a script written with `>`, or plain, or in quotes, with each line break as a space. Since 2026-11-25, a script is a `|` block, and any other form fails with `script-block`.
- **A colon followed by a space starts a map.** A write line whose calculation holds one, as a ternary's `? 1 : 0` does, goes in a `|` block.
