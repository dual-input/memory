---
title: What does a pilot's PC send for their figure?
about: [figures]
date: 2026-12-06
code: [src/engines/messages/src/avatars.rs, src/features/avatars/core/src/crew.rs]
---

A pose: everything that pilot's figure shows at one moment, which is where its body is and where each of its two hands is going. Their PC sends it to the rest of the crew whenever it changes, at most every 33ms and at least every second. Every other PC keeps the newest pose from each pilot and draws that pilot's [figure](../../parts/figures.md) from it at once. A pose is well under 100 bytes.

Only the pilot's own PC can make it, since only it has their camera and mouse. [Why does a pilot's own core work out their figure?](../decisions/why-does-a-pilots-own-core-work-out-their-figure.md) says why the core makes it, and not another program or another PC.

## What's in it

`Pose` in `src/engines/messages/src/avatars.rs` is one struct, which goes all the way from the pilot's core to the crew's:

| Field | What it says |
| --- | --- |
| `at` | When the core made it, in µs on the sending PC's own clock. It only orders that pilot's poses, so it needs no clock offset, as [Why is a time in a message microseconds on the sender's clock?](../decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md) explains |
| `body` | Where the figure is, as one of three bodies below |
| `hands` | The left hand's target, then the right's |

**The body** is one of:

- **`Seated`**: in a seat, by its key in the profile's `seats`, as `pilot`, with the head at `eye` looking along `look`. Those are the camera's, or in an outside view, the seat's own eye looking forward.
- **`Head`**: inside the aircraft in no seat, a head at the camera, at `eye` looking along `look`.
- **`OnFoot`**: walking around outside, at the avatar's `latitude` and `longitude` in degrees and `altitude` in feet above sea level, facing `heading` in degrees true, and whether it `crouch`es. The avatar is the sim's own character for a pilot on foot, and these are its `A:PLANE LATITUDE`, `A:PLANE LONGITUDE`, `A:PLANE ALTITUDE`, and `A:PLANE HEADING DEGREES TRUE`.

Which of the three a pilot is, and how their core tells, is in [Where does a pilot's figure sit or stand?](where-does-a-pilots-figure-sit-or-stand.md).

**A hand** is one of:

- **`Rest`**: on the thigh.
- **`Grip`**: on the yoke on the left or right of the centerline, at that yoke's grip for this hand. The pose names only the side. Each PC finds the grip on its own copy of the aircraft's 3D model, and places it where its own yoke is that frame, so the hand stays on the yoke as that PC draws it.
- **`Thumb`**: on a button of the seat's own yoke, at a point in the frame of the yoke's last moving part, so it moves with the yoke too.
- **`Point`**: the hand's center at a point, reaching for what the pilot clicked or a control they moved some other way.

How the core picks each hand's target is under [hands](../../parts/figures/hands.md).

**No color.** Each PC gives a figure the color the session works out from that pilot's entry in it, the same color as their head in Dual Input's apps.

## The frame its points are in

Every point but a figure on foot's is in the aircraft's frame: meters from the aircraft's reference point, with x to the left, y up, and z forward. It's the frame a profile's `hip` and `location` use, which [How does a profile place the figures?](how-does-a-profile-place-the-figures.md) describes. The PCs in a flight each draw the aircraft themselves, a little apart, and a point on the aircraft still lands in the same place on it on every PC. A hand's `Point` is in this frame on foot too.

A figure on foot stands on the earth instead, since a PC that follows the pilot flying draws the aircraft 400ms behind ([How does a following PC draw the aircraft?](how-does-a-following-pc-draw-the-aircraft.md)). In the aircraft's frame, a pilot standing still while their crew member taxied or took off would slide along with the aircraft on the other PC: about 6m at 30 kt and 25m at 120 kt ([arithmetic](../findings/how-well-does-a-figure-on-foot-keep-to-its-pilot.md#another-pilots-figure)). On the earth they stay where they stand. While the aircraft is parked both PCs draw it in one place, so a pilot standing at a wheel's chock shows at that chock on both. The core turns a pose on foot into the aircraft's frame only for its own clicks, to aim the hand.

## When it goes, and to whom

The core makes this pilot's pose at every sim frame, and sends it to every other member of the crew (`own_pose` in `crew.rs`):

- **When it changed**, with at least 33ms since the last one went. 33ms is the tick of our early test figures, whose movement our test pilot judged good ([seen in the sim on 2026-10-03](../findings/which-hand-habits-looked-right-to-a-pilot.md#what-the-pilot-said), in the Baron 58P, with the tick in `experiments/areas/avatars/p25-figure-hands.mjs`). So at most about 30 a second.
- **Every second anyway**, changed or not, so a PC whose link has just come up has the whole figure within a second, and a lost pose costs nothing: the next one carries everything.
- **Only while this pilot is in the flight.** A pilot in the session but not in the flight sends nothing, and the crew's PCs draw their figure slumped and gray.

Their own PC draws their own figure from the same pose, sent or not.

Poses travel on a channel of their own, `POSES`, as single packets that are never resent. Only the newest waits to go, so a pose held back behind other traffic is replaced, not queued. It's handed over after the flight model's samples and ATC audio's, and before traffic's.

## How a receiver keeps the newest

When a pose arrives (`Crew::on_pose` in `crew.rs`), the PC:

1. drops it if it's from this PC's own pilot, or from someone who isn't a member of the session;
2. drops it unless its `at` is later than the last pose kept from that pilot, so one that arrives late changes nothing;
3. keeps it, creates that pilot's figure in the sim if it has none yet, and hands every figure to `Figure`, the routine in Dual Input's module inside the sim that draws them.

`Figure` eases each part toward its newest target as it arrives, with no delay added, so a hand lands about 0.15s, its time to reach, after the switch it reached for moved. Before step 3, the PC also checks whether the pose takes the seat its own pilot holds, as [two pilots in one seat](where-does-a-pilots-figure-sit-or-stand.md#two-pilots-in-one-seat) describes.

## Its size

A pose is about 65 bytes at most in postcard, the format Dual Input sends messages in: about 6 for `at`, 33 for a seated body with a short seat key, and 13 for each hand pointing (arithmetic). A long seat key adds its length, and no test holds the size. With the network's 58 bytes of headers a packet, 30 a second come to under 4 KB/s from each pilot.

## History

- 2026-12-06: `OnFoot` carried the figure's feet as a point in the aircraft's frame, with its heading from the aircraft's nose. A pilot who stayed outside while their crew member taxied or took off slid along with the aircraft on the other PC, so it moved to their place on the earth.
- 2026-11-04: A pose carried the pilot's own color setting, or none, and a figure with none took the first color nobody had picked. The color moved to the pilot's entry in the session, so a new color reaches the crew at once and matches the pilot's head in the apps.
