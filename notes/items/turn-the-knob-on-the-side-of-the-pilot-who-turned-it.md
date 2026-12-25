---
title: Turn the knob on the side of the pilot who turned it
about: [profiles, sync/engine/writes, figures/hands]
date: 2026-12-25
type: feature
status: later
code: [src/engines/sync-engine/src/script.rs, src/engines/profile-engine/src/program.rs, src/engines/profile-engine/src/features/avatars.rs, src/engines/messages/src/sync.rs, src/engines/messages/src/avatars.rs, src/features/avatars/core/src/lib.rs, tools/profile-author/src/locations.rs]
---

Some controls are in a cockpit twice, once on each pilot's side. When a pilot turns theirs, the one on that same side would turn on the other PCs, and the hand of their [figure](../../parts/figures.md), the simple person that shows them in the cockpit, would reach for that one. Each pilot could then work the controls on their own side, as a crew does in the real aircraft, and the others would see which one they used.

The example is the Cessna 172's G1000. NAV volume, the heading knob, and every autopilot button are on the frames of both its screens, the PFD on the left and the MFD on the right, and each pair sets one shared value (user, 2026-12-03). If a profile, the file that says what syncs, sets the heading by turning the PFD's knob, that's the knob that turns on the other PC, even when the pilot in the right seat turned the MFD's.

We worked out the gist on 2026-12-03 and set it aside the same day, to be designed before it's built (user).

## Find a control that still needs it

The G1000's module, the file of entries for it that profiles import, has since solved the example without knowing the seat. It syncs each knob's own animation, so only the knob a pilot actually used moves on the other PC, and sets the shared value with an event that turns neither (`tools/test-profiles/modules/asobo_mpa_g1000.yaml`).

That works wherever each side's knob has such a variable. What's left is a control that can only be set by turning one of its two knobs, a hand that should reach for the nearer of two, and whatever else depends on the seat. The module's one wish of that kind is that the right seat's volume follow the audio panel's PASS COPLT knob. Find a control that needs this before designing it.

## What we agreed

All of it on 2026-12-03 (user).

**A [write function](../how-it-works/how-does-a-write-function-run.md) learns the seat.** That's the piece of JavaScript in a profile that sets a control.

- It takes a second argument, `context`, as `(value, context) => { ... }`. A function written `(value) =>` works as before. The name leaves room for more fields.
- `context.seat` has the seat's `key`, as the profile's `seats` names it, and its `side`. The side is `left` or `right`, by which side of the centerline the seat's hip is on, or `center` for a hip on the centerline.
- A module goes by `side`, since it's shared between aircraft and can't know what a profile calls its seats.
- `context.seat` is `null` when no seat made the change: when a crew member is on foot or has their camera away from the seats, and in a [catch-up](../how-it-works/how-does-a-catch-up-run.md), which brings a cockpit up to date.

**An entry's `location` can hold several points.** [`location`](../how-it-works/how-does-a-profile-place-the-figures.md#where-a-control-is) is where in the cockpit a control is, for the hand to reach.

- It takes a list of points, not a map from seat to point, so a profile names no seat there.
- For a change made without a click, the hand goes to the point nearest the figure's seat. A click already brings the hand to where it clicked.
- A module still holds no `location`, since a G1000 sits somewhere else in each cockpit. A profile could later give an imported entry its points, by the entry's key.

**Left out:** going by where the click was, when a pilot reaches across to the other screen's knob. The hand already goes where they clicked, and only which knob turns would differ.

A sketch, in which both input event names are made up:

```js
(value, context) => {
  if (context?.seat?.side === 'right') write(B('AS1000_HEADING_MFD_Set'), value)
  else write(B('AS1000_HEADING_PFD_Set'), value)
}
```

## What its design has to decide

Checked against the code on 2026-12-25.

1. **How the seat reaches the PC that writes.** A change already says whose it is (`origin` in `Stamp`, `sync.rs`), and each pilot's pose, the message that places their figure, names their seat (`Body::Seated`, `avatars.rs`). That leaves two ways:
   - **Look it up in the pilot's newest pose.** No message changes. But [a pose goes at most every 33ms, on a channel of its own](../how-it-works/what-does-a-pilots-pc-send-for-their-figure.md#when-it-goes-and-to-whom), so a pilot who changes seats and turns a knob at once might be taken for still in the old one (unverified). After a cut connection, [a replay](../how-it-works/how-does-a-replay-after-a-cut-link-work.md) can also bring changes up to 30 minutes old, made from a seat the pilot has since left.
   - **Send it with the change.** It's then the seat of that moment. It changes a message, which costs little, since [a crew's PCs have to run the same version anyway](../how-it-works/what-does-a-connections-first-message-check.md).

   Either way, the figures' code knows the seat and state sync's does the writing, and [one feature reaches another only through the platform](../decisions/why-does-a-feature-reach-another-only-through-the-platform.md). It also takes a profile that lists its `seats`, which our test copy of the C172's doesn't yet.
2. **What the other runs pass.** A function also runs when an author tries an entry with Run, when a change is put back, and when control passes. What we agreed covers only another pilot's change and a catch-up. For Run, the question is which seat it passes. The other two bring back a value rather than repeat what someone did, so `null` looks right for them.
3. **How near the centerline a hip counts as `center`.** Today there's no center: a hip exactly on the line gets the right seat's [hand rules](../how-it-works/how-does-a-profile-place-the-figures.md#the-hand-rules) (`Place::left` in `src/features/avatars/core/src/seats.rs`).
4. **How a list of points is written,** both alone and inside the map from variant to point that a `location` can already be. The checker takes exactly three numbers for a point (`point` in `src/engines/profile-engine/src/features/avatars.rs`).
5. **How a profile gives an imported entry its points.**
6. **How it keeps away from older versions.** A version from before this refuses a profile whose `location` is a list. It would load one whose function takes `context`, but call it with the value alone. Then `context.seat` throws and nothing is written, while `context?.seat?.side` takes its other branch. From 1.0 on, the format's [levels](../how-it-works/what-is-a-level-of-the-profile-format.md) are there to prevent both. But the type a write function is checked against is in `program.rs`, one for every level, so using `context` wouldn't raise a profile's level by itself.

## What it touches

- **The profile engine:** the write function's type in `program.rs`, level 1's declarations and schemas in `src/engines/profile-engine/levels/1/`, and how `location` is read.
- **The sync engine:** `run` in `script.rs`, which passes only the value. A one-line write runs as a function of `value` too, wrapped the same way in `script.rs` and `program.rs`.
- **The figures:** `sent` in `src/features/avatars/core/src/lib.rs` reaches for one point per entry. Figures are off unless a pilot turns them on, so for most pilots only the knob would change.
- **The tool that marks a control's spot:** `locations.rs` writes one point per variant.
- **Run,** in `src/features/authoring/core/src/live.rs` and the MCP server, which lets AI tools use it.
- **The docs for profile authors.**
